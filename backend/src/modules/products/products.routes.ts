import { Router } from 'express';
import { productsController } from './products.controller';
import { validateRequest } from '../../shared/middlewares/validation.middleware';
import { createProductSchema, updateProductSchema, productQuerySchema } from './products.schema';
import { authenticateJWT, requireRole, optionalAuthenticateJWT } from '../../shared/middlewares/auth.middleware';
import { publicResponseCache, invalidateCacheMiddleware } from '../../shared/middlewares/cache.middleware';

const router = Router();
const clearProductCache = invalidateCacheMiddleware('products', 'homepage');

// Public Routes
router.get('/', optionalAuthenticateJWT, validateRequest(productQuerySchema), publicResponseCache('products', 120_000), productsController.getAll);
router.get('/search', productsController.search);
router.get('/:slug', publicResponseCache('products', 120_000), productsController.getBySlug);

// Admin Routes
router.post(
  '/admin',
  authenticateJWT,
  requireRole('ADMIN'),
  validateRequest(createProductSchema),
  clearProductCache,
  productsController.create
);

router.patch(
  '/admin/:id',
  authenticateJWT,
  requireRole('ADMIN'),
  validateRequest(updateProductSchema),
  clearProductCache,
  productsController.update
);

router.post(
  '/admin/:id/images',
  authenticateJWT,
  requireRole('ADMIN'),
  clearProductCache,
  productsController.addImage
);

router.patch(
  '/admin/:id/images/:imageId/primary',
  authenticateJWT,
  requireRole('ADMIN'),
  clearProductCache,
  productsController.setPrimaryImage
);

router.delete(
  '/admin/images/:imageId',
  authenticateJWT,
  requireRole('ADMIN'),
  clearProductCache,
  productsController.removeImage
);

router.delete(
  '/admin/:id',
  authenticateJWT,
  requireRole('ADMIN'),
  clearProductCache,
  productsController.delete
);

export default router;
