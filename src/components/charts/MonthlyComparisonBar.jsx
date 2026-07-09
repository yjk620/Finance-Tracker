import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';

// Same axis-tick formatter as IncomeExpenseBar: "$1.2k" for large numbers, "$83" otherwise.
function fmt(v) {
  if (Math.abs(v) >= 1000) return `$${(v / 1000).toFixed(1)}k`;
  return `$${v.toFixed(0)}`;
}

// Simpler than IncomeExpenseBar's tooltip since there's only ever one series (spending) here —
// `payload[0]` is always "the bar being hovered", no need to map over multiple entries.
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3 text-sm">
      <p className="font-medium text-gray-700 mb-1">{label}</p>
      {/* `payload[0]?.value || 0`: optional chaining guards against payload[0] being undefined,
          falling back to 0 so Number()/toLocaleString never runs on undefined. */}
      <p className="text-red-500">Spent: ${Number(payload[0]?.value || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
    </div>
  );
}

// `data` expected as [{ key: 'yyyy-MM', label, expense }, ...] — one entry per of the last 12 months.
export default function MonthlyComparisonBar({ data }) {
  // Computed once per render: today's year-month string, used below to highlight the current month's bar.
  const currentMonth = format(new Date(), 'yyyy-MM');
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#9ca3af' }} />
        <YAxis tickFormatter={fmt} tick={{ fontSize: 11, fill: '#9ca3af' }} width={48} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="expense" name="Spending" radius={[4, 4, 0, 0]} maxBarSize={32}>
          {/* Without these <Cell> children, every bar would use one shared fill color.
              Here each bar gets its own <Cell>, comparing that month's `key` (e.g. '2026-07')
              against `currentMonth` to pick a darker red for "this month" vs. a lighter red for past months. */}
          {data.map(entry => (
            <Cell
              key={entry.key}
              fill={entry.key === currentMonth ? '#ef4444' : '#fca5a5'}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
