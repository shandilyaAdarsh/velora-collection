import Link from "next/link";
import { Compass } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="bg-midnight-deep text-mist border-t border-cyan/15 atlas-grid-bg">
      <div className="mx-auto max-w-[1520px] px-5 md:px-10 pt-20 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-16 border-b border-cyan/15">
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center border border-cyan/50 text-cyan">
                <Compass className="h-4 w-4" />
              </span>
              <div>
                <p className="font-display text-2xl font-semibold tracking-[0.14em] text-mist">
                  VELORA
                </p>
                <p className="font-mono text-[9px] uppercase tracking-[0.34em] text-cyan">
                  The Living Atlas
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-mist max-w-sm leading-relaxed">
              An interactive travel and hospitality discovery platform charting four
              fictional concept sanctuaries across volcanic cliffs, cloud forests,
              coral lagoons, and alpine thermal ridges.
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-coral">
              Demo Showcase · Fictional Destinations & Simulated Inventory
            </p>
          </div>

          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.26em] text-cyan">
              Coordinates
            </h3>
            <ul className="space-y-2.5 text-sm text-mist/80">
              <li><Link href="/destinations/solmara" className="hover:text-cyan transition-colors">Solmara · 37.2° N</Link></li>
              <li><Link href="/destinations/kaelen" className="hover:text-cyan transition-colors">Kaelen · 8.3° S</Link></li>
              <li><Link href="/destinations/veyra" className="hover:text-cyan transition-colors">Veyra · 4.1° N</Link></li>
              <li><Link href="/destinations/orenna" className="hover:text-cyan transition-colors">Orenna · 46.7° N</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.26em] text-cyan">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-mist/80">
              <li><Link href="/destinations" className="hover:text-cyan transition-colors">All Destinations</Link></li>
              <li><Link href="/stays" className="hover:text-cyan transition-colors">Stays & Quarters</Link></li>
              <li><Link href="/experiences" className="hover:text-cyan transition-colors">Experiences</Link></li>
              <li><Link href="/dining" className="hover:text-cyan transition-colors">Dining</Link></li>
              <li><Link href="/wellness" className="hover:text-cyan transition-colors">Wellness</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.26em] text-cyan">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm text-mist/80">
              <li><Link href="/booking" className="hover:text-cyan transition-colors">Booking Portal</Link></li>
              <li><Link href="/journal" className="hover:text-cyan transition-colors">Field Journal</Link></li>
              <li><Link href="/enquire" className="hover:text-cyan transition-colors">Private Enquiries</Link></li>
              <li><Link href="/account" className="hover:text-cyan transition-colors">Guest Account</Link></li>
              <li><Link href="/admin" className="hover:text-cyan transition-colors">Operations Console</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-mist">
          <span>© 2026 VELORA · The world is your way out.</span>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-cyan transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-cyan transition-colors">Terms</Link>
            <Link href="/contact" className="hover:text-cyan transition-colors">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
