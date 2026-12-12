import React, { useCallback, useEffect, useState } from "react";
import StatsCard from "../../components/StatsCard";
import OrdersTable from "../../components/OrdersTable";
import { adminApi } from "../../services/adminApi";
import { useLanguage } from "../../../../context/LanguageContext";

const EMPTY_STATS = {
  revenue: 0,
  pendingRevenue: 0,
  ordersCount: 0,
  actionableOrdersCount: 0,
  productsCount: 0,
  lowStockCount: 0,
  recentOrders: [],
};

// يحوّل أي قيمة لرقم آمن (يمنع NaN)
const toNumber = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

// يوحّد شكل البيانات الجاية من الـ API
function normalizeStats(data = {}) {
  return {
    revenue: toNumber(data.totalRevenue ?? data.revenue),
    pendingRevenue: toNumber(data.pendingRevenue),
    ordersCount: toNumber(data.totalOrders ?? data.ordersCount),
    actionableOrdersCount: toNumber(data.actionableOrdersCount),
    productsCount: toNumber(data.totalProducts ?? data.productsCount),
    lowStockCount: toNumber(data.lowStockCount),
    recentOrders: Array.isArray(data.recentOrders) ? data.recentOrders : [],
  };
}

// placeholder ثابت الحجم عشان الكروت متتحركش وقت التحميل
const Skeleton = ({ width = "w-20" }) => (
  <span className={`inline-block h-7 ${width} animate-pulse rounded bg-white/10`} />
);

export default function DashboardPage({ onNavigateInventory }) {
  const { t, formatPrice } = useLanguage();
  const [stats, setStats] = useState(EMPTY_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = useCallback(async () => {
    setError("");
    try {
      const data = await adminApi.getDashboardStats();
      setStats(normalizeStats(data));
    } catch (requestError) {
      setError(requestError?.message || t("Could not load dashboard data."));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // لما الطلبات تتغير: حدّث الجدول محلياً، وأعد جلب الإحصائيات
  const handleOrdersChange = useCallback(
    (update) => {
      setStats((current) => ({
        ...current,
        recentOrders: update(current.recentOrders),
      }));
      loadStats();
    },
    [loadStats]
  );

  return (
    <div className="space-y-6">
      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
        >
          {error}
        </p>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatsCard
          title={t("Paid revenue")}
          value={loading ? <Skeleton /> : formatPrice(toNumber(stats.revenue))}
          subtitle={
            loading ? (
              <Skeleton width="w-32" />
            ) : (
              t("{{amount}} pending payment", {
                amount: formatPrice(toNumber(stats.pendingRevenue)),
              })
            )
          }
        />

        <StatsCard
          title={t("Orders")}
          value={loading ? <Skeleton /> : stats.ordersCount}
          subtitle={
            loading ? (
              <Skeleton width="w-24" />
            ) : (
              t("{{count}} need action", { count: stats.actionableOrdersCount })
            )
          }
        />

        <StatsCard
          title={t("Products")}
          value={loading ? <Skeleton /> : stats.productsCount}
          subtitle={t("Active catalog items")}
        />

        <StatsCard
          title={t("Low stock")}
          // \u200E يخلي الترتيب LTR حتى في الواجهة العربية
          value={
            loading ? (
              <Skeleton />
            ) : (
              `\u200E${stats.lowStockCount} / ${stats.productsCount}`
            )
          }
          tone={stats.lowStockCount > 0 ? "warning" : "default"}
          subtitle={
            <button
              type="button"
              onClick={() => onNavigateInventory?.()}
              className="font-medium text-blue-400 underline decoration-blue-400/40 underline-offset-2 hover:text-blue-300"
            >
              {t("View inventory")}
            </button>
          }
        />
      </div>

      <div>
        <h2 className="mb-3 text-xl font-semibold text-white">{t("Recent orders")}</h2>
        <OrdersTable
          orders={stats.recentOrders}
          onOrdersChange={handleOrdersChange}
          loading={loading}
          emptyText={t("No recent orders.")}
        />
      </div>
    </div>
  );
}