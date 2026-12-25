"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  AvailabilityBlock,
  BookingRecord,
  Destination,
  EnquiryRecord,
  Experience,
  JournalArticle,
  Property,
  RoomType,
} from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

interface AdminOverview {
  isDemoMode: boolean;
  metrics: {
    totalBookings: number;
    activeBookings: number;
    openEnquiries: number;
    estimatedRevenueUsd: number;
    occupancyRateDemo: number;
    destinationsCount: number;
    roomsCount: number;
  };
  revenueByDestination: Array<{
    name: string;
    estimatedRevenue: number;
    bookingsCount: number;
  }>;
  destinations: Destination[];
  properties: Property[];
  roomTypes: RoomType[];
  experiences: Experience[];
  journalArticles: JournalArticle[];
  bookings: BookingRecord[];
  enquiries: EnquiryRecord[];
  availabilityBlocks: AvailabilityBlock[];
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [tab, setTab] = useState<"overview" | "bookings" | "enquiries" | "availability" | "catalog">("overview");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Availability form state
  const [blkRoom, setBlkRoom] = useState("rm-solmara-pavilion");
  const [blkDate, setBlkDate] = useState(new Date().toISOString().slice(0, 10));
  const [blkBlocked, setBlkBlocked] = useState(true);
  const [blkRate, setBlkRate] = useState("");

  const load = async () => {
    const res = await fetch("/api/admin/overview", { cache: "no-store" });
    if (res.status === 403 || res.status === 401) {
      setForbidden(true);
      return;
    }
    if (res.ok) {
      setData((await res.json()) as AdminOverview);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateBookingStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setStatusMsg(`Booking status updated to ${status}.`);
      load();
    }
  };

