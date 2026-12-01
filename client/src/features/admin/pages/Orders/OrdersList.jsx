import React, { useEffect, useState } from "react";
import DataTable from "../../components/DataTable";
import StatusBadge from "../../components/StatusBadge";
import { adminApi } from "../../services/adminApi";

const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

export default function OrdersList({ onSelectOrder }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getOrders();
      setOrders(data?.orders || data || []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId, status) => {
    setUpdatingId(orderId);
    try {
      await adminApi.updateOrderStatus(orderId, status);
      await loadOrders();
    } finally {
      setUpdatingId("");
    }
  };

  const columns = [
    {
      key: "orderNumber",
      label: "Order",
      render: (row) => row.orderNumber || row._id?.slice(-6) || "-",
    },
    {
      key: "customer",
      label: "Customer",
      render: (row) => row.customerName || row.customer?.name || "Guest",
    },
    {
      key: "total",
      label: "Total",
      render: (row) => `$${Number(row.totalAmount || row.total || 0).toFixed(2)}`,
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <StatusBadge status={row.status || "pending"} />,
    },
    {
      key: "actions",
      label: "Manage",
      render: (row) => {
        const id = row._id || row.id;
        return (
          <div className="flex items-center gap-2">
            <select
              value={row.status || "pending"}
              disabled={updatingId === id}
              onChange={(e) => handleStatusChange(id, e.target.value)}
              className="rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-xs text-zinc-200"
            >
              {ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            {onSelectOrder && (
              <button
                type="button"
                onClick={() => onSelectOrder(row)}
                className="rounded border border-zinc-700 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
              >
                Details
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-base font-semibold text-white">Customer Orders</h2>
      <DataTable
        columns={columns}
        rows={orders}
        emptyText={loading ? "Loading orders..." : "No orders found."}
      />
    </div>
  );
}