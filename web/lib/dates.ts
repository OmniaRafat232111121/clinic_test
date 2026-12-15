import type { Locale } from "@/lib/i18n";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function intlLocale(locale: Locale) {
  return locale === "ar" ? "ar-EG" : "en-GB";
}

export function keyOf(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseKey(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

export function upcomingDays() {
  const start = new Date();
  start.setHours(12, 0, 0, 0);
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return date;
  });
}

export function formatSlot(value: string, locale: Locale) {
  const [hour24, minute] = value.split(":").map(Number);
  const suffix = locale === "en" ? (hour24 < 12 ? "AM" : "PM") : hour24 < 12 ? "ص" : "م";
  const hour = hour24 % 12 || 12;
  return `\u2066${hour}:${pad(minute)} ${suffix}\u2069`;
}

export function dayLabel(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
}

export function weekdayName(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(intlLocale(locale), { weekday: "long" }).format(date);
}

export function weekdayByIndex(index: number, locale: Locale) {
  const sunday = new Date(2026, 0, 4, 12);
  sunday.setDate(sunday.getDate() + index);
  return weekdayName(sunday, locale);
}
