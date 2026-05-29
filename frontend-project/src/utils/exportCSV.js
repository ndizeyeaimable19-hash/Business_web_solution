/**
 * CSV Export Utility
 */

export const exportToCSV = (data, filename, headers) => {
  if (!data || data.length === 0) return;

  const csvRows = [];

  // Add headers
  csvRows.push(headers.join(','));

  // Add data rows
  data.forEach((row) => {
    const values = headers.map((header) => {
      const key = header.toLowerCase().replace(/\s+/g, '');
      const val = row[key] ?? '';
      // Escape commas and quotes
      return `"${String(val).replace(/"/g, '""')}"`;
    });
    csvRows.push(values.join(','));
  });

  const csvContent = csvRows.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

export const exportSalesCSV = (data) => {
  const headers = ['ProductName', 'SoldQuantity', 'SoldUnitPrice', 'SoldTotalPrice', 'SalesDate'];
  const rows = data.map((r) => ({
    productname: r.productName,
    soldquantity: r.soldQuantity,
    soldunitprice: r.soldUnitPrice,
    soldtotalprice: r.soldTotalPrice,
    salesdate: new Date(r.salesDate).toLocaleDateString(),
  }));
  exportToCSV(rows, 'DAB_Sales_Report', headers);
};

export const exportStockCSV = (data) => {
  const headers = ['ProductName', 'Category', 'StoredQuantity', 'SoldQuantity', 'RemainingQuantity'];
  const rows = data.map((r) => ({
    productname: r.productName,
    category: r.category,
    storedquantity: r.storedQuantity,
    soldquantity: r.soldQuantity,
    remainingquantity: r.remainingQuantity,
  }));
  exportToCSV(rows, 'DAB_Stock_Report', headers);
};
