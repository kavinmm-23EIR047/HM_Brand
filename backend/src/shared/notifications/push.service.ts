import webpush from 'web-push';
import fs from 'fs';
import path from 'path';
import prisma from '../database/prisma';

export interface PushSubscriptionItem {
  id: string;
  endpoint: string;
  keys: { p256dh: string; auth: string };
  userId?: string;
  role?: 'ADMIN' | 'CUSTOMER';
  userAgent?: string;
  createdAt: string;
  lastNotifiedAt?: string;
}

export interface PushNotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  image?: string;
  url?: string;
  tag?: string;
  data?: Record<string, any>;
}

type SubscriptionParams = {
  endpoint: string;
  keys: { p256dh: string; auth: string };
  userId?: string;
  role?: 'ADMIN' | 'CUSTOMER';
  userAgent?: string;
};

export class PushNotificationService {
  private storageFilePath: string;
  private isVapidInitialized = false;

  constructor() {
    this.storageFilePath = path.join(process.cwd(), 'data', 'push-subscriptions.json');
    this.initVapid();
  }

  private initVapid(): void {
    const subject = process.env.VAPID_SUBJECT || 'mailto:jayamassociatescoimbatore@gmail.com';
    const publicKey = process.env.VAPID_PUBLIC_KEY;
    const privateKey = process.env.VAPID_PRIVATE_KEY;

    if (!publicKey || !privateKey) {
      console.warn('[PushNotificationService] VAPID keys are not configured. Set VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY.');
      return;
    }

    try {
      webpush.setVapidDetails(subject, publicKey, privateKey);
      this.isVapidInitialized = true;
      console.log('[PushNotificationService] Web Push VAPID keys loaded successfully.');
    } catch (err) {
      console.error('[PushNotificationService] Failed to initialize VAPID keys:', err);
    }
  }

  public getPublicKey(): string {
    return process.env.VAPID_PUBLIC_KEY || '';
  }

