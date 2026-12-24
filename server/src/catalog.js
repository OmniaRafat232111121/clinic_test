import crypto from "crypto";
import {
  blocksFor,
  bookingsFor,
  clinicDefinitions,
  createBookingsAndPatient,
  deleteClinicEverywhere,
  deleteNewBookingsFor,
  insertWaitlistRow,
  isSlotConflict,
  patientsFor,
  saveBookingRow,
  saveClinic,
  saveClinicDefinition,
  savePart,
  seedClinicDefinitions,
  settingsFor,
  upsertPatientRow,
  waitlistFor,
} from "./store.js";
import {
  assertCanBook,
  assertCanCreateClinic,
  assertCanSaveDoctors,
  assertSms,
  clinicInvoices,
  clinicMessages,
  createOrg,
  dropEmptyOrg,
  ensureDefaultOrg,
  issueInvoice,
  listOrgs,
  logMessage,
  orgIdOf,
  orgOf,
  orgPublic,
  publicPlan,
  setOrgPlan,
} from "./billing.js";

const isProd = process.env.NODE_ENV === "production";

function seedsEnabled(spec) {
  const value = settingsFor(spec.id).showSeeds;
  if (typeof value === "boolean") return value;
  return !isProd;
}

const L = (ar, en) => ({ ar, en });

const demoClinics = [
  {
    id: "derma",
    deskCode: "1234",
    label: L("جلدية", "Dermatology"),
    blurb: L("كشف، ليزر، تقشير، ومتابعة البشرة", "Consultation, laser, peel, and skin follow-up"),
    clinic: {
      name: L("كلينوفا للجلدية", "Clinova Dermatology"),
      doctor: L("د. منى الشريف", "Dr. Mona El-Sherif"),
      area: L("المعادي", "Maadi"),
    },
    doctors: [
      { id: "mona", name: L("د. منى الشريف", "Dr. Mona El-Sherif") },
      { id: "nader", name: L("د. نادر فؤاد", "Dr. Nader Fouad") },
    ],
    closedWeekday: 5,
    slots: ["12:00", "12:30", "13:00", "13:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00"],
    services: [
      { id: "consult", name: L("كشف جلدية", "Dermatology visit"), detail: L("فحص وتشخيص وخطة علاج", "Exam, diagnosis, and a treatment plan"), minutes: 20, price: L("400 جنيه", "400 EGP") },
      { id: "acne", name: L("متابعة حب الشباب", "Acne follow-up"), detail: L("مراجعة الخطة والنتيجة", "Review the plan and the result"), minutes: 30, price: L("350 جنيه", "350 EGP") },
      { id: "laser", name: L("جلسة ليزر", "Laser session"), detail: L("المنطقة تتحدد في العيادة", "The area is chosen at the clinic"), minutes: 45, price: L("حسب المنطقة", "Depends on the area"), sessions: 6 },
      { id: "peel", name: L("تقشير كيميائي", "Chemical peel"), detail: L("جلسة واحدة للبشرة", "One session for the skin"), minutes: 40, price: L("750 جنيه", "750 EGP") },
      { id: "hair", name: L("تساقط الشعر", "Hair loss"), detail: L("تشخيص وخطة علاج", "Diagnosis and a treatment plan"), minutes: 20, price: L("450 جنيه", "450 EGP") },
    ],
    seeds: [
      ["سارة محمود", "consult", "confirmed", "01010001001"],
      ["ليلى حسن", "laser", "waiting", "01010001002"],
      ["نورهان علي", "peel", "confirmed", "01010001003"],
    ],
  },
  {
    id: "dental",
    deskCode: "1234",
    label: L("أسنان", "Dental"),
    blurb: L("كشف، تنظيف، حشو، وخلع", "Checkup, cleaning, filling, and extraction"),
    clinic: {
      name: L("كلينوفا للأسنان", "Clinova Dental"),
      doctor: L("د. كريم عادل", "Dr. Karim Adel"),
      area: L("مدينة نصر", "Nasr City"),
    },
    doctors: [
      { id: "karim", name: L("د. كريم عادل", "Dr. Karim Adel") },
      { id: "dina", name: L("د. دينا ماهر", "Dr. Dina Maher") },
    ],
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
      ["يوسف أحمد", "consult", "confirmed", "01010002001"],
      ["مريم صلاح", "clean", "waiting", "01010002002"],
      ["عمر حسن", "fill", "confirmed", "01010002003"],
    ],
  },
  {
    id: "physio",
    deskCode: "1234",
    label: L("علاج طبيعي", "Physiotherapy"),
    blurb: L("تقييم، جلسات ظهر وركبة، وتأهيل", "Assessment, back and knee sessions, and rehab"),
    clinic: {
      name: L("كلينوفا للعلاج الطبيعي", "Clinova Physiotherapy"),
      doctor: L("د. ليلى منصور", "Dr. Laila Mansour"),
      area: L("الزمالك", "Zamalek"),
    },
    doctors: [
      { id: "laila", name: L("د. ليلى منصور", "Dr. Laila Mansour") },
      { id: "omar", name: L("د. عمر سعيد", "Dr. Omar Saeed") },
    ],
    closedWeekday: 5,
    slots: ["10:00", "11:00", "12:00", "13:00", "16:00", "17:00", "18:00", "19:00"],
    services: [
      { id: "assess", name: L("تقييم أولى", "First assessment"), detail: L("كشف وخطة جلسات", "Exam and a session plan"), minutes: 40, price: L("500 جنيه", "500 EGP") },
      { id: "back", name: L("جلسة ظهر", "Back session"), detail: L("جلسة علاج", "Treatment session"), minutes: 45, price: L("350 جنيه", "350 EGP"), sessions: 6 },
      { id: "knee", name: L("جلسة ركبة", "Knee session"), detail: L("جلسة علاج", "Treatment session"), minutes: 45, price: L("350 جنيه", "350 EGP"), sessions: 6 },
      { id: "rehab", name: L("تأهيل بعد إصابة", "Post-injury rehab"), detail: L("جلسة أطول", "A longer session"), minutes: 60, price: L("450 جنيه", "450 EGP") },
    ],
    seeds: [
      ["محمود سامي", "assess", "confirmed", "01010003001"],
      ["ندى فؤاد", "back", "waiting", "01010003002"],
      ["حسام إياد", "knee", "confirmed", "01010003003"],
    ],
  },
].map((clinic) => ({ ...clinic, kind: "fixed", photo: `/clinics/${clinic.id}.jpg`, orgId: "clinova" }));

