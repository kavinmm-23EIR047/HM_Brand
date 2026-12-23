import { Request, Response, NextFunction } from 'express';
import { ordersService, OrdersService } from './orders.service';
import { sendSuccess, sendPaginated } from '../../shared/utils/response.util';
import { razorpayService } from '../../shared/payment/razorpay.service';
import { withInvoice } from '../../shared/invoice/tax-invoice';

export class OrdersController {
  constructor(private service: OrdersService = ordersService) {}

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const itemsSummary = Array.isArray(req.body?.items)
        ? req.body.items.map((i: any) => `${i?.productId}x${i?.quantity}`).join(', ')
        : 'none';
      console.log(
        `[OrdersController.create] Triggered | paymentMethod=${req.body?.paymentMethod || 'COD'} | items=[${itemsSummary}] | expectedTotal=${req.body?.expectedTotalAmount ?? 'n/a'} | email=${req.body?.customerEmail || 'n/a'}`
      );
      const order = await this.service.createOrder({
        ...req.body,
        userId: req.user?.userId || req.body.userId,
      });
      console.log(
        `[OrdersController.create] Success | orderNumber=${order.orderNumber} | total=₹${order.totalAmount} | razorpayOrderId=${order.razorpay?.orderId || 'none'}`
      );
      return sendSuccess(res, withInvoice(order), 'Order placed successfully', 201);
    } catch (error: any) {
      console.error(`[OrdersController.create] Failed | ${error?.message || error}`);
      return next(error);
    }
  };

  verifyPayment = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log(
        `[OrdersController.verifyPayment] Triggered | orderId=${req.body?.orderId} | razorpayOrderId=${req.body?.razorpayOrderId} | razorpayPaymentId=${req.body?.razorpayPaymentId}`
      );
      const updatedOrder = await this.service.verifyPayment({
        orderId: req.body.orderId,
        razorpayOrderId: req.body.razorpayOrderId,
        razorpayPaymentId: req.body.razorpayPaymentId,
        razorpaySignature: req.body.razorpaySignature,
      });
      console.log(
        `[OrdersController.verifyPayment] Success | orderNumber=${updatedOrder?.orderNumber || req.body?.orderId} | paymentStatus=${updatedOrder?.paymentStatus}`
      );
      return sendSuccess(res, withInvoice(updatedOrder), 'Payment verified successfully');
    } catch (error: any) {
      console.error(`[OrdersController.verifyPayment] Failed | ${error?.message || error}`);
      return next(error);
    }
  };

  handleWebhook = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const signature = req.headers['x-razorpay-signature'] as string;
      const rawBody = (req as any).rawBody || JSON.stringify(req.body);
      console.log(
        `[OrdersController.handleWebhook] Triggered | event=${req.body?.event || 'unknown'} | hasSignature=${Boolean(signature)}`
      );

      if (signature) {
        const isValid = razorpayService.verifyWebhookSignature(rawBody, signature);
        if (!isValid) {
          console.warn('[OrdersController] Webhook signature verification failed');
          return res.status(400).json({ success: false, message: 'Invalid webhook signature' });
        }
      }

      const result = await this.service.processRazorpayWebhook(req.body);
      console.log(`[OrdersController.handleWebhook] Processed | event=${req.body?.event || 'unknown'}`);
      return res.status(200).json({ success: true, ...result });
    } catch (error: any) {
      console.error(`[OrdersController.handleWebhook] Failed | ${error?.message || error}`);
      return next(error);
    }
  };

  getShippingConfig = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const config = this.service.getShippingConfig();
      return sendSuccess(res, config, 'Shipping configuration retrieved');
    } catch (error) {
      return next(error);
    }
  };

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string || '1', 10);
      const limit = parseInt(req.query.limit as string || '20', 10);
      const isMyOrders = req.query.myOrders === 'true' || req.query.userId === 'me';
      
      let filterUserId: string | undefined = undefined;
      let filterEmail: string | undefined = undefined;

      if (isMyOrders) {
        filterUserId = req.user?.userId;
        filterEmail = req.user?.email;
      } else if (req.user && req.user.role !== 'ADMIN') {
        filterUserId = req.user.userId;
        filterEmail = req.user.email;
      }

      if (req.query.email && typeof req.query.email === 'string') {
        filterEmail = req.query.email.trim();
      }

      const result = await this.service.getOrders(page, limit, filterUserId, filterEmail);
      return sendPaginated(res, result.items.map((o: any) => withInvoice(o)), result.meta, 'Orders retrieved successfully');
    } catch (error) {
      return next(error);
    }
  };

  getOne = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const order = await this.service.getOrderById(req.params.id);
      return sendSuccess(res, withInvoice(order), 'Order retrieved successfully');
    } catch (error) {
      return next(error);
    }
  };

  updateStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { status, paymentStatus, courierName, trackingNumber, courierNote } = req.body;
      const order = await this.service.updateOrderStatus(req.params.id, status, paymentStatus, { courierName, trackingNumber, courierNote });
      return sendSuccess(res, order, 'Order status updated successfully');
    } catch (error) {
      return next(error);
    }
  };
}

export const ordersController = new OrdersController();
