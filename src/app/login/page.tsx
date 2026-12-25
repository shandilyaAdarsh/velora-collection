"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useVelora } from "@/components/providers/Providers";

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useVelora();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Sign in failed.");
        return;
      }
      setUser(data.user);
      router.push(data.user.role === "admin" ? "/admin" : "/account");
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory pt-36 pb-24 px-6">
      <div className="mx-auto max-w-md bg-ivory-light border border-charcoal/12 p-10 space-y-8">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-bronze mb-2">
            Guest Portal
          </p>
          <h1 className="font-serif text-4xl font-light text-forest">Sign In</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/65 mb-2">
              Email
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm focus:border-bronze focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/65 mb-2">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm focus:border-bronze focus:outline-none"
            />
          </div>
          {error && <p className="text-xs text-red-800 bg-red-50 border border-red-200 px-3 py-2">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-forest text-ivory py-3.5 font-mono text-[11px] uppercase tracking-[0.24em] hover:bg-forest-soft disabled:opacity-45 transition-colors cursor-pointer"
          >
            {loading ? "Signing In…" : "Sign In"}
          </button>
        </form>

        <div className="border-t border-charcoal/12 pt-5 space-y-2 text-xs text-charcoal/65">
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-bronze">Demo Accounts (Local Preview)</p>
          <p>Guest: <code>guest@veloracollection.demo</code> / <code>VeloraGuest2026!</code></p>
          <p>Admin: <code>admin@veloracollection.demo</code> / <code>VeloraAdmin2026!</code></p>
        </div>

        <p className="text-xs text-center text-charcoal/65">
          New to Velora?{" "}
          <Link href="/register" className="text-forest underline underline-offset-4">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