if (!isProd || process.env.SEED_DEMO_CLINICS === "true") {
  seedClinicDefinitions(demoClinics);
}
ensureDefaultOrg();
for (const clinic of clinicDefinitions()) {
  if (!clinic.orgId) saveClinicDefinition({ ...clinic, orgId: "clinova" });
}

function allClinics() {
  return clinicDefinitions();
}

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
  return allClinics().find((item) => item.id === id) || null;
}

function dateKeyOf(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function stopsFor(spec) {
  if (spec.kind !== "field") return [];
  const custom = settingsFor(spec.id).stops;
  if (Array.isArray(custom) && custom.length) return custom;
  const days = [];
  const start = new Date();
  start.setHours(12, 0, 0, 0);
  const closed = activeClosed(spec);
  for (let offset = 0; days.length < spec.places.length && offset < 14; offset += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + offset);
    if (date.getDay() !== closed) days.push(date);
  }
  return days.map((date, index) => ({
    id: spec.places[index].id,
    date: dateKeyOf(date),
    area: spec.places[index].area,
    place: spec.places[index].place,
  }));
}

function clinicSlots(spec) {
  const custom = settingsFor(spec.id).slots;
  return Array.isArray(custom) && custom.length ? custom : spec.slots;
}

function activeSlots(spec) {
  const hidden = new Set((settingsFor(spec.id).hiddenSlots || []).map(String));
  const slots = clinicSlots(spec).filter((time) => !hidden.has(time));
  return slots.length ? slots : clinicSlots(spec);
}

function activeClosed(spec) {
  const value = settingsFor(spec.id).closedWeekday;
  return Number.isInteger(value) ? value : spec.closedWeekday;
}

function doctorsOf(spec) {
  const saved = settingsFor(spec.id).doctors;
  if (Array.isArray(saved) && saved.length) {
    return saved
      .filter((doctor) => doctor && doctor.id && (doctor.name?.ar || doctor.name))
      .map((doctor) => ({
        id: String(doctor.id),
        name: typeof doctor.name === "object" ? doctor.name : L(String(doctor.name), String(doctor.nameEn || doctor.name)),
        visible: doctor.visible !== false,
      }));
  }
  const fallback = spec.doctors?.length ? spec.doctors : [{ id: "lead", name: spec.clinic.doctor }];
  return fallback.map((doctor) => ({ ...doctor, visible: true }));
}

function visibleDoctors(spec) {
  const visible = doctorsOf(spec).filter((doctor) => doctor.visible !== false);
  return visible.length ? visible : doctorsOf(spec);
}

function adminDoctors(spec) {
  return doctorsOf(spec).map((doctor) => ({
    id: doctor.id,
    nameAr: text(doctor.name, "ar"),
    nameEn: text(doctor.name, "en"),
    visible: doctor.visible !== false,
  }));
}

function doctorShift(spec, doctorId) {
  const saved = settingsFor(spec.id).doctorShifts?.[doctorId] || {};
  const offWeekdays = Array.isArray(saved.offWeekdays) ? saved.offWeekdays.map(Number).filter((day) => day >= 0 && day <= 6) : [];
  return { open: String(saved.open || ""), close: String(saved.close || ""), offWeekdays };
}

function slotsForDoctor(spec, doctorId) {
  const shift = doctorShift(spec, doctorId);
  const custom = buildSlots(shift.open, shift.close, settingsFor(spec.id).step || 30);
  if (!custom.length) return activeSlots(spec);
  const allowed = new Set(activeSlots(spec));
  const next = custom.filter((time) => allowed.has(time));
  return next.length ? next : activeSlots(spec);
}

function doctorClosed(spec, doctorId, dateKey) {
  const date = parseKey(dateKey);
  if (Number.isNaN(date.getTime())) return true;
  if (spec.kind === "field") {
    if (!stopOn(spec, dateKey)) return true;
  } else if (date.getDay() === activeClosed(spec)) {
    return true;
  }
  return doctorShift(spec, doctorId).offWeekdays.includes(date.getDay());
}

function priceOf(spec, service, lang) {
  const custom = settingsFor(spec.id).prices?.[service.id];
  return custom ? String(custom) : text(service.price, lang);
}

function sessionCount(spec, phone, serviceId, dateKey = "") {
  if (!phone) return 0;
  const stored = bookingsFor(spec.id).filter((item) => item.phone === phone && item.serviceId === serviceId && item.status !== "cancelled");
  const seed = dateKey ? seedFor(spec, dateKey).find((item) => item.phone === phone && item.serviceId === serviceId) : null;
  const seedOpen = seed && !bookingsFor(spec.id).some((item) => item.id === seed.id);
  return stored.length + (seedOpen ? 1 : 0);
}

function photoOf(spec) {
  return settingsFor(spec.id).photo || spec.photo || "";
}

const clinicIdPattern = /^[a-z][a-z0-9-]{1,29}$/;

function clean(value, max = 120) {
  return String(value ?? "").trim().slice(0, max);
}

function pair(input, field, max = 120) {
  const ar = clean(input?.[`${field}Ar`], max);
  return L(ar, clean(input?.[`${field}En`], max) || ar);
}

export function clinicForm(spec) {
  return {
    id: spec.id,
    labelAr: text(spec.label, "ar"),
    labelEn: text(spec.label, "en"),
    nameAr: text(spec.clinic.name, "ar"),
    nameEn: text(spec.clinic.name, "en"),
    areaAr: text(spec.clinic.area, "ar"),
    areaEn: text(spec.clinic.area, "en"),
    blurbAr: text(spec.blurb, "ar"),
    blurbEn: text(spec.blurb, "en"),
    services: spec.services.map((service) => {
      const override = settingsFor(spec.id).prices?.[service.id];
      return {
        id: service.id,
        nameAr: text(service.name, "ar"),
        nameEn: text(service.name, "en"),
        detailAr: text(service.detail, "ar") || "",
        detailEn: text(service.detail, "en") || "",
        minutes: service.minutes,
        sessions: service.sessions || 0,
        priceAr: override || text(service.price, "ar"),
        priceEn: override || text(service.price, "en"),
      };
    }),
  };
}

