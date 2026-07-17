import { createContext, useContext, useEffect, useState } from "react";
import { staff as seedStaff } from "../data/staff";
import { loadJSON, saveJSON, STORAGE_KEYS } from "../services/storage";
import { generateId } from "../utils/id";

const UsersContext = createContext(null);

export const PERMISSION_KEYS = [
  "canAccessPOS",
  "canManageMenu",
  "canManageOrders",
  "canManageInventory",
  "canManageCustomers",
  "canViewReports",
  "canManageSettings",
  "canManageUsers",
];

export const DEFAULT_ROLES = {
  Admin: {
    canAccessPOS: true,
    canManageMenu: true,
    canManageOrders: true,
    canManageInventory: true,
    canManageCustomers: true,
    canViewReports: true,
    canManageSettings: true,
    canManageUsers: true,
  },
  Cashier: {
    canAccessPOS: true,
    canManageMenu: false,
    canManageOrders: true,
    canManageInventory: false,
    canManageCustomers: true,
    canViewReports: false,
    canManageSettings: false,
    canManageUsers: false,
  },
  Waiter: {
    canAccessPOS: true,
    canManageMenu: false,
    canManageOrders: true,
    canManageInventory: false,
    canManageCustomers: false,
    canViewReports: false,
    canManageSettings: false,
    canManageUsers: false,
  },
  Kitchen: {
    canAccessPOS: false,
    canManageMenu: false,
    canManageOrders: true,
    canManageInventory: false,
    canManageCustomers: false,
    canViewReports: false,
    canManageSettings: false,
    canManageUsers: false,
  },
};

export function UsersProvider({ children }) {
  const [users, setUsers] = useState(() => {
    const stored = loadJSON(STORAGE_KEYS.users, null);
    return stored?.users ?? seedStaff;
  });
  const [roles, setRoles] = useState(() => {
    const stored = loadJSON(STORAGE_KEYS.users, null);
    return stored?.roles ?? DEFAULT_ROLES;
  });

  useEffect(() => {
    saveJSON(STORAGE_KEYS.users, { users, roles });
  }, [users, roles]);

  const addUser = ({ name, pin, role }) => {
    const trimmedName = (name || "").trim();
    if (!trimmedName) throw new Error("Name is required.");
    if (!/^\d{4}$/.test(pin || "")) throw new Error("PIN must be exactly 4 digits.");
    if (users.some((u) => u.pin === pin)) throw new Error("That PIN is already in use.");
    const user = { id: generateId(trimmedName), name: trimmedName, pin, role: role || "Cashier" };
    setUsers((prev) => [...prev, user]);
    return user.id;
  };

  const updateUser = (id, data) => {
    if (data.pin && !/^\d{4}$/.test(data.pin)) throw new Error("PIN must be exactly 4 digits.");
    if (data.pin && users.some((u) => u.pin === data.pin && u.id !== id)) {
      throw new Error("That PIN is already in use.");
    }
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...data } : u)));
  };

  const deleteUser = (id) => setUsers((prev) => prev.filter((u) => u.id !== id));

  const updateRolePermissions = (role, permissions) =>
    setRoles((prev) => ({ ...prev, [role]: { ...prev[role], ...permissions } }));

  const hasPermission = (role, permission) => Boolean(roles[role]?.[permission]);

  return (
    <UsersContext.Provider
      value={{ users, roles, addUser, updateUser, deleteUser, updateRolePermissions, hasPermission }}
    >
      {children}
    </UsersContext.Provider>
  );
}

export function useUsers() {
  const ctx = useContext(UsersContext);
  if (!ctx) throw new Error("useUsers must be used within a UsersProvider");
  return ctx;
}
