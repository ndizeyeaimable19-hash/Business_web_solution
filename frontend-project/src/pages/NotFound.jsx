import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 to-slate-900 p-4">
    <div className="text-center scale-pop">
      <p className="text-[120px] font-black text-white/5 leading-none select-none">404</p>
      <div className="-mt-8">
        <p className="text-6xl mb-4">🔍</p>
        <h1 className="text-2xl font-extrabold text-white">Page Not Found</h1>
        <p className="text-slate-400 mt-2 text-sm">The page you're looking for doesn't exist or was moved.</p>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 mt-6 bg-gradient-to-r from-blue-600 to-indigo-600
                     hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-2.5 rounded-xl
                     text-sm font-semibold shadow-lg shadow-blue-900/40 transition-all duration-200"
        >
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  </div>
);

export default NotFound;
