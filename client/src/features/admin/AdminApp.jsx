import React, { lazy, Suspense, useEffect, useState } from "react";
import { ADMIN_SESSION_INVALID_EVENT, adminApi } from "./services/adminApi";
import AdminLayout from "./layouts/AdminLayout";
import AdminLogin from "./pages/Login";

const DashboardPage = lazy(() => import("./pages/Dashboard"));
const ProductsList = lazy(() => import("./pages/Products/ProductsList"));
const AddProduct = lazy(() => import("./pages/Products/AddProduct"));
const EditProduct = lazy(() => import("./pages/Products/EditProduct"));
const CategoriesPage = lazy(() => import("./pages/Categories"));
const InventoryPage = lazy(() => import("./pages/Inventory"));
const OrdersList = lazy(() => import("./pages/Orders/OrdersList"));
const OrderDetails = lazy(() => import("./pages/Orders/OrderDetails"));
const CustomersPage = lazy(() => import("./pages/Customers"));
const ShippingPage = lazy(() => import("./pages/Shipping"));
const CouponsPage = lazy(() => import("./pages/Coupons"));
const SettingsPage = lazy(() => import("./pages/Settings"));

const AdminPageFallback = () => (
  <div className="flex min-h-64 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/50 text-xs uppercase tracking-[0.18em] text-zinc-400">
    Loading dashboard view
  </div>
);

const TOKEN_KEY = "aw_admin_token";
const ADMIN_ROLES = ["admin", "staff"];

function hasStoredToken() {
  try {
    return Boolean(localStorage.getItem(TOKEN_KEY));
  } catch {
    return false;
  }
}

export default function AdminApp() {
  const [authState, setAuthState] = useState(() =>
    hasStoredToken() ? "checking" : "anonymous"
  );
  const [adminUser, setAdminUser] = useState(null);
  const [loginNotice, setLoginNotice] = useState("");
  const [activeTab, setActiveTab] = useState("dashboard");

  // Sub-views for Products and Orders
  const [productView, setProductView] = useState("list"); // "list" | "add" | "edit"
  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    const handleInvalidSession = () => {
      setAdminUser(null);
      setAuthState("anonymous");
      setLoginNotice("Your admin session ended or no longer has access. Please sign in again.");
    };
    window.addEventListener(ADMIN_SESSION_INVALID_EVENT, handleInvalidSession);

    if (!hasStoredToken()) {
      setAuthState("anonymous");
      return () => window.removeEventListener(ADMIN_SESSION_INVALID_EVENT, handleInvalidSession);
    }

    let active = true;
    adminApi.getMe()
      .then(({ user }) => {
        if (!active) return;
        if (!ADMIN_ROLES.includes(user?.role)) {
          adminApi.clearSession();
          setLoginNotice("This account does not have admin or staff access.");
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
    setSelectedOrder(null);
  }, [activeTab]);

  const handleLoginSuccess = (user) => {
    if (!ADMIN_ROLES.includes(user?.role)) {
      adminApi.clearSession();
      setLoginNotice("This account does not have admin or staff access.");
      setAuthState("anonymous");
      return;
    }
    setAdminUser(user || null);
    setLoginNotice("");
    setAuthState("authenticated");
    setActiveTab("dashboard");
  };

  const handleLogout = () => {
    adminApi.clearSession();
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
        return <DashboardPage />;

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
        if (selectedOrder) {
          return (
            <OrderDetails
              order={selectedOrder}
              onBack={() => setSelectedOrder(null)}
            />
          );
        }
        return (
          <OrdersList onSelectOrder={(order) => setSelectedOrder(order)} />
        );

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
      adminName={adminUser?.name || adminUser?.email || "Admin"}
    >
      <Suspense fallback={<AdminPageFallback />}>{renderContent()}</Suspense>
    </AdminLayout>
  );
}
