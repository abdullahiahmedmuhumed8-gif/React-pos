import { createContext, useContext, useEffect, useState } from "react";
import { loadJSON, saveJSON, STORAGE_KEYS } from "../services/storage";

const SettingsContext = createContext(null);

export const DEFAULT_SETTINGS = {
  restaurantName: "HilibPOS",
  tagline: "Restaurant point of sale",
  phone: "",
  address: "Eastleigh, Nairobi",
  logo: null, // base64 data URL, set via Logo Upload
  currency: "KES",
  taxName: "VAT",
  taxRate: 0,
  taxInclusive: false,
  receiptFooter: "Asante — thank you for dining with us!",
  showLogoOnReceipt: true,
  printerName: "",
  paperWidth: "80mm", // 58mm | 80mm
  theme: "dark", // dark | light
  language: "en", // en | so
  notifications: {
    lowStockAlerts: true,
    newOrderSound: true,
  },
};

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...loadJSON(STORAGE_KEYS.settings, {}),
  }));

  useEffect(() => {
    saveJSON(STORAGE_KEYS.settings, settings);
    document.documentElement.setAttribute("data-theme", settings.theme);
  }, [settings]);

  const updateSettings = (patch) => setSettings((prev) => ({ ...prev, ...patch }));

  const updateNotifications = (patch) =>
    setSettings((prev) => ({ ...prev, notifications: { ...prev.notifications, ...patch } }));

  const resetSettings = () => setSettings(DEFAULT_SETTINGS);

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, updateNotifications, resetSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within a SettingsProvider");
  return ctx;
}
