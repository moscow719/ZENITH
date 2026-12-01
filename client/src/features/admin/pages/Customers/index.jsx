import React, { useEffect, useMemo, useState } from "react";
import DataTable from "../../components/DataTable";
import { adminApi } from "../../services/adminApi";

export default function CustomersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await adminApi.getOrders();
        if (!active) return;
        setOrders(data?.orders || data || []);
      } catch {
        if (active) setOrders([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const customers = useMemo(() => {
    const map = new Map();
    for (const order of orders) {
      const name = order.customerName || order.customer?.name || "Guest Customer";
      const phone = order.customerPhone || order.phone || order.customer?.phone || "-";
      const key = `${name}__${phone}`;
      const amount = Number(order.totalAmount || order.total || 0);

      if (!map.has(key)) {
        map.set(key, {
          id: key,
          name,
          phone,
          ordersCount: 1,
          totalSpent: amount,
          lastOrderAt: order.createdAt || null,
        });
      } else {
        const prev = map.get(key);
        prev.ordersCount += 1;
        prev.totalSpent += amount;
        if (
          order.createdAt &&
          (!prev.lastOrderAt || new Date(order.createdAt) > new Date(prev.lastOrderAt))
        ) {
          prev.lastOrderAt = order.createdAt;
        }
      }
    }
    return Array.from(map.values());
  }, [orders]);

  const columns = [
    { key: "name", label: "Customer", render: (row) => row.name },
    { key: "phone", label: "Phone", render: (row) => row.phone },
    { key: "ordersCount", label: "Orders", render: (row) => row.ordersCount },
    {
      key: "totalSpent",
      label: "Total Spent",
      render: (row) => `$${Number(row.totalSpent || 0).toFixed(2)}`,
    },
    {
      key: "lastOrderAt",
      label: "Last Order",
      render: (row) =>
        row.lastOrderAt ? new Date(row.lastOrderAt).toLocaleDateString() : "-",
    },
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-base font-semibold text-white">Customers Directory</h2>
      <DataTable
        columns={columns}
        rows={customers}
        keyField="id"
        emptyText={loading ? "Loading customers..." : "No customer activity yet."}
      />
    </div>
  );
}