import React, { useEffect, useState } from "react";
import DataTable from "../../components/DataTable";
import ConfirmModal from "../../components/ConfirmModal";
import PaginationControls from "../../components/PaginationControls";
import { adminApi } from "../../services/adminApi";

export default function ProductsList({ onAddClick, onEditProduct }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [targetDelete, setTargetDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getProducts({ page, limit: 25 });
      setProducts(data?.products || []);
      setPagination({
        page: data?.page || page,
        totalPages: data?.totalPages || 1,
        total: data?.total || 0,
      });
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [page]);

  const handleConfirmDelete = async () => {
    if (!targetDelete) return;
    setDeleting(true);
    try {
      await adminApi.deleteProduct(targetDelete._id || targetDelete.id);
      setTargetDelete(null);
      await fetchProducts();
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: "sku",
      label: "SKU",
      render: (row) => row.sku || row.code || "-",
    },
    {
      key: "name",
      label: "Product",
      render: (row) => row.name || row.title || "Untitled",
    },
    {
      key: "price",
      label: "Price",
      render: (row) => `$${Number(row.price || 0).toFixed(2)}`,
    },
    {
      key: "stock",
      label: "Stock",
      render: (row) => Number(row.stock ?? row.countInStock ?? 0),
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onEditProduct && onEditProduct(row)}
            className="rounded border border-zinc-700 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => setTargetDelete(row)}
            className="rounded border border-rose-500/40 px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-950/40"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-white">Catalog Products</h2>
        <button
          type="button"
          onClick={onAddClick}
          className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-zinc-200"
        >
          + Add Product
        </button>
      </div>

      <DataTable
        columns={columns}
        rows={products}
        emptyText={loading ? "Loading products..." : "No products found."}
      />
      <PaginationControls
        {...pagination}
        onPageChange={setPage}
        disabled={loading}
      />

      <ConfirmModal
        open={Boolean(targetDelete)}
        title="Delete Product"
        message={`Are you sure you want to remove "${targetDelete?.name || "this product"}"?`}
        confirmText="Delete"
        loading={deleting}
        onCancel={() => setTargetDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}