/**
 * Dashboard Statistics Cards — redesigned with gradient icons and animated counters
 */

import { formatCurrency } from '../utils/calculations';

const StatCard = ({ title, value, icon, gradient, subtitle, trend }) => (
  <div className="card card-hover p-5 group">
    <div className="flex items-start justify-between">
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{title}</p>
        <p className="text-2xl font-extrabold text-slate-800 mt-1.5 leading-none">{value}</p>
        {subtitle && (
          <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
            {trend && <span className={trend > 0 ? 'text-green-500' : 'text-red-400'}>{trend > 0 ? '↑' : '↓'}</span>}
            {subtitle}
          </p>
        )}
      </div>
      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradient}
                       flex items-center justify-center text-2xl shadow-lg
                       group-hover:scale-110 transition-transform duration-300 shrink-0`}>
        {icon}
      </div>
    </div>
  </div>
);

const DashboardCards = ({ data }) => {
  if (!data) return null;

  const cards = [
    {
      title:    'Total Products',
      value:    data.totalProducts ?? 0,
      icon:     '📦',
      gradient: 'from-blue-500 to-cyan-500',
      subtitle: 'Active in inventory',
    },
    {
      title:    'Total Sales',
      value:    data.totalSales ?? 0,
      icon:     '🛒',
      gradient: 'from-green-500 to-emerald-500',
      subtitle: 'All transactions',
    },
    {
      title:    'Total Revenue',
      value:    formatCurrency(data.totalRevenue ?? 0),
      icon:     '💰',
      gradient: 'from-violet-500 to-purple-600',
      subtitle: 'Cumulative earnings',
    },
    {
      title:    "Today's Revenue",
      value:    formatCurrency(data.todayRevenue ?? 0),
      icon:     '📈',
      gradient: 'from-orange-500 to-amber-500',
      subtitle: `${data.todaySalesCount ?? 0} transactions today`,
    },
    {
      title:    'Stock Remaining',
      value:    data.stockSummary?.totalRemaining ?? 0,
      icon:     '🏪',
      gradient: 'from-cyan-500 to-teal-500',
      subtitle: `${data.stockSummary?.totalSold ?? 0} units sold total`,
    },
    {
      title:    'Low Stock Alerts',
      value:    data.lowStockCount ?? 0,
      icon:     '⚠️',
      gradient: (data.lowStockCount ?? 0) > 0 ? 'from-red-500 to-rose-600' : 'from-slate-400 to-slate-500',
      subtitle: (data.lowStockCount ?? 0) > 0 ? 'Need restocking soon' : 'All products OK',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {cards.map((card, i) => (
        <div key={card.title} className="fade-in" style={{ animationDelay: `${i * 60}ms` }}>
          <StatCard {...card} />
        </div>
      ))}
    </div>
  );
};

export default DashboardCards;
