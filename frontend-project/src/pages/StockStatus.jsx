/**
 * Stock Status Page — DAB Enterprise BWS
 * Retrieve / Update / Delete on table · Insert auto-created when product is added
 */

import { useState, useEffect, useCallback } from 'react';
import { stockService } from '../services/stockService';
import Loader from '../components/Loader';
import toast  from 'react-hot-toast';
import { MdEdit, MdDelete, MdSearch, MdRefresh, MdClose, MdWarehouse,
         MdInventory, MdShoppingCart, MdStore, MdWarningAmber } from 'react-icons/md';

/* ─── summary card ─────────────────────────────────────────────────────────── */
const SumCard = ({ label, value, icon: Icon, iconBg, iconColor, valueColor }) => (
  <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3">
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
      <Icon size={20} className={iconColor} />
    </div>
    <div>
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{label}</p>
      <p className={`text-xl font-extrabold leading-tight mt-0.5 ${valueColor}`}>{value}</p>
    </div>
  </div>
);

/* ─── field wrapper ─────────────────────────────────────────────────────────── */
const Field = ({ label, error, children }) => (
  <div>
    <label className="block text-xs font-semibold text-slate-600 mb-1.5">{label}</label>
    {children}
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
);

const inputCls = (err) =>
  `w-full px-3 py-2.5 border rounded-xl text-sm bg-white
   focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors
   ${err ? 'border-red-400 bg-red-50' : 'border-slate-300'}`;

