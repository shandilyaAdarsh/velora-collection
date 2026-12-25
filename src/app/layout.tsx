import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers/Providers";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { BookingDrawer } from "@/components/booking/BookingDrawer";
import { CustomCursor, PageTransition } from "@/components/motion/MotionSystem";
import { isSupabaseConfigured, readDb } from "@/lib/db";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "VELORA — The Living Atlas | The World Is Your Way Out",
    template: "%s | VELORA",
  },
  description:
    "An interactive digital expedition atlas exploring fictional atmospheric sanctuaries across volcanic cliffs, misty highlands, coral lagoons, and alpine thermal ridges.",
  openGraph: {
    title: "VELORA — The Living Atlas",
    description:
      "The world is your way out. Explore interactive destination maps, atmospheric stays, and curated expeditions.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const db = readDb();
  const isDemoMode = !isSupabaseConfigured();

  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-midnight text-mist antialiased selection:bg-cyan selection:text-midnight-deep">
        <Providers
          catalog={{
            destinations: db.destinations,
            properties: db.properties,
            roomTypes: db.roomTypes,
            ratePlans: db.ratePlans,
            isDemoMode,
          }}
        >
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:bg-coral focus:text-midnight-deep focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:tracking-[0.2em]"
          >
            Skip to main content
          </a>
          <SiteHeader />
          <PageTransition>
            <main id="main-content" className="min-h-screen">
              {children}
            </main>
          </PageTransition>
          <SiteFooter />
          <BookingDrawer />
          <CustomCursor />
        </Providers>
      </body>
    </html>
  );
}
