import PDFDocument from 'pdfkit';
import prisma from '../config/db';
import { AppError } from '../middleware/errorHandler';
import { Response } from 'express';

export class InvoiceService {
  async generateChallanPDF(challanId: string, res: Response) {
    const challan = await prisma.challan.findUnique({
      where: { id: challanId },
      include: {
        customer: true,
        createdBy: { select: { id: true, name: true, role: true } },
        items: {
          include: { product: { select: { id: true, name: true } } },
        },
      },
    });

    if (!challan) {
      throw new AppError('Challan not found.', 404);
    }

    const doc = new PDFDocument({ margin: 50, size: 'A4' });

    // Set response headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=Challan-${challan.challanNumber}.pdf`
    );

    doc.pipe(res);

    // ── Header Section ──
    doc
      .fontSize(24)
      .font('Helvetica-Bold')
      .text('SALES CHALLAN', { align: 'center' });

    doc.moveDown(0.3);
    doc
      .fontSize(10)
      .font('Helvetica')
      .fillColor('#666666')
      .text('ERP CRM Operations Portal', { align: 'center' });

    doc.moveDown(1.5);

    // ── Challan Info & Status ──
    const infoTop = doc.y;

    doc
      .fontSize(10)
      .fillColor('#333333')
      .font('Helvetica-Bold')
      .text('Challan Number:', 50, infoTop)
      .font('Helvetica')
      .text(challan.challanNumber, 160, infoTop);

    doc
      .font('Helvetica-Bold')
      .text('Date:', 50, infoTop + 18)
      .font('Helvetica')
      .text(
        new Date(challan.createdAt).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'long',
          year: 'numeric',
        }),
        160,
        infoTop + 18
      );

    doc
      .font('Helvetica-Bold')
      .text('Status:', 50, infoTop + 36)
      .font('Helvetica')
      .text(challan.status, 160, infoTop + 36);

    doc
      .font('Helvetica-Bold')
      .text('Created By:', 50, infoTop + 54)
      .font('Helvetica')
      .text(challan.createdBy.name, 160, infoTop + 54);

    // Customer info on the right
    doc
      .font('Helvetica-Bold')
      .text('Bill To:', 350, infoTop);

    doc
      .font('Helvetica')
      .text(challan.customer.name, 350, infoTop + 18)
      .text(challan.customer.businessName, 350, infoTop + 33)
      .text(challan.customer.address, 350, infoTop + 48, { width: 200 });

    if (challan.customer.gstNumber) {
      doc
        .font('Helvetica-Bold')
        .text(`GST: `, 350, doc.y + 4, { continued: true })
        .font('Helvetica')
        .text(challan.customer.gstNumber);
    }

    doc.y = Math.max(doc.y, infoTop + 85);
    doc.moveDown(1.5);

    // ── Divider ──
    doc
      .moveTo(50, doc.y)
      .lineTo(545, doc.y)
      .strokeColor('#cccccc')
      .stroke();

    doc.moveDown(1);

    // ── Items Table Header ──
    const tableTop = doc.y;
    const colX = {
      sn: 50,
      product: 80,
      sku: 230,
      price: 330,
      qty: 410,
      total: 470,
    };

    doc
      .fontSize(9)
      .font('Helvetica-Bold')
      .fillColor('#333333');

    doc.text('#', colX.sn, tableTop);
    doc.text('Product', colX.product, tableTop);
    doc.text('SKU', colX.sku, tableTop);
    doc.text('Unit Price', colX.price, tableTop);
    doc.text('Qty', colX.qty, tableTop);
    doc.text('Line Total', colX.total, tableTop);

    doc
      .moveTo(50, tableTop + 15)
      .lineTo(545, tableTop + 15)
      .strokeColor('#cccccc')
      .stroke();

    // ── Items Rows ──
    let rowY = tableTop + 22;
    doc.font('Helvetica').fontSize(9).fillColor('#444444');

    const formatCurrency = (amount: number) =>
      new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
      }).format(amount);

    challan.items.forEach((item: any, index: number) => {
      // Check for page break
      if (rowY > 700) {
        doc.addPage();
        rowY = 50;
      }

      doc.text(String(index + 1), colX.sn, rowY);
      doc.text(item.productNameSnapshot, colX.product, rowY, { width: 140 });
      doc.text(item.productSkuSnapshot, colX.sku, rowY);
      doc.text(formatCurrency(Number(item.productPriceSnapshot)), colX.price, rowY);
      doc.text(String(item.quantity), colX.qty, rowY);
      doc.text(formatCurrency(Number(item.lineTotal)), colX.total, rowY);

      rowY += 20;
    });

    // ── Totals ──
    doc
      .moveTo(50, rowY + 5)
      .lineTo(545, rowY + 5)
      .strokeColor('#cccccc')
      .stroke();

    rowY += 15;

    doc
      .fontSize(10)
      .font('Helvetica-Bold')
      .fillColor('#333333');

    doc.text('Total Quantity:', colX.price, rowY);
    doc.text(String(challan.totalQuantity), colX.qty, rowY);

    rowY += 22;

    doc
      .fontSize(12)
      .font('Helvetica-Bold')
      .fillColor('#1a1a2e');

    doc.text('Grand Total:', colX.price, rowY);
    doc.text(formatCurrency(Number(challan.totalAmount)), colX.total, rowY);

    // ── Footer ──
    doc
      .moveDown(4)
      .fontSize(8)
      .font('Helvetica')
      .fillColor('#999999')
      .text('This is a computer-generated document. No signature is required.', 50, undefined, {
        align: 'center',
      });

    doc
      .moveDown(0.5)
      .text(`Generated on ${new Date().toLocaleString('en-IN')}`, { align: 'center' });

    doc.end();
  }
}

export const invoiceService = new InvoiceService();
