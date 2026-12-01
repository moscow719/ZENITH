import React from "react";

export default function StatsCard({ title, value, subtitle, icon = null, tone = "default" }) {
  const toneStyles = tone === "warning"
    ? "border-amber-500/40 bg-amber-500/[0.07]"
    : "border-zinc-800 bg-zinc-900/80";

  return (
    <div className={`rounded-xl border p-5 ${toneStyles}`}>
      <div className="flex items-center justify-between">
        <span className={`text-sm font-medium ${tone === "warning" ? "text-amber-200" : "text-zinc-400"}`}>{title}</span>
        {icon && <span className={tone === "warning" ? "text-amber-300" : "text-zinc-400"}>{icon}</span>}
      </div>
      <div className={`mt-2 text-2xl font-bold ${tone === "warning" ? "text-amber-100" : "text-white"}`}>{value}</div>
      {subtitle && <p className="mt-1 text-xs text-zinc-500">{subtitle}</p>}
    </div>
  );
}