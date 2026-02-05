const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

class PdfService {
    /**
     * Build an Invoice PDF
     * @param {Object} invoice - Invoice object with lines and associations
     * @returns {PDFDocument}
     */
    static generateInvoicePdf(invoice, stream) {
        const doc = new PDFDocument({ margin: 50, size: 'A4' });

        doc.pipe(stream);

        // --- HEADER ---
        this.generateHeader(doc);
        this.generateCustomerInformation(doc, invoice);
        this.generateInvoiceDetails(doc, invoice);

        // --- TABLE ---
        this.generateInvoiceTable(doc, invoice);

        // --- FOOTER & SIGNATURE ---
        this.generateFooter(doc, invoice);

        doc.end();
        return doc;
    }

    static generateHeader(doc) {
        doc.fillColor('#444444')
            .fontSize(20)
            .text('ERP PRO - FACTURE', 50, 50)
            .fontSize(10)
            .text('123 Avenue des Entreprises', 200, 50, { align: 'right' })
            .text('75000 Paris, France', 200, 65, { align: 'right' })
            .text('Contact: contact@erppro.com', 200, 80, { align: 'right' })
            .moveDown();
    }

    static generateCustomerInformation(doc, invoice) {
        const customer = invoice.Customer || invoice.customer || {};

        doc.fillColor('#444444')
            .fontSize(14)
            .text('Facturé à:', 50, 130);

        doc.fontSize(10)
            .font('Helvetica-Bold')
            .text(customer.name || 'Nom du Client', 50, 150)
            .font('Helvetica')
            .text(customer.address || '', 50, 165)
            .text(`${customer.city || ''}, ${customer.country || ''}`, 50, 180)
            .moveDown();
    }

    static generateInvoiceDetails(doc, invoice) {
        doc.fillColor('#444444')
            .fontSize(10)
            .text(`Ref Facture: ${invoice.code}`, 350, 130, { align: 'right' })
            .text(`Date Facture: ${invoice.invoiceDate}`, 350, 145, { align: 'right' })
            .text(`Date Échéance: ${invoice.dueDate || '-'}`, 350, 160, { align: 'right' })
            .text(`Commande: ${invoice.saleOrder?.code || invoice.saleOrderId || '-'}`, 350, 175, { align: 'right' })
            .text(`Site: ${invoice.Site?.name || invoice.siteId || '-'}`, 350, 190, { align: 'right' })
            .text(`Vendeur: ${invoice.saleOrder?.salesperson?.firstName || ''} ${invoice.saleOrder?.salesperson?.lastName || ''}`, 350, 205, { align: 'right' })
            .moveDown();
    }

    static generateInvoiceTable(doc, invoice) {
        let i;
        const invoiceTableTop = 230;
        const totalAmount = parseFloat(invoice.totalAmount);

        doc.font('Helvetica-Bold');
        this.generateTableRow(
            doc,
            invoiceTableTop,
            'Description',
            'Quantité',
            'Prix Unit',
            'Total Net'
        );
        this.generateHr(doc, invoiceTableTop + 20);
        doc.font('Helvetica');

        for (i = 0; i < invoice.lines.length; i++) {
            const line = invoice.lines[i];
            const position = invoiceTableTop + (i + 1) * 30;
            this.generateTableRow(
                doc,
                position,
                line.description,
                parseFloat(line.quantity).toString(),
                parseFloat(line.unitPrice).toLocaleString() + ' Ar',
                parseFloat(line.totalPriceNet).toLocaleString() + ' Ar'
            );
            this.generateHr(doc, position + 20);
        }

        const subtotalPosition = invoiceTableTop + (i + 1) * 30 + 20;

        doc.font('Helvetica-Bold');
        this.generateTableRow(
            doc,
            subtotalPosition,
            '',
            '',
            'Sous-Total:',
            parseFloat(invoice.subtotalAmount).toLocaleString() + ' Ar'
        );

        if (invoice.discountAmount > 0) {
            this.generateTableRow(
                doc,
                subtotalPosition + 25,
                '',
                '',
                `Remise (${invoice.discountPercentage}%):`,
                '-' + parseFloat(invoice.discountAmount).toLocaleString() + ' Ar'
            );
        }

        this.generateTableRow(
            doc,
            subtotalPosition + 50,
            '',
            '',
            'TOTAL NET:',
            parseFloat(invoice.totalAmount).toLocaleString() + ' Ar'
        );
        doc.font('Helvetica');
    }

    static generateFooter(doc, invoice) {
        const bottom = 650;

        // Signature Area
        doc.fontSize(10)
            .font('Helvetica-Bold')
            .text('Signature Client', 50, bottom)
            .text('Signature / Cachet Émetteur', 350, bottom, { align: 'right' });

        doc.font('Helvetica')
            .rect(50, bottom + 15, 150, 80).stroke()
            .rect(345, bottom + 15, 150, 80).stroke();

        doc.fontSize(10)
            .text('Merci de votre confiance.', 50, bottom + 110, { align: 'center', width: 500 });
    }

    static generateTableRow(doc, y, item, quantity, unitCost, lineTotal) {
        doc.fontSize(10)
            .text(item, 50, y, { width: 250 })
            .text(quantity, 300, y, { width: 50, align: 'right' })
            .text(unitCost, 350, y, { width: 90, align: 'right' })
            .text(lineTotal, 440, y, { width: 100, align: 'right' });
    }

    static generateHr(doc, y) {
        doc.strokeColor('#aaaaaa')
            .lineWidth(1)
            .moveTo(50, y)
            .lineTo(550, y)
            .stroke();
    }
}

module.exports = PdfService;
