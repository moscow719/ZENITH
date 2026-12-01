import React, { useState } from "react";
import { adminApi } from "../../services/adminApi";

export default function AdminLogin({ onLoginSuccess, notice = "" }) {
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
      if (!data?.token) {
        throw new Error("The server did not return an admin session.");
      }
      if (!["admin", "staff"].includes(data?.user?.role)) {
        adminApi.clearSession();
        throw new Error("This account does not have admin or staff access.");
      }
      localStorage.setItem("aw_admin_token", data.token);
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
          <p className="text-xs uppercase tracking-wider text-zinc-400">Atelier Wardrobe</p>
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
            placeholder="admin@atelierwardrobe.com"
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
