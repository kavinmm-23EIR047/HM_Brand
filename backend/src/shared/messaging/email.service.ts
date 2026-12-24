import type { TaxInvoice } from '../invoice/tax-invoice';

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
  invoice?: TaxInvoice;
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

  /** Public base for email images. Always the live site: localhost URLs never load inside an inbox. */
  private get assetBaseUrl(): string {
    return (process.env.EMAIL_ASSET_BASE_URL || 'https://www.hmagarbattis.com').replace(/\/+$/, '');
  }

  private get logoUrl(): string {
    // The navbar lockup (mascot + HM BRAND wordmark), 12 KB. The only image in any email.
    return `${this.assetBaseUrl}/images/email/hm-lockup.png`;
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

    const body = JSON.stringify({
      sender: {
        name: this.senderName,
        email: this.senderEmail,
      },
      to: payload.to,
      subject: payload.subject,
      htmlContent: payload.htmlContent,
    });

    const maxAttempts = 3;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        const response = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'api-key': this.apiKey,
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body,
        });

        const data = await response.json().catch(() => ({}));

        if (response.ok) {
          console.log(`[EmailService] Email sent successfully to ${payload.to.map((t) => t.email).join(', ')} (attempt ${attempt})`);
          return true;
        }

        const isTransient = response.status >= 500 || response.status === 429;
        if (isTransient && attempt < maxAttempts) {
          console.warn(
            `[EmailService] Brevo transient error ${response.status} on attempt ${attempt}/${maxAttempts}; retrying...`
          );
          await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
          continue;
        }

        console.error('[EmailService] Brevo API Error:', data);
        return false;
      } catch (error) {
        if (attempt < maxAttempts) {
          console.warn(`[EmailService] Network error sending via Brevo (attempt ${attempt}/${maxAttempts}); retrying...`);
          await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
          continue;
        }
        console.error('[EmailService] Failed to send email via Brevo:', error);
        return false;
      }
    }
    return false;
  }

  /**
   * Shared responsive shell: crimson band with the centred HM Brand logo, then a white card
   * overlapping the band (big heading, brand image, content, one clear button). Tables and
   * inline styles only, so it renders the same in Gmail, Outlook, Apple Mail and Android.
   */
  private wrapEmailLayout(params: {
    title: string;
    heading: string;
    subtext: string;
    bodyHtml: string;
    ctaLabel: string;
    ctaUrl: string;
    preheader?: string;
  }): string {
    const serif = "Georgia, 'Times New Roman', serif";
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>${this.escapeHtml(params.title)}</title>
  <style>
    body, table, td { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    a[x-apple-data-detectors], .no-link a { color: inherit !important; text-decoration: none !important; }
    @media only screen and (max-width: 600px) {
      .email-card { width: 100% !important; }
      .email-pad { padding: 28px 18px !important; }
      .heading { font-size: 28px !important; }
      .banner-pad { padding: 0 18px !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #F4F1EC; color: #26201B; -webkit-font-smoothing: antialiased;">
  <div style="display: none; max-height: 0; overflow: hidden; opacity: 0;">${this.escapeHtml(params.preheader || params.heading)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #F4F1EC;">
    <!-- Pre-header strip -->
    <tr>
      <td align="center" style="padding: 10px 16px; font-size: 11px; color: #8A7F74;">
        <table role="presentation" class="email-card" width="640" cellpadding="0" cellspacing="0" border="0" style="max-width: 640px; width: 100%;">
          <tr>
            <td style="font-size: 11px; color: #8A7F74;">${this.escapeHtml(params.preheader || 'Your HM Brand order update')}</td>
            <td align="right" style="font-size: 11px;"><a href="${this.escapeHtml(params.ctaUrl)}" style="color: #8A7F74; text-decoration: underline;">View online</a></td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Header: the only image in the email is the HM Brand logo (same lockup as the website navbar).
         If an inbox blocks images, the styled alt text still reads "HM BRAND". -->
    <tr>
      <td align="center" style="padding: 0 16px;">
        <table role="presentation" class="email-card" width="640" cellpadding="0" cellspacing="0" border="0" style="max-width: 640px; width: 100%; background-color: #FFFFFF; border-top: 4px solid #9E1830;">
          <tr>
            <td align="center" style="padding: 26px 24px 22px 24px; border-bottom: 1px solid #EFE7DA;">
              <a href="${this.escapeHtml(this.frontendUrl)}" target="_blank" style="text-decoration: none;">
                <img src="${this.escapeHtml(this.logoUrl)}" alt="HM BRAND" width="230" height="53" style="display: block; width: 230px; max-width: 100%; height: auto; border: 0; outline: none; margin: 0 auto; font-family: ${serif}; font-size: 26px; font-weight: 700; letter-spacing: 3px; color: #9E1830;" />
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Content card -->
    <tr>
      <td align="center" style="padding: 0 16px 28px 16px;">
        <table role="presentation" class="email-card" width="640" cellpadding="0" cellspacing="0" border="0" style="max-width: 640px; width: 100%; background-color: #FFFFFF;">
          <tr>
            <td class="email-pad" style="padding: 40px 40px 12px 40px; text-align: center;">
              <h1 class="heading" style="margin: 0 0 12px 0; font-family: ${serif}; font-size: 34px; font-weight: 700; color: #1F1A17; line-height: 1.2;">
                ${this.escapeHtml(params.heading)}
              </h1>
              <p style="margin: 0 auto; max-width: 480px; font-size: 15px; line-height: 1.65; color: #5F564D;">
                ${params.subtext}
              </p>
            </td>
          </tr>
          <tr>
            <td class="email-pad" style="padding: 24px 40px 36px 40px;">
              <div style="text-align: left;">
                ${params.bodyHtml}
              </div>

              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 30px auto 0 auto;">
                <tr>
                  <td align="center" style="background-color: #9E1830; border: 1px solid #7A1224;">
                    <a href="${this.escapeHtml(params.ctaUrl)}" target="_blank" style="display: inline-block; padding: 15px 34px; font-size: 15px; font-weight: 700; color: #FFFFFF; text-decoration: none; letter-spacing: 0.3px;">
                      ${this.escapeHtml(params.ctaLabel)}
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 22px 0 0 0; font-size: 12px; color: #7C7268; line-height: 1.6; text-align: center;">
                If the button doesn&rsquo;t work, copy and paste this link into your browser:<br />
                <a href="${this.escapeHtml(params.ctaUrl)}" style="color: #9E1830; word-break: break-all;">${this.escapeHtml(params.ctaUrl)}</a>
              </p>
            </td>
          </tr>
        </table>

        <!-- Footer -->
        <table role="presentation" class="email-card" width="640" cellpadding="0" cellspacing="0" border="0" style="max-width: 640px; width: 100%; margin-top: 20px;">
          <tr>
            <td style="text-align: center; padding: 0 16px; font-size: 12px; line-height: 1.7; color: #6E655C;">
              <strong style="color: #26201B;">HM Agarbattis &amp; Fragrances</strong> &middot; HM Agarbatti Works (M/s. Jayam Associates)<br />
              Peelamedu Main Rd, Sowri Palayam, Coimbatore, Tamil Nadu 641028<br />
              <a href="tel:+916382177441" style="color: #9E1830; text-decoration: none; font-weight: 600;">+91 63821 77441</a>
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

  private formatInr2(amount?: number): string {
    const n = Number(amount || 0);
    return `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  /**
   * Indian GST tax invoice block (inline-styled tables only, so it renders in Gmail, Outlook and mobile apps).
   * Uses the server-built invoice — the same numbers as the printable A4 invoice on the website.
   */
  private renderInvoiceBlock(orderData: OrderEmailData): string {
    const inv = orderData.invoice;
    if (!inv) return '';
    const th = 'padding: 8px 6px; font-size: 10px; font-weight: 700; letter-spacing: 0.6px; text-transform: uppercase; color: #6B6259; background-color: #FFFFFF; border-bottom: 2px solid #9E1830;';
    const td = 'padding: 9px 6px; font-size: 12px; color: #1F1A17; border-bottom: 1px solid #EFEAE2; vertical-align: top;';
    const num = 'text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums;';
    const label = 'font-size: 10px; font-weight: 700; letter-spacing: 0.8px; text-transform: uppercase; color: #7C7268;';
    const taxCols = inv.isIntraState ? 'CGST + SGST' : 'IGST';

    const rows = inv.rows
      .map((r) => {
        const tax = inv.isIntraState ? r.cgst + r.sgst : r.igst;
        return `
        <tr>
          <td style="${td}">
            <strong>${this.escapeHtml(r.description)}</strong>
            <div style="font-size: 11px; color: #7C7268;">HSN ${this.escapeHtml(r.hsnSac)}${r.kind === 'goods' ? ` &middot; ${r.qty} &times; ${this.formatInr2(r.rate)}` : ''}${r.discount > 0 ? ` &middot; <span style="color: #15803D;">-${this.formatInr2(r.discount)} off</span>` : ''}</div>
          </td>
          <td style="${td} ${num}">${this.formatInr2(r.taxableValue)}</td>
          <td style="${td} ${num} color: #6E655C;">${this.formatInr2(tax)}<div style="font-size: 10px;">@${r.gstRate}%</div></td>
          <td style="${td} ${num} font-weight: 700;">${this.formatInr2(r.total)}</td>
        </tr>`;
      })
      .join('');

    const summaryRow = (k: string, v: string, style = '') =>
      `<tr><td style="padding: 4px 0; font-size: 12px; color: #5F564D; ${style}">${k}</td><td style="padding: 4px 0; font-size: 12px; color: #1F1A17; text-align: right; white-space: nowrap; ${style}">${v}</td></tr>`;

    const t = inv.totals;
    const date = new Date(inv.invoiceDate).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' });

    return `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border: 1px solid #EFE7DA; border-top: 4px solid #9E1830; margin: 4px 0 0 0;">
        <tr>
          <td style="background-color: #9E1830; padding: 12px 14px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
              <td style="font-size: 15px; font-weight: 800; letter-spacing: 2px; color: #FFFFFF;">TAX INVOICE</td>
              <td style="text-align: right; font-size: 11px; color: #F0C969; font-weight: 700;">${this.escapeHtml(inv.payment.statusLabel.toUpperCase())}</td>
            </tr></table>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 14px; border-bottom: 1px solid #E5DDD0; background-color: #FAF6EE;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
              <td style="vertical-align: top; font-size: 12px; line-height: 1.6; color: #26201B; width: 50%;">
                <div style="${label}">Sold by</div>
                <strong>${this.escapeHtml(inv.seller.legalName)}</strong><br />
                ${this.escapeHtml(inv.seller.address)}<br />
                GSTIN: <span style="font-family: monospace; font-weight: 700;">${this.escapeHtml(inv.seller.gstin)}</span><br />
                State: ${this.escapeHtml(inv.seller.stateName)} (${this.escapeHtml(inv.seller.stateCode)})
              </td>
              <td style="vertical-align: top; font-size: 12px; line-height: 1.6; color: #26201B; text-align: right; width: 50%;">
                <div style="${label}">Invoice No.</div>
                <span style="font-family: monospace; font-weight: 700;">${this.escapeHtml(inv.invoiceNumber)}</span><br />
                <div style="${label} margin-top: 6px;">Invoice Date</div>
                ${this.escapeHtml(date)}<br />
                <div style="${label} margin-top: 6px;">Order No.</div>
                <span style="font-family: monospace;">${this.escapeHtml(inv.orderNumber)}</span>
              </td>
            </tr></table>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 14px; border-bottom: 1px solid #E5DDD0;" class="no-link">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
              <td style="vertical-align: top; font-size: 12px; line-height: 1.6; color: #26201B; width: 60%;">
                <div style="${label}">Bill to / Ship to</div>
                <strong>${this.escapeHtml(inv.buyer.name)}</strong><br />
                ${this.escapeHtml(inv.buyer.addressLine)}${inv.buyer.addressLine ? '<br />' : ''}
                ${this.escapeHtml(inv.buyer.cityLine)}<br />
                ${this.escapeHtml(inv.buyer.phone)}${inv.buyer.email ? ` &middot; ${this.escapeHtml(inv.buyer.email)}` : ''}
              </td>
              <td style="vertical-align: top; font-size: 12px; line-height: 1.6; color: #26201B; text-align: right; width: 40%;">
                <div style="${label}">Place of supply</div>
                ${this.escapeHtml(inv.placeOfSupply)}<br />
                <div style="${label} margin-top: 6px;">Payment</div>
                ${this.escapeHtml(inv.payment.method)}
                ${inv.payment.razorpayPaymentId ? `<br /><span style="font-family: monospace; font-size: 11px;">${this.escapeHtml(inv.payment.razorpayPaymentId)}</span>` : ''}
              </td>
            </tr></table>
          </td>
        </tr>
        <tr>
          <td style="padding: 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <th align="left" style="${th}">Description</th>
                <th style="${th} text-align: right;">Taxable</th>
                <th style="${th} text-align: right;">${taxCols}</th>
                <th style="${th} text-align: right;">Amount</th>
              </tr>
              ${rows}
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding: 10px 14px 12px 14px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              ${summaryRow('Items total', this.formatInr2(t.itemsGross))}
              ${t.discount > 0 ? summaryRow(`Discount${inv.couponCode ? ` (${this.escapeHtml(inv.couponCode)})` : ''}`, `-${this.formatInr2(t.discount)}`, 'color: #15803D;') : ''}
              ${t.deliveryFee > 0 ? summaryRow(`Delivery${inv.deliveryZone ? ` (${this.escapeHtml(inv.deliveryZone)})` : ''}`, this.formatInr2(t.deliveryFee)) : summaryRow('Delivery', 'FREE', 'color: #15803D;')}
              ${t.convenienceFee > 0 ? summaryRow('Convenience fee', this.formatInr2(t.convenienceFee)) : ''}
              ${t.otherCharges > 0 ? summaryRow('Other charges', this.formatInr2(t.otherCharges)) : ''}
              <tr><td colspan="2" style="padding: 6px 0 0 0; border-top: 1px dashed #D8CFC2;"></td></tr>
              ${summaryRow('Taxable value', this.formatInr2(t.taxableValue))}
              ${inv.isIntraState
                ? summaryRow(`CGST @ ${inv.seller.gstRatePercent / 2}%`, this.formatInr2(t.cgst)) + summaryRow(`SGST @ ${inv.seller.gstRatePercent / 2}%`, this.formatInr2(t.sgst))
                : summaryRow(`IGST @ ${inv.seller.gstRatePercent}%`, this.formatInr2(t.igst))}
              ${t.roundOff !== 0 ? summaryRow('Round off', this.formatInr2(t.roundOff)) : ''}
              <tr>
                <td style="padding: 10px 0 0 0; border-top: 1.5px solid #1F1A17; font-size: 14px; font-weight: 800; color: #1F1A17;">Grand Total</td>
                <td style="padding: 10px 0 0 0; border-top: 1.5px solid #1F1A17; font-size: 18px; font-weight: 800; color: #9E1830; text-align: right; white-space: nowrap;">${this.formatInr2(t.grandTotal)}</td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding: 10px 14px; background-color: #FAF6EE; border-top: 1px solid #E5DDD0; font-size: 11px; line-height: 1.6; color: #5F564D;">
            <strong style="color: #1F1A17;">Amount in words:</strong> ${this.escapeHtml(inv.amountInWords)}<br />
            Prices are inclusive of GST. Total tax: ${this.formatInr2(t.totalTax)}. This is a computer-generated invoice and does not need a signature.
          </td>
        </tr>
      </table>
    `;
  }

  /** Four-step delivery progress strip used in the customer confirmation email. */
  private renderProgressStrip(activeIndex: number): string {
    const steps = ['Order placed', 'Packing', 'Shipped', 'Delivered'];
    const cells = steps
      .map((label, i) => {
        const done = i <= activeIndex;
        return `<td align="center" style="width: 25%; padding: 0 2px;">
          <div style="height: 4px; background-color: ${done ? '#9E1830' : '#E5DDD0'};"></div>
          <div style="padding-top: 6px; font-size: 11px; font-weight: ${i === activeIndex ? '700' : '500'}; color: ${done ? '#1F1A17' : '#9A8F84'};">${label}</div>
        </td>`;
      })
      .join('');
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 0 0 18px 0;"><tr>${cells}</tr></table>`;
  }

  /** Fallback for orders without a built invoice (should not normally happen). */
  private renderSimpleItemsTable(orderData: OrderEmailData): string {
    if (orderData.invoice) return this.renderInvoiceBlock(orderData);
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
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #FAF6EE; border: 1px solid #E5DDD0; border-radius: 0; margin-bottom: 18px;">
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
      preheader: `New order ${orderData.orderNumber} · ${this.formatInr(orderData.totalAmount)}`,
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
      ${this.renderProgressStrip(0)}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #FAF6EE; border: 1px solid #E5DDD0; border-radius: 0; margin-bottom: 18px;">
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
      subtext: 'Thank you for your order. Your parcel is being packed with care in Coimbatore. Your GST tax invoice is below, and we will email you again when it ships.',
      bodyHtml,
      ctaLabel: 'View Order & Invoice',
      ctaUrl: trackingUrl,
      preheader: `Order ${orderData.orderNumber} confirmed · ${this.formatInr(orderData.totalAmount)} · GST invoice inside`,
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
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #FAF6EE; border: 1px solid #E5DDD0; border-radius: 0;">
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
      preheader: `${title} · ${order.orderNumber}`,
    });

    return this.sendBrevoEmail({
      to: [{ email: order.customerEmail, name: customerName }],
      subject: `${title}: ${order.orderNumber} - HM Agarbattis`,
      htmlContent,
    });
  }
}

export const emailService = new EmailService();