function profileFrom(input) {
  const label = pair(input, "label", 40);
  const name = pair(input, "name", 80);
  if (!label.ar || !name.ar) return { code: "bad_clinic" };
  const used = new Set();
  const services = [];
  for (const [index, raw] of (Array.isArray(input?.services) ? input.services : []).slice(0, 30).entries()) {
    const serviceName = pair(raw, "name", 60);
    if (!serviceName.ar) continue;
    const minutes = Math.round(Number(raw.minutes));
    if (!Number.isFinite(minutes) || minutes < 5 || minutes > 240) return { code: "bad_services" };
    let id = clean(raw.id, 40).toLowerCase();
    if (!/^[a-z0-9-]+$/.test(id) || used.has(id)) id = `svc-${Date.now().toString(36)}-${index}`;
    used.add(id);
    const sessions = Math.round(Number(raw.sessions) || 0);
    services.push({
      id,
      name: serviceName,
      detail: pair(raw, "detail", 120),
      minutes,
      price: pair(raw, "price", 40),
      ...(sessions > 1 ? { sessions: Math.min(sessions, 50) } : {}),
    });
  }
  if (!services.length) return { code: "bad_services" };
  return { label, name, area: pair(input, "area", 60), blurb: pair(input, "blurb", 160), services };
}

export function createClinic(input) {
  const id = clean(input?.id, 30).toLowerCase();
  if (!clinicIdPattern.test(id)) return { status: 400, code: "bad_clinic_id" };
  if (findSpecialty(id)) return { status: 409, code: "clinic_exists" };
  const profile = profileFrom(input);
  if (profile.code) return { status: 400, code: profile.code };
  const doctors = (Array.isArray(input?.doctors) ? input.doctors : [])
    .map((raw) => pair(raw, "name", 60))
    .filter((name) => name.ar)
    .slice(0, 20)
    .map((name, index) => ({ id: `${id}-doc-${index + 1}`, name }));
  if (!doctors.length) return { status: 400, code: "bad_doctor" };
  const slots = buildSlots(clean(input?.open, 5) || "10:00", clean(input?.close, 5) || "20:00", Number(input?.step) || 30);
  if (!slots.length) return { status: 400, code: "bad_hours" };
  const closedWeekday = Number(input?.closedWeekday);
  const orgInput = String(input?.orgId || "").trim().toLowerCase();
  let orgId = orgInput || "clinova";
  if (input?.newOrg) {
    const created = createOrg(input.newOrg);
    if (created.status !== 200) return created;
    orgId = created.org.id;
  }
  const blocked = assertCanCreateClinic(orgId);
  if (blocked) return blocked;
  const definition = {
    id,
    kind: "fixed",
    deskCode: "",
    orgId,
    label: profile.label,
    blurb: profile.blurb,
    clinic: { name: profile.name, doctor: doctors[0].name, area: profile.area },
    doctors,
    closedWeekday: Number.isInteger(closedWeekday) && closedWeekday >= 0 && closedWeekday <= 6 ? closedWeekday : 5,
    slots,
    services: profile.services,
    seeds: [],
    photo: clean(input?.photo, 500),
  };
  saveClinicDefinition(definition);
  return { status: 200, spec: definition };
}

export function updateClinic(spec, input) {
  const profile = profileFrom(input);
  if (profile.code) return { status: 400, code: profile.code };
  const definition = {
    ...spec,
    label: profile.label,
    blurb: profile.blurb,
    clinic: { ...spec.clinic, name: profile.name, area: profile.area },
    services: profile.services,
  };
  saveClinicDefinition(definition);
  savePart(spec.id, { settings: { ...settingsFor(spec.id), prices: {} } });
  return { status: 200, spec: definition };
}

export function removeClinic(spec) {
  const orgId = spec.orgId || "clinova";
  deleteClinicEverywhere(spec.id);
  dropEmptyOrg(orgId);
}

