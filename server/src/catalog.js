import { bookingsFor, saveSpecialtyBookings } from "./store.js";

const L = (ar, en) => ({ ar, en });

export const specialties = [
  {
    id: "derma",
    label: L("جلدية", "Dermatology"),
    blurb: L("كشف، ليزر، تقشير، ومتابعة البشرة", "Consultation, laser, peel, and skin follow-up"),
    clinic: {
      name: L("عيادة نور للجلدية", "Nour Dermatology Clinic"),
      doctor: L("د. منى الشريف", "Dr. Mona El-Sherif"),
      area: L("المعادي", "Maadi"),
    },
    closedWeekday: 5,
    slots: ["12:00", "12:30", "13:00", "13:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00"],
    services: [
      { id: "consult", name: L("كشف جلدية", "Dermatology visit"), detail: L("فحص وتشخيص وخطة علاج", "Exam, diagnosis, and a treatment plan"), minutes: 20, price: L("400 جنيه", "400 EGP") },
      { id: "acne", name: L("متابعة حب الشباب", "Acne follow-up"), detail: L("مراجعة الخطة والنتيجة", "Review the plan and the result"), minutes: 30, price: L("350 جنيه", "350 EGP") },
      { id: "laser", name: L("جلسة ليزر", "Laser session"), detail: L("المنطقة تتحدد في العيادة", "The area is chosen at the clinic"), minutes: 45, price: L("حسب المنطقة", "Depends on the area") },
      { id: "peel", name: L("تقشير كيميائي", "Chemical peel"), detail: L("جلسة واحدة للبشرة", "One session for the skin"), minutes: 40, price: L("750 جنيه", "750 EGP") },
      { id: "hair", name: L("تساقط الشعر", "Hair loss"), detail: L("تشخيص وخطة علاج", "Diagnosis and a treatment plan"), minutes: 20, price: L("450 جنيه", "450 EGP") },
    ],
    seeds: [
      ["سارة محمود", "consult", "confirmed"],
      ["ليلى حسن", "laser", "waiting"],
      ["نورهان علي", "peel", "confirmed"],
    ],
  },
  {
    id: "dental",
    label: L("أسنان", "Dental"),
    blurb: L("كشف، تنظيف، حشو، وخلع", "Checkup, cleaning, filling, and extraction"),
    clinic: {
      name: L("عيادة رُقي للأسنان", "Ruqay Dental Clinic"),
      doctor: L("د. كريم عادل", "Dr. Karim Adel"),
      area: L("مدينة نصر", "Nasr City"),
    },
    closedWeekday: 5,
    slots: ["11:00", "11:30", "12:00", "12:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30"],
    services: [
      { id: "consult", name: L("كشف أسنان", "Dental checkup"), detail: L("فحص وخطة علاج", "Exam and a treatment plan"), minutes: 20, price: L("300 جنيه", "300 EGP") },
      { id: "clean", name: L("تنظيف وجير", "Cleaning and scaling"), detail: L("جلسة واحدة", "One session"), minutes: 45, price: L("800 جنيه", "800 EGP") },
      { id: "fill", name: L("حشو", "Filling"), detail: L("سن واحد في الزيارة", "One tooth per visit"), minutes: 40, price: L("600 جنيه", "600 EGP") },
      { id: "extract", name: L("خلع", "Extraction"), detail: L("بعد الكشف", "After the checkup"), minutes: 30, price: L("500 جنيه", "500 EGP") },
      { id: "plan", name: L("تركيب وتقويم", "Crowns and braces"), detail: L("استشارة الخطة", "Plan consultation"), minutes: 30, price: L("400 جنيه", "400 EGP") },
    ],
    seeds: [
      ["يوسف أحمد", "consult", "confirmed"],
      ["مريم صلاح", "clean", "waiting"],
      ["عمر حسن", "fill", "confirmed"],
    ],
  },
  {
    id: "physio",
    label: L("علاج طبيعي", "Physiotherapy"),
    blurb: L("تقييم، جلسات ظهر وركبة، وتأهيل", "Assessment, back and knee sessions, and rehab"),
    clinic: {
      name: L("مركز شفاء للعلاج الطبيعي", "Shefaa Physiotherapy Center"),
      doctor: L("د. ليلى منصور", "Dr. Laila Mansour"),
      area: L("الزمالك", "Zamalek"),
    },
    closedWeekday: 5,
    slots: ["10:00", "11:00", "12:00", "13:00", "16:00", "17:00", "18:00", "19:00"],
    services: [
      { id: "assess", name: L("تقييم أولى", "First assessment"), detail: L("كشف وخطة جلسات", "Exam and a session plan"), minutes: 40, price: L("500 جنيه", "500 EGP") },
      { id: "back", name: L("جلسة ظهر", "Back session"), detail: L("جلسة علاج", "Treatment session"), minutes: 45, price: L("350 جنيه", "350 EGP") },
      { id: "knee", name: L("جلسة ركبة", "Knee session"), detail: L("جلسة علاج", "Treatment session"), minutes: 45, price: L("350 جنيه", "350 EGP") },
      { id: "rehab", name: L("تأهيل بعد إصابة", "Post-injury rehab"), detail: L("جلسة أطول", "A longer session"), minutes: 60, price: L("450 جنيه", "450 EGP") },
    ],
    seeds: [
      ["محمود سامي", "assess", "confirmed"],
      ["ندى فؤاد", "back", "waiting"],
      ["حسام إياد", "knee", "confirmed"],
    ],
  },
  {
    id: "field",
    kind: "field",
    label: L("عيادة ميدانية", "Field clinic"),
    blurb: L("كشف متنقل. المكان بيتغير كل يوم.", "A mobile clinic. The place changes every day."),
    clinic: {
      name: L("عيادة الرحمة الميدانية", "Rahma Field Clinic"),
      doctor: L("د. هدى ناصر", "Dr. Huda Nasser"),
      area: L("أكتر من مكان", "Several places"),
    },
    closedWeekday: 5,
    places: [
      { id: "maadi", area: L("المعادي", "Maadi"), place: L("ساحة مدرسة المعادي", "Maadi school yard") },
      { id: "nasr", area: L("مدينة نصر", "Nasr City"), place: L("مركز شباب مدينة نصر", "Nasr City youth center") },
      { id: "helwan", area: L("حلوان", "Helwan"), place: L("وحدة حلوان الصحية", "Helwan health unit") },
    ],
    slots: ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"],
    services: [
      { id: "general", name: L("كشف عام", "General checkup"), detail: L("كشف في مكان النزول", "A checkup at the field stop"), minutes: 15, price: L("مجاني", "Free") },
      { id: "child", name: L("كشف أطفال", "Child checkup"), detail: L("للأطفال في الزيارة الميدانية", "For children at the field visit"), minutes: 15, price: L("مجاني", "Free") },
      { id: "pressure", name: L("ضغط وسكر", "Pressure and sugar"), detail: L("قياس وكتابة النتيجة", "A reading and the result written down"), minutes: 10, price: L("مجاني", "Free") },
      { id: "dressing", name: L("غيار جرح", "Wound dressing"), detail: L("غيار واحد في الزيارة", "One dressing at the visit"), minutes: 20, price: L("50 جنيه", "50 EGP") },
    ],
    seeds: [
      ["فاطمة عادل", "general", "confirmed"],
      ["أحمد سامي", "child", "waiting"],
      ["منى حسين", "pressure", "confirmed"],
    ],
  },
];

