"use client";

import { useEffect, useRef, useState } from "react";
import { CreditCard, Printer, Receipt } from "lucide-react";
import { toast } from "sonner";
import { api, withLang } from "@/lib/api";
import { dayLabel, formatSlot, parseKey } from "@/lib/dates";
import type { BillingPlan, Invoice } from "@/lib/types";
import { useLocale } from "@/components/locale";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function InvoicesPanel({ clinicId, onError }: { clinicId: string; onError: (caught: unknown) => void }) {
  const { t, locale } = useLocale();
  const [invoices, setInvoices] = useState<Invoice[] | null>(null);
  const [open, setOpen] = useState<Invoice | null>(null);
  const reportError = useRef(onError);

  useEffect(() => {
    reportError.current = onError;
  });

  useEffect(() => {
    api<{ invoices: Invoice[] }>(`/api/specialties/${clinicId}/invoices`)
      .then((payload) => setInvoices(payload.invoices))
      .catch((caught) => reportError.current(caught));
  }, [clinicId]);

  if (!invoices) return <Skeleton className="h-80 w-full" />;
  const payText = (pay: Invoice["pay"]) => (pay === "paid" ? t.payPaid : pay === "deposit" ? t.payDeposit : t.payDue);

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[1fr_320px]">
      <Card className="shadow-sm">
        <CardHeader className="border-b">
          <CardTitle className="text-lg font-bold">{t.invoicesTab}</CardTitle>
          <CardDescription>{t.invoicesHint}</CardDescription>
        </CardHeader>
        <CardContent>
          {invoices.length ? (
            <ul className="grid gap-2">
              {invoices.map((invoice) => (
                <li key={invoice.id}>
                  <button
                    type="button"
                    onClick={() => setOpen(invoice)}
                    className="flex w-full items-center gap-3 rounded-xl border p-3 text-start hover:bg-muted/60"
                  >
                    <div className="flex size-10 items-center justify-center rounded-full bg-secondary text-primary">
                      <Receipt className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{invoice.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        <span className="font-latin">{invoice.number}</span>
                        <span className="mx-1.5">·</span>
                        {invoice.serviceName}
                      </p>
                    </div>
                    <div className="text-end">
                      <p className="font-bold">{invoice.amount}</p>
                      <p className="text-xs text-muted-foreground">{payText(invoice.pay)}</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-10 text-center text-sm text-muted-foreground">{t.invoicesEmpty}</p>
          )}
        </CardContent>
      </Card>

      {open ? (
        <Card className="shadow-sm print:shadow-none">
          <CardHeader className="border-b">
            <CardTitle className="text-lg font-bold">{t.receipt}</CardTitle>
            <CardDescription className="font-latin">{open.number}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm">
            <p className="text-base font-bold">{open.name}</p>
            <p className="text-muted-foreground">{open.serviceName}</p>
            <p className="text-muted-foreground">{dayLabel(parseKey(open.dateKey), locale)} · {formatSlot(open.time, locale)}</p>
            {open.phone ? <p className="font-latin" dir="ltr">{open.phone}</p> : null}
            <div className="mt-2 flex items-center justify-between border-t border-dashed pt-3">
              <b>{open.amount}</b>
              <Badge variant="secondary">{payText(open.pay)}</Badge>
            </div>
            <Button variant="outline" className="mt-2" onClick={() => window.print()}>
              <Printer />
              {t.printInvoice}
            </Button>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

export function PlanPanel({ clinicId, canChange, onError }: { clinicId: string; canChange: boolean; onError: (caught: unknown) => void }) {
  const { t, locale } = useLocale();
  const [billing, setBilling] = useState<BillingPlan | null>(null);
  const reportError = useRef(onError);

  useEffect(() => {
    reportError.current = onError;
  });

  useEffect(() => {
    api<BillingPlan>(withLang(`/api/specialties/${clinicId}/billing`, locale))
      .then(setBilling)
      .catch((caught) => reportError.current(caught));
  }, [clinicId, locale]);

  async function choose(plan: string) {
    if (!billing || plan === billing.plan) return;
    try {
      setBilling(await api<BillingPlan>(withLang(`/api/orgs/${billing.orgId}/plan`, locale), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, lang: locale }),
      }));
      toast.success(t.planSaved);
    } catch (caught) {
      onError(caught);
    }
  }

  if (!billing) return <Skeleton className="h-80 w-full" />;

  return (
    <div className="grid gap-4">
      <Card className="shadow-sm">
        <CardHeader className="border-b">
          <CardTitle className="flex items-center gap-2 text-lg font-bold">
            <CreditCard className="size-5 text-primary" />
            {t.planTab}
          </CardTitle>
          <CardDescription>{t.planHint}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-2">
          <p className="text-sm text-muted-foreground">{billing.orgName}</p>
          <p className="text-2xl font-bold">{billing.planName}</p>
          <p className="text-sm text-muted-foreground">{t.planUsage(billing.usage.clinics, billing.usage.bookings)}</p>
          <p className="text-sm">{billing.sms ? t.planSmsYes : t.planSmsNo}</p>
        </CardContent>
      </Card>

      <div className="grid gap-3 md:grid-cols-3">
        {billing.plans.map((plan) => (
          <Card key={plan.id} className={plan.id === billing.plan ? "border-primary shadow-sm" : "shadow-sm"}>
            <CardHeader>
              <CardTitle className="text-base font-bold">{plan.name}</CardTitle>
              <CardDescription>
                {t.planLimit(plan.clinics)} {locale === "ar" ? "فروع" : "branches"}
                {" · "}
                {t.planLimit(plan.doctors)} {locale === "ar" ? "دكاترة" : "doctors"}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-2 text-sm">
              <p>{t.planLimit(plan.bookings)} {locale === "ar" ? "حجز في الشهر" : "bookings / month"}</p>
              <p>{plan.sms ? t.planSmsYes : t.planSmsNo}</p>
              {canChange ? (
                <Button className="mt-2" variant={plan.id === billing.plan ? "secondary" : "default"} onClick={() => void choose(plan.id)}>
                  {plan.id === billing.plan ? t.planCurrent : t.choosePlan}
                </Button>
              ) : null}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
