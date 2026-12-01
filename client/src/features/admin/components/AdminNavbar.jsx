import React from "react";

export default function AdminNavbar({ title = "Dashboard", adminName = "Admin", onMenuToggle }) {
  const initial = (adminName || "A").trim().charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-800/80 bg-[#0B1120]/90 px-4 py-3.5 backdrop-blur sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button type="button" onClick={onMenuToggle} aria-label="Open navigation menu" className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800 md:hidden">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
        <h1 className="truncate text-lg font-bold tracking-tight text-white">
          {title}
        </h1>
        <p className="hidden text-xs text-slate-400 sm:block">
          Here&apos;s what&apos;s happening with your store today.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span>Store live</span>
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