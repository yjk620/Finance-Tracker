import {
  format, //format function from date-fns library to format date objects into strings
  eachDayOfInterval, //eachDayOfInterval function from date-fns library to get an array of dates within a specified interval
  eachMonthOfInterval, //eachMonthOfInterval function from date-fns library to get an array of months within a specified interval
  subMonths, //subMonths function from date-fns library to subtract a specified number of months from a date
} from 'date-fns';

export function groupByMonth(transactions, monthCount = 12) {
  //set default value of monthCount to 12 if not provided
  const now = new Date(); //get current date and time
  //create an array of months from -11months to current month
  const months = eachMonthOfInterval({
    start: subMonths(now, monthCount - 1),
    end: now,
  });

  return months.map((month) => {
    //loop through each month in the months array
    const key = format(month, 'yyyy-MM'); //re-format month object into string format 'yyyy-MM'
    //[yyyy-01, yyyy,02, ..., yyyy-12] for each month in the year
    const label = format(month, 'MMM yy'); //re-format month object into string format 'MMM yy'
    //[Jan 23, Feb 23, ..., Dec 23] for each month in the year
    let income = 0,
      expense = 0,
      investment = 0;
    //go through each transaction and check if the transaction
    for (const tx of transactions) {
      if (tx.date.startsWith(key)) {
        if (tx.type === 'income') income += tx.amount;
        else if (tx.type === 'expense') expense += tx.amount;
        else if (tx.type === 'investment') investment += tx.amount;
      }
    }
    return {
      key, //internal identification for other functions to use
      label, //display for x axis of the chart
      income,
      expense,
      investment,
      net: income - expense - investment,
    };
  });
}

export function groupByDay(transactions, year, month) {
  // month is 0-indexed (JS Date)
  //line 49~63: gathering data for each day of month
  //line 64~82: mapping the data to the days of the month
  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 0); //day: 0 gives last day of previous month
  const days = eachDayOfInterval({ start, end });
  const map = {};
  for (const tx of transactions) {
    const d = tx.date.slice(0, 10); //slice only yyyy-mm-dd (index 0 to 9)
    if (!map[d])
      map[d] = { income: 0, expense: 0, investment: 0, transactions: [] };
    //if transaction date is not found in map, add the date as key and initialize income, expense, investment and transactions array
    if (tx.type === 'income') map[d].income += tx.amount;
    else if (tx.type === 'expense') map[d].expense += tx.amount;
    else if (tx.type === 'investment') map[d].investment += tx.amount;
    map[d].transactions.push(tx);
    //push the transaction to transaction array IN THE MAP OBJECT NOT THE TRANSACTIONS OBJECT
  }
  return days.map((day) => {
    //loop thorugh yyyy-mm-01 to yyyy-mm-31
    const key = format(day, 'yyyy-MM-dd'); //  //[yyyy-mm-01...yyyy-mm-31]
    const entry = map[key] || {
      income: 0,
      expense: 0,
      investment: 0,
      transactions: [],
    };
    //if key found in map, add the transaction details to the entry array
    //OR
    //add income, expense, investment and transactions empty array to entry (when key not found in map)
    return {
      //return {} means return an object with the following properties
      date: key,
      day: day.getDate(),
      net: entry.income - entry.expense - entry.investment,
      ...entry,
    };
    /*return an object such as:
[
  {//iteration1
    date: "2026-07-01",
    day: 1,
    net: 5000,
    income: 5000,
    expense: 0,
    investment: 0,
    transactions: [{ id: "def456", description: "Salary", ... }],
  },
  {//iteration2
    date: "2026-07-02",
    day: 2,
    net: 0,
    income: 0,
    expense: 0,
    investment: 0,
    transactions: [],
  },
  {//iteration3
    date: "2026-07-03",
    day: 3,
    net: -95,
    income: 0,
    expense: 95,
    investment: 0,
    transactions: [
      { id: "abc123", description: "Netflix", ... },
      { id: "ghi789", description: "Groceries", ... },
    ],
  },
]
*/
  });
}

export function groupExpensesByCategory(transactions, allCategories) {
  const expenses = transactions.filter((tx) => tx.type === 'expense'); //filter out only expens type transactions
  const categoryMap = Object.fromEntries(
    //getEntries() makes array of key-value pairs from an object
    allCategories.map((c) => [c.name, c.color]),
  );
  //two categories:
  //1. allCategories.map((c) => [c.name, c.color])
  //for each category in allCategories, create 2 elements for each element
  //ex:
  //original category object: { name: 'Dining', type: 'expense', color: '#06b6d4' }
  //after mapping: [['Dining', '#06b6d4']]
  //2. Object.fromEntries()
  //after mapping 1. look something like: [[],[],[]...[]]
  //change into {Dining: color, Rent: color, ...}

  const map = {};
  for (const tx of expenses) {
    if (!map[tx.category])
      //if category not found in map add the category to the map with name, value, and color, category name as the key
      map[tx.category] = {
        name: tx.category,
        value: 0, //total amount in the category
        color: categoryMap[tx.category] || '#94a3b8',
      };
    map[tx.category].value += tx.amount;
    //look something like:
    // {
    //   "Dining": { name: "Dining", value: 95, color: "#06b6d4" },
    //   "Groceries": { name: "Groceries", value: 150, color: "#84cc16" },
    // }
  }
  return Object.values(map).sort((a, b) => b.value - a.value);
  //1. create an array of only values in map
  //2. sort the array in descending order based on value
  //look something like:
  // [
  //   { name: "Groceries", value: 150, color: "#84cc16" },
  //   { name: "Dining", value: 95, color: "#06b6d4" },
  // ]
}
