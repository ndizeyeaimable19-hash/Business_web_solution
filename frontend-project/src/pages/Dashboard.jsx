/**
 * Dashboard — DAB Enterprise BWS
 *
 * Role-aware content:
 *   admin         → full analytics: revenue, sales, products, users, charts, low stock
 *   store_manager → inventory focus: stock summary, low stock alerts, product count
 *   sales_manager → sales focus: today's sales, recent transactions, revenue summary
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { reportService } from '../services/reportService';
import { RevenueChart, SalesCountChart } from '../components/Charts';
import Loader from '../components/Loader';
import { formatCurrency, formatDateTime } from '../utils/calculations';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';
import {
  MdRefresh, MdTrendingUp, MdWarningAmber,
  MdShoppingCart, MdInventory2, MdAttachMoney,
  MdShowChart, MdStore, MdPeopleAlt,
  MdArrowForward,
} from 'react-icons/md';

/* ─── Stat card ─────────────────────────────────────────────────────────────── */
const StatCard = ({ label, value, sub, icon: Icon, iconBg, iconColor, delay = 0, to }) => {
  const inner = (
    <div className={`bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4
                     hover:shadow-md transition-all duration-200 ${to ? 'cursor-pointer hover:-translate-y-0.5' : ''}`}
         style={{ animationDelay: `${delay}ms` }}>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
        <Icon size={24} className={iconColor} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide truncate">{label}</p>
        <p className="text-xl font-extrabold text-slate-800 leading-tight mt-0.5 truncate">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5 truncate">{sub}</p>}
      </div>
      {to && <MdArrowForward size={16} className="text-slate-300 shrink-0" />}
    </div>
  );
  return to ? <Link to={to}>{inner}</Link> : inner;
};

/* ─── Section card wrapper ───────────────────────────────────────────────────── */
const Section = ({ title, badge, children }) => (
  <div className="bg-white rounded-2xl border border-slate-200 p-5">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-sm font-bold text-slate-700">{title}</h3>
      {badge}
    </div>
    {children}
  </div>
);

/* ─── Empty state ────────────────────────────────────────────────────────────── */
const Empty = ({ emoji, text }) => (
  <div className="flex flex-col items-center justify-center py-10 text-slate-400">
    <span className="text-4xl mb-2">{emoji}</span>
    <p className="text-sm">{text}</p>
  </div>
);

/* ─── Role badge in banner ───────────────────────────────────────────────────── */
const ROLE_BADGE = {
  admin:         { label: 'Administrator', cls: 'bg-red-500/20 text-red-200 border-red-500/30'     },
  store_manager: { label: 'Store Manager', cls: 'bg-green-500/20 text-green-200 border-green-500/30' },
  sales_manager: { label: 'Sales Manager', cls: 'bg-blue-500/20 text-blue-200 border-blue-500/30'   },
};

/* ═══════════════════════════════════════════════════════════════════════════════
   DASHBOARD COMPONENT
   ═══════════════════════════════════════════════════════════════════════════════ */
