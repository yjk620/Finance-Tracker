export const PREDEFINED_CATEGORIES = [
  // Income
  { name: 'Salary', type: 'income', color: '#22c55e' },
  { name: 'Freelance', type: 'income', color: '#16a34a' },
  { name: 'Bonus', type: 'income', color: '#15803d' },
  { name: 'Dividends', type: 'income', color: '#166534' },
  { name: 'Investment Returns', type: 'income', color: '#14532d' },
  { name: 'Other Income', type: 'income', color: '#4ade80' },

  // Investment (outflow treated as expense for net calc, but tracked separately)
  { name: 'Stock Purchase', type: 'investment', color: '#6366f1' },
  { name: 'ETF Purchase', type: 'investment', color: '#4f46e5' },
  { name: 'Crypto Purchase', type: 'investment', color: '#4338ca' },
  { name: 'Stock Sale', type: 'investment', color: '#818cf8' },
  { name: 'ETF Sale', type: 'investment', color: '#a5b4fc' },
  { name: 'Crypto Sale', type: 'investment', color: '#c7d2fe' },

  // Expense
  { name: 'Rent / Mortgage', type: 'expense', color: '#ef4444' },
  { name: 'Utilities', type: 'expense', color: '#f97316' },
  { name: 'Insurance', type: 'expense', color: '#f59e0b' },
  { name: 'Subscriptions', type: 'expense', color: '#eab308' },
  { name: 'Groceries', type: 'expense', color: '#84cc16' },
  { name: 'Dining', type: 'expense', color: '#06b6d4' },
  { name: 'Transport', type: 'expense', color: '#0ea5e9' },
  { name: 'Entertainment', type: 'expense', color: '#8b5cf6' },
  { name: 'Shopping', type: 'expense', color: '#ec4899' },
  { name: 'Healthcare', type: 'expense', color: '#f43f5e' },
  { name: 'Travel', type: 'expense', color: '#14b8a6' },
  { name: 'Other', type: 'expense', color: '#94a3b8' },
];