export function publicList(lang = "ar") {
  return allClinics().map((item) => ({
    id: item.id,
    kind: item.kind || "fixed",
    label: text(item.label, lang),
    blurb: text(item.blurb, lang),
    area: text(item.clinic.area, lang),
    serviceCount: item.services.length,
    photo: photoOf(item),
    ...orgPublic(item, lang),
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
    closedWeekday: activeClosed(spec),
    slots: activeSlots(spec),
    photo: photoOf(spec),
    ...orgPublic(spec, lang),
    doctors: doctorsOf(spec).map((doctor) => ({
      id: doctor.id,
      name: text(doctor.name, lang),
      visible: doctor.visible !== false,
      offWeekdays: doctorShift(spec, doctor.id).offWeekdays,
    })),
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
      sessions: service.sessions || 0,
      price: priceOf(spec, service, lang),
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
  if (date.getDay() === activeClosed(spec)) return [];
  const slots = activeSlots(spec);
  const doctorId = visibleDoctors(spec)[0].id;
  const used = new Set();
  const picked = [];
  let step = 0;
  const n = hash(dateKey + spec.id);
  while (picked.length < spec.seeds.length && step < slots.length) {
    const time = slots[(n + step * 3) % slots.length];
    if (!used.has(time)) {
      used.add(time);
      const [name, serviceId, status, phone] = spec.seeds[picked.length];
      picked.push({
        id: `seed-${spec.id}-${dateKey}-${time.replace(":", "")}`,
        dateKey,
        time,
        name,
        serviceId,
        status,
        doctorId,
        phone: phone || "",
        pay: "due",
      });
    }
    step += 1;
  }
  return picked;
}

function dayBookings(spec, dateKey) {
  return bookingsFor(spec.id).filter((item) => item.dateKey === dateKey && item.status !== "cancelled");
}

function listedBookings(spec, dateKey) {
  return bookingsFor(spec.id).filter((item) => item.dateKey === dateKey);
}

function appointmentAt(booking) {
  const [year, month, day] = booking.dateKey.split("-").map(Number);
  const [hour, minute] = booking.time.split(":").map(Number);
  return new Date(year, month - 1, day, hour, minute, 0, 0);
}

export function checkDesk(spec, code) {
  return String(code || "") === spec.deskCode;
}

function stopOn(spec, dateKey) {
  return stopsFor(spec).find((stop) => stop.date === dateKey) || null;
}

function presentBooking(spec, item, lang, dateKey = "") {
  return {
    id: item.id || "",
    time: item.time,
    name: item.name,
    phone: item.phone || "",
    serviceId: item.serviceId,
    serviceName: text(serviceById(spec, item.serviceId)?.name, lang) || item.serviceId,
    status: item.status,
    doctorId: item.doctorId || doctorsOf(spec)[0].id,
    pay: item.pay || "due",
    price: serviceById(spec, item.serviceId) ? priceOf(spec, serviceById(spec, item.serviceId), lang) : "",
    sessions: sessionCount(spec, item.phone, item.serviceId, dateKey || item.dateKey || ""),
    sessionsTotal: serviceById(spec, item.serviceId)?.sessions || 0,
  };
}

function ensureBooking(spec, bookingId) {
  const bookings = bookingsFor(spec.id);
  const existing = bookings.find((item) => item.id === bookingId);
  if (existing) return { bookings, booking: existing };
  if (!String(bookingId || "").startsWith(`seed-${spec.id}-`)) return null;
  const dateKey = String(bookingId).slice(`seed-${spec.id}-`.length, `seed-${spec.id}-`.length + 10);
  const seed = seedFor(spec, dateKey).find((item) => item.id === bookingId);
  if (!seed) return null;
  const booking = {
    id: seed.id,
    dateKey,
    time: seed.time,
    doctorId: seed.doctorId,
    serviceId: seed.serviceId,
    name: seed.name,
    phone: seed.phone,
    status: seed.status,
    pay: seed.pay || "due",
  };
  bookings.push(booking);
  return { bookings, booking };
}

export function dayView(spec, dateKey, lang = "ar", deskOk = false, doctorId = "") {
  const stop = stopOn(spec, dateKey);
  const doctor = doctorId || visibleDoctors(spec)[0].id;
  const closed = doctorClosed(spec, doctor, dateKey);
  const blocked = new Set(blocksFor(spec.id).filter((item) => item.dateKey === dateKey && (!item.doctorId || item.doctorId === doctor)).map((item) => item.time));
  const stored = listedBookings(spec, dateKey);
  const storedIds = new Set(stored.map((item) => item.id));
  const takenSlots = new Set(stored.filter((item) => item.status !== "cancelled").map((item) => `${item.doctorId || doctorsOf(spec)[0].id}|${item.time}`));
  const showSeeds = seedsEnabled(spec);
  const appointments = closed
    ? []
    : [...(showSeeds ? seedFor(spec, dateKey).filter((item) => !storedIds.has(item.id) && !takenSlots.has(`${item.doctorId}|${item.time}`)) : []), ...stored]
      .map((item) => presentBooking(spec, item, lang, dateKey))
      .filter((item) => item.doctorId === doctor)
      .sort((a, b) => a.time.localeCompare(b.time) || a.name.localeCompare(b.name));
  const taken = new Set(appointments.filter((item) => item.status !== "cancelled").map((item) => item.time));
  const slots = slotsForDoctor(spec, doctor);
  return {
    date: dateKey,
    closed,
    doctorId: doctor,
    place: stop ? text(stop.place, lang) : "",
    slots: closed ? [] : slots.map((time) => ({
      time,
      taken: taken.has(time) || blocked.has(time),
      blocked: blocked.has(time),
    })),
    appointments: deskOk ? appointments : [],
  };
}

function reminderBody(spec, booking, lang, kind) {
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
    const lead = kind === "two_hours"
      ? `Hello ${booking.name}, your appointment is in two hours`
      : `Hello ${booking.name}, this is a reminder for tomorrow`;
    return `${lead}: ${when} at ${time} at ${where} (${serviceName}).\nConfirm, cancel, or reschedule:`;
  }
  const lead = kind === "two_hours"
    ? `مرحباً ${booking.name}، ميعادك كمان ساعتين`
    : `مرحباً ${booking.name}، بنفكرك بميعاد بكرة`;
  return `${lead}: ${when} الساعة ${time} في ${where} (${serviceName}).\nتأكيد أو إلغاء أو تأجيل:`;
}

export function reminderFeed(spec, lang = "ar", now = new Date()) {
  const feed = [];
  for (const booking of bookingsFor(spec.id)) {
    if (!booking.id || !["new", "confirmed", "waiting"].includes(booking.status)) continue;
    const at = appointmentAt(booking);
    if (Number.isNaN(at.getTime()) || at <= now) continue;
    const sent = booking.reminders || {};
    const twoHours = new Date(at.getTime() - 2 * 60 * 60 * 1000);
    const dayBefore = new Date(at.getTime() - 24 * 60 * 60 * 1000);
    const sameDay = at.toDateString() === now.toDateString();
    const kinds = [];
    if (!sameDay && !sent.dayBefore && now < twoHours) {
      kinds.push({ kind: "day_before", due: now >= dayBefore });
    }
    if (!sent.twoHours && now < at && (sameDay || sent.dayBefore || now >= twoHours)) {
      kinds.push({ kind: "two_hours", due: now >= twoHours });
    }
    const visible = kinds.filter((item) => item.due);
    const next = kinds.find((item) => !item.due);
    for (const item of [...visible, ...(next ? [next] : [])]) {
      feed.push({
        id: booking.id,
        name: booking.name,
        phone: booking.phone,
        dateKey: booking.dateKey,
        time: booking.time,
        kind: item.kind,
        due: item.due,
        text: reminderBody(spec, booking, lang, item.kind),
      });
    }
  }
  return feed.sort((a, b) => Number(b.due) - Number(a.due) || a.dateKey.localeCompare(b.dateKey) || a.time.localeCompare(b.time));
}

export function markReminder(spec, bookingId, kind, channel = "whatsapp", body = "", lang = "ar") {
  const bookings = bookingsFor(spec.id);
  const booking = bookings.find((item) => item.id === bookingId);
  if (!booking) return { status: 404, code: "missing_booking" };
  const nextChannel = channel === "sms" ? "sms" : "whatsapp";
  if (nextChannel === "sms") {
    const blocked = assertSms(spec);
    if (blocked) return blocked;
  }
  const key = kind === "two_hours" ? "twoHours" : "dayBefore";
  booking.reminders = { ...(booking.reminders || {}), [key]: new Date().toISOString(), channel: nextChannel };
  saveBookingRow(spec.id, booking);
  const message = logMessage(spec, booking, nextChannel, kind === "two_hours" ? "two_hours" : "day_before", String(body || reminderBody(spec, booking, lang, kind)));
  return { status: 200, ok: true, message };
}

export function clinicBilling(spec, lang = "ar") {
  return publicPlan(orgOf(spec), lang);
}

export { clinicInvoices, clinicMessages, listOrgs, setOrgPlan, orgIdOf, createOrg };

export function publicBooking(spec, bookingId, lang = "ar") {
  const booking = bookingsFor(spec.id).find((item) => item.id === bookingId);
  if (!booking) return null;
  const view = presentBooking(spec, booking, lang);
  return {
    id: view.id,
    name: view.name,
    date: booking.dateKey,
    time: view.time,
    serviceName: view.serviceName,
    status: view.status,
    clinic: text(spec.clinic.name, lang),
    place: text(stopOn(spec, booking.dateKey)?.place, lang),
  };
}

export function replyToBooking(spec, bookingId, input, lang = "ar") {
  const bookings = bookingsFor(spec.id);
  const booking = bookings.find((item) => item.id === bookingId);
  if (!booking) return { status: 404, code: "missing_booking" };
  const action = String(input.action || "");
  if (action === "confirm") {
    booking.status = "confirmed";
  } else if (action === "cancel") {
    booking.status = "cancelled";
  } else if (action === "reschedule") {
    const dateKey = String(input.date || "");
    const time = String(input.time || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || Number.isNaN(parseKey(dateKey).getTime())) {
      return { status: 400, code: "bad_date" };
    }
    if (spec.kind === "field" && !stopOn(spec, dateKey)) return { status: 400, code: "not_a_stop" };
    if (parseKey(dateKey).getDay() === activeClosed(spec)) return { status: 400, code: "closed_day" };
    if (!activeSlots(spec).includes(time)) return { status: 400, code: "bad_time" };
    const view = dayView(spec, dateKey, lang, true, booking.doctorId || doctorsOf(spec)[0].id);
    const occupied = view.appointments.some((item) => item.time === time && item.status !== "cancelled" && item.id !== booking.id);
    const blocked = view.slots.some((slot) => slot.time === time && slot.blocked);
    if (occupied || blocked) return { status: 409, code: "taken" };
    booking.dateKey = dateKey;
    booking.time = time;
    booking.status = "confirmed";
    booking.reminders = {};
  } else {
    return { status: 400, code: "bad_status" };
  }
  try {
    saveBookingRow(spec.id, booking);
  } catch (error) {
    if (isSlotConflict(error)) return { status: 409, code: "taken" };
    throw error;
  }
  return { status: 200, booking: publicBooking(spec, bookingId, lang) };
}

export function setBookingStatus(spec, bookingId, status) {
  const allowed = ["confirmed", "arrived", "missed", "cancelled"];
  if (!allowed.includes(status)) return { status: 400, code: "bad_status" };
  const found = ensureBooking(spec, bookingId);
  if (!found) return { status: 404, code: "missing_booking" };
  found.booking.status = status;
  try {
    saveBookingRow(spec.id, found.booking);
  } catch (error) {
    if (isSlotConflict(error)) return { status: 409, code: "taken" };
    throw error;
  }
  return { status: 200, ok: true };
}

export function bookingDoctor(spec, bookingId) {
  const found = ensureBooking(spec, bookingId);
  return found ? found.booking.doctorId || doctorsOf(spec)[0].id : "";
}

export function doctorDay(spec, doctorId, dateKey, lang = "ar") {
  const doctor = doctorsOf(spec).find((item) => item.id === doctorId);
  if (!doctor) return null;
  return {
    clinic: {
      id: spec.id,
      kind: spec.kind || "fixed",
      label: text(spec.label, lang),
      name: text(spec.clinic.name, lang),
      closedWeekday: activeClosed(spec),
      stops: stopsFor(spec).map((stop) => ({ date: stop.date, place: text(stop.place, lang), area: text(stop.area, lang) })),
    },
    doctor: { id: doctor.id, name: text(doctor.name, lang), offWeekdays: doctorShift(spec, doctor.id).offWeekdays },
    day: dateKey ? dayView(spec, dateKey, lang, true, doctor.id) : null,
  };
}

export function staffSeed() {
  return allClinics().flatMap((spec) => [
    { username: `${spec.id}-manager`, name: text(spec.clinic.name, "ar"), role: "manager", clinicId: spec.id },
    ...doctorsOf(spec).map((doctor) => ({ username: doctor.id, name: text(doctor.name, "ar"), role: "doctor", clinicId: spec.id, doctorId: doctor.id })),
  ]);
}

export function clinicDoctors(spec) {
  return doctorsOf(spec).map((doctor) => ({ id: doctor.id, name: text(doctor.name, "ar") }));
}

export function setBlock(spec, dateKey, time, blocked, doctorId = "") {
  const doctor = String(doctorId || doctorsOf(spec)[0].id);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || !activeSlots(spec).includes(time)) {
    return { status: 400, code: "bad_time" };
  }
  const blocks = blocksFor(spec.id).filter((item) => !(item.dateKey === dateKey && item.time === time && (item.doctorId || doctor) === doctor));
  if (blocked) {
    const taken = dayView(spec, dateKey, "ar", true, doctor).appointments.some((item) => item.time === time && item.status !== "cancelled");
    if (taken) return { status: 409, code: "taken" };
    blocks.push({ dateKey, time, doctorId: doctor });
  }
  saveClinic(spec.id, null, blocks);
  return { status: 200, ok: true };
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
  const doctorId = String(input.doctorId || visibleDoctors(spec)[0].id);
  if (!visibleDoctors(spec).some((doctor) => doctor.id === doctorId)) {
    return { status: 400, code: "bad_service" };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || Number.isNaN(parseKey(dateKey).getTime())) {
    return { status: 400, code: "bad_date" };
  }
  if (doctorClosed(spec, doctorId, dateKey)) {
    return { status: 400, code: spec.kind === "field" && !stopOn(spec, dateKey) ? "not_a_stop" : "closed_day" };
  }
  if (!slotsForDoctor(spec, doctorId).includes(time)) {
    return { status: 400, code: "bad_time" };
  }
  const service = serviceById(spec, serviceId);
  if (!service) {
    return { status: 400, code: "bad_service" };
  }
  if (name.length < 3) {
    return { status: 400, code: "bad_name" };
  }
  if (!phonePattern.test(phone)) {
    return { status: 400, code: "bad_phone" };
  }
  const repeats = input.repeat && (service.sessions || 0) > 1 ? service.sessions : 1;
  const bookedOut = assertCanBook(spec, repeats);
  if (bookedOut) return bookedOut;
  const created = [];
  let cursor = dateKey;
  for (let guard = 0; created.length < repeats && guard < repeats * 8; guard += 1) {
    const open = !doctorClosed(spec, doctorId, cursor) && slotsForDoctor(spec, doctorId).includes(time);
    const free = open && !dayView(spec, cursor, lang, true, doctorId).slots.some((slot) => slot.time === time && slot.taken);
    if (free) {
      created.push({
        id: crypto.randomUUID(),
        dateKey: cursor,
        time,
        serviceId,
        doctorId,
        name,
        phone,
        pay: "due",
        status: "new",
      });
    } else if (created.length === 0) {
      return { status: 409, code: "taken" };
    }
    const next = parseKey(cursor);
    next.setDate(next.getDate() + 7);
    cursor = dateKeyOf(next);
  }
  const booking = created[0];
  const existingPatient = patientsFor(spec.id).find((item) => item.phone === phone);
  const patient = existingPatient ? { ...existingPatient } : { phone, name, note: "" };
  patient.name = name;
  patient.lastVisit = { dateKey, time, serviceId };
  try {
    createBookingsAndPatient(spec.id, created, patient);
  } catch (error) {
    if (isSlotConflict(error)) return { status: 409, code: "taken" };
    throw error;
  }
  return { status: 201, booking, count: created.length, reminder: reminderText(spec, booking, lang) };
}

export function clearNewBookings(spec) {
  deleteNewBookingsFor(spec.id);
}

function buildSlots(open, close, step) {
  const [openHour, openMinute] = String(open || "").split(":").map(Number);
  const [closeHour, closeMinute] = String(close || "").split(":").map(Number);
  if (![openHour, openMinute, closeHour, closeMinute].every(Number.isFinite)) return [];
  const start = openHour * 60 + openMinute;
  const end = closeHour * 60 + closeMinute;
  const gap = Number(step) || 30;
  const slots = [];
  for (let minute = start; minute <= end && slots.length < 24; minute += gap) {
    slots.push(`${pad(Math.floor(minute / 60))}:${pad(minute % 60)}`);
  }
  return slots;
}

export function saveSettings(spec, input) {
  const current = settingsFor(spec.id);
  const slots = buildSlots(input.open, input.close, input.step);
  const closedRaw = input.closedWeekday;
  const closedWeekday = closedRaw === undefined || closedRaw === null || closedRaw === "" ? current.closedWeekday : Number(closedRaw);
  const next = {
    ...current,
    open: String(input.open || current.open || ""),
    close: String(input.close || current.close || ""),
    step: Number(input.step) || current.step || 30,
    closedWeekday: Number.isInteger(closedWeekday) ? closedWeekday : current.closedWeekday,
    prices: { ...(current.prices || {}), ...(input.prices || {}) },
    photo: input.photo === undefined ? current.photo || "" : String(input.photo || ""),
    stops: Array.isArray(input.stops) ? input.stops : current.stops || [],
  };
  if (input.doctorId) {
    const offWeekdays = (Array.isArray(input.offWeekdays) ? input.offWeekdays : String(input.offWeekdays || "").split(","))
      .map(Number)
      .filter((day) => day >= 0 && day <= 6);
    next.doctorShifts = {
      ...(current.doctorShifts || {}),
      [String(input.doctorId)]: {
        open: String(input.doctorOpen || ""),
        close: String(input.doctorClose || ""),
        offWeekdays,
      },
    };
  }
  if (slots.length) next.slots = slots;
  savePart(spec.id, { settings: next });
  return { status: 200, settings: next };
}

export function saveAdmin(spec, input) {
  const before = settingsFor(spec.id);
  const shownOpen = before.open || clinicSlots(spec)[0] || "";
  const shownClose = before.close || clinicSlots(spec).at(-1) || "";
  const shownStep = before.step || 30;
  const shownClosed = Number.isInteger(before.closedWeekday) ? before.closedWeekday : spec.closedWeekday;
  const hoursChanged =
    (input.open && String(input.open) !== String(shownOpen)) ||
    (input.close && String(input.close) !== String(shownClose)) ||
    (input.step && Number(input.step) !== Number(shownStep)) ||
    (input.closedWeekday !== undefined && input.closedWeekday !== "" && Number(input.closedWeekday) !== Number(shownClosed));
  if (hoursChanged) saveSettings(spec, input);
  const current = settingsFor(spec.id);
  const incoming = Array.isArray(input.doctors) ? input.doctors : [];
  const doctors = [];
  const seen = new Set();
  for (const item of incoming) {
    const nameAr = String(item?.nameAr || "").trim();
    const nameEn = String(item?.nameEn || nameAr).trim();
    if (nameAr.length < 3) return { status: 400, code: "bad_name" };
    const id = String(item?.id || `doc-${Date.now()}-${doctors.length}`).trim();
    if (!id || seen.has(id)) return { status: 400, code: "bad_doctor" };
    seen.add(id);
    doctors.push({ id, name: L(nameAr, nameEn || nameAr), visible: item?.visible !== false });
  }
  if (!doctors.length || doctors.length > 8) return { status: 400, code: "bad_doctor" };
  const doctorLimit = assertCanSaveDoctors(spec, doctors.length);
  if (doctorLimit) return doctorLimit;
  if (!doctors.some((doctor) => doctor.visible)) return { status: 400, code: "bad_doctor" };
  const previous = doctorsOf(spec).map((doctor) => doctor.id);
  const removed = previous.filter((id) => !seen.has(id));
  const busy = bookingsFor(spec.id).some((item) => removed.includes(item.doctorId) && item.status !== "cancelled");
  if (busy) return { status: 409, code: "doctor_busy" };
  const slots = clinicSlots(spec);
  const hiddenSlots = (Array.isArray(input.hiddenSlots) ? input.hiddenSlots : current.hiddenSlots || [])
    .map(String)
    .filter((time) => slots.includes(time));
  if (hiddenSlots.length >= slots.length) return { status: 400, code: "bad_time" };
  const prices = { ...(current.prices || {}) };
  for (const [serviceId, value] of Object.entries(input.prices && typeof input.prices === "object" ? input.prices : {})) {
    if (!serviceById(spec, serviceId)) return { status: 400, code: "bad_service" };
    const price = String(value ?? "").trim().slice(0, 40);
    if (price) prices[serviceId] = price;
    else delete prices[serviceId];
  }
  let stops = current.stops;
  if (spec.kind === "field" && Array.isArray(input.stops)) {
    const dates = new Set();
    stops = [];
    for (const item of input.stops) {
      const date = String(item?.date || "");
      const placeAr = String(item?.placeAr || "").trim();
      const areaAr = String(item?.areaAr || "").trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parseKey(date).getTime()) || dates.has(date)) return { status: 400, code: "bad_date" };
      if (placeAr.length < 2 || areaAr.length < 2) return { status: 400, code: "bad_stop" };
      dates.add(date);
      stops.push({
        id: String(item?.id || `stop-${Date.now()}-${stops.length}`),
        date,
        place: L(placeAr, String(item?.placeEn || "").trim() || placeAr),
        area: L(areaAr, String(item?.areaEn || "").trim() || areaAr),
      });
    }
    if (!stops.length || stops.length > 12) return { status: 400, code: "bad_stop" };
    const dropped = stopsFor(spec).map((stop) => stop.date).filter((date) => !dates.has(date));
    if (bookingsFor(spec.id).some((item) => dropped.includes(item.dateKey) && item.status !== "cancelled")) return { status: 409, code: "stop_busy" };
    stops.sort((a, b) => a.date.localeCompare(b.date));
  }
  savePart(spec.id, {
    settings: {
      ...current,
      doctors,
      hiddenSlots,
      prices,
      ...(stops ? { stops } : {}),
      showSeeds: input.showSeeds === undefined ? seedsEnabled(spec) : Boolean(input.showSeeds),
    },
  });
  return { status: 200, doctors: adminDoctors(spec), showSeeds: seedsEnabled(spec) };
}

