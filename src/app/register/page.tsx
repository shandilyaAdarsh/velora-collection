"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useVelora } from "@/components/providers/Providers";

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useVelora();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [country, setCountry] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password, country: country || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Registration failed.");
        return;
      }
      setUser(data.user);
      router.push("/account");
    } catch {
      setError("Network error while creating account.");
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
          <h1 className="font-serif text-4xl font-light text-forest">Create Account</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/65 mb-2">Full Name *</label>
            <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm focus:outline-none" />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/65 mb-2">Email *</label>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm focus:outline-none" />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/65 mb-2">Password (min 8 chars) *</label>
            <input required minLength={8} type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm focus:outline-none" />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/65 mb-2">Country</label>
            <input value={country} onChange={(e) => setCountry(e.target.value)} className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm focus:outline-none" />
          </div>
          {error && <p className="text-xs text-red-800 bg-red-50 border border-red-200 px-3 py-2">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-forest text-ivory py-3.5 font-mono text-[11px] uppercase tracking-[0.24em] hover:bg-forest-soft disabled:opacity-45 cursor-pointer"
          >
            {loading ? "Creating…" : "Create Guest Account"}
          </button>
        </form>

        <p className="text-xs text-center text-charcoal/65">
          Already registered?{" "}
          <Link href="/login" className="text-forest underline underline-offset-4">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
