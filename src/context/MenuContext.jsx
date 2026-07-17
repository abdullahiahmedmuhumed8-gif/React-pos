import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { menuCategories as seedCategories } from "../data/menu";
import { loadMenu, saveMenu, resetMenu as clearSavedMenu } from "../services/menuStorage";
import { generateId, slugify } from "../utils/id";

const MenuContext = createContext(null);

/**
 * Flattens the original data/menu category files (some of which nest
 * items inside sub-groups, e.g. Drinks) into two flat lists — categories
 * and items — which is a much easier shape to run CRUD operations on.
 */
function buildSeed() {
  const categories = [];
  const items = [];

  seedCategories.forEach((cat) => {
    categories.push({
      id: cat.id,
      name: cat.name,
      label: cat.label,
      color: cat.color || "turmeric",
    });

    if (cat.groups) {
      cat.groups.forEach((group) => {
        group.items.forEach((item) => {
          items.push({
            ...item,
            categoryId: cat.id,
            group: group.label,
            available: true,
          });
        });
      });
    } else {
      cat.items.forEach((item) => {
        items.push({
          ...item,
          categoryId: cat.id,
          group: null,
          available: true,
        });
      });
    }
  });

  return { categories, items };
}

export function MenuProvider({ children }) {
  // Lazy initializers run once on mount, so the menu is ready
  // synchronously on first render — no empty-state race for consumers
  // like the POS screen that read menuCategories[0] immediately.
  const [categories, setCategories] = useState(() => {
    const stored = loadMenu();
    return stored ? stored.categories : buildSeed().categories;
  });
  const [items, setItems] = useState(() => {
    const stored = loadMenu();
    return stored ? stored.items : buildSeed().items;
  });

  useEffect(() => {
    saveMenu({ categories, items });
  }, [categories, items]);

  // ---- Category CRUD ----

  const addCategory = ({ name, label, color }) => {
    const trimmedName = (name || "").trim();
    if (!trimmedName) throw new Error("Category name is required.");

    let id = slugify(trimmedName) || generateId(trimmedName);
    if (categories.some((c) => c.id === id)) {
      id = generateId(trimmedName);
    }

    const category = {
      id,
      name: trimmedName,
      label: (label || "").trim() || trimmedName,
      color: color || "turmeric",
    };

    setCategories((prev) => [...prev, category]);
    return id;
  };

  const updateCategory = (id, { name, label, color }) => {
    setCategories((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              name: (name ?? c.name).trim() || c.name,
              label: (label ?? c.label).trim() || c.label,
              color: color ?? c.color,
            }
          : c
      )
    );
  };

  const deleteCategory = (id) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setItems((prev) => prev.filter((i) => i.categoryId !== id));
  };

  // ---- Item CRUD ----

  const addItem = ({ name, description, price, image, categoryId, group, available, stock, cost, lowStockThreshold }) => {
    const trimmedName = (name || "").trim();
    if (!trimmedName) throw new Error("Item name is required.");
    if (!categoryId) throw new Error("Item category is required.");

    const item = {
      id: generateId(trimmedName),
      name: trimmedName,
      description: (description || "").trim(),
      price: Number(price) || 0,
      image: (image || "").trim() || "🍽️",
      categoryId,
      group: group?.trim() || null,
      available: available ?? true,
      cost: Number(cost) || 0,
      ...(stock !== undefined && stock !== "" ? { stock: Number(stock) } : {}),
      ...(lowStockThreshold !== undefined && lowStockThreshold !== "" ? { lowStockThreshold: Number(lowStockThreshold) } : {}),
    };

    setItems((prev) => [...prev, item]);
    return item.id;
  };

  const updateItem = (id, data) => {
    setItems((prev) =>
      prev.map((i) => {
        if (i.id !== id) return i;
        const next = { ...i, ...data };
        if (data.name !== undefined) next.name = data.name.trim() || i.name;
        if (data.price !== undefined) next.price = Number(data.price) || 0;
        if (data.group !== undefined) next.group = data.group?.trim() || null;
        if (data.stock !== undefined) {
          next.stock = data.stock === "" ? undefined : Number(data.stock);
        }
        if (data.cost !== undefined) next.cost = Number(data.cost) || 0;
        if (data.lowStockThreshold !== undefined) {
          next.lowStockThreshold = data.lowStockThreshold === "" ? undefined : Number(data.lowStockThreshold);
        }
        return next;
      })
    );
  };

  const deleteItem = (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const toggleAvailability = (id) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, available: !i.available } : i))
    );
  };

  const resetMenu = () => {
    clearSavedMenu();
    const seed = buildSeed();
    setCategories(seed.categories);
    setItems(seed.items);
  };

  // Re-derive the nested { ...category, items, groups? } shape the POS
  // screen already expects, so it can consume live menu data unchanged.
  const menuCategories = useMemo(() => {
    return categories.map((cat) => {
      const catItems = items.filter((i) => i.categoryId === cat.id);
      const hasGroups = catItems.some((i) => i.group);

      if (hasGroups) {
        const labels = [...new Set(catItems.map((i) => i.group || "Other"))];
        const groups = labels.map((label) => ({
          id: slugify(label),
          label,
          items: catItems.filter((i) => (i.group || "Other") === label),
        }));
        return { ...cat, groups, items: catItems };
      }

      return { ...cat, items: catItems };
    });
  }, [categories, items]);

  const value = {
    categories,
    items,
    menuCategories,
    addCategory,
    updateCategory,
    deleteCategory,
    addItem,
    updateItem,
    deleteItem,
    toggleAvailability,
    resetMenu,
  };

  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}

export function useMenu() {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error("useMenu must be used within a MenuProvider");
  return ctx;
}
