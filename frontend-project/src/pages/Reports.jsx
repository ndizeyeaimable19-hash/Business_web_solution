/**
 * Reports Page — DAB Enterprise BWS
 * Daily Sales Report + Daily Stock Status Report
 * Export to PDF and CSV · Print support
 */

import { useState, useEffect } from 'react';
import { reportService } from '../services/reportService';
import Loader from '../components/Loader';
import toast  from 'react-hot-toast';
import { formatCurrency, formatDate } from '../utils/calculations';
import { exportSalesReportPDF, exportStockReportPDF } from '../utils/exportPDF';
import { exportSalesCSV, exportStockCSV }             from '../utils/exportCSV';
import { MdPictureAsPdf, MdTableChart, MdRefresh,
         MdSearch, MdPrint, MdBarChart, MdInventory } from 'react-icons/md';

/* ─── summary mini-card ─────────────────────────────────────────────────────── */
const SumCard = ({ label, value, bg, text }) => (
  <div className={`${bg} rounded-xl p-4 text-center`}>
    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{label}</p>
    <p className={`text-xl font-extrabold mt-1 ${text}`}>{value}</p>
  </div>
);

/* ─── table header cell ─────────────────────────────────────────────────────── */
const TH = ({ children }) => (
  <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide whitespace-nowrap">
    {children}
  </th>
);

