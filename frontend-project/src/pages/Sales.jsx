/**
 * Sales Page — DAB Enterprise BWS
 * Insert on form · Delete / Update / Retrieve on table
 * Auto-updates stock when a sale is recorded
 */

import { useState, useEffect, useCallback } from 'react';
import { salesService }   from '../services/salesService';
import { productService } from '../services/productService';
import Loader from '../components/Loader';
import toast  from 'react-hot-toast';
import { formatCurrency, formatDate } from '../utils/calculations';
import { MdAdd, MdEdit, MdDelete, MdSearch, MdRefresh, MdClose } from 'react-icons/md';

const TODAY = new Date().toISOString().split('T')[0];
const EMPTY = { productId:'', soldQuantity:'', soldUnitPrice:'', salesDate: TODAY, notes:'' };

/* ─── shared field wrapper ─────────────────────────────────────────────────── */
const Field = ({ label, error, children, span2 = false }) => (
  <div className={span2 ? 'sm:col-span-2' : ''}>
    <label className="block text-xs font-semibold text-slate-600 mb-1.5">{label}</label>
    {children}
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
);

const inputCls = (err) =>
  `w-full px-3 py-2.5 border rounded-xl text-sm bg-white
   focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors
   ${err ? 'border-red-400 bg-red-50' : 'border-slate-300'}`;

/* ─── Delete confirmation modal ────────────────────────────────────────────── */
const DeleteModal = ({ item, onConfirm, onCancel }) => (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
    <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
      <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
        <MdDelete size={22} className="text-red-600" />
      </div>
      <h3 className="text-base font-bold text-slate-800 text-center">Delete Sale?</h3>
      <p className="text-sm text-slate-500 text-center mt-2 mb-5">
        Sale for <strong>{item.productId?.productName}</strong> will be removed
        and stock will be restored automatically.
      </p>
      <div className="flex gap-3">
        <button onClick={onConfirm}
          className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors">
          Yes, Delete
        </button>
        <button onClick={onCancel}
          className="flex-1 border border-slate-300 text-slate-600 py-2.5 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors">
          Cancel
        </button>
      </div>
    </div>
  </div>
);