  private loadFileSubscriptions(): PushSubscriptionItem[] {
    try {
      if (!fs.existsSync(this.storageFilePath)) {
        const dir = path.dirname(this.storageFilePath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(this.storageFilePath, JSON.stringify([], null, 2));
        return [];
      }
      const data = fs.readFileSync(this.storageFilePath, 'utf-8');
      return JSON.parse(data || '[]') as PushSubscriptionItem[];
    } catch (error) {
      console.error('[PushNotificationService] Failed to load file subscriptions:', error);
      return [];
    }
  }

  private saveFileSubscriptions(subscriptions: PushSubscriptionItem[]): void {
    try {
      const dir = path.dirname(this.storageFilePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(this.storageFilePath, JSON.stringify(subscriptions, null, 2));
    } catch (error) {
      console.error('[PushNotificationService] Failed to write file subscriptions:', error);
    }
  }

  private toSubscriptionItem(row: {
    id: string;
    endpoint: string;
    p256dh: string;
    auth: string;
    userId: string | null;
    role: string;
    userAgent: string | null;
    createdAt: Date;
    lastNotifiedAt: Date | null;
  }): PushSubscriptionItem {
    return {
      id: row.id,
      endpoint: row.endpoint,
      keys: { p256dh: row.p256dh, auth: row.auth },
      userId: row.userId || undefined,
      role: row.role === 'ADMIN' ? 'ADMIN' : 'CUSTOMER',
      userAgent: row.userAgent || undefined,
      createdAt: row.createdAt.toISOString(),
      lastNotifiedAt: row.lastNotifiedAt?.toISOString(),
    };
  }

  private async loadSubscriptions(): Promise<PushSubscriptionItem[]> {
    try {
      let rows = await prisma.pushSubscription.findMany({ orderBy: { createdAt: 'asc' } });

      // Preserve subscriptions created before the database-backed store was added.
      // This is a one-time migration from the local development file.
      if (rows.length === 0) {
        const legacySubscriptions = this.loadFileSubscriptions();
        if (legacySubscriptions.length > 0) {
          await prisma.pushSubscription.createMany({
            data: legacySubscriptions.map((item) => ({
              id: item.id,
              endpoint: item.endpoint,
              p256dh: item.keys.p256dh,
              auth: item.keys.auth,
              userId: item.userId || null,
              role: item.role === 'ADMIN' ? 'ADMIN' : 'CUSTOMER',
              userAgent: item.userAgent,
              createdAt: new Date(item.createdAt),
              lastNotifiedAt: item.lastNotifiedAt ? new Date(item.lastNotifiedAt) : null,
            })),
            skipDuplicates: true,
          });
          rows = await prisma.pushSubscription.findMany({ orderBy: { createdAt: 'asc' } });
        }
      }
      return rows.map((row) => this.toSubscriptionItem(row));
    } catch (error) {
      // Local development can still work when PostgreSQL is unavailable. Production
      // should use the database so subscriptions survive restarts and deployments.
      console.warn('[PushNotificationService] Database unavailable; using local subscription fallback.');
      return this.loadFileSubscriptions();
    }
  }

  public async registerSubscription(params: SubscriptionParams): Promise<boolean> {
    if (!params.endpoint || !params.keys?.p256dh || !params.keys?.auth) return false;

    const role = params.role === 'ADMIN' ? 'ADMIN' : 'CUSTOMER';
    try {
      await prisma.pushSubscription.upsert({
        where: { endpoint: params.endpoint },
        create: {
          endpoint: params.endpoint,
          p256dh: params.keys.p256dh,
          auth: params.keys.auth,
          userId: params.userId || null,
          role,
          userAgent: params.userAgent,
        },
        update: {
          p256dh: params.keys.p256dh,
          auth: params.keys.auth,
          userId: params.userId || null,
          role,
          userAgent: params.userAgent,
        },
      });
      return true;
    } catch (error) {
      console.warn('[PushNotificationService] Database registration failed; using local subscription fallback.');
      const subscriptions = this.loadFileSubscriptions();
      const existingIndex = subscriptions.findIndex((item) => item.endpoint === params.endpoint);
      const existing = existingIndex >= 0 ? subscriptions[existingIndex] : undefined;
      const record: PushSubscriptionItem = {
        id: existing?.id || `sub_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        endpoint: params.endpoint,
        keys: params.keys,
        userId: params.userId,
        role,
        userAgent: params.userAgent,
        createdAt: existing?.createdAt || new Date().toISOString(),
      };
      if (existingIndex >= 0) subscriptions[existingIndex] = record;
      else subscriptions.push(record);
      this.saveFileSubscriptions(subscriptions);
      return true;
    }
  }

  public async removeSubscription(endpoint: string): Promise<boolean> {
    if (!endpoint) return false;
    try {
      const result = await prisma.pushSubscription.deleteMany({ where: { endpoint } });
      return result.count > 0;
    } catch (error) {
      const subscriptions = this.loadFileSubscriptions();
      const filtered = subscriptions.filter((item) => item.endpoint !== endpoint);
      if (filtered.length !== subscriptions.length) {
        this.saveFileSubscriptions(filtered);
        return true;
      }
      return false;
    }
  }

  public async sendToSubscription(
    subscription: PushSubscriptionItem,
    payload: PushNotificationPayload
  ): Promise<boolean> {
    if (!this.isVapidInitialized) {
      this.initVapid();
      if (!this.isVapidInitialized) return false;
    }

    const fullPayload = JSON.stringify({
      title: payload.title,
      body: payload.body,
      icon: payload.icon || '/icons/icon-192.png',
      badge: payload.badge || '/icons/icon-192.png',
      ...(payload.image ? { image: payload.image } : {}),
      url: payload.url || '/',
      tag: payload.tag || 'hm-brand-alert',
      data: {
        url: payload.url || '/',
        timestamp: Date.now(),
        ...(payload.data || {}),
      },
    });

    try {
      await webpush.sendNotification(
        { endpoint: subscription.endpoint, keys: subscription.keys },
        fullPayload,
        { TTL: 60 * 60 * 24, urgency: 'high' }
      );
      return true;
    } catch (err: any) {
      if (err.statusCode === 410 || err.statusCode === 404) {
        console.warn(`[PushNotificationService] Stale subscription ${subscription.id} removed (${err.statusCode})`);
        await this.removeSubscription(subscription.endpoint);
      } else {
        console.error('[PushNotificationService] Push send error:', err?.message || err);
      }
      return false;
    }
  }

  public async notifyAdmins(payload: PushNotificationPayload): Promise<{ sent: number; failed: number }> {
    const subscriptions = (await this.loadSubscriptions()).filter((item) => item.role === 'ADMIN');
    const results = await Promise.all(subscriptions.map((item) => this.sendToSubscription(item, {
      ...payload,
      url: payload.url || '/admin',
    })));
    return { sent: results.filter(Boolean).length, failed: results.filter((result) => !result).length };
  }

  public async notifyCustomer(userId: string, payload: PushNotificationPayload): Promise<{ sent: number; failed: number }> {
    if (!userId) return { sent: 0, failed: 0 };
    const subscriptions = (await this.loadSubscriptions()).filter((item) => item.userId === userId);
    const results = await Promise.all(subscriptions.map((item) => this.sendToSubscription(item, {
      ...payload,
      url: payload.url || '/account',
    })));
    return { sent: results.filter(Boolean).length, failed: results.filter((result) => !result).length };
  }

  public async broadcastToAll(payload: PushNotificationPayload): Promise<{ sent: number; failed: number }> {
    const subscriptions = await this.loadSubscriptions();
    const results = await Promise.all(subscriptions.map((item) => this.sendToSubscription(item, payload)));
    return { sent: results.filter(Boolean).length, failed: results.filter((result) => !result).length };
  }
}

export const pushService = new PushNotificationService();
