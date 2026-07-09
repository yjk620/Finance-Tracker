// Recharts primitives: PieChart/Pie draw the donut, Cell overrides per-slice color,
// Tooltip/Legend are the hover popup and the color key, ResponsiveContainer auto-sizes the chart
// to fill its parent element (Recharts charts need explicit pixel dimensions internally).
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// A custom tooltip component, passed to <Tooltip content={...}> below instead of using Recharts' default.
// Recharts calls this on every hover/mouse-move, passing `active` (is the tooltip currently shown)
// and `payload` (the hovered data point(s)).
function CustomTooltip({ active, payload }) {
  // Guard clause: if nothing is being hovered, or there's no data, render nothing.
  // This is required — Recharts renders this function constantly, not just while hovering.
  if (!active || !payload?.length) return null;
  // `payload[0]` is the first (only, for a pie) hovered series; `.payload` inside it is the
  // original data object we passed to <Pie data={...}> — this pulls out its name/value fields.
  const { name, value } = payload[0].payload;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3 text-sm">
      <p className="font-medium text-gray-800">{name}</p>
      <p className="text-gray-600">${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
    </div>
  );
}

// `data` is expected as an array like [{ name, value, color }, ...] — one entry per spending category.
export default function SpendingPieChart({ data }) {
  // Sum all values up front so the legend can show each slice's percentage of the whole.
  const total = data.reduce((s, d) => s + d.value, 0);

  // Empty state: if there's no expense data at all, skip rendering the chart entirely.
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
        No expense data yet
      </div>
    );
  }

  return (
    // ResponsiveContainer measures its parent and passes concrete width/height down to PieChart.
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"          // horizontal center of the pie, as a percentage of the chart area
          cy="50%"          // vertical center
          innerRadius={65}  // >0 turns the pie into a donut
          outerRadius={110}
          paddingAngle={2}  // small gap between adjacent slices
          dataKey="value"   // tells Pie which field in each data object represents the slice size
        >
          {/* By default a single <Pie> paints every slice the same fill color.
              Nesting one <Cell> per data point lets each slice have its own color instead —
              using the category's own `color` if set, otherwise generating one from the HSL color wheel
              spaced 37 degrees apart per index so adjacent slices look visually distinct. */}
          {data.map((entry, i) => (
            <Cell key={entry.name} fill={entry.color || `hsl(${(i * 37) % 360},65%,55%)`} />
          ))}
        </Pie>
        {/* Swaps Recharts' default tooltip markup for our own CustomTooltip component above. */}
        <Tooltip content={<CustomTooltip />} />
        <Legend
          // `formatter` lets you customize how each legend entry's label is rendered.
          // `entry.payload.value` is that slice's raw dollar value; dividing by `total` gives its share.
          formatter={(value, entry) => (
            <span className="text-xs text-gray-600">
              {value} ({total > 0 ? ((entry.payload.value / total) * 100).toFixed(1) : 0}%)
            </span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
