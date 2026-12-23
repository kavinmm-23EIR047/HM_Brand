import { Router } from 'express';
import { notificationsController } from './notifications.controller';
import { optionalAuthenticateJWT } from '../../shared/middlewares/auth.middleware';

const router = Router();

router.get('/vapid-key', notificationsController.getVapidKey);
router.post('/subscribe', optionalAuthenticateJWT, notificationsController.subscribe);
router.post('/unsubscribe', notificationsController.unsubscribe);
router.post('/test-admin', notificationsController.sendTestAlert);
router.post('/broadcast', notificationsController.broadcast);

export default router;

