/**
 * PDF Export Utility
 * Uses jsPDF + jsPDF-AutoTable to generate PDF reports
 */

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatCurrency, formatDate } from './calculations';

// ─── Export Daily Sales Report to PDF ────────────────────────────────────────
export const exportSalesReportPDF = (data, summary, dateLabel = 'Today') => {
  const doc = new jsPDF();

  // Header
  doc.setFontSize(18);
  doc.setTextColor(37, 99, 235);
  doc.text('DAB Enterprise Ltd', 14, 20);

  doc.setFontSize(13);
  doc.setTextColor(30, 41, 59);
  doc.text('Daily Sales Report', 14, 30);

  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Date: ${dateLabel}`, 14, 38);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 44);

  // Summary box
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text(`Total Transactions: ${summary?.totalTransactions || 0}`, 14, 54);
  doc.text(`Total Units Sold: ${summary?.totalUnitsSold || 0}`, 80, 54);
  doc.text(`Total Revenue: ${formatCurrency(summary?.totalRevenue || 0)}`, 150, 54);

  // Table
  autoTable(doc, {
    startY: 62,
    head: [['#', 'Product Name', 'Sold Qty', 'Unit Price (RWF)', 'Total Price (RWF)', 'Date']],
    body: data.map((row, i) => [
      i + 1,
      row.productName,
      row.soldQuantity,
      Number(row.soldUnitPrice).toLocaleString(),
      Number(row.soldTotalPrice).toLocaleString(),
      formatDate(row.salesDate),
    ]),
    headStyles: { fillColor: [37, 99, 235], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [241, 245, 249] },
    styles: { fontSize: 9 },
  });

  doc.save(`DAB_Sales_Report_${new Date().toISOString().split('T')[0]}.pdf`);
};

// ─── Export Stock Status Report to PDF ───────────────────────────────────────
export const exportStockReportPDF = (data, summary) => {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.setTextColor(37, 99, 235);
  doc.text('DAB Enterprise Ltd', 14, 20);

  doc.setFontSize(13);
  doc.setTextColor(30, 41, 59);
  doc.text('Daily Stock Status Report', 14, 30);

  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 38);

  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text(`Total Products: ${summary?.totalProducts || 0}`, 14, 48);
  doc.text(`Total Stored: ${summary?.totalStored || 0}`, 70, 48);
  doc.text(`Total Sold: ${summary?.totalSold || 0}`, 120, 48);
  doc.text(`Total Remaining: ${summary?.totalRemaining || 0}`, 160, 48);

  autoTable(doc, {
    startY: 56,
    head: [['#', 'Product Name', 'Category', 'Stored Qty', 'Sold Qty', 'Remaining Qty', 'Status']],
    body: data.map((row, i) => [
      i + 1,
      row.productName,
      row.category,
      row.storedQuantity,
      row.soldQuantity,
      row.remainingQuantity,
      row.isLowStock ? 'LOW STOCK' : 'OK',
    ]),
    headStyles: { fillColor: [124, 58, 237], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [241, 245, 249] },
    bodyStyles: { fontSize: 9 },
    didParseCell: (data) => {
      if (data.column.index === 6 && data.cell.raw === 'LOW STOCK') {
        data.cell.styles.textColor = [220, 38, 38];
        data.cell.styles.fontStyle = 'bold';
      }
    },
  });

  doc.save(`DAB_Stock_Report_${new Date().toISOString().split('T')[0]}.pdf`);
};
