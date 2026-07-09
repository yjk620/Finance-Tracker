import { useState } from 'react';
// This custom hook is the entire "data layer" of the app: it owns the transactions array,
// categories, and every derived calculation (totals, monthly breakdowns, etc.). App.jsx itself
// holds almost no business logic — it just wires this hook's data/functions to the UI.
import { useTransactions } from './hooks/useTransactions';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import CategoryManager from './components/CategoryManager';
import SpendingPieChart from './components/charts/SpendingPieChart';
import IncomeExpenseBar from './components/charts/IncomeExpenseBar';
import MonthlyComparisonBar from './components/charts/MonthlyComparisonBar';
import DailyCalendar from './components/charts/DailyCalendar';

// Single source of truth for which tabs exist and their order/labels.
// Adding a third tab later means changing this array (and the corresponding `tab === '...'` block below) — nothing else.
const TABS = ['Dashboard', 'Transactions'];

// A small "local" component — defined here rather than its own file because it's only used
// within App.jsx and is trivial (a label + a dollar amount). Not exported.
// This is a presentational/dumb component: it renders whatever `label`/`value`/`color` it's given
// and holds no state of its own.
function SummaryCard({ label, value, color }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-4 flex-1 min-w-0">
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">{label}</p>
      {/* Math.abs() so this component never has to know/care about the sign of the underlying value —
          callers decide the color (green/red) separately, and the sign shown (+/-) is added by the caller for Net Balance below. */}
      <p className={`text-2xl font-bold ${color}`}>
        ${Math.abs(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </p>
    </div>
  );
}

// Another local, reusable wrapper component: gives every chart the same card chrome (white bg,
// rounded corners, border, title) so each chart component itself only needs to render the chart, not its frame.
// `children` is whatever JSX is nested between <ChartCard>...</ChartCard> when it's used below.
function ChartCard({ title, children }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      <h3 className="text-sm font-semibold text-gray-600 mb-4">{title}</h3>
      {children}
    </div>
  );
}

