import { createContext, useContext, useEffect, useState } from "react";
import { loadJSON, saveJSON, STORAGE_KEYS } from "../services/storage";
import { generateId } from "../utils/id";

const CustomersContext = createContext(null);

export const WALK_IN_CUSTOMER = {
  id: "walk-in",
  name: "Walk-in customer",
  phone: "",
  email: "",
  address: "",
  balance: 0,
  createdAt: null,
};

export function CustomersProvider({ children }) {
  const [customers, setCustomers] = useState(() => loadJSON(STORAGE_KEYS.customers, []));

  useEffect(() => {
    saveJSON(STORAGE_KEYS.customers, customers);
  }, [customers]);

  const addCustomer = ({ name, phone, email, address }) => {
    const trimmedName = (name || "").trim();
    if (!trimmedName) throw new Error("Customer name is required.");
    const customer = {
      id: generateId(trimmedName),
      name: trimmedName,
      phone: (phone || "").trim(),
      email: (email || "").trim(),
      address: (address || "").trim(),
      balance: 0,
      createdAt: new Date().toISOString(),
    };
    setCustomers((prev) => [...prev, customer]);
    return customer.id;
  };

  const updateCustomer = (id, data) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...data, name: (data.name ?? c.name).trim() || c.name } : c))
    );
  };

  const deleteCustomer = (id) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  };

  /** Positive amount adds credit, negative deducts (e.g. redeeming balance against a sale). */
  const adjustBalance = (id, amount) => {
    if (id === WALK_IN_CUSTOMER.id) return;
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, balance: Number((c.balance || 0) + amount) } : c))
    );
  };

  const getCustomer = (id) => {
    if (!id || id === WALK_IN_CUSTOMER.id) return WALK_IN_CUSTOMER;
    return customers.find((c) => c.id === id) ?? null;
  };

  return (
    <CustomersContext.Provider
      value={{ customers, addCustomer, updateCustomer, deleteCustomer, adjustBalance, getCustomer }}
    >
      {children}
    </CustomersContext.Provider>
  );
}

export function useCustomers() {
  const ctx = useContext(CustomersContext);
  if (!ctx) throw new Error("useCustomers must be used within a CustomersProvider");
  return ctx;
}
