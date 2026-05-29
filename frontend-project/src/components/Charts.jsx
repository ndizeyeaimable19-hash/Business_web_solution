/**
 * Charts — DAB Enterprise BWS
 * Recharts wrappers with proper responsive containers and tooltips
 */

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, Legend,
} from 'recharts';
import { formatCurrency } from '../utils/calculations';

/* ─── shared empty state ────────────────────────────────────────────────────── */
const Empty = () => (
  <div className="flex flex-col items-center justify-center h-48 text-slate-400">
    <span className="text-3xl mb-2">📉</span>
    <p className="text-sm">No data available yet</p>
  </div>
);

/* ─── shared tooltip style ──────────────────────────────────────────────────── */
const tooltipStyle = {
  borderRadius: '10px',
  border: '1px solid #e2e8f0',
  fontSize: '12px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
};

/* ─── Revenue Bar Chart ─────────────────────────────────────────────────────── */
export const RevenueChart = ({ data }) => {
  if (!data?.length) return <Empty />;

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis
          dataKey="_id"
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`}
          width={40}
        />
        <Tooltip
          formatter={(v) => [formatCurrency(v), 'Revenue']}
          contentStyle={tooltipStyle}
          cursor={{ fill: '#f1f5f9' }}
        />
        <Bar dataKey="revenue" fill="#3b82f6" radius={[6, 6, 0, 0]} maxBarSize={48} />
      </BarChart>
    </ResponsiveContainer>
  );
};

/* ─── Sales Count Line Chart ────────────────────────────────────────────────── */
export const SalesCountChart = ({ data }) => {
  if (!data?.length) return <Empty />;

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis
          dataKey="_id"
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          axisLine={false}
          tickLine={false}
          width={30}
          allowDecimals={false}
        />
        <Tooltip contentStyle={tooltipStyle} />
        <Legend
          wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
          formatter={() => 'Sales Count'}
        />
        <Line
          type="monotone"
          dataKey="count"
          stroke="#8b5cf6"
          strokeWidth={2.5}
          dot={{ r: 4, fill: '#8b5cf6', strokeWidth: 0 }}
          activeDot={{ r: 6 }}
          name="Sales Count"
        />
      </LineChart>
    </ResponsiveContainer>
  );
};