  const updateEnquiryStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/admin/enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setStatusMsg(`Enquiry marked ${status}.`);
      load();
    }
  };

  const saveAvailabilityBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/availability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        roomTypeId: blkRoom,
        date: blkDate,
        unitsTotal: blkBlocked ? 0 : 2,
        isBlocked: blkBlocked,
        overrideNightlyUsd: blkRate ? Number(blkRate) : undefined,
      }),
    });
    if (res.ok) {
      setStatusMsg("Availability rule persisted.");
      load();
    }
  };

  const updateRoomPrice = async (roomId: string, price: number) => {
    const res = await fetch("/api/admin/catalog", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "room_price", id: roomId, value: price }),
    });
    if (res.ok) {
      setStatusMsg("Nightly rate updated in database.");
      load();
    }
  };

  if (forbidden) {
    return (
      <div className="min-h-screen bg-ivory pt-36 pb-24 px-6 text-center space-y-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-bronze">
          Protected Management Console
        </p>
        <h1 className="font-serif text-5xl font-light text-forest">Admin access required</h1>
        <p className="text-sm text-charcoal/70 max-w-md mx-auto">
          Sign in with the admin account (demo: <code>admin@veloracollection.demo</code> /{" "}
          <code>VeloraAdmin2026!</code>) to manage sanctuaries, availability, bookings, and enquiries.
        </p>
        <Link href="/login" className="inline-block bg-forest text-ivory px-7 py-3.5 font-mono text-[11px] uppercase tracking-[0.22em]">
          Sign In as Admin
        </Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-ivory pt-36 px-12 font-mono text-xs uppercase tracking-[0.24em] text-charcoal/60">
        Loading Management Console…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory text-charcoal pt-28 pb-24">
      <div className="mx-auto max-w-[1480px] px-6 md:px-12 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-charcoal/14">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-bronze">
              Velora Management Console {data.isDemoMode ? "· Demo Inventory Mode" : "· Live Database"}
            </p>
            <h1 className="font-serif text-4xl md:text-5xl font-light text-forest mt-1">
              Hospitality Operations
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {(["overview", "bookings", "enquiries", "availability", "catalog"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] border transition-colors cursor-pointer ${
                  tab === t ? "bg-forest text-ivory border-forest" : "border-charcoal/20 text-charcoal/70 hover:border-forest"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {statusMsg && (
          <div className="bg-forest text-ivory px-4 py-3 font-mono text-[10px] uppercase tracking-[0.2em]">
            {statusMsg}
          </div>
        )}

        {tab === "overview" && (
          <div className="space-y-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { label: "Total Bookings", value: data.metrics.totalBookings },
                { label: "Open Enquiries", value: data.metrics.openEnquiries },
                { label: "Est. Revenue", value: formatCurrency(data.metrics.estimatedRevenueUsd) },
                { label: "Demo Occupancy", value: `${data.metrics.occupancyRateDemo}%` },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-ivory-light border border-charcoal/12 p-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">{kpi.label}</p>
                  <p className="font-serif text-4xl font-light text-forest mt-2">{kpi.value}</p>
                </div>
              ))}
            </div>

            <div className="bg-ivory-light border border-charcoal/12 p-8 space-y-6">
              <h2 className="font-serif text-3xl font-light text-forest">
                Estimated Revenue by Sanctuary
              </h2>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.revenueByDestination}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(72,229,209,0.16)" />
                    <XAxis dataKey="name" stroke="#edf4f1" fontSize={12} />
                    <YAxis stroke="#849ba8" fontSize={12} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#07121f", borderColor: "#48e5d1", color: "#edf4f1" }}
                      formatter={(val: number) => formatCurrency(val)}
                    />
                    <Bar dataKey="estimatedRevenue" fill="#48e5d1" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {tab === "bookings" && (
          <div className="overflow-x-auto bg-ivory-light border border-charcoal/12">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead className="border-b border-charcoal/14 font-mono text-[10px] uppercase tracking-[0.18em] text-bronze">
                <tr>
                  <th className="px-4 py-3.5">Ref</th>
                  <th className="px-4 py-3.5">Guest</th>
                  <th className="px-4 py-3.5">Sanctuary</th>
                  <th className="px-4 py-3.5">Dates</th>
                  <th className="px-4 py-3.5">Total</th>
                  <th className="px-4 py-3.5 min-w-[190px]">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal/10">
                {data.bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-3.5 font-mono whitespace-nowrap">{b.referenceCode}</td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium">{b.primaryGuestName}</p>
                      <p className="text-charcoal/55">{b.primaryGuestEmail}</p>
                    </td>
                    <td className="px-4 py-3.5">{b.roomName} ({b.destinationName})</td>
                    <td className="px-4 py-3.5 font-mono whitespace-nowrap">{b.checkIn} → {b.checkOut}</td>
                    <td className="px-4 py-3.5 font-mono whitespace-nowrap">{formatCurrency(b.estimatedTotalUsd)}</td>
                    <td className="px-4 py-3.5">
                      <select
                        value={b.status}
                        onChange={(e) => updateBookingStatus(b.id, e.target.value)}
                        className="w-full min-w-[168px] border border-charcoal/25 bg-ivory px-2.5 py-1.5 text-xs"
                      >
                        {["demo_request", "pending_request", "confirmed", "cancellation_requested", "cancelled"].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "enquiries" && (
          <div className="space-y-4">
            {data.enquiries.map((e) => (
              <div key={e.id} className="bg-ivory-light border border-charcoal/12 p-6 flex flex-col md:flex-row justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-bronze">
                    {e.enquiryType} · {e.destinationSlug || "collection"} · {e.createdAt.slice(0, 10)}
                  </p>
                  <p className="font-serif text-2xl text-forest">{e.name} ({e.email})</p>
                  <p className="text-sm text-charcoal/75">{e.message}</p>
                </div>
                <select
                  value={e.status}
                  onChange={(ev) => updateEnquiryStatus(e.id, ev.target.value)}
                  className="h-fit border border-charcoal/25 bg-ivory px-3 py-2 text-xs"
                >
                  {["new", "in_progress", "replied", "archived"].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}

        {tab === "availability" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form onSubmit={saveAvailabilityBlock} className="lg:col-span-5 bg-ivory-light border border-charcoal/12 p-7 space-y-5">
              <h2 className="font-serif text-3xl font-light text-forest">Manage Date Block / Rate</h2>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/60 mb-1">Sanctuary</label>
                <select value={blkRoom} onChange={(e) => setBlkRoom(e.target.value)} className="w-full border-b border-charcoal/25 bg-transparent py-2 text-sm">
                  {data.roomTypes.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/60 mb-1">Date</label>
                <input type="date" value={blkDate} onChange={(e) => setBlkDate(e.target.value)} className="w-full border-b border-charcoal/25 bg-transparent py-2 text-sm" />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal/60 mb-1">Override Nightly USD (Optional)</label>
                <input type="number" value={blkRate} onChange={(e) => setBlkRate(e.target.value)} placeholder="Leave empty for base rate" className="w-full border-b border-charcoal/25 bg-transparent py-2 text-sm" />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={blkBlocked} onChange={(e) => setBlkBlocked(e.target.checked)} />
                Block sanctuary on this date
              </label>
              <button type="submit" className="bg-forest text-ivory px-6 py-3 font-mono text-[10px] uppercase tracking-[0.22em] cursor-pointer">
                Save Rule
              </button>
            </form>
            <div className="lg:col-span-7 bg-ivory-light border border-charcoal/12 p-7">
              <h2 className="font-serif text-3xl font-light text-forest mb-4">Active Overrides</h2>
              {data.availabilityBlocks.length === 0 ? (
                <p className="text-sm text-charcoal/60">No date overrides configured. Standard demo inventory (2 units/night) applies.</p>
              ) : (
                <ul className="divide-y divide-charcoal/10 text-xs font-mono">
                  {data.availabilityBlocks.map((b, i) => (
                    <li key={i} className="py-3 flex justify-between">
                      <span>{b.roomTypeId} · {b.date}</span>
                      <span>{b.isBlocked ? "BLOCKED" : `OPEN`} {b.overrideNightlyUsd ? `· $${b.overrideNightlyUsd}` : ""}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {tab === "catalog" && (
          <div className="space-y-4">
            <h2 className="font-serif text-3xl font-light text-forest">Suites & Nightly Base Rates</h2>
            <div className="divide-y divide-charcoal/12 bg-ivory-light border border-charcoal/12">
              {data.roomTypes.map((r) => (
                <div key={r.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="font-serif text-2xl text-forest">{r.name}</p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-bronze">{r.category} · {r.areaSqm} m²</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs">$</span>
                    <input
                      type="number"
                      defaultValue={r.baseNightlyUsd}
                      onBlur={(e) => {
                        const val = Number(e.target.value);
                        if (val > 0 && val !== r.baseNightlyUsd) updateRoomPrice(r.id, val);
                      }}
                      className="w-28 border border-charcoal/25 bg-ivory px-3 py-1.5 text-sm font-mono"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
