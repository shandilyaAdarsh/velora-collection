"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useVelora } from "@/components/providers/Providers";

export default function AccountProfilePage() {
  const { user, setUser } = useVelora();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [preferredCurrency, setPreferredCurrency] = useState("USD");
  const [contactPreference, setContactPreference] = useState("email");
  const [newsletterOptIn, setNewsletterOptIn] = useState(false);
  const [dietaryNotes, setDietaryNotes] = useState("");
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setPhone(user.phone ?? "");
      setCountry(user.country ?? "");
      setPreferredCurrency(user.preferredCurrency);
      setContactPreference(user.contactPreference);
      setNewsletterOptIn(user.newsletterOptIn);
      setDietaryNotes(user.dietaryNotes ?? "");
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg(null);
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName,
        phone,
        country,
        preferredCurrency,
        contactPreference,
        newsletterOptIn,
        dietaryNotes,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setUser(data.user);
      setSavedMsg("Profile preferences updated.");
    } else {
      setSavedMsg(data.error ?? "Failed to update profile.");
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-ivory pt-36 pb-24 px-6 text-center space-y-6">
        <h1 className="font-serif text-4xl font-light text-forest">Sign in to manage your profile</h1>
        <Link href="/login" className="inline-block bg-forest text-ivory px-7 py-3.5 font-mono text-[11px] uppercase tracking-[0.22em]">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory pt-32 pb-28">
      <div className="mx-auto max-w-2xl px-6 space-y-8">
        <div>
          <Link href="/account" className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">
            ← Account Overview
          </Link>
          <h1 className="font-serif text-4xl md:text-5xl font-light text-forest mt-3">
            Profile & Preferences
          </h1>
        </div>

        <form onSubmit={handleSave} className="bg-ivory-light border border-charcoal/12 p-8 space-y-6">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/65 mb-2">Full Name</label>
            <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm focus:outline-none" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/65 mb-2">Phone</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm focus:outline-none" />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/65 mb-2">Country</label>
              <input value={country} onChange={(e) => setCountry(e.target.value)} className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm focus:outline-none" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/65 mb-2">Preferred Currency</label>
              <select value={preferredCurrency} onChange={(e) => setPreferredCurrency(e.target.value)} className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm focus:outline-none">
                {["USD", "EUR", "GBP", "CHF", "JPY"].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/65 mb-2">Contact Preference</label>
              <select value={contactPreference} onChange={(e) => setContactPreference(e.target.value)} className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm focus:outline-none">
                <option value="email">Email</option>
                <option value="phone">Phone</option>
                <option value="concierge">Dedicated Concierge</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/65 mb-2">Dietary Notes</label>
            <textarea rows={2} value={dietaryNotes} onChange={(e) => setDietaryNotes(e.target.value)} className="w-full border border-charcoal/20 bg-ivory p-3 text-sm focus:outline-none resize-none" />
          </div>
          <label className="flex items-center gap-3 text-sm text-charcoal/75 cursor-pointer">
            <input type="checkbox" checked={newsletterOptIn} onChange={(e) => setNewsletterOptIn(e.target.checked)} />
            Receive seasonal Journal essays & architectural dispatches
          </label>
          {savedMsg && <p className="text-xs font-mono uppercase tracking-[0.16em] text-forest">{savedMsg}</p>}
          <button type="submit" className="bg-forest text-ivory px-7 py-3.5 font-mono text-[11px] uppercase tracking-[0.22em] hover:bg-forest-soft cursor-pointer">
            Save Preferences
          </button>
        </form>
      </div>
    </div>
  );
}