const Sales = () => {
  const [sales,      setSales]      = useState([]);
  const [products,   setProducts]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm,   setShowForm]   = useState(false);
  const [editItem,   setEditItem]   = useState(null);
  const [form,       setForm]       = useState(EMPTY);
  const [errors,     setErrors]     = useState({});
  const [search,     setSearch]     = useState('');
  const [page,       setPage]       = useState(1);
  const [pagination, setPagination] = useState({ totalPages:1, total:0 });
  const [delConfirm, setDelConfirm] = useState(null);
  const [dateFilter, setDateFilter] = useState({ startDate:'', endDate:'' });

  /* ── fetch ── */
  const fetchSales = useCallback(async () => {
    setLoading(true);
    try {
      const res = await salesService.getAll({ search, page, limit:10, ...dateFilter });
      setSales(res.data.data);
      setPagination(res.data.pagination);
    } catch { toast.error('Failed to load sales'); }
    finally  { setLoading(false); }
  }, [search, page, dateFilter]);

  useEffect(() => { fetchSales(); }, [fetchSales]);
  useEffect(() => {
    productService.getAll({ limit:200 })
      .then(r => setProducts(r.data.data))
      .catch(() => {});
  }, []);

  /* ── helpers ── */
  const set = (f) => (e) => {
    setForm(p => ({ ...p, [f]: e.target.value }));
    if (errors[f]) setErrors(p => ({ ...p, [f]:'' }));
  };

  const onProductChange = (id) => {
    const p = products.find(x => x._id === id);
    setForm(f => ({ ...f, productId: id, soldUnitPrice: p ? p.unitPrice : '' }));
    if (errors.productId) setErrors(p => ({ ...p, productId:'' }));
  };

  const validate = () => {
    const e = {};
    if (!form.productId)                              e.productId    = 'Select a product';
    if (!form.soldQuantity || Number(form.soldQuantity) < 1) e.soldQuantity = 'At least 1';
    if (form.soldUnitPrice === '' || Number(form.soldUnitPrice) < 0) e.soldUnitPrice = 'Valid price required';
    if (!form.salesDate)                              e.salesDate    = 'Date is required';
    return e;
  };

  const openAdd  = () => { setEditItem(null); setForm(EMPTY); setErrors({}); setShowForm(true); };
  const openEdit = (s) => {
    setEditItem(s);
    setForm({
      productId:     s.productId?._id || s.productId,
      soldQuantity:  s.soldQuantity,
      soldUnitPrice: s.soldUnitPrice,
      salesDate:     new Date(s.salesDate).toISOString().split('T')[0],
      notes:         s.notes || '',
    });
    setErrors({});
    setShowForm(true);
  };
  const closeForm = () => { setShowForm(false); setEditItem(null); setForm(EMPTY); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      const payload = { ...form, soldQuantity: Number(form.soldQuantity), soldUnitPrice: Number(form.soldUnitPrice) };
      if (editItem) {
        await salesService.update(editItem._id, payload);
        toast.success('Sale updated');
      } else {
        const res = await salesService.create(payload);
        toast.success(`Sale recorded! Remaining stock: ${res.data.updatedStock?.remainingQuantity ?? '—'}`);
      }
      closeForm();
      fetchSales();
    } catch (err) { toast.error(err.response?.data?.message || 'Operation failed'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    try { await salesService.delete(id); toast.success('Sale deleted, stock restored'); setDelConfirm(null); fetchSales(); }
    catch { toast.error('Delete failed'); }
  };

  const selectedProduct = products.find(p => p._id === form.productId);
  const autoTotal = (Number(form.soldQuantity)||0) * (Number(form.soldUnitPrice)||0);

  return (
    <div className="space-y-5">

      {/* ── Page header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Sales</h2>
          <p className="text-sm text-slate-500 mt-0.5">{pagination.total} transactions recorded</p>
        </div>
        <button onClick={openAdd}
          className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700
                     text-white px-4 py-2.5 rounded-xl text-sm font-semibold
                     shadow-sm shadow-green-200 transition-colors">
          <MdAdd size={18} /> Record Sale
        </button>
      </div>

      {/* ── Form ── */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
            <h3 className="text-sm font-bold text-slate-800">
              {editItem ? '✏️  Edit Sale' : '➕  Record New Sale'}
            </h3>
            <button onClick={closeForm}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors">
              <MdClose size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              {/* Product — full width */}
              <Field label="Product *" error={errors.productId} span2>
                <select value={form.productId} onChange={e => onProductChange(e.target.value)}
                  className={inputCls(errors.productId)}>
                  <option value="">Select a product…</option>
                  {products.map(p => (
                    <option key={p._id} value={p._id}>
                      {p.productName} — Stock: {p.quantity} | {formatCurrency(p.unitPrice)}
                    </option>
                  ))}
                </select>
                {selectedProduct && (
                  <p className="text-xs text-slate-500 mt-1.5">
                    Available stock: <strong className="text-slate-700">{selectedProduct.quantity}</strong> units
                  </p>
                )}
              </Field>

              <Field label="Sold Quantity *" error={errors.soldQuantity}>
                <input type="number" min="1"
                  max={selectedProduct?.quantity || undefined}
                  value={form.soldQuantity} onChange={set('soldQuantity')}
                  placeholder="0" className={inputCls(errors.soldQuantity)} />
              </Field>

              <Field label="Sold Unit Price (RWF) *" error={errors.soldUnitPrice}>
                <input type="number" min="0"
                  value={form.soldUnitPrice} onChange={set('soldUnitPrice')}
                  placeholder="0" className={inputCls(errors.soldUnitPrice)} />
              </Field>

              <Field label="Sold Total Price (auto-calculated)">
                <div className="px-3 py-2.5 bg-green-50 border border-green-200 rounded-xl
                                text-sm font-bold text-green-700">
                  {formatCurrency(autoTotal)}
                </div>
              </Field>

              <Field label="Sales Date *" error={errors.salesDate}>
                <input type="date" value={form.salesDate} onChange={set('salesDate')}
                  className={inputCls(errors.salesDate)} />
              </Field>

              <Field label="Notes (optional)" span2>
                <input type="text" value={form.notes} onChange={set('notes')}
                  placeholder="Any additional notes…"
                  className={inputCls(false)} />
              </Field>
            </div>

            <div className="flex gap-3 mt-5 pt-4 border-t border-slate-100">
              <button type="submit" disabled={submitting}
                className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700
                           disabled:opacity-60 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors">
                {submitting && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                {editItem ? 'Update Sale' : 'Record Sale'}
              </button>
              <button type="button" onClick={closeForm}
                className="px-5 py-2.5 border border-slate-300 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Filters ── */}
      <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input type="text" value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by product name…"
              className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-xl text-sm
                         focus:outline-none focus:ring-2 focus:ring-green-500" />
          </div>
          <div className="flex gap-2">
            <input type="date" value={dateFilter.startDate}
              onChange={e => setDateFilter(f => ({ ...f, startDate: e.target.value }))}
              className="px-3 py-2.5 border border-slate-300 rounded-xl text-sm
                         focus:outline-none focus:ring-2 focus:ring-green-500 bg-white" />
            <input type="date" value={dateFilter.endDate}
              onChange={e => setDateFilter(f => ({ ...f, endDate: e.target.value }))}
              className="px-3 py-2.5 border border-slate-300 rounded-xl text-sm
                         focus:outline-none focus:ring-2 focus:ring-green-500 bg-white" />
            <button onClick={fetchSales}
              className="p-2.5 border border-slate-300 rounded-xl text-slate-500 hover:bg-slate-50 transition-colors">
              <MdRefresh size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48"><Loader text="Loading sales…" /></div>
        ) : sales.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <span className="text-5xl mb-3">🛒</span>
            <p className="font-semibold text-slate-600">No sales found</p>
            <p className="text-sm mt-1">Record your first sale using the button above</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    {['#','Product','Sold Qty','Unit Price','Total Price','Date','Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sales.map((s, i) => (
                    <tr key={s._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3.5 text-slate-400 text-xs">{(page-1)*10+i+1}</td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-800 truncate max-w-[160px]">
                          {s.productId?.productName || 'Unknown'}
                        </p>
                        <p className="text-xs text-slate-400">{s.productId?.category}</p>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-700">{s.soldQuantity}</td>
                      <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">{formatCurrency(s.soldUnitPrice)}</td>
                      <td className="px-4 py-3.5 font-bold text-green-700 whitespace-nowrap">{formatCurrency(s.soldTotalPrice)}</td>
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">{formatDate(s.salesDate)}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEdit(s)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                            <MdEdit size={16} />
                          </button>
                          <button onClick={() => setDelConfirm(s)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                            <MdDelete size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 bg-slate-50">
                <p className="text-xs text-slate-500">
                  Page <strong>{page}</strong> of <strong>{pagination.totalPages}</strong>
                  &nbsp;·&nbsp;{pagination.total} total
                </p>
                <div className="flex gap-2">
                  <button onClick={() => setPage(p=>p-1)} disabled={page===1}
                    className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg disabled:opacity-40 hover:bg-white transition-colors">← Prev</button>
                  <button onClick={() => setPage(p=>p+1)} disabled={page===pagination.totalPages}
                    className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg disabled:opacity-40 hover:bg-white transition-colors">Next →</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {delConfirm && (
        <DeleteModal
          item={delConfirm}
          onConfirm={() => handleDelete(delConfirm._id)}
          onCancel={() => setDelConfirm(null)}
        />
      )}
    </div>
  );
};

export default Sales;
