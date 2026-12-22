import { Router } from 'express';
import { bannersController } from './banners.controller';
import { authenticateJWT, requireRole, optionalAuthenticateJWT } from '../../shared/middlewares/auth.middleware';
import { publicResponseCache, invalidateCacheMiddleware } from '../../shared/middlewares/cache.middleware';

const router = Router();
const clearBannerCache = invalidateCacheMiddleware('banners', 'homepage');

// Public Routes
router.get('/', optionalAuthenticateJWT, publicResponseCache('banners', 300_000), bannersController.getAll);

// Admin Routes
router.post('/admin', authenticateJWT, requireRole('ADMIN'), clearBannerCache, bannersController.create);
router.patch('/admin/:id', authenticateJWT, requireRole('ADMIN'), clearBannerCache, bannersController.update);
router.delete('/admin/:id', authenticateJWT, requireRole('ADMIN'), clearBannerCache, bannersController.delete);

export default router;
