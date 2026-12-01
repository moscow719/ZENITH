import React from "react";
import { useLanguage } from "../../../context/LanguageContext";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "grid" },
  { id: "products", label: "Products", icon: "box" },
  { id: "categories", label: "Categories", icon: "layers" },
  { id: "inventory", label: "Inventory", icon: "archive" },
  { id: "orders", label: "Orders", icon: "receipt" },
  { id: "customers", label: "Customers", icon: "users" },
  { id: "shipping", label: "Shipping", icon: "truck" },
  { id: "coupons", label: "Coupons", icon: "tag" },
  { id: "settings", label: "Settings", icon: "settings" },
];

const ICON_PATHS = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /></>,
  box: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 8 9 5 9-5M3 8v9l9 5 9-5V8M12 13v9" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
  archive: <><rect x="3" y="4" width="18" height="5" rx="1" /><path d="M5 9v11h14V9M10 13h4" /></>,
  receipt: <><path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Z" /><path d="M8 8h8M8 12h8M8 16h4" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  truck: <><path d="M3 6h11v12H3zM14 10h4l3 3v5h-7z" /><circle cx="7.5" cy="19" r="1.5" /><circle cx="17.5" cy="19" r="1.5" /></>,
  tag: <><path d="M20 13 13 20 3 10V4h6l11 9Z" /><circle cx="7.5" cy="7.5" r="1" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.9l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1-.1 1.8Z" /></>,
};

function NavIcon({ name }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px] shrink-0">
      {ICON_PATHS[name]}
    </svg>
  );
}

export default function AdminSidebar({ activeTab, onSelectTab, onLogout, onClose }) {
  const { t } = useLanguage();
  return (
    <aside className="flex h-full w-72 shrink-0 flex-col justify-between border-r border-slate-800/80 bg-[#070B14] p-4 md:min-h-screen md:w-64">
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
              {t('Admin Workspace')}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label={t('Close navigation')} className="ml-auto rounded-lg p-2 text-slate-400 hover:bg-slate-800 md:hidden">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                  active
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-600/25"
                    : "text-slate-400 hover:bg-[#111827] hover:text-slate-100"
                }`}
              >
                <NavIcon name={item.icon} />
                <span>{t(item.label)}</span>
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
          {t('Logout')}
        </button>
      </div>
    </aside>
  );
}