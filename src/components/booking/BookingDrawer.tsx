"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { X, Calendar, Users, ArrowRight, CheckCircle2, Info } from "lucide-react";
import { useVelora } from "@/components/providers/Providers";
import type { AvailabilityCheckResult, BookingRecord } from "@/lib/types";
import { addDaysISO, formatCurrency } from "@/lib/utils";

export function BookingDrawer() {
  const { catalog, user, drawer, closeBookingDrawer } = useVelora();

  const defaultCheckIn = useMemo(() => addDaysISO(new Date().toISOString().slice(0, 10), 21), []);
  const defaultCheckOut = useMemo(() => addDaysISO(new Date().toISOString().slice(0, 10), 25), []);

  const [destinationId, setDestinationId] = useState(catalog.destinations[0]?.id ?? "");
  const [roomTypeId, setRoomTypeId] = useState(catalog.roomTypes[0]?.id ?? "");
  const [ratePlanId, setRatePlanId] = useState(catalog.ratePlans[0]?.id ?? "");
  const [checkIn, setCheckIn] = useState(defaultCheckIn);
  const [checkOut, setCheckOut] = useState(defaultCheckOut);
  const [guests, setGuests] = useState(2);

  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");

  const [step, setStep] = useState<"stay" | "guest" | "confirmed">("stay");
  const [availability, setAvailability] = useState<AvailabilityCheckResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  useEffect(() => {
    if (drawer.isOpen) {
      setStep("stay");
      setError(null);
      setConfirmedBooking(null);
      if (drawer.destinationId) setDestinationId(drawer.destinationId);
      if (drawer.roomTypeId) setRoomTypeId(drawer.roomTypeId);
      if (drawer.checkIn) setCheckIn(drawer.checkIn);
      if (drawer.checkOut) setCheckOut(drawer.checkOut);
      if (drawer.guests) setGuests(drawer.guests);
      if (user) {
        setGuestName((v) => v || user.fullName);
        setGuestEmail((v) => v || user.email);
        setGuestPhone((v) => v || user.phone || "");
      }
    }
  }, [drawer, user]);

  useEffect(() => {
    document.body.style.overflow = drawer.isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawer.isOpen]);

  const roomsInDestination = useMemo(
    () => catalog.roomTypes.filter((r) => !destinationId || r.destinationId === destinationId),
    [catalog.roomTypes, destinationId]
  );

  useEffect(() => {
    if (roomsInDestination.length && !roomsInDestination.some((r) => r.id === roomTypeId)) {
      setRoomTypeId(roomsInDestination[0]?.id ?? "");
    }
  }, [roomsInDestination, roomTypeId]);

  const selectedRoom = catalog.roomTypes.find((r) => r.id === roomTypeId);

  useEffect(() => {
    if (!drawer.isOpen || !roomTypeId || !checkIn || !checkOut) return;
    let active = true;
    const check = async () => {
      setChecking(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          roomTypeId,
          checkIn,
          checkOut,
          guests: String(guests),
          ...(ratePlanId ? { ratePlanId } : {}),
        });
        const res = await fetch(`/api/availability?${params.toString()}`);
        const data = await res.json();
        if (!active) return;
        if (res.ok) setAvailability(data as AvailabilityCheckResult);
        else setError(data.error ?? "Unable to check availability.");
      } catch {
        if (active) setError("Network error while checking availability.");
      } finally {
        if (active) setChecking(false);
      }
    };
    const t = setTimeout(check, 200);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [drawer.isOpen, roomTypeId, checkIn, checkOut, guests, ratePlanId]);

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
        setError(data.error ?? "Please verify all fields and try again.");
        return;
      }
      setConfirmedBooking(data.booking as BookingRecord);
      setStep("confirmed");
    } catch {
      setError("Could not reach the reservation service.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {drawer.isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeBookingDrawer}
            className="fixed inset-0 z-[70] bg-midnight-deep/80 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Expedition Booking Panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 right-0 bottom-0 z-[80] w-full max-w-[540px] bg-midnight text-mist shadow-2xl flex flex-col overflow-hidden border-l border-cyan/20"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-cyan/15 bg-midnight-deep">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-cyan">
                  VELORA // Expedition Desk
                </p>
                <h2 className="font-display text-2xl font-medium text-mist mt-0.5">
                  {step === "confirmed" ? "Request Logged" : "Plan Your Escape"}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeBookingDrawer}
                aria-label="Close booking panel"
                className="h-9 w-9 flex items-center justify-center border border-mist/20 text-mist/80 hover:border-cyan hover:text-cyan transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {catalog.isDemoMode && (
              <div className="px-6 py-2 bg-ocean text-mist/90 flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.16em] border-b border-cyan/15">
                <Info className="h-3.5 w-3.5 text-coral shrink-0" />
                <span>Demo inventory · Simulated availability & estimated pricing</span>
              </div>
            )}

            {/* Step rail */}
            <div className="grid grid-cols-3 border-b border-cyan/12 bg-midnight-deep/60 px-6 py-2.5 font-mono text-[9px] uppercase tracking-[0.2em]">
              <span className={step === "stay" ? "text-cyan" : "text-slate-mist"}>01 Stay</span>
              <span className={`text-center ${step === "guest" ? "text-cyan" : "text-slate-mist"}`}>02 Guest</span>
              <span className={`text-right ${step === "confirmed" ? "text-coral" : "text-slate-mist"}`}>03 Logged</span>
            </div>

            {/* Live sanctuary preview image */}
            {selectedRoom && step !== "confirmed" && (
              <div className="relative h-32 w-full overflow-hidden shrink-0 bg-ocean">
                <Image
                  key={selectedRoom.id}
                  src={selectedRoom.heroImage}
                  alt={selectedRoom.name}
                  fill
                  sizes="540px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/30 to-transparent" />
                <div className="absolute bottom-3 left-6 right-6 flex items-end justify-between">
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-cyan">
                      {selectedRoom.category} · {selectedRoom.areaSqm} m²
                    </p>
                    <p className="font-display text-xl font-medium text-mist">
                      {selectedRoom.name}
                    </p>
                  </div>
                  <span className="font-mono text-[10px] text-mist/80">
                    Max {selectedRoom.maxGuests}
                  </span>
                </div>
              </div>
            )}

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
              {step === "confirmed" && confirmedBooking ? (
                <div className="space-y-6 py-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-7 w-7 text-cyan shrink-0" />
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-coral">
                        REF {confirmedBooking.referenceCode}
                      </p>
                      <p className="font-display text-2xl text-mist">
                        {confirmedBooking.isDemoRecord
                          ? "Demo Request Recorded"
                          : "Request Received"}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-mist leading-relaxed">
                    Your stay request has been persisted in the database.{" "}
                    {confirmedBooking.isDemoRecord
                      ? "Because this showcase uses simulated demo inventory, this is NOT a confirmed hotel booking and no payment was charged."
                      : "Our team will confirm final availability directly."}
                  </p>
                  <div className="border border-cyan/20 bg-ocean/40 p-5 space-y-3 text-sm">
                    <div className="flex justify-between"><span className="text-slate-mist">Quarter</span><span>{confirmedBooking.roomName}</span></div>
                    <div className="flex justify-between"><span className="text-slate-mist">Destination</span><span>{confirmedBooking.destinationName}</span></div>
                    <div className="flex justify-between"><span className="text-slate-mist">Dates</span><span className="font-mono text-xs">{confirmedBooking.checkIn} → {confirmedBooking.checkOut}</span></div>
                    <div className="flex justify-between pt-3 border-t border-cyan/15 items-baseline">
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan">Estimated Total</span>
                      <span className="font-display text-2xl text-mist">{formatCurrency(confirmedBooking.estimatedTotalUsd)}</span>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Link
                      href="/account/bookings"
                      onClick={closeBookingDrawer}
                      className="flex-1 text-center bg-coral hover:bg-coral-hover text-midnight-deep py-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.2em]"
                    >
                      View Bookings
                    </Link>
                    <button
                      type="button"
                      onClick={closeBookingDrawer}
                      className="flex-1 border border-mist/25 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] hover:border-cyan hover:text-cyan cursor-pointer"
                    >
                      Back to Atlas
                    </button>
                  </div>
                </div>
              ) : step === "stay" ? (
                <div className="space-y-5">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.22em] text-cyan mb-2">
                      Destination Coordinate
                    </label>
                    <select
                      value={destinationId}
                      onChange={(e) => setDestinationId(e.target.value)}
                      className="w-full border border-cyan/25 bg-midnight-deep px-3.5 py-2.5 text-sm text-mist focus:border-cyan focus:outline-none"
                    >
                      {catalog.destinations.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} — {d.coordinates.lat.toFixed(1)}°, {d.coordinates.lng.toFixed(1)}°
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.22em] text-cyan mb-2">
                      Stay / Sanctuary Experience
                    </label>
                    <select
                      value={roomTypeId}
                      onChange={(e) => setRoomTypeId(e.target.value)}
                      className="w-full border border-cyan/25 bg-midnight-deep px-3.5 py-2.5 text-sm text-mist focus:border-cyan focus:outline-none"
                    >
                      {roomsInDestination.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} (est. {formatCurrency(r.baseNightlyUsd)}/nt · max {r.maxGuests})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan mb-2">
                        <Calendar className="h-3 w-3" /> Check-In
                      </label>
                      <input
                        type="date"
                        value={checkIn}
                        onChange={(e) => setCheckIn(e.target.value)}
                        className="w-full border border-cyan/25 bg-midnight-deep px-3 py-2 text-sm text-mist focus:border-cyan focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan mb-2">
                        <Calendar className="h-3 w-3" /> Check-Out
                      </label>
                      <input
                        type="date"
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                        className="w-full border border-cyan/25 bg-midnight-deep px-3 py-2 text-sm text-mist focus:border-cyan focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan mb-2">
                        <Users className="h-3 w-3" /> Travelers
                      </label>
                      <div className="flex items-center justify-between border border-cyan/25 bg-midnight-deep px-2 py-1">
                        <button
                          type="button"
                          aria-label="Decrease guests"
                          onClick={() => setGuests((g) => Math.max(1, g - 1))}
                          className="h-7 w-7 border border-mist/20 text-mist hover:border-cyan hover:text-cyan cursor-pointer"
                        >
                          −
                        </button>
                        <span className="font-mono text-xs text-mist">{guests}</span>
                        <button
                          type="button"
                          aria-label="Increase guests"
                          onClick={() => setGuests((g) => Math.min(selectedRoom?.maxGuests ?? 6, g + 1))}
                          className="h-7 w-7 border border-mist/20 text-mist hover:border-cyan hover:text-cyan cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-cyan mb-2">
                        Rate Plan
                      </label>
                      <select
                        value={ratePlanId}
                        onChange={(e) => setRatePlanId(e.target.value)}
                        className="w-full border border-cyan/25 bg-midnight-deep px-3 py-2 text-sm text-mist focus:border-cyan focus:outline-none"
                      >
                        {catalog.ratePlans.map((rp) => (
                          <option key={rp.id} value={rp.id}>{rp.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {error && (
                    <p className="text-xs text-coral bg-coral/10 border border-coral/30 px-3 py-2">{error}</p>
                  )}

                  {availability && (
                    <div className="border border-cyan/20 bg-ocean/45 p-5 space-y-2.5">
                      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
                        <span className={availability.available ? "text-cyan" : "text-coral"}>
                          {checking
                            ? "Checking inventory…"
                            : availability.available
                            ? `${availability.unitsRemaining} open (demo)`
                            : "Unavailable"}
                        </span>
                        <span className="text-slate-mist">Estimated</span>
                      </div>
                      <p className="text-[11px] text-slate-mist">{availability.note}</p>
                      <div className="pt-3 border-t border-cyan/15 space-y-1.5 text-sm">
                        <div className="flex justify-between text-mist/80">
                          <span>{formatCurrency(availability.nightlyRateUsd)} × {availability.nights} nights</span>
                          <span>{formatCurrency(availability.subtotalUsd)}</span>
                        </div>
                        <div className="flex justify-between text-slate-mist">
                          <span>Estimated taxes (15%)</span>
                          <span>{formatCurrency(availability.taxesUsd)}</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-cyan/15 items-baseline">
                          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan">Estimated Total</span>
                          <span className="font-display text-2xl text-mist">{formatCurrency(availability.totalUsd)}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="pt-1 flex flex-col gap-3">
                    <button
                      type="button"
                      disabled={!availability?.available || checking}
                      onClick={() => setStep("guest")}
                      className="w-full inline-flex items-center justify-center gap-2 bg-coral hover:bg-coral-hover text-midnight-deep py-4 font-mono text-[11px] font-medium uppercase tracking-[0.2em] disabled:opacity-45 transition-colors cursor-pointer"
                    >
                      Continue to Guest Details <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <Link
                      href="/booking"
                      onClick={closeBookingDrawer}
                      className="text-center font-mono text-[10px] uppercase tracking-[0.2em] text-slate-mist hover:text-cyan transition-colors"
                    >
                      Open full booking portal
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <button
                    type="button"
                    onClick={() => setStep("stay")}
                    className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan hover:text-coral transition-colors cursor-pointer"
                  >
                    ← Edit Stay Selection
                  </button>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-cyan mb-1.5">Full Name *</label>
                    <input required value={guestName} onChange={(e) => setGuestName(e.target.value)} className="w-full border border-cyan/25 bg-midnight-deep px-3.5 py-2.5 text-sm text-mist focus:border-cyan focus:outline-none" />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-cyan mb-1.5">Email Address *</label>
                    <input required type="email" value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} className="w-full border border-cyan/25 bg-midnight-deep px-3.5 py-2.5 text-sm text-mist focus:border-cyan focus:outline-none" />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-cyan mb-1.5">Phone (Optional)</label>
                    <input type="tel" value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} className="w-full border border-cyan/25 bg-midnight-deep px-3.5 py-2.5 text-sm text-mist focus:border-cyan focus:outline-none" />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-cyan mb-1.5">Expedition Notes</label>
                    <textarea rows={3} value={specialRequests} onChange={(e) => setSpecialRequests(e.target.value)} className="w-full border border-cyan/25 bg-midnight-deep p-3 text-sm text-mist focus:border-cyan focus:outline-none resize-none" />
                  </div>
                  {error && <p className="text-xs text-coral bg-coral/10 border border-coral/30 px-3 py-2">{error}</p>}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-coral hover:bg-coral-hover text-midnight-deep py-4 font-mono text-[11px] font-medium uppercase tracking-[0.2em] disabled:opacity-45 cursor-pointer"
                  >
                    {submitting ? "Submitting…" : `Submit ${catalog.isDemoMode ? "Demo " : ""}Booking Request`}
                  </button>
                  <p className="text-[11px] text-slate-mist text-center">
                    No payment collected. Estimated rates require final confirmation.
                  </p>
                </form>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