export function updateBooking(spec, bookingId, input) {
  const found = ensureBooking(spec, bookingId);
  if (!found) return { status: 404, code: "missing_booking" };
  const booking = found.booking;
  const name = String(input.name ?? booking.name).trim();
  const phone = normalizePhone(input.phone ?? booking.phone);
  const dateKey = String(input.date || booking.dateKey);
  const time = String(input.time || booking.time);
  const serviceId = String(input.serviceId || booking.serviceId);
  const doctorId = String(input.doctorId || booking.doctorId || doctorsOf(spec)[0].id);
  if (name.length < 3) return { status: 400, code: "bad_name" };
  if (!phonePattern.test(phone)) return { status: 400, code: "bad_phone" };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || Number.isNaN(parseKey(dateKey).getTime())) return { status: 400, code: "bad_date" };
  if (!doctorsOf(spec).some((doctor) => doctor.id === doctorId)) return { status: 400, code: "bad_doctor" };
  if (!serviceById(spec, serviceId)) return { status: 400, code: "bad_service" };
  if (doctorClosed(spec, doctorId, dateKey)) return { status: 400, code: "closed_day" };
  if (!slotsForDoctor(spec, doctorId).includes(time)) return { status: 400, code: "bad_time" };
  const clash = dayView(spec, dateKey, "ar", true, doctorId).appointments.some((item) => item.id !== booking.id && item.time === time && item.status !== "cancelled");
  if (clash) return { status: 409, code: "taken" };
  booking.name = name;
  booking.phone = phone;
  booking.dateKey = dateKey;
  booking.time = time;
  booking.serviceId = serviceId;
  booking.doctorId = doctorId;
  try {
    saveBookingRow(spec.id, booking);
  } catch (error) {
    if (isSlotConflict(error)) return { status: 409, code: "taken" };
    throw error;
  }
  return { status: 200, ok: true };
}

