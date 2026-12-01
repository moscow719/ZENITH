import React, { useEffect, useState } from "react";
import DataTable from "../../components/DataTable";
import ConfirmModal from "../../components/ConfirmModal";
import { adminApi } from "../../services/adminApi";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [targetDelete, setTargetDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getCategories();
      setCategories(data?.categories || data || []);
    } catch {
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setError("");
    setSaving(true);
    try {
      await adminApi.createCategory({
        name: name.trim(),
        slug:
          slug.trim() ||
          name
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, ""),
      });
      setName("");
      setSlug("");
      await loadCategories();
    } catch (err) {
      setError(err.message || "Failed to create category");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!targetDelete) return;
    setDeleting(true);
    try {
      await adminApi.deleteCategory(targetDelete._id || targetDelete.id);
      setTargetDelete(null);
      await loadCategories();
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: "name", label: "Name", render: (row) => row.name || "-" },
    { key: "slug", label: "Slug", render: (row) => row.slug || "-" },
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
        <h2 className="text-base font-semibold text-white">Add Category</h2>
        {error && (
          <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            placeholder="Category name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
          />
          <input
            type="text"
            placeholder="Slug (optional)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Create Category"}
        </button>
      </form>

      <DataTable
        columns={columns}
        rows={categories}
        emptyText={loading ? "Loading categories..." : "No categories found."}
      />

      <ConfirmModal
        open={Boolean(targetDelete)}
        title="Delete Category"
        message={`Delete category "${targetDelete?.name || ""}"?`}
        confirmText="Delete"
        loading={deleting}
        onCancel={() => setTargetDelete(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}