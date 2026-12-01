import React, { useState } from "react";
import AdminSidebar from "../components/AdminSidebar";
import AdminNavbar from "../components/AdminNavbar";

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
  adminName = "Admin",
  children,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const selectTab = (tab) => {
    onSelectTab(tab);
    setDrawerOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-[#0B1120] text-slate-100">
      {drawerOpen ? (
        <button type="button" aria-label="Close navigation menu" onClick={() => setDrawerOpen(false)} className="fixed inset-0 z-40 bg-black/60 md:hidden" />
      ) : null}
      <div className={`fixed inset-y-0 left-0 z-50 transition-transform duration-200 md:sticky md:top-0 md:z-30 md:translate-x-0 ${drawerOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <AdminSidebar activeTab={activeTab} onSelectTab={selectTab} onLogout={onLogout} onClose={() => setDrawerOpen(false)} />
      </div>
      <div className="flex min-h-screen min-w-0 flex-1 flex-col bg-[#0B1120]">
        <AdminNavbar
          title={TAB_TITLES[activeTab] || "Admin"}
          adminName={adminName}
          onMenuToggle={() => setDrawerOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}