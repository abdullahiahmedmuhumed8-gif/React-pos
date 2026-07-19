import { useState } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import CustomerFormModal from "../components/customers/CustomerFormModal";
import CustomerDetailModal from "../components/customers/CustomerDetailModal";
import ConfirmDialog from "../components/menu/ConfirmDialog";
import { useCustomers } from "../context/CustomersContext";
import { useSettings } from "../context/SettingsContext";
import { formatMoney } from "../utils/format";

export default function Customers() {
  const { customers, addCustomer, updateCustomer, deleteCustomer, adjustBalance } = useCustomers();
  const { settings } = useSettings();

  const [query, setQuery] = useState("");
  const [formModal, setFormModal] = useState(null); // null | "add" | customer
  const [detailCustomer, setDetailCustomer] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const filtered = customers.filter((c) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return c.name.toLowerCase().includes(q) || c.phone.includes(q);
  });

  const handleSave = (data) => {
    if (formModal && formModal !== "add") {
      updateCustomer(formModal.id, data);
    } else {
      addCustomer(data);
    }
    setFormModal(null);
  };

  return (
    <div className="flex flex-col md:flex-row bg-ink min-h-screen">
      <Sidebar />

      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar title="Customers" subtitle="Contacts, history & balances" />

        <main className="flex-1 min-w-0 px-4 sm:px-6 md:px-8 py-4 sm:py-6 overflow-y-auto">
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="flex items-center gap-2 bg-surface border border-surface-line rounded-lg px-3 py-2.5 flex-1">
              <Search size={16} className="text-cream-faint shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search customers..."
                className="bg-transparent outline-none text-sm text-cream placeholder:text-cream-faint w-full"
              />
            </div>
            <button
              onClick={() => setFormModal("add")}
              className="shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-lg bg-turmeric text-ink font-display font-semibold text-sm hover:bg-turmeric-soft transition-colors"
            >
              <Plus size={16} />
              Add customer
            </button>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-surface-line p-12 text-center">
              <p className="text-sm text-cream-faint">No customers yet.</p>
            </div>
          ) : (
            <div className="rounded-xl border border-surface-line bg-surface overflow-x-auto">
              <table className="w-full min-w-[480px] text-sm">
                <thead>
                  <tr className="border-b border-surface-line text-left text-xs uppercase tracking-wide text-cream-faint">
                    <th className="px-3 sm:px-5 py-3 font-medium">Name</th>
                    <th className="px-3 sm:px-5 py-3 font-medium hidden sm:table-cell">Phone</th>
                    <th className="px-3 sm:px-5 py-3 font-medium">Balance</th>
                    <th className="px-3 sm:px-5 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => (
                    <tr
                      key={c.id}
                      className="border-b border-surface-line last:border-b-0 hover:bg-surface-raised transition-colors"
                    >
                      <td className="px-3 sm:px-5 py-3">
                        <button onClick={() => setDetailCustomer(c)} className="text-cream hover:text-turmeric-soft transition-colors text-left">
                          {c.name}
                        </button>
                      </td>
                      <td className="px-3 sm:px-5 py-3 text-cream-faint hidden sm:table-cell">{c.phone || "—"}</td>
                      <td className="px-3 sm:px-5 py-3 font-mono text-cream-faint">
                        {formatMoney(c.balance || 0, settings.currency)}
                      </td>
                      <td className="px-3 sm:px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setFormModal(c)}
                            title="Edit"
                            className="w-9 h-9 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-cream-faint hover:text-turmeric-soft hover:bg-surface transition-colors"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => setPendingDelete(c)}
                            title="Delete"
                            className="w-9 h-9 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-cream-faint hover:text-chili-soft hover:bg-surface transition-colors"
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
          )}
        </main>
      </div>

      {formModal && (
        <CustomerFormModal
          initial={formModal === "add" ? null : formModal}
          onSave={handleSave}
          onClose={() => setFormModal(null)}
        />
      )}

      {detailCustomer && (
        <CustomerDetailModal
          customer={customers.find((c) => c.id === detailCustomer.id) || detailCustomer}
          onClose={() => setDetailCustomer(null)}
          onAdjustBalance={adjustBalance}
        />
      )}

      {pendingDelete && (
        <ConfirmDialog
          title="Delete customer"
          message={`Delete "${pendingDelete.name}"? Their past orders will remain, but this profile can't be recovered.`}
          onConfirm={() => {
            deleteCustomer(pendingDelete.id);
            setPendingDelete(null);
          }}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  );
}
