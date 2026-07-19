import { useEffect, useState } from "react";
import { Smartphone, Banknote, ShoppingBag, ArrowLeft, Check, Printer, X } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import MenuItemCard from "../components/common/MenuItemCard";
import CartLine from "../components/common/CartLine";
import CategoryStamp from "../components/common/CategoryStamp";
import ReceiptPrintable from "../components/common/ReceiptPrintable";
import { useMenu } from "../context/MenuContext";
import { useCart } from "../context/CartContext";
import { useOrders } from "../context/OrdersContext";
import { useInventory } from "../context/InventoryContext";
import { useCustomers } from "../context/CustomersContext";
import { useAuth } from "../context/AuthContext";
import { useSettings } from "../context/SettingsContext";
import { formatMoney } from "../utils/format";
import { printElement } from "../utils/exportFile";

// This restaurant doesn't use tables — every order is Takeaway or Delivery.
const CHANNELS = ["Takeaway", "Delivery"];

export default function Pos() {
  const { menuCategories } = useMenu();
  const { settings } = useSettings();
  const { user } = useAuth();
  const { addOrder } = useOrders();
  const { deductForSale } = useInventory();
  const { customers } = useCustomers();

  const [activeCategory, setActiveCategory] = useState(menuCategories[0]?.id ?? "");
  const [channel, setChannel] = useState(CHANNELS[0]);
  const [customerId, setCustomerId] = useState("walk-in");
  const [stage, setStage] = useState("ordering"); // ordering | payment | success
  const [method, setMethod] = useState("mpesa"); // mpesa | cash
  const [phone, setPhone] = useState("");
  const [cashGiven, setCashGiven] = useState("");
  const [lastOrder, setLastOrder] = useState(null);
  const [cartOpen, setCartOpen] = useState(false); // mobile-only cart drawer

  const { lines, addItem, decrementItem, removeItem, clearCart, subtotal } = useCart();

  // Keep the active tab valid if categories change (e.g. edited in Menu).
  useEffect(() => {
    if (menuCategories.length === 0) return;
    if (!menuCategories.some((c) => c.id === activeCategory)) {
      setActiveCategory(menuCategories[0].id);
    }
  }, [menuCategories, activeCategory]);

  const category = menuCategories.find((c) => c.id === activeCategory);
  const onlyAvailable = (items) => items.filter((item) => item.available !== false);
  const taxRate = (settings.taxRate || 0) / 100;
  const tax = settings.taxInclusive ? 0 : Math.round(subtotal * taxRate);
  const total = subtotal + tax;
  const change = Math.max(0, Number(cashGiven || 0) - total);

  const handleCharge = () => {
    if (lines.length === 0) return;
    setStage("payment");
  };

  const handleConfirmPayment = () => {
    const customer = customers.find((c) => c.id === customerId);
    const order = addOrder({
      channel,
      customerId,
      customerName: customer?.name ?? "Walk-in customer",
      items: lines.map((line) => ({
        itemId: line.item.id,
        name: line.item.name,
        price: line.item.price,
        qty: line.qty,
      })),
      subtotal,
      tax,
      total,
      paymentMethod: method,
      amountPaid: method === "mpesa" ? total : Number(cashGiven || 0),
      change: method === "cash" ? change : 0,
      cashierId: user?.id,
      cashierName: user?.name ?? "Unknown",
    });

    deductForSale(lines);
    setLastOrder(order);
    setStage("success");
  };

  const startNewOrder = () => {
    clearCart();
    setPhone("");
    setCashGiven("");
    setCustomerId("walk-in");
    setStage("ordering");
    setCartOpen(false);
  };

  const handlePrintReceipt = () => {
    printElement("print-area");
  };

  return (
    <div className="flex flex-col md:flex-row bg-ink min-h-screen">
      <Sidebar />

      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar title="Point of Sale" subtitle="Take a new order" />

        <div className="flex-1 flex min-h-0">
          {/* Main ordering area */}
          <main className="flex-1 min-w-0 px-4 sm:px-6 md:px-8 py-4 sm:py-6 pb-24 lg:pb-6 overflow-y-auto">
            {/* Channel + customer selector */}
            <div className="flex flex-wrap items-center gap-2 mb-6">
              {CHANNELS.map((c) => (
                <button
                  key={c}
                  onClick={() => setChannel(c)}
                  className={`shrink-0 text-sm px-4 py-2 rounded-lg border transition-colors ${
                    channel === c
                      ? "bg-turmeric/15 border-turmeric text-turmeric-soft font-medium"
                      : "border-surface-line text-cream-faint hover:text-cream"
                  }`}
                >
                  {c}
                </button>
              ))}
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="text-sm bg-surface border border-surface-line rounded-lg px-3 py-2 text-cream-faint outline-none focus:border-turmeric/50"
              >
                <option value="walk-in">Walk-in customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Category tabs */}
            <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
              {menuCategories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveCategory(c.id)}
                  className={`shrink-0 flex items-center gap-2 text-sm px-3.5 py-2 rounded-lg border transition-colors ${
                    activeCategory === c.id
                      ? "bg-surface-raised border-turmeric/50 text-cream font-medium"
                      : "border-surface-line text-cream-faint hover:text-cream"
                  }`}
                >
                  <CategoryStamp label={c.name} color={c.color} size="sm" />
                  {c.name}
                </button>
              ))}
            </div>

            {/* Item grid — drinks render as labeled sub-groups, others as a flat grid */}
            {!category ? (
              <div className="rounded-xl border border-dashed border-surface-line p-12 text-center">
                <p className="text-sm text-cream-faint">
                  No menu items yet. Add some from the Menu screen.
                </p>
              </div>
            ) : category.groups ? (
              <div className="space-y-8">
                {category.groups.map((group) => (
                  <section key={group.id}>
                    <h3 className="text-xs uppercase tracking-wider text-cream-faint mb-3">
                      {group.label}
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                      {onlyAvailable(group.items).map((item) => (
                        <MenuItemCard key={item.id} item={item} onAdd={addItem} />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {onlyAvailable(category.items).map((item) => (
                  <MenuItemCard key={item.id} item={item} onAdd={addItem} />
                ))}
              </div>
            )}
          </main>

          {/* Mobile-only floating trigger to open the cart/checkout drawer */}
          {!cartOpen && lines.length > 0 && (
            <button
              onClick={() => setCartOpen(true)}
              className="lg:hidden fixed bottom-4 left-4 right-4 z-30 flex items-center justify-between gap-3 rounded-xl bg-turmeric text-ink px-5 py-3.5 shadow-lg font-display font-semibold"
            >
              <span className="flex items-center gap-2 text-sm">
                <ShoppingBag size={16} />
                View order ({lines.length})
              </span>
              <span className="font-mono">{formatMoney(total, settings.currency)}</span>
            </button>
          )}

          {/* Cart / checkout panel — fixed full-screen drawer on mobile, static side panel on desktop */}
          <aside
            className={`${cartOpen ? "flex" : "hidden"} lg:flex flex-col fixed lg:static inset-0 z-40 lg:z-auto h-full lg:h-auto w-full lg:w-96 shrink-0 border-l border-surface-line bg-ink-soft relative`}
          >
            <button
              onClick={() => setCartOpen(false)}
              className="lg:hidden absolute top-4 right-4 z-10 w-9 h-9 rounded-lg border border-surface-line bg-surface flex items-center justify-center text-cream-faint hover:text-cream transition-colors"
            >
              <X size={16} />
            </button>

            {stage === "ordering" && (
              <>
                <div className="px-6 pr-16 lg:pr-6 py-5 border-b border-surface-line flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShoppingBag size={18} className="text-turmeric-soft" />
                    <h2 className="font-display font-semibold text-cream">Current order</h2>
                  </div>
                  <span className="text-xs text-cream-faint">{channel}</span>
                </div>

                <div className="flex-1 overflow-y-auto px-6">
                  {lines.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-16">
                      <p className="text-sm text-cream-faint">
                        Tap a menu item to add it to this order.
                      </p>
                    </div>
                  ) : (
                    lines.map((line) => (
                      <CartLine
                        key={line.item.id}
                        line={line}
                        onIncrement={addItem}
                        onDecrement={decrementItem}
                        onRemove={removeItem}
                      />
                    ))
                  )}
                </div>

                <div className="px-6 py-5 border-t border-surface-line space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-cream-faint">Subtotal</span>
                    <span className="font-mono text-cream">{formatMoney(subtotal, settings.currency)}</span>
                  </div>
                  {tax > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-cream-faint">{settings.taxName}</span>
                      <span className="font-mono text-cream">{formatMoney(tax, settings.currency)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between font-display font-semibold text-lg">
                    <span className="text-cream">Total</span>
                    <span className="text-turmeric-soft font-mono">
                      {formatMoney(total, settings.currency)}
                    </span>
                  </div>
                  <button
                    onClick={handleCharge}
                    disabled={lines.length === 0}
                    className="w-full py-3.5 rounded-xl bg-turmeric text-ink font-display font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-turmeric-soft transition-colors"
                  >
                    Charge {formatMoney(total, settings.currency)}
                  </button>
                </div>
              </>
            )}

            {stage === "payment" && (
              <>
                <div className="px-6 pr-16 lg:pr-6 py-5 border-b border-surface-line flex items-center gap-3">
                  <button
                    onClick={() => setStage("ordering")}
                    className="text-cream-faint hover:text-cream transition-colors"
                  >
                    <ArrowLeft size={18} />
                  </button>
                  <h2 className="font-display font-semibold text-cream">Take payment</h2>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
                  <div className="text-center">
                    <p className="text-xs uppercase tracking-wide text-cream-faint">Amount due</p>
                    <p className="font-display text-3xl font-semibold text-cream mt-1">
                      {formatMoney(total, settings.currency)}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setMethod("mpesa")}
                      className={`flex flex-col items-center gap-2 py-4 rounded-xl border transition-colors ${
                        method === "mpesa"
                          ? "border-cardamom bg-cardamom/10 text-cardamom-soft"
                          : "border-surface-line text-cream-faint hover:text-cream"
                      }`}
                    >
                      <Smartphone size={20} />
                      <span className="text-sm font-medium">M-Pesa</span>
                    </button>
                    <button
                      onClick={() => setMethod("cash")}
                      className={`flex flex-col items-center gap-2 py-4 rounded-xl border transition-colors ${
                        method === "cash"
                          ? "border-turmeric bg-turmeric/10 text-turmeric-soft"
                          : "border-surface-line text-cream-faint hover:text-cream"
                      }`}
                    >
                      <Banknote size={20} />
                      <span className="text-sm font-medium">Cash</span>
                    </button>
                  </div>

                  {method === "mpesa" ? (
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-wide text-cream-faint">
                        Customer phone number
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="07XX XXX XXX"
                        className="w-full bg-surface border border-surface-line rounded-lg px-4 py-3 text-sm text-cream placeholder:text-cream-faint outline-none focus:border-cardamom/50"
                      />
                      <p className="text-xs text-cream-faint">
                        An STK push prompt will be sent to this number to complete payment.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-wide text-cream-faint">
                        Cash given
                      </label>
                      <input
                        type="number"
                        value={cashGiven}
                        onChange={(e) => setCashGiven(e.target.value)}
                        placeholder="0"
                        className="w-full bg-surface border border-surface-line rounded-lg px-4 py-3 text-sm text-cream placeholder:text-cream-faint outline-none focus:border-turmeric/50 font-mono"
                      />
                      {cashGiven && (
                        <div className="flex items-center justify-between text-sm pt-1">
                          <span className="text-cream-faint">Change due</span>
                          <span className="font-mono text-cream">{formatMoney(change, settings.currency)}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="px-6 py-5 border-t border-surface-line">
                  <button
                    onClick={handleConfirmPayment}
                    disabled={method === "mpesa" ? phone.length < 9 : Number(cashGiven || 0) < total}
                    className="w-full py-3.5 rounded-xl bg-cardamom text-ink font-display font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-cardamom-soft transition-colors"
                  >
                    {method === "mpesa" ? "Send STK push" : "Confirm cash payment"}
                  </button>
                </div>
              </>
            )}

            {stage === "success" && lastOrder && (
              <div className="flex-1 flex flex-col items-center justify-center px-8 text-center gap-5 animate-fade-up">
                <div className="w-16 h-16 rounded-full bg-cardamom/15 border-2 border-cardamom flex items-center justify-center">
                  <Check size={28} className="text-cardamom-soft" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-semibold text-cream">Payment received</h2>
                  <p className="text-sm text-cream-faint mt-1">
                    {lastOrder.id} · {lastOrder.channel} · {new Date(lastOrder.createdAt).toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
                <div className="ticket-edge w-full rounded-lg border border-dashed border-surface-line bg-surface px-5 py-4 flex items-center justify-between">
                  <span className="text-sm text-cream-faint">
                    Paid via {lastOrder.paymentMethod === "mpesa" ? "M-Pesa" : "Cash"}
                  </span>
                  <span className="font-mono text-cream">{formatMoney(lastOrder.total, settings.currency)}</span>
                </div>
                <button
                  onClick={handlePrintReceipt}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-surface-line text-sm text-cream-faint hover:text-cream hover:bg-surface transition-colors"
                >
                  <Printer size={15} />
                  Print receipt
                </button>
                <button
                  onClick={startNewOrder}
                  className="w-full py-3.5 rounded-xl bg-turmeric text-ink font-display font-semibold hover:bg-turmeric-soft transition-colors"
                >
                  Start new order
                </button>
              </div>
            )}
          </aside>
        </div>
      </div>

      <ReceiptPrintable order={lastOrder} settings={settings} />
    </div>
  );
}
