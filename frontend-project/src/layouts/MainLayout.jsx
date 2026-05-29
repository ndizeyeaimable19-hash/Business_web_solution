/**
 * Main Layout — DAB Enterprise BWS
 *
 * FIX: Sidebar is 256px wide (w-64). On desktop (lg+) the sidebar sits in
 * normal flow (static), so flex handles the split automatically.
 * On mobile it slides in as an overlay — no margin needed there.
 */

import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar  from '../components/Navbar';
import Footer  from '../components/Footer';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/products':  'Products',
  '/sales':     'Sales',
  '/stock':     'Stock Status',
  '/reports':   'Reports',
  '/users':     'User Management',
  '/profile':   'My Profile',
};

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const title = PAGE_TITLES[location.pathname] || 'DAB Enterprise BWS';

  return (
    /*
     * Root: full-height flex row.
     * Sidebar takes its natural width (w-64 = 256 px) on lg+.
     * The right column (flex-1) fills the rest.
     */
    <div className="flex h-screen overflow-hidden bg-slate-100">

      {/* ── Sidebar (static on desktop, overlay on mobile) ── */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* ── Right column ── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">

        {/* Sticky top bar */}
        <Navbar onMenuClick={() => setSidebarOpen(true)} title={title} />

        {/* Scrollable page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-6">
            <Outlet />
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default MainLayout;