const StockStatus = () => {
  const [stock,      setStock]      = useState([]);
  const [summary,    setSummary]    = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editItem,   setEditItem]   = useState(null);
  const [form,       setForm]       = useState({ availableQuantity:'', soldQuantity:'' });
  const [errors,     setErrors]     = useState({});
  const [search,     setSearch]     = useState('');
  const [page,       setPage]       = useState(1);
  const [pagination, setPagination] = useState({ totalPages:1, total:0 });
  const [delConfirm, setDelConfirm] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, sumRes] = await Promise.all([
        stockService.getAll({ search, page, limit:10 }),
        stockService.getSummary(),
      ]);
      setStock(sRes.data.data);
      setPagination(sRes.data.pagination);
      setSummary(sumRes.data.data);
    } catch { toast.error('Failed to load stock data'); }
    finally  { setLoading(false); }
  }, [search, page]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const set = (f) => (e) => {
    setForm(p => ({ ...p, [f]: e.target.value }));
    if (errors[f]) setErrors(p => ({ ...p, [f]:'' }));
  };

  const validate = () => {
    const e = {};
    if (form.availableQuantity === '' || Number(form.availableQuantity) < 0)
      e.availableQuantity = 'Must be ≥ 0';
    if (form.soldQuantity === '' || Number(form.soldQuantity) < 0)
      e.soldQuantity = 'Must be ≥ 0';
    if (Number(form.soldQuantity) > Number(form.availableQuantity))
      e.soldQuantity = 'Cannot exceed available quantity';
    return e;
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({ availableQuantity: item.availableQuantity, soldQuantity: item.soldQuantity });
    setErrors({});
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      await stockService.update(editItem._id, {
        availableQuantity: Number(form.availableQuantity),
        soldQuantity:      Number(form.soldQuantity),
      });
      toast.success('Stock updated');
      setEditItem(null);
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    try { await stockService.delete(id); toast.success('Stock record deleted'); setDelConfirm(null); fetchAll(); }
    catch { toast.error('Delete failed'); }
  };

  const remaining = (Number(form.availableQuantity)||0) - (Number(form.soldQuantity)||0);

  return (
    <div className="space-y-5">

      {/* ── Page header ── */}
      <div>
        <h2 className="text-xl font-bold text-slate-800">Stock Status</h2>
        <p className="text-sm text-slate-500 mt-0.5">Real-time inventory tracking for all products</p>
      </div>

      {/* ── Summary cards ── */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <SumCard label="Total Available" value={summary.totalAvailable}
            icon={MdInventory}    iconBg="bg-blue-50"   iconColor="text-blue-600"   valueColor="text-blue-700" />
          <SumCard label="Total Sold"      value={summary.totalSold}
            icon={MdShoppingCart} iconBg="bg-green-50"  iconColor="text-green-600"  valueColor="text-green-700" />
          <SumCard label="Total Remaining" value={summary.totalRemaining}
            icon={MdStore}        iconBg="bg-violet-50" iconColor="text-violet-600" valueColor="text-violet-700" />
          <SumCard label="Low Stock Items" value={summary.lowStockCount}
            icon={MdWarningAmber}
            iconBg={summary.lowStockCount > 0 ? 'bg-red-50'    : 'bg-slate-50'}
            iconColor={summary.lowStockCount > 0 ? 'text-red-500' : 'text-slate-400'}
            valueColor={summary.lowStockCount > 0 ? 'text-red-600' : 'text-slate-500'} />
        </div>
      )}

      {/* ── Edit form ── */}
      {editItem && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
            <h3 className="text-sm font-bold text-slate-800">
              ✏️  Edit Stock — <span className="text-purple-600">{editItem.productId?.productName}</span>
            </h3>
            <button onClick={() => setEditItem(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors">
              <MdClose size={18} />
            </button>
          </div>

          <form onSubmit={handleUpdate} className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field label="Available Quantity *" error={errors.availableQuantity}>
                <input type="number" min="0" value={form.availableQuantity} onChange={set('availableQuantity')}
                  className={inputCls(errors.availableQuantity)} />
              </Field>

              <Field label="Sold Quantity *" error={errors.soldQuantity}>
                <input type="number" min="0" value={form.soldQuantity} onChange={set('soldQuantity')}
                  className={inputCls(errors.soldQuantity)} />
              </Field>

              <Field label="Remaining Quantity (auto)">
                <div className={`px-3 py-2.5 rounded-xl text-sm font-bold border
                  ${remaining < 0
                    ? 'bg-red-50 border-red-200 text-red-600'
                    : 'bg-purple-50 border-purple-200 text-purple-700'}`}>
                  {remaining < 0 ? '⚠ Invalid' : remaining}
                </div>
              </Field>
            </div>

            <div className="flex gap-3 mt-5 pt-4 border-t border-slate-100">
              <button type="submit" disabled={submitting}
                className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700
                           disabled:opacity-60 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors">
                {submitting && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                Update Stock
              </button>
              <button type="button" onClick={() => setEditItem(null)}
                className="px-5 py-2.5 border border-slate-300 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Search bar ── */}
      <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input type="text" value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by product name…"
              className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-xl text-sm
                         focus:outline-none focus:ring-2 focus:ring-purple-500" />
          </div>
          <button onClick={fetchAll}
            className="p-2.5 border border-slate-300 rounded-xl text-slate-500 hover:bg-slate-50 transition-colors">
            <MdRefresh size={18} />
          </button>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48"><Loader text="Loading stock…" /></div>
        ) : stock.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <MdWarehouse size={48} className="mb-3 opacity-30" />
            <p className="font-semibold text-slate-600">No stock records found</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    {['#','Product Name','Category','Available','Sold','Remaining','Status','Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stock.map((item, i) => {
                    const isLow = item.remainingQuantity <= (item.productId?.lowStockThreshold || 5);
                    return (
                      <tr key={item._id}
                        className={`hover:bg-slate-50 transition-colors ${isLow ? 'bg-red-50/40' : ''}`}>
                        <td className="px-4 py-3.5 text-slate-400 text-xs">{(page-1)*10+i+1}</td>
                        <td className="px-4 py-3.5 font-semibold text-slate-800 max-w-[160px]">
                          <p className="truncate">{item.productId?.productName || 'Unknown'}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="bg-blue-50 text-blue-700 border border-blue-200
                                           text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap">
                            {item.productId?.category}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-medium text-slate-700">{item.availableQuantity}</td>
                        <td className="px-4 py-3.5 font-medium text-slate-700">{item.soldQuantity}</td>
                        <td className="px-4 py-3.5 font-bold text-slate-800">{item.remainingQuantity}</td>
                        <td className="px-4 py-3.5">
                          {isLow
                            ? <span className="bg-red-50 text-red-600 border border-red-200 text-xs font-semibold px-2.5 py-1 rounded-full">⚠ Low</span>
                            : <span className="bg-green-50 text-green-700 border border-green-200 text-xs font-semibold px-2.5 py-1 rounded-full">✓ OK</span>
                          }
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1">
                            <button onClick={() => openEdit(item)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                              <MdEdit size={16} />
                            </button>
                            <button onClick={() => setDelConfirm(item)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                              <MdDelete size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 bg-slate-50">
                <p className="text-xs text-slate-500">
                  Page <strong>{page}</strong> of <strong>{pagination.totalPages}</strong>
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

      {/* ── Delete dialog ── */}
      {delConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <MdDelete size={22} className="text-red-600" />
            </div>
            <h3 className="text-base font-bold text-slate-800 text-center">Delete Stock Record?</h3>
            <p className="text-sm text-slate-500 text-center mt-2 mb-5">
              Remove stock record for <strong>{delConfirm.productId?.productName}</strong>?
            </p>
            <div className="flex gap-3">
              <button onClick={() => handleDelete(delConfirm._id)}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors">
                Yes, Delete
              </button>
              <button onClick={() => setDelConfirm(null)}
                className="flex-1 border border-slate-300 text-slate-600 py-2.5 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockStatus;
