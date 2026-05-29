/**
 * Unauthorized Page — shown when a user tries to access a route
 * their role doesn't permit.
 */

import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { MdLockOutline, MdArrowBack } from 'react-icons/md';

const ROLE_HOME = {
  admin:         '/dashboard',
  store_manager: '/products',
  sales_manager: '/sales',
};

const Unauthorized = () => {
  const { user } = useAuth();
  const navigate  = useNavigate();
  const home      = ROLE_HOME[user?.role] || '/dashboard';

  return (
    <div className="min-h-screen flex items-center justify-center
                    bg-gradient-to-br from-slate-950 to-slate-900 p-4">
      <div className="text-center scale-pop max-w-sm">
        <div className="w-20 h-20 rounded-2xl bg-red-500/20 flex items-center justify-center mx-auto mb-6">
          <MdLockOutline size={40} className="text-red-400" />
        </div>
        <h1 className="text-2xl font-extrabold text-white">Access Denied</h1>
        <p className="text-slate-400 mt-3 text-sm leading-relaxed">
          You don't have permission to view this page.
          {user?.role && (
            <> Your current role is <strong className="text-slate-300">{user.role.replace('_', ' ')}</strong>.</>
          )}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 mt-8 justify-center">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center justify-center gap-2
                       px-5 py-2.5 rounded-xl border border-slate-700
                       text-slate-300 hover:bg-slate-800 text-sm font-semibold transition-colors"
          >
            <MdArrowBack size={16} /> Go Back
          </button>
          <Link
            to={home}
            className="inline-flex items-center justify-center gap-2
                       px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700
                       text-white text-sm font-semibold transition-colors"
          >
            Go to My Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;
