"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { useVelora } from "@/components/providers/Providers";

export function EnquiryForm({ defaultType = "general" }: { defaultType?: string }) {
  const { catalog } = useVelora();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [destinationSlug, setDestinationSlug] = useState("");
  const [enquiryType, setEnquiryType] = useState(defaultType);
  const [preferredDates, setPreferredDates] = useState("");
  const [guests, setGuests] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone: phone || undefined,
          destinationSlug: destinationSlug || undefined,
          enquiryType,
          preferredDates: preferredDates || undefined,
          guests: guests ? Number(guests) : undefined,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Please verify all fields.");
        return;
      }
      setSent(true);
    } catch {
      setError("Network error while sending enquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="border border-gold/40 bg-ivory-light p-10 space-y-4">
        <CheckCircle2 className="h-8 w-8 text-bronze" />
        <h3 className="font-serif text-3xl font-light text-forest">
          Enquiry Received
        </h3>
        <p className="text-sm text-charcoal/75 leading-relaxed">
          Thank you, {name}. Your private enquiry has been saved to our concierge
          ledger and is visible inside the management console.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6 bg-ivory-light border border-charcoal/12 p-8 md:p-10">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="block font-mono text-[10px] uppercase tracking-[0.22em] text-charcoal/65 mb-2">
            Full Name *
          </label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm focus:border-bronze focus:outline-none"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase tracking-[0.22em] text-charcoal/65 mb-2">
            Email Address *
          </label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm focus:border-bronze focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="block font-mono text-[10px] uppercase tracking-[0.22em] text-charcoal/65 mb-2">
            Enquiry Type
          </label>
          <select
            value={enquiryType}
            onChange={(e) => setEnquiryType(e.target.value)}
            className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm text-forest focus:border-bronze focus:outline-none"
          >
            <option value="general">General Concierge</option>
            <option value="bespoke">Bespoke Itinerary</option>
            <option value="private_buyout">Private Sanctuary Buyout</option>
            <option value="wellness">Wellness Immersion</option>
            <option value="wedding">Intimate Celebration</option>
            <option value="press">Press & Editorial</option>
          </select>
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase tracking-[0.22em] text-charcoal/65 mb-2">
            Sanctuary of Interest
          </label>
          <select
            value={destinationSlug}
            onChange={(e) => setDestinationSlug(e.target.value)}
            className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm text-forest focus:border-bronze focus:outline-none"
          >
            <option value="">Undecided / Whole Collection</option>
            {catalog.destinations.map((d) => (
              <option key={d.id} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div>
          <label className="block font-mono text-[10px] uppercase tracking-[0.22em] text-charcoal/65 mb-2">
            Phone
          </label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm focus:border-bronze focus:outline-none"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase tracking-[0.22em] text-charcoal/65 mb-2">
            Preferred Season / Dates
          </label>
          <input
            value={preferredDates}
            onChange={(e) => setPreferredDates(e.target.value)}
            placeholder="e.g. October 2027"
            className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm focus:border-bronze focus:outline-none"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase tracking-[0.22em] text-charcoal/65 mb-2">
            Guests
          </label>
          <input
            type="number"
            min={1}
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm focus:border-bronze focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block font-mono text-[10px] uppercase tracking-[0.22em] text-charcoal/65 mb-2">
          Your Message *
        </label>
        <textarea
          required
          minLength={10}
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about the atmosphere, dates, or architectural retreat you envision..."
          className="w-full border border-charcoal/20 bg-ivory p-3.5 text-sm focus:border-bronze focus:outline-none resize-none"
        />
      </div>

      {error && (
        <p className="text-xs text-red-800 bg-red-50 border border-red-200 px-3 py-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto bg-forest text-ivory px-9 py-4 font-mono text-[11px] uppercase tracking-[0.24em] hover:bg-forest-soft disabled:opacity-45 transition-colors cursor-pointer"
      >
        {submitting ? "Sending…" : "Submit Private Enquiry"}
      </button>
    </form>
  );
}
