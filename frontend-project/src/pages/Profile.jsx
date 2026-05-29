/**
 * Profile Page — DAB Enterprise BWS
 */

import { useAuth } from '../hooks/useAuth';
import { MdPerson, MdEmail, MdBadge, MdSecurity, MdStorefront } from 'react-icons/md';

const ROLE_META = {
  admin:         { label: 'Administrator',  gradient: 'from-red-500 to-rose-600',     bg: 'bg-red-50',   text: 'text-red-700',   border: 'border-red-200'   },
  sales_manager: { label: 'Sales Manager',  gradient: 'from-blue-500 to-indigo-600',  bg: 'bg-blue-50',  text: 'text-blue-700',  border: 'border-blue-200'  },
  store_manager: { label: 'Store Manager',  gradient: 'from-green-500 to-emerald-600',bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
};

const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-center gap-3 py-3 border-b border-slate-100 last:border-0">
    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
      <Icon size={16} className="text-slate-500" />
    </div>
    <div>
      <p className="text-xs text-slate-400 font-medium">{label}</p>
      <p className="text-sm font-semibold text-slate-700">{value || '—'}</p>
    </div>
  </div>
);

const Profile = () => {
  const { user } = useAuth();
  const role = ROLE_META[user?.role] || { label: user?.role, gradient: 'from-slate-500 to-slate-600', bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-200' };

  const initials = (user?.fullName || user?.username || 'U')
    .split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="max-w-lg mx-auto fade-in">
      <div className="card overflow-hidden">
        {/* Banner */}
        <div className={`h-28 bg-gradient-to-r ${role.gradient} relative overflow-hidden`}>
          <div className="absolute -top-6 -right-6 w-32 h-32 bg-white/10 rounded-full" />
          <div className="absolute bottom-0 left-1/3 w-20 h-20 bg-white/5 rounded-full" />
          <div className="absolute top-3 left-4 flex items-center gap-2">
            <MdStorefront className="text-white/60" size={16} />
            <span className="text-white/60 text-xs font-medium">DAB Enterprise BWS</span>
          </div>
        </div>

        <div className="px-6 pb-6">
          {/* Avatar */}
          <div className="-mt-10 mb-4 flex items-end justify-between">
            <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${role.gradient}
                             border-4 border-white shadow-xl flex items-center justify-center
                             text-white text-2xl font-extrabold`}>
              {initials}
            </div>
            <span className={`badge ${role.bg} ${role.text} border ${role.border} text-xs`}>
              {role.label}
            </span>
          </div>

          <h2 className="text-xl font-extrabold text-slate-800">
            {user?.fullName || user?.username}
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">@{user?.username}</p>

          {/* Info rows */}
          <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/50 px-4 divide-y divide-slate-100">
            <InfoRow icon={MdPerson}  label="Username" value={user?.username} />
            <InfoRow icon={MdEmail}   label="Email"    value={user?.email || 'Not set'} />
            <InfoRow icon={MdBadge}   label="Full Name" value={user?.fullName || 'Not set'} />
            <InfoRow icon={MdSecurity} label="Role"    value={role.label} />
          </div>

          {/* Security note */}
          <div className="mt-4 p-4 rounded-xl bg-blue-50 border border-blue-100">
            <p className="text-xs font-semibold text-blue-700 mb-1">🔒 Security Info</p>
            <p className="text-xs text-blue-600/80 leading-relaxed">
              Your password is encrypted with <strong>bcrypt (12 rounds)</strong>.
              Sessions expire after <strong>24 hours</strong> of inactivity.
              Always log out on shared devices.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
