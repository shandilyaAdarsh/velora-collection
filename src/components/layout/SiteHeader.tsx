"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Compass, Menu, X, ArrowUpRight, User } from "lucide-react";
import { useVelora } from "@/components/providers/Providers";
import { cn } from "@/lib/utils";

const PRIMARY_LINKS = [
  { label: "Atlas", href: "/#atlas", code: "01" },
  { label: "Destinations", href: "/destinations", code: "02" },
  { label: "Stays", href: "/stays", code: "03" },
  { label: "Experiences", href: "/experiences", code: "04" },
  { label: "Journal", href: "/journal", code: "05" },
];

const SECONDARY_LINKS = [
  { label: "Dining & Fire", href: "/dining" },
  { label: "Thermal Wellness", href: "/wellness" },
  { label: "About Velora", href: "/about" },
  { label: "Private Enquiries", href: "/enquire" },
  { label: "Contact", href: "/contact" },
  { label: "Admin Console", href: "/admin" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { user, openBookingDrawer } = useVelora();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-colors duration-300",
          scrolled || menuOpen
            ? "bg-midnight/95 backdrop-blur-md border-b border-cyan/15 py-3"
            : "bg-gradient-to-b from-midnight/85 via-midnight/40 to-transparent py-5"
        )}
      >
        <div className="mx-auto flex max-w-[1520px] items-center justify-between px-5 md:px-10">
          {/* Left-aligned Brand Wordmark — distinct from centered real-estate mastheads */}
          <Link
            href="/"
            className="flex items-center gap-3 group"
            aria-label="VELORA — The Living Atlas Home"
          >
            <span className="flex h-8 w-8 items-center justify-center border border-cyan/45 text-cyan group-hover:bg-cyan group-hover:text-midnight-deep transition-colors">
              <Compass className="h-4 w-4" />
            </span>
            <div className="flex flex-col leading-none">
              <span className="font-display text-lg md:text-xl font-semibold tracking-[0.14em] text-mist">
                VELORA
              </span>
              <span className="font-mono text-[8px] uppercase tracking-[0.32em] text-cyan mt-0.5">
                Living Atlas
              </span>
            </div>
          </Link>

          {/* Center Desktop Navigation */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-8">
            {PRIMARY_LINKS.map((link) => {
              const isActive = link.href !== "/#atlas" && pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "atlas-link font-mono text-[11px] uppercase tracking-[0.18em] transition-colors",
                    isActive ? "text-cyan" : "text-mist/80 hover:text-cyan"
                  )}
                >
                  <span className="text-[9px] text-cyan/55">{link.code}</span>
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-3 md:gap-5">
            <Link
              href={user ? "/account" : "/login"}
              aria-label={user ? "Guest Account" : "Sign In"}
              className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-mist/80 hover:text-cyan transition-colors"
            >
              <User className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{user ? "Account" : "Sign In"}</span>
            </Link>

            <button
              type="button"
              onClick={() => openBookingDrawer()}
              className="bg-coral hover:bg-coral-hover text-midnight-deep px-4 md:px-5 py-2.5 font-mono text-[10px] md:text-[11px] font-medium uppercase tracking-[0.18em] transition-colors cursor-pointer"
            >
              Book Stay
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="inline-flex h-9 w-9 items-center justify-center border border-mist/20 text-mist hover:border-cyan hover:text-cyan transition-colors cursor-pointer"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen Midnight Atlas Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 bg-midnight atlas-grid-bg text-mist overflow-y-auto pt-28 pb-12 px-6 md:px-14 flex flex-col justify-between"
          >
            <div className="mx-auto w-full max-w-[1440px] grid grid-cols-1 lg:grid-cols-12 gap-14 my-auto">
              <div className="lg:col-span-7 space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-cyan mb-6">
                  Navigation Index · Fictional Concept Atlas
                </p>
                {PRIMARY_LINKS.map((link, idx) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: -18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: 0.08 + idx * 0.045,
                      duration: 0.42,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className="group inline-flex items-baseline gap-5 font-display text-4xl sm:text-5xl md:text-6xl font-medium tracking-[-0.02em] text-mist hover:text-cyan transition-colors"
                    >
                      <span className="font-mono text-xs text-coral">{link.code}</span>
                      <span className="transition-transform duration-300 group-hover:translate-x-2">
                        {link.label}
                      </span>
                    </Link>
                  </motion.div>
                ))}
              </div>

              <div className="lg:col-span-5 lg:border-l lg:border-cyan/15 lg:pl-12 space-y-8">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-slate-mist mb-4">
                    Field Directory
                  </p>
                  <ul className="space-y-3">
                    {SECONDARY_LINKS.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          onClick={() => setMenuOpen(false)}
                          className="inline-flex items-center gap-2 text-sm text-mist/85 hover:text-cyan transition-colors"
                        >
                          {link.label}
                          <ArrowUpRight className="h-3.5 w-3.5 text-cyan/60" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border border-cyan/20 bg-ocean/45 p-6 space-y-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-cyan">
                    Expedition Desk
                  </p>
                  <p className="font-display text-2xl font-normal text-mist">
                    The world is your way out.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      openBookingDrawer();
                    }}
                    className="bg-coral hover:bg-coral-hover text-midnight-deep px-5 py-3 font-mono text-[11px] font-medium uppercase tracking-[0.2em] transition-colors cursor-pointer"
                  >
                    Check Simulated Dates
                  </button>
                </div>
              </div>
            </div>

            <div className="mx-auto w-full max-w-[1440px] pt-8 mt-8 border-t border-cyan/15 flex flex-col sm:flex-row justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-mist">
              <span>VELORA · The Living Atlas</span>
              <span>Simulated Demo Inventory · Fictional Concept Destinations</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
