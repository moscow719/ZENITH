import React, { useState } from "react";
import { adminApi } from "../../services/adminApi";
import { useLanguage } from "../../../../context/LanguageContext";

export default function AdminLogin({ onLoginSuccess, notice = "" }) {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await adminApi.login({ email, password });
      if (data?.user?.role !== "admin") {
        await adminApi.logout();
        throw new Error("This account does not have admin access.");
      }
      if (onLoginSuccess) {
        onLoginSuccess(data.user);
      }
    } catch (err) {
      setError(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen min-w-0 max-w-full items-center justify-center overflow-x-hidden bg-zinc-950 p-3 text-zinc-100 sm:p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full min-w-0 max-w-md space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-4 shadow-xl sm:p-6"
      >
        <div>
          <p className="text-xs uppercase tracking-wider text-zinc-400">{t("ZENITH")}</p>
          <h1 className="text-2xl font-bold text-white mt-1">Admin Sign In</h1>
        </div>

        {notice && (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-200">
            {notice}
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm text-zinc-300 mb-1">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@example.com"
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm text-zinc-300 mb-1">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-white py-2.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </div>
  );
}
