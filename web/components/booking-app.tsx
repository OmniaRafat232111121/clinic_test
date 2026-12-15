"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ApiError, api, withLang } from "@/lib/api";
import { dayLabel, formatSlot, keyOf, parseKey, upcomingDays, weekdayByIndex, weekdayName } from "@/lib/dates";
import { statusLabel } from "@/lib/i18n";
import { egyptianMobile, whatsAppLink } from "@/lib/phone";
import type { Appointment, BookingResult, ClinicBoard, DayView, ReminderItem, Screen, Specialty, SpecialtyListItem, VisitStatus } from "@/lib/types";
import { useLocale } from "@/components/locale";

export function BookingApp() {
  const { locale, setLocale, t, ready } = useLocale();
  const [clinicId, setClinicId] = useState<string | null>(null);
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
  const [repeatSeries, setRepeatSeries] = useState(false);
  const [seriesCount, setSeriesCount] = useState(1);
  const [patientQuery, setPatientQuery] = useState("");
  const [patientHits, setPatientHits] = useState<{ phone: string; name: string; note: string }[]>([]);
  const [receipt, setReceipt] = useState<Appointment | null>(null);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const specialtyId = spec?.id;

  useEffect(() => {
    setClinicId(new URLSearchParams(window.location.search).get("clinic") ?? "");
  }, []);

  useEffect(() => {
    if (!ready || clinicId === null || clinicId) return;
    let active = true;
    api<SpecialtyListItem[]>(withLang("/api/specialties", locale))
      .then((items) => {
        if (!active) return;
        setSpecialties(items);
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
    const code = sessionStorage.getItem(`clinic-desk:${specialtyId}`) ?? "";
    const path = withLang(`/api/specialties/${specialtyId}/days/${dateKey}`, locale);
    const doctor = doctorId ? `&doctor=${encodeURIComponent(doctorId)}` : "";
    api<DayView>(`${code ? `${path}&code=${encodeURIComponent(code)}` : path}${doctor}`)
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

  async function chooseSpecialty(id: string) {
    const next = await api<Specialty>(withLang(`/api/specialties/${id}`, locale));
    setSpec(next);
    setServiceId(next.services[0]?.id ?? null);
    setDateKey(null);
    setTime(null);
    setDay(null);
    setName("");
    setPhone("");
    go(next.kind === "field" ? "stops" : "services");
  }

  function deskCode() {
    if (!spec) return "";
    return sessionStorage.getItem(`clinic-desk:${spec.id}`) ?? "";
  }

  function dayPath(id: string, key: string) {
    const code = sessionStorage.getItem(`clinic-desk:${id}`) ?? "";
    const path = withLang(`/api/specialties/${id}/days/${key}`, locale);
    const doctor = doctorId ? `&doctor=${encodeURIComponent(doctorId)}` : "";
    return `${code ? `${path}&code=${encodeURIComponent(code)}` : path}${doctor}`;
  }

  async function loadReminders(id: string) {
    const code = sessionStorage.getItem(`clinic-desk:${id}`) ?? "";
    if (!code) {
      setReminders([]);
      return;
    }
    const next = await api<ReminderItem[]>(`${withLang(`/api/specialties/${id}/reminders`, locale)}&code=${encodeURIComponent(code)}`);
    setReminders(next);
  }

  async function loadDay(key: string) {
    if (!spec) return;
    const next = await api<DayView>(dayPath(spec.id, key));
    setDay(next);
    setDateKey(key);
    const code = sessionStorage.getItem(`clinic-desk:${spec.id}`) ?? "";
    if (code) {
      const loaded = await api<ClinicBoard>(`${withLang(`/api/specialties/${spec.id}/board`, locale)}&code=${encodeURIComponent(code)}&date=${key}`);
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
    if (!deskCode()) {
      setDeskInput("");
      go("desk");
      return;
    }
    await loadReminders(spec.id);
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
    await api(withLang(`/api/specialties/${spec.id}/desk`, locale), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: deskInput.trim() }),
    });
    sessionStorage.setItem(`clinic-desk:${spec.id}`, deskInput.trim());
    await showStaff();
  }

  async function changeStatus(id: string, status: VisitStatus) {
    if (!spec || !dateKey) return;
    await api(withLang(`/api/specialties/${spec.id}/bookings/${id}/status`, locale), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: deskCode(), status }),
    });
    await loadDay(dateKey);
    await loadReminders(spec.id);
  }

  async function toggleBlock(timeValue: string, blocked: boolean) {
    if (!spec || !dateKey) return;
    await api(withLang(`/api/specialties/${spec.id}/blocks`, locale), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: deskCode(), date: dateKey, time: timeValue, blocked, doctorId }),
    });
    await loadDay(dateKey);
  }

  async function cyclePay(id: string, pay: "due" | "deposit" | "paid") {
    if (!spec || !dateKey) return;
    const nextPay = pay === "due" ? "deposit" : pay === "deposit" ? "paid" : "due";
    await api(withLang(`/api/specialties/${spec.id}/bookings/${id}/pay`, locale), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: deskCode(), pay: nextPay }),
    });
    await loadDay(dateKey);
  }

  async function sendReminder(item: ReminderItem) {
    if (!spec) return;
    const text = `${item.text}\n${window.location.origin}/reply?clinic=${spec.id}&booking=${item.id}`;
    window.open(whatsAppLink(item.phone, text), "_blank", "noopener,noreferrer");
    await api(withLang(`/api/specialties/${spec.id}/bookings/${item.id}/reminder`, locale), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: deskCode(), kind: item.kind }),
    });
    await loadReminders(spec.id);
  }

  useEffect(() => {
    if (!spec?.doctors?.length) return;
    if (!spec.doctors.some((doctor) => doctor.id === doctorId)) setDoctorId(spec.doctors[0].id);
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

  return (
    <div className="flex min-h-screen w-full flex-col bg-white text-black">
      <div className="h-1 w-full bg-brand" />
      <header className="no-print sticky top-0 z-20 w-full border-b border-black/10 bg-white">
        <div className="flex w-full flex-wrap items-end justify-between gap-4 px-6 py-5 lg:px-10">
          <div>
            <p className="text-sm font-bold text-brand">
              {spec ? t.eyebrow(spec.label, selectedStop?.area || spec.clinic.area) : t.brand}
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">
              {!spec ? t.pickSpecialty : screen === "staff" ? t.clinicSchedule : screen === "stops" ? t.stops : spec.clinic.name}
            </h1>
            <p className="mt-1 text-sm text-black/70">{spec ? selectedStop?.place || spec.clinic.doctor : t.sameSystem}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {spec ? (
              <nav className="flex flex-wrap gap-2">
                <NavButton active={bookingOn} onClick={() => go(spec.kind === "field" ? "stops" : "services")}>{t.booking}</NavButton>
                <NavButton active={screen === "staff"} onClick={() => void showStaff().catch(report)}>{t.schedule}</NavButton>
                {clinicId ? null : (
                  <NavButton
                    active={false}
                    onClick={() => {
                      setSpec(null);
                      setTime(null);
                      setDay(null);
                      go("specialties");
                    }}
                  >
                    {t.specialtiesNav}
                  </NavButton>
                )}
              </nav>
            ) : null}
            <div className="flex border border-black">
              <LangButton active={locale === "ar"} onClick={() => setLocale("ar")}>عربي</LangButton>
              <LangButton active={locale === "en"} onClick={() => setLocale("en")}>EN</LangButton>
            </div>
          </div>
        </div>
        {step ? (
          <div className="flex w-full gap-2 px-6 pb-4 lg:px-10">
            {Array.from({ length: stepCount }, (_, index) => index + 1).map((item) => (
              <div key={item} className={`h-1 flex-1 ${item <= step ? "bg-brand" : "bg-black/10"}`} />
            ))}
          </div>
        ) : null}
      </header>

      <main className="w-full flex-1 px-6 py-8 lg:px-10">
        {spec ? (
          <img
            src={selectedStop ? clinicPhoto(selectedStop.id) : spec.photo || clinicPhoto(spec.id)}
            alt={selectedStop?.place || spec.clinic.name}
            className="mb-8 h-56 w-full object-cover sm:h-72"
          />
        ) : null}
        {screen === "loading" ? <Heading title={t.loading} /> : null}
        {screen === "offline" ? (
          <Heading title={errorCode === "missing_specialty" ? error : t.offlineTitle} hint={errorCode === "missing_specialty" ? undefined : t.offlineHint} />
        ) : null}
        {screen === "specialties" ? (
          <section>
            <Heading title={t.specialties} hint={t.specialtiesHint} />
            {error ? <p className="mb-4 font-bold text-brand">{error}</p> : null}
            <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {specialties.map((item) => (
                <div key={item.id} className="overflow-hidden border border-black/15 bg-white">
                  <button
                    type="button"
                    onClick={() => void chooseSpecialty(item.id).catch(report)}
                    className="w-full text-start transition hover:border-brand"
                  >
                    <img src={clinicPhoto(item.id)} alt="" className="aspect-[16/9] w-full object-cover" />
                    <div className="p-5">
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="text-xl font-bold">{item.label}</span>
                        <span className="text-sm font-bold text-brand">{item.kind === "field" ? t.fieldBadge : t.servicesCount(item.serviceCount)}</span>
                      </div>
                      <div className="mt-3 flex justify-between gap-4 text-sm text-black/70">
                        <span>{item.blurb}</span>
                        <span>{item.area}</span>
                      </div>
                      <span className="mt-3 block text-sm font-bold text-black">{t.deskCode(item.deskCode)}</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const url = `${window.location.origin}/?clinic=${item.id}`;
                      void navigator.clipboard.writeText(url);
                      setLinkCopied(item.id);
                    }}
                    className="w-full border-t border-black/10 px-5 py-3 text-start text-sm font-bold text-brand"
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
                    className={`overflow-hidden border text-start ${selected ? "border-brand bg-brand/10" : "border-black/15 bg-white"}`}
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
                    onClick={() => setServiceId(item.id)}
                    className={`border p-5 text-start ${selected ? "border-brand bg-brand/10" : "border-black/15 bg-white"}`}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-lg font-bold">{item.name}</span>
                      <span className="text-sm font-bold text-brand">{item.price}</span>
                    </div>
                    <div className="mt-3 flex justify-between gap-4 text-sm text-black/70">
                      <span>{item.detail}</span>
                      <span>{t.minutes(item.minutes)}</span>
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
            {spec.kind === "field" ? null : <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {upcomingDays().map((date) => {
                const key = keyOf(date);
                const isClosed = closed(date);
                const selected = key === dateKey;
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={isClosed}
                    onClick={() => {
                      setTime(null);
                      void loadDay(key).catch(report);
                    }}
                    className={`border px-3 py-4 text-center disabled:opacity-40 ${selected ? "border-brand bg-brand/10" : "border-black/15 bg-white"}`}
                  >
                    <strong className="block text-2xl">{date.getDate()}</strong>
                    <span className="mt-1 block text-sm text-black/70">{isClosed ? t.off : weekdayName(date, locale)}</span>
                  </button>
                );
              })}
            </div>}
            <div className="mb-4 mt-6 flex flex-wrap gap-2">
              {(spec.doctors ?? []).map((doctor) => (
                <button key={doctor.id} type="button" onClick={() => { setDoctorId(doctor.id); setTime(null); setWaitMode(false); }} className={`border px-4 py-2 font-bold ${doctor.id === doctorId ? "border-brand bg-brand/10" : "border-black/15"}`}>
                  {doctor.name}
                </button>
              ))}
            </div>
            <h2 className="mb-4 text-lg font-bold">{t.appointments}</h2>
            <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
              {(day?.slots ?? []).map((slot) => {
                const selected = time === slot.time;
                return (
                  <button
                    key={slot.time}
                    type="button"
                    disabled={slot.blocked}
                    onClick={() => { setWaitMode(Boolean(slot.taken)); setTime(slot.time); }}
                    className={`border px-3 py-4 text-center font-bold disabled:opacity-40 ${selected ? "border-brand bg-brand/10" : "border-black/15 bg-white"}`}
                  >
                    <span className="block">{formatSlot(slot.time, locale)}</span>
                    <small className="mt-1 block text-xs font-bold text-black/60">
                      {slot.blocked ? t.blocked : slot.taken ? t.waitlist : selected && waitMode ? t.waitlist : selected ? t.selected : t.free}
                    </small>
                  </button>
                );
              })}
            </div>
          </section>
        ) : null}

        {screen === "details" && spec && service && dateKey && time ? (
          <section className="grid w-full gap-6 lg:grid-cols-2">
            <div>
              <Heading title={waitMode ? t.waitlist : t.patientDetails} hint={waitMode ? t.joinWait : undefined} />
              {service && (service.sessions || 0) > 1 && !waitMode ? (
                <label className="mb-4 flex items-center gap-2 text-sm font-bold">
                  <input type="checkbox" checked={repeatSeries} onChange={(event) => setRepeatSeries(event.target.checked)} />
                  {t.repeatSessions}
                </label>
              ) : null}
              {error ? <p className="mb-4 font-bold text-brand">{error}</p> : null}
              <label className="mb-4 block text-sm font-bold">
                {t.name}
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  placeholder={t.namePlaceholder}
                  className="mt-2 w-full border border-black/15 bg-white px-4 py-3 text-base outline-none focus:border-brand"
                />
              </label>
              <label className="block text-sm font-bold">
                {t.phone}
                <input
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  inputMode="tel"
                  autoComplete="tel"
                  dir="ltr"
                  lang="en"
                  placeholder={t.phonePlaceholder}
                  className="font-latin mt-2 w-full border border-black/15 bg-white px-4 py-3 text-left text-base tracking-wide outline-none focus:border-brand"
                />
                <span className="mt-2 block text-sm font-normal text-black/60">{t.phoneHint}</span>
                {localPhone && localPhone !== phone.trim() ? (
                  <span dir="ltr" lang="en" className="font-latin mt-1 block text-left text-sm font-bold text-brand">
                    {t.phoneAs(localPhone)}
                  </span>
                ) : null}
              </label>
            </div>
            <Summary labels={t} service={service.name} when={whenLabel} />
          </section>
        ) : null}

        {screen === "done" && spec && service && dateKey && time ? (
          <section className="grid w-full gap-6 lg:grid-cols-2">
            <div>
              <div className="mb-4 grid h-14 w-14 place-items-center bg-brand text-2xl font-bold text-white">✓</div>
              <Heading title={t.booked} hint={seriesCount > 1 ? t.seriesBooked(seriesCount) : t.bookedHint} />
              <Summary labels={t} patient={name.trim()} service={service.name} when={whenLabel} />
            </div>
            <div className="border border-brand bg-brand/10 p-5 leading-8 whitespace-pre-wrap">
              <span className="mb-2 block text-sm font-bold text-brand">{t.whatsapp} · {spec.clinic.name}</span>
              {reminder}
              {bookingId ? (
                <a
                  href={whatsAppLink(phone, `${reminder}\n${window.location.origin}/reply?clinic=${spec.id}&booking=${bookingId}`)}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-block bg-brand px-4 py-2 text-sm font-bold text-white"
                >
                  {t.openWhatsApp}
                </a>
              ) : null}
            </div>
          </section>
        ) : null}

        {screen === "desk" && spec ? (
          <section className="max-w-md">
            <Heading title={t.deskTitle} hint={t.deskHint} />
            {error ? <p className="mb-4 font-bold text-brand">{error}</p> : null}
            <input
              value={deskInput}
              onChange={(event) => setDeskInput(event.target.value)}
              inputMode="numeric"
              autoComplete="off"
              className="font-latin w-full border border-black/15 px-4 py-3 text-left text-base outline-none focus:border-brand"
            />
            <button type="button" onClick={() => void unlockDesk().catch(report)} className="mt-4 bg-brand px-5 py-3 font-bold text-white">
              {t.deskAction}
            </button>
          </section>
        ) : null}

        {screen === "staff" && spec && dateKey ? (
          <section>
            <div className="no-print">
            <Heading title={t.reminders} />
            <div className="mb-8 grid w-full gap-3">
              {reminders.map((item) => (
                <div key={`${item.id}-${item.kind}`} className="flex flex-wrap items-center justify-between gap-3 border border-black/15 p-4">
                  <div>
                    <strong>{item.name}</strong>
                    <span className="mt-1 block text-sm text-black/70">
                      {item.kind === "two_hours" ? t.twoHours : t.dayBefore} · {dayLabel(parseKey(item.dateKey), locale)} · {formatSlot(item.time, locale)}
                    </span>
                  </div>
                  {item.due ? (
                    <button type="button" onClick={() => void sendReminder(item).catch(report)} className="bg-brand px-4 py-2 text-sm font-bold text-white">
                      {t.sendWhatsApp}
                    </button>
                  ) : (
                    <span className="text-sm font-bold text-black/50">{t.reminderLater}</span>
                  )}
                </div>
              ))}
            </div>
            </div>
            <div className="mb-6 grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
              <Stat value={(day?.appointments.filter((item) => item.status !== "cancelled").length ?? 0).toString()} label={t.dayCount} />
              <Stat value={(day?.appointments.filter((item) => item.status === "waiting").length ?? 0).toString()} label={t.waitingCount} />
              <Stat value={(day?.appointments.filter((item) => item.status === "new").length ?? 0).toString()} label={t.newCount} />
            </div>
            <div className={`grid w-full gap-3 ${spec.kind === "field" ? "grid-cols-1 md:grid-cols-3" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"}`}>
              {spec.kind === "field"
                ? spec.stops.map((stop) => {
                    const selected = stop.date === dateKey;
                    return (
                      <button
                        key={stop.date}
                        type="button"
                        onClick={() => void loadDay(stop.date).catch(report)}
                        className={`border px-3 py-4 text-start ${selected ? "border-brand bg-brand/10" : "border-black/15 bg-white"}`}
                      >
                        <strong className="block text-lg">{stop.place}</strong>
                        <span className="mt-1 block text-sm text-black/70">{dayLabel(parseKey(stop.date), locale)}</span>
                      </button>
                    );
                  })
                : upcomingDays().filter((date) => !closed(date)).map((date) => {
                    const key = keyOf(date);
                    const selected = key === dateKey;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => void loadDay(key).catch(report)}
                        className={`border px-3 py-4 text-center ${selected ? "border-brand bg-brand/10" : "border-black/15 bg-white"}`}
                      >
                        <strong className="block text-2xl">{date.getDate()}</strong>
                        <span className="mt-1 block text-sm text-black/70">{weekdayName(date, locale)}</span>
                      </button>
                    );
                  })}
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {(spec.doctors ?? []).map((doctor) => (
                <button key={doctor.id} type="button" onClick={() => setDoctorId(doctor.id)} className={`border px-4 py-2 font-bold ${doctor.id === doctorId ? "border-brand bg-brand/10" : "border-black/15"}`}>
                  {doctor.name}
                </button>
              ))}
              <button type="button" onClick={() => window.print()} className="no-print border border-black px-4 py-2 font-bold">{t.printDay}</button>
            </div>
            <div className="mt-8 w-full overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-start">
                <thead>
                  <tr className="border-b-2 border-black">
                    <th className="py-3 font-bold">{t.time}</th>
                    <th className="py-3 font-bold">{t.patient}</th>
                    <th className="py-3 font-bold">{t.serviceLabel}</th>
                    <th className="py-3 font-bold">{t.status}</th>
                    <th className="py-3 font-bold" />
                  </tr>
                </thead>
                <tbody>
                  {(day?.slots ?? []).map((slot) => {
                    const visit = (day?.appointments ?? []).find((item) => item.time === slot.time && item.status !== "cancelled");
                    return (
                      <tr key={slot.time} className="border-b border-black/10">
                        <td className="py-4 font-bold">{formatSlot(slot.time, locale)}</td>
                        <td className="py-4">
                          <div>{visit ? visit.name : "—"}</div>
                          {visit && visit.sessionsTotal > 0 ? <div className="text-sm text-black/60">{t.sessionsOf(visit.sessions, visit.sessionsTotal)}</div> : null}
                        </td>
                        <td className="py-4">{visit ? visit.serviceName : "—"}</td>
                        <td className="py-4">
                          <span className={visit?.status === "new" ? "bg-brand px-3 py-1 text-sm font-bold text-white" : visit && (visit.status === "confirmed" || visit.status === "arrived") ? "bg-black px-3 py-1 text-sm font-bold text-white" : slot.blocked ? "border border-brand px-3 py-1 text-sm font-bold text-brand" : "border border-black/20 px-3 py-1 text-sm font-bold text-black/60"}>
                            {visit ? statusLabel[locale][visit.status] : slot.blocked ? t.blocked : t.free}
                          </span>
                        </td>
                        <td className="py-4">
                          {visit?.id ? (
                            <span className="flex flex-wrap gap-2">
                              <button type="button" onClick={() => void changeStatus(visit.id, "arrived").catch(report)} className="border border-black px-2 py-1 text-xs font-bold">{t.arrived}</button>
                              <button type="button" onClick={() => void changeStatus(visit.id, "missed").catch(report)} className="border border-black px-2 py-1 text-xs font-bold">{t.missed}</button>
                              <button type="button" onClick={() => void changeStatus(visit.id, "cancelled").catch(report)} className="border border-black px-2 py-1 text-xs font-bold">{t.cancelVisit}</button>
                              <button type="button" onClick={() => void cyclePay(visit.id, visit.pay).catch(report)} className="border border-brand px-2 py-1 text-xs font-bold text-brand">{visit.pay === "paid" ? t.payPaid : visit.pay === "deposit" ? t.payDeposit : t.payDue}</button>
                              <button type="button" onClick={() => setReceipt(visit)} className="border border-black px-2 py-1 text-xs font-bold">{t.receipt}</button>
                              {visit.status === "arrived" ? (
                                <a href={whatsAppLink(visit.phone, locale === "ar" ? `مرحباً ${visit.name}، شكراً لزيارتك ${spec.clinic.name}. لو عايز متابعة، رد على الرسالة.` : `Hello ${visit.name}, thank you for visiting ${spec.clinic.name}. Reply if you want a follow-up.`)} target="_blank" rel="noreferrer" className="border border-black px-2 py-1 text-xs font-bold">{t.followUp}</a>
                              ) : null}
                            </span>
                          ) : visit ? null : (
                            <button type="button" onClick={() => void toggleBlock(slot.time, !slot.blocked).catch(report)} className="border border-black/20 px-2 py-1 text-xs font-bold">
                              {slot.blocked ? t.unblockSlot(formatSlot(slot.time, locale)) : t.blockSlot(formatSlot(slot.time, locale))}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {board ? (
              <div className="no-print mt-8 grid gap-6 border-t border-black/10 pt-6">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <Stat value={String(board.report.booked)} label={t.dayCount} />
                  <Stat value={String(board.report.arrived)} label={t.reportArrived} />
                  <Stat value={String(board.report.missed)} label={t.reportMissed} />
                  <Stat value={String(board.report.due)} label={t.reportDue} />
                </div>
                {board.week ? (
                  <p className="text-sm font-bold">{t.weekReport}: {board.week.booked} {t.dayCount} · {board.week.arrived} {t.reportArrived} · {board.week.missed} {t.reportMissed}</p>
                ) : null}
                <form className="flex flex-wrap gap-2" onSubmit={(event) => {
                  event.preventDefault();
                  const q = new FormData(event.currentTarget).get("q");
                  void api<{ phone: string; name: string; note: string }[]>(`${withLang(`/api/specialties/${spec.id}/patients/search`, locale)}&code=${encodeURIComponent(deskCode())}&q=${encodeURIComponent(String(q || ""))}`)
                    .then(setPatientHits)
                    .catch(report);
                }}>
                  <input name="q" value={patientQuery} onChange={(event) => setPatientQuery(event.target.value)} placeholder={t.searchPatients} className="min-w-60 flex-1 border border-black/15 px-3 py-2" />
                  <button type="submit" className="border border-black px-4 py-2 font-bold">{t.searchPatients}</button>
                </form>
                {patientHits.map((hit) => (
                  <p key={hit.phone} className="border-b border-black/10 py-2">{hit.name} · <span className="font-latin" dir="ltr">{hit.phone}</span>{hit.note ? ` · ${hit.note}` : ""}</p>
                ))}
                <div>
                  <h3 className="mb-3 font-bold">{t.waitlist}</h3>
                  {board.waitlist.length ? board.waitlist.map((item) => (
                    <p key={item.id} className="border-b border-black/10 py-2">{item.name} · {formatSlot(item.time, locale)} · {item.serviceName}</p>
                  )) : <p className="text-sm text-black/60">—</p>}
                </div>
                <div className="grid gap-3">
                  {board.patients.map((patient) => (
                    <form key={`${patient.phone}-${patient.note}`} className="grid gap-2 border border-black/15 p-4" onSubmit={(event) => {
                      event.preventDefault();
                      const note = new FormData(event.currentTarget).get("note");
                      void api(withLang(`/api/specialties/${spec.id}/patients`, locale), {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ code: deskCode(), phone: patient.phone, note }),
                      }).then(() => loadDay(dateKey)).catch(report);
                    }}>
                      <strong>{patient.name}</strong>
                      <span className="font-latin text-sm" dir="ltr">{patient.phone}</span>
                      <label className="text-sm font-bold">{t.note}
                        <input name="note" defaultValue={patient.note} className="mt-1 w-full border border-black/15 px-3 py-2 font-normal" />
                      </label>
                      <button type="submit" className="justify-self-start border border-black px-3 py-2 text-sm font-bold">{t.saveNote}</button>
                    </form>
                  ))}
                </div>
                <form key={`${doctorId}-${board.settings.open}-${board.settings.close}-${board.settings.doctorShifts?.[doctorId]?.open || ""}-${(board.settings.doctorShifts?.[doctorId]?.offWeekdays || []).join(",")}`} className="grid gap-3 border border-black/15 p-4" onSubmit={(event) => {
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
                  void api<Specialty>(withLang(`/api/specialties/${spec.id}/settings`, locale), {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      code: deskCode(),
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
                  }).then((next) => { setSpec(next); return loadDay(dateKey); }).catch(report);
                }}>
                  <h3 className="font-bold">{t.doctorShift}</h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input name="doctorOpen" defaultValue={board.settings.doctorShifts?.[doctorId]?.open || ""} dir="ltr" className="font-latin border border-black/15 px-3 py-2" />
                    <input name="doctorClose" defaultValue={board.settings.doctorShifts?.[doctorId]?.close || ""} dir="ltr" className="font-latin border border-black/15 px-3 py-2" />
                  </div>
                  <div className="flex flex-wrap gap-3 text-sm">
                    <span className="font-bold">{t.doctorOff}</span>
                    {[0, 1, 2, 3, 4, 5, 6].map((day) => (
                      <label key={day} className="flex items-center gap-1">
                        <input type="checkbox" name="off" value={day} defaultChecked={board.settings.doctorShifts?.[doctorId]?.offWeekdays?.includes(day)} />
                        {weekdayByIndex(day, locale)}
                      </label>
                    ))}
                  </div>
                  <h3 className="font-bold">{t.hours}</h3>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <input name="open" defaultValue={board.settings.open} dir="ltr" className="font-latin border border-black/15 px-3 py-2" />
                    <input name="close" defaultValue={board.settings.close} dir="ltr" className="font-latin border border-black/15 px-3 py-2" />
                    <input name="step" defaultValue={String(board.settings.step)} dir="ltr" className="font-latin border border-black/15 px-3 py-2" />
                  </div>
                  {spec.kind === "field" ? null : (
                    <select name="closedWeekday" defaultValue={String(board.settings.closedWeekday)} className="border border-black/15 px-3 py-2">
                      {[0, 1, 2, 3, 4, 5, 6].map((day) => <option key={day} value={day}>{weekdayByIndex(day, locale)}</option>)}
                    </select>
                  )}
                  {spec.services.map((service) => (
                    <label key={service.id} className="grid gap-1 text-sm font-bold">
                      {service.name}
                      <input name={`price-${service.id}`} defaultValue={board.settings.prices[service.id] || service.price} className="border border-black/15 px-3 py-2 font-normal" />
                    </label>
                  ))}
                  <input name="photo" defaultValue={board.settings.photo} dir="ltr" placeholder="https://" className="font-latin border border-black/15 px-3 py-2" />
                  {spec.kind === "field" ? (
                    <div className="grid gap-2 sm:grid-cols-3">
                      <input name="stopDate" type="date" className="border border-black/15 px-3 py-2" />
                      <input name="stopPlace" className="border border-black/15 px-3 py-2" />
                      <input name="stopArea" className="border border-black/15 px-3 py-2" />
                    </div>
                  ) : null}
                  <button type="submit" className="justify-self-start bg-brand px-4 py-2 font-bold text-white">{t.saveClinic}</button>
                </form>
              </div>
            ) : null}
            {receipt ? (
              <div className="no-print mt-6 max-w-md border border-black p-5">
                <h3 className="text-xl font-bold">{t.receipt}</h3>
                <p className="mt-3 font-bold">{receipt.name}</p>
                <p>{receipt.serviceName}</p>
                <p className="font-latin" dir="ltr">{receipt.price}</p>
                <p>{dateKey} · {formatSlot(receipt.time, locale)}</p>
                <p>{receipt.pay === "paid" ? t.payPaid : receipt.pay === "deposit" ? t.payDeposit : t.payDue}</p>
                <button type="button" onClick={() => window.print()} className="mt-4 border border-black px-3 py-2 text-sm font-bold">{t.printDay}</button>
              </div>
            ) : null}
            <button type="button" onClick={() => void clearBookings().catch(report)} className="no-print mt-6 text-sm font-bold text-black/60">
              {t.clearDemo}
            </button>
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
        onRestart={() => {
          setTime(null);
          setName("");
          setPhone("");
          go(spec?.kind === "field" ? "stops" : "services");
        }}
      />
    </div>
  );
}

function codeOf(caught: unknown) {
  return caught instanceof ApiError ? caught.code : "request_failed";
}

function clinicPhoto(id: string) {
  return `/clinics/${id}.jpg`;
}

function Heading({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-xl font-bold">{title}</h2>
      {hint ? <p className="mt-1 text-sm text-black/70">{hint}</p> : null}
    </div>
  );
}

function NavButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-2 text-sm font-bold ${active ? "bg-brand text-white" : "border border-black text-black"}`}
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
      className={`px-3 py-2 text-sm font-bold ${active ? "bg-brand text-white" : "bg-white text-black"}`}
    >
      {children}
    </button>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="border border-black/15 bg-white p-4">
      <b className="block text-3xl">{value}</b>
      <span className="text-sm text-black/70">{label}</span>
    </div>
  );
}

function Summary({ labels, patient, service, when }: { labels: { patient: string; serviceLabel: string; when: string }; patient?: string; service: string; when: string }) {
  return (
    <div className="h-fit border border-black/15">
      {patient ? <Row label={labels.patient} value={patient} /> : null}
      <Row label={labels.serviceLabel} value={service} />
      <Row label={labels.when} value={when} />
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-black/10 px-4 py-3 last:border-b-0">
      <span className="text-black/70">{label}</span>
      <b>{value}</b>
    </div>
  );
}

function ActionBar({
  screen,
  time,
  saving,
  copied,
  field,
  waitMode,
  labels,
  onNext,
  onBack,
  onStops,
  onDetails,
  onConfirm,
  onStaff,
  onCopy,
  onRestart,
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
  onNext: () => void;
  onBack: () => void;
  onStops: () => void;
  onDetails: () => void;
  onConfirm: () => void;
  onStaff: () => void;
  onCopy: () => void;
  onRestart: () => void;
}) {
  if (screen === "loading" || screen === "offline" || screen === "specialties" || screen === "stops" || screen === "desk" || screen === "staff") {
    if (screen !== "staff") return null;
    return (
      <Bar>
        <Primary onClick={onRestart}>{labels.newFromPatient}</Primary>
      </Bar>
    );
  }

  if (screen === "services") {
    return (
      <Bar>
        {field ? <Ghost onClick={onStops}>{labels.back}</Ghost> : null}
        <Primary onClick={onNext}>{labels.continueTime}</Primary>
      </Bar>
    );
  }

  if (screen === "time") {
    return (
      <Bar>
        <Ghost onClick={onBack}>{labels.back}</Ghost>
        <Primary disabled={!time} onClick={onDetails}>{labels.continue}</Primary>
      </Bar>
    );
  }

  if (screen === "details") {
    return (
      <Bar>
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

function Bar({ children }: { children: ReactNode }) {
  return (
    <div className="no-print sticky bottom-0 w-full border-t border-black/10 bg-white px-6 py-4 lg:px-10">
      <div className="flex w-full flex-wrap gap-3">{children}</div>
    </div>
  );
}

function Primary({ children, onClick, disabled }: { children: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} className="bg-brand px-6 py-3 font-bold text-white disabled:opacity-40">
      {children}
    </button>
  );
}

function Ghost({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="border border-black bg-white px-6 py-3 font-bold text-black">
      {children}
    </button>
  );
}
