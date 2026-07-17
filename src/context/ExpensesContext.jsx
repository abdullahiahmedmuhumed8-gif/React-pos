import { createContext, useContext, useEffect, useState } from "react";
import { loadJSON, saveJSON, STORAGE_KEYS } from "../services/storage";
import { generateId } from "../utils/id";

const ExpensesContext = createContext(null);

export function ExpensesProvider({ children }) {
  const [expenses, setExpenses] = useState(() => loadJSON(STORAGE_KEYS.expenses, []));

  useEffect(() => {
    saveJSON(STORAGE_KEYS.expenses, expenses);
  }, [expenses]);

  const addExpense = ({ category, amount, note, date }) => {
    const value = Number(amount);
    if (!category || !category.trim()) throw new Error("Expense category is required.");
    if (!value || value <= 0) throw new Error("Enter a valid amount.");
    const expense = {
      id: generateId(category),
      category: category.trim(),
      amount: value,
      note: (note || "").trim(),
      date: date || new Date().toISOString(),
    };
    setExpenses((prev) => [expense, ...prev]);
    return expense.id;
  };

  const deleteExpense = (id) => setExpenses((prev) => prev.filter((e) => e.id !== id));

  return (
    <ExpensesContext.Provider value={{ expenses, addExpense, deleteExpense }}>
      {children}
    </ExpensesContext.Provider>
  );
}

export function useExpenses() {
  const ctx = useContext(ExpensesContext);
  if (!ctx) throw new Error("useExpenses must be used within an ExpensesProvider");
  return ctx;
}
