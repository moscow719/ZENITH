import React, { lazy, Suspense, useEffect, useState } from "react";
import { ADMIN_SESSION_INVALID_EVENT, adminApi } from "./services/adminApi";
import AdminLayout from "./layouts/AdminLayout";
import AdminLogin from "./pages/Login";
import { useDocumentMeta } from "../../hooks/useDocumentMeta";
import { ADMIN_META, formatPageTitle } from "../../seo/siteMeta";

const DashboardPage = lazy(() => import("./pages/Dashboard"));
const ProductsList = lazy(() => import("./pages/Products/ProductsList"));
const AddProduct = lazy(() => import("./pages/Products/AddProduct"));
const EditProduct = lazy(() => import("./pages/Products/EditProduct"));
const CategoriesPage = lazy(() => import("./pages/Categories"));
const InventoryPage = lazy(() => import("./pages/Inventory"));
const OrdersList = lazy(() => import("./pages/Orders/OrdersList"));
const CustomersPage = lazy(() => import("./pages/Customers"));
const ShippingPage = lazy(() => import("./pages/Shipping"));
const CouponsPage = lazy(() => import("./pages/Coupons"));
const SettingsPage = lazy(() => import("./pages/Settings"));

const AdminPageFallback = () => (
  <div className="flex min-h-64 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/50 text-xs uppercase tracking-[0.18em] text-zinc-400">
    Loading dashboard view
  </div>
);

const ADMIN_ROLES = ["admin"];
const ADMIN_PAGE_TITLES = {
  dashboard: "Dashboard",
  products: "Products",
  categories: "Categories",
  inventory: "Inventory",
  orders: "Orders",
  customers: "Customers",
  shipping: "Shipping",
  coupons: "Coupons",
  settings: "Settings",
};
const PRODUCT_VIEW_TITLES = { add: "Add Product", edit: "Edit Product" };

function getAdminPageTitle(authState, activeTab, productView) {
  if (authState === "checking") return "Verifying session";
  if (authState !== "authenticated") return "Sign in";
  if (activeTab === "products" && PRODUCT_VIEW_TITLES[productView]) {
    return PRODUCT_VIEW_TITLES[productView];
  }
  return ADMIN_PAGE_TITLES[activeTab] || ADMIN_PAGE_TITLES.dashboard;
}

export default function AdminApp() {
  const [authState, setAuthState] = useState("checking");
  const [adminUser, setAdminUser] = useState(null);
  const [loginNotice, setLoginNotice] = useState("");
  const [logoutError, setLogoutError] = useState("");
  const [activeTab, setActiveTab] = useState("dashboard");

  // Sub-views for Products
  const [productView, setProductView] = useState("list"); // "list" | "add" | "edit"
  const [editingProduct, setEditingProduct] = useState(null);

  useEffect(() => {
    try {
      window.localStorage.removeItem("aw_admin_token");
    } catch (error) {
      console.warn("Could not remove the legacy admin token from local storage.", error);
    }

    const handleInvalidSession = () => {
      setAdminUser(null);
      setAuthState("anonymous");
      setLogoutError("");
      setLoginNotice("Your admin session ended or no longer has access. Please sign in again.");
    };
    window.addEventListener(ADMIN_SESSION_INVALID_EVENT, handleInvalidSession);

    let active = true;
    adminApi.getMe()
      .then(async ({ user }) => {
        if (!active) return;
        if (!ADMIN_ROLES.includes(user?.role)) {
          try {
            await adminApi.logout();
            if (active) setLoginNotice("This account does not have admin access.");
          } catch (error) {
            if (active) {
              setLoginNotice(
                `This account does not have admin access. Could not end the session: ${error.message}`
              );
            }
          }
          return;
        }
        setAdminUser(user);
        setAuthState("authenticated");
      })
      .catch(() => {
        if (active) setAuthState("anonymous");
      });

    return () => {
      active = false;
      window.removeEventListener(ADMIN_SESSION_INVALID_EVENT, handleInvalidSession);
    };
  }, []);

  useEffect(() => {
    setProductView("list");
    setEditingProduct(null);
  }, [activeTab]);

  useDocumentMeta({
    title: formatPageTitle(getAdminPageTitle(authState, activeTab, productView), ADMIN_META.siteName),
    description: ADMIN_META.description,
    siteName: ADMIN_META.siteName,
    locale: "en_US",
    robots: ADMIN_META.robots,
  });

  const handleLoginSuccess = (user) => {
    if (!ADMIN_ROLES.includes(user?.role)) {
      setLoginNotice("This account does not have admin access.");
      setAuthState("anonymous");
      return;
    }
    setAdminUser(user || null);
    setLoginNotice("");
    setAuthState("authenticated");
    setActiveTab("dashboard");
  };

  const handleLogout = async () => {
    setLogoutError("");
    try {
      await adminApi.logout();
      setLoginNotice("");
    } catch (error) {
      setLogoutError(error.message || "Could not end the admin session. Please try again.");
      return;
    }
    setAuthState("anonymous");
    setAdminUser(null);
  };

  if (authState === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-sm text-zinc-300">
        Verifying admin session...
      </div>
    );
  }

  if (authState !== "authenticated") {
    return <AdminLogin onLoginSuccess={handleLoginSuccess} notice={loginNotice} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardPage onNavigateInventory={() => setActiveTab("inventory")} />;

      case "products":
        if (productView === "add") {
          return (
            <AddProduct
              onSaved={() => setProductView("list")}
              onCancel={() => setProductView("list")}
            />
          );
        }
        if (productView === "edit" && editingProduct) {
          return (
            <EditProduct
              product={editingProduct}
              onSaved={() => {
                setEditingProduct(null);
                setProductView("list");
              }}
              onCancel={() => {
                setEditingProduct(null);
                setProductView("list");
              }}
            />
          );
        }
        return (
          <ProductsList
            onAddClick={() => setProductView("add")}
            onEditProduct={(prod) => {
              setEditingProduct(prod);
              setProductView("edit");
            }}
          />
        );

      case "categories":
        return <CategoriesPage />;

      case "inventory":
        return <InventoryPage />;

      case "orders":
        return <OrdersList />;

      case "customers":
        return <CustomersPage />;

      case "shipping":
        return <ShippingPage />;

      case "coupons":
        return <CouponsPage />;

      case "settings":
        return <SettingsPage />;

      default:
        return <DashboardPage />;
    }
  };

  return (
    <AdminLayout
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onLogout={handleLogout}
      logoutError={logoutError}
      adminName={adminUser?.name || adminUser?.email || "Admin"}
    >
      <Suspense fallback={<AdminPageFallback />}>{renderContent()}</Suspense>
    </AdminLayout>
  );
}
