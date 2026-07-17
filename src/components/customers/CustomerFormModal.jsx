import { useState } from "react";
import ModalShellBase from "../menu/ModalShell";

export default function CustomerFormModal({ initial, onSave, onClose }) {
  const isEdit = Boolean(initial);
  const [name, setName] = useState(initial?.name || "");
  const [phone, setPhone] = useState(initial?.phone || "");
  const [email, setEmail] = useState(initial?.email || "");
  const [address, setAddress] = useState(initial?.address || "");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return setError("Customer name is required.");
    onSave({ name, phone, email, address });
  };

  return (
    <ModalShellBase
      title={isEdit ? "Edit customer" : "Add customer"}
      subtitle={isEdit ? initial.name : "Create a new customer profile"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wide text-cream-faint">Full name</label>
          <input
            autoFocus
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Hodan Warsame"
            className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream placeholder:text-cream-faint outline-none focus:border-turmeric/50"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wide text-cream-faint">Phone</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="07XX XXX XXX"
            className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream placeholder:text-cream-faint outline-none focus:border-turmeric/50"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wide text-cream-faint">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="optional"
            className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream placeholder:text-cream-faint outline-none focus:border-turmeric/50"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wide text-cream-faint">Address</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="optional — useful for delivery"
            className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream placeholder:text-cream-faint outline-none focus:border-turmeric/50"
          />
        </div>
        {error && <p className="text-xs text-chili-soft">{error}</p>}
        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-turmeric text-ink font-display font-semibold hover:bg-turmeric-soft transition-colors"
        >
          {isEdit ? "Save changes" : "Add customer"}
        </button>
      </form>
    </ModalShellBase>
  );
}
