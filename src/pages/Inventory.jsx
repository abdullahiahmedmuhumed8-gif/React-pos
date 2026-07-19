import { useState } from "react";
import { ArrowUpCircle, ArrowDownCircle, Plus, Pencil, Trash2, AlertTriangle } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import StockAdjustModal from "../components/inventory/StockAdjustModal";
import SupplierFormModal from "../components/inventory/SupplierFormModal";
import ConfirmDialog from "../components/menu/ConfirmDialog";
import { useMenu } from "../context/MenuContext";
import { useInventory, DEFAULT_LOW_STOCK_THRESHOLD } from "../context/InventoryContext";
import { formatDateTime, formatMoney } from "../utils/format";
import { useSettings } from "../context/SettingsContext";

const TABS = [
  { id: "stock", label: "Stock levels" },
  { id: "suppliers", label: "Suppliers" },
  { id: "history", label: "Purchase history" },
];

export default function Inventory() {
  const { items } = useMenu();
  const { settings } = useSettings();
  const {
    stockIn,
    stockOut,
    suppliers,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    lowStockItems,
    purchaseHistory,
  } = useInventory();

  const [tab, setTab] = useState("stock");
  const [adjustModal, setAdjustModal] = useState(null); // { type, item }
  const [supplierModal, setSupplierModal] = useState(null); // null | "add" | supplier
  const [pendingDeleteSupplier, setPendingDeleteSupplier] = useState(null);
  const [error, setError] = useState("");

  const lowStockIds = new Set(lowStockItems.map((i) => i.id));

  const handleAdjust = (data) => {
    try {
      if (adjustModal.type === "in") stockIn(data);
      else stockOut(data);
      setAdjustModal(null);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveSupplier = (data) => {
    if (supplierModal && supplierModal !== "add") {
      updateSupplier(supplierModal.id, data);
    } else {
      addSupplier(data);
    }
    setSupplierModal(null);
  };

  return (
    <div className="flex flex-col md:flex-row bg-ink min-h-screen">
      <Sidebar />

      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar title="Inventory" subtitle="Stock levels, suppliers & purchase history" />

        <main className="flex-1 min-w-0 px-4 sm:px-6 md:px-8 py-4 sm:py-6 overflow-y-auto">
          {error && (
            <div className="flex items-center gap-3 rounded-lg border border-chili/40 bg-chili/10 px-4 py-3 mb-6">
              <AlertTriangle size={16} className="text-chili-soft shrink-0" />
              <p className="text-sm text-chili-soft">{error}</p>
            </div>
          )}

          {lowStockItems.length > 0 && (
            <div className="flex items-center gap-3 rounded-lg border border-chili/40 bg-chili/10 px-4 py-3 mb-6">
              <AlertTriangle size={16} className="text-chili-soft shrink-0" />
              <p className="text-sm text-chili-soft">
                {lowStockItems.length} item(s) low on stock: {lowStockItems.map((i) => i.name).join(", ")}
              </p>
            </div>
          )}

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

          {tab === "stock" && (
            <>
              <p className="text-xs text-cream-faint mb-4">
                Items without a stock count aren't tracked. Set an initial quantity with "Stock in" to start
                tracking any menu item.
              </p>
              <div className="rounded-xl border border-surface-line bg-surface overflow-x-auto">
                <table className="w-full min-w-[480px] text-sm">
                  <thead>
                    <tr className="border-b border-surface-line text-left text-xs uppercase tracking-wide text-cream-faint">
                      <th className="px-3 sm:px-5 py-3 font-medium">Item</th>
                      <th className="px-3 sm:px-5 py-3 font-medium">Stock</th>
                      <th className="px-3 sm:px-5 py-3 font-medium hidden sm:table-cell">Low stock at</th>
                      <th className="px-3 sm:px-5 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr
                        key={item.id}
                        className={`border-b border-surface-line last:border-b-0 transition-colors ${
                          lowStockIds.has(item.id) ? "bg-chili/5" : "hover:bg-surface-raised"
                        }`}
                      >
                        <td className="px-3 sm:px-5 py-3">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{item.image}</span>
                            <span className="text-cream">{item.name}</span>
                          </div>
                        </td>
                        <td className="px-3 sm:px-5 py-3 font-mono">
                          {item.stock === undefined || item.stock === null ? (
                            <span className="text-cream-faint">Not tracked</span>
                          ) : (
                            <span className={lowStockIds.has(item.id) ? "text-chili-soft" : "text-cream"}>
                              {item.stock}
                            </span>
                          )}
                        </td>
                        <td className="px-3 sm:px-5 py-3 text-cream-faint hidden sm:table-cell">
                          {item.lowStockThreshold ?? DEFAULT_LOW_STOCK_THRESHOLD}
                        </td>
                        <td className="px-3 sm:px-5 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => setAdjustModal({ type: "in", item })}
                              title="Stock in"
                              className="w-9 h-9 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-cream-faint hover:text-cardamom-soft hover:bg-surface transition-colors"
                            >
                              <ArrowUpCircle size={16} />
                            </button>
                            <button
                              onClick={() => setAdjustModal({ type: "out", item })}
                              title="Stock out"
                              className="w-9 h-9 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-cream-faint hover:text-chili-soft hover:bg-surface transition-colors"
                            >
                              <ArrowDownCircle size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {tab === "suppliers" && (
            <>
              <div className="flex justify-end mb-4">
                <button
                  onClick={() => setSupplierModal("add")}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-turmeric text-ink font-display font-semibold text-sm hover:bg-turmeric-soft transition-colors"
                >
                  <Plus size={16} />
                  Add supplier
                </button>
              </div>
              {suppliers.length === 0 ? (
                <div className="rounded-xl border border-dashed border-surface-line p-12 text-center">
                  <p className="text-sm text-cream-faint">No suppliers yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {suppliers.map((s) => (
                    <div key={s.id} className="rounded-xl border border-surface-line bg-surface p-4">
                      <div className="flex items-start justify-between">
                        <p className="font-medium text-cream">{s.name}</p>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setSupplierModal(s)}
                            className="w-8 h-8 sm:w-7 sm:h-7 rounded-md flex items-center justify-center text-cream-faint hover:text-turmeric-soft hover:bg-surface-raised transition-colors"
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            onClick={() => setPendingDeleteSupplier(s)}
                            className="w-8 h-8 sm:w-7 sm:h-7 rounded-md flex items-center justify-center text-cream-faint hover:text-chili-soft hover:bg-surface-raised transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      {s.phone && <p className="text-xs text-cream-faint mt-1">{s.phone}</p>}
                      {s.email && <p className="text-xs text-cream-faint">{s.email}</p>}
                      {s.notes && <p className="text-xs text-cream-faint mt-2">{s.notes}</p>}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === "history" && (
            <div className="rounded-xl border border-surface-line bg-surface overflow-x-auto">
              <table className="w-full min-w-[480px] text-sm">
                <thead>
                  <tr className="border-b border-surface-line text-left text-xs uppercase tracking-wide text-cream-faint">
                    <th className="px-3 sm:px-5 py-3 font-medium">Item</th>
                    <th className="px-3 sm:px-5 py-3 font-medium">Qty</th>
                    <th className="px-3 sm:px-5 py-3 font-medium hidden sm:table-cell">Supplier</th>
                    <th className="px-3 sm:px-5 py-3 font-medium hidden md:table-cell">Cost</th>
                    <th className="px-3 sm:px-5 py-3 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {purchaseHistory.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-cream-faint">
                        No purchases recorded yet.
                      </td>
                    </tr>
                  ) : (
                    purchaseHistory.map((m) => (
                      <tr key={m.id} className="border-b border-surface-line last:border-b-0">
                        <td className="px-3 sm:px-5 py-3 text-cream">{m.itemName}</td>
                        <td className="px-3 sm:px-5 py-3 font-mono text-cardamom-soft">+{m.qty}</td>
                        <td className="px-3 sm:px-5 py-3 text-cream-faint hidden sm:table-cell">
                          {suppliers.find((s) => s.id === m.supplierId)?.name || "—"}
                        </td>
                        <td className="px-3 sm:px-5 py-3 font-mono text-cream-faint hidden md:table-cell">
                          {m.unitCost ? formatMoney(m.unitCost * m.qty, settings.currency) : "—"}
                        </td>
                        <td className="px-3 sm:px-5 py-3 text-cream-faint">{formatDateTime(m.date)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      {adjustModal && (
        <StockAdjustModal
          type={adjustModal.type}
          item={adjustModal.item}
          suppliers={suppliers}
          onSave={handleAdjust}
          onClose={() => {
            setAdjustModal(null);
            setError("");
          }}
        />
      )}

      {supplierModal && (
        <SupplierFormModal
          initial={supplierModal === "add" ? null : supplierModal}
          onSave={handleSaveSupplier}
          onClose={() => setSupplierModal(null)}
        />
      )}

      {pendingDeleteSupplier && (
        <ConfirmDialog
          title="Delete supplier"
          message={`Delete "${pendingDeleteSupplier.name}"? Past purchase history stays intact.`}
          onConfirm={() => {
            deleteSupplier(pendingDeleteSupplier.id);
            setPendingDeleteSupplier(null);
          }}
          onCancel={() => setPendingDeleteSupplier(null)}
        />
      )}
    </div>
  );
}
