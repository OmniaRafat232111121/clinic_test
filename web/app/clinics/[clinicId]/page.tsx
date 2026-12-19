"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { BookingApp } from "@/components/booking-app";

function ClinicRoute() {
  const params = useParams<{ clinicId: string }>();
  const clinicId = typeof params.clinicId === "string" ? params.clinicId : "";
  return <BookingApp clinicId={clinicId} />;
}

export default function ClinicPage() {
  return (
    <Suspense fallback={<div className="h-1 w-full bg-brand" aria-hidden="true" />}>
      <ClinicRoute />
    </Suspense>
  );
}
