import { useState, useMemo } from 'react';

// A plain lookup object mapping a transaction's `type` string to a Tailwind badge class.
// Defined outside the component so it isn't recreated on every render (it never changes).
const TYPE_BADGE = {
  income: 'bg-green-100 text-green-700',
  expense: 'bg-red-100 text-red-700',
  investment: 'bg-indigo-100 text-indigo-700',
};

// Props: `transactions` is the full (unfiltered) list from the data layer,
// `allCategories` populates the category filter dropdown, `onDelete` is a callback
// this component calls but does not implement itself.
export default function TransactionList({
  transactions,
  allCategories,
  onDelete,
}) {
  // Three independent pieces of local UI state driving the filters below.
  // 'all' is the sentinel meaning "no filter applied" for the two dropdowns.
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');

  // Recomputes the filtered list only when the transactions or any filter value changes
  // (not on unrelated re-renders), via useMemo's dependency array.
  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      // Each condition is a guard clause: if it fails, this transaction is excluded (return false).
      // If all conditions pass, the closing `return true` includes it.
      if (filterType !== 'all' && tx.type !== filterType) return false;
      if (filterCategory !== 'all' && tx.category !== filterCategory)
        return false;
      // Case-insensitive substring search: lowercase both sides before comparing.
      if (
        search &&
        !tx.description.toLowerCase().includes(search.toLowerCase())
      )
        return false;
      return true;
    });
  }, [transactions, filterType, filterCategory, search]);

  const inputCls =
    'rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-400';

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
      <h2 className="text-lg font-semibold text-gray-800">Transactions</h2>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {/* Controlled text input driving `search`; updates on every keystroke. */}
        <input
          type="text"
          placeholder="Search…"
          className={inputCls}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className={inputCls}
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          <option value="all">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
          <option value="investment">Investment</option>
        </select>
        <select
          className={inputCls}
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        >
          <option value="all">All categories</option>
          {/* Dynamically generated options from the categories prop, rather than hardcoded like the type select above. */}
          {allCategories.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* List */}
      {/* Ternary for a two-way branch: empty state vs. populated list (can't use && here since both branches render something). */}
      {filtered.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-8">
          No transactions found.
        </p>
      ) : (
        // max-h + overflow-y-auto: caps the list's height and makes it independently scrollable
        // rather than growing the whole page.
        <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
          {/* key={tx.id} uses a stable unique identifier (not array index) so React can correctly
              track each row across re-renders/filtering/deletion. */}
          {filtered.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                {/* truncate: Tailwind utility that clips overflowing text with an ellipsis. */}
                <p className="text-sm font-medium text-gray-800 truncate">
                  {tx.description}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-gray-400">{tx.date}</span>
                  {/* Looks up the badge color class by transaction type from the TYPE_BADGE object above. */}
                  <span
                    className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${TYPE_BADGE[tx.type]}`}
                  >
                    {tx.category}
                  </span>
                </div>
                {/* Only render the note line if a note exists (truthy non-empty string). */}
                {tx.note && (
                  <p className="text-xs text-gray-400 mt-0.5 truncate">
                    {tx.note}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {/* Nested ternary: three possible colors depending on transaction type. */}
                <span
                  className={`text-sm font-semibold ${tx.type === 'income' ? 'text-green-600' : tx.type === 'investment' ? 'text-indigo-600' : 'text-red-500'}`}
                >
                  {/* toLocaleString formats the number with thousands separators and fixed 2 decimal places. */}
                  {tx.type === 'income' ? '+' : '-'}$
                  {tx.amount.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
                {/* Inline arrow function so `tx.id` is captured per-row; onDelete is the callback prop from the parent. */}
                <button
                  onClick={() => onDelete(tx.id)}
                  className="text-gray-300 hover:text-red-400 transition-colors text-lg leading-none"
                  aria-label="Delete"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Shows filtered count vs. total count, e.g. "3 of 12 transactions". */}
      <p className="text-xs text-gray-400 text-right">
        {filtered.length} of {transactions.length} transactions
      </p>
    </div>
  );
}
