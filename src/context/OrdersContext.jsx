import { createContext, useContext, useEffect, useState } from "react";
import { loadJSON, saveJSON, STORAGE_KEYS } from "../services/storage";
import { nextSequentialId } from "../utils/id";

const OrdersContext = createContext(null);

// new -> preparing -> ready -> completed, or new/preparing/ready -> cancelled
export const ORDER_STATUSES = ["new", "preparing", "ready", "completed", "cancelled"];
export const ACTIVE_STATUSES = ["preparing", "ready"];

export function OrdersProvider({ children }) {
  const [orders, setOrders] = useState(() => loadJSON(STORAGE_KEYS.orders, []));

  useEffect(() => {
    saveJSON(STORAGE_KEYS.orders, orders);
  }, [orders]);

  const addOrder = (data) => {
    const order = {
      id: nextSequentialId("ORD", orders.map((o) => o.id)),
      channel: data.channel || "Takeaway",
      customerId: data.customerId ?? "walk-in",
      customerName: data.customerName ?? "Walk-in customer",
      items: data.items ?? [],
      subtotal: data.subtotal ?? 0,
      tax: data.tax ?? 0,
      discount: data.discount ?? 0,
      total: data.total ?? 0,
      paymentMethod: data.paymentMethod ?? "cash",
      amountPaid: data.amountPaid ?? data.total ?? 0,
      change: data.change ?? 0,
      status: "new",
      cashierId: data.cashierId ?? null,
      cashierName: data.cashierName ?? "Unknown",
      notes: data.notes ?? "",
      createdAt: new Date().toISOString(),
      completedAt: null,
      cancelledAt: null,
      cancelReason: null,
    };
    setOrders((prev) => [order, ...prev]);
    return order;
  };

  const setStatus = (id, status) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id
          ? {
              ...o,
              status,
              completedAt: status === "completed" ? new Date().toISOString() : o.completedAt,
            }
          : o
      )
    );
  };

  const advanceStatus = (id) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== id) return o;
        const flow = ["new", "preparing", "ready", "completed"];
        const idx = flow.indexOf(o.status);
        const next = flow[Math.min(idx + 1, flow.length - 1)];
        return { ...o, status: next, completedAt: next === "completed" ? new Date().toISOString() : o.completedAt };
      })
    );
  };

  const cancelOrder = (id, reason) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id
          ? { ...o, status: "cancelled", cancelledAt: new Date().toISOString(), cancelReason: reason || "" }
          : o
      )
    );
  };

  const deleteOrder = (id) => setOrders((prev) => prev.filter((o) => o.id !== id));

  return (
    <OrdersContext.Provider
      value={{ orders, addOrder, setStatus, advanceStatus, cancelOrder, deleteOrder }}
    >
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders() {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error("useOrders must be used within an OrdersProvider");
  return ctx;
}
