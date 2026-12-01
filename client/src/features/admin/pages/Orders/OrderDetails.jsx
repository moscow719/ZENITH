import React from "react";
import StatusBadge from "../../components/StatusBadge";

export default function OrderDetails({ order, onBack }) {
  if (!order) return null;

  const items = order.items || order.orderItems || [];

  return (
    <div className="max-w-3xl rounded-xl border border-zinc-800 bg-zinc-900/70 p-6 space-y-5">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
        <div>
          <p className="text-xs text-zinc-400">Order Reference</p>
          <h2 className="text-lg font-bold text-white">
            {order.orderNumber || order._id || "-"}
          </h2>
        </div>
        <StatusBadge status={order.status || "pending"} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-zinc-400">Customer</p>
          <p className="text-white font-medium">
            {order.customerName || order.customer?.name || "Guest"}
          </p>
          <p className="text-zinc-400 text-xs mt-0.5">
            {order.customerPhone || order.phone || ""}
          </p>
        </div>
        <div>
          <p className="text-zinc-400">Payment & Shipping</p>
          <p className="text-white font-medium">
            Method: {order.paymentMethod || "whatsapp"}
          </p>
          <p className="text-zinc-400 text-xs mt-0.5">
            Zone: {order.shippingZone || order.shipping?.zone || "-"}
          </p>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-white mb-2">Items</h3>
        <div className="divide-y divide-zinc-800 rounded-lg border border-zinc-800 bg-zinc-950/60">
          {items.length === 0 ? (
            <p className="p-3 text-xs text-zinc-500">No item details available.</p>
          ) : (
            items.map((item, idx) => (
              <div
                key={item._id || idx}
                className="flex items-center justify-between p-3 text-sm"
              >
                <div>
                  <p className="text-white">{item.name || item.title || "Item"}</p>
                  <p className="text-xs text-zinc-400">
                    Size: {item.size || "-"} • Color: {item.color || "-"} • Qty:{" "}
                    {item.quantity || 1}
                  </p>
                </div>
                <span className="text-zinc-200">
                  ${Number((item.price || 0) * (item.quantity || 1)).toFixed(2)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-zinc-800 pt-4 text-sm">
        <span className="text-zinc-400">Total Amount</span>
        <span className="text-lg font-bold text-white">
          ${Number(order.totalAmount || order.total || 0).toFixed(2)}
        </span>
      </div>

      {onBack && (
        <div className="pt-2">
          <button
            type="button"
            onClick={onBack}
            className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-200 hover:bg-zinc-800"
          >
            Back to Orders
          </button>
        </div>
      )}
    </div>
  );
}