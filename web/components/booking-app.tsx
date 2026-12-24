"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  Ban,
  CalendarDays,
  ChartColumn,
  Check,
  ClipboardList,
  Clock,
  Hourglass,
  Lock,
  LockOpen,
  MapPin,
  MessageCircle,
  Moon,
  Phone,
  Printer,
  MessageSquare,
  Receipt,
  Save,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  StickyNote,
  Stethoscope,
  Sun,
  UserCheck,
  UserRound,
  UsersRound,
  UserX,
  Wallet,
} from "lucide-react";
import { ApiError, api, getAuth, signIn, withLang } from "@/lib/api";
import { dayLabel, formatSlot, keyOf, parseKey, upcomingDays, weekdayByIndex, weekdayName } from "@/lib/dates";
import { statusLabel } from "@/lib/i18n";
import { egyptianMobile, smsLink, whatsAppLink } from "@/lib/phone";
import type { Appointment, BookingResult, ClinicBoard, DayView, Invoice, MessageLog, ReminderItem, Screen, Specialty, SpecialtyListItem, VisitStatus } from "@/lib/types";
import { btn, chip, segment, segmentGroup, tile } from "@/lib/buttons";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/logo";
import { useLocale } from "@/components/locale";

export function BookingApp({ clinicId = "" }: { clinicId?: string }) {
  const { locale, setLocale, t, ready } = useLocale();
  const [screen, setScreen] = useState<Screen>("loading");
  const [specialties, setSpecialties] = useState<SpecialtyListItem[]>([]);
  const [spec, setSpec] = useState<Specialty | null>(null);
  const [serviceId, setServiceId] = useState<string | null>(null);
  const [dateKey, setDateKey] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [errorCode, setErrorCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [day, setDay] = useState<DayView | null>(null);
  const [linkCopied, setLinkCopied] = useState("");
  const [bookingId, setBookingId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [waitMode, setWaitMode] = useState(false);
  const [board, setBoard] = useState<ClinicBoard | null>(null);
  const [deskInput, setDeskInput] = useState("");
  const [deskUser, setDeskUser] = useState("");
  const [repeatSeries, setRepeatSeries] = useState(false);
  const [seriesCount, setSeriesCount] = useState(1);
  const [patientQuery, setPatientQuery] = useState("");
  const [patientHits, setPatientHits] = useState<{ phone: string; name: string; note: string }[]>([]);
  const [receipt, setReceipt] = useState<Appointment | null>(null);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [messages, setMessages] = useState<MessageLog[]>([]);
  const [staffTab, setStaffTab] = useState<"day" | "reminders" | "invoices" | "patients" | "report" | "settings" | "admin">("day");
  const [settingsSaved, setSettingsSaved] = useState(false);
  const specialtyId = spec?.id;

  useEffect(() => {
    if (!ready || clinicId) return;
    let active = true;
    api<SpecialtyListItem[]>(withLang("/api/specialties", locale))
      .then((items) => {
        if (!active) return;
        setSpecialties(items.filter((item) => item.kind !== "field"));
        setScreen((current) => (current === "loading" || current === "offline" ? "specialties" : current));
      })
      .catch(() => {
        if (active) setScreen("offline");
      });
    return () => {
      active = false;
    };
  }, [locale, ready, clinicId]);

  useEffect(() => {
    if (!ready || !clinicId) return;
    let active = true;
    api<Specialty>(withLang(`/api/specialties/${clinicId}`, locale))
      .then((next) => {
        if (!active) return;
        setSpec(next);
        setServiceId((current) => current ?? next.services[0]?.id ?? null);
        setScreen((current) =>
          current === "loading" || current === "offline" ? (next.kind === "field" ? "stops" : "services") : current,
        );
      })
      .catch((caught) => {
        if (!active) return;
        setErrorCode(codeOf(caught));
        setScreen("offline");
      });
    return () => {
      active = false;
    };
  }, [ready, clinicId, locale]);

  useEffect(() => {
    if (!ready || !specialtyId) return;
    let active = true;
    api<Specialty>(withLang(`/api/specialties/${specialtyId}`, locale))
      .then((next) => {
        if (active) setSpec(next);
      })
      .catch((caught) => {
        if (active) setErrorCode(codeOf(caught));
      });
    return () => {
      active = false;
    };
  }, [locale, ready, specialtyId]);

  useEffect(() => {
    if (!ready || !specialtyId || !dateKey) return;
    if (screen !== "time" && screen !== "staff" && screen !== "details" && screen !== "done") return;
    let active = true;
    const path = withLang(`/api/specialties/${specialtyId}/days/${dateKey}`, locale);
    const doctor = doctorId ? `&doctor=${encodeURIComponent(doctorId)}` : "";
    api<DayView>(`${path}${doctor}`)
      .then((next) => {
        if (active) setDay(next);
      })
      .catch((caught) => {
        if (active) setErrorCode(codeOf(caught));
      });
    return () => {
      active = false;
    };
  }, [locale, ready, specialtyId, dateKey, screen, doctorId]);

  function go(next: Screen) {
    setErrorCode("");
    setCopied(false);
    setScreen(next);
  }

  function closed(date: Date) {
    if (!spec) return false;
    if (date.getDay() === spec.closedWeekday) return true;
    return spec.doctors?.find((doctor) => doctor.id === doctorId)?.offWeekdays?.includes(date.getDay()) ?? false;
  }

  function report(caught: unknown) {
    setErrorCode(codeOf(caught));
  }

  function chooseSpecialty(id: string) {
    window.location.assign(`/clinics/${id}`);
  }

  function staffAccess(id = spec?.id) {
    const user = getAuth()?.user;
    if (!user || !id) return false;
    return user.role === "owner" || (user.role === "manager" && user.clinicId === id);
  }

  function dayPath(id: string, key: string) {
    const path = withLang(`/api/specialties/${id}/days/${key}`, locale);
    const doctor = doctorId ? `&doctor=${encodeURIComponent(doctorId)}` : "";
    return `${path}${doctor}`;
  }

  async function loadReminders(id: string) {
    if (!staffAccess(id)) {
      setReminders([]);
      return;
    }
    const next = await api<ReminderItem[]>(withLang(`/api/specialties/${id}/reminders`, locale));
    setReminders(next);
    const logged = await api<{ messages: MessageLog[] }>(`/api/specialties/${id}/messages`);
    setMessages(logged.messages);
  }

  async function loadInvoices(id: string) {
    if (!staffAccess(id)) {
      setInvoices([]);
      return;
    }
    const payload = await api<{ invoices: Invoice[] }>(`/api/specialties/${id}/invoices`);
    setInvoices(payload.invoices);
  }

  async function loadDay(key: string) {
    if (!spec) return;
    const next = await api<DayView>(dayPath(spec.id, key));
    setDay(next);
    setDateKey(key);
    if (staffAccess()) {
      const loaded = await api<ClinicBoard>(`${withLang(`/api/specialties/${spec.id}/board`, locale)}&date=${key}`);
      setBoard(loaded);
    }
  }

  async function showTime() {
    if (!spec) return;
    if (spec.kind === "field") {
      const stop = spec.stops.find((item) => item.date === dateKey) ?? spec.stops[0];
      if (!stop) return;
      await loadDay(stop.date);
      go("time");
      return;
    }
    const days = upcomingDays();
    const current = dateKey && !closed(parseKey(dateKey)) ? dateKey : null;
    const next = current || keyOf(days.find((date) => !closed(date)) || days[0]);
    await loadDay(next);
    go("time");
  }

  async function showStaff() {
    if (!spec) return;
    if (getAuth()?.user.role === "doctor") {
      window.location.assign("/admin");
      return;
    }
    if (!staffAccess()) {
      setDeskInput("");
      go("desk");
      return;
    }
    await loadReminders(spec.id);
    await loadInvoices(spec.id);
    if (spec.kind === "field") {
      const stop = spec.stops.find((item) => item.date === dateKey) ?? spec.stops[0];
      if (!stop) return;
      await loadDay(stop.date);
      go("staff");
      return;
    }
    const days = upcomingDays().filter((date) => !closed(date));
    const current = dateKey && !closed(parseKey(dateKey)) ? dateKey : null;
    await loadDay(current || keyOf(days[0]));
    go("staff");
  }

  async function confirmBooking() {
    if (!spec || !dateKey || !time || !serviceId || saving) return;
    if (waitMode) {
      try {
        await api(withLang(`/api/specialties/${spec.id}/waitlist`, locale), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ date: dateKey, time, serviceId, doctorId, name, phone }),
        });
        go("done");
      } catch (caught) {
        report(caught);
      }
      return;
    }
    setSaving(true);
    setErrorCode("");
    try {
      const result = await api<BookingResult>(withLang(`/api/specialties/${spec.id}/bookings`, locale), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: dateKey, time, serviceId, doctorId, name, phone, lang: locale, repeat: repeatSeries }),
      });
      setName(result.booking.name);
      setBookingId(result.booking.id);
      setSeriesCount(result.count || 1);
      go("done");
    } catch (caught) {
      report(caught);
    } finally {
      setSaving(false);
    }
  }

  async function clearBookings() {
    if (!spec || !dateKey) return;
    await api(withLang(`/api/specialties/${spec.id}/bookings`, locale), { method: "DELETE" });
    await loadDay(dateKey);
    await loadReminders(spec.id);
  }

  async function unlockDesk() {
    if (!spec) return;
    const user = await signIn(deskUser, deskInput);
    setDeskInput("");
    if (user.role === "doctor") {
      window.location.assign("/admin");
      return;
    }
    if (!staffAccess()) {
      setErrorCode("forbidden");
      return;
    }
    await showStaff();
  }

  async function changeStatus(id: string, status: VisitStatus) {
    if (!spec || !dateKey) return;
    await api(withLang(`/api/specialties/${spec.id}/bookings/${id}/status`, locale), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await loadDay(dateKey);
    await loadReminders(spec.id);
  }

  async function toggleBlock(timeValue: string, blocked: boolean) {
    if (!spec || !dateKey) return;
    await api(withLang(`/api/specialties/${spec.id}/blocks`, locale), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: dateKey, time: timeValue, blocked, doctorId }),
    });
    await loadDay(dateKey);
  }

  async function cyclePay(id: string, pay: "due" | "deposit" | "paid") {
    if (!spec || !dateKey) return;
    const nextPay = pay === "due" ? "deposit" : pay === "deposit" ? "paid" : "due";
    await api(withLang(`/api/specialties/${spec.id}/bookings/${id}/pay`, locale), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pay: nextPay, lang: locale }),
    });
    await loadDay(dateKey);
    await loadInvoices(spec.id);
  }

  async function sendReminder(item: ReminderItem, channel: "whatsapp" | "sms" = "whatsapp") {
    if (!spec) return;
    const text = `${item.text}\n${window.location.origin}/reply?clinic=${spec.id}&booking=${item.id}`;
    window.open(channel === "sms" ? smsLink(item.phone, text) : whatsAppLink(item.phone, text), "_blank", "noopener,noreferrer");
    await api(withLang(`/api/specialties/${spec.id}/bookings/${item.id}/reminder`, locale), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: item.kind, channel, text, lang: locale }),
    });
    await loadReminders(spec.id);
  }

  useEffect(() => {
    if (!spec?.doctors?.length) return;
    const pool = screen === "staff" ? spec.doctors : spec.doctors.filter((doctor) => doctor.visible !== false);
    if (pool.length && !pool.some((doctor) => doctor.id === doctorId)) setDoctorId(pool[0].id);
  }, [spec, doctorId]);

  const service = spec?.services.find((item) => item.id === serviceId) ?? null;
  const localPhone = egyptianMobile(phone);
  const selectedStop = spec?.kind === "field" ? spec.stops.find((item) => item.date === dateKey) ?? null : null;
  const stepCount = spec?.kind === "field" ? 4 : 3;
  const step = !spec
    ? 0
    : spec.kind === "field"
      ? screen === "stops" ? 1 : screen === "services" ? 2 : screen === "time" ? 3 : screen === "details" || screen === "done" ? 4 : 0
      : screen === "services" ? 1 : screen === "time" ? 2 : screen === "details" || screen === "done" ? 3 : 0;
  const stepLabels = spec?.kind === "field" ? [t.stops, t.stepService, t.stepTime, t.stepDetails] : [t.stepService, t.stepTime, t.stepDetails];
  const visibleDoctors = (spec?.doctors ?? []).filter((doctor) => doctor.visible !== false);
  const doctorName = visibleDoctors.find((doctor) => doctor.id === doctorId)?.name ?? "";
  const openSlots = (day?.slots ?? []).filter((slot) => !slot.taken && !slot.blocked).length;
  const slotGroups = [
    { label: t.morning, slots: (day?.slots ?? []).filter((slot) => slot.time < "12:00") },
    { label: t.afternoon, slots: (day?.slots ?? []).filter((slot) => slot.time >= "12:00" && slot.time < "17:00") },
    { label: t.evening, slots: (day?.slots ?? []).filter((slot) => slot.time >= "17:00") },
  ].filter((group) => group.slots.length);
  const bookingOn = screen === "stops" || screen === "services" || screen === "time" || screen === "details" || screen === "done";
  const error = errorCode ? t.errors[errorCode] || t.errors.request_failed : "";
  const whenLabel = dateKey && time ? `${dayLabel(parseKey(dateKey), locale)} · ${formatSlot(time, locale)}` : "";
  const reminder = spec && service && dateKey && time
    ? t.reminder({
      name: name.trim() || t.patient,
      when: dayLabel(parseKey(dateKey), locale),
      time: formatSlot(time, locale),
      clinic: spec.clinic.name,
      service: service.name,
      place: selectedStop?.place,
    })
    : "";
  const dashboard = screen === "staff" && Boolean(spec);
  const staffTabs = [
    ["day", t.schedule],
    ["reminders", t.reminders],
    ["invoices", t.invoices],
    ["patients", t.staffPatients],
    ["report", t.staffReport],
    ["settings", t.staffSettings],
    ["admin", t.staffAdmin],
  ] as const;
  const staffIcons: Record<(typeof staffTabs)[number][0], ReactNode> = {
    day: <CalendarDays />,
    reminders: <MessageCircle />,
    invoices: <Receipt />,
    patients: <UsersRound />,
    report: <ChartColumn />,
    settings: <Settings />,
    admin: <ShieldCheck />,
  };
  const openStaffTab = (id: (typeof staffTabs)[number][0]) => {
    if (id === "admin") {
      window.location.assign(`/admin?clinic=${spec?.id ?? ""}`);
      return;
    }
    setStaffTab(id);
  };
  const staffTitle = staffTabs.find(([id]) => id === staffTab)?.[1] ?? t.schedule;
  const selectedDoctor = spec?.doctors?.find((doctor) => doctor.id === doctorId)?.name ?? "";
  const staffDayLabel = dateKey ? dayLabel(parseKey(dateKey), locale) : "";
  const dueReminderCount = reminders.filter((item) => item.due).length;
  const activeVisits = (day?.appointments ?? []).filter((item) => item.status !== "cancelled");
  const freeSlots = (day?.slots ?? []).filter((slot) => !activeVisits.some((item) => item.time === slot.time));
  const payText = (pay: Appointment["pay"]) => (pay === "paid" ? t.payPaid : pay === "deposit" ? t.payDeposit : t.payDue);

  return (
    <div className={dashboard ? "flex min-h-screen bg-[#f4f3fb] text-black" : "flex min-h-screen w-full flex-col bg-[#f8f7fd] text-black"}>
      {dashboard && spec ? (
        <aside className="no-print sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-e border-black/[0.06] bg-white lg:flex">
          <a href="/" className="px-5 py-5 text-xl"><Logo /></a>
          <div className="mx-3 mb-4 rounded-2xl bg-gradient-to-br from-brand to-brand-dark p-4 text-white">
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold">{spec.label}</span>
            <p className="mt-2 font-bold leading-6">{spec.clinic.name}</p>
            <p className="mt-1 text-xs leading-5 text-white/70">{(spec.doctors ?? []).map((doctor) => doctor.name).join(" · ")}</p>
          </div>
          <nav className="flex flex-1 flex-col gap-1 px-3">
            {staffTabs.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => openStaffTab(id)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-start text-sm font-semibold transition-all duration-200 [&_svg]:size-[18px] ${staffTab === id ? "bg-brand/10 text-brand" : "text-black/60 hover:bg-black/[0.03] hover:text-black"}`}
              >
                {staffIcons[id]}
                <span className="flex-1">{label}</span>
                {id === "reminders" && dueReminderCount ? (
                  <span className="font-latin rounded-full bg-emerald-500 px-2 py-0.5 text-[11px] font-bold text-white">{dueReminderCount}</span>
                ) : null}
              </button>
            ))}
          </nav>
          <div className="grid gap-3 border-t border-black/10 p-4">
            <button
              type="button"
              onClick={() => {
                setTime(null);
                setName("");
                setPhone("");
                go(spec.kind === "field" ? "stops" : "services");
              }}
              className={btn("primary", "md")}
            >
              {t.newBooking}
            </button>
            <div className={segmentGroup}>
              <LangButton active={locale === "ar"} onClick={() => setLocale("ar")}>عربي</LangButton>
              <LangButton active={locale === "en"} onClick={() => setLocale("en")}>EN</LangButton>
            </div>
          </div>
        </aside>
      ) : null}
      <div className={dashboard ? "flex min-w-0 flex-1 flex-col" : "contents"}>
      {dashboard && spec ? (
        <header className="no-print sticky top-0 z-20 border-b border-black/[0.06] bg-white/90 px-4 py-3 backdrop-blur lg:px-6">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <div className="min-w-0">
              <a href="/" className="text-lg lg:hidden"><Logo /></a>
              <h1 className="truncate text-xl font-bold">{staffTitle}</h1>
              <p className="truncate text-xs text-black/50">
                {spec.clinic.name}
                {staffDayLabel ? ` · ${staffDayLabel}` : ""}
                {selectedDoctor ? ` · ${selectedDoctor}` : ""}
              </p>
            </div>
            {staffTab === "day" ? (
              <button type="button" onClick={() => window.print()} className={btn("outline", "md", "hidden lg:inline-flex")}>
                <Printer className="size-4" />
                {t.printDay}
              </button>
            ) : null}
            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => {
                  setTime(null);
                  setName("");
                  setPhone("");
                  go(spec.kind === "field" ? "stops" : "services");
                }}
                className={btn("primary", "sm")}
              >
                {t.booking}
              </button>
              <div className={segmentGroup}>
                <LangButton active={locale === "ar"} onClick={() => setLocale("ar")}>عربي</LangButton>
                <LangButton active={locale === "en"} onClick={() => setLocale("en")}>EN</LangButton>
              </div>
            </div>
          </div>
          <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:hidden">
            {staffTabs.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => openStaffTab(id)}
                className={chip(staffTab === id, "shrink-0 [&_svg]:size-4")}
              >
                {staffIcons[id]}
                {label}
                {id === "reminders" && dueReminderCount ? ` · ${dueReminderCount}` : ""}
              </button>
            ))}
          </div>
        </header>
      ) : (
      <header className="no-print sticky top-0 z-20 w-full border-b border-black/10 bg-white/95 backdrop-blur">
        <div className="h-1 w-full bg-brand" />
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <a href="/" className="text-xl sm:text-2xl"><Logo /></a>
            {spec ? (
              <div className="hidden min-w-0 border-s border-black/10 ps-3 sm:block">
                <p className="truncate text-sm font-bold">{spec.clinic.name}</p>
                <p className="truncate text-xs text-black/55">
                  {spec.label} · {(spec.doctors ?? []).filter((doctor) => doctor.visible !== false).map((doctor) => doctor.name).join(" · ") || spec.clinic.doctor}
                </p>
              </div>
            ) : (
              <a href="/clinics" className="hidden text-sm font-bold text-black/70 sm:inline">{t.specialtiesNav}</a>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {spec ? (
              <nav className="flex gap-2">
                <NavButton active={bookingOn} className="hidden sm:inline-flex" onClick={() => go(spec.kind === "field" ? "stops" : "services")}>{t.booking}</NavButton>
                <NavButton active={screen === "staff"} onClick={() => void showStaff().catch(report)}>{t.schedule}</NavButton>
                {clinicId ? null : (
                  <NavButton
                    active={false}
                    onClick={() => {
                      window.location.assign("/clinics");
                    }}
                  >
                    {t.specialtiesNav}
                  </NavButton>
                )}
              </nav>
            ) : null}
            <div className={segmentGroup}>
              <LangButton active={locale === "ar"} onClick={() => setLocale("ar")}>عربي</LangButton>
              <LangButton active={locale === "en"} onClick={() => setLocale("en")}>EN</LangButton>
            </div>
          </div>
        </div>
        {step ? (
          <ol className="mx-auto flex w-full max-w-6xl items-center gap-2 px-4 pb-3 sm:px-6">
            {stepLabels.map((label, index) => {
              const number = index + 1;
              const finished = number < step || screen === "done";
              const current = number === step && screen !== "done";
              return (
                <li key={label} className="flex min-w-0 flex-1 items-center gap-2">
                  <span
                    className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors duration-300 ${finished ? "bg-brand text-white" : current ? "bg-brand/10 text-brand ring-2 ring-brand" : "bg-black/5 text-black/40"}`}
                  >
                    {finished ? <Check className="size-3.5" strokeWidth={3} /> : <span className="font-latin">{number}</span>}
                  </span>
                  <span className={`truncate text-xs font-semibold sm:text-sm ${current || finished ? "text-black" : "text-black/40"}`}>{label}</span>
                  {number < stepCount ? <span className={`hidden h-0.5 flex-1 rounded-full sm:block ${finished ? "bg-brand" : "bg-black/10"}`} /> : null}
                </li>
              );
            })}
          </ol>
        ) : null}
      </header>
      )}

      <main className={dashboard ? "flex-1 p-4 lg:p-6" : "mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6"}>
        {spec && screen !== "staff" ? (
          <ClinicProfile
            spec={spec}
            photo={selectedStop ? clinicPhoto(selectedStop.id) : spec.photo || ""}
            place={selectedStop?.place}
            area={selectedStop?.area || spec.clinic.area}
            doctorLabel={t.doctor}
            areaLabel={t.areaLabel}
          />

          
        ) : null}
        {screen === "loading" ? <Heading title={t.loading} /> : null}
        {screen === "offline" ? (
          <Heading title={errorCode === "missing_specialty" ? error : t.offlineTitle} hint={errorCode === "missing_specialty" ? undefined : t.offlineHint} />
        ) : null}
        {screen === "specialties" ? (
          <section>
            <Heading title={t.pickSpecialty} hint={t.specialtiesHint} />
            {error ? <p className="mb-4 font-bold text-brand">{error}</p> : null}
            <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {specialties.map((item) => (
                <div key={item.id} className="overflow-hidden border border-black/15 bg-white">
                  <button
                    type="button"
                    onClick={() => chooseSpecialty(item.id)}
                    className="w-full text-start transition hover:border-brand"
                  >
                    {item.photo ? (
                      <img src={item.photo} alt="" className="aspect-[16/9] w-full object-cover" />
                    ) : (
                      <div className="flex aspect-[16/9] w-full items-center justify-center bg-gradient-to-br from-brand/20 to-brand/5 text-5xl font-bold text-brand">
                        {item.label.charAt(0)}
                      </div>
                    )}
                    <div className="p-5">
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="text-xl font-bold">{item.label}</span>
                        <span className="text-sm font-bold text-brand">{item.kind === "field" ? t.fieldBadge : t.servicesCount(item.serviceCount)}</span>
                      </div>
                      <div className="mt-3 flex justify-between gap-4 text-sm text-black/70">
                        <span>{item.blurb}</span>
                        <span>{item.area}</span>
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const url = `${window.location.origin}/clinics/${item.id}`;
                      void navigator.clipboard.writeText(url);
                      setLinkCopied(item.id);
                    }}
                    className="w-full border-t border-black/10 px-5 py-3 text-start text-sm font-semibold text-brand transition-colors hover:bg-brand/5"
                  >
                    {linkCopied === item.id ? t.linkCopied : t.patientLink}
                  </button>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {screen === "stops" && spec?.kind === "field" ? (
          <section>
            <Heading title={t.stops} hint={t.stopsHint} />
            <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3">
              {spec.stops.map((stop) => {
                const selected = stop.date === dateKey;
                return (
                  <button
                    key={stop.date}
                    type="button"
                    onClick={() => {
                      setDateKey(stop.date);
                      setTime(null);
                      go("services");
                    }}
                    className={tile(selected, "overflow-hidden text-start")}
                  >
                    <img src={clinicPhoto(stop.id)} alt="" className="aspect-[16/9] w-full object-cover" />
                    <div className="p-5">
                      <strong className="block text-lg">{dayLabel(parseKey(stop.date), locale)}</strong>
                      <span className="mt-2 block font-bold">{stop.place}</span>
                      <span className="mt-1 block text-sm text-black/70">{stop.area}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ) : null}

        {screen === "services" && spec ? (
          <section>
            <Heading title={t.service} hint={selectedStop ? `${t.priceHint} ${selectedStop.place}` : t.priceHint} />
            <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {spec.services.map((item) => {
                const selected = item.id === serviceId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setServiceId(item.id)}
                    className={tile(selected, "group relative flex flex-col p-5 text-start")}
                  >
                    <div className="flex items-start gap-3">
                      <span className={`grid size-11 shrink-0 place-items-center rounded-xl transition-colors ${selected ? "bg-brand text-white" : "bg-brand/10 text-brand"}`}>
                        {selected ? <Check className="size-5" strokeWidth={2.5} /> : <Stethoscope className="size-5" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="block text-lg font-bold leading-7">{item.name}</span>
                        <p className="mt-1 text-sm leading-6 text-black/60">{item.detail}</p>
                      </div>
                    </div>
                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-black/5 pt-4">
                      <span className="flex items-center gap-1.5 text-sm font-semibold text-black/60">
                        <Clock className="size-4" />
                        {t.minutes(item.minutes)}
                      </span>
                      <span className={`rounded-full px-3 py-1 text-sm font-bold ${selected ? "bg-brand text-white" : "bg-brand/10 text-brand"}`}>{item.price}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ) : null}

        {screen === "time" && spec ? (
          <section>
            <Heading title={t.dayAndTime} hint={selectedStop ? t.fieldTimeHint(selectedStop.place) : t.closedHint(weekdayByIndex(spec.closedWeekday, locale))} />
            {error ? <p className="mb-4 font-bold text-brand">{error}</p> : null}
            {visibleDoctors.length > 1 ? (
              <div className="mb-6">
                <p className="mb-3 text-sm font-bold text-black/60">{t.doctor}</p>
                <div className="flex flex-wrap gap-2">
                  {visibleDoctors.map((doctor) => {
                    const selected = doctor.id === doctorId;
                    return (
                      <button
                        key={doctor.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => { setDoctorId(doctor.id); setTime(null); setWaitMode(false); }}
                        className={`flex items-center gap-2.5 rounded-2xl border py-2 ps-2 pe-4 text-sm font-semibold transition-all duration-200 ${selected ? "border-brand bg-brand/10 text-black ring-2 ring-brand/20" : "border-black/10 bg-white text-black/70 hover:border-brand/40"}`}
                      >
                        <span className={`grid size-8 place-items-center rounded-full text-xs font-bold ${selected ? "bg-brand text-white" : "bg-black/5 text-black/60"}`}>
                          {initialOf(doctor.name)}
                        </span>
                        {doctor.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
            {spec.kind === "field" ? null : (
              <div className="-mx-4 mb-8 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-6 sm:overflow-visible sm:px-0">
                {upcomingDays().map((date) => {
                  const key = keyOf(date);
                  const isClosed = closed(date);
                  const selected = key === dateKey;
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={isClosed}
                      aria-pressed={selected}
                      onClick={() => {
                        setTime(null);
                        void loadDay(key).catch(report);
                      }}
                      className={`min-w-20 shrink-0 snap-start rounded-2xl border px-3 py-3 text-center transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40 ${selected ? "border-brand bg-brand text-white shadow-md shadow-brand/25" : "border-black/10 bg-white hover:-translate-y-0.5 hover:border-brand/40"}`}
                    >
                      <span className={`block text-xs font-semibold ${selected ? "text-white/80" : "text-black/50"}`}>{isClosed ? t.off : weekdayName(date, locale)}</span>
                      <strong className="font-latin mt-1 block text-2xl leading-none">{date.getDate()}</strong>
                      <span className={`mt-1 block text-xs ${selected ? "text-white/80" : "text-black/50"}`}>{monthName(date, locale)}</span>
                    </button>
                  );
                })}
              </div>
            )}
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold">{t.appointments}</h2>
              {day?.slots.length ? <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">{t.slotsOpen(openSlots)}</span> : null}
            </div>
            {slotGroups.length ? (
              <div className="grid gap-6">
                {slotGroups.map((group) => (
                  <div key={group.label}>
                    <p className="mb-3 flex items-center gap-2 text-sm font-bold text-black/50">
                      {group.label === t.evening ? <Moon className="size-4" /> : <Sun className="size-4" />}
                      {group.label}
                    </p>
                    <div className="grid w-full grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
                      {group.slots.map((slot) => {
                        const selected = time === slot.time;
                        return (
                          <button
                            key={slot.time}
                            type="button"
                            disabled={slot.blocked}
                            aria-pressed={selected}
                            onClick={() => { setWaitMode(Boolean(slot.taken)); setTime(slot.time); }}
                            className={`rounded-xl border px-2 py-3 text-center transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-35 ${selected ? "border-brand bg-brand text-white shadow-md shadow-brand/25" : slot.taken ? "border-dashed border-black/15 bg-black/[0.02] text-black/50 hover:border-brand/40" : "border-black/10 bg-white hover:-translate-y-0.5 hover:border-brand/50 hover:text-brand"}`}
                          >
                            <span className="block text-sm font-bold">{formatSlot(slot.time, locale)}</span>
                            {slot.blocked || slot.taken ? (
                              <small className={`mt-0.5 block text-[11px] font-semibold ${selected ? "text-white/80" : "text-black/45"}`}>
                                {slot.blocked ? t.blocked : t.waitlist}
                              </small>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-black/15 px-4 py-10 text-center text-sm text-black/50">{t.noSlots}</p>
            )}
          </section>
        ) : null}

        {screen === "details" && spec && service && dateKey && time ? (
          <section className="grid w-full items-start gap-6 lg:grid-cols-[1fr_380px]">
            <div className="rounded-3xl border border-black/10 bg-white p-5 sm:p-7">
              <Heading title={waitMode ? t.waitlist : t.patientDetails} hint={waitMode ? t.joinWait : undefined} />
              {error ? <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</p> : null}
              <label className="mb-5 block text-sm font-bold">
                {t.name}
                <span className="relative mt-2 block">
                  <UserRound className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-black/35" />
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    autoComplete="name"
                    placeholder={t.namePlaceholder}
                    className="h-13 w-full rounded-xl border border-black/15 bg-white ps-12 pe-4 text-base font-normal outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
                  />
                </span>
              </label>
              <label className="block text-sm font-bold">
                {t.phone}
                <span className="relative mt-2 block">
                  <Phone className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-black/35" />
                  <input
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    inputMode="tel"
                    autoComplete="tel"
                    dir="ltr"
                    lang="en"
                    placeholder={t.phonePlaceholder}
                    className="font-latin h-13 w-full rounded-xl border border-black/15 bg-white ps-12 pe-4 text-left text-base font-normal tracking-wide outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
                  />
                </span>
                <span className="mt-2 block text-sm font-normal text-black/55">{t.phoneHint}</span>
                {localPhone && localPhone !== phone.trim() ? (
                  <span dir="ltr" lang="en" className="font-latin mt-1 block text-left text-sm font-bold text-brand">
                    {t.phoneAs(localPhone)}
                  </span>
                ) : null}
              </label>
              {service && (service.sessions || 0) > 1 && !waitMode ? (
                <label className="mt-5 flex cursor-pointer items-center gap-3 rounded-xl border border-black/10 bg-brand/5 px-4 py-3 text-sm font-bold">
                  <input type="checkbox" className="size-4 accent-[var(--color-brand)]" checked={repeatSeries} onChange={(event) => setRepeatSeries(event.target.checked)} />
                  {t.repeatSessions}
                </label>
              ) : null}
            </div>
            <Summary
              labels={t}
              clinic={spec.clinic.name}
              doctor={doctorName}
              service={service.name}
              price={service.price}
              when={whenLabel}
            />
          </section>
        ) : null}

        {screen === "done" && spec && service && dateKey && time ? (
          <section className="grid w-full items-start gap-6 lg:grid-cols-[1fr_380px]">
            <div className="rounded-3xl border border-emerald-200 bg-gradient-to-b from-emerald-50 to-white p-6 text-center sm:p-10">
              <div className="mx-auto mb-5 grid size-16 place-items-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/30">
                <Check className="size-8" strokeWidth={3} />
              </div>
              <h2 className="text-2xl font-bold">{t.booked}</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-black/60">{seriesCount > 1 ? t.seriesBooked(seriesCount) : t.bookedHint}</p>
              <div className="mx-auto mt-6 max-w-md rounded-2xl border border-black/10 bg-white p-5 text-start leading-8 whitespace-pre-wrap">
                <span className="mb-2 flex items-center gap-2 text-sm font-bold text-emerald-700">
                  <MessageCircle className="size-4" />
                  {t.whatsapp}
                </span>
                <span className="text-sm text-black/75">{reminder}</span>
              </div>
              {bookingId ? (
                <a
                  href={whatsAppLink(phone, `${reminder}\n${window.location.origin}/reply?clinic=${spec.id}&booking=${bookingId}`)}
                  target="_blank"
                  rel="noreferrer"
                  className={btn("primary", "lg", "mt-6 bg-emerald-600 shadow-emerald-600/25 hover:bg-emerald-700 hover:shadow-emerald-600/30")}
                >
                  <MessageCircle className="size-5" />
                  {t.openWhatsApp}
                </a>
              ) : null}
            </div>
            <Summary
              labels={t}
              patient={name.trim()}
              clinic={spec.clinic.name}
              doctor={doctorName}
              service={service.name}
              price={service.price}
              when={whenLabel}
            />
          </section>
        ) : null}

        {screen === "desk" && spec ? (
          <section className="max-w-md">
            <Heading title={t.deskTitle} hint={t.deskHint} />
            {error ? <p className="mb-4 font-bold text-brand">{error}</p> : null}
            <form
              className="grid gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                void unlockDesk().catch(report);
              }}
            >
              <label className="grid gap-1 text-sm font-bold">
                {t.username}
                <input
                  value={deskUser}
                  onChange={(event) => setDeskUser(event.target.value)}
                  autoComplete="username"
                  dir="ltr"
                  className="font-latin w-full rounded-xl border border-black/15 px-4 py-3 text-left text-base font-normal outline-none focus:border-brand"
                />
              </label>
              <label className="grid gap-1 text-sm font-bold">
                {t.password}
                <input
                  type="password"
                  value={deskInput}
                  onChange={(event) => setDeskInput(event.target.value)}
                  autoComplete="current-password"
                  dir="ltr"
                  className="font-latin w-full rounded-xl border border-black/15 px-4 py-3 text-left text-base font-normal outline-none focus:border-brand"
                />
              </label>
              <button type="submit" disabled={!deskUser.trim() || !deskInput} className={btn("primary", "lg", "mt-1 justify-self-start")}>
                {t.signIn}
              </button>
            </form>
          </section>
        ) : null}

        {screen === "staff" && spec && dateKey ? (
          <section className="mx-auto grid w-full max-w-6xl gap-5">
            {staffTab === "reminders" ? (
              <div className={cn(panel, "no-print p-0")}>
                <PanelHead icon={<MessageCircle />} title={t.reminders} hint={dueReminderCount ? t.dueReminders(dueReminderCount) : undefined} />
                {reminders.length ? (
                  <ul className="divide-y divide-black/5">
                    {reminders.map((item) => (
                      <li key={`${item.id}-${item.kind}`} className="flex flex-wrap items-center gap-3 px-5 py-4">
                        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand/10 text-sm font-bold text-brand">{initialOf(item.name)}</span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold">{item.name}</p>
                          <p className="mt-0.5 text-sm text-black/55">
                            {item.kind === "two_hours" ? t.twoHours : t.dayBefore} · {dayLabel(parseKey(item.dateKey), locale)} · {formatSlot(item.time, locale)}
                          </p>
                        </div>
                        {item.due ? (
                          <div className="flex flex-wrap gap-2">
                            <button type="button" onClick={() => void sendReminder(item, "whatsapp").catch(report)} className={btn("primary", "md", "bg-emerald-600 shadow-emerald-600/25 hover:bg-emerald-700")}>
                              <Send className="size-4" />
                              {t.sendWhatsApp}
                            </button>
                            {spec.sms !== false ? (
                              <button type="button" onClick={() => void sendReminder(item, "sms").catch(report)} className={btn("outline", "md")}>
                                <MessageSquare className="size-4" />
                                {t.sendSms}
                              </button>
                            ) : null}
                          </div>
                        ) : (
                          <span className="rounded-full bg-black/5 px-3 py-1 text-xs font-bold text-black/50">{t.reminderLater}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty>{t.noReminders}</Empty>
                )}
                <div className="border-t border-black/5 px-5 py-4">
                  <p className="mb-3 font-bold">{t.messageLog}</p>
                  {messages.length ? (
                    <ul className="grid gap-2">
                      {messages.map((item) => (
                        <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                          <span className="font-semibold">{item.name}</span>
                          <span className="text-black/50">{item.channel === "sms" ? t.channelSms : t.channelWhatsApp}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-black/45">{t.messageLogEmpty}</p>
                  )}
                </div>
              </div>
            ) : null}

            {staffTab === "invoices" ? (
              <div className={cn(panel, "no-print p-0")}>
                <PanelHead icon={<Receipt />} title={t.invoices} hint={t.invoicesHint} />
                {invoices.length ? (
                  <ul className="divide-y divide-black/5">
                    {invoices.map((invoice) => (
                      <li key={invoice.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                        <div>
                          <p className="font-bold">{invoice.name}</p>
                          <p className="text-sm text-black/55"><span className="font-latin">{invoice.number}</span> · {invoice.serviceName}</p>
                        </div>
                        <div className="text-end">
                          <p className="font-bold text-brand">{invoice.amount}</p>
                          <p className="text-xs text-black/50">{payText(invoice.pay)}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty>{t.invoicesEmpty}</Empty>
                )}
              </div>
            ) : null}

            {staffTab === "day" ? (
              <>
                <div className="grid w-full grid-cols-2 gap-3 lg:grid-cols-4">
                  <Stat icon={<CalendarDays />} value={activeVisits.length} label={t.dayCount} />
                  <Stat icon={<Hourglass />} value={activeVisits.filter((item) => item.status === "waiting").length} label={t.waitingCount} />
                  <Stat icon={<Sparkles />} value={activeVisits.filter((item) => item.status === "new").length} label={t.newCount} />
                  <Stat icon={<UserCheck />} value={activeVisits.filter((item) => item.status === "arrived").length} label={t.reportArrived} />
                </div>

                <div className={cn(panel, "no-print grid gap-4")}>
                  <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
                    {spec.kind === "field"
                      ? spec.stops.map((stop) => (
                          <DayPill key={stop.date} active={stop.date === dateKey} onClick={() => void loadDay(stop.date).catch(report)} top={stop.place} main={String(parseKey(stop.date).getDate())} />
                        ))
                      : upcomingDays().filter((date) => !closed(date)).map((date) => (
                          <DayPill
                            key={keyOf(date)}
                            active={keyOf(date) === dateKey}
                            onClick={() => void loadDay(keyOf(date)).catch(report)}
                            top={weekdayName(date, locale)}
                            main={String(date.getDate())}
                          />
                        ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 border-t border-black/5 pt-4">
                    <span className="me-1 text-sm font-bold text-black/50">{t.doctor}</span>
                    {(spec.doctors ?? []).map((doctor) => (
                      <button key={doctor.id} type="button" onClick={() => setDoctorId(doctor.id)} className={chip(doctor.id === doctorId)}>
                        {doctor.name}
                      </button>
                    ))}
                    <button type="button" onClick={() => window.print()} className={btn("outline", "sm", "ms-auto lg:hidden")}>
                      <Printer className="size-4" />
                      {t.printDay}
                    </button>
                  </div>
                </div>

                <div className="grid items-start gap-5 xl:grid-cols-[1fr_320px]">
                  <div className={cn(panel, "p-0")}>
                    <PanelHead icon={<CalendarDays />} title={t.dayAppointments} hint={staffDayLabel} count={activeVisits.length} />
                    {activeVisits.length ? (
                      <ul className="divide-y divide-black/5">
                        {activeVisits.map((visit) => (
                          <li key={visit.id || `${visit.time}-${visit.name}`} className="grid gap-3 px-5 py-4 sm:grid-cols-[84px_1fr]">
                            <div className="flex items-center gap-2 sm:block">
                              <p className="font-latin w-fit rounded-lg bg-brand/10 px-2.5 py-1 text-sm font-bold text-brand">{formatSlot(visit.time, locale)}</p>
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="truncate text-lg font-bold leading-7">{visit.name}</p>
                                  <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-black/55">
                                    {visit.phone ? <span className="font-latin" dir="ltr">{visit.phone}</span> : null}
                                    <span>· {visit.serviceName}</span>
                                    {visit.price ? <span className="font-semibold text-black/75">· {visit.price}</span> : null}
                                    {visit.sessionsTotal > 0 ? <span>· {t.sessionsOf(visit.sessions, visit.sessionsTotal)}</span> : null}
                                  </p>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", statusTone[visit.status])}>{statusLabel[locale][visit.status]}</span>
                                  <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", payTone[visit.pay])}>{payText(visit.pay)}</span>
                                </div>
                              </div>
                              {visit.id ? (
                                <div className="no-print mt-3 flex flex-wrap items-center gap-2">
                                  <div className="inline-flex overflow-hidden rounded-xl border border-black/10">
                                    <button type="button" onClick={() => void changeStatus(visit.id, "arrived").catch(report)} className={cn(segBtn, visit.status === "arrived" ? "bg-emerald-600 text-white" : "hover:bg-emerald-50 hover:text-emerald-700")}>
                                      <UserCheck className="size-4" />
                                      {t.arrived}
                                    </button>
                                    <button type="button" onClick={() => void changeStatus(visit.id, "missed").catch(report)} className={cn(segBtn, "border-s border-black/10", visit.status === "missed" ? "bg-red-600 text-white" : "hover:bg-red-50 hover:text-red-700")}>
                                      <UserX className="size-4" />
                                      {t.missed}
                                    </button>
                                  </div>
                                  <button type="button" onClick={() => void cyclePay(visit.id, visit.pay).catch(report)} className={btn("soft", "sm")}>
                                    <Wallet className="size-4" />
                                    {payText(visit.pay)}
                                  </button>
                                  <IconAction label={t.receipt} onClick={() => setReceipt(visit)}><Receipt /></IconAction>
                                  {visit.phone ? (
                                    <IconAction
                                      label={t.whatsapp}
                                      href={whatsAppLink(visit.phone, locale === "ar" ? `مرحباً ${visit.name}، بنفكرك بميعادك في ${spec.clinic.name}.` : `Hello ${visit.name}, this is a reminder of your appointment at ${spec.clinic.name}.`)}
                                    >
                                      <MessageCircle />
                                    </IconAction>
                                  ) : null}
                                  {visit.status === "arrived" && visit.phone ? (
                                    <a
                                      href={whatsAppLink(visit.phone, locale === "ar" ? `مرحباً ${visit.name}، شكراً لزيارتك ${spec.clinic.name}. لو عايز متابعة، رد على الرسالة.` : `Hello ${visit.name}, thank you for visiting ${spec.clinic.name}. Reply if you want a follow-up.`)}
                                      target="_blank"
                                      rel="noreferrer"
                                      className={btn("outline", "sm")}
                                    >
                                      {t.followUp}
                                    </a>
                                  ) : null}
                                  <IconAction label={t.cancelVisit} danger onClick={() => void changeStatus(visit.id, "cancelled").catch(report)}><Ban /></IconAction>
                                </div>
                              ) : null}
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <Empty>{t.noDayAppointments}</Empty>
                    )}
                  </div>

                  <div className="grid gap-5">
                    {receipt ? (
                      <div className={cn(panel, "border-brand/30")}>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="flex items-center gap-2 font-bold"><Receipt className="size-4 text-brand" />{t.receipt}</h3>
                          <button type="button" onClick={() => setReceipt(null)} className="no-print rounded-lg p-1 text-black/40 hover:bg-black/5 hover:text-black" aria-label={t.back}>✕</button>
                        </div>
                        <dl className="mt-3 grid gap-1.5 text-sm">
                          <p className="text-base font-bold">{receipt.name}</p>
                          <p className="text-black/60">{receipt.serviceName}</p>
                          <p className="text-black/60">{staffDayLabel} · {formatSlot(receipt.time, locale)}</p>
                          <div className="mt-2 flex items-center justify-between border-t border-dashed border-black/15 pt-3">
                            <b className="text-brand">{receipt.price}</b>
                            <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", payTone[receipt.pay])}>{payText(receipt.pay)}</span>
                          </div>
                        </dl>
                        <button type="button" onClick={() => window.print()} className={btn("outline", "sm", "no-print mt-4 w-full")}>
                          <Printer className="size-4" />
                          {t.printDay}
                        </button>
                      </div>
                    ) : null}
                    <div className={cn(panel, "p-0")}>
                      <PanelHead icon={<Clock />} title={t.openSlots} count={freeSlots.filter((slot) => !slot.blocked).length} />
                      {freeSlots.length ? (
                        <ul className="grid gap-1 p-2">
                          {freeSlots.map((slot) => (
                            <li key={slot.time} className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 hover:bg-black/[0.02]">
                              <span className="flex items-center gap-2">
                                <span className={cn("size-2 rounded-full", slot.blocked ? "bg-red-400" : "bg-emerald-500")} />
                                <span className={cn("font-latin text-sm font-bold", slot.blocked && "text-black/40 line-through")}>{formatSlot(slot.time, locale)}</span>
                                <span className="text-xs text-black/45">{slot.blocked ? t.blocked : t.free}</span>
                              </span>
                              <IconAction
                                label={slot.blocked ? t.unblockSlot(formatSlot(slot.time, locale)) : t.blockSlot(formatSlot(slot.time, locale))}
                                onClick={() => void toggleBlock(slot.time, !slot.blocked).catch(report)}
                              >
                                {slot.blocked ? <LockOpen /> : <Lock />}
                              </IconAction>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <Empty>—</Empty>
                      )}
                    </div>
                  </div>
                </div>
              </>
            ) : null}

            {staffTab === "report" && board ? (
              <div className="no-print grid gap-5">
                <div className={cn(panel, "grid gap-4")}>
                  <h3 className="flex items-center gap-2 font-bold"><CalendarDays className="size-4 text-brand" />{staffDayLabel}</h3>
                  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <Stat icon={<CalendarDays />} value={board.report.booked} label={t.dayCount} />
                    <Stat icon={<UserCheck />} value={board.report.arrived} label={t.reportArrived} />
                    <Stat icon={<UserX />} value={board.report.missed} label={t.reportMissed} />
                    <Stat icon={<Wallet />} value={board.report.due} label={t.reportDue} />
                  </div>
                </div>
                {board.week ? (
                  <div className={cn(panel, "grid gap-4")}>
                    <h3 className="flex items-center gap-2 font-bold"><ChartColumn className="size-4 text-brand" />{t.weekReport}</h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <Stat icon={<CalendarDays />} value={board.week.booked} label={t.dayCount} />
                      <Stat icon={<UserCheck />} value={board.week.arrived} label={t.reportArrived} />
                      <Stat icon={<UserX />} value={board.week.missed} label={t.reportMissed} />
                    </div>
                  </div>
                ) : null}
                <a href={`/admin?clinic=${spec.id}`} className={btn("outline", "md", "justify-self-start")}>
                  <ChartColumn className="size-4" />
                  {t.overviewTab}
                </a>
              </div>
            ) : null}

            {staffTab === "patients" && board ? (
              <div className="no-print grid items-start gap-5 lg:grid-cols-[1fr_320px]">
                <div className="grid gap-5">
                  <form
                    className={cn(panel, "flex flex-wrap gap-2")}
                    onSubmit={(event) => {
                      event.preventDefault();
                      const q = new FormData(event.currentTarget).get("q");
                      void api<{ phone: string; name: string; note: string }[]>(`${withLang(`/api/specialties/${spec.id}/patients/search`, locale)}&q=${encodeURIComponent(String(q || ""))}`)
                        .then(setPatientHits)
                        .catch(report);
                    }}
                  >
                    <span className="relative min-w-60 flex-1">
                      <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-black/35" />
                      <input name="q" value={patientQuery} onChange={(event) => setPatientQuery(event.target.value)} placeholder={t.searchPatients} className={cn(field, "ps-9")} />
                    </span>
                    <button type="submit" className={btn("primary", "md")}>
                      <Search className="size-4" />
                      {t.searchPatients}
                    </button>
                    {patientHits.length ? (
                      <ul className="mt-2 w-full divide-y divide-black/5 rounded-xl border border-black/5">
                        {patientHits.map((hit) => (
                          <li key={hit.phone} className="flex flex-wrap items-center gap-x-2 px-3 py-2 text-sm">
                            <b>{hit.name}</b>
                            <span className="font-latin text-black/55" dir="ltr">{hit.phone}</span>
                            {hit.note ? <span className="text-black/55">· {hit.note}</span> : null}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </form>
                  <div className={cn(panel, "p-0")}>
                    <PanelHead icon={<UsersRound />} title={t.staffPatients} hint={staffDayLabel} count={board.patients.length} />
                    {board.patients.length ? (
                      <ul className="divide-y divide-black/5">
                        {board.patients.map((patient, index) => (
                          <li key={`${patient.phone}-${index}`}>
                            <form
                              className="grid gap-3 px-5 py-4"
                              onSubmit={(event) => {
                                event.preventDefault();
                                const note = new FormData(event.currentTarget).get("note");
                                void api(withLang(`/api/specialties/${spec.id}/patients`, locale), {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ phone: patient.phone, note }),
                                }).then(() => loadDay(dateKey)).catch(report);
                              }}
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand/10 text-sm font-bold text-brand">{initialOf(patient.name)}</span>
                                <div className="min-w-0">
                                  <p className="truncate font-bold">{patient.name}</p>
                                  <p className="font-latin text-xs text-black/50" dir="ltr">{patient.phone}</p>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <span className="relative flex-1">
                                  <StickyNote className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-black/30" />
                                  <input name="note" defaultValue={patient.note} placeholder={t.note} aria-label={t.note} className={cn(field, "ps-9")} />
                                </span>
                                <button type="submit" className={btn("outline", "md")}>
                                  <Save className="size-4" />
                                  {t.saveNote}
                                </button>
                              </div>
                            </form>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <Empty>{t.noPatients}</Empty>
                    )}
                  </div>
                </div>
                <div className={cn(panel, "p-0")}>
                  <PanelHead icon={<Hourglass />} title={t.waitlist} count={board.waitlist.length} />
                  {board.waitlist.length ? (
                    <ul className="divide-y divide-black/5">
                      {board.waitlist.map((item) => (
                        <li key={item.id} className="px-5 py-3 text-sm">
                          <p className="font-bold">{item.name}</p>
                          <p className="mt-0.5 text-black/55">{formatSlot(item.time, locale)} · {item.serviceName}</p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <Empty>—</Empty>
                  )}
                </div>
              </div>
            ) : null}

            {staffTab === "settings" && board ? (
              <div className="no-print grid gap-5">
                <p className="rounded-2xl bg-brand/5 px-4 py-3 text-sm leading-7 text-black/70">{t.settingsHint}</p>
                <form
                  key={`${doctorId}-${board.settings.open}-${board.settings.close}-${board.settings.doctorShifts?.[doctorId]?.open || ""}-${(board.settings.doctorShifts?.[doctorId]?.offWeekdays || []).join(",")}`}
                  className="grid gap-5"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const form = new FormData(event.currentTarget);
                    const prices: Record<string, string> = {};
                    for (const service of spec.services) prices[service.id] = String(form.get(`price-${service.id}`) || "");
                    const stops = [...(board.settings.stops || [])];
                    const stopDate = String(form.get("stopDate") || "");
                    const stopPlace = String(form.get("stopPlace") || "").trim();
                    if (spec.kind === "field" && stopDate && stopPlace) {
                      stops.push({ id: stopDate, date: stopDate, place: stopPlace, area: String(form.get("stopArea") || stopPlace) });
                    }
                    setSettingsSaved(false);
                    void api<Specialty>(withLang(`/api/specialties/${spec.id}/settings`, locale), {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        lang: locale,
                        open: form.get("open"),
                        close: form.get("close"),
                        step: Number(form.get("step")),
                        closedWeekday: Number(form.get("closedWeekday")),
                        prices,
                        photo: form.get("photo"),
                        stops,
                        doctorId,
                        doctorOpen: form.get("doctorOpen"),
                        doctorClose: form.get("doctorClose"),
                        offWeekdays: form.getAll("off").map(Number),
                      }),
                    }).then((next) => { setSpec(next); setSettingsSaved(true); return loadDay(dateKey); }).catch(report);
                  }}
                >
                  <div className="grid items-start gap-5 lg:grid-cols-2">
                    <section className={cn(panel, "grid gap-4")}>
                      <h3 className="flex items-center gap-2 font-bold"><UserCheck className="size-4 text-brand" />{t.doctorShift}</h3>
                      <div className="flex flex-wrap gap-2">
                        {(spec.doctors ?? []).map((doctor) => (
                          <button key={doctor.id} type="button" onClick={() => setDoctorId(doctor.id)} className={chip(doctor.id === doctorId)}>
                            {doctor.name}
                          </button>
                        ))}
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <FieldLabel label={t.openTime}>
                          <input name="doctorOpen" defaultValue={board.settings.doctorShifts?.[doctorId]?.open || ""} dir="ltr" placeholder="12:00" className={cn(field, "font-latin")} />
                        </FieldLabel>
                        <FieldLabel label={t.closeTime}>
                          <input name="doctorClose" defaultValue={board.settings.doctorShifts?.[doctorId]?.close || ""} dir="ltr" placeholder="20:00" className={cn(field, "font-latin")} />
                        </FieldLabel>
                      </div>
                      <div>
                        <p className="mb-2 text-sm font-bold">{t.doctorOff}</p>
                        <div className="flex flex-wrap gap-2">
                          {[0, 1, 2, 3, 4, 5, 6].map((weekday) => (
                            <label
                              key={weekday}
                              className="flex cursor-pointer items-center gap-2 rounded-full border border-black/10 px-3 py-1.5 text-sm font-semibold text-black/65 transition has-[:checked]:border-brand has-[:checked]:bg-brand/10 has-[:checked]:text-brand"
                            >
                              <input type="checkbox" name="off" value={weekday} defaultChecked={board.settings.doctorShifts?.[doctorId]?.offWeekdays?.includes(weekday)} className="size-3.5 accent-[var(--color-brand)]" />
                              {weekdayByIndex(weekday, locale)}
                            </label>
                          ))}
                        </div>
                      </div>
                    </section>
                    <section className={cn(panel, "grid gap-4")}>
                      <h3 className="flex items-center gap-2 font-bold"><Clock className="size-4 text-brand" />{t.hours}</h3>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <FieldLabel label={t.openTime}>
                          <input name="open" defaultValue={board.settings.open} dir="ltr" className={cn(field, "font-latin")} />
                        </FieldLabel>
                        <FieldLabel label={t.closeTime}>
                          <input name="close" defaultValue={board.settings.close} dir="ltr" className={cn(field, "font-latin")} />
                        </FieldLabel>
                        <FieldLabel label={t.slotStep}>
                          <input name="step" defaultValue={String(board.settings.step)} dir="ltr" className={cn(field, "font-latin")} />
                        </FieldLabel>
                      </div>
                      {spec.kind === "field" ? null : (
                        <FieldLabel label={t.closedDay}>
                          <select name="closedWeekday" defaultValue={String(board.settings.closedWeekday)} className={field}>
                            {[0, 1, 2, 3, 4, 5, 6].map((weekday) => <option key={weekday} value={weekday}>{weekdayByIndex(weekday, locale)}</option>)}
                          </select>
                        </FieldLabel>
                      )}
                    </section>
                  </div>
                  <section className={cn(panel, "grid gap-4")}>
                    <h3 className="flex items-center gap-2 font-bold"><Wallet className="size-4 text-brand" />{t.pricesTitle}</h3>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {spec.services.map((service) => (
                        <FieldLabel key={service.id} label={service.name}>
                          <input name={`price-${service.id}`} defaultValue={board.settings.prices[service.id] || service.price} className={field} />
                        </FieldLabel>
                      ))}
                    </div>
                  </section>
                  <section className={cn(panel, "grid gap-4")}>
                    <FieldLabel label={t.photoLabel}>
                      <input name="photo" defaultValue={board.settings.photo} dir="ltr" placeholder="https://" className={cn(field, "font-latin")} />
                    </FieldLabel>
                    {spec.kind === "field" ? (
                      <div className="grid gap-2 sm:grid-cols-3">
                        <input name="stopDate" type="date" className={field} />
                        <input name="stopPlace" className={field} />
                        <input name="stopArea" className={field} />
                      </div>
                    ) : null}
                  </section>
                  <div className={cn(panel, "sticky bottom-4 flex flex-wrap items-center justify-between gap-3 py-3")}>
                    <button type="button" onClick={() => void clearBookings().catch(report)} className={btn("ghost", "md", "text-black/55 hover:text-red-600")}>
                      {t.clearDemo}
                    </button>
                    <div className="flex items-center gap-3">
                      {settingsSaved ? <p className="text-sm font-bold text-emerald-600">{t.settingsSaved}</p> : null}
                      <button type="submit" className={btn("primary", "md")}>
                        <Save className="size-4" />
                        {t.saveClinic}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            ) : null}
          </section>
        ) : null}
      </main>

          <ActionBar
            screen={screen}
            time={time}
            saving={saving}
            copied={copied}
            field={spec?.kind === "field"}
            waitMode={waitMode}
            labels={t}
            summary={service ? [service.name, screen !== "services" && time ? whenLabel : service.price].filter(Boolean).join(" · ") : ""}
        onNext={() => void showTime().catch(report)}
        onBack={() => go(screen === "details" ? "time" : "services")}
        onStops={() => go("stops")}
        onDetails={() => time && go("details")}
        onConfirm={() => void confirmBooking()}
        onStaff={() => void showStaff().catch(report)}
        onCopy={() => {
          void navigator.clipboard.writeText(reminder);
          setCopied(true);
        }}
      />
      </div>
    </div>
  );
}

function codeOf(caught: unknown) {
  return caught instanceof ApiError ? caught.code : "request_failed";
}

function clinicPhoto(id: string) {
  return `/clinics/${id}.jpg`;
}

function ClinicProfile({
  spec,
  photo,
  place,
  area,
  doctorLabel,
  areaLabel,
}: {
  spec: Specialty;
  photo: string;
  place?: string;
  area: string;
  doctorLabel: string;
  areaLabel: string;
}) {
  return (
    <section className={cn("relative mb-8 overflow-hidden rounded-3xl text-white", photo ? "bg-black" : "bg-gradient-to-br from-brand to-black")}>
      {photo ? <img src={photo} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" /> : null}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
      <div className="relative flex min-h-56 flex-col justify-end p-6 sm:min-h-64 sm:p-8">
        <span className="w-fit rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur">{spec.label}</span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{spec.clinic.name}</h1>
        <p className="mt-2 max-w-xl leading-7 text-white/80">{spec.blurb}</p>
        <dl className="mt-5 flex flex-wrap gap-2">
          <div className="flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-sm backdrop-blur">
            <Stethoscope className="size-4 text-white/70" />
            <dt className="sr-only">{doctorLabel}</dt>
            <dd className="font-semibold">{(spec.doctors ?? []).filter((doctor) => doctor.visible !== false).map((doctor) => doctor.name).join(" · ") || spec.clinic.doctor}</dd>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-sm backdrop-blur">
            <MapPin className="size-4 text-white/70" />
            <dt className="sr-only">{areaLabel}</dt>
            <dd className="font-semibold">{place || area}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

function Heading({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-xl font-bold">{title}</h2>
      {hint ? <p className="mt-1 text-sm text-black/70">{hint}</p> : null}
    </div>
  );
}

function NavButton({ active, onClick, children, className }: { active: boolean; onClick: () => void; children: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={btn(active ? "primary" : "outline", "md", cn("h-9 px-3 sm:h-10 sm:px-4", className))}
    >
      {children}
    </button>
  );
}

function LangButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={segment(active)}
    >
      {children}
    </button>
  );
}

const panel = "rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm shadow-black/[0.02]";
const field = "h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-normal outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10";
const segBtn = "inline-flex h-8 items-center gap-1.5 px-3 text-xs font-semibold transition-colors";

const statusTone: Record<VisitStatus, string> = {
  new: "bg-brand/10 text-brand",
  confirmed: "bg-sky-50 text-sky-700",
  waiting: "bg-amber-50 text-amber-700",
  arrived: "bg-emerald-50 text-emerald-700",
  missed: "bg-red-50 text-red-700",
  cancelled: "bg-black/5 text-black/50",
};

const payTone: Record<Appointment["pay"], string> = {
  paid: "bg-emerald-50 text-emerald-700",
  deposit: "bg-amber-50 text-amber-700",
  due: "bg-black/5 text-black/55",
};

function Stat({ value, label, icon }: { value: number | string; label: string; icon: ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-black/[0.06] bg-white p-4 shadow-sm shadow-black/[0.02]">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand [&_svg]:size-5">{icon}</span>
      <div className="min-w-0">
        <b className="font-latin block text-2xl leading-none">{value}</b>
        <span className="mt-1 block truncate text-xs text-black/55">{label}</span>
      </div>
    </div>
  );
}

function PanelHead({ icon, title, hint, count }: { icon: ReactNode; title: string; hint?: string; count?: number }) {
  return (
    <div className="flex items-center gap-3 border-b border-black/5 px-5 py-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand [&_svg]:size-4">{icon}</span>
      <div className="min-w-0 flex-1">
        <h3 className="font-bold">{title}</h3>
        {hint ? <p className="truncate text-xs text-black/50">{hint}</p> : null}
      </div>
      {count !== undefined ? <span className="font-latin rounded-full bg-black/5 px-2.5 py-0.5 text-xs font-bold text-black/60">{count}</span> : null}
    </div>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="px-5 py-10 text-center text-sm text-black/45">{children}</p>;
}

function DayPill({ active, onClick, top, main }: { active: boolean; onClick: () => void; top: string; main: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "min-w-20 shrink-0 rounded-xl border px-3 py-2 text-center transition-all duration-200",
        active ? "border-brand bg-brand text-white shadow-md shadow-brand/25" : "border-black/10 bg-white hover:border-brand/40",
      )}
    >
      <span className={cn("block truncate text-xs", active ? "text-white/80" : "text-black/50")}>{top}</span>
      <b className="font-latin block text-xl leading-7">{main}</b>
    </button>
  );
}

function IconAction({ label, onClick, href, danger, children }: { label: string; onClick?: () => void; href?: string; danger?: boolean; children: ReactNode }) {
  const className = cn(
    "grid size-8 place-items-center rounded-lg border border-black/10 text-black/55 transition-colors [&_svg]:size-4",
    danger ? "hover:border-red-200 hover:bg-red-50 hover:text-red-600" : "hover:border-brand/30 hover:bg-brand/5 hover:text-brand",
  );
  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" title={label} aria-label={label} className={className}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} title={label} aria-label={label} className={className}>
      {children}
    </button>
  );
}

function FieldLabel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid gap-1.5 text-sm font-semibold text-black/75">
      {label}
      {children}
    </label>
  );
}

function Summary({
  labels,
  patient,
  clinic,
  doctor,
  service,
  price,
  when,
}: {
  labels: { patient: string; serviceLabel: string; when: string; doctor: string; priceLabel: string; summaryTitle: string };
  patient?: string;
  clinic: string;
  doctor: string;
  service: string;
  price: string;
  when: string;
}) {
  return (
    <aside className="h-fit overflow-hidden rounded-3xl border border-black/10 bg-white lg:sticky lg:top-36">
      <div className="bg-gradient-to-br from-brand to-brand-dark px-5 py-4 text-white">
        <p className="text-xs font-semibold text-white/75">{labels.summaryTitle}</p>
        <p className="mt-1 text-lg font-bold">{clinic}</p>
      </div>
      <div className="grid gap-1 p-2">
        {patient ? <Row icon={<UserRound />} label={labels.patient} value={patient} /> : null}
        {doctor ? <Row icon={<Stethoscope />} label={labels.doctor} value={doctor} /> : null}
        <Row icon={<ClipboardList />} label={labels.serviceLabel} value={service} />
        <Row icon={<CalendarDays />} label={labels.when} value={when} />
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-dashed border-black/15 px-5 py-4">
        <span className="text-sm font-semibold text-black/60">{labels.priceLabel}</span>
        <b className="text-lg text-brand">{price}</b>
      </div>
    </aside>
  );
}

function Row({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl px-3 py-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand [&_svg]:size-4">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs text-black/50">{label}</p>
        <p className="truncate font-bold">{value}</p>
      </div>
    </div>
  );
}

function initialOf(name: string) {
  return name.replace(/^(د\.|Dr\.)\s*/i, "").trim().charAt(0) || "?";
}

function monthName(date: Date, locale: "ar" | "en") {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", { month: "short" }).format(date);
}

function ActionBar({
  screen,
  time,
  saving,
  copied,
  field,
  waitMode,
  labels,
  summary,
  onNext,
  onBack,
  onStops,
  onDetails,
  onConfirm,
  onStaff,
  onCopy,
}: {
  screen: Screen;
  time: string | null;
  saving: boolean;
  copied: boolean;
  field: boolean;
  waitMode: boolean;
  labels: {
    newFromPatient: string;
    continueTime: string;
    back: string;
    continue: string;
    saving: string;
    confirm: string;
    joinWait: string;
    showInSchedule: string;
    copied: string;
    copyReminder: string;
  };
  summary: string;
  onNext: () => void;
  onBack: () => void;
  onStops: () => void;
  onDetails: () => void;
  onConfirm: () => void;
  onStaff: () => void;
  onCopy: () => void;
}) {
  if (screen === "loading" || screen === "offline" || screen === "specialties" || screen === "stops" || screen === "desk" || screen === "staff") {
    return null;
  }

  if (screen === "services") {
    return (
      <Bar summary={summary}>
        {field ? <Ghost onClick={onStops}>{labels.back}</Ghost> : null}
        <Primary onClick={onNext}>{labels.continueTime}</Primary>
      </Bar>
    );
  }

  if (screen === "time") {
    return (
      <Bar summary={summary}>
        <Ghost onClick={onBack}>{labels.back}</Ghost>
        <Primary disabled={!time} onClick={onDetails}>{labels.continue}</Primary>
      </Bar>
    );
  }

  if (screen === "details") {
    return (
      <Bar summary={summary}>
        <Ghost onClick={onBack}>{labels.back}</Ghost>
        <Primary disabled={saving} onClick={onConfirm}>{saving ? labels.saving : waitMode ? labels.joinWait : labels.confirm}</Primary>
      </Bar>
    );
  }

  return (
    <Bar>
      <Primary onClick={onStaff}>{labels.showInSchedule}</Primary>
      <Ghost onClick={onCopy}>{copied ? labels.copied : labels.copyReminder}</Ghost>
    </Bar>
  );
}

function Bar({ children, summary }: { children: ReactNode; summary?: string }) {
  return (
    <div className="no-print sticky bottom-0 w-full border-t border-black/10 bg-white/90 py-3 shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.12)] backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
        {summary ? <p className="hidden min-w-0 truncate text-sm font-semibold text-black/60 sm:block">{summary}</p> : <span />}
        <div className="flex flex-1 gap-3 sm:flex-none [&>button]:flex-1 sm:[&>button]:flex-none">{children}</div>
      </div>
    </div>
  );
}

function Primary({ children, onClick, disabled }: { children: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} className={btn("primary", "lg", "min-w-40")}>
      {children}
    </button>
  );
}

function Ghost({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={btn("outline", "lg")}>
      {children}
    </button>
  );
}
