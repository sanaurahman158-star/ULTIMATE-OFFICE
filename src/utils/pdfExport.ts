import { jsPDF } from 'jspdf';
import { CellData, DatabaseTable, OfficeDocument, PdfDocumentRecord, SheetTab, Transaction } from '../types/office';
import { colIndexToLetter, evaluateFormula, formatCellValue } from './spreadsheetEngine';

export function exportSpreadsheetPdf(sheet: SheetTab, title: string, currency = 'USD') {
  const doc = new jsPDF({
    orientation: sheet.cols > 6 ? 'landscape' : 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 18;

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42); // slate-900
  doc.text(title || 'ULTIMATE OFFICE Spreadsheet', 14, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139); // slate-500
  y += 7;
  doc.text(`Sheet: ${sheet.name}  |  Generated on ${new Date().toLocaleDateString()}`, 14, y);

  y += 8;

  // Render Table Grid
  const maxExportCols = Math.min(sheet.cols, 12);
  const colWidth = (pageWidth - 28) / maxExportCols;
  const rowHeight = 7.5;

  // Column Headers (A, B, C...)
  doc.setFillColor(241, 245, 249); // slate-100
  doc.rect(14, y, pageWidth - 28, rowHeight, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);

  for (let c = 0; c < maxExportCols; c++) {
    const colLetter = colIndexToLetter(c);
    doc.text(colLetter, 14 + c * colWidth + colWidth / 2, y + 5, { align: 'center' });
  }

  y += rowHeight;

  // Find max row with content
  let maxActiveRow = 1;
  for (let r = 1; r <= sheet.rows; r++) {
    for (let c = 0; c < maxExportCols; c++) {
      const cellId = `${colIndexToLetter(c)}${r}`;
      if (sheet.cells[cellId]?.value || sheet.cells[cellId]?.formula) {
        maxActiveRow = r;
      }
    }
  }
  maxActiveRow = Math.min(Math.max(maxActiveRow + 1, 10), sheet.rows);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);

  for (let r = 1; r <= maxActiveRow; r++) {
    if (y + rowHeight > doc.internal.pageSize.getHeight() - 15) {
      doc.addPage();
      y = 15;
    }

    // Alternating background
    if (r % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(14, y, pageWidth - 28, rowHeight, 'F');
    }

    doc.setDrawColor(226, 232, 240);
    doc.rect(14, y, pageWidth - 28, rowHeight, 'S');

    for (let c = 0; c < maxExportCols; c++) {
      const cellId = `${colIndexToLetter(c)}${r}`;
      const cell: CellData | undefined = sheet.cells[cellId];
      if (cell) {
        let text = '';
        if (cell.formula) {
          const evalVal = evaluateFormula(cell.formula, sheet.cells);
          text = formatCellValue(evalVal, cell.format, currency);
        } else if (cell.value !== undefined) {
          text = formatCellValue(cell.value, cell.format, currency);
        }

        if (cell.bold) {
          doc.setFont('helvetica', 'bold');
        } else {
          doc.setFont('helvetica', 'normal');
        }

        doc.setTextColor(cell.color ? 20 : 15, 23, 42);

        const xPos = cell.align === 'right' 
          ? 14 + (c + 1) * colWidth - 2 
          : cell.align === 'center'
          ? 14 + c * colWidth + colWidth / 2
          : 14 + c * colWidth + 2;

        const align = (cell.align === 'right' || cell.align === 'center') ? cell.align : 'left';
        
        // Truncate text if it overflows cell width
        const maxLen = Math.floor(colWidth / 2.2);
        const display = text.length > maxLen ? text.substring(0, maxLen - 2) + '..' : text;
        doc.text(display, xPos, y + 5, { align });
      }
    }
    y += rowHeight;
  }

  // Footer
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('ULTIMATE OFFICE — Enterprise Suite Export', 14, doc.internal.pageSize.getHeight() - 8);

  const cleanFilename = (title || 'spreadsheet').replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`${cleanFilename}.pdf`);
}

