import { useRef, useState } from "react";
import { Plus, Pencil, Trash2, Upload, Sun, Moon, Download, UploadCloud, AlertTriangle } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import ConfirmDialog from "../components/menu/ConfirmDialog";
import UserFormModal from "../components/settings/UserFormModal";
import { useSettings } from "../context/SettingsContext";
import { useUsers, PERMISSION_KEYS } from "../context/UsersContext";
import { useOrders } from "../context/OrdersContext";
import { useCustomers } from "../context/CustomersContext";
import { useMenu } from "../context/MenuContext";
import { exportJSON } from "../utils/exportFile";
import { STORAGE_KEYS } from "../services/storage";

const TABS = [
  { id: "general", label: "General & currency" },
  { id: "receipt", label: "Receipt, tax & printer" },
  { id: "users", label: "Users & roles" },
  { id: "backup", label: "Backup & system" },
  { id: "preferences", label: "Theme, language & alerts" },
];

const CURRENCIES = ["KES", "USD", "TZS", "UGX"];
const PERMISSION_LABELS = {
  canAccessPOS: "POS access",
  canManageMenu: "Manage menu",
  canManageOrders: "Manage orders",
  canManageInventory: "Manage inventory",
  canManageCustomers: "Manage customers",
  canViewReports: "View reports",
  canManageSettings: "Manage settings",
  canManageUsers: "Manage users",
};