export function joinWaitlist(spec, input) {
  const name = String(input.name || "").trim();
  const phone = normalizePhone(input.phone);
  const dateKey = String(input.date || "");
  const time = String(input.time || "");
  const serviceId = String(input.serviceId || "");
  const doctorId = String(input.doctorId || doctorsOf(spec)[0].id);
  if (name.length < 3) return { status: 400, code: "bad_name" };
  if (!phonePattern.test(phone)) return { status: 400, code: "bad_phone" };
  if (!activeSlots(spec).includes(time)) return { status: 400, code: "bad_time" };
  const item = { id: crypto.randomUUID(), dateKey, time, doctorId, serviceId, name, phone };
  insertWaitlistRow(spec.id, item);
  return { status: 201, item };
}

export function savePatientNote(spec, phone, note) {
  const normalized = normalizePhone(phone);
  let patient = patientsFor(spec.id).find((item) => item.phone === normalized);
  if (!patient) {
    const booking = bookingsFor(spec.id).find((item) => item.phone === normalized);
    if (!booking) return { status: 404, code: "missing_booking" };
    patient = { phone: normalized, name: booking.name, note: "", lastVisit: { dateKey: booking.dateKey, time: booking.time, serviceId: booking.serviceId } };
  } else {
    patient = { ...patient };
  }
  patient.note = String(note || "").slice(0, 240);
  upsertPatientRow(spec.id, patient);
  return { status: 200, patient };
}