export function exportDocumentPdf(document: OfficeDocument, companyName = 'MS TECHNOLOGIES') {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 16;

  // Corporate Banner
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(220, 38, 38); // red-600
  doc.text(companyName.toUpperCase(), 18, y);

  y += 7;
  // Document Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42);
  doc.text(document.title || 'Untitled Document', 18, y);

  y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`Author: ${document.author}  |  Updated: ${new Date(document.updatedAt).toLocaleDateString()}`, 18, y);

  y += 5;
  doc.setDrawColor(203, 213, 225);
  doc.line(18, y, pageWidth - 18, y);

  y += 10;

  // Convert HTML content into clean readable text blocks
  const tempDiv = window.document.createElement('div');
  tempDiv.innerHTML = document.content;

  const childNodes = Array.from(tempDiv.childNodes);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(30, 41, 59);

  for (const node of childNodes) {
    if (y > doc.internal.pageSize.getHeight() - 25) {
      doc.addPage();
      y = 20;
    }

    const text = (node.textContent || '').trim();
    if (!text) continue;

    const el = node as HTMLElement;
    const tagName = el.tagName ? el.tagName.toLowerCase() : 'p';

    if (tagName === 'h1') {
      y += 4;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      const lines = doc.splitTextToSize(text, pageWidth - 36);
      doc.text(lines, 18, y);
      y += lines.length * 7 + 2;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
    } else if (tagName === 'h2' || tagName === 'h3') {
      y += 3;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(30, 41, 59);
      const lines = doc.splitTextToSize(text, pageWidth - 36);
      doc.text(lines, 18, y);
      y += lines.length * 6 + 2;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
    } else if (tagName === 'blockquote') {
      doc.setFillColor(248, 250, 252);
      doc.rect(18, y - 4, pageWidth - 36, 12, 'F');
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(71, 85, 105);
      const lines = doc.splitTextToSize(`"${text}"`, pageWidth - 42);
      doc.text(lines, 22, y + 2);
      y += lines.length * 5 + 6;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(30, 41, 59);
    } else {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(51, 65, 85);
      const lines = doc.splitTextToSize(text, pageWidth - 36);
      doc.text(lines, 18, y);
      y += lines.length * 5.5 + 4;
    }
  }

  // Footer
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('ULTIMATE OFFICE — Enterprise Word Processor', 18, doc.internal.pageSize.getHeight() - 8);

  const cleanFilename = (document.title || 'document').replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`${cleanFilename}.pdf`);
}

