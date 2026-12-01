import React, { useEffect } from "react";
import StatusBadge from "../../components/StatusBadge";

export default function OrderDetails({ order, onBack }) {
  useEffect(() => {
    if (!order) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onBack?.();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [order, onBack]);

  if (!order) return null;

  const items = order.items || order.orderItems || [];
  const customerName = order.customerName || order.customer?.fullName || order.customer?.name || "Guest";
  const createdAt = order.createdAt ? new Date(order.createdAt) : null;

  return (
    <div
      className="fixed inset-0 z-[70] flex justify-end bg-black/65"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onBack?.();
      }}
    >
      <section role="dialog" aria-modal="true" aria-labelledby="order-details-title" className="flex h-full w-full max-w-xl flex-col border-l border-zinc-800 bg-[#0B1120] shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
          <div className="min-w-0">
            <p className="text-xs text-zinc-400">Order details</p>
            <h2 id="order-details-title" className="truncate text-lg font-bold text-white">
              {order.orderNumber || order._id || "-"}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={order.status || order.orderStatus || "pending"} />
            <button type="button" aria-label="Close order details" onClick={onBack} className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="m6 6 12 12M18 6 6 18" /></svg>
            </button>
          </div>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-zinc-400">Customer</p>
              <p dir="auto" className="font-medium text-white">{customerName}</p>
              <p className="mt-0.5 text-xs text-zinc-400">{order.customerPhone || order.customer?.phone || order.phone || ""}</p>
            </div>
            <div>
              <p className="text-zinc-400">Payment &amp; shipping</p>
              <p className="font-medium text-white">Method: {order.paymentMethod || "whatsapp"}</p>
              <p className="mt-0.5 text-xs text-zinc-400">Zone: {order.shippingZone || order.shippingAddress?.governorate || order.shipping?.zone || "-"}</p>
              <p className="mt-0.5 text-xs text-zinc-400">Shipping: {order.shippingAddress?.city || "-"}</p>
            </div>
          </div>
          {createdAt && !Number.isNaN(createdAt.getTime()) ? (
            <p className="text-xs text-zinc-500">Placed {new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(createdAt)}</p>
          ) : null}

          <div>
            <h3 className="mb-2 text-base font-semibold text-white">Items</h3>
            <div className="divide-y divide-zinc-800 rounded-lg border border-zinc-800 bg-zinc-950/60">
              {items.length === 0 ? (
                <p className="p-3 text-xs text-zinc-500">No item details available.</p>
              ) : (
                items.map((item, idx) => (
                  <div key={item._id || idx} className="flex items-center justify-between gap-3 p-3 text-sm">
                    <div>
                      <p className="text-white">{item.name || item.title || "Item"}</p>
                      <p className="text-xs text-zinc-400">
                        Size: {item.size || "-"} · Color: {item.colorName || item.color || "-"} · Qty: {item.quantity || 1}
                      </p>
                    </div>
                    <span className="shrink-0 text-zinc-200">
                      ${Number((item.price || 0) * (item.quantity || 1)).toFixed(2)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-zinc-800 pt-4 text-sm">
            <span className="text-zinc-400">Total amount</span>
            <span className="text-lg font-bold text-white">${Number(order.totalAmount || order.total || 0).toFixed(2)}</span>
          </div>
        </div>
      </section>
    </div>
  );
}