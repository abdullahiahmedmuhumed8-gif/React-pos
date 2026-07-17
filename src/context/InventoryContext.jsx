import { createContext, useContext, useEffect, useState } from "react";
import { loadJSON, saveJSON, STORAGE_KEYS } from "../services/storage";
import { generateId } from "../utils/id";
import { useMenu } from "./MenuContext";

const InventoryContext = createContext(null);

export const DEFAULT_LOW_STOCK_THRESHOLD = 10;

export function InventoryProvider({ children }) {
  const { items, updateItem } = useMenu();
  const [movements, setMovements] = useState(() => loadJSON(STORAGE_KEYS.inventory, {}).movements ?? []);
  const [suppliers, setSuppliers] = useState(() => loadJSON(STORAGE_KEYS.inventory, {}).suppliers ?? []);

  useEffect(() => {
    saveJSON(STORAGE_KEYS.inventory, { movements, suppliers });
  }, [movements, suppliers]);

  const stockIn = ({ itemId, qty, supplierId, unitCost, reason, note }) => {
    const item = items.find((i) => i.id === itemId);
    if (!item) throw new Error("Item not found.");
    const quantity = Number(qty);
    if (!quantity || quantity <= 0) throw new Error("Enter a quantity greater than zero.");

    updateItem(itemId, { stock: (item.stock ?? 0) + quantity });

    const movement = {
      id: generateId("mv"),
      itemId,
      itemName: item.name,
      type: "in",
      qty: quantity,
      supplierId: supplierId || null,
      unitCost: unitCost !== undefined && unitCost !== "" ? Number(unitCost) : null,
      reason: reason || "Purchase",
      note: note || "",
      date: new Date().toISOString(),
    };
    setMovements((prev) => [movement, ...prev]);
    return movement;
  };

  const stockOut = ({ itemId, qty, reason, note }) => {
    const item = items.find((i) => i.id === itemId);
    if (!item) throw new Error("Item not found.");
    const quantity = Number(qty);
    if (!quantity || quantity <= 0) throw new Error("Enter a quantity greater than zero.");

    updateItem(itemId, { stock: Math.max(0, (item.stock ?? 0) - quantity) });

    const movement = {
      id: generateId("mv"),
      itemId,
      itemName: item.name,
      type: "out",
      qty: quantity,
      supplierId: null,
      unitCost: null,
      reason: reason || "Adjustment",
      note: note || "",
      date: new Date().toISOString(),
    };
    setMovements((prev) => [movement, ...prev]);
    return movement;
  };

  /** Silent stock decrement for a completed sale — no ledger entry needed
   *  since the order itself is the sales record; only tracked items move. */
  const deductForSale = (lines) => {
    lines.forEach(({ item, qty }) => {
      if (item.stock === undefined || item.stock === null) return;
      updateItem(item.id, { stock: Math.max(0, item.stock - qty) });
    });
  };

  const addSupplier = ({ name, phone, email, notes }) => {
    const trimmedName = (name || "").trim();
    if (!trimmedName) throw new Error("Supplier name is required.");
    const supplier = {
      id: generateId(trimmedName),
      name: trimmedName,
      phone: (phone || "").trim(),
      email: (email || "").trim(),
      notes: (notes || "").trim(),
      createdAt: new Date().toISOString(),
    };
    setSuppliers((prev) => [...prev, supplier]);
    return supplier.id;
  };

  const updateSupplier = (id, data) =>
    setSuppliers((prev) => prev.map((s) => (s.id === id ? { ...s, ...data } : s)));

  const deleteSupplier = (id) => setSuppliers((prev) => prev.filter((s) => s.id !== id));

  const lowStockItems = items.filter(
    (i) => i.stock !== undefined && i.stock !== null && i.stock <= (i.lowStockThreshold ?? DEFAULT_LOW_STOCK_THRESHOLD)
  );

  const purchaseHistory = movements.filter((m) => m.type === "in");

  return (
    <InventoryContext.Provider
      value={{
        movements,
        purchaseHistory,
        suppliers,
        stockIn,
        stockOut,
        deductForSale,
        addSupplier,
        updateSupplier,
        deleteSupplier,
        lowStockItems,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const ctx = useContext(InventoryContext);
  if (!ctx) throw new Error("useInventory must be used within an InventoryProvider");
  return ctx;
}
