import React from "react";

export default function AdminNavbar({ title = "Dashboard", adminName = "Admin" }) {
  const initial = (adminName || "A").trim().charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-800/80 bg-[#0B1120]/90 px-6 py-3.5 backdrop-blur">
      <div className="min-w-0">
        <h1 className="truncate text-lg font-bold tracking-tight text-white">
          {title}
        </h1>
        <p className="hidden text-xs text-slate-400 sm:block">
          Here&apos;s what&apos;s happening with your store today.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-xl border border-slate-800 bg-[#111827] px-3 py-1.5 text-xs text-slate-400 md:flex">
          <span>Store Status:</span>
          <span className="font-medium text-emerald-400">Live</span>
        </div>

        <div className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-[#111827] px-3 py-1.5 text-sm text-slate-200">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600/20 text-xs font-bold text-blue-400">
            {initial}
          </span>
          <span className="max-w-[160px] truncate font-medium">{adminName}</span>
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
        </div>
      </div>
    </header>
  );
}