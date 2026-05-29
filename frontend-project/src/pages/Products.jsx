/**
 * Products Page — DAB Enterprise BWS
 * Insert on form · Delete / Update / Retrieve on table
 */

import { useState, useEffect, useCallback } from 'react';
import { productService } from '../services/productService';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';
import { formatCurrency } from '../utils/calculations';
import { MdAdd, MdEdit, MdDelete, MdSearch, MdRefresh, MdClose } from 'react-icons/md';

const CATEGORIES = [
  'Smartphones','Laptops','Tablets','Accessories',
  'Audio','Cameras','Gaming','Networking','Storage','Other',
];
const EMPTY = { productName:'', category:'', quantity:'', unitPrice:'', description:'' };

/* ─── reusable label+input wrapper ─────────────────────────────────────────── */
const Field = ({ label, error, children }) => (
  <div>
    <label className="block text-xs font-semibold text-slate-600 mb-1.5">{label}</label>
    {children}
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
);

const inputCls = (err) =>
  `w-full px-3 py-2.5 border rounded-xl text-sm bg-white
   focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors
   ${err ? 'border-red-400 bg-red-50' : 'border-slate-300'}`;

const Products = () => {
  const [products,   setProducts]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm,   setShowForm]   = useState(false);
  const [editItem,   setEditItem]   = useState(null);
  const [form,       setForm]       = useState(EMPTY);
  const [errors,     setErrors]     = useState({});
  const [search,     setSearch]     = useState('');
  const [catFilter,  setCatFilter]  = useState('All');
  const [page,       setPage]       = useState(1);
  const [pagination, setPagination] = useState({ totalPages:1, total:0 });
  const [delConfirm, setDelConfirm] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productService.getAll({ search, category: catFilter, page, limit: 10 });
      setProducts(res.data.data);
      setPagination(res.data.pagination);
    } catch { toast.error('Failed to load products'); }
    finally { setLoading(false); }
  }, [search, catFilter, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const validate = () => {
    const e = {};
    if (!form.productName.trim())                              e.productName = 'Required';
    if (!form.category)                                        e.category    = 'Required';
    if (form.quantity === '' || Number(form.quantity) < 0)     e.quantity    = 'Must be ≥ 0';
    if (form.unitPrice === '' || Number(form.unitPrice) < 0)   e.unitPrice   = 'Must be ≥ 0';
    return e;
  };

  const openAdd = () => { setEditItem(null); setForm(EMPTY); setErrors({}); setShowForm(true); };
  const openEdit = (p) => {
    setEditItem(p);
    setForm({ productName:p.productName, category:p.category,
              quantity:p.quantity, unitPrice:p.unitPrice, description:p.description||'' });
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
      const payload = { ...form, quantity: Number(form.quantity), unitPrice: Number(form.unitPrice) };
      if (editItem) { await productService.update(editItem._id, payload); toast.success('Product updated'); }
      else          { await productService.create(payload);               toast.success('Product added');   }
      closeForm();
      fetchProducts();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    try { await productService.delete(id); toast.success('Deleted'); setDelConfirm(null); fetchProducts(); }
    catch { toast.error('Delete failed'); }
  };

  const autoTotal = (Number(form.quantity)||0) * (Number(form.unitPrice)||0);
  const set = (f) => (e) => { setForm(p=>({...p,[f]:e.target.value})); if(errors[f]) setErrors(p=>({...p,[f]:''})); };

  return (
    <div className="space-y-5">

      {/* ── Page header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Products</h2>
          <p className="text-sm text-slate-500 mt-0.5">{pagination.total} products in inventory</p>
        </div>
        <button onClick={openAdd}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700
                     text-white px-4 py-2.5 rounded-xl text-sm font-semibold
                     shadow-sm shadow-blue-200 transition-colors">
          <MdAdd size={18} /> Add Product
        </button>
      </div>

      {/* ── Add / Edit form ── */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* form header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
            <h3 className="text-sm font-bold text-slate-800">
              {editItem ? '✏️  Edit Product' : '➕  Add New Product'}
            </h3>
            <button onClick={closeForm} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors">
              <MdClose size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <Field label="Product Name *" error={errors.productName}>
                <input type="text" value={form.productName} onChange={set('productName')}
                  placeholder="e.g. Samsung Galaxy S24" className={inputCls(errors.productName)} />
              </Field>

              <Field label="Category *" error={errors.category}>
                <select value={form.category} onChange={set('category')} className={inputCls(errors.category)}>
                  <option value="">Select category…</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>

              <Field label="Quantity *" error={errors.quantity}>
                <input type="number" min="0" value={form.quantity} onChange={set('quantity')}
                  placeholder="0" className={inputCls(errors.quantity)} />
              </Field>

              <Field label="Unit Price (RWF) *" error={errors.unitPrice}>
                <input type="number" min="0" value={form.unitPrice} onChange={set('unitPrice')}
                  placeholder="0" className={inputCls(errors.unitPrice)} />
              </Field>

              <Field label="Total Price (auto-calculated)">
                <div className="px-3 py-2.5 bg-blue-50 border border-blue-200 rounded-xl
                                text-sm font-bold text-blue-700">
                  {formatCurrency(autoTotal)}
                </div>
              </Field>

              <Field label="Description (optional)">
                <input type="text" value={form.description} onChange={set('description')}
                  placeholder="Short description…" className={inputCls(false)} />
              </Field>
            </div>

            <div className="flex gap-3 mt-5 pt-4 border-t border-slate-100">
              <button type="submit" disabled={submitting}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700
                           disabled:opacity-60 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors">
                {submitting && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                {editItem ? 'Update Product' : 'Add Product'}
              </button>
              <button type="button" onClick={closeForm}
                className="px-5 py-2.5 border border-slate-300 text-slate-600 rounded-xl text-sm
                           font-semibold hover:bg-slate-50 transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Search & filter bar ── */}
      <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input type="text" value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search products…"
              className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-xl text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <select value={catFilter} onChange={e => { setCatFilter(e.target.value); setPage(1); }}
            className="px-3 py-2.5 border border-slate-300 rounded-xl text-sm
                       focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
            <option value="All">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button onClick={fetchProducts}
            className="p-2.5 border border-slate-300 rounded-xl text-slate-500 hover:bg-slate-50 transition-colors">
            <MdRefresh size={18} />
          </button>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48"><Loader text="Loading products…" /></div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <span className="text-5xl mb-3">📦</span>
            <p className="font-semibold text-slate-600">No products found</p>
            <p className="text-sm mt-1">Add your first product using the button above</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    {['#','Product Name','Category','Qty','Unit Price','Total Price','Status','Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((p, i) => (
                    <tr key={p._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3.5 text-slate-400 text-xs">{(page-1)*10+i+1}</td>
                      <td className="px-4 py-3.5 font-semibold text-slate-800 max-w-[180px]">
                        <p className="truncate">{p.productName}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="bg-blue-50 text-blue-700 border border-blue-200
                                         text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap">
                          {p.category}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700 font-medium">{p.quantity}</td>
                      <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">{formatCurrency(p.unitPrice)}</td>
                      <td className="px-4 py-3.5 font-bold text-slate-800 whitespace-nowrap">{formatCurrency(p.totalPrice)}</td>
                      <td className="px-4 py-3.5">
                        {p.isLowStock
                          ? <span className="bg-red-50 text-red-600 border border-red-200 text-xs font-semibold px-2.5 py-1 rounded-full">Low Stock</span>
                          : <span className="bg-green-50 text-green-700 border border-green-200 text-xs font-semibold px-2.5 py-1 rounded-full">In Stock</span>
                        }
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEdit(p)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                            <MdEdit size={16} />
                          </button>
                          <button onClick={() => setDelConfirm(p)}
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

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 bg-slate-50">
                <p className="text-xs text-slate-500">
                  Page <strong>{page}</strong> of <strong>{pagination.totalPages}</strong>
                  &nbsp;·&nbsp;{pagination.total} total
                </p>
                <div className="flex gap-2">
                  <button onClick={() => setPage(p=>p-1)} disabled={page===1}
                    className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg
                               disabled:opacity-40 hover:bg-white transition-colors">← Prev</button>
                  <button onClick={() => setPage(p=>p+1)} disabled={page===pagination.totalPages}
                    className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg
                               disabled:opacity-40 hover:bg-white transition-colors">Next →</button>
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
            <h3 className="text-base font-bold text-slate-800 text-center">Delete Product?</h3>
            <p className="text-sm text-slate-500 text-center mt-2 mb-5">
              <strong>{delConfirm.productName}</strong> will be permanently removed.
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

export default Products;
