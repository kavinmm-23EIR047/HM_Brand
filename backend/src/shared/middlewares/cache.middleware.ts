import { Request, Response, NextFunction } from 'express';
import zlib from 'zlib';

type CacheEntry = {
  body: string;
  statusCode: number;
  expiresAt: number;
  contentType: string;
};

const MAX_ENTRIES_PER_NAMESPACE = 300;
const stores = new Map<string, Map<string, CacheEntry>>();

function getStore(namespace: string): Map<string, CacheEntry> {
  let store = stores.get(namespace);
  if (!store) {
    store = new Map<string, CacheEntry>();
    stores.set(namespace, store);
  }
  return store;
}

export function invalidateCacheNamespaces(...namespaces: string[]) {
  if (namespaces.length === 0) {
    stores.clear();
    return;
  }
  for (const ns of namespaces) {
    stores.delete(ns);
  }
}

/**
 * Lightweight zero-dependency gzip compression middleware for JSON API responses > 1 KB.
 */
export function gzipMiddleware(req: Request, res: Response, next: NextFunction) {
  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  if (!acceptEncoding.includes('gzip') || req.method === 'HEAD') {
    return next();
  }

  const originalJson = res.json.bind(res);
  res.json = ((payload: any) => {
    try {
      const jsonStr = JSON.stringify(payload);
      if (jsonStr.length < 1024 || res.headersSent) {
        return originalJson(payload);
      }
      const compressed = zlib.gzipSync(Buffer.from(jsonStr, 'utf8'));
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      res.setHeader('Content-Length', compressed.length);
      return res.send(compressed);
    } catch {
      return originalJson(payload);
    }
  }) as Response['json'];

  next();
}

/**
 * In-memory TTL response cache for public catalog GET endpoints.
 * Automatically bypasses cache for authenticated Admin requests or includeInactive queries.
 */
export function publicResponseCache(namespace: string, ttlMs: number = 120_000) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET') return next();
    const authHeader = String(req.headers.authorization || '').trim();
    const hasAuth = authHeader.length > 0 && authHeader.startsWith('Bearer ') && !authHeader.includes('null') && !authHeader.includes('undefined');
    if (
      hasAuth ||
      req.query.includeInactive === 'true' ||
      req.query.includeAll === 'true'
    ) {
      res.setHeader('X-Cache', 'BYPASS');
      return next();
    }

    const store = getStore(namespace);
    const cacheKey = req.originalUrl;
    const hit = store.get(cacheKey);

    if (hit && hit.expiresAt > Date.now()) {
      res.setHeader('X-Cache', 'HIT');
      res.setHeader('Cache-Control', `public, max-age=${Math.min(60, Math.floor(ttlMs / 1000))}, stale-while-revalidate=300`);
      const acceptEncoding = String(req.headers['accept-encoding'] || '');
      if (acceptEncoding.includes('gzip') && hit.body.length >= 1024) {
        const compressed = zlib.gzipSync(Buffer.from(hit.body, 'utf8'));
        res.setHeader('Content-Type', hit.contentType);
        res.setHeader('Content-Encoding', 'gzip');
        res.setHeader('Vary', 'Accept-Encoding');
        res.setHeader('Content-Length', compressed.length);
        return res.status(hit.statusCode).send(compressed);
      }
      res.setHeader('Content-Type', hit.contentType);
      return res.status(hit.statusCode).send(hit.body);
    }

    res.setHeader('X-Cache', 'MISS');
    const originalJson = res.json.bind(res);
    res.json = ((payload: any) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        try {
          const serialized = JSON.stringify(payload);
          if (store.size >= MAX_ENTRIES_PER_NAMESPACE) {
            const firstKey = store.keys().next().value;
            if (firstKey) store.delete(firstKey);
          }
          store.set(cacheKey, {
            body: serialized,
            statusCode: res.statusCode,
            expiresAt: Date.now() + ttlMs,
            contentType: 'application/json; charset=utf-8',
          });
          res.setHeader('Cache-Control', `public, max-age=${Math.min(60, Math.floor(ttlMs / 1000))}, stale-while-revalidate=300`);
        } catch {
          // Ignore cache serialization errors and send response normally
        }
      }
      return originalJson(payload);
    }) as Response['json'];

    next();
  };
}

/**
 * Invalidates the specified cache namespaces once an admin write succeeds.
 */
export function invalidateCacheMiddleware(...namespaces: string[]) {
  return (_req: Request, res: Response, next: NextFunction) => {
    res.on('finish', () => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        invalidateCacheNamespaces(...namespaces);
      }
    });
    next();
  };
}
