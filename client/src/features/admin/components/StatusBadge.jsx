import React from "react";

const STATUS_STYLES = {
  pending: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  confirmed: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  processing: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  shipped: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
  delivered: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  cancelled: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  active: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  inactive: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
};

export default function StatusBadge({ status = "pending" }) {
  const normalized = String(status).toLowerCase();
  const style =
    STATUS_STYLES[normalized] || "bg-zinc-500/15 text-zinc-300 border-zinc-500/30";
  const dotStyles = {
    pending: "bg-amber-300",
    confirmed: "bg-sky-300",
    processing: "bg-cyan-300",
    shipped: "bg-indigo-300",
    delivered: "bg-emerald-300",
    cancelled: "bg-rose-300",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${style}`}
      aria-label={`Order status: ${normalized}`}
    >
      {dotStyles[normalized] ? (
        <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${dotStyles[normalized]}`} />
      ) : null}
      {normalized}
    </span>
  );
}