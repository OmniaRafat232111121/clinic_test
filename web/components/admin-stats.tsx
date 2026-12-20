"use client";

import { useEffect, useState } from "react";
import { CalendarCheck, CalendarDays, Clock, TrendingDown, TrendingUp, UserCheck } from "lucide-react";
import { api, withLang } from "@/lib/api";
import { keyOf, parseKey } from "@/lib/dates";
import type { ClinicStats } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useLocale } from "@/components/locale";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function StatsPanel({ clinicId, onError }: { clinicId: string; onError: (caught: unknown) => void }) {
  const { locale, t } = useLocale();
  const [loaded, setLoaded] = useState<{ key: string; stats: ClinicStats } | null>(null);
  const key = `${clinicId}|${locale}`;

  useEffect(() => {
    let active = true;
    api<ClinicStats>(`${withLang(`/api/specialties/${clinicId}/stats`, locale)}&date=${keyOf(new Date())}`)
      .then((next) => {
        if (active) setLoaded({ key: `${clinicId}|${locale}`, stats: next });
      })
      .catch(onError);
    return () => {
      active = false;
    };
  }, [clinicId, locale]);

  const stats = loaded?.key === key ? loaded.stats : null;
  if (!stats) {
    return (
      <div className="grid gap-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-28" />)}
        </div>
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  const intl = locale === "ar" ? "ar-EG" : "en-GB";
  const shortDay = (key: string) => new Intl.DateTimeFormat(intl, { weekday: "short" }).format(parseKey(key));
  const shortDate = (key: string) => new Intl.DateTimeFormat(intl, { day: "numeric", month: "short" }).format(parseKey(key));
  const diff = stats.week.booked - stats.week.previous;
  const peak = Math.max(1, ...stats.days.map((day) => day.booked));
  const topService = Math.max(1, ...stats.services.map((service) => service.count));
  const topDoctor = Math.max(1, ...stats.doctors.map((doctor) => doctor.count));

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi icon={<CalendarDays />} label={t.statsToday} value={stats.today.booked} note={t.statsMarked(stats.today.arrived, stats.today.missed)} />
        <Kpi
          icon={<CalendarCheck />}
          label={t.statsWeek}
          value={stats.week.booked}
          note={t.statsVsLast(diff)}
          trend={diff > 0 ? "up" : diff < 0 ? "down" : undefined}
        />
        <Kpi
          icon={<UserCheck />}
          label={t.statsAttendance}
          value={stats.week.attendance === null ? "—" : `${stats.week.attendance}%`}
          note={stats.week.attendance === null ? t.statsNoAttendance : t.statsMarked(stats.week.arrived, stats.week.missed)}
        />
        <Kpi icon={<Clock />} label={t.statsPending} value={stats.today.pending} note={shortDate(stats.date)} />
      </div>

      <Card className="shadow-sm">
        <CardHeader className="border-b">
          <CardTitle className="text-lg font-bold">{t.statsDaily}</CardTitle>
          <CardDescription className="font-latin">
            {shortDate(stats.week.from)} – {shortDate(stats.week.to)}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {stats.week.booked ? (
            <>
              <div className="flex h-56 items-end gap-2 sm:gap-4">
                {stats.days.map((day) => {
                  const today = day.date === stats.date;
                  return (
                    <div key={day.date} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                      <span className={cn("font-latin text-sm font-bold", today ? "text-primary" : "text-muted-foreground")}>{day.booked}</span>
                      <div
                        className={cn(
                          "relative w-full max-w-14 overflow-hidden rounded-t-lg transition-all duration-500",
                          today ? "bg-primary/25" : "bg-primary/10",
                        )}
                        style={{ height: `${Math.max(4, (day.booked / peak) * 100)}%` }}
                      >
                        <div
                          className="absolute inset-x-0 bottom-0 rounded-t-lg bg-primary"
                          style={{ height: day.booked ? `${(day.arrived / day.booked) * 100}%` : 0 }}
                        />
                      </div>
                      <span className={cn("text-xs", today ? "font-bold text-primary" : "text-muted-foreground")}>{shortDay(day.date)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
                <Legend className="bg-primary/15">{t.statsBookedLegend}</Legend>
                <Legend className="bg-primary">{t.statsArrivedLegend}</Legend>
              </div>
            </>
          ) : (
            <p className="py-10 text-center text-sm text-muted-foreground">{t.statsEmpty}</p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Ranking title={t.statsServices} rows={stats.services} top={topService} />
        <Ranking title={t.statsDoctors} rows={stats.doctors} top={topDoctor} />
      </div>
    </div>
  );
}

function Kpi({ icon, label, value, note, trend }: { icon: React.ReactNode; label: string; value: string | number; note: string; trend?: "up" | "down" }) {
  return (
    <Card size="sm" className="shadow-sm">
      <CardContent className="grid gap-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-muted-foreground sm:text-sm">{label}</p>
          <div className="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary [&_svg]:size-4">{icon}</div>
        </div>
        <p className="font-latin text-3xl font-bold leading-none">{value}</p>
        <p
          className={cn(
            "flex items-center gap-1 text-[11px] leading-tight sm:text-xs",
            trend === "up" ? "text-emerald-600" : trend === "down" ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {trend === "up" ? <TrendingUp className="size-3.5 shrink-0" /> : trend === "down" ? <TrendingDown className="size-3.5 shrink-0" /> : null}
          {note}
        </p>
      </CardContent>
    </Card>
  );
}

function Ranking({ title, rows, top }: { title: string; rows: { id: string; name: string; count: number }[]; top: number }) {
  return (
    <Card className="shadow-sm">
      <CardHeader className="border-b">
        <CardTitle className="text-lg font-bold">{title}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        {rows.map((row) => (
          <div key={row.id} className="grid gap-1.5">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="truncate font-semibold">{row.name}</span>
              <span className="font-latin font-bold text-muted-foreground">{row.count}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${(row.count / top) * 100}%` }} />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function Legend({ className, children }: { className: string; children: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("size-3 rounded-sm", className)} />
      {children}
    </span>
  );
}
