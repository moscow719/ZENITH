import React, { useEffect, useState } from "react";
import StatsCard from "../../components/StatsCard";
import OrdersTable from "../../components/OrdersTable";
import { adminApi } from "../../services/adminApi";

export default function DashboardPage({ onNavigateInventory }) {
  const [stats, setStats] = useState({
    revenue: 0,
    pendingRevenue: 0,
    ordersCount: 0,
    actionableOrdersCount: 0,
    productsCount: 0,
    lowStockCount: 0,
    recentOrders: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await adminApi.getDashboardStats();
        if (!active) return;
        const needsOrderMetrics = data.pendingRevenue == null || data.actionableOrdersCount == null;
        let metricOrders = [];
        if (needsOrderMetrics) {
          const orderData = await adminApi.getOrders();
          if (!active) return;
          const fetchedOrders = orderData?.orders ?? orderData;
          metricOrders = Array.isArray(fetchedOrders) ? fetchedOrders : [];
        }
        const nonCancelledOrders = metricOrders.filter(
          (order) => String(order.orderStatus || order.status).toLowerCase() !== "cancelled"
        );
        const pendingRevenue = data.pendingRevenue == null
          ? nonCancelledOrders.reduce(
            (sum, order) => sum + (order.paymentStatus === "pending" ? Number(order.totalAmount ?? order.total ?? 0) : 0),
            0
          )
          : Number(data.pendingRevenue);
        const actionableOrdersCount = data.actionableOrdersCount == null
          ? nonCancelledOrders.filter((order) =>
            ["pending", "confirmed", "processing"].includes(String(order.orderStatus || order.status).toLowerCase())
          ).length
          : Number(data.actionableOrdersCount);
        const revenue = needsOrderMetrics
          ? nonCancelledOrders.reduce(
            (sum, order) => sum + (order.paymentStatus === "paid" ? Number(order.totalAmount ?? order.total ?? 0) : 0),
            0
          )
          : Number(data.totalRevenue ?? data.revenue ?? 0);
        setStats({
          revenue,
          pendingRevenue,
          ordersCount: Number(data.totalOrders ?? data.ordersCount ?? metricOrders.length),
          actionableOrdersCount,
          productsCount: Number(data.totalProducts ?? data.productsCount ?? 0),
          lowStockCount: Number(data.lowStockCount ?? 0),
          recentOrders: data.recentOrders || [],
        });
      } catch (requestError) {
        if (active) setError(requestError.message || "Could not load dashboard data.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      {error ? <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p> : null}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatsCard
          title="Paid revenue"
          value={loading ? "..." : `$${stats.revenue.toFixed(2)}`}
          subtitle={`$${stats.pendingRevenue.toFixed(2)} pending payment`}
        />
        <StatsCard
          title="Orders"
          value={loading ? "..." : stats.ordersCount}
          subtitle={loading ? "Loading order count" : `${stats.actionableOrdersCount} need action`}
        />
        <StatsCard
          title="Products"
          value={loading ? "..." : stats.productsCount}
          subtitle="Active catalog items"
        />
        <StatsCard
          title="Low stock"
          value={loading ? "..." : `${stats.lowStockCount} of ${stats.productsCount}`}
          tone={stats.lowStockCount > 0 ? "warning" : "default"}
          subtitle={<button type="button" onClick={onNavigateInventory} className="font-medium text-blue-400 underline decoration-blue-400/40 underline-offset-2 hover:text-blue-300">View inventory</button>}
        />
      </div>

      <div>
        <h2 className="mb-3 text-xl font-semibold text-white">Recent orders</h2>
        <OrdersTable
          orders={stats.recentOrders}
          onOrdersChange={(update) => setStats((current) => ({ ...current, recentOrders: update(current.recentOrders) }))}
          loading={loading}
          emptyText="No recent orders."
        />
      </div>
    </div>
  );
}
