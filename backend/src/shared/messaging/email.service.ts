export interface OrderEmailData {
  orderNumber: string;
  totalAmount: number;
  subtotal: number;
  discountAmount?: number;
  shippingCost?: number;
  paymentMethod: string;
  paymentStatus: string;
  razorpayPaymentId?: string;
  createdAt?: string | Date;
  customer: {
    fullName: string;
    email: string;
    phone: string;
    street: string;
    city: string;
    state: string;
    postalCode: string;
  };
  items: Array<{
    name: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    image?: string;
    packInfo?: string;
  }>;
}

export class EmailService {
  private get apiKey(): string {
    return process.env.BREVO_API_KEY || '';
  }

  private get senderName(): string {
    return process.env.BREVO_SENDER_NAME || 'HM Agarbattis & Fragrances';
  }

  private get senderEmail(): string {
    return process.env.BREVO_SENDER_EMAIL || process.env.SENDER_EMAIL || 'jayamassociatescoimbatore@gmail.com';
  }

  private get adminNotificationEmail(): string {
    return process.env.ADMIN_NOTIFICATION_EMAIL || 'jayamassociatescoimbatore@gmail.com';
  }

  private get frontendUrl(): string {
    return (process.env.FRONTEND_URL || 'https://www.hmagarbattis.com').replace(/\/+$/, '');
  }

  private get adminOrdersUrl(): string {
    return `${this.frontendUrl}/admin?section=orders`;
  }

  public isConfigured(): boolean {
    return Boolean(this.apiKey);
  }

