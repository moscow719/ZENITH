import React, { useEffect, useState } from "react";
import DataTable from "../../components/DataTable";
import StatusBadge from "../../components/StatusBadge";
import { adminApi } from "../../services/adminApi";

export default function InventoryPage() {
  const [products, setProducts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [productsRes, logsRes] = await Promise.allSettled([
          adminApi.getProducts(),
          adminApi.getInventoryLogs(),
        ]);
        if (!active) return;

        setProducts(
          productsRes.status === "fulfilled"
            ? productsRes.value?.products || productsRes.value || []
            : []
        );
        setLogs(
          logsRes.status === "fulfilled"
            ? logsRes.value?.logs || logsRes.value || []
            : []
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const stockColumns = [
    { key: "sku", label: "SKU", render: (row) => row.sku || row.code || "-" },
    { key: "name", label: "Item", render: (row) => row.name || row.title || "-" },
    {
      key: "stock",
      label: "Current Stock",
      render: (row) => Number(row.stock ?? row.countInStock ?? 0),
    },
    {
      key: "state",
      label: "Status",
      render: (row) => {
        const qty = Number(row.stock ?? row.countInStock ?? 0);
        return <StatusBadge status={qty > 0 ? "active" : "inactive"} />;
      },
    },
  ];

  const logColumns = [
    {
      key: "product",
      label: "Product",
      render: (row) => row.productName || row.product?.name || row.productId || "-",
    },
    {
      key: "change",
      label: "Change",
      render: (row) => row.change ?? row.quantity ?? row.delta ?? "-",
    },
    {
      key: "reason",
      label: "Reason / Ref",
      render: (row) => row.reason || row.type || row.orderNumber || "-",
    },
    {
      key: "createdAt",
      label: "Date",
      render: (row) =>
        row.createdAt ? new Date(row.createdAt).toLocaleString() : "-",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-base font-semibold text-white mb-3">Stock Levels</h2>
        <DataTable
          columns={stockColumns}
          rows={products}
          emptyText={loading ? "Loading stock..." : "No stock records."}
        />
      </div>

      <div>
        <h2 className="text-base font-semibold text-white mb-3">Inventory Movement Logs</h2>
        <DataTable
          columns={logColumns}
          rows={logs}
          emptyText={loading ? "Loading logs..." : "No inventory logs available."}
        />
      </div>
    </div>
  );
}