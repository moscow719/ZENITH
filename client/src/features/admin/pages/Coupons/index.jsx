import React, { useEffect, useState } from "react";
import DataTable from "../../components/DataTable";
import ConfirmModal from "../../components/ConfirmModal";
import StatusBadge from "../../components/StatusBadge";
import { adminApi } from "../../services/adminApi";

export default function CouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [code, setCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState("10");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [targetDelete, setTargetDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCoupons = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getCoupons();
      setCoupons(data?.coupons || data || []);
    } catch {
      setCoupons([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setError("");
    setSaving(true);
    try {
      await adminApi.createCoupon({
        code: code.trim().toUpperCase(),
        discountPercent: Number(discountPercent),
        discountType: "percentage",
        active: true,
      });
      setCode("");
      setDiscountPercent("10");
      await loadCoupons();
    } catch (err) {
      setError(err.message || "Failed to create coupon");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!targetDelete) return;
    setDeleting(true);
    try {
      await adminApi.deleteCoupon(targetDelete._id || targetDelete.id);
      setTargetDelete(null);
      await loadCoupons();
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: "code", label: "Code", render: (row) => row.code || "-" },
    {
      key: "discount",
      label: "Discount",
      render: (row) =>
        row.discountPercent != null
          ? `${row.discountPercent}%`
          : row.discountValue != null
          ? `${row.discountValue}`
          : "-",
    },
    {
      key: "usedCount",
      label: "Used",
      render: (row) => Number(row.usedCount ?? row.usageCount ?? 0),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <StatusBadge status={row.active === false ? "inactive" : "active"} />
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <button
          type="button"
          onClick={() => setTargetDelete(row)}
          className="rounded border border-rose-500/40 px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-950/40"
        >
          Delete
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="max-w-xl rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4"
      >
        <h2 className="text-base font-semibold text-white">Create Coupon</h2>
        {error && (
          <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            placeholder="Code (e.g. ATELIER10)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm uppercase text-white"
          />
          <input
            type="number"
            min="1"
            max="100"
            required
            placeholder="Discount %"
            value={discountPercent}
            onChange={(e) => setDiscountPercent(e.target.value)}
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-50"
        >
          {saving ? "Creating..." : "Create Coupon"}
        </button>
      </form>

      <DataTable
        columns={columns}
        rows={coupons}
        emptyText={loading ? "Loading coupons..." : "No coupons found."}
      />

      <ConfirmModal
        open={Boolean(targetDelete)}
        title="Delete Coupon"
        message={`Delete coupon "${targetDelete?.code || ""}"?`}
        confirmText="Delete"
        loading={deleting}
        onCancel={() => setTargetDelete(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}