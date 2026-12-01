import React, { useEffect, useState } from "react";
import DataTable from "../../components/DataTable";
import { adminApi } from "../../services/adminApi";

export default function ShippingPage() {
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState("");
  const [feeInput, setFeeInput] = useState("");
  const [saving, setSaving] = useState(false);

  const loadZones = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getShippingZones();
      setZones(data?.zones || data?.shippingZones || data || []);
    } catch {
      setZones([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadZones();
  }, []);

  const startEdit = (zone) => {
    setEditingId(zone._id || zone.id || zone.name);
    setFeeInput(String(zone.fee ?? zone.price ?? 15));
  };

  const handleSaveFee = async (zone) => {
    const id = zone._id || zone.id;
    if (!id) return;
    setSaving(true);
    try {
      await adminApi.updateShippingZone(id, { fee: Number(feeInput) });
      setEditingId("");
      await loadZones();
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: "name",
      label: "Zone / Region",
      render: (row) => row.name || row.zone || row.governorate || "-",
    },
    {
      key: "fee",
      label: "Shipping Fee ($)",
      render: (row) => {
        const id = row._id || row.id || row.name;
        if (editingId === id) {
          return (
            <input
              type="number"
              step="0.01"
              value={feeInput}
              onChange={(e) => setFeeInput(e.target.value)}
              className="w-24 rounded border border-zinc-600 bg-zinc-950 px-2 py-1 text-xs text-white"
            />
          );
        }
        return `$${Number(row.fee ?? row.price ?? 15).toFixed(2)}`;
      },
    },
    {
      key: "freeThreshold",
      label: "Free Shipping Threshold",
      render: (row) =>
        `$${Number(row.freeShippingThreshold ?? row.freeThreshold ?? 250).toFixed(2)}`,
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => {
        const id = row._id || row.id || row.name;
        if (editingId === id) {
          return (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveFee(row)}
                className="rounded bg-white px-2.5 py-1 text-xs font-semibold text-zinc-950"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditingId("")}
                className="rounded border border-zinc-700 px-2.5 py-1 text-xs text-zinc-300"
              >
                Cancel
              </button>
            </div>
          );
        }
        return (
          <button
            type="button"
            onClick={() => startEdit(row)}
            className="rounded border border-zinc-700 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
          >
            Edit Fee
          </button>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-base font-semibold text-white">Shipping Zones</h2>
      <DataTable
        columns={columns}
        rows={zones}
        emptyText={loading ? "Loading shipping zones..." : "No shipping zones found."}
      />
    </div>
  );
}