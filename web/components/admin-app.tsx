"use client";

import { useEffect, useState } from "react";
import { ApiError, api, withLang } from "@/lib/api";
import { dayLabel, formatSlot, keyOf, parseKey, upcomingDays, weekdayByIndex, weekdayName } from "@/lib/dates";
import type { Appointment, ClinicBoard, DayView, Specialty, SpecialtyListItem } from "@/lib/types";
import { Logo } from "@/components/logo";
import { useLocale } from "@/components/locale";

type AdminDoctor = { id: string; nameAr: string; nameEn: string; visible?: boolean };

type AdminPayload = {
  specialty: Specialty;
  board: ClinicBoard;
  day: DayView | null;
};

function codeOf(caught: unknown) {
  return caught instanceof ApiError ? caught.code : "request_failed";
}

export function AdminApp() {
  const { locale, setLocale, t, ready } = useLocale();
  const [clinics, setClinics] = useState<SpecialtyListItem[]>([]);
  const [clinicId, setClinicId] = useState("");
  const [code, setCode] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [spec, setSpec] = useState<Specialty | null>(null);
  const [board, setBoard] = useState<ClinicBoard | null>(null);
  const [day, setDay] = useState<DayView | null>(null);
  const [dateKey, setDateKey] = useState("");
  const [days, setDays] = useState<Date[]>([]);
  const [doctorId, setDoctorId] = useState("");
  const [doctors, setDoctors] = useState<AdminDoctor[]>([]);
  const [showSeeds, setShowSeeds] = useState(true);
  const [hiddenSlots, setHiddenSlots] = useState<string[]>([]);
  const [open, setOpen] = useState("");
  const [close, setClose] = useState("");
  const [step, setStep] = useState("30");
  const [closedWeekday, setClosedWeekday] = useState("5");
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [errorCode, setErrorCode] = useState("");
  const [saved, setSaved] = useState(false);
  const [offline, setOffline] = useState(false);

  const error = errorCode ? t.errors[errorCode] || t.errors.request_failed : "";
  useEffect(() => {
    setDateKey(keyOf(new Date()));
    setDays(upcomingDays());
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get("clinic") || "";
    if (fromQuery) setClinicId(fromQuery);
    const savedCode = fromQuery ? sessionStorage.getItem(`clinic-desk:${fromQuery}`) || "" : "";
    if (savedCode) setCode(savedCode);
  }, []);

  useEffect(() => {
    if (!ready) return;
    api<SpecialtyListItem[]>(withLang("/api/specialties", locale))
      .then((items) => {
        setClinics(items);
        setOffline(false);
      })
      .catch(() => setOffline(true));
  }, [locale, ready]);

  useEffect(() => {
    if (!ready || unlocked || !clinicId || !code || !dateKey) return;
    void unlock();
  }, [ready, clinicId, code, unlocked, dateKey]);

  async function loadAdmin(nextClinic = clinicId, nextCode = code, nextDate = dateKey, nextDoctor = doctorId) {
    const query = `${withLang(`/api/specialties/${nextClinic}/admin`, locale)}&code=${encodeURIComponent(nextCode)}&date=${nextDate}${nextDoctor ? `&doctor=${encodeURIComponent(nextDoctor)}` : ""}`;
    const payload = await api<AdminPayload>(query);
    setSpec(payload.specialty);
    setBoard(payload.board);
    setDay(payload.day);
    setDoctors(payload.board.settings.doctors || []);
    setShowSeeds(payload.board.settings.showSeeds !== false);
    setHiddenSlots(payload.board.settings.hiddenSlots || []);
    setOpen(payload.board.settings.open);
    setClose(payload.board.settings.close);
    setStep(String(payload.board.settings.step || 30));
    setClosedWeekday(String(payload.board.settings.closedWeekday));
    const firstDoctor = payload.specialty.doctors[0]?.id || "";
    setDoctorId((current) => current || nextDoctor || firstDoctor);
    setUnlocked(true);
    setErrorCode("");
  }

  async function unlock() {
    if (!clinicId || !code.trim()) return;
    try {
      await api(withLang(`/api/specialties/${clinicId}/desk`, locale), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim() }),
      });
      sessionStorage.setItem(`clinic-desk:${clinicId}`, code.trim());
      await loadAdmin(clinicId, code.trim(), dateKey, doctorId);
    } catch (caught) {
      setErrorCode(codeOf(caught));
    }
  }

  async function saveCatalog() {
    if (!spec) return;
    setSaved(false);
    try {
      await api(withLang(`/api/specialties/${spec.id}/admin`, locale), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          lang: locale,
          doctors,
          showSeeds,
          hiddenSlots,
          open,
          close,
          step: Number(step),
          closedWeekday: Number(closedWeekday),
        }),
      });
      await loadAdmin(spec.id, code, dateKey, doctorId);
      setSaved(true);
    } catch (caught) {
      setErrorCode(codeOf(caught));
    }
  }

  async function saveVisit(form: FormData) {
    if (!spec) return;
    const payload = {
      code,
      lang: locale,
      date: String(form.get("date") || dateKey),
      time: String(form.get("time") || ""),
      doctorId: String(form.get("doctorId") || doctorId),
      serviceId: String(form.get("serviceId") || ""),
      name: String(form.get("name") || ""),
      phone: String(form.get("phone") || ""),
    };
    try {
      if (editing?.id) {
        await api(withLang(`/api/specialties/${spec.id}/bookings/${editing.id}`, locale), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        await api(withLang(`/api/specialties/${spec.id}/bookings`, locale), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }
      setEditing(null);
      await loadAdmin(spec.id, code, payload.date, payload.doctorId);
      setDateKey(payload.date);
      setDoctorId(payload.doctorId);
    } catch (caught) {
      setErrorCode(codeOf(caught));
    }
  }

  async function cancelVisit(id: string) {
    if (!spec) return;
    try {
      await api(withLang(`/api/specialties/${spec.id}/bookings/${id}/status`, locale), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, status: "cancelled" }),
      });
      await loadAdmin(spec.id, code, dateKey, doctorId);
    } catch (caught) {
      setErrorCode(codeOf(caught));
    }
  }

  const slots = board?.settings.slots || spec?.slots || [];

  return (
    <div className="min-h-screen bg-[#f4f3fb] text-black">
      <header className="border-b border-black/10 bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <a href="/" className="text-xl"><Logo /></a>
            <div className="border-s border-black/10 ps-3">
              <p className="font-bold">{t.adminTitle}</p>
              <p className="text-xs text-black/55">{spec?.clinic.name || t.adminPick}</p>
            </div>
          </div>
          <div className="flex border border-black">
            <button type="button" onClick={() => setLocale("ar")} className={`px-3 py-2 text-sm font-bold ${locale === "ar" ? "bg-black text-white" : "bg-white"}`}>عربي</button>
            <button type="button" onClick={() => setLocale("en")} className={`px-3 py-2 text-sm font-bold ${locale === "en" ? "bg-black text-white" : "bg-white"}`}>EN</button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-6 sm:px-6">
        {offline ? <p className="border border-black/10 bg-white p-4 font-bold">{t.offlineTitle}. {t.offlineHint}</p> : null}
        {error ? <p className="font-bold text-brand">{error}</p> : null}

        {!unlocked ? (
          <section className="max-w-lg border border-black/10 bg-white p-5">
            <h1 className="text-2xl font-bold">{t.adminTitle}</h1>
            <p className="mt-2 text-sm leading-7 text-black/70">{t.adminPick}</p>
            <div className="mt-4 grid gap-2">
              {clinics.map((clinic) => (
                <button
                  key={clinic.id}
                  type="button"
                  onClick={() => setClinicId(clinic.id)}
                  className={`border px-4 py-3 text-start font-bold ${clinic.id === clinicId ? "border-brand bg-brand/10" : "border-black/15"}`}
                >
                  {clinic.label}
                  <span className="mt-1 block text-sm font-normal text-black/60">{clinic.area}</span>
                </button>
              ))}
            </div>
            <label className="mt-4 grid gap-1 text-sm font-bold">
              {t.deskTitle}
              <input value={code} onChange={(event) => setCode(event.target.value)} inputMode="numeric" className="font-latin border border-black/15 px-3 py-2 font-normal" />
            </label>
            <button type="button" onClick={() => void unlock()} className="mt-4 bg-brand px-5 py-3 font-bold text-white">{t.adminOpen}</button>
          </section>
        ) : spec && board ? (
          <>
            <p className="text-sm leading-7 text-black/70">{t.adminHint}</p>

            <section className="border border-black/10 bg-white p-5">
              <h2 className="text-lg font-bold">{t.doctorsTitle}</h2>
              <div className="mt-4 grid gap-3">
                {doctors.map((doctor, index) => (
                  <div key={doctor.id} className="grid gap-2 border border-black/10 p-3 lg:grid-cols-[1fr_1fr_auto_auto]">
                    <label className="grid gap-1 text-sm font-bold">
                      {t.doctorNameAr}
                      <input value={doctor.nameAr} onChange={(event) => setDoctors((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, nameAr: event.target.value } : item))} className="border border-black/15 px-3 py-2 font-normal" />
                    </label>
                    <label className="grid gap-1 text-sm font-bold">
                      {t.doctorNameEn}
                      <input value={doctor.nameEn} onChange={(event) => setDoctors((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, nameEn: event.target.value } : item))} className="border border-black/15 px-3 py-2 font-normal" />
                    </label>
                    <label className="flex items-end gap-2 pb-2 text-sm font-bold">
                      <input type="checkbox" checked={doctor.visible !== false} onChange={(event) => setDoctors((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, visible: event.target.checked } : item))} />
                      {t.doctorVisible}
                    </label>
                    <button type="button" onClick={() => setDoctors((current) => current.filter((item) => item.id !== doctor.id))} className="self-end border border-black px-3 py-2 text-sm font-bold">{t.removeDoctor}</button>
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => setDoctors((current) => [...current, { id: `doc-${Date.now()}`, nameAr: "", nameEn: "", visible: true }])} className="mt-3 border border-black px-4 py-2 text-sm font-bold">{t.addDoctor}</button>
            </section>

            <section className="border border-black/10 bg-white p-5">
              <h2 className="text-lg font-bold">{t.hours}</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <label className="grid gap-1 text-sm font-bold">
                  {t.openTime}
                  <input value={open} onChange={(event) => setOpen(event.target.value)} dir="ltr" className="font-latin border border-black/15 px-3 py-2 font-normal" />
                </label>
                <label className="grid gap-1 text-sm font-bold">
                  {t.closeTime}
                  <input value={close} onChange={(event) => setClose(event.target.value)} dir="ltr" className="font-latin border border-black/15 px-3 py-2 font-normal" />
                </label>
                <label className="grid gap-1 text-sm font-bold">
                  {t.slotStep}
                  <input value={step} onChange={(event) => setStep(event.target.value)} dir="ltr" className="font-latin border border-black/15 px-3 py-2 font-normal" />
                </label>
              </div>
              {spec.kind === "field" ? null : (
                <label className="mt-4 grid max-w-xs gap-1 text-sm font-bold">
                  {t.closedDay}
                  <select value={closedWeekday} onChange={(event) => setClosedWeekday(event.target.value)} className="border border-black/15 px-3 py-2 font-normal">
                    {[0, 1, 2, 3, 4, 5, 6].map((dayIndex) => <option key={dayIndex} value={dayIndex}>{weekdayByIndex(dayIndex, locale)}</option>)}
                  </select>
                </label>
              )}
              <h3 className="mt-6 font-bold">{t.shownSlots}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {slots.map((time) => {
                  const hidden = hiddenSlots.includes(time);
                  return (
                    <button
                      key={time}
                      type="button"
                      onClick={() => setHiddenSlots((current) => hidden ? current.filter((item) => item !== time) : [...current, time])}
                      className={`border px-3 py-2 text-sm font-bold ${hidden ? "border-black/15 text-black/40" : "border-brand bg-brand/10"}`}
                    >
                      {formatSlot(time, locale)}
                    </button>
                  );
                })}
              </div>
              <label className="mt-4 flex items-center gap-2 text-sm font-bold">
                <input type="checkbox" checked={showSeeds} onChange={(event) => setShowSeeds(event.target.checked)} />
                {t.showSeeds}
              </label>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <button type="button" onClick={() => void saveCatalog()} className="bg-brand px-5 py-3 font-bold text-white">{t.saveAdmin}</button>
                {saved ? <p className="text-sm font-bold text-brand">{t.adminSaved}</p> : null}
              </div>
            </section>

            <section className="border border-black/10 bg-white p-5">
              <h2 className="text-lg font-bold">{t.dayAppointments}</h2>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {days.map((date) => {
                  const key = keyOf(date);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setDateKey(key);
                        void loadAdmin(spec.id, code, key, doctorId).catch((caught) => setErrorCode(codeOf(caught)));
                      }}
                      className={`border px-3 py-3 text-center ${key === dateKey ? "border-brand bg-brand/10" : "border-black/15"}`}
                    >
                      <strong className="block text-xl">{date.getDate()}</strong>
                      <span className="text-sm text-black/70">{weekdayName(date, locale)}</span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {spec.doctors.map((doctor) => (
                  <button
                    key={doctor.id}
                    type="button"
                    onClick={() => {
                      setDoctorId(doctor.id);
                      void loadAdmin(spec.id, code, dateKey, doctor.id).catch((caught) => setErrorCode(codeOf(caught)));
                    }}
                    className={`border px-3 py-2 text-sm font-bold ${doctor.id === doctorId ? "border-brand bg-brand/10" : "border-black/15"}`}
                  >
                    {doctor.name}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-sm text-black/60">{dayLabel(parseKey(dateKey), locale)}</p>
              <div className="mt-4 grid gap-3">
                {(day?.appointments ?? []).filter((item) => item.status !== "cancelled").map((visit) => (
                  <div key={visit.id || visit.time} className="flex flex-wrap items-center justify-between gap-3 border border-black/10 p-3">
                    <div>
                      <p className="font-bold">{visit.name} · {formatSlot(visit.time, locale)}</p>
                      <p className="text-sm text-black/60">{visit.serviceName}{visit.phone ? ` · ${visit.phone}` : ""}</p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setEditing(visit)} className="border border-black px-3 py-2 text-xs font-bold">{t.editAppointment}</button>
                      {visit.id ? <button type="button" onClick={() => void cancelVisit(visit.id)} className="border border-black px-3 py-2 text-xs font-bold">{t.cancelVisit}</button> : null}
                    </div>
                  </div>
                ))}
              </div>
              <form
                key={editing?.id || "new-appointment"}
                className="mt-4 grid gap-3 sm:grid-cols-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  void saveVisit(new FormData(event.currentTarget));
                }}
              >
                <label className="grid gap-1 text-sm font-bold">
                  {t.name}
                  <input name="name" defaultValue={editing?.name || ""} className="border border-black/15 px-3 py-2 font-normal" />
                </label>
                <label className="grid gap-1 text-sm font-bold">
                  {t.phone}
                  <input name="phone" defaultValue={editing?.phone || ""} dir="ltr" className="font-latin border border-black/15 px-3 py-2 font-normal" />
                </label>
                <label className="grid gap-1 text-sm font-bold">
                  {t.when}
                  <input name="date" type="date" defaultValue={editing ? dateKey : dateKey} className="border border-black/15 px-3 py-2 font-normal" />
                </label>
                <label className="grid gap-1 text-sm font-bold">
                  {t.time}
                  <select name="time" defaultValue={editing?.time || day?.slots.find((slot) => !slot.taken)?.time || ""} className="border border-black/15 px-3 py-2 font-normal">
                    {(day?.slots ?? []).map((slot) => <option key={slot.time} value={slot.time}>{formatSlot(slot.time, locale)}</option>)}
                  </select>
                </label>
                <label className="grid gap-1 text-sm font-bold">
                  {t.doctor}
                  <select name="doctorId" defaultValue={editing?.doctorId || doctorId} className="border border-black/15 px-3 py-2 font-normal">
                    {spec.doctors.map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.name}</option>)}
                  </select>
                </label>
                <label className="grid gap-1 text-sm font-bold">
                  {t.serviceLabel}
                  <select name="serviceId" defaultValue={editing?.serviceId || spec.services[0]?.id} className="border border-black/15 px-3 py-2 font-normal">
                    {spec.services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}
                  </select>
                </label>
                <div className="flex flex-wrap gap-2 sm:col-span-2">
                  <button type="submit" className="bg-brand px-4 py-2 text-sm font-bold text-white">{editing ? t.saveAppointment : t.addAppointment}</button>
                  {editing ? <button type="button" onClick={() => setEditing(null)} className="border border-black px-4 py-2 text-sm font-bold">{t.back}</button> : null}
                </div>
              </form>
            </section>
          </>
        ) : null}
      </main>
    </div>
  );
}
