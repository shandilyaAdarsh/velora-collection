"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Destination, Property, RatePlan, RoomType, UserProfile } from "@/lib/types";

interface CatalogSeed {
  destinations: Destination[];
  properties: Property[];
  roomTypes: RoomType[];
  ratePlans: RatePlan[];
  isDemoMode: boolean;
}

interface BookingDrawerState {
  isOpen: boolean;
  destinationId?: string;
  propertyId?: string;
  roomTypeId?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
}

interface VeloraContextValue {
  catalog: CatalogSeed;
  user: UserProfile | null;
  setUser: (u: UserProfile | null) => void;
  refreshUser: () => Promise<void>;
  drawer: BookingDrawerState;
  openBookingDrawer: (preset?: Omit<BookingDrawerState, "isOpen">) => void;
  closeBookingDrawer: () => void;
}

const VeloraContext = createContext<VeloraContextValue | null>(null);

export function useVelora() {
  const ctx = useContext(VeloraContext);
  if (!ctx) throw new Error("useVelora must be used inside Providers");
  return ctx;
}

/**
 * Ultra-lightweight context provider — zero Lenis, zero GSAP ticker overhead,
 * pure native scroll performance.
 */
export function Providers({
  children,
  catalog,
}: {
  children: React.ReactNode;
  catalog: CatalogSeed;
}) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [drawer, setDrawer] = useState<BookingDrawerState>({ isOpen: false });

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { user: UserProfile | null };
      setUser(data.user ?? null);
    } catch {
      // ignore offline
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const openBookingDrawer = useCallback(
    (preset?: Omit<BookingDrawerState, "isOpen">) => {
      setDrawer({ isOpen: true, ...preset });
    },
    []
  );

  const closeBookingDrawer = useCallback(() => {
    setDrawer((prev) => ({ ...prev, isOpen: false }));
  }, []);

  return (
    <VeloraContext.Provider
      value={{
        catalog,
        user,
        setUser,
        refreshUser,
        drawer,
        openBookingDrawer,
        closeBookingDrawer,
      }}
    >
      {children}
    </VeloraContext.Provider>
  );
}
