import { Suspense } from "react";
import { AdminApp } from "@/components/admin-app";

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="h-1 w-full bg-brand" aria-hidden="true" />}>
      <AdminApp />
    </Suspense>
  );
}
