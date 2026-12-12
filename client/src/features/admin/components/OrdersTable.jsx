import React, { useMemo, useState } from "react";
import StatusBadge from "./StatusBadge";
import OrderDetails from "../pages/Orders/OrderDetails";
import { adminApi } from "../services/adminApi";
import { useLanguage } from "../../../context/LanguageContext";

const STATUS_FILTER_KEYS = ["", "pending", "shipped", "delivered", "cancelled"];
const ORDER_STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
const KNOWN_CITIES = ["cairo", "giza", "alexandria", "dakahlia", "sharqia"];

const STATUS_SELECT_STYLES = {
  pending: "border-amber-500/40 bg-amber-500/15 text-amber-200 focus:border-amber-400",
  confirmed: "border-sky-500/40 bg-sky-500/15 text-sky-200 focus:border-sky-400",
  processing: "border-indigo-500/40 bg-indigo-500/15 text-indigo-200 focus:border-indigo-400",
  shipped: "border-blue-500/40 bg-blue-500/15 text-blue-200 focus:border-blue-400",
  delivered: "border-emerald-500/40 bg-emerald-500/15 text-emerald-200 focus:border-emerald-400",
  cancelled: "border-rose-500/40 bg-rose-500/15 text-rose-200 focus:border-rose-400",
};

