import { Router, Request, Response, NextFunction } from 'express';
import { ordersController } from './orders.controller';
import { validateRequest } from '../../shared/middlewares/validation.middleware';
import { createOrderSchema, updateOrderStatusSchema, verifyPaymentSchema } from './orders.schema';
import { authenticateJWT, optionalAuthenticateJWT, requireRole } from '../../shared/middlewares/auth.middleware';

const router = Router();

// Orders and payment status must always be read live: never let a browser, CDN or proxy cache them.
router.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

// Authenticated Customer Order Routes (login required to place or verify orders)
router.post('/', authenticateJWT, validateRequest(createOrderSchema), ordersController.create);
router.post('/verify-payment', authenticateJWT, validateRequest(verifyPaymentSchema), ordersController.verifyPayment);
router.post('/webhook', ordersController.handleWebhook);
router.post('/razorpay-webhook', ordersController.handleWebhook);
router.get('/shipping-config', ordersController.getShippingConfig);

// Authenticated / Guest Customer Routes
router.get('/', optionalAuthenticateJWT, ordersController.getAll);
router.get('/:id', optionalAuthenticateJWT, ordersController.getOne);

// Admin Routes
router.patch(
  '/admin/:id/status',
  authenticateJWT,
  requireRole('ADMIN'),
  validateRequest(updateOrderStatusSchema),
  ordersController.updateStatus
);

export default router;