const Dashboard = () => {
  const { user, isAdmin, isStoreManager, isSalesManager } = useAuth();
  const [data,       setData]       = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async (silent = false) => {
    silent ? setRefreshing(true) : setLoading(true);
    try {
      const res = await reportService.getDashboard();
      setData(res.data.data);
    } catch { toast.error('Failed to load dashboard'); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { load(); }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader size="lg" text="Loading dashboard…" />
    </div>
  );

  const hour     = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const roleMeta = ROLE_BADGE[user?.role] || ROLE_BADGE.admin;

  /* ── Shared low-stock list ── */
  const LowStockList = () => (
    data?.lowStockProducts?.length > 0 ? (
      <div className="space-y-2">
        {data.lowStockProducts.map(item => (
          <div key={item._id}
            className="flex items-center justify-between gap-3 p-3 rounded-xl
                       bg-red-50 border border-red-100 hover:bg-red-100/60 transition-colors">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-red-100 flex items-center justify-center shrink-0 text-base">⚠️</div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-700 truncate">
                  {item.productId?.productName || 'Unknown'}
                </p>
                <p className="text-xs text-slate-400">{item.productId?.category}</p>
              </div>
            </div>
            <span className="shrink-0 text-xs font-bold bg-red-100 text-red-600
                             px-2.5 py-1 rounded-full border border-red-200">
              {item.remainingQuantity} left
            </span>
          </div>
        ))}
      </div>
    ) : <Empty emoji="✅" text="All products are well stocked" />
  );

  /* ── Shared recent-sales list ── */
  const RecentSalesList = () => (
    data?.recentSales?.length > 0 ? (
      <div className="space-y-2">
        {data.recentSales.map(sale => (
          <div key={sale._id}
            className="flex items-center justify-between gap-3 p-3 rounded-xl
                       bg-slate-50 hover:bg-slate-100 transition-colors">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-green-100 flex items-center justify-center shrink-0 text-base">🛒</div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-700 truncate">
                  {sale.productId?.productName || 'Unknown'}
                </p>
                <p className="text-xs text-slate-400">{formatDateTime(sale.salesDate)}</p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="text-sm font-bold text-green-600">{formatCurrency(sale.soldTotalPrice)}</p>
              <p className="text-xs text-slate-400">Qty: {sale.soldQuantity}</p>
            </div>
          </div>
        ))}
      </div>
    ) : <Empty emoji="🛒" text="No sales recorded today" />
  );

  return (
    <div className="space-y-6">

      {/* ── Welcome banner ── */}
      <div className="relative overflow-hidden rounded-2xl
                      bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600
                      p-6 text-white shadow-lg">
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-white/10 rounded-full pointer-events-none" />
        <div className="absolute -bottom-8 right-32 w-28 h-28 bg-white/5 rounded-full pointer-events-none" />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="text-blue-200 text-sm">{greeting},</p>
            <h2 className="text-2xl font-extrabold mt-0.5">
              {user?.fullName || user?.username} 👋
            </h2>
            <p className="text-blue-200/80 text-sm mt-1">
              Here's what's happening at DAB Enterprise today.
            </p>
            <span className={`inline-block mt-2 text-xs font-semibold px-3 py-1
                              rounded-full border ${roleMeta.cls}`}>
              {roleMeta.label}
            </span>
          </div>
          <button onClick={() => load(true)} disabled={refreshing} title="Refresh"
            className="shrink-0 p-2.5 rounded-xl bg-white/15 hover:bg-white/25 transition-colors">
            <MdRefresh size={20} className={refreshing ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          ADMIN DASHBOARD — full analytics
         ══════════════════════════════════════════════════════════════════════ */}
      {isAdmin && (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: 'Total Products',   value: data?.totalProducts ?? 0,
                sub: 'Active in inventory', icon: MdInventory2,
                iconBg: 'bg-blue-50', iconColor: 'text-blue-600', to: '/products' },
              { label: 'Total Sales',      value: data?.totalSales ?? 0,
                sub: 'All transactions',    icon: MdShoppingCart,
                iconBg: 'bg-green-50', iconColor: 'text-green-600', to: '/sales' },
              { label: 'Total Revenue',    value: formatCurrency(data?.totalRevenue ?? 0),
                sub: 'Cumulative earnings', icon: MdAttachMoney,
                iconBg: 'bg-violet-50', iconColor: 'text-violet-600' },
              { label: "Today's Revenue",  value: formatCurrency(data?.todayRevenue ?? 0),
                sub: `${data?.todaySalesCount ?? 0} transactions today`, icon: MdTrendingUp,
                iconBg: 'bg-orange-50', iconColor: 'text-orange-600' },
              { label: 'Stock Remaining',  value: data?.stockSummary?.totalRemaining ?? 0,
                sub: `${data?.stockSummary?.totalSold ?? 0} units sold`, icon: MdStore,
                iconBg: 'bg-cyan-50', iconColor: 'text-cyan-600', to: '/stock' },
              { label: 'Low Stock Alerts', value: data?.lowStockCount ?? 0,
                sub: (data?.lowStockCount ?? 0) > 0 ? 'Need restocking' : 'All products OK',
                icon: MdWarningAmber,
                iconBg:    (data?.lowStockCount ?? 0) > 0 ? 'bg-red-50'    : 'bg-slate-50',
                iconColor: (data?.lowStockCount ?? 0) > 0 ? 'text-red-500' : 'text-slate-400' },
            ].map((s, i) => <StatCard key={s.label} {...s} delay={i * 50} />)}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Section title="Revenue — Last 7 Days"
              badge={<div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center"><MdTrendingUp size={15} className="text-blue-600" /></div>}>
              <RevenueChart data={data?.chartData || []} />
            </Section>
            <Section title="Sales Count — Last 7 Days"
              badge={<div className="w-7 h-7 rounded-lg bg-purple-50 flex items-center justify-center"><MdShowChart size={15} className="text-purple-600" /></div>}>
              <SalesCountChart data={data?.chartData || []} />
            </Section>
          </div>

          {/* Recent sales + Low stock */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Section title="Today's Recent Sales"
              badge={data?.todaySalesCount > 0
                ? <span className="text-xs font-semibold bg-green-100 text-green-700 px-2.5 py-1 rounded-full">{data.todaySalesCount} today</span>
                : null}>
              <RecentSalesList />
            </Section>
            <Section title="Low Stock Alerts"
              badge={(data?.lowStockCount ?? 0) > 0
                ? <span className="text-xs font-semibold bg-red-100 text-red-600 px-2.5 py-1 rounded-full">{data.lowStockCount} items</span>
                : null}>
              <LowStockList />
            </Section>
          </div>
        </>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          STORE MANAGER DASHBOARD — inventory focus
         ══════════════════════════════════════════════════════════════════════ */}
      {isStoreManager && (
        <>
          {/* Inventory stat cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: 'Total Products',   value: data?.totalProducts ?? 0,
                sub: 'Active in inventory', icon: MdInventory2,
                iconBg: 'bg-blue-50', iconColor: 'text-blue-600', to: '/products' },
              { label: 'Stock Remaining',  value: data?.stockSummary?.totalRemaining ?? 0,
                sub: 'Units available',     icon: MdStore,
                iconBg: 'bg-cyan-50', iconColor: 'text-cyan-600', to: '/stock' },
              { label: 'Low Stock Alerts', value: data?.lowStockCount ?? 0,
                sub: (data?.lowStockCount ?? 0) > 0 ? 'Need restocking' : 'All OK',
                icon: MdWarningAmber,
                iconBg:    (data?.lowStockCount ?? 0) > 0 ? 'bg-red-50'    : 'bg-slate-50',
                iconColor: (data?.lowStockCount ?? 0) > 0 ? 'text-red-500' : 'text-slate-400' },
            ].map((s, i) => <StatCard key={s.label} {...s} delay={i * 60} />)}
          </div>

          {/* Inventory summary + Low stock */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Section title="Inventory Summary">
              <div className="space-y-3">
                {[
                  { label: 'Total Available',  value: data?.stockSummary?.totalAvailable ?? 0, color: 'text-blue-600',   bar: 'bg-blue-500'   },
                  { label: 'Total Sold',        value: data?.stockSummary?.totalSold ?? 0,      color: 'text-green-600',  bar: 'bg-green-500'  },
                  { label: 'Total Remaining',   value: data?.stockSummary?.totalRemaining ?? 0, color: 'text-violet-600', bar: 'bg-violet-500' },
                ].map(item => {
                  const total = (data?.stockSummary?.totalAvailable ?? 1);
                  const pct   = Math.min(100, Math.round((item.value / total) * 100));
                  return (
                    <div key={item.label}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-slate-600">{item.label}</span>
                        <span className={`text-sm font-bold ${item.color}`}>{item.value}</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full ${item.bar} rounded-full transition-all duration-700`}
                             style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Section>

            <Section title="Low Stock Alerts"
              badge={(data?.lowStockCount ?? 0) > 0
                ? <span className="text-xs font-semibold bg-red-100 text-red-600 px-2.5 py-1 rounded-full">{data.lowStockCount} items</span>
                : null}>
              <LowStockList />
            </Section>
          </div>
        </>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          SALES MANAGER DASHBOARD — sales focus
         ══════════════════════════════════════════════════════════════════════ */}
      {isSalesManager && (
        <>
          {/* Sales stat cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: "Today's Sales",    value: data?.todaySalesCount ?? 0,
                sub: 'Transactions today',  icon: MdShoppingCart,
                iconBg: 'bg-green-50', iconColor: 'text-green-600', to: '/sales' },
              { label: "Today's Revenue",  value: formatCurrency(data?.todayRevenue ?? 0),
                sub: 'Revenue today',       icon: MdAttachMoney,
                iconBg: 'bg-violet-50', iconColor: 'text-violet-600' },
              { label: 'Total Revenue',    value: formatCurrency(data?.totalRevenue ?? 0),
                sub: 'All-time earnings',   icon: MdTrendingUp,
                iconBg: 'bg-orange-50', iconColor: 'text-orange-600' },
            ].map((s, i) => <StatCard key={s.label} {...s} delay={i * 60} />)}
          </div>

          {/* Revenue chart + Recent sales */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Section title="Revenue — Last 7 Days"
              badge={<div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center"><MdTrendingUp size={15} className="text-blue-600" /></div>}>
              <RevenueChart data={data?.chartData || []} />
            </Section>

            <Section title="Today's Recent Sales"
              badge={data?.todaySalesCount > 0
                ? <span className="text-xs font-semibold bg-green-100 text-green-700 px-2.5 py-1 rounded-full">{data.todaySalesCount} today</span>
                : null}>
              <RecentSalesList />
            </Section>
          </div>
        </>
      )}

    </div>
  );
};

export default Dashboard;
