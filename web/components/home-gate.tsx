"use client";

import { useEffect, useState } from "react";
import { BookingApp } from "@/components/booking-app";
import { Landing } from "@/components/landing";

export function HomeGate() {
  const [clinic, setClinic] = useState<string | null>(null);

  useEffect(() => {
    setClinic(new URLSearchParams(window.location.search).get("clinic") ?? "");
  }, []);

  if (clinic === null) return <div className="h-1 w-full bg-brand" />;
  if (clinic) return <BookingApp />;
  return <Landing />;
}
