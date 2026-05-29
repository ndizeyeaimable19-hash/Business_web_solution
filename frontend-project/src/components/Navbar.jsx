/**
 * Top Navbar — DAB Enterprise BWS
 */

import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';
import { MdMenu, MdLogout } from 'react-icons/md';

const ROLE_PILL = {
  admin:         'bg-red-100 text-red-700 border-red-200',
  sales_manager: 'bg-blue-100 text-blue-700 border-blue-200',
  store_manager: 'bg-green-100 text-green-700 border-green-200',
};

const Navbar = ({ onMenuClick, title }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
    navigate('/login');
  };

  const initials = (user?.fullName || user?.username || 'U')
    .split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);

  const pillCls = ROLE_PILL[user?.role] || 'bg-slate-100 text-slate-600 border-slate-200';

  return (
    <header className="h-16 shrink-0 bg-white border-b border-slate-200
                       flex items-center justify-between px-4 sm:px-6 gap-4">

      {/* Left: hamburger (mobile) + title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors shrink-0"
          aria-label="Open menu"
        >
          <MdMenu size={22} />
        </button>

        <div className="min-w-0">
          <h1 className="text-base font-bold text-slate-800 truncate">{title}</h1>
          <p className="text-[11px] text-slate-400 hidden sm:block">
            {new Date().toLocaleDateString('en-RW', {
              weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
            })}
          </p>
        </div>
      </div>

      {/* Right: role badge + avatar + logout */}
      <div className="flex items-center gap-2 shrink-0">
        <span className={`hidden sm:inline-flex items-center px-2.5 py-1 rounded-full
                          text-[11px] font-semibold border ${pillCls}`}>
          {user?.role?.replace('_', ' ')}
        </span>

        <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600
                          flex items-center justify-center text-white text-xs font-bold shrink-0">
            {initials}
          </div>
          <span className="hidden md:block text-sm font-semibold text-slate-700 max-w-[120px] truncate">
            {user?.username}
          </span>
        </div>

        <button
          onClick={handleLogout}
          title="Logout"
          className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
        >
          <MdLogout size={18} />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