const phonePattern = /^01[0125]\d{8}$/;

function normalizePhone(value) {
  let phone = String(value || "").replace(/[\s\-().]/g, "");
  if (phone.startsWith("+")) phone = phone.slice(1);
  if (phone.startsWith("00")) phone = phone.slice(2);
  if (phone.startsWith("20") && phone.length === 12) phone = `0${phone.slice(2)}`;
  return phone;
}

export function language(value) {
  return value === "en" ? "en" : "ar";
}

function text(value, lang) {
  if (value && typeof value === "object") return value[lang] || value.ar;
  return value;
}

export function findSpecialty(id) {
  return specialties.find((item) => item.id === id) || null;
}

function dateKeyOf(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function stopsFor(spec) {
  if (spec.kind !== "field") return [];
  const days = [];
  const start = new Date();
  start.setHours(12, 0, 0, 0);
  for (let offset = 0; days.length < spec.places.length && offset < 14; offset += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + offset);
    if (date.getDay() !== spec.closedWeekday) days.push(date);
  }
  return days.map((date, index) => ({
    id: spec.places[index].id,
    date: dateKeyOf(date),
    area: spec.places[index].area,
    place: spec.places[index].place,
  }));
}

export function publicList(lang = "ar") {
  return specialties.map((item) => ({
    id: item.id,
    kind: item.kind || "fixed",
    label: text(item.label, lang),
    blurb: text(item.blurb, lang),
    area: text(item.clinic.area, lang),
    serviceCount: item.services.length,
  }));
}

export function publicSpecialty(spec, lang = "ar") {
  return {
    id: spec.id,
    kind: spec.kind || "fixed",
    label: text(spec.label, lang),
    blurb: text(spec.blurb, lang),
    clinic: {
      name: text(spec.clinic.name, lang),
      doctor: text(spec.clinic.doctor, lang),
      area: text(spec.clinic.area, lang),
    },
    closedWeekday: spec.closedWeekday,
    slots: spec.slots,
    stops: stopsFor(spec).map((stop) => ({
      id: stop.id,
      date: stop.date,
      area: text(stop.area, lang),
      place: text(stop.place, lang),
    })),
    services: spec.services.map((service) => ({
      id: service.id,
      name: text(service.name, lang),
      detail: text(service.detail, lang),
      minutes: service.minutes,
      price: text(service.price, lang),
    })),
  };
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function parseKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
}

