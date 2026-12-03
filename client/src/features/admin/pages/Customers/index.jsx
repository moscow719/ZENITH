import React, { useEffect, useState } from "react";
import DataTable from "../../components/DataTable";
import PaginationControls from "../../components/PaginationControls";
import { adminApi } from "../../services/adminApi";

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await adminApi.getCustomers({ page, limit: 25 });
        if (!active) return;
        setCustomers(data?.customers || []);
        setPagination({
          page: data?.page || page,
          totalPages: data?.totalPages || 1,
          total: data?.total || 0,
        });
      } catch (requestError) {
        if (active) {
          setCustomers([]);
          setError(requestError.message || "Could not load customers.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [page]);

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
      {error ? <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p> : null}
      <DataTable
        columns={columns}
        rows={customers}
        keyField="id"
        emptyText={loading ? "Loading customers..." : "No customer activity yet."}
      />
      <PaginationControls
        {...pagination}
        onPageChange={setPage}
        disabled={loading}
      />
    </div>
  );
}