export function setPay(spec, bookingId, pay, lang = "ar") {
  const allowed = ["due", "deposit", "paid"];
  if (!allowed.includes(pay)) return { status: 400, code: "bad_status" };
  const found = ensureBooking(spec, bookingId);
  if (!found) return { status: 404, code: "missing_booking" };
  found.booking.pay = pay;
  saveBookingRow(spec.id, found.booking);
  const service = serviceById(spec, found.booking.serviceId);
  const invoice = pay === "due"
    ? issueInvoice(spec, found.booking, lang, service ? priceOf(spec, service, lang) : "", text(service?.name, lang) || found.booking.serviceId)
    : issueInvoice(spec, found.booking, lang, service ? priceOf(spec, service, lang) : "", text(service?.name, lang) || found.booking.serviceId);
  return { status: 200, ok: true, invoice };
}

export function searchPatients(spec, query) {
  const textQuery = String(query || "").trim().toLowerCase();
  const digits = textQuery.replace(/\D/g, "");
  if (textQuery.length < 2) return [];
  const found = new Map();
  for (const patient of patientsFor(spec.id)) {
    found.set(patient.phone, { phone: patient.phone, name: patient.name, note: patient.note || "" });
  }
  for (const booking of bookingsFor(spec.id)) {
    if (!found.has(booking.phone)) found.set(booking.phone, { phone: booking.phone, name: booking.name, note: "" });
  }
  return [...found.values()].filter((item) => {
    const name = String(item.name || "").toLowerCase();
    return name.includes(textQuery) || (digits.length >= 3 && String(item.phone).includes(digits));
  }).slice(0, 20);
}

function weekKeys(dateKey) {
  const date = parseKey(dateKey);
  const start = new Date(date);
  start.setDate(date.getDate() - ((date.getDay() + 1) % 7));
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return dateKeyOf(day);
  });
}

