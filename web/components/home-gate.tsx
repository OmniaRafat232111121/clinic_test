"use client";

import { useEffect, useState } from "react";
import { Landing } from "@/components/landing";

export function HomeGate() {
  const [redirecting, setRedirecting] = useState(true);

  useEffect(() => {
    const clinic = new URLSearchParams(window.location.search).get("clinic");
    if (clinic) {
      window.location.replace(`/clinics/${clinic}`);
      return;
    }
    setRedirecting(false);
  }, []);

  if (redirecting) return <div className="h-1 w-full bg-brand" />;
  return <Landing />;
}
