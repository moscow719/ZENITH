import React, { useState } from "react";
import AdminSidebar from "../components/AdminSidebar";
import AdminNavbar from "../components/AdminNavbar";
import { useLanguage } from "../../../context/LanguageContext";

const TAB_TITLES = {
  dashboard: "Dashboard Overview",
  products: "Products Management",
  categories: "Categories Management",
  inventory: "Inventory & Logs",
  orders: "Orders Management",
  customers: "Customers",
  shipping: "Shipping Zones",
  coupons: "Coupons & Discounts",
  settings: "Store Settings",
};

export default function AdminLayout({
  activeTab,
  onSelectTab,
  onLogout,
  logoutError = "",
  adminName = "Admin",
  children,
}) {
  const { language, t } = useLanguage();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const selectTab = (tab) => {
    onSelectTab(tab);
    setDrawerOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-[#0B1120] text-slate-100">
      {drawerOpen ? (
        <button type="button" aria-label={t('Close navigation menu')} onClick={() => setDrawerOpen(false)} className="fixed inset-0 z-40 bg-black/60 md:hidden" />
      ) : null}
      <div className={`admin-mobile-drawer fixed inset-y-0 z-50 border-slate-800/80 transition-transform duration-200 md:sticky md:top-0 md:z-30 md:translate-x-0 ${language === 'ar' ? 'right-0' : 'left-0'} ${drawerOpen ? "translate-x-0" : language === 'ar' ? "translate-x-full" : "-translate-x-full"}`}>
        <AdminSidebar activeTab={activeTab} onSelectTab={selectTab} onLogout={onLogout} onClose={() => setDrawerOpen(false)} />
      </div>
      <div className="flex min-h-screen min-w-0 flex-1 flex-col bg-[#0B1120]">
        <AdminNavbar
          title={t(TAB_TITLES[activeTab] || "Admin")}
          adminName={adminName}
          onMenuToggle={() => setDrawerOpen(true)}
        />
        <main className="flex-1 space-y-4 p-4 sm:p-6">
          {logoutError ? (
            <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
              {logoutError}
            </p>
          ) : null}
          {children}
        </main>
      </div>
    </div>
  );
}