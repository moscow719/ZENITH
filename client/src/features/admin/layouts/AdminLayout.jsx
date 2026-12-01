import React from "react";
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
  return (
    <div className="flex min-h-screen bg-[#0B1120] text-slate-100">
      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        onLogout={onLogout}
      />
      <div className="flex-1 flex flex-col min-w-0 bg-[#0B1120]">
        <AdminNavbar
          title={TAB_TITLES[activeTab] || "Admin"}
          adminName={adminName}
        />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}