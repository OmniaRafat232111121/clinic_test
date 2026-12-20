"use client";

import { useEffect, useState } from "react";
import { CalendarCheck, CalendarDays, Clock, TrendingDown, TrendingUp, UserCheck } from "lucide-react";
import { api, withLang } from "@/lib/api";
import { formatSlot, keyOf, parseKey } from "@/lib/dates";
import { statusLabel } from "@/lib/i18n";
import type { ClinicStats, VisitStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useLocale } from "@/components/locale";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function StatsPanel({ clinicId, onError }: { clinicId: string; onError: (caught: unknown) => void }) {
  const { locale, t } = useLocale();
  const [loaded, setLoaded] = useState<{ key: string; stats: ClinicStats } | null>(null);
  const [pickedDay, setPickedDay] = useState("");
  const [pickedStatus, setPickedStatus] = useState<VisitStatus | "">("");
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
  const statuses = [...new Set(stats.bookings.map((row) => row.status))];
  const rows = stats.bookings.filter((row) => (!pickedDay || row.date === pickedDay) && (!pickedStatus || row.status === pickedStatus));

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
                  const picked = day.date === pickedDay;
                  return (
                    <button
                      key={day.date}
                      type="button"
                      aria-pressed={picked}
                      onClick={() => setPickedDay(picked ? "" : day.date)}
                      className={cn(
                        "flex h-full flex-1 flex-col items-center justify-end gap-2 rounded-xl pt-2 transition-colors hover:bg-muted/70",
                        picked && "bg-muted ring-2 ring-primary/30",
                      )}
                    >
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
                      <span className={cn("pb-1 text-xs", today ? "font-bold text-primary" : "text-muted-foreground")}>{shortDay(day.date)}</span>
                    </button>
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

      <Card className="shadow-sm">
        <CardHeader className="border-b">
          <CardTitle className="text-lg font-bold">{t.statsDetails}</CardTitle>
          <CardDescription>{t.statsDetailsHint}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="flex flex-wrap gap-2">
            <Pill active={!pickedDay} onClick={() => setPickedDay("")}>{t.statsAllDays}</Pill>
            {stats.days.map((day) => (
              <Pill key={day.date} active={pickedDay === day.date} onClick={() => setPickedDay(day.date)}>
                {`${shortDay(day.date)} ${shortDate(day.date)} · ${day.booked}`}
              </Pill>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Pill active={!pickedStatus} onClick={() => setPickedStatus("")}>{t.statsAllStatuses}</Pill>
            {statuses.map((status) => (
              <Pill key={status} active={pickedStatus === status} onClick={() => setPickedStatus(status)}>
                {statusLabel[locale][status]}
              </Pill>
            ))}
          </div>
          <p className="text-sm font-semibold text-muted-foreground">{t.statsCount(rows.length)}</p>
          {rows.length ? (
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="bg-muted/60 text-xs text-muted-foreground">
                  <tr className="text-start">
                    {[t.statsColDay, t.statsColTime, t.patient, t.serviceLabel, t.doctor, t.priceLabel, t.statsColStatus].map((label) => (
                      <th key={label} className="px-3 py-2.5 text-start font-semibold">{label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={`${row.date}-${row.id || row.time}-${row.name}`} className="border-t transition-colors hover:bg-muted/40">
                      <td className="px-3 py-2.5 whitespace-nowrap">{`${shortDay(row.date)} ${shortDate(row.date)}`}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap font-semibold">{formatSlot(row.time, locale)}</td>
                      <td className="px-3 py-2.5">
                        <p className="font-semibold">{row.name}</p>
                        <p dir="ltr" className="font-latin text-xs text-muted-foreground rtl:text-right">{row.phone}</p>
                      </td>
                      <td className="px-3 py-2.5">{row.serviceName}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap">{row.doctorName}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap">{row.price}</td>
                      <td className="px-3 py-2.5">
                        <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap", statusTone[row.status])}>
                          {statusLabel[locale][row.status]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="rounded-xl border border-dashed py-8 text-center text-sm text-muted-foreground">{t.statsNoMatch}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

const statusTone: Record<VisitStatus, string> = {
  new: "bg-primary/10 text-primary",
  confirmed: "bg-sky-50 text-sky-700",
  waiting: "bg-amber-50 text-amber-700",
  arrived: "bg-emerald-50 text-emerald-700",
  missed: "bg-red-50 text-red-700",
  cancelled: "bg-muted text-muted-foreground line-through",
};

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
        active ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:border-primary/40 hover:text-primary",
      )}
    >
      {children}
    </button>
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