export default function Settings() {
  const { settings, updateSettings, updateNotifications, resetSettings } = useSettings();
  const { users, roles, addUser, updateUser, deleteUser, updateRolePermissions } = useUsers();
  const { orders } = useOrders();
  const { customers } = useCustomers();
  const { items } = useMenu();

  const [tab, setTab] = useState("general");
  const [userModal, setUserModal] = useState(null); // null | "add" | user
  const [pendingDeleteUser, setPendingDeleteUser] = useState(null);
  const [clearConfirm, setClearConfirm] = useState(false);
  const logoInputRef = useRef(null);
  const importInputRef = useRef(null);

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => updateSettings({ logo: reader.result });
    reader.readAsDataURL(file);
  };

  const handleSaveUser = (data) => {
    if (userModal && userModal !== "add") {
      updateUser(userModal.id, data);
    } else {
      addUser(data);
    }
    setUserModal(null);
  };

  const storageEstimateKb = () => {
    let bytes = 0;
    Object.values(STORAGE_KEYS).forEach((key) => {
      const raw = localStorage.getItem(key);
      if (raw) bytes += raw.length;
    });
    return Math.round(bytes / 1024);
  };

  const handleBackup = () => {
    const backup = {};
    Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
      const raw = localStorage.getItem(key);
      if (raw) backup[name] = JSON.parse(raw);
    });
    exportJSON(`hilibpos-backup-${new Date().toISOString().slice(0, 10)}`, backup);
  };

  const handleRestore = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
          if (data[name] !== undefined) {
            localStorage.setItem(key, JSON.stringify(data[name]));
          }
        });
        window.location.reload();
      } catch {
        alert("That file doesn't look like a valid HilibPOS backup.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleClearAll = () => {
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
    setClearConfirm(false);
    window.location.reload();
  };

  return (
    <div className="flex flex-col md:flex-row bg-ink min-h-screen">
      <Sidebar />

      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar title="Settings" subtitle="Configure your restaurant, staff & system" />

        <main className="flex-1 min-w-0 px-4 sm:px-6 md:px-8 py-4 sm:py-6 overflow-y-auto max-w-3xl">
          <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`shrink-0 text-sm px-3.5 py-2 rounded-lg border transition-colors ${
                  tab === t.id
                    ? "bg-surface-raised border-turmeric/50 text-cream font-medium"
                    : "border-surface-line text-cream-faint hover:text-cream"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === "general" && (
            <div className="space-y-6">
              <Field label="Restaurant name">
                <input
                  type="text"
                  value={settings.restaurantName}
                  onChange={(e) => updateSettings({ restaurantName: e.target.value })}
                  className="input"
                />
              </Field>
              <Field label="Tagline">
                <input
                  type="text"
                  value={settings.tagline}
                  onChange={(e) => updateSettings({ tagline: e.target.value })}
                  className="input"
                />
              </Field>
              <Field label="Phone">
                <input
                  type="tel"
                  value={settings.phone}
                  onChange={(e) => updateSettings({ phone: e.target.value })}
                  className="input"
                />
              </Field>
              <Field label="Address">
                <input
                  type="text"
                  value={settings.address}
                  onChange={(e) => updateSettings({ address: e.target.value })}
                  className="input"
                />
              </Field>
              <Field label="Logo">
                <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                  <div className="w-16 h-16 rounded-lg border border-surface-line bg-surface flex items-center justify-center overflow-hidden">
                    {settings.logo ? (
                      // eslint-disable-next-line jsx-a11y/alt-text
                      <img src={settings.logo} alt="" className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-cream-faint text-xs">None</span>
                    )}
                  </div>
                  <input ref={logoInputRef} type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                  <button
                    onClick={() => logoInputRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg border border-surface-line text-sm text-cream-faint hover:text-cream hover:border-turmeric/40 transition-colors"
                  >
                    <Upload size={14} />
                    Upload logo
                  </button>
                  {settings.logo && (
                    <button onClick={() => updateSettings({ logo: null })} className="text-xs text-chili-soft">
                      Remove
                    </button>
                  )}
                </div>
              </Field>
              <Field label="Currency">
                <select
                  value={settings.currency}
                  onChange={(e) => updateSettings({ currency: e.target.value })}
                  className="input"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          )}

          {tab === "receipt" && (
            <div className="space-y-6">
              <Field label="Receipt footer message">
                <input
                  type="text"
                  value={settings.receiptFooter}
                  onChange={(e) => updateSettings({ receiptFooter: e.target.value })}
                  className="input"
                />
              </Field>
              <Toggle
                label="Show logo on receipt"
                checked={settings.showLogoOnReceipt}
                onChange={(v) => updateSettings({ showLogoOnReceipt: v })}
              />
              <Field label="Paper width">
                <select
                  value={settings.paperWidth}
                  onChange={(e) => updateSettings({ paperWidth: e.target.value })}
                  className="input"
                >
                  <option value="58mm">58mm</option>
                  <option value="80mm">80mm</option>
                </select>
              </Field>
              <Field label="Printer name">
                <input
                  type="text"
                  value={settings.printerName}
                  onChange={(e) => updateSettings({ printerName: e.target.value })}
                  placeholder="e.g. Epson TM-T20 (Kitchen)"
                  className="input"
                />
              </Field>
              <Field label="Tax name">
                <input
                  type="text"
                  value={settings.taxName}
                  onChange={(e) => updateSettings({ taxName: e.target.value })}
                  className="input"
                />
              </Field>
              <Field label="Tax rate (%)">
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={settings.taxRate}
                  onChange={(e) => updateSettings({ taxRate: Number(e.target.value) })}
                  className="input font-mono"
                />
              </Field>
              <Toggle
                label="Prices are tax-inclusive"
                checked={settings.taxInclusive}
                onChange={(v) => updateSettings({ taxInclusive: v })}
              />
            </div>
          )}

          {tab === "users" && (
            <div className="space-y-8">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-semibold text-cream">Staff accounts</h3>
                  <button
                    onClick={() => setUserModal("add")}
                    className="flex items-center gap-1.5 text-sm px-3.5 py-2 rounded-lg bg-turmeric text-ink font-medium hover:bg-turmeric-soft transition-colors"
                  >
                    <Plus size={14} />
                    Add staff
                  </button>
                </div>
                <div className="rounded-xl border border-surface-line bg-surface overflow-x-auto">
                  <table className="w-full min-w-[480px] text-sm">
                    <thead>
                      <tr className="border-b border-surface-line text-left text-xs uppercase tracking-wide text-cream-faint">
                        <th className="px-3 sm:px-5 py-3 font-medium">Name</th>
                        <th className="px-3 sm:px-5 py-3 font-medium">PIN</th>
                        <th className="px-3 sm:px-5 py-3 font-medium">Role</th>
                        <th className="px-3 sm:px-5 py-3 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id} className="border-b border-surface-line last:border-b-0">
                          <td className="px-3 sm:px-5 py-3 text-cream">{u.name}</td>
                          <td className="px-3 sm:px-5 py-3 font-mono text-cream-faint">{u.pin}</td>
                          <td className="px-3 sm:px-5 py-3 text-cream-faint">{u.role}</td>
                          <td className="px-3 sm:px-5 py-3">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => setUserModal(u)}
                                className="w-9 h-9 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-cream-faint hover:text-turmeric-soft hover:bg-surface-raised transition-colors"
                              >
                                <Pencil size={14} />
                              </button>
                              <button
                                onClick={() => setPendingDeleteUser(u)}
                                className="w-9 h-9 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-cream-faint hover:text-chili-soft hover:bg-surface-raised transition-colors"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h3 className="font-display font-semibold text-cream mb-4">Roles &amp; permissions</h3>
                <div className="rounded-xl border border-surface-line bg-surface overflow-x-auto">
                  <table className="w-full min-w-[480px] text-sm">
                    <thead>
                      <tr className="border-b border-surface-line text-left text-xs uppercase tracking-wide text-cream-faint">
                        <th className="px-3 sm:px-5 py-3 font-medium sticky left-0 bg-surface">Permission</th>
                        {Object.keys(roles).map((r) => (
                          <th key={r} className="px-4 py-3 font-medium text-center">
                            {r}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {PERMISSION_KEYS.map((perm) => (
                        <tr key={perm} className="border-b border-surface-line last:border-b-0">
                          <td className="px-3 sm:px-5 py-3 text-cream-faint sticky left-0 bg-surface whitespace-nowrap">
                            {PERMISSION_LABELS[perm]}
                          </td>
                          {Object.keys(roles).map((r) => (
                            <td key={r} className="px-4 py-3 text-center">
                              <input
                                type="checkbox"
                                checked={Boolean(roles[r]?.[perm])}
                                onChange={(e) => updateRolePermissions(r, { [perm]: e.target.checked })}
                                className="w-4 h-4 accent-turmeric"
                              />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === "backup" && (
            <div className="space-y-8">
              <div>
                <h3 className="font-display font-semibold text-cream mb-4">Backup &amp; restore</h3>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={handleBackup}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-surface-line text-sm text-cream-faint hover:text-cream hover:border-turmeric/40 transition-colors"
                  >
                    <Download size={15} />
                    Download backup
                  </button>
                  <input
                    ref={importInputRef}
                    type="file"
                    accept="application/json"
                    onChange={handleRestore}
                    className="hidden"
                  />
                  <button
                    onClick={() => importInputRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-surface-line text-sm text-cream-faint hover:text-cream hover:border-turmeric/40 transition-colors"
                  >
                    <UploadCloud size={15} />
                    Restore from file
                  </button>
                </div>
                <p className="text-xs text-cream-faint mt-2">
                  Backs up the menu, orders, customers, inventory, users and settings stored in this browser's
                  localStorage. Restoring reloads the app.
                </p>
              </div>

              <div>
                <h3 className="font-display font-semibold text-cream mb-4">System information</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <InfoCard label="App version" value="1.0.0" />
                  <InfoCard label="Storage used" value={`${storageEstimateKb()} KB`} />
                  <InfoCard label="Menu items" value={items.length} />
                  <InfoCard label="Orders recorded" value={orders.length} />
                  <InfoCard label="Customers" value={customers.length} />
                  <InfoCard label="Storage mode" value="Browser localStorage" />
                </div>
              </div>

              <div className="rounded-xl border border-chili/40 bg-chili/5 p-5">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle size={16} className="text-chili-soft" />
                  <h3 className="font-display font-semibold text-chili-soft">Danger zone</h3>
                </div>
                <p className="text-xs text-cream-faint mb-4">
                  Permanently erases every menu item, order, customer, inventory record and setting stored in this
                  browser. Download a backup first if you might need this data again.
                </p>
                <button
                  onClick={() => setClearConfirm(true)}
                  className="text-sm px-4 py-2 rounded-lg bg-chili text-cream font-medium hover:bg-chili-soft transition-colors"
                >
                  Clear all data
                </button>
              </div>
            </div>
          )}

          {tab === "preferences" && (
            <div className="space-y-8">
              <div>
                <h3 className="font-display font-semibold text-cream mb-4">Theme</h3>
                <div className="flex gap-3">
                  <button
                    onClick={() => updateSettings({ theme: "dark" })}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border transition-colors ${
                      settings.theme === "dark"
                        ? "border-turmeric bg-turmeric/10 text-turmeric-soft"
                        : "border-surface-line text-cream-faint hover:text-cream"
                    }`}
                  >
                    <Moon size={15} />
                    Dark
                  </button>
                  <button
                    onClick={() => updateSettings({ theme: "light" })}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border transition-colors ${
                      settings.theme === "light"
                        ? "border-turmeric bg-turmeric/10 text-turmeric-soft"
                        : "border-surface-line text-cream-faint hover:text-cream"
                    }`}
                  >
                    <Sun size={15} />
                    Light
                  </button>
                </div>
              </div>

              <div>
                <h3 className="font-display font-semibold text-cream mb-4">Language</h3>
                <select
                  value={settings.language}
                  onChange={(e) => updateSettings({ language: e.target.value })}
                  className="input max-w-xs"
                >
                  <option value="en">English</option>
                  <option value="so">Af-Soomaali</option>
                </select>
                <p className="text-xs text-cream-faint mt-2">
                  Applies to navigation and common actions across the app.
                </p>
              </div>

              <div>
                <h3 className="font-display font-semibold text-cream mb-4">Notifications</h3>
                <div className="space-y-3">
                  <Toggle
                    label="Low stock alerts"
                    checked={settings.notifications.lowStockAlerts}
                    onChange={(v) => updateNotifications({ lowStockAlerts: v })}
                  />
                  <Toggle
                    label="Sound on new order"
                    checked={settings.notifications.newOrderSound}
                    onChange={(v) => updateNotifications({ newOrderSound: v })}
                  />
                </div>
              </div>

              <button onClick={resetSettings} className="text-xs text-cream-faint hover:text-cream underline">
                Reset all settings to defaults
              </button>
            </div>
          )}
        </main>
      </div>

      {userModal && (
        <UserFormModal
          initial={userModal === "add" ? null : userModal}
          roles={roles}
          onSave={handleSaveUser}
          onClose={() => setUserModal(null)}
        />
      )}

      {pendingDeleteUser && (
        <ConfirmDialog
          title="Remove staff member"
          message={`Remove "${pendingDeleteUser.name}"? They will no longer be able to sign in.`}
          onConfirm={() => {
            deleteUser(pendingDeleteUser.id);
            setPendingDeleteUser(null);
          }}
          onCancel={() => setPendingDeleteUser(null)}
        />
      )}

      {clearConfirm && (
        <ConfirmDialog
          title="Clear all data"
          message="This permanently deletes everything stored in this browser for HilibPOS. This can't be undone."
          confirmLabel="Clear everything"
          onConfirm={handleClearAll}
          onCancel={() => setClearConfirm(false)}
        />
      )}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs uppercase tracking-wide text-cream-faint">{label}</label>
      {children}
    </div>
  );
}

function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex items-center justify-between gap-4 cursor-pointer select-none max-w-sm">
      <span className="text-sm text-cream-faint">{label}</span>
      <span
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
          checked ? "bg-turmeric" : "bg-surface-line"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-ink transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </span>
    </label>
  );
}

function InfoCard({ label, value }) {
  return (
    <div className="rounded-lg border border-surface-line bg-surface p-4">
      <p className="text-xs text-cream-faint">{label}</p>
      <p className="text-sm font-medium text-cream mt-1">{value}</p>
    </div>
  );
}
