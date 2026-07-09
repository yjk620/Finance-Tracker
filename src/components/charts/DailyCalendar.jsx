import { useState, useMemo } from 'react';
// startOfMonth: returns a Date for the 1st of the given month.
// getDay: returns the day-of-week (0=Sunday..6=Saturday) for a given Date.
import { format, startOfMonth, getDay } from 'date-fns';

// Index 0 = Sunday, matching what date-fns's getDay() returns, so WEEKDAYS[getDay(d)] gives the label.
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Plain helper function (no JSX/state needed, so it doesn't need to be a component or a hook).
// Picks a Tailwind class pair based on whether a day's net was positive/negative and how large
// relative to the month's biggest single-day swing (`maxAbs`).
function cellColor(net, maxAbs) {
  if (net === 0 || maxAbs === 0) return 'bg-gray-100 text-gray-400';
  // Normalize this day's magnitude into a 0–1 "intensity" relative to the month's largest swing.
  const intensity = Math.min(Math.abs(net) / maxAbs, 1);
  if (net > 0) {
    // Three shades of green depending on how large the positive net was.
    if (intensity > 0.66) return 'bg-green-500 text-white';
    if (intensity > 0.33) return 'bg-green-300 text-green-900';
    return 'bg-green-100 text-green-700';
  } else {
    // Same idea, three shades of red for negative net.
    if (intensity > 0.66) return 'bg-red-500 text-white';
    if (intensity > 0.33) return 'bg-red-300 text-red-900';
    return 'bg-red-100 text-red-700';
  }
}

// `getByDay` is a function prop (from useTransactions) that, given a year/month, returns
// an array of per-day summaries: [{ day, date, net, transactions }, ...].
export default function DailyCalendar({ getByDay }) {
  const now = new Date();
  // This component owns its own "which month am I viewing" state — it's purely local display state,
  // not shared application data, so it doesn't live in useTransactions.
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth()); // 0-indexed, like JS Date's month
  // Tracks which day (if any) the user clicked to expand its transaction detail below the grid.
  const [selected, setSelected] = useState(null);

  // Recompute the month's day data only when the getByDay function reference or year/month changes.
  const days = useMemo(() => getByDay(year, month), [getByDay, year, month]);

  // Largest absolute daily net this month, used to scale color intensity in cellColor.
  // The trailing `1` is a fallback minimum so we never divide by zero if every day's net is 0.
  const maxAbs = useMemo(() => Math.max(...days.map(d => Math.abs(d.net)), 1), [days]);

  // Which weekday (0-6) the 1st of this month falls on — used to offset the grid so the 1st
  // lands in the correct column instead of always starting at "Sunday".
  const firstDow = getDay(startOfMonth(new Date(year, month, 1)));
  const monthLabel = format(new Date(year, month, 1), 'MMMM yyyy');

  // Navigates to the previous month, rolling over into December of the prior year when at January.
  function prevMonth() {
    if (month === 0) { setYear(y => y - 1); setMonth(11); }
    else setMonth(m => m - 1);
    // Clear any expanded day detail since it belonged to the month we're leaving.
    setSelected(null);
  }
  // Same rollover logic for moving forward past December.
  function nextMonth() {
    if (month === 11) { setYear(y => y + 1); setMonth(0); }
    else setMonth(m => m + 1);
    setSelected(null);
  }

  // Look up the full day object for whichever day number is currently selected (if any).
  const selectedDay = selected !== null ? days.find(d => d.day === selected) : null;

  return (
    <div className="space-y-3">
      {/* Nav */}
      <div className="flex items-center justify-between">
        <button onClick={prevMonth} className="text-gray-400 hover:text-gray-700 px-2 text-lg">‹</button>
        <span className="text-sm font-semibold text-gray-700">{monthLabel}</span>
        <button onClick={nextMonth} className="text-gray-400 hover:text-gray-700 px-2 text-lg">›</button>
      </div>

      {/* Weekday headers */}
      {/* grid-cols-7: a single CSS grid holds both the weekday header row's cells AND the day cells below,
          since grid items just flow into the next row once 7 columns are filled. */}
      <div className="grid grid-cols-7 gap-1">
        {WEEKDAYS.map(d => (
          <div key={d} className="text-center text-xs text-gray-400 font-medium py-1">{d}</div>
        ))}
        {/* Empty cells for first row offset */}
        {/* Array.from({ length: firstDow }) creates an array of `firstDow` `undefined` slots purely so
            .map() has something to iterate — a common trick to generate N placeholder elements
            when there's no real data backing them (here: blank grid cells before day 1). */}
        {Array.from({ length: firstDow }).map((_, i) => <div key={`e${i}`} />)}
        {/* Day cells */}
        {days.map(d => (
          <button
            key={d.date}
            // Toggle behavior: clicking the already-selected day deselects it (collapses the detail panel).
            onClick={() => setSelected(selected === d.day ? null : d.day)}
            className={`rounded-lg text-xs font-medium py-2 flex flex-col items-center transition-all ${cellColor(d.net, maxAbs)} ${selected === d.day ? 'ring-2 ring-offset-1 ring-indigo-400' : ''}`}
          >
            <span>{d.day}</span>
            {/* Only show a net amount under the day number if something actually happened that day. */}
            {d.net !== 0 && (
              <span className="text-[10px] leading-tight">
                {d.net > 0 ? '+' : ''}{d.net >= 1000 ? `${(d.net / 1000).toFixed(1)}k` : d.net.toFixed(0)}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Selected day detail */}
      {/* Two-part condition: a day must be selected AND have at least one transaction to show the panel. */}
      {selectedDay && selectedDay.transactions.length > 0 && (
        <div className="mt-3 bg-gray-50 rounded-xl p-4 space-y-2">
          {/* Appending 'T00:00:00' forces the date string to be parsed in local time rather than UTC,
              avoiding an off-by-one-day bug that plain `new Date('2026-07-07')` can cause. */}
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{format(new Date(selectedDay.date + 'T00:00:00'), 'MMMM d, yyyy')}</p>
          {selectedDay.transactions.map(tx => (
            <div key={tx.id} className="flex items-center justify-between text-sm">
              <span className="text-gray-700 truncate flex-1">{tx.description}</span>
              <span className={`ml-3 font-medium shrink-0 ${tx.type === 'income' ? 'text-green-600' : tx.type === 'investment' ? 'text-indigo-600' : 'text-red-500'}`}>
                {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>
          ))}
          <div className="border-t border-gray-200 pt-2 flex justify-between text-sm font-semibold">
            <span className="text-gray-600">Net</span>
            <span className={selectedDay.net >= 0 ? 'text-green-600' : 'text-red-500'}>
              {selectedDay.net >= 0 ? '+' : ''}${selectedDay.net.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center gap-4 justify-center mt-2">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-green-500" /><span className="text-xs text-gray-500">Net positive</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-red-500" /><span className="text-xs text-gray-500">Net negative</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-gray-100" /><span className="text-xs text-gray-500">No activity</span>
        </div>
      </div>
    </div>
  );
}