export function exportAccountingPnlPdf(transactions: Transaction[], businessName: string, currency = 'USD') {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 20;

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text('PROFIT & LOSS STATEMENT', 18, y);

  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(71, 85, 105);
  doc.text(`${businessName}  |  Financial Period: Q1 2026`, 18, y);

  y += 8;
  doc.setDrawColor(203, 213, 225);
  doc.line(18, y, pageWidth - 18, y);
  y += 8;

  // Calculate totals
  const incomeTx = transactions.filter(t => t.type === 'income');
  const expenseTx = transactions.filter(t => t.type === 'expense');

  const totalIncome = incomeTx.reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = expenseTx.reduce((sum, t) => sum + t.amount, 0);
  const netProfit = totalIncome - totalExpense;

  // Income Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(22, 163, 74); // emerald-600
  doc.text('1. OPERATING REVENUE & INCOME', 18, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);

  incomeTx.forEach(tx => {
    doc.text(tx.description, 22, y);
    doc.text(`${currency} ${tx.amount.toLocaleString()}`, pageWidth - 22, y, { align: 'right' });
    y += 5.5;
  });

  y += 2;
  doc.setFont('helvetica', 'bold');
  doc.text('Total Operating Income:', 18, y);
  doc.text(`${currency} ${totalIncome.toLocaleString()}`, pageWidth - 22, y, { align: 'right' });

  y += 10;

  // Expense Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(220, 38, 38); // red-600
  doc.text('2. OPERATING EXPENSES', 18, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);

  expenseTx.forEach(tx => {
    doc.text(tx.description, 22, y);
    doc.text(`${currency} ${tx.amount.toLocaleString()}`, pageWidth - 22, y, { align: 'right' });
    y += 5.5;
  });

  y += 2;
  doc.setFont('helvetica', 'bold');
  doc.text('Total Operating Expenses:', 18, y);
  doc.text(`${currency} ${totalExpense.toLocaleString()}`, pageWidth - 22, y, { align: 'right' });

  y += 12;

  // Net Profit Box
  doc.setFillColor(netProfit >= 0 ? 240 : 254, netProfit >= 0 ? 253 : 242, netProfit >= 0 ? 244 : 242);
  doc.rect(18, y - 4, pageWidth - 36, 16, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(netProfit >= 0 ? 22 : 185, netProfit >= 0 ? 101 : 28, netProfit >= 0 ? 52 : 28);
  doc.text('NET OPERATING PROFIT / (LOSS):', 24, y + 6);
  doc.text(`${currency} ${netProfit.toLocaleString()}`, pageWidth - 24, y + 6, { align: 'right' });

  // Footer
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('Audited by ULTIMATE OFFICE Enterprise Accounting Engine', 18, doc.internal.pageSize.getHeight() - 8);

  doc.save(`Profit_and_Loss_Statement_${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportInvoicePdf(invoiceData: {
  invoiceNum: string;
  clientName: string;
  clientEmail: string;
  date: string;
  dueDate: string;
  businessName: string;
  currency: string;
  taxRate: number;
  items: { description: string; qty: number; rate: number }[];
}) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 20;

  // Brand Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(15, 23, 42);
  doc.text(invoiceData.businessName || 'ULTIMATE OFFICE', 18, y);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(79, 70, 229); // indigo-600
  doc.text('INVOICE', pageWidth - 18, y, { align: 'right' });

  y += 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Invoice No: ${invoiceData.invoiceNum}`, pageWidth - 18, y, { align: 'right' });

  y += 5;
  doc.text(`Date: ${invoiceData.date}`, pageWidth - 18, y, { align: 'right' });
  y += 5;
  doc.text(`Due Date: ${invoiceData.dueDate}`, pageWidth - 18, y, { align: 'right' });

  // Bill To
  y -= 10;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text('BILLED TO:', 18, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.text(invoiceData.clientName, 18, y);
  y += 5;
  doc.text(invoiceData.clientEmail, 18, y);

  y += 15;

  // Items Table Header
  doc.setFillColor(241, 245, 249);
  doc.rect(18, y, pageWidth - 36, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);

  doc.text('DESCRIPTION', 22, y + 5.5);
  doc.text('QTY', pageWidth - 80, y + 5.5, { align: 'center' });
  doc.text('RATE', pageWidth - 50, y + 5.5, { align: 'right' });
  doc.text('AMOUNT', pageWidth - 22, y + 5.5, { align: 'right' });

  y += 8;

  let subtotal = 0;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);

  invoiceData.items.forEach(item => {
    const itemTotal = item.qty * item.rate;
    subtotal += itemTotal;

    doc.setDrawColor(241, 245, 249);
    doc.line(18, y + 7, pageWidth - 18, y + 7);

    doc.text(item.description, 22, y + 5);
    doc.text(String(item.qty), pageWidth - 80, y + 5, { align: 'center' });
    doc.text(`${invoiceData.currency} ${item.rate.toLocaleString()}`, pageWidth - 50, y + 5, { align: 'right' });
    doc.text(`${invoiceData.currency} ${itemTotal.toLocaleString()}`, pageWidth - 22, y + 5, { align: 'right' });

    y += 8;
  });

  const taxAmount = (subtotal * invoiceData.taxRate) / 100;
  const grandTotal = subtotal + taxAmount;

  y += 6;

  // Subtotal & Tax & Total
  doc.setFont('helvetica', 'normal');
  doc.text('Subtotal:', pageWidth - 70, y);
  doc.text(`${invoiceData.currency} ${subtotal.toLocaleString()}`, pageWidth - 22, y, { align: 'right' });

  y += 6;
  doc.text(`Tax (${invoiceData.taxRate}%):`, pageWidth - 70, y);
  doc.text(`${invoiceData.currency} ${taxAmount.toLocaleString()}`, pageWidth - 22, y, { align: 'right' });

  y += 7;
  doc.setFillColor(238, 242, 255);
  doc.rect(pageWidth - 85, y - 4, 67, 10, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(67, 56, 202);
  doc.text('Total Due:', pageWidth - 80, y + 3);
  doc.text(`${invoiceData.currency} ${grandTotal.toLocaleString()}`, pageWidth - 22, y + 3, { align: 'right' });

  // Footer
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('Thank you for your business. Please remit payment by the due date.', 18, doc.internal.pageSize.getHeight() - 10);

  doc.save(`${invoiceData.invoiceNum}.pdf`);
}

export function exportDatabasePdf(table: DatabaseTable) {
  const doc = new jsPDF({
    orientation: table.columns.length > 5 ? 'landscape' : 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 18;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text(`Database: ${table.name}`, 14, y);

  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`${table.description || 'Record Export'}  |  Total: ${table.rows.length} records`, 14, y);

  y += 8;

  const colWidth = (pageWidth - 28) / Math.max(table.columns.length, 1);
  const rowHeight = 7.5;

  // Header
  doc.setFillColor(241, 245, 249);
  doc.rect(14, y, pageWidth - 28, rowHeight, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);

  table.columns.forEach((col, idx) => {
    doc.text(col.label, 14 + idx * colWidth + 2, y + 5);
  });

  y += rowHeight;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);

  table.rows.forEach((row, rIdx) => {
    if (y + rowHeight > doc.internal.pageSize.getHeight() - 15) {
      doc.addPage();
      y = 15;
    }

    if (rIdx % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(14, y, pageWidth - 28, rowHeight, 'F');
    }

    table.columns.forEach((col, cIdx) => {
      const val = row[col.id] !== undefined ? String(row[col.id]) : '';
      const maxLen = Math.floor(colWidth / 2.2);
      const display = val.length > maxLen ? val.substring(0, maxLen - 2) + '..' : val;
      doc.text(display, 14 + cIdx * colWidth + 2, y + 5);
    });

    y += rowHeight;
  });

  doc.save(`${table.id}_records.pdf`);
}

export function exportStudioPdf(
  pdfRecord: PdfDocumentRecord,
  companyName = 'MS TECHNOLOGIES',
  productName = 'ULTIMATE OFFICE'
) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let y = 18;

  // Crimson Accent Header Bar
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(220, 38, 38);
  doc.text(companyName.toUpperCase(), 18, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`${productName} Certified PDF · ${pdfRecord.id}`, 18, y + 5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(220, 38, 38);
  doc.text('OFFICIALLY VERIFIED', pageWidth - 18, y + 2, { align: 'right' });

  y += 9;
  doc.setDrawColor(220, 38, 38);
  doc.setLineWidth(0.6);
  doc.line(18, y, pageWidth - 18, y);
  doc.setLineWidth(0.2);

  y += 10;

  // Document Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(15, 23, 42);
  doc.text(pdfRecord.title.replace(/\.pdf$/i, ''), 18, y);
  y += 9;

  // Render HTML content safely into structured paragraphs
  const tempDiv = window.document.createElement('div');
  tempDiv.innerHTML = pdfRecord.content || `<p>${pdfRecord.title}</p>`;
  const nodes = Array.from(tempDiv.childNodes);

  for (const node of nodes) {
    if (y > pageHeight - 32) {
      doc.addPage();
      y = 20;
    }
    const text = (node.textContent || '').trim();
    if (!text) continue;
    const tag = (node as HTMLElement).tagName?.toLowerCase() || 'p';

    if (tag === 'h1' || tag === 'h2' || tag === 'h3') {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(tag === 'h1' ? 14 : 12);
      doc.setTextColor(15, 23, 42);
      const lines = doc.splitTextToSize(text, pageWidth - 36);
      doc.text(lines, 18, y);
      y += lines.length * 6 + 3;
    } else {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(51, 65, 85);
      const lines = doc.splitTextToSize(text, pageWidth - 36);
      doc.text(lines, 18, y);
      y += lines.length * 5.2 + 3.5;
    }
  }

  // Render recorded annotations summary block if present
  const annos = pdfRecord.annotations || [];
  if (annos.length > 0) {
    if (y > pageHeight - 40) {
      doc.addPage();
      y = 20;
    }
    y += 4;
    doc.setDrawColor(226, 232, 240);
    doc.line(18, y, pageWidth - 18, y);
    y += 6;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text('APPLIED STAMPS & SEALS:', 18, y);
    y += 5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    annos.forEach((a) => {
      const label =
        a.type === 'stamp'
          ? `[STAMP] ${a.stampType || 'OFFICIAL'} (Page ${a.page})`
          : a.type === 'signature'
            ? `[SEAL] ${a.text || `${companyName} Digital Seal`} (Page ${a.page})`
            : `[HIGHLIGHT] Note annotation (Page ${a.page})`;
      doc.setTextColor(a.type === 'stamp' ? 220 : 37, a.type === 'stamp' ? 38 : 99, a.type === 'stamp' ? 38 : 235);
      doc.text(label, 20, y);
      y += 4.5;
    });
  }

  // Footer
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Generated via ${productName} by ${companyName} · ${new Date().toLocaleDateString()}`,
    18,
    pageHeight - 10
  );

  const cleanName = pdfRecord.title.replace(/\.pdf$/i, '').replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`${cleanName || 'document'}.pdf`);
}
