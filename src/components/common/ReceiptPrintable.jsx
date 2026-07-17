import { formatDateTime, formatMoney } from "../../utils/format";

/**
 * Always mounted off-screen (fixed, pushed left) so it never affects
 * normal layout. During print, the #print-area rules in index.css hide
 * everything else on the page and show only this node — that's what
 * powers both "Print Receipt" and, via the browser's Save-as-PDF
 * destination, "Export PDF" for a single order.
 */
export default function ReceiptPrintable({ order, settings }) {
  if (!order) return null;
  const width = settings.paperWidth === "58mm" ? "58mm" : "80mm";

  return (
    <div
      id="print-area"
      style={{ position: "fixed", left: "-9999px", top: 0, width }}
      className="bg-white text-[#17130F] font-mono text-xs p-3"
    >
      <div className="text-center mb-2">
        {settings.showLogoOnReceipt && settings.logo && (
          // eslint-disable-next-line jsx-a11y/alt-text
          <img src={settings.logo} alt="" className="mx-auto mb-1 max-h-12 object-contain" />
        )}
        <p className="font-bold text-sm">{settings.restaurantName}</p>
        {settings.address && <p>{settings.address}</p>}
        {settings.phone && <p>{settings.phone}</p>}
      </div>

      <div className="border-t border-dashed border-black my-2" />

      <p>Order: {order.id}</p>
      <p>{formatDateTime(order.createdAt)}</p>
      <p>Channel: {order.channel}</p>
      <p>Customer: {order.customerName}</p>
      <p>Served by: {order.cashierName}</p>

      <div className="border-t border-dashed border-black my-2" />

      {order.items.map((line) => (
        <div key={line.itemId} className="flex justify-between gap-2">
          <span>
            {line.qty} × {line.name}
          </span>
          <span>{formatMoney(line.price * line.qty, settings.currency)}</span>
        </div>
      ))}

      <div className="border-t border-dashed border-black my-2" />

      <div className="flex justify-between">
        <span>Subtotal</span>
        <span>{formatMoney(order.subtotal, settings.currency)}</span>
      </div>
      {order.discount > 0 && (
        <div className="flex justify-between">
          <span>Discount</span>
          <span>-{formatMoney(order.discount, settings.currency)}</span>
        </div>
      )}
      {order.tax > 0 && (
        <div className="flex justify-between">
          <span>{settings.taxName}</span>
          <span>{formatMoney(order.tax, settings.currency)}</span>
        </div>
      )}
      <div className="flex justify-between font-bold text-sm mt-1">
        <span>TOTAL</span>
        <span>{formatMoney(order.total, settings.currency)}</span>
      </div>

      <div className="border-t border-dashed border-black my-2" />

      <div className="flex justify-between">
        <span>Paid via</span>
        <span className="capitalize">{order.paymentMethod}</span>
      </div>
      <div className="flex justify-between">
        <span>Amount paid</span>
        <span>{formatMoney(order.amountPaid, settings.currency)}</span>
      </div>
      {order.change > 0 && (
        <div className="flex justify-between">
          <span>Change</span>
          <span>{formatMoney(order.change, settings.currency)}</span>
        </div>
      )}

      <div className="border-t border-dashed border-black my-2" />

      <p className="text-center mt-2">{settings.receiptFooter}</p>
    </div>
  );
}