const Reports = () => {
  const [tab,          setTab]          = useState('sales');
  const [salesData,    setSalesData]    = useState([]);
  const [salesSummary, setSalesSummary] = useState(null);
  const [stockData,    setStockData]    = useState([]);
  const [stockSummary, setStockSummary] = useState(null);
  const [loading,      setLoading]      = useState(false);
  const [salesDate,    setSalesDate]    = useState(new Date().toISOString().split('T')[0]);
  const [stockSearch,  setStockSearch]  = useState('');

  const loadSales = async () => {
    setLoading(true);
    try {
      const res = await reportService.getSalesReport({ date: salesDate, limit: 200 });
      setSalesData(res.data.data);
      setSalesSummary(res.data.summary);
    } catch { toast.error('Failed to load sales report'); }
    finally  { setLoading(false); }
  };

  const loadStock = async () => {
    setLoading(true);
    try {
      const res = await reportService.getStockReport({ search: stockSearch, limit: 200 });
      setStockData(res.data.data);
      setStockSummary(res.data.summary);
    } catch { toast.error('Failed to load stock report'); }
    finally  { setLoading(false); }
  };

  useEffect(() => { if (tab === 'sales') loadSales(); }, [salesDate, tab]);
  useEffect(() => { if (tab === 'stock') loadStock(); }, [stockSearch, tab]);

  const exportPDF = () => tab === 'sales'
    ? exportSalesReportPDF(salesData, salesSummary, salesDate)
    : exportStockReportPDF(stockData, stockSummary);

  const exportCSV = () => tab === 'sales'
    ? exportSalesCSV(salesData)
    : exportStockCSV(stockData);

  return (
    <div className="space-y-5">

      {/* ── Page header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Reports</h2>
          <p className="text-sm text-slate-500 mt-0.5">Daily sales and stock status reports</p>
        </div>

        {/* Export buttons */}
        <div className="flex flex-wrap gap-2 no-print">
          <button onClick={exportPDF}
            className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700
                       text-white px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors">
            <MdPictureAsPdf size={16} /> PDF
          </button>
          <button onClick={exportCSV}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700
                       text-white px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors">
            <MdTableChart size={16} /> CSV
          </button>
          <button onClick={() => window.print()}
            className="inline-flex items-center gap-2 bg-slate-600 hover:bg-slate-700
                       text-white px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors no-print">
            <MdPrint size={16} /> Print
          </button>
        </div>
      </div>

      {/* ── Tab switcher ── */}
      <div className="flex gap-1 bg-slate-200 p-1 rounded-xl w-fit no-print">
        {[
          { key:'sales', icon: MdBarChart,  label:'Daily Sales Report'  },
          { key:'stock', icon: MdInventory, label:'Stock Status Report' },
        ].map(({ key, icon: Icon, label }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all
              ${tab === key
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'}`}>
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          DAILY SALES REPORT
         ══════════════════════════════════════════════════════════════════════ */}
      {tab === 'sales' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">

          {/* Report toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3
                          px-6 py-4 border-b border-slate-100 bg-slate-50 no-print">
            <h3 className="text-sm font-bold text-slate-800">📊 Daily Sales Report</h3>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-500">Date:</label>
              <input type="date" value={salesDate}
                onChange={e => setSalesDate(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white
                           focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <button onClick={loadSales}
                className="p-2 border border-slate-300 rounded-xl text-slate-500 hover:bg-white transition-colors">
                <MdRefresh size={16} />
              </button>
            </div>
          </div>

          {/* Print header (hidden on screen) */}
          <div className="hidden print:block px-6 pt-6 pb-2">
            <h1 className="text-xl font-bold text-slate-800">DAB Enterprise Ltd — Daily Sales Report</h1>
            <p className="text-sm text-slate-500 mt-1">Date: {salesDate} · Generated: {new Date().toLocaleString()}</p>
          </div>

          <div className="p-6 space-y-5">
            {/* Summary cards */}
            {salesSummary && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <SumCard label="Transactions"  value={salesSummary.totalTransactions}
                  bg="bg-blue-50"   text="text-blue-700" />
                <SumCard label="Units Sold"    value={salesSummary.totalUnitsSold}
                  bg="bg-green-50"  text="text-green-700" />
                <SumCard label="Total Revenue" value={formatCurrency(salesSummary.totalRevenue)}
                  bg="bg-violet-50" text="text-violet-700" />
              </div>
            )}

            {/* Table */}
            {loading ? (
              <div className="flex items-center justify-center h-32"><Loader /></div>
            ) : salesData.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                <span className="text-4xl mb-2">📊</span>
                <p className="font-semibold text-slate-600">No sales on {salesDate}</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <TH>#</TH>
                      <TH>Product Name</TH>
                      <TH>Category</TH>
                      <TH>Sold Qty</TH>
                      <TH>Unit Price (RWF)</TH>
                      <TH>Total Price (RWF)</TH>
                      <TH>Date</TH>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {salesData.map((row, i) => (
                      <tr key={row._id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3.5 text-slate-400 text-xs">{i+1}</td>
                        <td className="px-4 py-3.5 font-semibold text-slate-800">{row.productName}</td>
                        <td className="px-4 py-3.5">
                          <span className="bg-blue-50 text-blue-700 border border-blue-200
                                           text-xs font-semibold px-2.5 py-1 rounded-full">
                            {row.category}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-medium text-slate-700">{row.soldQuantity}</td>
                        <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">
                          {Number(row.soldUnitPrice).toLocaleString()}
                        </td>
                        <td className="px-4 py-3.5 font-bold text-green-700 whitespace-nowrap">
                          {Number(row.soldTotalPrice).toLocaleString()}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                          {formatDate(row.salesDate)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  {salesSummary && (
                    <tfoot>
                      <tr className="bg-slate-50 border-t-2 border-slate-300 font-bold">
                        <td colSpan={3} className="px-4 py-3 text-slate-700">TOTAL</td>
                        <td className="px-4 py-3 text-slate-700">{salesSummary.totalUnitsSold}</td>
                        <td className="px-4 py-3" />
                        <td className="px-4 py-3 text-green-700">
                          {Number(salesSummary.totalRevenue).toLocaleString()}
                        </td>
                        <td />
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          STOCK STATUS REPORT
         ══════════════════════════════════════════════════════════════════════ */}
      {tab === 'stock' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">

          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3
                          px-6 py-4 border-b border-slate-100 bg-slate-50 no-print">
            <h3 className="text-sm font-bold text-slate-800">📦 Stock Status Report</h3>
            <div className="flex items-center gap-2">
              <div className="relative">
                <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input type="text" value={stockSearch}
                  onChange={e => setStockSearch(e.target.value)}
                  placeholder="Search product…"
                  className="pl-8 pr-3 py-2 border border-slate-300 rounded-xl text-sm bg-white
                             focus:outline-none focus:ring-2 focus:ring-purple-500" />
              </div>
              <button onClick={loadStock}
                className="p-2 border border-slate-300 rounded-xl text-slate-500 hover:bg-white transition-colors">
                <MdRefresh size={16} />
              </button>
            </div>
          </div>

          {/* Print header */}
          <div className="hidden print:block px-6 pt-6 pb-2">
            <h1 className="text-xl font-bold text-slate-800">DAB Enterprise Ltd — Stock Status Report</h1>
            <p className="text-sm text-slate-500 mt-1">Generated: {new Date().toLocaleString()}</p>
          </div>

          <div className="p-6 space-y-5">
            {/* Summary */}
            {stockSummary && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <SumCard label="Total Products" value={stockSummary.totalProducts}
                  bg="bg-blue-50"   text="text-blue-700" />
                <SumCard label="Total Stored"   value={stockSummary.totalStored}
                  bg="bg-slate-100" text="text-slate-700" />
                <SumCard label="Total Sold"     value={stockSummary.totalSold}
                  bg="bg-green-50"  text="text-green-700" />
                <SumCard label="Total Remaining" value={stockSummary.totalRemaining}
                  bg="bg-violet-50" text="text-violet-700" />
              </div>
            )}

            {/* Table */}
            {loading ? (
              <div className="flex items-center justify-center h-32"><Loader /></div>
            ) : stockData.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                <span className="text-4xl mb-2">📦</span>
                <p className="font-semibold text-slate-600">No stock data available</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <TH>#</TH>
                      <TH>Product Name</TH>
                      <TH>Category</TH>
                      <TH>Stored Qty</TH>
                      <TH>Sold Qty</TH>
                      <TH>Remaining Qty</TH>
                      <TH>Status</TH>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {stockData.map((row, i) => (
                      <tr key={row._id}
                        className={`hover:bg-slate-50 transition-colors ${row.isLowStock ? 'bg-red-50/40' : ''}`}>
                        <td className="px-4 py-3.5 text-slate-400 text-xs">{i+1}</td>
                        <td className="px-4 py-3.5 font-semibold text-slate-800">{row.productName}</td>
                        <td className="px-4 py-3.5">
                          <span className="bg-blue-50 text-blue-700 border border-blue-200
                                           text-xs font-semibold px-2.5 py-1 rounded-full">
                            {row.category}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-medium text-slate-700">{row.storedQuantity}</td>
                        <td className="px-4 py-3.5 font-medium text-slate-700">{row.soldQuantity}</td>
                        <td className="px-4 py-3.5 font-bold text-slate-800">{row.remainingQuantity}</td>
                        <td className="px-4 py-3.5">
                          {row.isLowStock
                            ? <span className="bg-red-50 text-red-600 border border-red-200 text-xs font-semibold px-2.5 py-1 rounded-full">⚠ Low Stock</span>
                            : <span className="bg-green-50 text-green-700 border border-green-200 text-xs font-semibold px-2.5 py-1 rounded-full">✓ OK</span>
                          }
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  {stockSummary && (
                    <tfoot>
                      <tr className="bg-slate-50 border-t-2 border-slate-300 font-bold">
                        <td colSpan={3} className="px-4 py-3 text-slate-700">TOTAL</td>
                        <td className="px-4 py-3 text-slate-700">{stockSummary.totalStored}</td>
                        <td className="px-4 py-3 text-slate-700">{stockSummary.totalSold}</td>
                        <td className="px-4 py-3 text-violet-700">{stockSummary.totalRemaining}</td>
                        <td />
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
