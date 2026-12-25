# VELORA COLLECTION

**"STAY SOMEWHERE EXTRAORDINARY."**

A luxury hospitality digital flagship built with **Next.js App Router**, **React**, **TypeScript (strict)**, **Tailwind CSS v4**, **Three.js / React Three Fiber / Drei**, **GSAP + ScrollTrigger**, **Motion**, **Lenis**, **Supabase PostgreSQL & Auth** (with seamless local persistent demo database fallback), **Zod**, **Recharts**, and **Playwright**.

> **Note:** All destinations (*Solmara*, *Kaelen*, *Veyra*, *Orenna*), properties, rates, and inventory counts are **fictional concept sanctuaries** and **simulated demo records**.

## Features

- **Real-Time 3D Architectural Hero**: Procedural cantilevered villa with travertine stone, dark-bronze mullions, warm interior lighting, animated Fresnel/ripple GLSL infinity pool, swaying coastal foliage, atmospheric golden-hour sky dome, pointer-responsive parallax, and scroll-driven camera fly-in.
- **Interactive 3D Villa Pavilion Explorer**: Orbitable 3D study with **Day / Dusk / Night** lighting modes and clickable architectural feature hotspots with smooth camera glides.
- **Interactive 3D Sanctuary Globe Atlas**: Geodesic concept map on `/destinations`.
- **Full Editorial Routes**: `/`, `/destinations`, `/destinations/[slug]`, `/stays`, `/stays/[slug]`, `/experiences`, `/experiences/[slug]`, `/dining`, `/wellness`, `/journal`, `/journal/[slug]`, `/about`, `/contact`, `/enquire`, `/privacy`, `/terms`.
- **Functional Booking Workflow**: Global slide-over reservation drawer + dedicated `/booking` route with date validation, capacity check, simulated availability lookup, transparent estimated pricing, and database-backed persistence.
- **Guest Account & Auth**: `/login`, `/register`, `/account`, `/account/bookings` (including cancellation requests), `/account/profile`.
- **Protected Admin Dashboard**: `/admin` with Recharts revenue analytics, booking status management, enquiry triage, availability overrides, and live base-rate editing.

## Demo Credentials (Local Preview)

- **Guest**: `guest@veloracollection.demo` / `VeloraGuest2026!`
- **Admin**: `admin@veloracollection.demo` / `VeloraAdmin2026!`

## Running Locally

```bash
npm install
npm run dev
```

To connect **Supabase PostgreSQL & Auth**, copy `.env.example` to `.env.local`, populate the Supabase keys, and apply `supabase/migrations/0001_velora_schema.sql` and `supabase/seed.sql`.
