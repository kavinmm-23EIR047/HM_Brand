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

  private get logoUrl(): string {
    return `${this.frontendUrl}/images/hm-brand-logo.png`;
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

  /**
   * Shared responsive shell: solid crimson top band with centered logo + crisp overlapping white card.
   * Clean, spacious, readable across Gmail, Outlook, iOS Mail, and Android.
   */
  private wrapEmailLayout(params: {
    title: string;
    heading: string;
    subtext: string;
    bodyHtml: string;
    ctaLabel: string;
    ctaUrl: string;
  }): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${this.escapeHtml(params.title)}</title>
  <style>
    body, table, td { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    a[x-apple-data-detectors], .no-link a { color: inherit !important; text-decoration: none !important; }
    @media only screen and (max-width: 600px) {
      .email-card { width: 100% !important; }
      .email-pad { padding: 26px 20px !important; }
      .heading { font-size: 24px !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #F4F1EC; color: #26201B; -webkit-font-smoothing: antialiased;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #F4F1EC;">
    <!-- Top Brand Color Band with Logo -->
    <tr>
      <td align="center" style="background-color: #9E1830; padding: 32px 16px 64px 16px;">
        <img
          src="${this.escapeHtml(this.logoUrl)}"
          alt="HM Brand Logo"
          width="60"
          height="60"
          style="display: block; width: 60px; height: 60px; object-fit: contain; background-color: #FFFFFF; border-radius: 12px; padding: 6px; margin: 0 auto;"
        />
      </td>
    </tr>

    <!-- Overlapping White Card -->
    <tr>
      <td align="center" style="padding: 0 16px 32px 16px;">
        <table role="presentation" class="email-card" width="560" cellpadding="0" cellspacing="0" border="0" style="max-width: 560px; width: 100%; background-color: #FFFFFF; border-radius: 8px; margin-top: -42px; box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);">
          <tr>
            <td class="email-pad" style="padding: 36px 36px 28px 36px; text-align: center;">
              <h1 class="heading" style="margin: 0 0 10px 0; font-size: 26px; font-weight: 700; color: #1F1A17; line-height: 1.25;">
                ${this.escapeHtml(params.heading)}
              </h1>
              <p style="margin: 0 0 24px 0; font-size: 14px; line-height: 1.6; color: #5F564D;">
                ${params.subtext}
              </p>

              <!-- Main Content -->
              <div style="text-align: left;">
                ${params.bodyHtml}
              </div>

              <!-- Primary CTA -->
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 28px auto 8px auto;">
                <tr>
                  <td align="center" style="background-color: #9E1830; border-radius: 6px;">
                    <a
                      href="${this.escapeHtml(params.ctaUrl)}"
                      target="_blank"
                      style="display: inline-block; padding: 13px 28px; font-size: 14px; font-weight: 600; color: #FFFFFF; text-decoration: none;"
                    >
                      ${this.escapeHtml(params.ctaLabel)}
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 18px 0 0 0; font-size: 12px; color: #7C7268; line-height: 1.5;">
                Button not working? Copy this link:<br />
                <a href="${this.escapeHtml(params.ctaUrl)}" style="color: #9E1830; word-break: break-all;">${this.escapeHtml(params.ctaUrl)}</a>
              </p>
            </td>
          </tr>
        </table>

        <!-- Simple Contact Footer -->
        <table role="presentation" class="email-card" width="560" cellpadding="0" cellspacing="0" border="0" style="max-width: 560px; width: 100%; margin-top: 18px;">
          <tr>
            <td style="text-align: center; padding: 0 16px; font-size: 12px; line-height: 1.7; color: #6E655C;">
              <strong style="color: #26201B;">HM Agarbattis &amp; Fragrances</strong><br />
              Peelamedu Main Rd, Sowri Palayam, Coimbatore, Tamil Nadu 641028<br />
              Phone: <a href="tel:+916382177441" style="color: #9E1830; text-decoration: none; font-weight: 600;">+91 63821 77441</a>
              &nbsp;&bull;&nbsp;
              <a href="https://www.hmagarbattis.com" style="color: #9E1830; text-decoration: none; font-weight: 600;">hmagarbattis.com</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
  }

  private renderSimpleItemsTable(orderData: OrderEmailData): string {
    const shipping = Math.round(Number(orderData.shippingCost || 0));
    const discount = Math.round(Number(orderData.discountAmount || 0));

    const rows = orderData.items
      .map(
        (it) => `
        <tr>
          <td style="padding: 10px 0; border-bottom: 1px solid #EFEAE2; font-size: 13px; color: #1F1A17;">
            <strong>${this.escapeHtml(it.name)}</strong>
            <div style="font-size: 12px; color: #6E655C;">Qty: ${it.quantity} &times; ${this.formatInr(it.unitPrice)}</div>
          </td>
          <td style="padding: 10px 0; border-bottom: 1px solid #EFEAE2; font-size: 13px; font-weight: 600; color: #1F1A17; text-align: right; white-space: nowrap; vertical-align: top;">
            ${this.formatInr(it.totalPrice)}
          </td>
        </tr>`
      )
      .join('');

    return `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 18px 0 6px 0; border-top: 1px solid #E5DDD0;">
        ${rows}
        <tr>
          <td style="padding: 8px 0 4px 0; font-size: 13px; color: #6E655C;">Subtotal</td>
          <td style="padding: 8px 0 4px 0; font-size: 13px; color: #1F1A17; text-align: right;">${this.formatInr(orderData.subtotal)}</td>
        </tr>
        ${
          discount > 0
            ? `<tr>
                <td style="padding: 4px 0; font-size: 13px; color: #15803D;">Discount</td>
                <td style="padding: 4px 0; font-size: 13px; color: #15803D; text-align: right;">-${this.formatInr(discount)}</td>
              </tr>`
            : ''
        }
        <tr>
          <td style="padding: 4px 0 10px 0; font-size: 13px; color: #6E655C;">Delivery &amp; Fees</td>
          <td style="padding: 4px 0 10px 0; font-size: 13px; color: ${shipping > 0 ? '#1F1A17' : '#15803D'}; text-align: right;">${shipping > 0 ? this.formatInr(shipping) : 'FREE'}</td>
        </tr>
        <tr>
          <td style="padding: 12px 0 0 0; border-top: 1.5px solid #1F1A17; font-size: 15px; font-weight: 700; color: #1F1A17;">Total</td>
          <td style="padding: 12px 0 0 0; border-top: 1.5px solid #1F1A17; font-size: 17px; font-weight: 700; color: #9E1830; text-align: right;">${this.formatInr(orderData.totalAmount)}</td>
        </tr>
      </table>
    `;
  }

  /**
   * Admin New Order Alert — clean, simple, scannable on mobile & desktop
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
    const isPaid = String(orderData.paymentStatus || '').toUpperCase() === 'COMPLETED';

    const bodyHtml = `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #FAF7F2; border-radius: 6px; margin-bottom: 18px;">
        <tr>
          <td style="padding: 14px 16px; font-size: 13px; line-height: 1.7; color: #26201B;">
            <div><strong>Order ID:</strong> <span style="font-family: monospace;">${this.escapeHtml(orderData.orderNumber)}</span></div>
            <div><strong>Date:</strong> ${this.escapeHtml(this.formatDate(orderData.createdAt))}</div>
            <div><strong>Payment:</strong> ${this.escapeHtml(orderData.paymentMethod)} — <strong style="color: ${isPaid ? '#15803D' : '#92400E'};">${isPaid ? 'PAID' : this.escapeHtml(orderData.paymentStatus)}</strong></div>
            ${orderData.razorpayPaymentId ? `<div><strong>Ref ID:</strong> <span style="font-family: monospace; font-size: 12px;">${this.escapeHtml(orderData.razorpayPaymentId)}</span></div>` : ''}
          </td>
        </tr>
      </table>

      <div style="font-size: 13px; line-height: 1.6; color: #26201B; margin-bottom: 6px;" class="no-link">
        <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #7C7268; margin-bottom: 4px;">Customer</div>
        <strong>${this.escapeHtml(orderData.customer.fullName)}</strong><br />
        <a href="tel:${this.escapeHtml(orderData.customer.phone.replace(/[^0-9+]/g, ''))}" style="color: #9E1830; text-decoration: none; font-weight: 600;">${this.escapeHtml(orderData.customer.phone)}</a> &bull; ${this.escapeHtml(orderData.customer.email)}<br />
        ${this.escapeHtml(fullAddress)}<br />
        <a href="${mapsUrl}" target="_blank" style="color: #15803D; font-size: 12px; font-weight: 600; text-decoration: none;">Open in Google Maps &rarr;</a>
      </div>

      ${this.renderSimpleItemsTable(orderData)}
    `;

    const htmlContent = this.wrapEmailLayout({
      title: `New Order ${orderData.orderNumber}`,
      heading: 'New Order Received',
      subtext: `You have a new order worth <strong>${this.formatInr(orderData.totalAmount)}</strong> from <strong>${this.escapeHtml(orderData.customer.fullName)}</strong>.`,
      bodyHtml,
      ctaLabel: 'Open Order in Admin',
      ctaUrl: this.adminOrdersUrl,
    });

    return this.sendBrevoEmail({
      to: [{ email: this.adminNotificationEmail, name: 'HM Brand Admin' }],
      subject: `New Order: ${orderData.orderNumber} (${this.formatInr(orderData.totalAmount)})`,
      htmlContent,
    });
  }

  /**
   * Customer Order Confirmation & Receipt — warm, simple, easy to read on all devices
   */
  async sendCustomerOrderConfirmation(orderData: OrderEmailData): Promise<boolean> {
    const fullAddress = [
      orderData.customer.street,
      orderData.customer.city,
      `${orderData.customer.state} - ${orderData.customer.postalCode}`,
    ]
      .filter(Boolean)
      .join(', ');
    const isPaid = String(orderData.paymentStatus || '').toUpperCase() === 'COMPLETED';
    const trackingUrl = `${this.frontendUrl}/account`;

    const bodyHtml = `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #FAF7F2; border-radius: 6px; margin-bottom: 18px;">
        <tr>
          <td style="padding: 14px 16px; font-size: 13px; line-height: 1.7; color: #26201B;">
            <div><strong>Order ID:</strong> <span style="font-family: monospace; color: #9E1830;">${this.escapeHtml(orderData.orderNumber)}</span></div>
            <div><strong>Date:</strong> ${this.escapeHtml(this.formatDate(orderData.createdAt))}</div>
            <div><strong>Status:</strong> <strong style="color: ${isPaid ? '#15803D' : '#92400E'};">${isPaid ? 'Paid & Confirmed' : this.escapeHtml(orderData.paymentStatus)}</strong></div>
            ${orderData.razorpayPaymentId ? `<div><strong>Payment Ref:</strong> <span style="font-family: monospace; font-size: 12px;">${this.escapeHtml(orderData.razorpayPaymentId)}</span></div>` : ''}
          </td>
        </tr>
      </table>

      ${this.renderSimpleItemsTable(orderData)}

      <div style="margin-top: 18px; padding-top: 14px; border-top: 1px solid #EFEAE2; font-size: 13px; line-height: 1.6; color: #26201B;" class="no-link">
        <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #7C7268; margin-bottom: 4px;">Delivering To</div>
        <strong>${this.escapeHtml(orderData.customer.fullName)}</strong><br />
        ${this.escapeHtml(fullAddress)}<br />
        Phone: ${this.escapeHtml(orderData.customer.phone)}
      </div>
    `;

    const htmlContent = this.wrapEmailLayout({
      title: `Order Confirmed - ${orderData.orderNumber}`,
      heading: `Vanakkam ${orderData.customer.fullName}!`,
      subtext: 'Thank you for your order. We are preparing your parcel with care from Coimbatore and will update you once it ships.',
      bodyHtml,
      ctaLabel: 'View Order & Invoice',
      ctaUrl: trackingUrl,
    });

    return this.sendBrevoEmail({
      to: [{ email: orderData.customer.email, name: orderData.customer.fullName }],
      subject: `Order Confirmed: ${orderData.orderNumber} - HM Agarbattis`,
      htmlContent,
    });
  }

  /**
   * Customer Order Status Update — simple & clear on all devices
   */
  async sendCustomerStatusUpdate(
    order: { orderNumber: string; customerEmail: string; customerPhone?: string },
    customerName: string,
    newStatus: string,
    courierData?: { courierName?: string; trackingNumber?: string; courierNote?: string }
  ): Promise<boolean> {
    const statusTitles: Record<string, string> = {
      CONFIRMED: 'Order Confirmed',
      PROCESSING: 'Being Packed',
      READY_TO_SHIP: 'Ready to Ship',
      SHIPPED: 'Order Dispatched',
      DISPATCHED: 'Order Dispatched',
      DELIVERED: 'Order Delivered',
      CANCELLED: 'Order Cancelled',
    };

    const title = statusTitles[newStatus] || `Status: ${newStatus}`;
    const trackingUrl = `${this.frontendUrl}/account`;

    const bodyHtml = `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #FAF7F2; border-radius: 6px;">
        <tr>
          <td style="padding: 16px; font-size: 13px; line-height: 1.7; color: #26201B;">
            <div><strong>Order ID:</strong> <span style="font-family: monospace;">${this.escapeHtml(order.orderNumber)}</span></div>
            <div><strong>New Status:</strong> <strong style="color: #9E1830;">${this.escapeHtml(newStatus)}</strong></div>
            ${courierData?.courierName ? `<div><strong>Courier:</strong> ${this.escapeHtml(courierData.courierName)}</div>` : ''}
            ${courierData?.trackingNumber ? `<div><strong>Tracking ID:</strong> <span style="font-family: monospace;">${this.escapeHtml(courierData.trackingNumber)}</span></div>` : ''}
            ${courierData?.courierNote ? `<div style="margin-top: 6px; color: #5F564D;">${this.escapeHtml(courierData.courierNote)}</div>` : ''}
          </td>
        </tr>
      </table>
    `;

    const htmlContent = this.wrapEmailLayout({
      title: `${title} - ${order.orderNumber}`,
      heading: title,
      subtext: `Vanakkam <strong>${this.escapeHtml(customerName)}</strong>, here is a quick update on your order.`,
      bodyHtml,
      ctaLabel: 'Track Your Order',
      ctaUrl: trackingUrl,
    });

    return this.sendBrevoEmail({
      to: [{ email: order.customerEmail, name: customerName }],
      subject: `${title}: ${order.orderNumber} - HM Agarbattis`,
      htmlContent,
    });
  }
}

export const emailService = new EmailService();
