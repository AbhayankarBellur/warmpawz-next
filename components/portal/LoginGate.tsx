"use client";

import { useState, type FormEvent } from "react";
import { Lock } from "lucide-react";
import { portalApi, portalStorage } from "@/lib/portal-api";

export function LoginGate({ onAuthenticated }: { onAuthenticated: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { token } = await portalApi.login(password);
      portalStorage.setToken(token);
      setPassword("");
      onAuthenticated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      className="min-h-screen flex items-center justify-center px-4 pt-28 pb-16"
      style={{ backgroundImage: "linear-gradient(180deg, #F69052 0%, #FAD3B5 60%, #FFF2E6 100%)" }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-3xl bg-white border-2 border-[#F5A855] p-8 shadow-xl space-y-6"
      >
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF2E6] text-[#F69052]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-3xl font-bold text-[#3A2A26] font-baloo">Warmpawz Portal</h1>
          <p className="text-sm text-gray-500">Enter your admin password to manage blogs &amp; SEO.</p>
        </div>

        <div>
          <label htmlFor="portal-password" className="block text-sm font-semibold text-gray-700 mb-1.5">
            Password
          </label>
          <input
            id="portal-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoFocus
            placeholder="••••••••"
            className="w-full rounded-xl border-2 border-gray-200 px-4 py-3 text-gray-800 focus:border-[#F69052] focus:outline-none"
          />
        </div>

        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#F69052] py-3 font-bold text-white hover:bg-[#E09642] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {loading ? "Signing in..." : "Unlock Portal"}
        </button>
      </form>
    </main>
  );
}
