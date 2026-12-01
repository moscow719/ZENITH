import React from "react";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "products", label: "Products" },
  { id: "categories", label: "Categories" },
  { id: "inventory", label: "Inventory" },
  { id: "orders", label: "Orders" },
  { id: "customers", label: "Customers" },
  { id: "shipping", label: "Shipping" },
  { id: "coupons", label: "Coupons" },
  { id: "settings", label: "Settings" },
];

export default function AdminSidebar({ activeTab, onSelectTab, onLogout }) {
  return (
    <aside className="w-64 shrink-0 border-r border-slate-800/80 bg-[#070B14] p-4 flex flex-col justify-between min-h-screen">
      <div>
        <div className="mb-6 flex items-center gap-3 px-2 py-1">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white shadow-sm shadow-blue-600/30">
            AW
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold tracking-tight text-white">
              Atelier Wardrobe
            </h2>
            <p className="truncate text-[11px] font-medium text-slate-400">
              Admin Workspace
            </p>
          </div>
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                  active
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-600/25"
                    : "text-slate-400 hover:bg-[#111827] hover:text-slate-100"
                }`}
              >
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 border-t border-slate-800/80 pt-4">
        <button
          type="button"
          onClick={onLogout}
          className="w-full rounded-xl border border-slate-800 bg-[#111827] px-3.5 py-2.5 text-left text-sm font-medium text-rose-400 transition hover:border-rose-500/40 hover:bg-rose-950/30 hover:text-rose-300"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}