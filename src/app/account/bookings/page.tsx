"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { BookingRecord, BookingRequestRecord } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

export default function AccountBookingsPage() {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [requests, setRequests] = useState<BookingRequestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [unauth, setUnauth] = useState(false);
  const [noteMap, setNoteMap] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/bookings", { cache: "no-store" });
    if (res.status === 401) {
      setUnauth(true);
      setLoading(false);
      return;
    }
    if (res.ok) {
      const data = await res.json();
      setBookings(data.bookings ?? []);
      setRequests(data.requests ?? []);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const submitCancellation = async (bookingId: string) => {
    const message = noteMap[bookingId] || "Requesting cancellation of this reservation.";
    const res = await fetch(`/api/bookings/${bookingId}/request`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestType: "cancellation", message }),
    });
    if (res.ok) {
      setFeedback("Cancellation request submitted and saved.");
      await load();
    } else {
      setFeedback("Could not submit cancellation request.");
    }
  };

  if (unauth) {
    return (
      <div className="min-h-screen bg-ivory pt-36 pb-24 px-6 text-center space-y-6">
        <h1 className="font-serif text-4xl font-light text-forest">Sign in to view booking history</h1>
        <Link href="/login" className="inline-block bg-forest text-ivory px-7 py-3.5 font-mono text-[11px] uppercase tracking-[0.22em]">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory pt-32 pb-28">
      <div className="mx-auto max-w-[1280px] px-6 md:px-12 space-y-10">
        <div>
          <Link href="/account" className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">
            ← Account Overview
          </Link>
          <h1 className="font-serif text-4xl md:text-5xl font-light text-forest mt-3">
            Booking History
          </h1>
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-charcoal/55 mt-2">
            Demo records are clearly marked and distinguish estimated vs confirmed pricing.
          </p>
        </div>

        {feedback && (
          <p className="text-xs bg-forest text-ivory px-4 py-3 font-mono uppercase tracking-[0.16em]">
            {feedback}
          </p>
        )}

        {loading ? (
          <p className="text-sm text-charcoal/65">Loading reservations…</p>
        ) : bookings.length === 0 ? (
          <p className="text-sm text-charcoal/65">No reservations yet.</p>
        ) : (
          <div className="space-y-6">
            {bookings.map((b) => {
              const bkReqs = requests.filter((r) => r.bookingId === b.id);
              return (
                <div key={b.id} className="border border-charcoal/14 bg-ivory-light p-7 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-bronze">
                        {b.referenceCode} · {b.status.replace("_", " ")} {b.isDemoRecord ? "· DEMO" : ""}
                      </p>
                      <h2 className="font-serif text-3xl font-light text-forest mt-1">{b.roomName}</h2>
                      <p className="text-sm text-charcoal/70">{b.propertyName} — {b.destinationName}</p>
                    </div>
                    <div className="sm:text-right">
                      <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-charcoal/55">
                        {b.pricingType} Total
                      </p>
                      <p className="font-serif text-3xl text-forest">{formatCurrency(b.estimatedTotalUsd)}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-charcoal/10 text-xs font-mono">
                    <div><span className="block text-charcoal/45">Check-In</span>{b.checkIn}</div>
                    <div><span className="block text-charcoal/45">Check-Out</span>{b.checkOut}</div>
                    <div><span className="block text-charcoal/45">Guests</span>{b.guests}</div>
                    <div><span className="block text-charcoal/45">Rate Plan</span>{b.ratePlanName}</div>
                  </div>

                  {b.specialRequests && (
                    <p className="text-xs text-charcoal/70"><strong>Notes:</strong> {b.specialRequests}</p>
                  )}

                  {bkReqs.length > 0 && (
                    <div className="text-xs text-bronze space-y-1">
                      {bkReqs.map((r) => (
                        <p key={r.id}>Request ({r.requestType} · {r.status}): {r.message}</p>
                      ))}
                    </div>
                  )}

                  {b.status !== "cancelled" && b.status !== "cancellation_requested" && (
                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                      <input
                        placeholder="Optional note for cancellation request…"
                        value={noteMap[b.id] ?? ""}
                        onChange={(e) => setNoteMap((m) => ({ ...m, [b.id]: e.target.value }))}
                        className="flex-1 border-b border-charcoal/25 bg-transparent py-2 text-xs focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => submitCancellation(b.id)}
                        className="border border-red-900/40 text-red-900 px-5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] hover:bg-red-900 hover:text-ivory transition-colors cursor-pointer"
                      >
                        Request Cancellation
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
