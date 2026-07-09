// ComposedChart lets you mix multiple chart types (Bar + Line here) on one set of axes.
import { Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Line, ComposedChart } from 'recharts';

// Formats a raw dollar number for axis ticks: values >= 1000 become "$1.2k", others "$83".
// A plain helper function (not a component, not memoized) since it needs no state/JSX.
function fmt(v) {
  if (Math.abs(v) >= 1000) return `$${(v / 1000).toFixed(1)}k`;
  return `$${v.toFixed(0)}`;
}

// Custom tooltip: receives `label` (the x-axis category, e.g. a month name) in addition to
// `active`/`payload`, since ComposedChart can hover multiple series (income/expense/investment/net) at once.
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3 text-sm space-y-1">
      <p className="font-medium text-gray-700 mb-1">{label}</p>
      {/* payload is an array with one entry per series being shown for this x-axis point
          (Income, Expenses, Investment, Net) — map over all of them rather than assuming just one. */}
      {payload.map(p => (
        // `p.color` is auto-supplied by Recharts matching that series' fill/stroke color,
        // used here as an inline style so each line in the tooltip matches its chart series.
        <p key={p.name} style={{ color: p.color }} className="text-xs">
          {p.name}: ${Number(p.value).toLocaleString('en-US', { minimumFractionDigits: 2 })}
        </p>
      ))}
    </div>
  );
}

// `data` expected as an array of { label, income, expense, investment, net } — one entry per month.
export default function IncomeExpenseBar({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      {/* margin={left:0} pulls the plot area left since the Y-axis labels already reserve space via `width`. */}
      <ComposedChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#9ca3af' }} />
        {/* tickFormatter runs `fmt` on every axis label Recharts decides to draw. */}
        <YAxis tickFormatter={fmt} tick={{ fontSize: 11, fill: '#9ca3af' }} width={48} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        {/* Three <Bar> elements sharing the same x-axis render as grouped/clustered bars per month.
            `dataKey` says which field of each data object drives that bar's height;
            `name` is the label shown in the legend/tooltip (can differ from the raw field name). */}
        <Bar dataKey="income" name="Income" fill="#22c55e" radius={[4, 4, 0, 0]} maxBarSize={28} />
        <Bar dataKey="expense" name="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={28} />
        <Bar dataKey="investment" name="Investment" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={28} />
        {/* A Line overlaid on the same chart/axes as the bars — this is what makes it a "composed" chart.
            type="monotone" smooths the line between points; dot={false} hides individual point markers. */}
        <Line type="monotone" dataKey="net" name="Net" stroke="#f59e0b" strokeWidth={2} dot={false} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