function reportOf(bookings) {
  const active = bookings.filter((item) => item.status !== "cancelled");
  return {
    booked: active.length,
    arrived: active.filter((item) => item.status === "arrived").length,
    missed: bookings.filter((item) => item.status === "missed").length,
    due: active.filter((item) => (item.pay || "due") === "due").length,
  };
}

export function clinicBoard(spec, dateKey, lang = "ar") {
  const bookings = bookingsFor(spec.id).filter((item) => item.dateKey === dateKey);
  const active = bookings.filter((item) => item.status !== "cancelled");
  const patients = patientsFor(spec.id);
  const keys = weekKeys(dateKey);
  const weekBookings = bookingsFor(spec.id).filter((item) => keys.includes(item.dateKey));
  return {
    report: reportOf(bookings),
    waitlist: waitlistFor(spec.id).filter((item) => item.dateKey === dateKey).map((item) => ({
      ...item,
      serviceName: text(serviceById(spec, item.serviceId)?.name, lang) || item.serviceId,
    })),
    patients: active.map((item) => {
      const patient = patients.find((row) => row.phone === item.phone);
      return {
        phone: item.phone,
        name: item.name,
        note: patient?.note || "",
        lastVisit: patient?.lastVisit || null,
        sessions: sessionCount(spec, item.phone, item.serviceId),
        sessionsTotal: serviceById(spec, item.serviceId)?.sessions || 0,
      };
    }),
    settings: {
      open: settingsFor(spec.id).open || activeSlots(spec)[0] || "",
      close: settingsFor(spec.id).close || activeSlots(spec).at(-1) || "",
      step: settingsFor(spec.id).step || 30,
      closedWeekday: activeClosed(spec),
      prices: settingsFor(spec.id).prices || {},
      photo: settingsFor(spec.id).photo || "",
      stops: settingsFor(spec.id).stops || [],
      doctorShifts: settingsFor(spec.id).doctorShifts || {},
      doctors: adminDoctors(spec),
      adminStops: stopsFor(spec).map((stop) => ({
        id: stop.id,
        date: stop.date,
        placeAr: text(stop.place, "ar"),
        placeEn: text(stop.place, "en"),
        areaAr: text(stop.area, "ar"),
        areaEn: text(stop.area, "en"),
      })),
      services: spec.services.map((service) => ({
        id: service.id,
        name: text(service.name, lang),
        minutes: service.minutes,
        defaultPrice: text(service.price, lang),
        price: settingsFor(spec.id).prices?.[service.id] || "",
      })),
      showSeeds: seedsEnabled(spec),
      slots: clinicSlots(spec),
      hiddenSlots: settingsFor(spec.id).hiddenSlots || [],
    },
    week: { from: keys[0], to: keys[6], ...reportOf(weekBookings) },
  };
}

function bookingsOn(spec, dateKey) {
  const stored = listedBookings(spec, dateKey);
  if (!seedsEnabled(spec)) return stored;
  const lead = doctorsOf(spec)[0].id;
  const ids = new Set(stored.map((item) => item.id));
  const taken = new Set(stored.filter((item) => item.status !== "cancelled").map((item) => `${item.doctorId || lead}|${item.time}`));
  return [...seedFor(spec, dateKey).filter((item) => !ids.has(item.id) && !taken.has(`${item.doctorId}|${item.time}`)), ...stored];
}

function shiftKey(dateKey, days) {
  const date = parseKey(dateKey);
  date.setDate(date.getDate() + days);
  return dateKeyOf(date);
}

export function clinicStats(spec, dateKey, lang = "ar") {
  const today = /^\d{4}-\d{2}-\d{2}$/.test(dateKey) ? dateKey : dateKeyOf(new Date());
  const keys = weekKeys(today);
  const byDay = keys.map((key) => ({ key, list: bookingsOn(spec, key) }));
  const week = byDay.flatMap((item) => item.list);
  const lastWeek = weekKeys(shiftKey(keys[0], -1)).flatMap((key) => bookingsOn(spec, key));
  const active = (list) => list.filter((item) => item.status !== "cancelled");
  const withStatus = (list, status) => list.filter((item) => item.status === status).length;
  const todayList = active(bookingsOn(spec, today));
  const arrived = withStatus(week, "arrived");
  const missed = withStatus(week, "missed");
  const lead = doctorsOf(spec)[0].id;
  const tally = (pick) => active(week).reduce((counts, item) => {
    const id = pick(item);
    counts[id] = (counts[id] || 0) + 1;
    return counts;
  }, {});
  const serviceCounts = tally((item) => item.serviceId);
  const doctorCounts = tally((item) => item.doctorId || lead);
  return {
    date: today,
    today: {
      booked: todayList.length,
      arrived: withStatus(todayList, "arrived"),
      missed: withStatus(todayList, "missed"),
      pending: todayList.filter((item) => item.status !== "arrived" && item.status !== "missed").length,
    },
    week: {
      from: keys[0],
      to: keys[6],
      booked: active(week).length,
      previous: active(lastWeek).length,
      arrived,
      missed,
      cancelled: withStatus(week, "cancelled"),
      attendance: arrived + missed ? Math.round((arrived * 100) / (arrived + missed)) : null,
    },
    days: byDay.map(({ key, list }) => ({
      date: key,
      booked: active(list).length,
      arrived: withStatus(list, "arrived"),
    })),
    services: spec.services
      .map((service) => ({ id: service.id, name: text(service.name, lang), count: serviceCounts[service.id] || 0 }))
      .sort((a, b) => b.count - a.count),
    doctors: doctorsOf(spec)
      .map((doctor) => ({ id: doctor.id, name: text(doctor.name, lang), count: doctorCounts[doctor.id] || 0 }))
      .sort((a, b) => b.count - a.count),
    bookings: byDay
      .flatMap(({ key, list }) => list.map((item) => ({ ...presentBooking(spec, item, lang, key), date: key })))
      .map((item) => ({ ...item, doctorName: text(doctorsOf(spec).find((doctor) => doctor.id === item.doctorId)?.name, lang) || "" }))
      .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)),
  };
}

export function followUpText(spec, booking, lang = "ar") {
  const clinic = text(spec.clinic.name, lang);
  if (lang === "en") {
    return `Hello ${booking.name}, thank you for visiting ${clinic}. Reply if you want a follow-up appointment.`;
  }
  return `مرحباً ${booking.name}، شكراً لزيارتك ${clinic}. لو عايز متابعة، رد على الرسالة.`;
}
