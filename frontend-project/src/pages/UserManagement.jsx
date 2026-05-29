/**
 * User Management Page — Admin Only
 * Full CRUD: create, read, update, delete users + reset password
 */

import { useState, useEffect, useCallback } from 'react';
import { userService } from '../services/userService';
import Loader from '../components/Loader';
import toast  from 'react-hot-toast';
import {
  MdAdd, MdEdit, MdDelete, MdLockReset,
  MdRefresh, MdClose, MdPerson,
  MdCheckCircle, MdCancel,
} from 'react-icons/md';

const ROLES = [
  { value: 'admin',         label: 'Administrator',  color: 'bg-red-50 text-red-700 border-red-200'    },
  { value: 'store_manager', label: 'Store Manager',  color: 'bg-green-50 text-green-700 border-green-200' },
  { value: 'sales_manager', label: 'Sales Manager',  color: 'bg-blue-50 text-blue-700 border-blue-200'  },
];

const EMPTY_FORM = { username:'', fullName:'', email:'', role:'sales_manager', password:'', confirmPassword:'' };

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

const RoleBadge = ({ role }) => {
  const r = ROLES.find(x => x.value === role);
  return r
    ? <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${r.color}`}>{r.label}</span>
    : <span className="text-slate-400 text-xs">{role}</span>;
};

const UserManagement = () => {
  const [users,      setUsers]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm,   setShowForm]   = useState(false);
  const [editUser,   setEditUser]   = useState(null);
  const [form,       setForm]       = useState(EMPTY_FORM);
  const [errors,     setErrors]     = useState({});
  const [delConfirm, setDelConfirm] = useState(null);
  const [resetModal, setResetModal] = useState(null);
  const [newPw,      setNewPw]      = useState('');
  const [newPwErr,   setNewPwErr]   = useState('');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await userService.getAll();
      setUsers(res.data.data);
    } catch { toast.error('Failed to load users'); }
    finally  { setLoading(false); }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const set = (f) => (e) => {
    setForm(p => ({ ...p, [f]: e.target.value }));
    if (errors[f]) setErrors(p => ({ ...p, [f]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!editUser) {
      if (!form.username.trim())          e.username = 'Required';
      else if (form.username.length < 3)  e.username = 'At least 3 characters';
      if (!form.password)                 e.password = 'Required';
      else if (form.password.length < 8)  e.password = 'At least 8 characters';
      if (form.confirmPassword !== form.password) e.confirmPassword = 'Passwords do not match';
    }
    if (!form.role) e.role = 'Select a role';
    return e;
  };

  const openAdd = () => {
    setEditUser(null); setForm(EMPTY_FORM); setErrors({}); setShowForm(true);
  };
  const openEdit = (u) => {
    setEditUser(u);
    setForm({ username: u.username, fullName: u.fullName || '', email: u.email || '',
              role: u.role, password: '', confirmPassword: '' });
    setErrors({}); setShowForm(true);
  };
  const closeForm = () => { setShowForm(false); setEditUser(null); setForm(EMPTY_FORM); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      if (editUser) {
        const payload = { fullName: form.fullName, email: form.email, role: form.role };
        await userService.update(editUser._id, payload);
        toast.success('User updated');
      } else {
        await userService.create({
          username: form.username, password: form.password,
          fullName: form.fullName, email: form.email, role: form.role,
        });
        toast.success('User created');
      }
      closeForm(); fetchUsers();
    } catch (err) { toast.error(err.response?.data?.message || 'Operation failed'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    try { await userService.delete(id); toast.success('User deleted'); setDelConfirm(null); fetchUsers(); }
    catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
  };

  const handleResetPassword = async () => {
    if (!newPw || newPw.length < 8) { setNewPwErr('At least 8 characters'); return; }
    setNewPwErr('');
    try {
      await userService.resetPassword(resetModal._id, { newPassword: newPw });
      toast.success(`Password reset for ${resetModal.username}`);
      setResetModal(null); setNewPw('');
    } catch (err) { toast.error(err.response?.data?.message || 'Reset failed'); }
  };

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-800">User Management</h2>
          <p className="text-sm text-slate-500 mt-0.5">{users.length} registered users</p>
        </div>
        <button onClick={openAdd}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700
                     text-white px-4 py-2.5 rounded-xl text-sm font-semibold
                     shadow-sm shadow-blue-200 transition-colors">
          <MdAdd size={18} /> Add User
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
            <h3 className="text-sm font-bold text-slate-800">
              {editUser ? '✏️  Edit User' : '➕  Create New User'}
            </h3>
            <button onClick={closeForm}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors">
              <MdClose size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <Field label="Username *" error={errors.username}>
                <input type="text" value={form.username} onChange={set('username')}
                  disabled={!!editUser}
                  placeholder="e.g. john_doe"
                  className={`${inputCls(errors.username)} ${editUser ? 'bg-slate-50 cursor-not-allowed' : ''}`} />
              </Field>

              <Field label="Full Name" error={errors.fullName}>
                <input type="text" value={form.fullName} onChange={set('fullName')}
                  placeholder="John Doe" className={inputCls(false)} />
              </Field>

              <Field label="Email" error={errors.email}>
                <input type="email" value={form.email} onChange={set('email')}
                  placeholder="john@example.com" className={inputCls(errors.email)} />
              </Field>

              <Field label="Role *" error={errors.role}>
                <select value={form.role} onChange={set('role')} className={inputCls(errors.role)}>
                  {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </Field>

              {/* Password fields — only for new users */}
              {!editUser && (
                <>
                  <Field label="Password *" error={errors.password}>
                    <input type="password" value={form.password} onChange={set('password')}
                      placeholder="Min 8 chars" className={inputCls(errors.password)} />
                  </Field>
                  <Field label="Confirm Password *" error={errors.confirmPassword}>
                    <input type="password" value={form.confirmPassword} onChange={set('confirmPassword')}
                      placeholder="Re-enter password" className={inputCls(errors.confirmPassword)} />
                  </Field>
                </>
              )}
            </div>

            <div className="flex gap-3 mt-5 pt-4 border-t border-slate-100">
              <button type="submit" disabled={submitting}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700
                           disabled:opacity-60 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors">
                {submitting && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                {editUser ? 'Update User' : 'Create User'}
              </button>
              <button type="button" onClick={closeForm}
                className="px-5 py-2.5 border border-slate-300 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48"><Loader text="Loading users…" /></div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <MdPerson size={48} className="mb-3 opacity-30" />
            <p className="font-semibold text-slate-600">No users found</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    {['#','Username','Full Name','Email','Role','Status','Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u, i) => (
                    <tr key={u._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3.5 text-slate-400 text-xs">{i + 1}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600
                                          flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {(u.fullName || u.username || 'U')[0].toUpperCase()}
                          </div>
                          <span className="font-semibold text-slate-800">{u.username}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{u.fullName || '—'}</td>
                      <td className="px-4 py-3.5 text-slate-500 text-xs">{u.email || '—'}</td>
                      <td className="px-4 py-3.5"><RoleBadge role={u.role} /></td>
                      <td className="px-4 py-3.5">
                        {u.isActive
                          ? <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 bg-green-50 border border-green-200 px-2.5 py-1 rounded-full">
                              <MdCheckCircle size={12} /> Active
                            </span>
                          : <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 px-2.5 py-1 rounded-full">
                              <MdCancel size={12} /> Inactive
                            </span>
                        }
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEdit(u)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                            <MdEdit size={16} />
                          </button>
                          <button onClick={() => { setResetModal(u); setNewPw(''); setNewPwErr(''); }}
                            className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors" title="Reset Password">
                            <MdLockReset size={16} />
                          </button>
                          <button onClick={() => setDelConfirm(u)}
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
            <div className="px-4 py-3 border-t border-slate-200 bg-slate-50">
              <button onClick={fetchUsers}
                className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 transition-colors">
                <MdRefresh size={14} /> Refresh
              </button>
            </div>
          </>
        )}
      </div>

      {/* Delete dialog */}
      {delConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <MdDelete size={22} className="text-red-600" />
            </div>
            <h3 className="text-base font-bold text-slate-800 text-center">Delete User?</h3>
            <p className="text-sm text-slate-500 text-center mt-2 mb-5">
              <strong>{delConfirm.username}</strong> will be permanently removed.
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

      {/* Reset password dialog */}
      {resetModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
              <MdLockReset size={22} className="text-amber-600" />
            </div>
            <h3 className="text-base font-bold text-slate-800 text-center">Reset Password</h3>
            <p className="text-sm text-slate-500 text-center mt-1 mb-4">
              Set a new password for <strong>{resetModal.username}</strong>
            </p>
            <input
              type="password" value={newPw}
              onChange={e => { setNewPw(e.target.value); setNewPwErr(''); }}
              placeholder="New password (min 8 chars)"
              className={`w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500
                          ${newPwErr ? 'border-red-400 bg-red-50' : 'border-slate-300'}`}
            />
            {newPwErr && <p className="text-red-500 text-xs mt-1">{newPwErr}</p>}
            <div className="flex gap-3 mt-4">
              <button onClick={handleResetPassword}
                className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors">
                Reset Password
              </button>
              <button onClick={() => { setResetModal(null); setNewPw(''); setNewPwErr(''); }}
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

export default UserManagement;
