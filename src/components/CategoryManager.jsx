import { useState } from 'react';
import { PREDEFINED_CATEGORIES } from '../constants/categories';

// A fixed array of hex color strings offered as swatches when creating a category.
// Defined outside the component so it's a stable reference, not recreated every render.
const PALETTE = ['#6366f1','#8b5cf6','#ec4899','#f43f5e','#f97316','#eab308','#22c55e','#14b8a6','#0ea5e9','#94a3b8'];

// This component is rendered conditionally by App.jsx ({showCatManager && <CategoryManager .../>}),
// so it doesn't need its own "is open" state — it just needs to know how to close itself (onClose).
export default function CategoryManager({ customCategories, onAdd, onRemove, onClose }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('expense');
  // Default the color picker selection to the first palette swatch.
  const [color, setColor] = useState(PALETTE[0]);
  const [error, setError] = useState('');

  // Build a single Set of all existing category names (predefined + custom), lowercased,
  // so duplicate-name checks below are an O(1) `.has()` lookup instead of scanning two arrays.
  const allNames = new Set([...PREDEFINED_CATEGORIES.map(c => c.name.toLowerCase()), ...customCategories.map(c => c.name.toLowerCase())]);

  function handleAdd() {
    const trimmed = name.trim();
    // Guard clauses: bail out with an error message rather than calling onAdd with bad data.
    if (!trimmed) { setError('Name required'); return; }
    if (allNames.has(trimmed.toLowerCase())) { setError('Category already exists'); return; }
    // Report the new category up to the parent/data layer; this component holds no category list itself.
    onAdd({ name: trimmed, type, color });
    // Reset just the name field (type/color stay as last selected, a small UX convenience for adding several categories in a row).
    setName('');
    setError('');
  }

  const inputCls = 'rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-400';

  return (
    // fixed inset-0 + bg-black/40: a full-screen semi-transparent overlay — the classic modal backdrop.
    // z-50 keeps it above the rest of the app's content (header is z-40).
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">Manage Categories</h2>
          {/* Calls the onClose prop directly — this component doesn't decide when it's shown, only when to hide. */}
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
        </div>

        {/* Add new */}
        <div className="space-y-3">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Add custom category</p>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex gap-2">
            <input type="text" className={`${inputCls} flex-1`} placeholder="Category name" value={name} onChange={e => setName(e.target.value)} />
            <select className={inputCls} value={type} onChange={e => setType(e.target.value)}>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
              <option value="investment">Investment</option>
            </select>
          </div>
          <div className="flex gap-2 flex-wrap">
            {/* Renders one button per palette color. Selection isn't tracked with a separate boolean per swatch —
                it's derived by comparing each swatch's own color `c` to the single `color` state value. */}
            {PALETTE.map(c => (
              <button
                key={c}
                onClick={() => setColor(c)}
                // Conditional classes: selected swatch gets a dark ring and is scaled up slightly; others are plain.
                className={`w-7 h-7 rounded-full border-2 transition-transform ${color === c ? 'border-gray-800 scale-110' : 'border-transparent'}`}
                // Inline `style` is used here (rather than a Tailwind class) because the color is a dynamic runtime value,
                // not one of Tailwind's fixed palette classes.
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <button onClick={handleAdd} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg py-2 text-sm font-medium transition-colors">
            Add Category
          </button>
        </div>

        {/* Custom list */}
        {/* Only render this whole section if there's at least one custom category to show. */}
        {customCategories.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Your custom categories</p>
            {customCategories.map(c => (
              // Using the category name itself as the key here (rather than an id) — acceptable since
              // names are enforced unique by the handleAdd check above.
              <div key={c.name} className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50">
                <div className="flex items-center gap-2">
                  {/* A small colored dot rendered via inline style, same reasoning as the swatch buttons above. */}
                  <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: c.color }} />
                  <span className="text-sm text-gray-700">{c.name}</span>
                  <span className="text-xs text-gray-400">({c.type})</span>
                </div>
                {/* Inline arrow function captures this row's `c.name` for the onRemove callback. */}
                <button onClick={() => onRemove(c.name)} className="text-gray-300 hover:text-red-400 text-lg leading-none transition-colors">×</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
