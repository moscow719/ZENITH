import React, { useEffect, useState } from "react";
import StatsCard from "../../components/StatsCard";
import DataTable from "../../components/DataTable";
import StatusBadge from "../../components/StatusBadge";
import { adminApi } from "../../services/adminApi";

export default function DashboardPage() {
  const [stats, setStats] = useState({
    revenue: 0,
    ordersCount: 0,
    productsCount: 0,
    lowStockCount: 0,
    recentOrders: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await adminApi.getDashboardStats();
        if (!active) return;
        setStats({
          revenue: Number(data.totalRevenue ?? data.revenue ?? 0),
          ordersCount: Number(data.totalOrders ?? data.ordersCount ?? 0),
          productsCount: Number(data.totalProducts ?? data.productsCount ?? 0),
          lowStockCount: Number(data.lowStockCount ?? 0),
          recentOrders: data.recentOrders || [],
        });
      } catch {
        if (active) setStats({ revenue: 0, ordersCount: 0, productsCount: 0, lowStockCount: 0, recentOrders: [] });
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const columns = [
    {
      key: "orderNumber",
      label: "Order ID",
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
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatsCard
          title="Total Revenue"
          value={loading ? "..." : `$${stats.revenue.toFixed(2)}`}
          subtitle="Across recorded orders"
        />
        <StatsCard
          title="Orders"
          value={loading ? "..." : stats.ordersCount}
          subtitle="Total order count"
        />
        <StatsCard
          title="Products"
          value={loading ? "..." : stats.productsCount}
          subtitle="Active catalog items"
        />
        <StatsCard
          title="Low Stock Items"
          value={loading ? "..." : stats.lowStockCount}
          subtitle="Stock 5 or less"
        />
      </div>

      <div>
        <h2 className="text-base font-semibold text-white mb-3">Recent Orders</h2>
        <DataTable
          columns={columns}
          rows={stats.recentOrders}
          emptyText={loading ? "Loading orders..." : "No recent orders."}
        />
      </div>
    </div>
  );
}
