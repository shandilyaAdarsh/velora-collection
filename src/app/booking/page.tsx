"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Info, ArrowRight } from "lucide-react";
import { useVelora } from "@/components/providers/Providers";
import type { AvailabilityCheckResult, BookingRecord } from "@/lib/types";
import { addDaysISO, formatCurrency } from "@/lib/utils";
import { DisplayHeading } from "@/components/motion/AtlasMotion";

export default function BookingPage() {
  const { catalog, user } = useVelora();

  const defaultCheckIn = useMemo(() => addDaysISO(new Date().toISOString().slice(0, 10), 21), []);
  const defaultCheckOut = useMemo(() => addDaysISO(new Date().toISOString().slice(0, 10), 25), []);

  const [destinationId, setDestinationId] = useState(catalog.destinations[0]?.id ?? "");
  const [roomTypeId, setRoomTypeId] = useState(catalog.roomTypes[0]?.id ?? "");
  const [ratePlanId, setRatePlanId] = useState(catalog.ratePlans[0]?.id ?? "");
  const [checkIn, setCheckIn] = useState(defaultCheckIn);
  const [checkOut, setCheckOut] = useState(defaultCheckOut);
  const [guests, setGuests] = useState(2);
  const [guestName, setGuestName] = useState(user?.fullName ?? "");
  const [guestEmail, setGuestEmail] = useState(user?.email ?? "");
  const [guestPhone, setGuestPhone] = useState(user?.phone ?? "");
  const [specialRequests, setSpecialRequests] = useState("");
  const [availability, setAvailability] = useState<AvailabilityCheckResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<BookingRecord | null>(null);

  useEffect(() => {
    if (user) {
      setGuestName((v) => v || user.fullName);
      setGuestEmail((v) => v || user.email);
      setGuestPhone((v) => v || user.phone || "");
    }
  }, [user]);

  const rooms = useMemo(
    () => catalog.roomTypes.filter((r) => r.destinationId === destinationId),
    [catalog.roomTypes, destinationId]
  );

  useEffect(() => {
    if (rooms.length && !rooms.some((r) => r.id === roomTypeId)) {
      setRoomTypeId(rooms[0]?.id ?? "");
    }
  }, [rooms, roomTypeId]);

  const selectedRoom = catalog.roomTypes.find((r) => r.id === roomTypeId);

  useEffect(() => {
    if (!roomTypeId || !checkIn || !checkOut) return;
    let active = true;
    const run = async () => {
      setChecking(true);
      setError(null);
      try {
        const qs = new URLSearchParams({
          roomTypeId,
          checkIn,
          checkOut,
          guests: String(guests),
          ratePlanId,
        });
        const res = await fetch(`/api/availability?${qs.toString()}`);
        const data = await res.json();
        if (!active) return;
        if (res.ok) setAvailability(data as AvailabilityCheckResult);
        else setError(data.error ?? "Availability check failed.");
      } catch {
        if (active) setError("Could not reach availability service.");
      } finally {
        if (active) setChecking(false);
      }
    };
    const t = setTimeout(run, 200);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [roomTypeId, checkIn, checkOut, guests, ratePlanId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoom) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destinationId: selectedRoom.destinationId,
          propertyId: selectedRoom.propertyId,
          roomTypeId: selectedRoom.id,
          ratePlanId,
          checkIn,
          checkOut,
          guests,
          primaryGuestName: guestName,
          primaryGuestEmail: guestEmail,
          primaryGuestPhone: guestPhone || undefined,
          specialRequests: specialRequests || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Please verify all fields.");
        return;
      }
      setConfirmed(data.booking as BookingRecord);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Network error while submitting request.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmed) {
    return (
      <div className="bg-ivory text-charcoal pt-36 pb-28 min-h-screen">
        <div className="mx-auto max-w-2xl px-6 space-y-7 bg-ivory-light border border-gold/40 p-10 md:p-14">
          <div className="flex items-center gap-3 text-forest">
            <CheckCircle2 className="h-8 w-8 text-bronze" />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-bronze">
                Reference · {confirmed.referenceCode}
              </p>
              <h1 className="font-serif text-4xl font-light">
                {confirmed.isDemoRecord ? "Demo Request Saved" : "Reservation Request Saved"}
              </h1>
            </div>
          </div>
          <p className="text-sm text-charcoal/78 leading-relaxed">
            Your request for <strong>{confirmed.roomName}</strong> at{" "}
            <strong>{confirmed.destinationName}</strong> has been persisted in the
            database.{" "}
            {confirmed.isDemoRecord
              ? "This uses simulated demo inventory — no real-world booking is confirmed and no card was charged."
              : "Our concierge desk will follow up with formal confirmation."}
          </p>
          <div className="border-y border-charcoal/12 py-5 space-y-2.5 text-sm">
            <div className="flex justify-between"><span>Dates</span><span className="font-mono">{confirmed.checkIn} → {confirmed.checkOut} ({confirmed.nights} nights)</span></div>
            <div className="flex justify-between"><span>Guests</span><span>{confirmed.guests}</span></div>
            <div className="flex justify-between"><span>Rate Plan</span><span>{confirmed.ratePlanName}</span></div>
            <div className="flex justify-between pt-3 border-t border-charcoal/10 font-serif text-2xl text-forest">
              <span>Estimated Total</span>
              <span>{formatCurrency(confirmed.estimatedTotalUsd)}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link href="/account/bookings" className="bg-forest text-ivory px-7 py-3.5 font-mono text-[11px] uppercase tracking-[0.22em] hover:bg-forest-soft">
              View Booking History
            </Link>
            <Link href="/" className="border border-charcoal/25 px-7 py-3.5 font-mono text-[11px] uppercase tracking-[0.22em] hover:border-forest">
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-ivory text-charcoal pt-32 pb-28">
      <div className="mx-auto max-w-[1400px] px-6 md:px-12">
        <div className="max-w-3xl mb-12">
          <p className="font-mono text-[10px] uppercase tracking-[0.34em] text-bronze mb-4">
            Reservations
          </p>
          <DisplayHeading
            as="h1"
            className="font-display text-5xl md:text-6xl font-semibold tracking-[-0.03em] text-mist"
          >
            Reserve your sanctuary.
          </DisplayHeading>
          {catalog.isDemoMode && (
            <div className="mt-5 inline-flex items-center gap-2.5 bg-forest text-ivory px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em]">
              <Info className="h-3.5 w-3.5 text-gold" />
              Demo Inventory · Simulated availability & estimated pricing only
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-10 bg-ivory-light border border-charcoal/12 p-8 md:p-10">
            <div className="space-y-6">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.26em] text-bronze">
                01 · Stay Selection
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/60 mb-2">Destination</label>
                  <select
                    value={destinationId}
                    onChange={(e) => setDestinationId(e.target.value)}
                    className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm text-forest focus:outline-none"
                  >
                    {catalog.destinations.map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/60 mb-2">Sanctuary</label>
                  <select
                    value={roomTypeId}
                    onChange={(e) => setRoomTypeId(e.target.value)}
                    className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm text-forest focus:outline-none"
                  >
                    {rooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} (est. {formatCurrency(r.baseNightlyUsd)})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/60 mb-2">Check-In</label>
                  <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="w-full border-b border-charcoal/25 bg-transparent py-2 text-sm focus:outline-none" />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/60 mb-2">Check-Out</label>
                  <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="w-full border-b border-charcoal/25 bg-transparent py-2 text-sm focus:outline-none" />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/60 mb-2">Guests</label>
                  <input type="number" min={1} max={selectedRoom?.maxGuests ?? 6} value={guests} onChange={(e) => setGuests(Math.max(1, Number(e.target.value)))} className="w-full border-b border-charcoal/25 bg-transparent py-2 text-sm focus:outline-none" />
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/60">Rate Plan</p>
                <div className="grid grid-cols-1 gap-3">
                  {catalog.ratePlans.map((rp) => (
                    <label
                      key={rp.id}
                      className={`border p-4 cursor-pointer transition-colors block ${
                        ratePlanId === rp.id
                          ? "border-forest bg-ivory"
                          : "border-charcoal/15 hover:border-bronze"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2.5 font-medium text-sm text-forest">
                          <input
                            type="radio"
                            name="ratePlan"
                            checked={ratePlanId === rp.id}
                            onChange={() => setRatePlanId(rp.id)}
                          />
                          {rp.name}
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-bronze">
                          {Math.round(rp.priceMultiplier * 100)}% base
                        </span>
                      </div>
                      <p className="text-xs text-charcoal/65 mt-1 pl-6">{rp.description}</p>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6 pt-8 border-t border-charcoal/12">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.26em] text-bronze">
                02 · Primary Guest Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/60 mb-2">Full Name *</label>
                  <input required value={guestName} onChange={(e) => setGuestName(e.target.value)} className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm focus:outline-none" />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/60 mb-2">Email *</label>
                  <input required type="email" value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/60 mb-2">Phone</label>
                <input value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm focus:outline-none" />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/60 mb-2">Special Requests</label>
                <textarea rows={3} value={specialRequests} onChange={(e) => setSpecialRequests(e.target.value)} className="w-full border border-charcoal/20 bg-ivory p-3 text-sm focus:outline-none resize-none" />
              </div>
            </div>

            {error && (
              <p className="text-xs text-red-800 bg-red-50 border border-red-200 px-3 py-2">{error}</p>
            )}

            <button
              type="submit"
              disabled={!availability?.available || submitting}
              className="w-full inline-flex items-center justify-center gap-2 bg-forest text-ivory py-4 font-mono text-[11px] uppercase tracking-[0.24em] hover:bg-forest-soft disabled:opacity-45 transition-colors cursor-pointer"
            >
              {submitting ? "Submitting…" : "Submit Demo Reservation Request"}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Summary Rail */}
          <aside className="lg:col-span-5 lg:sticky lg:top-28 bg-forest text-ivory p-8 space-y-6">
            {selectedRoom && (
              <div className="overflow-hidden aspect-[16/10]">
                <img src={selectedRoom.heroImage} alt={selectedRoom.name} className="h-full w-full object-cover atlas-photo" />
              </div>
            )}
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">Summary</p>
              <h3 className="font-serif text-3xl font-light mt-1">{selectedRoom?.name}</h3>
            </div>
            {availability ? (
              <div className="space-y-3 text-sm border-t border-gold/20 pt-5">
                <div className="flex justify-between">
                  <span className="text-ivory/70">Status</span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
                    {checking ? "Checking…" : availability.available ? `${availability.unitsRemaining} available (demo)` : "Unavailable"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ivory/70">{formatCurrency(availability.nightlyRateUsd)} × {availability.nights} nights</span>
                  <span>{formatCurrency(availability.subtotalUsd)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ivory/70">Estimated taxes (15%)</span>
                  <span>{formatCurrency(availability.taxesUsd)}</span>
                </div>
                <div className="flex justify-between pt-4 border-t border-gold/20 items-baseline">
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">Estimated Total</span>
                  <span className="font-serif text-3xl">{formatCurrency(availability.totalUsd)}</span>
                </div>
                <p className="text-[11px] text-ivory/55 pt-2 leading-relaxed">{availability.note}</p>
              </div>
            ) : (
              <p className="text-xs text-ivory/65">Select dates to calculate an estimated stay total.</p>
            )}
          </aside>
        </form>
      </div>
    </div>
  );
}
