import { dayKey, isWithinRange, monthKey, monthLabel, weekKey } from "./format";

export function completedOnly(orders) {
  return orders.filter((o) => o.status === "completed");
}

export function inRange(orders, fromYmd, toYmd) {
  if (!fromYmd && !toYmd) return orders;
  return orders.filter((o) => isWithinRange(o.createdAt, fromYmd, toYmd));
}

/** Last N days of completed sales, oldest first — for the daily bar chart. */
export function dailySalesSeries(orders, days = 7) {
  const completed = completedOnly(orders);
  const buckets = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = dayKey(d.toISOString());
    const label = d.toLocaleDateString("en-KE", { weekday: "short" });
    const total = completed.filter((o) => dayKey(o.createdAt) === key).reduce((s, o) => s + o.total, 0);
    buckets.push({ key, label, total });
  }
  return buckets;
}

/** Last N ISO weeks of completed sales. */
export function weeklySalesSeries(orders, weeks = 8) {
  const completed = completedOnly(orders);
  const map = new Map();
  completed.forEach((o) => {
    const key = weekKey(o.createdAt);
    map.set(key, (map.get(key) || 0) + o.total);
  });
  const sorted = [...map.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1));
  return sorted.slice(-weeks).map(([key, total]) => ({ key, label: key.split("-W")[1] ? `Wk ${key.split("-W")[1]}` : key, total }));
}

/** Last N calendar months of completed sales. */
export function monthlySalesSeries(orders, months = 6) {
  const completed = completedOnly(orders);
  const map = new Map();
  completed.forEach((o) => {
    const key = monthKey(o.createdAt);
    map.set(key, (map.get(key) || 0) + o.total);
  });
  const sorted = [...map.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1));
  return sorted.slice(-months).map(([key, total]) => ({ key, label: monthLabel(key), total }));
}

/** Per-item units & revenue across the given completed orders. */
export function productSales(orders) {
  const map = new Map();
  completedOnly(orders).forEach((o) => {
    o.items.forEach((line) => {
      const entry = map.get(line.itemId) || { itemId: line.itemId, name: line.name, qty: 0, revenue: 0 };
      entry.qty += line.qty;
      entry.revenue += line.price * line.qty;
      map.set(line.itemId, entry);
    });
  });
  return [...map.values()].sort((a, b) => b.revenue - a.revenue);
}

/** Per-category units & revenue — needs the flat menu items list to map itemId -> categoryId/category name. */
export function categorySales(orders, menuItems, categories) {
  const itemToCategory = new Map(menuItems.map((i) => [i.id, i.categoryId]));
  const categoryName = new Map(categories.map((c) => [c.id, c.name]));
  const map = new Map();
  completedOnly(orders).forEach((o) => {
    o.items.forEach((line) => {
      const categoryId = itemToCategory.get(line.itemId) || "unknown";
      const name = categoryName.get(categoryId) || "Other";
      const entry = map.get(categoryId) || { categoryId, name, qty: 0, revenue: 0 };
      entry.qty += line.qty;
      entry.revenue += line.price * line.qty;
      map.set(categoryId, entry);
    });
  });
  return [...map.values()].sort((a, b) => b.revenue - a.revenue);
}

export function bestSelling(orders, n = 5) {
  return productSales(orders).slice(0, n);
}

/** Revenue - cost of goods sold (using each item's optional `cost` field) - expenses. */
export function profitReport(orders, menuItems, expenses) {
  const itemCost = new Map(menuItems.map((i) => [i.id, Number(i.cost) || 0]));
  const completed = completedOnly(orders);
  const revenue = completed.reduce((s, o) => s + o.total, 0);
  const cogs = completed.reduce(
    (s, o) => s + o.items.reduce((line, l) => line + (itemCost.get(l.itemId) || 0) * l.qty, 0),
    0
  );
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  return {
    revenue,
    cogs,
    grossProfit: revenue - cogs,
    expenses: totalExpenses,
    netProfit: revenue - cogs - totalExpenses,
  };
}

export function cashierReport(orders) {
  const map = new Map();
  completedOnly(orders).forEach((o) => {
    const entry = map.get(o.cashierName) || { cashierName: o.cashierName, orders: 0, revenue: 0 };
    entry.orders += 1;
    entry.revenue += o.total;
    map.set(o.cashierName, entry);
  });
  return [...map.values()].sort((a, b) => b.revenue - a.revenue);
}

export function paymentReport(orders) {
  const map = new Map();
  completedOnly(orders).forEach((o) => {
    const entry = map.get(o.paymentMethod) || { method: o.paymentMethod, orders: 0, revenue: 0 };
    entry.orders += 1;
    entry.revenue += o.total;
    map.set(o.paymentMethod, entry);
  });
  return [...map.values()].sort((a, b) => b.revenue - a.revenue);
}
