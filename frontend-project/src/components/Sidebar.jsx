/**
 * Sidebar — DAB Enterprise BWS
 * Role-filtered navigation:
 *   admin         → Dashboard, Products, Sales, Stock, Reports, Users
 *   store_manager → Dashboard, Products, Stock, Reports
 *   sales_manager → Dashboard, Sales, Reports
 */

import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';
import {
  MdDashboard, MdInventory, MdPointOfSale,
  MdWarehouse, MdAssessment, MdLogout,
  MdPerson, MdClose, MdStorefront,
  MdPeopleAlt,
} from 'react-icons/md';

/* ── All possible nav items with role restrictions ── */
const ALL_NAV = [
  {
    to: '/dashboard',
    icon: MdDashboard,
    label: 'Dashboard',
    dot: 'bg-blue-500',
    roles: ['admin', 'store_manager', 'sales_manager'],
  },
  {
    to: '/products',
    icon: MdInventory,
    label: 'Products',
    dot: 'bg-violet-500',
    roles: ['admin', 'store_manager'],
  },
  {
    to: '/sales',
    icon: MdPointOfSale,
    label: 'Sales',
    dot: 'bg-emerald-500',
    roles: ['admin', 'sales_manager'],
  },
  {
    to: '/stock',
    icon: MdWarehouse,
    label: 'Stock Status',
    dot: 'bg-amber-500',
    roles: ['admin', 'store_manager'],
  },
  {
    to: '/reports',
    icon: MdAssessment,
    label: 'Reports',
    dot: 'bg-rose-500',
    roles: ['admin', 'store_manager', 'sales_manager'],
  },
  {
    to: '/users',
    icon: MdPeopleAlt,
    label: 'User Management',
    dot: 'bg-red-500',
    roles: ['admin'],
  },
];

const ROLE_META = {
  admin:         { label: 'Administrator', pill: 'bg-red-500/20 text-red-300'     },
  sales_manager: { label: 'Sales Manager', pill: 'bg-blue-500/20 text-blue-300'   },
  store_manager: { label: 'Store Manager', pill: 'bg-green-500/20 text-green-300' },
};

/* ─── Inner sidebar content ─────────────────────────────────────────────────── */
const SidebarContent = ({ onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const role     = ROLE_META[user?.role] || { label: user?.role, pill: 'bg-slate-700 text-slate-300' };
  const initials = (user?.fullName || user?.username || 'U')
    .split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  // Filter nav items the current role is allowed to see
  const navItems = ALL_NAV.filter(item => item.roles.includes(user?.role));

  const handleLogout = async () => {
    try { await logout(); toast.success('Logged out'); navigate('/login'); }
    catch { toast.error('Logout failed'); }
  };

  return (
    <div className="flex flex-col h-full w-64 bg-slate-900 text-white">

      {/* Logo */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-white/5 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600
                          flex items-center justify-center shrink-0">
            <MdStorefront size={18} className="text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-none">DAB Enterprise</p>
            <p className="text-slate-500 text-[10px] mt-0.5">Business Web Solution</p>
          </div>
        </div>
        <button onClick={onClose}
          className="lg:hidden p-1 rounded text-slate-500 hover:text-white transition-colors">
          <MdClose size={18} />
        </button>
      </div>

      {/* User card */}
      <div className="mx-3 mt-4 p-3 rounded-xl bg-white/5 border border-white/5 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600
                          flex items-center justify-center text-white text-xs font-bold shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-semibold truncate">
              {user?.fullName || user?.username}
            </p>
            <span className={`inline-block text-[10px] font-medium px-2 py-0.5 rounded-full mt-0.5 ${role.pill}`}>
              {role.label}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation — role-filtered */}
      <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
        <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest px-3 pb-2">
          Main Menu
        </p>
        {navItems.map(({ to, icon: Icon, label, dot }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
               transition-colors duration-150
               ${isActive
                 ? 'bg-white/10 text-white'
                 : 'text-slate-400 hover:bg-white/5 hover:text-white'}`
            }
          >
            {({ isActive }) => (
              <>
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0
                                  ${isActive ? 'bg-white/15' : 'bg-white/5'}`}>
                  <Icon size={17} />
                </span>
                <span className="flex-1">{label}</span>
                {isActive && <span className={`w-2 h-2 rounded-full ${dot}`} />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom actions */}
      <div className="px-3 pb-4 pt-2 border-t border-white/5 space-y-0.5 shrink-0">
        <NavLink
          to="/profile"
          onClick={onClose}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors
             ${isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`
          }
        >
          <span className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
            <MdPerson size={17} />
          </span>
          Profile
        </NavLink>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                     text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
        >
          <span className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center">
            <MdLogout size={17} />
          </span>
          Logout
        </button>
      </div>
    </div>
  );
};

/* ─── Sidebar wrapper ───────────────────────────────────────────────────────── */
const Sidebar = ({ isOpen, onClose }) => (
  <>
    {/* Mobile backdrop */}
    {isOpen && (
      <div className="fixed inset-0 bg-black/60 z-20 lg:hidden" onClick={onClose} />
    )}

    {/* Desktop — static in flex row */}
    <div className="hidden lg:flex shrink-0">
      <SidebarContent onClose={onClose} />
    </div>

    {/* Mobile — slide-in overlay */}
    <div className={`fixed inset-y-0 left-0 z-30 lg:hidden
                     transform transition-transform duration-300 ease-in-out
                     ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <SidebarContent onClose={onClose} />
    </div>
  </>
);

export default Sidebar;
