import { Router } from 'express';
import { categoriesController } from './categories.controller';
import { validateRequest } from '../../shared/middlewares/validation.middleware';
import { createCategorySchema, updateCategorySchema } from './categories.schema';
import { authenticateJWT, requireRole, optionalAuthenticateJWT } from '../../shared/middlewares/auth.middleware';
import { publicResponseCache, invalidateCacheMiddleware } from '../../shared/middlewares/cache.middleware';

const router = Router();
const clearCategoryCache = invalidateCacheMiddleware('categories', 'products', 'homepage');

// Public Routes
router.get('/', optionalAuthenticateJWT, publicResponseCache('categories', 300_000), categoriesController.getAll);
router.get('/:slug', publicResponseCache('categories', 300_000), categoriesController.getBySlug);

// Admin Routes
router.post(
  '/admin',
  authenticateJWT,
  requireRole('ADMIN'),
  validateRequest(createCategorySchema),
  clearCategoryCache,
  categoriesController.create
);

router.patch(
  '/admin/:id',
  authenticateJWT,
  requireRole('ADMIN'),
  validateRequest(updateCategorySchema),
  clearCategoryCache,
  categoriesController.update
);

router.delete(
  '/admin/:id',
  authenticateJWT,
  requireRole('ADMIN'),
  clearCategoryCache,
  categoriesController.delete
);

export default router;
