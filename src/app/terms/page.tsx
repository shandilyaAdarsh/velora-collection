export const metadata = { title: "Terms of Use" };

export default function TermsPage() {
  return (
    <div className="bg-ivory text-charcoal pt-32 pb-28">
      <div className="mx-auto max-w-[820px] px-6 md:px-10 space-y-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-bronze">Legal</p>
        <h1 className="font-serif text-5xl font-light text-forest">Terms of Use</h1>
        <p className="text-sm text-charcoal/78 leading-[1.85]">
          All destinations (Solmara, Kaelen, Veyra, Orenna), architectural
          properties, nightly rates, and availability counts presented on Velora
          Collection are fictional concept records for interactive demonstration.
          Submitting a reservation request records a demo request only and does
          not create a confirmed real-world hotel reservation or financial obligation.
        </p>
      </div>
    </div>
  );
}
