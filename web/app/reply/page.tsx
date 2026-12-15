"use client";

import { useEffect, useState } from "react";
import { ApiError, api, withLang } from "@/lib/api";
import { dayLabel, formatSlot, keyOf, parseKey, upcomingDays } from "@/lib/dates";
import { statusLabel } from "@/lib/i18n";
import type { DayView, ReplyBooking } from "@/lib/types";
import { useLocale } from "@/components/locale";

export default function ReplyPage() {
  const { locale, t, ready } = useLocale();
  const [clinicId, setClinicId] = useState("");
  const [bookingId, setBookingId] = useState("");
  const [booking, setBooking] = useState<ReplyBooking | null>(null);
  const [errorCode, setErrorCode] = useState("");
  const [moving, setMoving] = useState(false);
  const [days, setDays] = useState<DayView[]>([]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setClinicId(params.get("clinic") ?? "");
    setBookingId(params.get("booking") ?? "");
  }, []);

  useEffect(() => {
    if (!ready || !clinicId || !bookingId) return;
    let active = true;
    api<ReplyBooking>(withLang(`/api/specialties/${clinicId}/bookings/${bookingId}`, locale))
      .then((next) => {
        if (active) setBooking(next);
      })
      .catch((caught) => {
        if (active) setErrorCode(caught instanceof ApiError ? caught.code : "request_failed");
      });
    return () => {
      active = false;
    };
  }, [ready, clinicId, bookingId, locale]);

  async function reply(action: "confirm" | "cancel" | "reschedule", date?: string, time?: string) {
    setErrorCode("");
    const next = await api<{ booking: ReplyBooking }>(withLang(`/api/specialties/${clinicId}/bookings/${bookingId}/reply`, locale), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, date, time, lang: locale }),
    });
    setBooking(next.booking);
    setMoving(false);
  }

  async function showMove() {
    if (!booking) return;
    setMoving(true);
    const keys = upcomingDays().map((date) => keyOf(date));
    const views = await Promise.all(keys.map((key) => api<DayView>(withLang(`/api/specialties/${clinicId}/days/${key}`, locale)).catch(() => null)));
    setDays(views.filter((item): item is DayView => Boolean(item && !item.closed && item.slots.length > 0)));
  }

  const error = errorCode ? t.errors[errorCode] || t.errors.request_failed : "";

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-10">
      {!booking ? <h1 className="text-3xl font-bold">{error || t.loading}</h1> : (
        <section>
          <p className="text-sm font-bold text-brand">{booking.clinic}</p>
          <h1 className="mt-2 text-3xl font-bold">{booking.name}</h1>
          <p className="mt-3 text-black/70">
            {booking.serviceName} · {dayLabel(parseKey(booking.date), locale)} · {formatSlot(booking.time, locale)}
            {booking.place ? ` · ${booking.place}` : ""}
          </p>
          <p className="mt-4 font-bold">{statusLabel[locale][booking.status]}</p>
          {error ? <p className="mt-4 font-bold text-brand">{error}</p> : null}
          {booking.status !== "cancelled" ? (
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={() => void reply("confirm").catch((caught) => setErrorCode(caught instanceof ApiError ? caught.code : "request_failed"))} className="bg-brand px-4 py-3 font-bold text-white">{locale === "ar" ? "تأكيد" : "Confirm"}</button>
              <button type="button" onClick={() => void reply("cancel").catch((caught) => setErrorCode(caught instanceof ApiError ? caught.code : "request_failed"))} className="border border-black px-4 py-3 font-bold">{locale === "ar" ? "إلغاء" : "Cancel"}</button>
              <button type="button" onClick={() => void showMove()} className="border border-black px-4 py-3 font-bold">{locale === "ar" ? "تأجيل" : "Reschedule"}</button>
            </div>
          ) : null}
          {moving ? (
            <div className="mt-8 grid gap-4">
              {days.map((day) => (
                <div key={day.date}>
                  <h2 className="mb-2 font-bold">{dayLabel(parseKey(day.date), locale)}{day.place ? ` · ${day.place}` : ""}</h2>
                  <div className="flex flex-wrap gap-2">
                    {day.slots.filter((slot) => !slot.taken).map((slot) => (
                      <button
                        key={slot.time}
                        type="button"
                        onClick={() => void reply("reschedule", day.date, slot.time).catch((caught) => setErrorCode(caught instanceof ApiError ? caught.code : "request_failed"))}
                        className="border border-black/15 px-3 py-2 font-bold"
                      >
                        {formatSlot(slot.time, locale)}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </section>
      )}
    </main>
  );
}
