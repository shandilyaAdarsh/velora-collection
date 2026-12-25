"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import { useVelora } from "@/components/providers/Providers";

export function ReserveRoomButton({
  destinationId,
  roomTypeId,
  fullWidth = false,
}: {
  destinationId: string;
  roomTypeId: string;
  fullWidth?: boolean;
}) {
  const { openBookingDrawer } = useVelora();
  return (
    <button
      type="button"
      onClick={() => openBookingDrawer({ destinationId, roomTypeId })}
      className={`inline-flex items-center justify-center gap-2 bg-coral hover:bg-coral-hover text-midnight-deep px-6 py-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.2em] transition-colors cursor-pointer ${
        fullWidth ? "w-full" : ""
      }`}
    >
      Request Dates <ArrowRight className="h-3.5 w-3.5" />
    </button>
  );
}