function normalizeText(value) {
  return String(value || "")
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function orderStatus(order) {
  return String(order.status || order.orderStatus || "pending").toLowerCase();
}

function orderDate(order) {
  const date = new Date(order.createdAt || order.updatedAt || 0);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatOrderDate(date, language = "en", fallbackText = "Date unavailable") {
  if (!date) return fallbackText;
  const locale = language === "ar" ? "ar-EG" : "en-GB";
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(date);
}

function totalFor(order) {
  const value = Number(order.totalAmount ?? order.total ?? 0);
  return Number.isFinite(value) ? value : 0;
}

function resolveCustomerInfo(order, guestLabel = "Guest") {
  const rawName = String(
    order.customerName ||
      order.customer?.fullName ||
      order.customer?.name ||
      order.shippingAddress?.fullName ||
      order.shippingAddress?.name ||
      ""
  ).trim();

  const email = String(
    order.customerEmail ||
      order.email ||
      order.customer?.email ||
      order.shippingAddress?.email ||
      ""
  ).trim();

  const phone = String(
    order.customerPhone ||
      order.phone ||
      order.customer?.phone ||
      order.shippingAddress?.phone ||
      ""
  ).trim();

  const primary = rawName || email || phone || guestLabel;
  const secondaryContact = rawName ? email || phone : email && phone ? phone : "";

  return {
    primary,
    secondaryContact,
    hasExplicitName: Boolean(rawName),
  };
}

function stopRowClick(event) {
  event.stopPropagation();
}

export default function OrdersTable({
  orders = [],
  onOrdersChange,
  onFilterChange,
  loading = false,
  emptyText,
}) {
  const { t, formatPrice, language } = useLanguage();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sort, setSort] = useState({ key: "date", direction: "desc" });
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  const statusLabel = (status) => {
    if (!status) return t("All statuses");
    const map = {
      pending: t("Pending"),
      confirmed: t("Confirmed"),
      processing: t("Processing"),
      shipped: t("Shipped"),
      delivered: t("Delivered"),
      cancelled: t("Cancelled"),
    };
    return map[status] || status;
  };

  const orderedOrders = useMemo(() => {
    return [...orders].sort((a, b) => {
      const aDate = orderDate(a)?.getTime() || 0;
      const bDate = orderDate(b)?.getTime() || 0;
      return bDate - aDate;
    });
  }, [orders]);

  const shortIds = useMemo(() => {
    const ids = new Map();
    orderedOrders.forEach((order, index) => {
      ids.set(String(order._id || order.id || order.orderNumber), `#${1000 + orderedOrders.length - index - 1}`);
    });
    return ids;
  }, [orderedOrders]);

  const visibleOrders = useMemo(() => {
    const query = normalizeText(search);
    const guestLabel = t("Guest");
    return orderedOrders
      .filter((order) => {
        const { primary, secondaryContact } = resolveCustomerInfo(order, guestLabel);
        const id = order.orderNumber || order._id || order.id || "";
        const matchesSearch = !query || normalizeText(`${id} ${primary} ${secondaryContact}`).includes(query);
        return matchesSearch && (!statusFilter || orderStatus(order) === statusFilter);
      })
      .sort((a, b) => {
        const aValue = sort.key === "total" ? totalFor(a) : orderDate(a)?.getTime() || 0;
        const bValue = sort.key === "total" ? totalFor(b) : orderDate(b)?.getTime() || 0;
        return (aValue - bValue) * (sort.direction === "asc" ? 1 : -1);
      });
  }, [orderedOrders, search, sort, statusFilter, t]);

  const visibleIds = visibleOrders.map((order) => String(order._id || order.id || order.orderNumber));
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));

  const toggleSort = (key) => {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === "desc" ? "asc" : "desc",
    }));
  };

  const toggleOrder = (id) => {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id]
    );
  };

  const changeOrderStatus = async (order, status) => {
    const id = String(order._id || order.id);
    setError("");
    setUpdating(true);
    try {
      await adminApi.updateOrderStatus(id, status);
      onOrdersChange((current) =>
        current.map((item) =>
          String(item._id || item.id) === id ? { ...item, status, orderStatus: status } : item
        )
      );
    } catch (requestError) {
      setError(requestError.message || t("Could not update the order status."));
    } finally {
      setUpdating(false);
    }
  };

  const markSelectedShipped = async () => {
    const targets = orders.filter((order) =>
      selectedIds.includes(String(order._id || order.id || order.orderNumber))
    );
    if (targets.length === 0) return;

    setError("");
    setUpdating(true);
    const successfulIds = [];
    const failures = [];
    for (const order of targets) {
      const id = String(order._id || order.id);
      try {
        await adminApi.updateOrderStatus(id, "shipped");
        successfulIds.push(id);
      } catch (requestError) {
        failures.push(`${order.orderNumber || id}: ${requestError.message || "update failed"}`);
      }
    }

    if (successfulIds.length > 0) {
      onOrdersChange((current) =>
        current.map((order) =>
          successfulIds.includes(String(order._id || order.id))
            ? { ...order, status: "shipped", orderStatus: "shipped" }
            : order
        )
      );
    }
    setSelectedIds((current) => current.filter((id) => !successfulIds.includes(id)));
    setUpdating(false);
    if (failures.length > 0) {
      setError(`${successfulIds.length} updated; ${failures.length} failed. ${failures.join("; ")}`);
    }
  };

  const exportCsv = () => {
    const rows = selectedIds.length > 0
      ? visibleOrders.filter((order) => selectedIds.includes(String(order._id || order.id || order.orderNumber)))
      : visibleOrders;
    const guestLabel = t("Guest");
    const fields = [
      ["Order", (order) => shortIds.get(String(order._id || order.id || order.orderNumber)) || ""],
      ["Raw order ID", (order) => order.orderNumber || order._id || order.id || ""],
      ["Date", (order) => orderDate(order)?.toISOString() || ""],
      ["Customer", (order) => resolveCustomerInfo(order, guestLabel).primary],
      ["Shipping city", (order) => order.shippingAddress?.city || ""],
      ["Total", (order) => totalFor(order).toFixed(2)],
      ["Status", orderStatus],
    ];
    const escapeCsv = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const csv = [
      fields.map(([label]) => escapeCsv(label)).join(","),
      ...rows.map((order) => fields.map(([, value]) => escapeCsv(value(order))).join(",")),
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "orders.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const copyOrderId = async (event, rawId) => {
    stopRowClick(event);
    try {
      await navigator.clipboard.writeText(rawId);
      setError("");
    } catch {
      setError("Could not copy the full order ID. Check clipboard permissions and try again.");
    }
  };

  const resolvedEmptyText = emptyText || t("No orders found.");

  return (
    <>
      <div className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor="order-search">{t("Search order or name")}</label>
            <input
              id="order-search"
              type="search"
              value={search}
              onChange={(event) => {
                const value = event.target.value;
                setSearch(value);
                onFilterChange?.({ search: value, status: statusFilter });
              }}
              placeholder={t("Search order or name")}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none sm:w-64"
            />
            <label className="sr-only" htmlFor="order-status-filter">Filter by status</label>
            <select
              id="order-status-filter"
              value={statusFilter}
              onChange={(event) => {
                const value = event.target.value;
                setStatusFilter(value);
                onFilterChange?.({ search, status: value });
              }}
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-blue-500 focus:outline-none"
            >
              {STATUS_FILTER_KEYS.map((value) => (
                <option key={value} value={value}>{statusLabel(value)}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {selectedIds.length > 0 ? (
              <button
                type="button"
                onClick={markSelectedShipped}
                disabled={updating}
                className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50"
              >
                {updating ? t("Updating…") : t("Mark selected as shipped")}
              </button>
            ) : null}
            <button type="button" onClick={exportCsv} className="rounded-lg border border-zinc-700 px-3 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-800">
              {t("Export CSV")}
            </button>
          </div>
        </div>

        {error ? <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{error}</p> : null}

        <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/60">
          <table className="w-full min-w-[780px] text-start text-sm text-zinc-300">
            <thead className="border-b border-zinc-800 bg-zinc-900 text-xs uppercase text-zinc-300">
              <tr>
                <th scope="col" className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label="Select all visible orders"
                    checked={allVisibleSelected}
                    onChange={() => setSelectedIds((current) =>
                      allVisibleSelected
                        ? current.filter((id) => !visibleIds.includes(id))
                        : [...new Set([...current, ...visibleIds])]
                    )}
                  />
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">{t("Order")}</th>
                <th scope="col" className="px-4 py-3 font-semibold">{t("Customer")}</th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  <button type="button" onClick={() => toggleSort("date")} className="inline-flex items-center gap-1 hover:text-white">
                    {t("Date")} <span aria-hidden="true">{sort.key === "date" ? (sort.direction === "asc" ? "↑" : "↓") : "↕"}</span>
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  <button type="button" onClick={() => toggleSort("total")} className="inline-flex items-center gap-1 hover:text-white">
                    {t("Total")} <span aria-hidden="true">{sort.key === "total" ? (sort.direction === "asc" ? "↑" : "↓") : "↕"}</span>
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">{t("Status")}</th>
                <th scope="col" className="px-4 py-3 font-semibold">{t("Update")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {visibleOrders.length === 0 ? (
                <tr><td colSpan="7" className="px-4 py-8 text-center text-zinc-400">{loading ? t("Loading orders…") : resolvedEmptyText}</td></tr>
              ) : visibleOrders.map((order) => {
                const id = String(order._id || order.id || order.orderNumber);
                const rawId = order.orderNumber || order._id || order.id || "";
                const customer = resolveCustomerInfo(order, t("Guest"));
                const city = order.shippingAddress?.city || "";
                const normalizedName = normalizeText(customer.primary);
                const suspiciousName = Boolean(
                  customer.hasExplicitName &&
                  normalizedName &&
                  (KNOWN_CITIES.includes(normalizedName) || normalizedName === normalizeText(city))
                );
                const date = orderDate(order);
                const currentStatus = orderStatus(order);
                const selectStyle = STATUS_SELECT_STYLES[currentStatus] || "border-zinc-700 bg-zinc-950 text-zinc-200";
                return (
                  <tr
                    key={id}
                    tabIndex={0}
                    role="button"
                    onClick={() => setSelectedOrder(order)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setSelectedOrder(order);
                      }
                    }}
                    className="cursor-pointer hover:bg-zinc-800/50 focus:bg-zinc-800/50 focus:outline-none"
                    aria-label={`Open order ${shortIds.get(id) || ""}`}
                  >
                    <td className="px-4 py-3" onClick={stopRowClick} onKeyDown={stopRowClick}>
                      <input type="checkbox" aria-label={`Select order ${shortIds.get(id) || ""}`} checked={selectedIds.includes(id)} onChange={() => toggleOrder(id)} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white">{shortIds.get(id) || t("Order")}</div>
                      <div className="mt-0.5 flex items-center gap-1 text-xs text-zinc-400">
                        <span className="max-w-32 truncate" title={rawId}>
                          {formatOrderDate(date, language, t("Date unavailable"))} · {rawId}
                        </span>
                        <button type="button" aria-label={`Copy full order ID ${rawId}`} title="Copy full order ID" onClick={(event) => copyOrderId(event, rawId)} onKeyDown={stopRowClick} className="shrink-0 rounded p-1 text-zinc-300 hover:bg-zinc-700 hover:text-white">
                          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></svg>
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div dir="auto" className="font-medium text-zinc-100">{customer.primary}</div>
                      {customer.secondaryContact ? (
                        <div dir="ltr" className="mt-0.5 text-xs text-zinc-300">{customer.secondaryContact}</div>
                      ) : null}
                      {city ? <div className="mt-0.5 text-xs text-zinc-400">{t("Shipping: {{city}}", { city: t(city) })}</div> : null}
                      {suspiciousName ? <div className="mt-0.5 text-xs text-amber-300">{t("Name looks like a city")}</div> : null}
                    </td>
                    <td className="px-4 py-3 text-zinc-300">
                      {date ? formatOrderDate(date, language, "—") : "—"}
                    </td>
                    <td className="px-4 py-3 font-medium text-zinc-100">{formatPrice(totalFor(order))}</td>
                    <td className="px-4 py-3"><StatusBadge status={currentStatus} /></td>
                    <td className="px-4 py-3" onClick={stopRowClick} onKeyDown={stopRowClick}>
                      <select
                        aria-label={`Update status for ${shortIds.get(id) || "order"}`}
                        value={currentStatus}
                        disabled={updating}
                        onChange={(event) => changeOrderStatus(order, event.target.value)}
                        className={`max-w-32 rounded-md border px-2.5 py-1.5 text-xs font-medium capitalize transition-colors disabled:opacity-50 ${selectStyle}`}
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status} value={status} className="bg-zinc-900 text-zinc-100">
                            {statusLabel(status)}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      {selectedOrder ? <OrderDetails order={selectedOrder} onBack={() => setSelectedOrder(null)} /> : null}
    </>
  );
}