// The root component of the whole app (rendered into the DOM by main.jsx).
// This is where page-level UI state lives — state that's about navigation/layout,
// not application data (which belongs in useTransactions instead).
export default function App() {
  // Which tab is currently active. Defaults to 'Dashboard' on first load.
  const [tab, setTab] = useState('Dashboard');
  // Whether the CategoryManager modal is showing. A plain boolean toggle — App decides
  // whether CategoryManager exists in the tree at all (see the bottom of this file).
  const [showCatManager, setShowCatManager] = useState(false);

  // Pulls everything the UI needs out of the single custom hook call. This is the one
  // and only place useTransactions() is called — its internal state (and localStorage
  // persistence, if any) lives once, here, and flows down to children purely via props.
  // Destructuring lets us pick exactly the fields/functions this component needs, by name.
  const {
    transactions,       // full array of transaction objects — feeds TransactionList
    allCategories,       // predefined + custom categories combined — feeds the form & filters
    customCategories,    // just the user-added ones — feeds CategoryManager's "your categories" list
    totals,              // { income, expense, investment, net } — feeds the summary cards
    byMonth,             // last 12 months of data — feeds MonthlyComparisonBar
    byMonth6,            // last 6 months of data — feeds IncomeExpenseBar
    getByDay,            // function(year, month) -> day-by-day data — passed down to DailyCalendar, which calls it itself
    expensesByCategory,  // expense totals grouped by category — feeds SpendingPieChart
    addTransaction, deleteTransaction, addCategory, removeCategory, // mutation functions, handed to children as callback props
  } = useTransactions();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      {/* sticky top-0 + z-40: the header stays pinned to the top of the viewport while the page scrolls;
          z-40 keeps it above <main>'s content but below the CategoryManager modal's z-50 overlay. */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <span className="text-lg font-bold text-indigo-600">FinTrack</span>
              <nav className="flex gap-1 ml-6">
                {/* Rendering the nav buttons by mapping over TABS rather than hardcoding two <button>s —
                    this is what makes TABS the single source of truth for tab labels/order. */}
                {TABS.map(t => (
                  <button
                    key={t}
                    // Clicking a tab just updates `tab` state; App re-renders and the conditional
                    // blocks further down decide what to show. No routing library involved.
                    onClick={() => setTab(t)}
                    // Ternary picks "active" styling (indigo background) vs. "inactive" (gray, hover effect)
                    // by comparing this button's own label `t` to the current `tab` state.
                    className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${tab === t ? 'bg-indigo-50 text-indigo-700' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'}`}
                  >
                    {t}
                  </button>
                ))}
              </nav>
            </div>
            {/* Opens the CategoryManager modal by flipping showCatManager to true.
                Note this button lives in the header regardless of which tab is active — categories
                can be managed from anywhere in the app. */}
            <button
              onClick={() => setShowCatManager(true)}
              className="text-sm text-gray-400 hover:text-gray-700 flex items-center gap-1.5 transition-colors"
            >
              {/* Inline SVG icon (a "settings gear"). Embedding it directly avoids an extra image
                  request and lets it inherit `currentColor` so it recolors with the button's text color on hover. */}
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Categories
            </button>
          </div>
        </div>
      </header>

      {/* max-w-7xl mx-auto: centers the content and caps its width on large screens (a standard "page container"). */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Summary bar */}
        {/* This row is OUTSIDE both tab conditionals below, so it renders no matter which tab is active —
            the running totals are always visible regardless of whether you're looking at charts or the raw list. */}
        <div className="flex flex-wrap gap-3">
          <SummaryCard label="Total Income" value={totals.income} color="text-green-600" />
          <SummaryCard label="Total Expenses" value={totals.expense} color="text-red-500" />
          <SummaryCard label="Investments" value={totals.investment} color="text-indigo-600" />
          {/* Net Balance isn't built with <SummaryCard> like the others, because its color AND its +/- sign
              both depend on whether the value is positive or negative — SummaryCard only customizes color,
              not the sign prefix, so this one case is written out by hand instead of forcing it into that
              shared component. */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-4 flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Net Balance</p>
            <p className={`text-2xl font-bold ${totals.net >= 0 ? 'text-green-600' : 'text-red-500'}`}>
              {totals.net >= 0 ? '+' : '-'}${Math.abs(totals.net).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        {/* Dashboard tab */}
        {/* `tab === 'Dashboard' && (...)`: classic conditional-rendering-via-&&. When false, this expression
            evaluates to `false`, and React simply renders nothing for it — no hidden DOM, the charts and
            their internal state (e.g. DailyCalendar's selected day) are fully unmounted while on another tab,
            and will reset back to their initial state if you navigate away and back. */}
        {tab === 'Dashboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Each chart is handed only the specific slice of data it needs (not the whole hook result) —
                keeps the chart components decoupled from useTransactions' internals. */}
            <ChartCard title="Spending by Category">
              <SpendingPieChart data={expensesByCategory} />
            </ChartCard>

            <ChartCard title="Income vs Expenses (last 6 months)">
              <IncomeExpenseBar data={byMonth6} />
            </ChartCard>

            <ChartCard title="Monthly Spending Comparison (last 12 months)">
              <MonthlyComparisonBar data={byMonth} />
            </ChartCard>

            <ChartCard title="Daily Activity Calendar">
              {/* Unlike the other charts, DailyCalendar is given the `getByDay` FUNCTION itself rather than
                  precomputed data — because it needs to re-query per displayed month as the user navigates
                  months inside that component, and App has no way to know in advance which month that'll be. */}
              <DailyCalendar getByDay={getByDay} />
            </ChartCard>
          </div>
        )}

        {/* Transactions tab */}
        {/* Same &&-conditional pattern as Dashboard — only one of the two tab blocks is ever mounted at a time. */}
        {tab === 'Transactions' && (
          // 5-column grid: form takes 2 columns, list takes 3 (2:3 ratio), side by side on large screens
          // and stacked on small screens (grid-cols-1 by default, lg:grid-cols-5 kicks in above the lg breakpoint).
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
            <div className="lg:col-span-2">
              {/* onAdd={addTransaction}: the form doesn't mutate any data itself, it just calls this
                  function (from useTransactions) with the new transaction's fields. */}
              <TransactionForm allCategories={allCategories} onAdd={addTransaction} />
            </div>
            <div className="lg:col-span-3">
              <TransactionList transactions={transactions} allCategories={allCategories} onDelete={deleteTransaction} />
            </div>
          </div>
        )}
      </main>

      {/* This block sits outside <header> and <main>, as a sibling — but since CategoryManager renders
          a `fixed inset-0` overlay internally, its position in the JSX tree here doesn't matter for
          where it visually appears (it covers the whole viewport regardless of DOM nesting).
          It's only actually rendered (mounted) when showCatManager is true; closing it unmounts it entirely,
          which is why CategoryManager's own internal state (name/type/color inputs) resets each time it's reopened. */}
      {showCatManager && (
        <CategoryManager
          customCategories={customCategories}
          onAdd={addCategory}
          onRemove={removeCategory}
          // Passing an inline arrow function so CategoryManager doesn't need to know about `showCatManager`
          // at all — it just calls `onClose()` and App decides that means "set the flag back to false".
          onClose={() => setShowCatManager(false)}
        />
      )}
    </div>
  );
}
