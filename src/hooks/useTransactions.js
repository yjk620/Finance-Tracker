//custom hook to manage transactions and categories in local storage

import { useState, useMemo } from 'react'; //import useState and useMemo hook from React library
import { PREDEFINED_CATEGORIES } from '../constants/categories'; //import defined variables from categories.js
import {
  groupByMonth,
  groupByDay,
  groupExpensesByCategory,
} from '../utils/dataProcessing'; //import calendar functions from dataProcessing.js

const TX_KEY = 'finance-tracker-transactions'; //variable for tracking transactions in local storage
const CAT_KEY = 'finance-tracker-categories'; //variable for tracking categories in local storage

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key); //get an item from local storage with desired key
    //everything stored in local storage is stored as a string (can only store text)
    //so we need to transform it back to its original JS object, in our case an array
    return raw ? JSON.parse(raw) : fallback; //return the grabbed item as raw, otherwise return fallack value
    //Using JSON.parse() convert the 'raw' text back into a JS object
  } catch {
    //if error occurs, catch it
    return fallback;
  }
}
//the fallback value is just an emptry array
//why we have the fallback variable instead of just returning [] everytime is because
//we could have another load call that might need a different default value, so we can just pass it in as an argument instead of hardcoding it

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  //convert the value (array) into a string before pushing it into local storage
}

export function useTransactions() {
  const [transactions, setTransactions] = useState(() => load(TX_KEY, []));
  const [customCategories, setCustomCategories] = useState(() =>
    load(CAT_KEY, []),
  );
  //1. define state variable and update function
  //2. when component is rendered, run load function ONCE to define the initial state of the variable
  //3. if item is read store in state variable, otherwise store fallback value (empty array) in state variable
  //4. afterwards, state value is updated by the update function and not by load function

  //merging predefined categories and custom categories
  const allCategories = useMemo(
    () => [...PREDEFINED_CATEGORIES, ...customCategories],
    [customCategories],
  );
  //useMemo take in 2 arguments: 1. factory function, 2. dependency array
  //factory function is a function that returns a value, in this case an array of categories
  //ex: () => [...PREDEFINED_CATEGORIES, ...customCategories]
  //() =>  arrow function with no parameters
  //[...] creating brand new array
  //...PREDEFINED_CATEGORIES spreading all element in PREDEFINED_CATEGORIES into the new array
  //...customCategories speading all element in customCategories into the new array
  //dependency array is an array of values that the factory function depends on, in this case customCategories
  //ex: [customCategories]
  //tell React only re-run when change detected in customCategories

  function addTransaction(tx) {
    const next = [{ ...tx, id: crypto.randomUUID() }, ...transactions]; //merge of new transaction and existiing transactions
    setTransactions(next); //update state variable transaction with the setter
    save(TX_KEY, next); //save the new transaction array to local storage
  }
  //crypto.randomUUID() generates a unique identifier for the new transaction

  function deleteTransaction(id) {
    const next = transactions.filter((tx) => tx.id !== id); //filter out transactions with same id, maintain all other transactions
    setTransactions(next); //update state variable transaction with the setter
    save(TX_KEY, next); //save to local storage
  }

  function addCategory(cat) {
    const next = [...customCategories, cat]; //merge customCategories with new category cat
    setCustomCategories(next); //update state variable customCategories with the setter
    save(CAT_KEY, next); //save to local storage
  }

  function removeCategory(name) {
    const next = customCategories.filter((c) => c.name !== name); //filter out categories with same name, maintain all other categories
    setCustomCategories(next); //update state variable customCategories with the setter
    save(CAT_KEY, next); //save to local storage
  }

  //update the total value of an account whenever transaction is added or deleted (modification detected)
  const totals = useMemo(() => {
    let income = 0,
      expense = 0,
      investment = 0;
    for (const tx of transactions) {
      if (tx.type === 'income') income += tx.amount;
      else if (tx.type === 'expense') expense += tx.amount;
      else if (tx.type === 'investment') investment += tx.amount;
    }
    return { income, expense, investment, net: income - expense - investment };
  }, [transactions]);

  const byMonth = useMemo(() => groupByMonth(transactions, 12), [transactions]);
  const byMonth6 = useMemo(() => groupByMonth(transactions, 6), [transactions]);

  function getByDay(year, month) {
    return groupByDay(transactions, year, month);
  }

  const expensesByCategory = useMemo(
    () => groupExpensesByCategory(transactions, allCategories),
    [transactions, allCategories],
  );

  return {
    //return all the state variables and functions to the component that calls this custom hook
    transactions,
    allCategories,
    customCategories,
    totals,
    byMonth,
    byMonth6,
    getByDay,
    expensesByCategory,
    addTransaction,
    deleteTransaction,
    addCategory,
    removeCategory,
  };
}
