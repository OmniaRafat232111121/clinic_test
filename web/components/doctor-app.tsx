"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Check, LogOut, MapPin, Phone, Stethoscope, X } from "lucide-react";
import { toast } from "sonner";
import { api, withLang, type StaffUser } from "@/lib/api";
import { dayLabel, formatSlot, keyOf, parseKey, upcomingDays, weekdayName } from "@/lib/dates";
import { statusLabel } from "@/lib/i18n";
import type { DayView } from "@/lib/types";
import { cn } from "@/lib/utils";
import { codeOf } from "@/components/admin-fields";
import { Logo } from "@/components/logo";
import { useLocale } from "@/components/locale";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";

type DoctorPayload = {
  clinic: { id: string; kind: "fixed" | "field"; label: string; name: string; closedWeekday: number; stops: { date: string; place: string; area: string }[] };
  doctor: { id: string; name: string; offWeekdays: number[] };
  day: DayView | null;
};

export function DoctorApp({ user, onLogout }: { user: StaffUser; onLogout: () => void }) {
  const { locale, setLocale, t, ready } = useLocale();
  const [data, setData] = useState<DoctorPayload | null>(null);
  const [dateKey, setDateKey] = useState("");
  const [days, setDays] = useState<Date[]>([]);

  useEffect(() => {
    setDateKey(keyOf(new Date()));
    setDays(upcomingDays());
  }, []);

  async function load(nextDate = dateKey) {
    const next = await api<DoctorPayload>(withLang(`/api/me/day?date=${nextDate}`, locale));
    const stopDates = next.clinic.stops.map((stop) => stop.date);
    if (next.clinic.kind === "field" && stopDates.length && !stopDates.includes(nextDate)) {
      setDateKey(stopDates[0]);
      return load(stopDates[0]);
    }
    setData(next);
  }

  const fail = (caught: unknown) => toast.error(t.errors[codeOf(caught)] || t.errors.request_failed);

  useEffect(() => {
    if (!ready || !dateKey) return;
    void load().catch(fail);
  }, [ready, locale, dateKey]);

  async function mark(id: string, status: "arrived" | "missed") {
    if (!data) return;
    try {
      await api(`/api/specialties/${data.clinic.id}/bookings/${id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      await load();
    } catch (caught) {
      fail(caught);
    }
  }

  const isField = data?.clinic.kind === "field";
  const visits = (data?.day?.appointments ?? []).filter((item) => item.status !== "cancelled");
  const isOff = (date: Date) => date.getDay() === data?.clinic.closedWeekday || Boolean(data?.doctor.offWeekdays.includes(date.getDay()));

  return (
    <div className="min-h-screen bg-muted/60 text-foreground">
      <Toaster position="top-center" dir={locale === "ar" ? "rtl" : "ltr"} richColors />
      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <a href="/" className="text-xl"><Logo /></a>
            <Separator orientation="vertical" className="h-8" />
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-sm font-bold">
                <Stethoscope className="size-4 text-primary" />
                {data?.doctor.name || user.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">{data?.clinic.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border bg-muted p-0.5">
              {(["ar", "en"] as const).map((lang) => (
                <Button key={lang} size="sm" variant={locale === lang ? "default" : "ghost"} onClick={() => setLocale(lang)} className="h-7 px-3">
                  {lang === "ar" ? "عربي" : "EN"}
                </Button>
              ))}
            </div>
            <Button variant="outline" size="sm" className="h-8" onClick={onLogout}>
              <LogOut />
              <span className="hidden sm:inline">{t.adminLogout}</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-4xl gap-5 px-4 py-6 sm:px-6">
        {!data ? (
          <div className="grid gap-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-72 w-full" />
          </div>
        ) : (
          <>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold">{t.myAppointments}</h1>
                <Badge variant="secondary">{data.clinic.label}</Badge>
                <Badge variant="outline">{visits.length}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{t.myAppointmentsHint}</p>
            </div>

            <Card className="shadow-sm">
              <CardHeader className="border-b">
                <CardTitle className="text-lg font-bold">{dateKey ? dayLabel(parseKey(dateKey), locale) : ""}</CardTitle>
                {isField && data.day?.place ? (
                  <CardDescription className="flex items-center gap-1">
                    <MapPin className="size-3.5" />
                    {data.day.place}
                  </CardDescription>
                ) : null}
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {isField
                    ? data.clinic.stops.map((stop) => {
                        const active = stop.date === dateKey;
                        const date = parseKey(stop.date);
                        return (
                          <button
                            key={stop.date}
                            type="button"
                            onClick={() => setDateKey(stop.date)}
                            className={cn(
                              "flex min-w-40 shrink-0 items-center gap-3 rounded-xl border px-3 py-2 text-start transition-colors",
                              active ? "border-primary bg-primary text-primary-foreground shadow-sm" : "bg-background hover:bg-muted",
                            )}
                          >
                            <span className="flex flex-col items-center">
                              <span className={cn("text-[11px]", active ? "text-primary-foreground/80" : "text-muted-foreground")}>{weekdayName(date, locale)}</span>
                              <strong className="font-latin text-xl leading-tight">{date.getDate()}</strong>
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-semibold">{stop.place}</span>
                              <span className={cn("text-xs", active ? "text-primary-foreground/80" : "text-muted-foreground")}>{stop.area}</span>
                            </span>
                          </button>
                        );
                      })
                    : days.map((date) => {
                        const key = keyOf(date);
                        const active = key === dateKey;
                        const off = isOff(date);
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setDateKey(key)}
                            className={cn(
                              "flex min-w-16 shrink-0 flex-col items-center rounded-xl border px-3 py-2 transition-colors",
                              active ? "border-primary bg-primary text-primary-foreground shadow-sm" : "bg-background hover:bg-muted",
                              off && !active && "border-dashed opacity-60",
                            )}
                          >
                            <span className={cn("text-xs", active ? "text-primary-foreground/80" : "text-muted-foreground")}>{off ? t.off : weekdayName(date, locale)}</span>
                            <strong className="font-latin text-xl leading-tight">{date.getDate()}</strong>
                          </button>
                        );
                      })}
                </div>

                <Separator />

                {visits.length ? (
                  <ul className="grid gap-2">
                    {visits.map((visit) => (
                      <li key={visit.id || visit.time} className="flex flex-wrap items-center gap-3 rounded-xl border bg-background p-3">
                        <div className="flex h-12 min-w-16 items-center justify-center rounded-lg bg-secondary px-2 text-sm font-bold text-secondary-foreground">
                          {formatSlot(visit.time, locale)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="flex flex-wrap items-center gap-2 font-semibold">
                            {visit.name}
                            <Badge variant={visit.status === "arrived" ? "default" : visit.status === "missed" ? "destructive" : "outline"}>
                              {statusLabel[locale][visit.status]}
                            </Badge>
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {visit.serviceName}
                            {visit.phone ? (
                              <>
                                <span className="mx-1.5">·</span>
                                <Phone className="me-1 inline size-3" />
                                <span className="font-latin" dir="ltr">{visit.phone}</span>
                              </>
                            ) : null}
                          </p>
                        </div>
                        {visit.id ? (
                          <div className="flex gap-1.5">
                            <Button size="sm" variant={visit.status === "arrived" ? "default" : "outline"} onClick={() => void mark(visit.id, "arrived")}>
                              <Check />
                              {t.arrived}
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => void mark(visit.id, "missed")}>
                              <X />
                              {t.missed}
                            </Button>
                          </div>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed py-10 text-center text-sm text-muted-foreground">
                    <CalendarDays className="size-6" />
                    {data.day?.closed ? t.doctorDayOff : t.noAppointments}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  );
}
