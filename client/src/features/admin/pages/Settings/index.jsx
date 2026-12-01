import React, { useEffect, useState } from "react";
import { adminApi } from "../../services/adminApi";

export default function SettingsPage() {
  const [form, setForm] = useState({
    storeName: "Atelier Wardrobe",
    whatsappNumber: "",
    defaultShippingFee: "15",
    freeShippingThreshold: "250",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await adminApi.getSettings();
        const s = data?.settings || data || {};
        if (!active) return;
        setForm((prev) => ({
          storeName: s.storeName || prev.storeName,
          whatsappNumber: s.whatsappNumber || s.whatsapp || "",
          defaultShippingFee: String(s.defaultShippingFee ?? prev.defaultShippingFee),
          freeShippingThreshold: String(
            s.freeShippingThreshold ?? prev.freeShippingThreshold
          ),
        }));
      } catch {
        // Keep defaults if settings endpoint is not yet seeded
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setSaving(true);
    try {
      await adminApi.updateSettings({
        ...form,
        defaultShippingFee: Number(form.defaultShippingFee),
        freeShippingThreshold: Number(form.freeShippingThreshold),
      });
      setMessage("Store settings saved.");
    } catch (err) {
      setError(err.message || "Failed to update settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-zinc-400">Loading store settings...</p>;
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl rounded-xl border border-zinc-800 bg-zinc-900/70 p-6 space-y-4"
    >
      <h2 className="text-lg font-semibold text-white">Store Settings</h2>

      {message && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
          {error}
        </div>
      )}

      <div>
        <label className="block text-xs text-zinc-400 mb-1">Store Name</label>
        <input
          name="storeName"
          required
          value={form.storeName}
          onChange={handleChange}
          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
        />
      </div>

      <div>
        <label className="block text-xs text-zinc-400 mb-1">WhatsApp Order Number</label>
        <input
          name="whatsappNumber"
          value={form.whatsappNumber}
          onChange={handleChange}
          placeholder="2010..."
          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Default Shipping ($)</label>
          <input
            name="defaultShippingFee"
            type="number"
            step="0.01"
            value={form.defaultShippingFee}
            onChange={handleChange}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">
            Free Shipping Threshold ($)
          </label>
          <input
            name="freeShippingThreshold"
            type="number"
            step="0.01"
            value={form.freeShippingThreshold}
            onChange={handleChange}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
          />
        </div>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </form>
  );
}