  private escapeHtml(value?: string | null): string {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  private formatInr(amount?: number): string {
    return `₹${Math.round(Number(amount || 0)).toLocaleString('en-IN')}`;
  }

  private formatDate(value?: string | Date): string {
    const d = value ? new Date(value) : new Date();
    return d.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }

  /**
   * Shared email head with subtle progressive animations (supported in Apple Mail / modern clients;
   * cleanly degrades to a crisp static boxy layout in Gmail / Outlook).
   */
  private getEmailHead(title: string): string {
    return `
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${this.escapeHtml(title)}</title>
        <style>
          @keyframes hmFadeSlide {
            0% { opacity: 0; transform: translateY(10px); }
            100% { opacity: 1; transform: translateY(0); }
          }
          @keyframes hmBadgePulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.72; }
          }
          .hm-shell { animation: hmFadeSlide 0.55s ease-out both; }
          .hm-live-dot { animation: hmBadgePulse 2.2s ease-in-out infinite; }
          .hm-btn { transition: opacity 0.2s ease; }
          .hm-btn:hover { opacity: 0.9; }
          a[x-apple-data-detectors], .no-autolink a {
            color: inherit !important;
            text-decoration: none !important;
            font-weight: inherit !important;
          }
        </style>
      </head>
    `;
  }

  /**
   * Internal helper to send transactional emails via Brevo REST API v3
   */
  private async sendBrevoEmail(payload: {
    to: Array<{ email: string; name?: string }>;
    subject: string;
    htmlContent: string;
  }): Promise<boolean> {
    if (!this.isConfigured()) {
      console.warn('[EmailService] BREVO_API_KEY is not configured. Email skipped:', payload.subject);
      return false;
    }

    try {
      const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': this.apiKey,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          sender: {
            name: this.senderName,
            email: this.senderEmail,
          },
          to: payload.to,
          subject: payload.subject,
          htmlContent: payload.htmlContent,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        console.error('[EmailService] Brevo API Error:', data);
        return false;
      }

      console.log(`[EmailService] Email sent successfully to ${payload.to.map((t) => t.email).join(', ')}`);
      return true;
    } catch (error) {
      console.error('[EmailService] Failed to send email via Brevo:', error);
      return false;
    }
  }

  private renderTotalsRows(orderData: OrderEmailData, colSpan: number): string {
    const shipping = Math.round(Number(orderData.shippingCost || 0));
    const discount = Math.round(Number(orderData.discountAmount || 0));
    return `
      <tr>
        <td colspan="${colSpan}" style="padding: 8px 12px; text-align: right; color: #6B6259; font-size: 12px; border-bottom: 1px solid #ECE5D8;">Subtotal</td>
        <td style="padding: 8px 12px; text-align: right; color: #1F1A17; font-size: 13px; font-weight: 600; border-bottom: 1px solid #ECE5D8; white-space: nowrap;">${this.formatInr(orderData.subtotal)}</td>
      </tr>
      ${
        discount > 0
          ? `<tr>
              <td colspan="${colSpan}" style="padding: 8px 12px; text-align: right; color: #14532D; font-size: 12px; font-weight: 600; border-bottom: 1px solid #ECE5D8;">Discount</td>
              <td style="padding: 8px 12px; text-align: right; color: #14532D; font-size: 13px; font-weight: 700; border-bottom: 1px solid #ECE5D8; white-space: nowrap;">-${this.formatInr(discount)}</td>
            </tr>`
          : ''
      }
      <tr>
        <td colspan="${colSpan}" style="padding: 8px 12px; text-align: right; color: #6B6259; font-size: 12px; border-bottom: 1px solid #1F1A17;">Delivery &amp; Fees</td>
        <td style="padding: 8px 12px; text-align: right; color: ${shipping > 0 ? '#1F1A17' : '#14532D'}; font-size: 13px; font-weight: 600; border-bottom: 1px solid #1F1A17; white-space: nowrap;">${shipping > 0 ? this.formatInr(shipping) : 'FREE'}</td>
      </tr>
      <tr style="background-color: #FAF6EE;">
        <td colspan="${colSpan}" style="padding: 12px; text-align: right; font-size: 13px; font-weight: 800; color: #1F1A17; text-transform: uppercase; letter-spacing: 0.6px;">Grand Total</td>
        <td style="padding: 12px; text-align: right; font-size: 18px; font-weight: 800; color: #9E1830; white-space: nowrap;">${this.formatInr(orderData.totalAmount)}</td>
      </tr>
    `;
  }

  /**
   * Send New Order Alert to Admin via Brevo (Clean Boxy CRM Layout)
   */
  async sendAdminNewOrderAlert(orderData: OrderEmailData): Promise<boolean> {
    const fullAddress = [
      orderData.customer.street,
      orderData.customer.city,
      `${orderData.customer.state} - ${orderData.customer.postalCode}`,
    ]
      .filter(Boolean)
      .join(', ');
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;
    const adminUrl = this.adminOrdersUrl;
    const orderDate = this.formatDate(orderData.createdAt);
    const isPaid = String(orderData.paymentStatus || '').toUpperCase() === 'COMPLETED';

    const itemsRows = orderData.items
      .map(
        (it, idx) => `
        <tr>
          <td style="padding: 10px 12px; font-size: 12px; color: #6B6259; border-bottom: 1px solid #ECE5D8;">${idx + 1}</td>
          <td style="padding: 10px 12px; font-size: 13px; font-weight: 700; color: #1F1A17; border-bottom: 1px solid #ECE5D8;">
            ${this.escapeHtml(it.name)}
            ${it.packInfo ? `<div style="font-size: 11px; color: #6B6259; font-weight: 400; margin-top: 2px;">${this.escapeHtml(it.packInfo)}</div>` : ''}
          </td>
          <td style="padding: 10px 12px; font-size: 13px; text-align: center; color: #1F1A17; border-bottom: 1px solid #ECE5D8;">${it.quantity}</td>
          <td style="padding: 10px 12px; font-size: 13px; text-align: right; color: #1F1A17; border-bottom: 1px solid #ECE5D8; white-space: nowrap;">${this.formatInr(it.unitPrice)}</td>
          <td style="padding: 10px 12px; font-size: 13px; text-align: right; font-weight: 700; color: #9E1830; border-bottom: 1px solid #ECE5D8; white-space: nowrap;">${this.formatInr(it.totalPrice)}</td>
        </tr>
      `
      )
      .join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      ${this.getEmailHead(`New Order ${orderData.orderNumber}`)}
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F6F2EA; margin: 0; padding: 24px 12px; color: #1F1A17;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 660px; margin: 0 auto;" class="hm-shell">
          <tr>
            <td style="background-color: #FFFFFF; border: 1.5px solid #1F1A17;">
              <!-- Top Brand Bar -->
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color: #9E1830; color: #FFFFFF;">
                <tr>
                  <td style="padding: 20px 24px;">
                    <div style="font-size: 10px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; color: #F0C969;">
                      <span class="hm-live-dot">●</span>&nbsp; HM BRAND AGARBATTIS &bull; ADMIN ORDER ALERT
                    </div>
                    <h1 style="margin: 8px 0 4px; font-size: 22px; font-weight: 800; letter-spacing: -0.2px; color: #FFFFFF;">
                      New Order Received
                    </h1>
                    <div style="font-size: 12px; color: #FBE9ED;">
                      ${this.escapeHtml(orderDate)}
                    </div>
                  </td>
                  <td style="padding: 20px 24px; text-align: right; vertical-align: middle;">
                    <div style="display: inline-block; background-color: #FFFFFF; color: #1F1A17; padding: 8px 14px; border: 1px solid #1F1A17; text-align: center;">
                      <div style="font-size: 9px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; color: #6B6259;">Amount</div>
                      <div style="font-size: 18px; font-weight: 800; color: #9E1830; margin-top: 2px;">${this.formatInr(orderData.totalAmount)}</div>
                    </div>
                  </td>
                </tr>
              </table>

              <!-- Summary Strip (Boxy Grid) -->
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-bottom: 1.5px solid #1F1A17; background-color: #FAF6EE;">
                <tr>
                  <td style="padding: 12px 16px; border-right: 1px solid #DDD4C4; width: 38%;">
                    <div style="font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #6B6259;">Order Reference</div>
                    <div style="font-size: 12px; font-weight: 800; font-family: monospace; color: #1F1A17; margin-top: 3px;">${this.escapeHtml(orderData.orderNumber)}</div>
                  </td>
                  <td style="padding: 12px 16px; border-right: 1px solid #DDD4C4; width: 31%;">
                    <div style="font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #6B6259;">Payment Method</div>
                    <div style="font-size: 12px; font-weight: 800; color: #1F1A17; margin-top: 3px;">${this.escapeHtml(orderData.paymentMethod)}</div>
                  </td>
                  <td style="padding: 12px 16px; width: 31%;">
                    <div style="font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #6B6259;">Payment Status</div>
                    <div style="font-size: 11px; font-weight: 800; color: ${isPaid ? '#14532D' : '#92400E'}; margin-top: 3px;">
                      ${isPaid ? 'PAID / VERIFIED' : this.escapeHtml(orderData.paymentStatus)}
                    </div>
                  </td>
                </tr>
              </table>

              <div style="padding: 20px 24px;">
                <!-- Customer & Delivery Box -->
                <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border: 1px solid #1F1A17; margin-bottom: 20px;">
                  <tr>
                    <td style="background-color: #1F1A17; color: #FFFFFF; padding: 8px 14px; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.2px;">
                      Customer &amp; Delivery Details
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 14px;">
                      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="font-size: 13px; line-height: 1.55;">
                        <tr>
                          <td style="width: 120px; color: #6B6259; font-weight: 600; padding: 3px 0;">Customer:</td>
                          <td style="color: #1F1A17; font-weight: 700; padding: 3px 0;" class="no-autolink">${this.escapeHtml(orderData.customer.fullName)}</td>
                        </tr>
                        <tr>
                          <td style="color: #6B6259; font-weight: 600; padding: 3px 0;">Phone:</td>
                          <td style="padding: 3px 0;"><a href="tel:${this.escapeHtml(orderData.customer.phone.replace(/[^0-9+]/g, ''))}" style="color: #9E1830; font-weight: 700; text-decoration: none;">${this.escapeHtml(orderData.customer.phone)}</a></td>
                        </tr>
                        <tr>
                          <td style="color: #6B6259; font-weight: 600; padding: 3px 0;">Email:</td>
                          <td style="color: #1F1A17; padding: 3px 0;">${this.escapeHtml(orderData.customer.email)}</td>
                        </tr>
                        <tr>
                          <td style="color: #6B6259; font-weight: 600; padding: 3px 0; vertical-align: top;">Address:</td>
                          <td style="color: #1F1A17; padding: 3px 0;" class="no-autolink">${this.escapeHtml(fullAddress)}</td>
                        </tr>
                        ${
                          orderData.razorpayPaymentId
                            ? `<tr>
                                <td style="color: #6B6259; font-weight: 600; padding: 3px 0;">Razorpay ID:</td>
                                <td style="font-family: monospace; font-size: 12px; color: #14532D; font-weight: 700; padding: 3px 0;">${this.escapeHtml(orderData.razorpayPaymentId)}</td>
                              </tr>`
                            : ''
                        }
                      </table>
                      <div style="margin-top: 12px;">
                        <a href="${mapsUrl}" target="_blank" class="hm-btn" style="display: inline-block; background-color: #14532D; color: #FFFFFF; padding: 7px 12px; font-size: 11px; font-weight: 700; text-decoration: none; text-transform: uppercase; letter-spacing: 0.5px;">
                          Open in Google Maps &rarr;
                        </a>
                      </div>
                    </td>
                  </tr>
                </table>

                <!-- Invoice Items Box -->
                <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border: 1px solid #1F1A17; border-collapse: collapse;">
                  <thead>
                    <tr style="background-color: #1F1A17; color: #FFFFFF;">
                      <th style="padding: 9px 12px; font-size: 10px; text-transform: uppercase; letter-spacing: 1px; text-align: left; width: 32px;">#</th>
                      <th style="padding: 9px 12px; font-size: 10px; text-transform: uppercase; letter-spacing: 1px; text-align: left;">Item</th>
                      <th style="padding: 9px 12px; font-size: 10px; text-transform: uppercase; letter-spacing: 1px; text-align: center; width: 52px;">Qty</th>
                      <th style="padding: 9px 12px; font-size: 10px; text-transform: uppercase; letter-spacing: 1px; text-align: right; width: 76px;">Rate</th>
                      <th style="padding: 9px 12px; font-size: 10px; text-transform: uppercase; letter-spacing: 1px; text-align: right; width: 88px;">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${itemsRows}
                  </tbody>
                  <tfoot>
                    ${this.renderTotalsRows(orderData, 4)}
                  </tfoot>
                </table>

                <!-- Action CTA -->
                <div style="text-align: center; margin-top: 22px;">
                  <a href="${adminUrl}" class="hm-btn" style="display: inline-block; background-color: #9E1830; color: #FFFFFF; text-decoration: none; padding: 12px 28px; border: 1.5px solid #1F1A17; font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px;">
                    Manage Order &amp; Invoice in Admin &rarr;
                  </a>
                </div>
              </div>

              <!-- Footer -->
              <div style="background-color: #1F1A17; color: #E8E1D5; padding: 12px 20px; text-align: center; font-size: 11px;">
                HM Agarbattis &bull; Peelamedu, Coimbatore &bull; +91 63821 77441
              </div>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    return this.sendBrevoEmail({
      to: [{ email: this.adminNotificationEmail, name: 'HM Brand Admin' }],
      subject: `New Order: ${orderData.orderNumber} - ${this.formatInr(orderData.totalAmount)}`,
      htmlContent,
    });
  }

  /**
   * Send Customer Order Confirmation & Invoice Email (Clean Boxy Receipt Layout)
   */
  async sendCustomerOrderConfirmation(orderData: OrderEmailData): Promise<boolean> {
    const fullAddress = [
      orderData.customer.street,
      orderData.customer.city,
      `${orderData.customer.state} - ${orderData.customer.postalCode}`,
    ]
      .filter(Boolean)
      .join(', ');
    const trackingUrl = `${this.frontendUrl}/account`;
    const orderDate = this.formatDate(orderData.createdAt);
    const isPaid = String(orderData.paymentStatus || '').toUpperCase() === 'COMPLETED';

    const itemsRows = orderData.items
      .map(
        (it) => `
        <tr>
          <td style="padding: 10px 12px; font-size: 13px; color: #1F1A17; font-weight: 700; border-bottom: 1px solid #ECE5D8;">
            ${this.escapeHtml(it.name)}
            ${it.packInfo ? `<div style="font-size: 11px; color: #6B6259; font-weight: 400; margin-top: 2px;">${this.escapeHtml(it.packInfo)}</div>` : ''}
          </td>
          <td style="padding: 10px 12px; font-size: 13px; text-align: center; color: #1F1A17; border-bottom: 1px solid #ECE5D8;">${it.quantity}</td>
          <td style="padding: 10px 12px; font-size: 13px; text-align: right; color: #1F1A17; border-bottom: 1px solid #ECE5D8; white-space: nowrap;">${this.formatInr(it.unitPrice)}</td>
          <td style="padding: 10px 12px; font-size: 13px; text-align: right; font-weight: 700; color: #9E1830; border-bottom: 1px solid #ECE5D8; white-space: nowrap;">${this.formatInr(it.totalPrice)}</td>
        </tr>
      `
      )
      .join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      ${this.getEmailHead(`Invoice & Order Confirmation - ${orderData.orderNumber}`)}
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F6F2EA; margin: 0; padding: 24px 12px; color: #1F1A17;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 620px; margin: 0 auto;" class="hm-shell">
          <tr>
            <td style="background-color: #FFFFFF; border: 1.5px solid #1F1A17;">
              <!-- Header -->
              <div style="background-color: #9E1830; padding: 24px; text-align: center; color: #FFFFFF;">
                <div style="font-size: 10px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; color: #F0C969;">
                  HM AGARBATTIS &amp; FRAGRANCES &bull; TAX INVOICE / RECEIPT
                </div>
                <h1 style="margin: 8px 0 4px; font-size: 24px; font-weight: 800; color: #FFFFFF;">
                  Order Confirmed
                </h1>
                <p style="margin: 0; font-size: 13px; color: #FBE9ED;">
                  Thank you for ordering from HM Agarbattis, Coimbatore.
                </p>
              </div>

              <!-- Invoice Meta Strip -->
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-bottom: 1.5px solid #1F1A17; background-color: #FAF6EE;">
                <tr>
                  <td style="padding: 12px 16px; border-right: 1px solid #DDD4C4; width: 42%;">
                    <div style="font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #6B6259;">Invoice / Order ID</div>
                    <div style="font-size: 12px; font-weight: 800; font-family: monospace; color: #9E1830; margin-top: 3px;">${this.escapeHtml(orderData.orderNumber)}</div>
                  </td>
                  <td style="padding: 12px 16px; border-right: 1px solid #DDD4C4; width: 32%;">
                    <div style="font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #6B6259;">Date</div>
                    <div style="font-size: 11px; font-weight: 700; color: #1F1A17; margin-top: 3px;">${this.escapeHtml(orderDate)}</div>
                  </td>
                  <td style="padding: 12px 16px; width: 26%;">
                    <div style="font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #6B6259;">Status</div>
                    <div style="font-size: 11px; font-weight: 800; color: ${isPaid ? '#14532D' : '#92400E'}; margin-top: 3px;">
                      ${isPaid ? 'PAID' : this.escapeHtml(orderData.paymentStatus)}
                    </div>
                  </td>
                </tr>
              </table>

              <div style="padding: 22px 24px;">
                <p style="font-size: 14px; line-height: 1.6; margin: 0 0 18px; color: #1F1A17;">
                  Vanakkam <strong>${this.escapeHtml(orderData.customer.fullName)}</strong>,<br />
                  We have received your order and our team in Peelamedu, Coimbatore is preparing it for dispatch. Please keep this email as your order invoice.
                </p>

                <!-- Invoice Items Table -->
                <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border: 1px solid #1F1A17; border-collapse: collapse; margin-bottom: 20px;">
                  <thead>
                    <tr style="background-color: #1F1A17; color: #FFFFFF;">
                      <th style="padding: 9px 12px; font-size: 10px; text-transform: uppercase; letter-spacing: 1px; text-align: left;">Product</th>
                      <th style="padding: 9px 12px; font-size: 10px; text-transform: uppercase; letter-spacing: 1px; text-align: center; width: 52px;">Qty</th>
                      <th style="padding: 9px 12px; font-size: 10px; text-transform: uppercase; letter-spacing: 1px; text-align: right; width: 72px;">Rate</th>
                      <th style="padding: 9px 12px; font-size: 10px; text-transform: uppercase; letter-spacing: 1px; text-align: right; width: 84px;">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${itemsRows}
                  </tbody>
                  <tfoot>
                    ${this.renderTotalsRows(orderData, 3)}
                  </tfoot>
                </table>

                <!-- Billing & Shipping Box -->
                <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border: 1px solid #DDD4C4; background-color: #FAF6EE; margin-bottom: 22px;">
                  <tr>
                    <td style="padding: 14px; vertical-align: top; width: 58%; border-right: 1px solid #DDD4C4;">
                      <div style="font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #6B6259; margin-bottom: 6px;">Deliver To</div>
                      <div style="font-size: 12px; line-height: 1.55; color: #1F1A17;" class="no-autolink">
                        <strong>${this.escapeHtml(orderData.customer.fullName)}</strong><br />
                        ${this.escapeHtml(fullAddress)}<br />
                        Phone: ${this.escapeHtml(orderData.customer.phone)}
                      </div>
                    </td>
                    <td style="padding: 14px; vertical-align: top; width: 42%;">
                      <div style="font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #6B6259; margin-bottom: 6px;">Payment Summary</div>
                      <div style="font-size: 12px; line-height: 1.55; color: #1F1A17;">
                        Method: <strong>${this.escapeHtml(orderData.paymentMethod)}</strong><br />
                        Status: <strong>${isPaid ? 'Verified & Paid' : this.escapeHtml(orderData.paymentStatus)}</strong>
                        ${
                          orderData.razorpayPaymentId
                            ? `<br />Ref: <span style="font-family: monospace; font-size: 11px;">${this.escapeHtml(orderData.razorpayPaymentId)}</span>`
                            : ''
                        }
                      </div>
                    </td>
                  </tr>
                </table>

                <!-- CTA -->
                <div style="text-align: center;">
                  <a href="${trackingUrl}" class="hm-btn" style="display: inline-block; background-color: #9E1830; color: #FFFFFF; text-decoration: none; padding: 12px 28px; border: 1.5px solid #1F1A17; font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px;">
                    View Order &amp; Download Invoice &rarr;
                  </a>
                </div>
              </div>

              <!-- Footer -->
              <div style="background-color: #1F1A17; color: #E8E1D5; padding: 14px 20px; text-align: center; font-size: 11px; line-height: 1.6;">
                <strong style="color: #FFFFFF;">HM Agarbattis &bull; Peelamedu, Coimbatore</strong><br />
                Support / WhatsApp: <a href="tel:+916382177441" style="color: #F0C969; text-decoration: none; font-weight: 700;">+91 63821 77441</a>
              </div>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    return this.sendBrevoEmail({
      to: [{ email: orderData.customer.email, name: orderData.customer.fullName }],
      subject: `Invoice & Order Confirmed: ${orderData.orderNumber} - HM Agarbattis`,
      htmlContent,
    });
  }

  /**
   * Send Order Status Update to Customer (Clean Boxy Card)
   */
  async sendCustomerStatusUpdate(
    order: { orderNumber: string; customerEmail: string; customerPhone?: string },
    customerName: string,
    newStatus: string,
    courierData?: { courierName?: string; trackingNumber?: string; courierNote?: string }
  ): Promise<boolean> {
    const statusTitles: Record<string, string> = {
      CONFIRMED: 'Order Confirmed',
      PROCESSING: 'Order Packing in Progress',
      READY_TO_SHIP: 'Packed & Ready for Courier Handover',
      SHIPPED: 'Order Dispatched from Coimbatore',
      DISPATCHED: 'Order Dispatched from Coimbatore',
      DELIVERED: 'Order Delivered',
      CANCELLED: 'Order Cancelled',
    };

    const title = statusTitles[newStatus] || `Order Status: ${newStatus}`;
    const trackingUrl = `${this.frontendUrl}/account`;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      ${this.getEmailHead(`${title} - ${order.orderNumber}`)}
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F6F2EA; margin: 0; padding: 24px 12px; color: #1F1A17;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 580px; margin: 0 auto;" class="hm-shell">
          <tr>
            <td style="background-color: #FFFFFF; border: 1.5px solid #1F1A17;">
              <div style="background-color: #9E1830; color: #FFFFFF; padding: 20px 24px; text-align: center;">
                <div style="font-size: 10px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; color: #F0C969;">HM BRAND COIMBATORE</div>
                <h2 style="margin: 6px 0 0; font-size: 20px; font-weight: 800; color: #FFFFFF;">${this.escapeHtml(title)}</h2>
              </div>
              <div style="padding: 22px 24px; font-size: 14px; line-height: 1.6;">
                <p style="margin-top: 0;">Vanakkam <strong>${this.escapeHtml(customerName)}</strong>,</p>
                <p>Your order <strong style="font-family: monospace;">${this.escapeHtml(order.orderNumber)}</strong> status has been updated to:</p>
                <div style="background-color: #FAF6EE; border: 1px solid #1F1A17; padding: 10px 14px; text-align: center; font-size: 13px; font-weight: 800; color: #9E1830; letter-spacing: 1px; text-transform: uppercase; margin: 14px 0;">
                  ${this.escapeHtml(newStatus)}
                </div>
                ${
                  courierData?.courierName || courierData?.trackingNumber
                    ? `<div style="background-color: #FAF6EE; border: 1px solid #DDD4C4; padding: 12px 14px; margin: 16px 0; font-size: 13px; line-height: 1.6;">
                        <strong>Courier Partner:</strong> ${this.escapeHtml(courierData.courierName || 'HM Express Courier')}<br />
                        ${courierData.trackingNumber ? `<strong>Tracking AWB:</strong> <code style="background: #FFFFFF; border: 1px solid #DDD4C4; padding: 2px 6px;">${this.escapeHtml(courierData.trackingNumber)}</code><br />` : ''}
                        ${courierData.courierNote ? `<span style="font-size: 12px; color: #6B6259;">Note: ${this.escapeHtml(courierData.courierNote)}</span>` : ''}
                      </div>`
                    : ''
                }
                <div style="text-align: center; margin-top: 22px;">
                  <a href="${trackingUrl}" class="hm-btn" style="display: inline-block; background-color: #9E1830; color: #FFFFFF; padding: 11px 26px; border: 1.5px solid #1F1A17; text-decoration: none; font-weight: 800; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">
                    Track Order &amp; Invoice &rarr;
                  </a>
                </div>
              </div>
              <div style="background-color: #1F1A17; color: #E8E1D5; padding: 12px; text-align: center; font-size: 11px;">
                HM Agarbattis &bull; Peelamedu, Coimbatore &bull; +91 63821 77441
              </div>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    return this.sendBrevoEmail({
      to: [{ email: order.customerEmail, name: customerName }],
      subject: `${title} - ${order.orderNumber}`,
      htmlContent,
    });
  }
}

export const emailService = new EmailService();
