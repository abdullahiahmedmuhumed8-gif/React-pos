import { useState } from "react";
import ModalShellBase from "../menu/ModalShell";

export default function UserFormModal({ initial, roles, onSave, onClose }) {
  const isEdit = Boolean(initial);
  const [name, setName] = useState(initial?.name || "");
  const [pin, setPin] = useState(initial?.pin || "");
  const [role, setRole] = useState(initial?.role || Object.keys(roles)[0] || "Cashier");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    try {
      onSave({ name, pin, role });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <ModalShellBase title={isEdit ? "Edit staff member" : "Add staff member"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wide text-cream-faint">Full name</label>
          <input
            autoFocus
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream outline-none focus:border-turmeric/50"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wide text-cream-faint">4-digit PIN</label>
          <input
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
            className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream font-mono outline-none focus:border-turmeric/50"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wide text-cream-faint">Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream outline-none focus:border-turmeric/50"
          >
            {Object.keys(roles).map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        {error && <p className="text-xs text-chili-soft">{error}</p>}
        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-turmeric text-ink font-display font-semibold hover:bg-turmeric-soft transition-colors"
        >
          {isEdit ? "Save changes" : "Add staff member"}
        </button>
      </form>
    </ModalShellBase>
  );
}
