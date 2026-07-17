import { createContext, useContext, useEffect, useState } from "react";
import { staff as seedStaff } from "../data/staff";
import { loadJSON, STORAGE_KEYS } from "../services/storage";

const AuthContext = createContext(null);
const SESSION_KEY = STORAGE_KEYS.session;

/** Reads the live user list straight from localStorage so a login attempt
 *  always sees users added/edited in Settings → User Management, without
 *  needing AuthProvider to sit inside UsersProvider in the tree. */
function getLoginableUsers() {
  const stored = loadJSON(STORAGE_KEYS.users, null);
  return stored?.users ?? seedStaff;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(SESSION_KEY);
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem(SESSION_KEY);
      }
    }
    setIsLoading(false);
  }, []);

  const login = (pin) => {
    const match = getLoginableUsers().find((member) => member.pin === pin);
    if (!match) {
      return { success: false, error: "Incorrect PIN. Try again." };
    }
    setUser(match);
    localStorage.setItem(SESSION_KEY, JSON.stringify(match));
    return { success: true, user: match };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
