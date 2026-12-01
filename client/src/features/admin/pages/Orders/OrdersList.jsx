import React, { useEffect, useState } from "react";
import OrdersTable from "../../components/OrdersTable";
import { adminApi } from "../../services/adminApi";

export default function OrdersList() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    adminApi.getOrders()
      .then((data) => {
        if (active) setOrders(data?.orders || data || []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Could not load orders.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-white">Customer orders</h2>
      {error ? <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p> : null}
      <OrdersTable orders={orders} onOrdersChange={setOrders} loading={loading} />
    </div>
  );
}