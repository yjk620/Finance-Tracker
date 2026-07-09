// useState: lets this function component hold local, re-render-triggering state.
// useMemo: caches a computed value and only recalculates it when its dependencies change.
import { useState, useMemo } from 'react';
// date-fns's `format` turns a Date object into a formatted string (like a lightweight moment.js).
import { format } from 'date-fns';

// Props are destructured straight out of the function's argument object.
// `allCategories` is the full list (predefined + custom) passed down from the parent (App -> useTransactions).
// `onAdd` is a callback prop: this component doesn't know HOW to add a transaction, it just reports the new data upward.
export default function TransactionForm({ allCategories, onAdd }) {
  // Computed once per render (not memoized) — today's date as 'yyyy-MM-dd', used as the default form value.
  const today = format(new Date(), 'yyyy-MM-dd');

  // Each form field gets its own piece of state. This is the "controlled input" pattern:
  // React state is the single source of truth, and the <input> just reflects it.
  const [date, setDate] = useState(today);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [note, setNote] = useState('');
  // Holds a validation error message to show the user; '' means "no error".
  const [error, setError] = useState('');

  // Derived value: given the currently selected category name, look up its `type` (income/expense/investment).
  // useMemo re-runs this lookup only when `category` or `allCategories` changes, not on every keystroke elsewhere.
  const categoryType = useMemo(() => {
    // Array.find returns the first matching category object, or undefined if none match.
    const found = allCategories.find(c => c.name === category);
    // Optional chaining (?.): if `found` is undefined, `found?.type` short-circuits to undefined
    // instead of throwing. The `|| ''` then falls back to an empty string.
    return found?.type || '';
  }, [category, allCategories]);

  // Derived value: buckets the flat `allCategories` array into { income: [...], expense: [...], investment: [...] }
  // so the <select> below can render them as grouped <optgroup> sections.
  const grouped = useMemo(() => {
    const g = { income: [], expense: [], investment: [] };
    // Plain for...of loop over the categories array.
    for (const c of allCategories) {
      // g[c.type] looks up the array for this category's type (e.g. g['expense']);
      // `?.push(c)` guards against an unexpected/unknown type value that isn't a key in `g`.
      g[c.type]?.push(c);
    }
    return g;
  }, [allCategories]);

  // Form submit handler. Receives the native submit event `e`.
  function handleSubmit(e) {
    // Prevents the browser's default full-page-reload form submission.
    e.preventDefault();

    // Sequential guard clauses: validate one field at a time, bail out early with a message.
    // `.trim()` strips whitespace so a description of "   " still counts as empty.
    if (!description.trim()) { setError('Description is required'); return; }
    // parseFloat converts the string input to a number; isNaN checks it actually parsed;
    // amount must also be greater than 0.
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) { setError('Enter a valid positive amount'); return; }
    if (!category) { setError('Select a category'); return; }

    // All checks passed — clear any previous error.
    setError('');

    // Call the parent's callback with a plain object describing the new transaction.
    // This is "lifting state up": the form doesn't store transactions itself, it just reports them.
    onAdd({ date, description: description.trim(), amount: parseFloat(amount), category, type: categoryType, note: note.trim() });

    // Manually reset every field after a successful submit.
    // Controlled inputs don't auto-clear on submit — React only shows what state says, so we must reset state ourselves.
    setDescription('');
    setAmount('');
    setCategory('');
    setNote('');
    setDate(today);
  }

  // Reusable Tailwind class strings, defined once so they aren't re-typed on every input below.
  const inputCls = 'w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-400';
  const labelCls = 'block text-xs font-medium text-gray-500 mb-1';

  return (
    // The <form>'s onSubmit fires handleSubmit whenever the user submits (Enter key or button click).
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
      <h2 className="text-lg font-semibold text-gray-800">Add Transaction</h2>

      {/* Conditional rendering via &&: if `error` is a non-empty string (truthy), render the <p>; otherwise render nothing (false is skipped by React). */}
      {error && <p className="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Date</label>
          {/* Controlled input: `value={date}` binds the field to state, `onChange` updates state on every keystroke/pick. */}
          <input type="date" className={inputCls} value={date} onChange={e => setDate(e.target.value)} />
        </div>
        <div>
          <label className={labelCls}>Amount ($)</label>
          <input type="number" min="0" step="0.01" className={inputCls} placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} />
        </div>
      </div>

      <div>
        <label className={labelCls}>Description</label>
        <input type="text" className={inputCls} placeholder="e.g. Monthly salary, Netflix, AAPL shares" value={description} onChange={e => setDescription(e.target.value)} />
      </div>

      <div>
        <label className={labelCls}>Category</label>
        <select className={inputCls} value={category} onChange={e => setCategory(e.target.value)}>
          <option value="">Select category…</option>
          {/*
            Object.entries({...}) turns an object into an array of [key, value] pairs so it can be `.map()`-ed
            (JSX can't contain a raw for-loop, only expressions like .map()).
            Here it produces [["Income", grouped.income], ["Investment", grouped.investment], ["Expense", grouped.expense]].
          */}
          {Object.entries({ Income: grouped.income, Investment: grouped.investment, Expense: grouped.expense }).map(([group, cats]) =>
            // `cats.length > 0 && (...)` — only render the <optgroup> if that category type has any entries;
            // otherwise the expression evaluates to `false`, which React renders as nothing.
            cats.length > 0 && (
              <optgroup key={group} label={group}>
                {cats.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
              </optgroup>
            )
          )}
        </select>
        {/* Only show the "income/expense/investment" pill once a category (and therefore a type) is selected. */}
        {categoryType && (
          <span className={`mt-1 inline-block text-xs font-medium px-2 py-0.5 rounded-full ${categoryType === 'income' ? 'bg-green-100 text-green-700' : categoryType === 'investment' ? 'bg-indigo-100 text-indigo-700' : 'bg-red-100 text-red-700'}`}>
            {/* Capitalizes the first letter: 'expense' -> 'Expense'. charAt(0) is the first char, .slice(1) is "the rest". */}
            {categoryType.charAt(0).toUpperCase() + categoryType.slice(1)}
          </span>
        )}
      </div>

      <div>
        <label className={labelCls}>Note (optional)</label>
        <input type="text" className={inputCls} placeholder="Any extra details…" value={note} onChange={e => setNote(e.target.value)} />
      </div>

      {/* type="submit" makes this button trigger the <form>'s onSubmit when clicked. */}
      <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg py-2.5 text-sm transition-colors">
        Add Transaction
      </button>
    </form>
  );
}
