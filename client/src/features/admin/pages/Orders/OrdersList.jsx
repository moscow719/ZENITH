import React, { useCallback, useEffect, useState } from "react";
import OrdersTable from "../../components/OrdersTable";
import PaginationControls from "../../components/PaginationControls";
import { adminApi } from "../../services/adminApi";

export default function OrdersList() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ search: "", status: "" });
  const [requestedFilters, setRequestedFilters] = useState(filters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setRequestedFilters(filters), 250);
    return () => window.clearTimeout(timer);
  }, [filters]);

  const handleFilterChange = useCallback((nextFilters) => {
    setPage(1);
    setFilters(nextFilters);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    adminApi.getOrders({
      page,
      limit: 20,
      search: requestedFilters.search,
      status: requestedFilters.status,
    })
      .then((data) => {
        if (!active) return;
        setOrders(data?.orders || []);
        setPagination({
          page: data?.page || page,
          totalPages: data?.totalPages || 1,
          total: data?.total || 0,
        });
      })
      .catch((requestError) => {
        if (active) {
          setOrders([]);
          setError(requestError.message || "Could not load orders.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [page, requestedFilters]);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-white">Customer orders</h2>
      {error ? <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p> : null}
      <OrdersTable
        orders={orders}
        onOrdersChange={setOrders}
        onFilterChange={handleFilterChange}
        loading={loading}
      />
      <PaginationControls
        {...pagination}
        onPageChange={setPage}
        disabled={loading}
      />
    </div>
  );
}