function hash(key) {
  return [...key].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
}

export function formatSlot(value, lang = "ar") {
  const [h, m] = value.split(":").map(Number);
  const suffix = lang === "en" ? (h < 12 ? "AM" : "PM") : h < 12 ? "ص" : "م";
  const hour = h % 12 || 12;
  return `\u2066${hour}:${pad(m)} ${suffix}\u2069`;
}

function serviceById(spec, id) {
  return spec.services.find((item) => item.id === id) || null;
}

function seedFor(spec, dateKey) {
  const date = parseKey(dateKey);
  if (date.getDay() === spec.closedWeekday) return [];
  const used = new Set();
  const picked = [];
  let step = 0;
  const n = hash(dateKey + spec.id);
  while (picked.length < spec.seeds.length && step < spec.slots.length) {
    const time = spec.slots[(n + step * 3) % spec.slots.length];
    if (!used.has(time)) {
      used.add(time);
      const [name, serviceId, status] = spec.seeds[picked.length];
      picked.push({ time, name, serviceId, status });
    }
    step += 1;
  }
  return picked;
}

function dayBookings(spec, dateKey) {
  return bookingsFor(spec.id).filter((item) => item.dateKey === dateKey);
}

function stopOn(spec, dateKey) {
  return stopsFor(spec).find((stop) => stop.date === dateKey) || null;
}

export function dayView(spec, dateKey, lang = "ar") {
  const date = parseKey(dateKey);
  const stop = stopOn(spec, dateKey);
  const closed = spec.kind === "field" ? !stop : date.getDay() === spec.closedWeekday;
  const appointments = closed
    ? []
    : [...seedFor(spec, dateKey), ...dayBookings(spec, dateKey)]
      .map((item) => ({
        time: item.time,
        name: item.name,
        serviceId: item.serviceId,
        serviceName: text(serviceById(spec, item.serviceId)?.name, lang) || item.serviceId,
        status: item.status,
      }))
      .sort((a, b) => a.time.localeCompare(b.time));
  const taken = new Set(appointments.map((item) => item.time));
  return {
    date: dateKey,
    closed,
    place: stop ? text(stop.place, lang) : "",
    slots: closed ? [] : spec.slots.map((time) => ({ time, taken: taken.has(time) })),
    appointments,
  };
}

export function reminderText(spec, booking, lang = "ar") {
  const service = serviceById(spec, booking.serviceId);
  const when = new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "ar-EG", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(parseKey(booking.dateKey));
  const time = formatSlot(booking.time, lang);
  const clinic = text(spec.clinic.name, lang);
  const serviceName = text(service?.name, lang);
  const place = text(stopOn(spec, booking.dateKey)?.place, lang);
  const where = place ? `${clinic}, ${place}` : clinic;
  if (lang === "en") {
    return `Hello ${booking.name}, this is a reminder of your appointment on ${when} at ${time} at ${where} (${serviceName}).\nReply: confirm or cancel.`;
  }
  return `مرحباً ${booking.name}، بنفكرك بميعادك يوم ${when} الساعة ${time} في ${where} (${serviceName}).\nاكتب: تأكيد أو إلغاء.`;
}

export function createBooking(spec, input, lang = "ar") {
  const name = String(input.name || "").trim();
  const phone = normalizePhone(input.phone);
  const dateKey = String(input.date || "");
  const time = String(input.time || "");
  const serviceId = String(input.serviceId || "");

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || Number.isNaN(parseKey(dateKey).getTime())) {
    return { status: 400, code: "bad_date" };
  }
  if (spec.kind === "field" && !stopOn(spec, dateKey)) {
    return { status: 400, code: "not_a_stop" };
  }
  if (parseKey(dateKey).getDay() === spec.closedWeekday) {
    return { status: 400, code: "closed_day" };
  }
  if (!spec.slots.includes(time)) {
    return { status: 400, code: "bad_time" };
  }
  if (!serviceById(spec, serviceId)) {
    return { status: 400, code: "bad_service" };
  }
  if (name.length < 3) {
    return { status: 400, code: "bad_name" };
  }
  if (!phonePattern.test(phone)) {
    return { status: 400, code: "bad_phone" };
  }
  const taken = new Set(dayView(spec, dateKey, lang).slots.filter((slot) => slot.taken).map((slot) => slot.time));
  if (taken.has(time)) {
    return { status: 409, code: "taken" };
  }

  const booking = {
    id: `${Date.now()}`,
    dateKey,
    time,
    serviceId,
    name,
    phone,
    status: "new",
  };
  saveSpecialtyBookings(spec.id, [...bookingsFor(spec.id), booking]);
  return { status: 201, booking, reminder: reminderText(spec, booking, lang) };
}

export function clearNewBookings(spec) {
  saveSpecialtyBookings(spec.id, bookingsFor(spec.id).filter((item) => item.status !== "new"));
}
