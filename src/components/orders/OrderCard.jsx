import { Printer, Eye } from "lucide-react";
import StatusBadge from "../common/StatusBadge";
import { formatMoney, formatTime } from "../../utils/format";
import { useSettings } from "../../context/SettingsContext";

export default function OrderCard({ order, onView, onPrint }) {
  const { settings } = useSettings();

  return (
    <div className="ticket-edge flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-4 gap-y-2 rounded-lg border border-dashed border-surface-line bg-surface px-3 sm:px-5 py-3.5">
      <button onClick={() => onView(order)} className="flex items-center gap-4 min-w-0 text-left flex-1">
        <span className="font-mono text-xs text-cream-faint shrink-0">{order.id}</span>
        <div className="min-w-0">
          <p className="font-medium text-cream truncate">
            {order.customerName} <span className="text-cream-faint font-normal">· {order.channel}</span>
          </p>
          <p className="text-xs text-cream-faint">
            {order.items.length} item(s) · {formatTime(order.createdAt)}
          </p>
        </div>
      </button>
      <div className="flex items-center gap-2 sm:gap-3 shrink-0 ml-auto">
        <span className="font-mono text-sm text-cream">
          {formatMoney(order.total, settings.currency)}
        </span>
        <StatusBadge status={order.status} />
        <button
          onClick={() => onView(order)}
          title="View details"
          className="hidden sm:flex w-8 h-8 rounded-lg items-center justify-center text-cream-faint hover:text-cream hover:bg-surface-raised transition-colors"
        >
          <Eye size={15} />
        </button>
        <button
          onClick={() => onPrint(order)}
          title={order.status === "completed" ? "Reprint receipt" : "Print receipt"}
          className="w-9 h-9 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-cream-faint hover:text-turmeric-soft hover:bg-surface-raised transition-colors"
        >
          <Printer size={15} />
        </button>
      </div>
    </div>
  );
}
