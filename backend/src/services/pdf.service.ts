import puppeteer from 'puppeteer';
import { IInvoice } from '../modules/invoices/invoice.model.js';

function formatCurrency(amount: number, currencyCode: string): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
    }).format(amount);
  } catch {
    return `${currencyCode} ${amount.toFixed(2)}`;
  }
}

function formatDate(date: Date | null | undefined): string {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function getTemplateHTML(invoice: IInvoice): string {
  const primaryColor = invoice.colorScheme || '#1B6FEB';
  const font = invoice.font || 'Inter';
  const title = invoice.invoiceTitle || 'Invoice';
  const currency = invoice.currency || 'USD';
  
  // Format dates
  const issueDateStr = formatDate(invoice.issueDate);
  const dueDateStr = invoice.dueDate ? formatDate(invoice.dueDate) : 'N/A';

  // Format line items
  const itemsHTML = invoice.lineItems
    .map(
      (item) => `
      <tr>
        <td style="padding: 12px 8px; border-bottom: 1px solid #E2E8F0; text-align: left;">${item.description}</td>
        <td style="padding: 12px 8px; border-bottom: 1px solid #E2E8F0; text-align: center;">${item.quantity}</td>
        <td style="padding: 12px 8px; border-bottom: 1px solid #E2E8F0; text-align: right;">${formatCurrency(item.unitPrice, currency)}</td>
        <td style="padding: 12px 8px; border-bottom: 1px solid #E2E8F0; text-align: right; font-weight: 600;">${formatCurrency(item.total, currency)}</td>
      </tr>
    `
    )
    .join('');

  // Format signature
  let signatureHTML = '';
  if (invoice.signature) {
    if (invoice.signature.type === 'typed') {
      signatureHTML = `
        <div style="font-family: 'Dancing Script', 'Brush Script MT', cursive; font-size: 28px; color: ${primaryColor}; margin-top: 10px;">
          ${invoice.signature.value}
        </div>
      `;
    } else if (invoice.signature.type === 'drawn') {
      signatureHTML = `
        <img src="${invoice.signature.value}" style="max-height: 60px; max-width: 200px; margin-top: 10px;" alt="Signature" />
      `;
    }
  }

  // Styles per template
  let layoutStyles = '';
  if (invoice.template === 'minimal') {
    layoutStyles = `
      .header { border-bottom: 2px solid #000000; padding-bottom: 20px; }
      .table-header { background-color: transparent !important; color: #000000 !important; border-bottom: 2px solid #000000; }
      .brand-accent { display: none; }
    `;
  } else if (invoice.template === 'modern') {
    layoutStyles = `
      .header { background: linear-gradient(135deg, ${primaryColor} 0%, #0F4FBF 100%); color: white; padding: 30px; border-radius: 8px; }
      .header h1, .header p, .header td { color: white !important; }
      .table-header { background-color: ${primaryColor}; color: white; }
    `;
  } else {
    // Classic
    layoutStyles = `
      .header { border-left: 6px solid ${primaryColor}; padding-left: 20px; }
      .table-header { background-color: #F8FAFF; color: ${primaryColor}; border-bottom: 2px solid ${primaryColor}; }
    `;
  }

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>${title} ${invoice.invoiceNumber}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com">
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
      <link href="https://fonts.googleapis.com/css2?family=Dancing+Script&family=Inter:wght@400;500;600;700&family=Lato:wght@400;700&family=Merriweather:wght@400;700&family=Playfair+Display:wght@400;700&family=Poppins:wght@400;500;600;700&family=Roboto+Mono:wght@400;700&display=swap" rel="stylesheet">
      <style>
        body {
          font-family: '${font}', 'Inter', sans-serif;
          color: #475569;
          font-size: 14px;
          line-height: 1.5;
          margin: 0;
          padding: 40px;
        }
        .container {
          max-width: 800px;
          margin: 0 auto;
        }
        table {
          width: 100%;
          border-collapse: collapse;
        }
        th, td {
          vertical-align: top;
        }
        .text-right {
          text-align: right;
        }
        .text-center {
          text-align: center;
        }
        ${layoutStyles}
      </style>
    </head>
    <body>
      <div class="container">
        <!-- Top Header Info -->
        <table style="width: 100%; margin-bottom: 40px;" class="header">
          <tr>
            <td>
              ${invoice.businessLogo ? `<img src="${invoice.businessLogo}" style="max-height: 50px; max-width: 150px; margin-bottom: 10px;" alt="Logo" />` : ''}
              <h1 style="margin: 0; font-size: 28px; font-weight: 700; color: #0F172A;">${title}</h1>
              <p style="margin: 5px 0 0 0; font-size: 16px; font-weight: 600; color: ${primaryColor};">#${invoice.invoiceNumber}</p>
            </td>
            <td class="text-right">
              <p style="margin: 0 0 5px 0; font-weight: 700; color: #0F172A;">${invoice.businessName || 'Sender Address'}</p>
              <p style="margin: 0; white-space: pre-line;">${invoice.businessAddress || ''}</p>
              ${invoice.businessEmail ? `<p style="margin: 5px 0 0 0;">${invoice.businessEmail}</p>` : ''}
              ${invoice.businessPhone ? `<p style="margin: 2px 0 0 0;">${invoice.businessPhone}</p>` : ''}
            </td>
          </tr>
        </table>

        <!-- Meta Billing Info -->
        <table style="width: 100%; margin-bottom: 40px;">
          <tr>
            <td style="width: 50%;">
              <h3 style="margin: 0 0 10px 0; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #94A3B8;">Bill To:</h3>
              <p style="margin: 0 0 5px 0; font-size: 16px; font-weight: 700; color: #0F172A;">${invoice.clientName}</p>
              <p style="margin: 0; white-space: pre-line;">${invoice.clientAddress || ''}</p>
              ${invoice.clientEmail ? `<p style="margin: 5px 0 0 0; color: ${primaryColor};">${invoice.clientEmail}</p>` : ''}
            </td>
            <td class="text-right" style="width: 50%;">
              <table style="float: right; width: auto; border-spacing: 15px 5px;">
                <tr>
                  <td style="font-weight: 600; color: #94A3B8; text-align: right;">Issue Date:</td>
                  <td style="font-weight: 600; color: #0F172A; text-align: left;">${issueDateStr}</td>
                </tr>
                <tr>
                  <td style="font-weight: 600; color: #94A3B8; text-align: right;">Due Date:</td>
                  <td style="font-weight: 600; color: #0F172A; text-align: left;">${dueDateStr}</td>
                </tr>
              </table>
            </td>
          </tr>
        </table>

        <!-- Line Items Table -->
        <table style="margin-bottom: 40px;">
          <thead>
            <tr class="table-header">
              <th style="padding: 10px 8px; text-align: left; font-weight: 600;">Description</th>
              <th style="padding: 10px 8px; text-align: center; font-weight: 600; width: 80px;">Qty</th>
              <th style="padding: 10px 8px; text-align: right; font-weight: 600; width: 120px;">Unit Price</th>
              <th style="padding: 10px 8px; text-align: right; font-weight: 600; width: 120px;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHTML}
          </tbody>
        </table>

        <!-- Totals & Signature Section -->
        <table style="width: 100%;">
          <tr>
            <td style="width: 50%;">
              ${signatureHTML ? `
                <div style="margin-top: 20px;">
                  <h4 style="margin: 0 0 5px 0; font-size: 12px; font-weight: 600; color: #94A3B8; text-transform: uppercase;">Authorised Signature</h4>
                  ${signatureHTML}
                </div>
              ` : ''}
              
              ${invoice.notes ? `
                <div style="margin-top: 30px; padding-right: 20px;">
                  <h4 style="margin: 0 0 5px 0; font-size: 12px; font-weight: 600; color: #94A3B8; text-transform: uppercase;">Notes / Terms</h4>
                  <p style="margin: 0; font-size: 12px; white-space: pre-line;">${invoice.notes}</p>
                </div>
              ` : ''}
            </td>
            <td style="width: 50%;">
              <table style="width: 100%; border-spacing: 0 8px;">
                <tr>
                  <td style="text-align: right; padding-right: 15px; color: #94A3B8;">Subtotal</td>
                  <td style="text-align: right; font-weight: 600; width: 120px; color: #0F172A;">${formatCurrency(invoice.subtotal, currency)}</td>
                </tr>
                ${invoice.discountAmount && invoice.discountAmount > 0 ? `
                  <tr>
                    <td style="text-align: right; padding-right: 15px; color: #94A3B8;">
                      Discount ${invoice.discountType === 'percentage' ? `(${invoice.discountValue}%)` : ''}
                    </td>
                    <td style="text-align: right; font-weight: 600; color: #EF4444;">-${formatCurrency(invoice.discountAmount, currency)}</td>
                  </tr>
                ` : ''}
                ${invoice.taxEnabled && invoice.taxAmount > 0 ? `
                  <tr>
                    <td style="text-align: right; padding-right: 15px; color: #94A3B8;">
                      ${invoice.taxLabel} (${invoice.taxRate}%)
                    </td>
                    <td style="text-align: right; font-weight: 600; color: #0F172A;">${formatCurrency(invoice.taxAmount, currency)}</td>
                  </tr>
                ` : ''}
                <tr style="font-size: 16px;">
                  <td style="text-align: right; padding-right: 15px; font-weight: 700; color: #0F172A; padding-top: 10px; border-top: 2px solid #E2E8F0;">Grand Total</td>
                  <td style="text-align: right; font-weight: 700; color: ${primaryColor}; padding-top: 10px; border-top: 2px solid #E2E8F0;">${formatCurrency(invoice.total, currency)}</td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </div>
    </body>
    </html>
  `;
}

export async function generateInvoicePDF(invoice: IInvoice): Promise<Buffer> {
  const htmlContent = getTemplateHTML(invoice);
  let browser;
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' as any });
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20px',
        bottom: '20px',
        left: '20px',
        right: '20px',
      },
    });
    return Buffer.from(pdfBuffer);
  } catch (error) {
    console.error('❌ PDF generation failed in Puppeteer:', error);
    throw new Error('PDF generation failed');
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}
