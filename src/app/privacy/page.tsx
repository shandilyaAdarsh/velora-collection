export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <div className="bg-ivory text-charcoal pt-32 pb-28">
      <div className="mx-auto max-w-[820px] px-6 md:px-10 space-y-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-bronze">Legal</p>
        <h1 className="font-serif text-5xl font-light text-forest">Privacy Policy</h1>
        <p className="text-sm text-charcoal/78 leading-[1.85]">
          Velora Collection is a fictional luxury hospitality digital flagship built
          for demonstration purposes. When Supabase credentials are omitted, guest
          profiles, demo booking requests, and enquiries are persisted strictly in
          a local demo database file (<code>.data/velora-db.json</code>) on the
          host server. When configured with Supabase PostgreSQL and Auth, records
          are governed by Row Level Security policies restricting profile and
          booking access to the authenticated owner and authorized admins.
        </p>
        <p className="text-sm text-charcoal/78 leading-[1.85]">
          No payment card details are requested or processed anywhere on this site.
        </p>
      </div>
    </div>
  );
}
