"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ApiError, api, withLang } from "@/lib/api";
import { dayLabel, formatSlot, keyOf, parseKey, upcomingDays, weekdayByIndex, weekdayName } from "@/lib/dates";
import { statusLabel } from "@/lib/i18n";
import { egyptianMobile } from "@/lib/phone";
import type { BookingResult, DayView, Screen, Specialty, SpecialtyListItem } from "@/lib/types";
import { useLocale } from "@/components/locale";

export function BookingApp() {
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
  const specialtyId = spec?.id;

  useEffect(() => {
    if (!ready) return;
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
  }, [locale, ready]);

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
    api<DayView>(withLang(`/api/specialties/${specialtyId}/days/${dateKey}`, locale))
      .then((next) => {
        if (active) setDay(next);
      })
      .catch((caught) => {
        if (active) setErrorCode(codeOf(caught));
      });
    return () => {
      active = false;
    };
  }, [locale, ready, specialtyId, dateKey, screen]);

  function go(next: Screen) {
    setErrorCode("");
    setCopied(false);
    setScreen(next);
  }

  function closed(date: Date) {
    return spec ? date.getDay() === spec.closedWeekday : false;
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

  async function loadDay(key: string) {
    if (!spec) return;
    const next = await api<DayView>(withLang(`/api/specialties/${spec.id}/days/${key}`, locale));
    setDay(next);
    setDateKey(key);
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
    setSaving(true);
    setErrorCode("");
    try {
      const result = await api<BookingResult>(withLang(`/api/specialties/${spec.id}/bookings`, locale), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: dateKey, time, serviceId, name, phone, lang: locale }),
      });
      setName(result.booking.name);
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
  }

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
      <header className="sticky top-0 z-20 w-full border-b border-black/10 bg-white">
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
            src={clinicPhoto(selectedStop?.id || spec.id)}
            alt={selectedStop?.place || spec.clinic.name}
            className="mb-8 h-56 w-full object-cover sm:h-72"
          />
        ) : null}
        {screen === "loading" ? <Heading title={t.loading} /> : null}
        {screen === "offline" ? <Heading title={t.offlineTitle} hint={t.offlineHint} /> : null}
        {screen === "specialties" ? (
          <section>
            <Heading title={t.specialties} hint={t.specialtiesHint} />
            {error ? <p className="mb-4 font-bold text-brand">{error}</p> : null}
            <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {specialties.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void chooseSpecialty(item.id).catch(report)}
                  className="overflow-hidden border border-black/15 bg-white text-start transition hover:border-brand"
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
                  </div>
                </button>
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
            <h2 className={`mb-4 text-lg font-bold ${spec.kind === "field" ? "" : "mt-8"}`}>{t.appointments}</h2>
            <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
              {(day?.slots ?? []).map((slot) => {
                const selected = time === slot.time;
                return (
                  <button
                    key={slot.time}
                    type="button"
                    disabled={slot.taken}
                    onClick={() => setTime(slot.time)}
                    className={`border px-3 py-4 text-center font-bold disabled:opacity-40 ${selected ? "border-brand bg-brand/10" : "border-black/15 bg-white"}`}
                  >
                    <span className="block">{formatSlot(slot.time, locale)}</span>
                    <small className="mt-1 block text-xs font-bold text-black/60">
                      {slot.taken ? t.taken : selected ? t.selected : t.free}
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
              <Heading title={t.patientDetails} />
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
              <Heading title={t.booked} hint={t.bookedHint} />
              <Summary labels={t} patient={name.trim()} service={service.name} when={whenLabel} />
            </div>
            <div className="border border-brand bg-brand/10 p-5 leading-8 whitespace-pre-wrap">
              <span className="mb-2 block text-sm font-bold text-brand">{t.whatsapp} · {spec.clinic.name}</span>
              {reminder}
            </div>
          </section>
        ) : null}

        {screen === "staff" && spec && dateKey ? (
          <section>
            <div className="mb-6 grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
              <Stat value={(day?.appointments.length ?? 0).toString()} label={t.dayCount} />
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
            <div className="mt-8 w-full overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-start">
                <thead>
                  <tr className="border-b-2 border-black">
                    <th className="py-3 font-bold">{t.time}</th>
                    <th className="py-3 font-bold">{t.patient}</th>
                    <th className="py-3 font-bold">{t.serviceLabel}</th>
                    <th className="py-3 font-bold">{t.status}</th>
                  </tr>
                </thead>
                <tbody>
                  {(day?.appointments ?? []).map((item) => (
                    <tr key={`${item.time}-${item.name}`} className="border-b border-black/10">
                      <td className="py-4 font-bold">{formatSlot(item.time, locale)}</td>
                      <td className="py-4">{item.name}</td>
                      <td className="py-4">{item.serviceName}</td>
                      <td className="py-4">
                        <span className={item.status === "new" ? "bg-brand px-3 py-1 text-sm font-bold text-white" : item.status === "confirmed" ? "bg-black px-3 py-1 text-sm font-bold text-white" : "border border-black px-3 py-1 text-sm font-bold"}>
                          {statusLabel[locale][item.status]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button type="button" onClick={() => void clearBookings().catch(report)} className="mt-6 text-sm font-bold text-black/60">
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
  labels: {
    newFromPatient: string;
    continueTime: string;
    back: string;
    continue: string;
    saving: string;
    confirm: string;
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
  if (screen === "loading" || screen === "offline" || screen === "specialties" || screen === "stops" || screen === "staff") {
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
        <Primary disabled={saving} onClick={onConfirm}>{saving ? labels.saving : labels.confirm}</Primary>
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
    <div className="sticky bottom-0 w-full border-t border-black/10 bg-white px-6 py-4 lg:px-10">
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
