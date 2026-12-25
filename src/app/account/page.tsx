"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Calendar, User as UserIcon, ArrowRight } from "lucide-react";
import { useVelora } from "@/components/providers/Providers";
import type { BookingRecord } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

export default function AccountPage() {
  const router = useRouter();
  const { user, setUser } = useVelora();
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/bookings", { cache: "no-store" });
      if (res.status === 401) {
        setLoaded(true);
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings ?? []);
      }
      setLoaded(true);
    };
    load();
  }, [user]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
  };

  if (!user && loaded) {
    return (
      <div className="min-h-screen bg-ivory pt-36 pb-24 px-6 text-center space-y-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-bronze">Guest Account</p>
        <h1 className="font-serif text-5xl font-light text-forest">Sign in to view your stays</h1>
        <div className="flex justify-center gap-4 pt-2">
          <Link href="/login" className="bg-forest text-ivory px-7 py-3.5 font-mono text-[11px] uppercase tracking-[0.22em]">Sign In</Link>
          <Link href="/register" className="border border-charcoal/25 px-7 py-3.5 font-mono text-[11px] uppercase tracking-[0.22em]">Register</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory pt-32 pb-28">
      <div className="mx-auto max-w-[1280px] px-6 md:px-12 space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 border-b border-charcoal/12">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-bronze mb-2">
              Guest Account · {user?.role}
            </p>
            <h1 className="font-serif text-4xl md:text-6xl font-light text-forest">
              Welcome, {user?.fullName || "Guest"}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            {user?.role === "admin" && (
              <Link href="/admin" className="bg-gold text-forest-deep px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.2em]">
                Admin Console
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 border border-charcoal/25 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] hover:border-forest cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Link
            href="/account/bookings"
            className="bg-ivory-light border border-charcoal/12 p-8 hover:border-bronze transition-colors space-y-4 block"
          >
            <Calendar className="h-6 w-6 text-bronze" />
            <h2 className="font-serif text-3xl font-light text-forest">Bookings & Requests</h2>
            <p className="text-sm text-charcoal/70">
              {bookings.length} recorded reservation request{bookings.length === 1 ? "" : "s"}. View dates, estimated rates, or submit a cancellation request.
            </p>
            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">
              Open History <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            href="/account/profile"
            className="bg-ivory-light border border-charcoal/12 p-8 hover:border-bronze transition-colors space-y-4 block"
          >
            <UserIcon className="h-6 w-6 text-bronze" />
            <h2 className="font-serif text-3xl font-light text-forest">Profile & Preferences</h2>
            <p className="text-sm text-charcoal/70">
              Manage contact preferences, currency, dietary notes, and newsletter settings.
            </p>
            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">
              Edit Profile <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        </div>

        {bookings.length > 0 && (
          <div className="space-y-4">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.28em] text-bronze">
              Recent Activity
            </h2>
            <div className="divide-y divide-charcoal/12 border-y border-charcoal/12">
              {bookings.slice(0, 3).map((b) => (
                <div key={b.id} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-bronze">
                      {b.referenceCode} · {b.status.replace("_", " ")}
                    </p>
                    <p className="font-serif text-2xl text-forest">{b.roomName}</p>
                    <p className="text-xs text-charcoal/65">{b.destinationName} · {b.checkIn} → {b.checkOut}</p>
                  </div>
                  <p className="font-serif text-2xl text-forest">
                    {formatCurrency(b.estimatedTotalUsd)}
                    <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-charcoal/50 text-right">
                      {b.pricingType}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
