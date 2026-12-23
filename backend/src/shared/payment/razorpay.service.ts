import crypto from 'crypto';
import { BadRequestError } from '../errors/custom.error';

export interface CreateRazorpayOrderOptions {
  amount: number; // in INR (e.g. 500 for ₹500)
  currency?: string;
  receipt: string;
  notes?: Record<string, string>;
}

export interface RazorpayOrderResponse {
  id: string;
  entity: string;
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string;
  status: string;
  created_at: number;
}

export class RazorpayService {
  private get keyId(): string {
    return process.env.RAZORPAY_KEY_ID || '';
  }

  private get keySecret(): string {
    return process.env.RAZORPAY_KEY_SECRET || '';
  }

  public isConfigured(): boolean {
    return Boolean(this.keyId && this.keySecret);
  }

  public getKeyId(): string {
    return this.keyId;
  }

  public getMode(): 'live' | 'test' | 'unconfigured' {
    if (!this.isConfigured()) return 'unconfigured';
    return this.keyId.startsWith('rzp_live_') ? 'live' : 'test';
  }

  private getAuthHeader(): string {
    return `Basic ${Buffer.from(`${this.keyId}:${this.keySecret}`).toString('base64')}`;
  }

  /**
   * Creates an order with Razorpay REST API
   * Converts amount in INR to paise (x 100) and verifies exact amount match
   */
  async createOrder(options: CreateRazorpayOrderOptions): Promise<RazorpayOrderResponse> {
    if (!this.isConfigured()) {
      throw new BadRequestError('Razorpay is not configured on the server. Please check credentials.');
    }

    const amountInPaise = Math.round(options.amount * 100);
    if (!Number.isFinite(amountInPaise) || amountInPaise < 100) {
      throw new BadRequestError('Razorpay requires a minimum payable amount of ₹1 (100 paise).');
    }

    console.log(
      `[RazorpayService.createOrder] Requesting Razorpay order | mode=${this.getMode()} | receipt=${options.receipt} | amountPaise=${amountInPaise} | currency=${options.currency || 'INR'}`
    );

    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: this.getAuthHeader(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountInPaise,
        currency: options.currency || 'INR',
        receipt: options.receipt,
        notes: options.notes || {},
      }),
    });

    const data: any = await response.json();

    if (!response.ok) {
      console.error(`[RazorpayService.createOrder] Error status=${response.status}:`, data);
      throw new BadRequestError(data?.error?.description || 'Failed to create Razorpay payment order');
    }

    console.log(
      `[RazorpayService.createOrder] Created | orderId=${data.id} | amountPaise=${data.amount} | status=${data.status}`
    );

    if (Number(data.amount) !== amountInPaise) {
      throw new BadRequestError(
        `Razorpay order amount mismatch (expected ${amountInPaise} paise, received ${data.amount} paise).`
      );
    }

    return data as RazorpayOrderResponse;
  }

  /**
   * Fetches payment details from Razorpay REST API to verify exact captured/authorized amount
   */
  async fetchPayment(paymentId: string): Promise<any> {
    if (!this.isConfigured()) {
      throw new BadRequestError('Razorpay is not configured on the server.');
    }

    const response = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
      method: 'GET',
      headers: {
        Authorization: this.getAuthHeader(),
      },
    });

    const data: any = await response.json();
    if (!response.ok) {
      throw new BadRequestError(data?.error?.description || 'Failed to fetch Razorpay payment details');
    }
    return data;
  }

  private safeEqualHex(expectedHex: string, actualHex: string): boolean {
    if (!expectedHex || !actualHex || expectedHex.length !== actualHex.length) {
      return false;
    }
    try {
      return crypto.timingSafeEqual(Buffer.from(expectedHex, 'hex'), Buffer.from(actualHex, 'hex'));
    } catch {
      return false;
    }
  }

  /**
   * Verifies Razorpay payment signature using HMAC SHA-256
   */
  verifySignature(options: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }): boolean {
    if (!this.keySecret) {
      throw new BadRequestError('Razorpay key secret is missing.');
    }

    const body = `${options.razorpayOrderId}|${options.razorpayPaymentId}`;
    const expectedSignature = crypto
      .createHmac('sha256', this.keySecret)
      .update(body)
      .digest('hex');

    return this.safeEqualHex(expectedSignature, options.razorpaySignature);
  }

  /**
   * Verifies Razorpay Webhook signature using HMAC SHA-256
   */
  verifyWebhookSignature(rawBody: string, signature: string): boolean {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET || this.keySecret;
    if (!secret) {
      console.warn('[RazorpayService] RAZORPAY_WEBHOOK_SECRET is missing.');
      return false;
    }

    try {
      const expected = crypto
        .createHmac('sha256', secret)
        .update(rawBody)
        .digest('hex');

      return this.safeEqualHex(expected, signature);
    } catch (err) {
      console.error('[RazorpayService] Error verifying webhook signature', err);
      return false;
    }
  }
}

export const razorpayService = new RazorpayService();
