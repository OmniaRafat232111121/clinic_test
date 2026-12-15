export type Locale = "ar" | "en";

export type Copy = {
  metaTitle: string;
  brand: string;
  sameSystem: string;
  pickSpecialty: string;
  clinicSchedule: string;
  loading: string;
  offlineTitle: string;
  offlineHint: string;
  specialties: string;
  specialtiesHint: string;
  fieldBadge: string;
  stops: string;
  stopsHint: string;
  fieldTimeHint: (place: string) => string;
  service: string;
  priceHint: string;
  dayAndTime: string;
  closedHint: (day: string) => string;
  appointments: string;
  taken: string;
  selected: string;
  free: string;
  off: string;
  patientDetails: string;
  name: string;
  namePlaceholder: string;
  phone: string;
  phonePlaceholder: string;
  phoneHint: string;
  phoneAs: (phone: string) => string;
  booked: string;
  bookedHint: string;
  patient: string;
  serviceLabel: string;
  when: string;
  whatsapp: string;
  dayCount: string;
  waitingCount: string;
  newCount: string;
  time: string;
  status: string;
  clearDemo: string;
  booking: string;
  schedule: string;
  specialtiesNav: string;
  continueTime: string;
  back: string;
  continue: string;
  saving: string;
  confirm: string;
  showInSchedule: string;
  copied: string;
  copyReminder: string;
  newFromPatient: string;
  servicesCount: (count: number) => string;
  minutes: (count: number) => string;
  eyebrow: (label: string, area: string) => string;
  reminder: (parts: { name: string; when: string; time: string; clinic: string; service: string; place?: string }) => string;
  errors: Record<string, string>;
};

export const copy: Record<Locale, Copy> = {
  ar: {
    metaTitle: "نظام حجز العيادات",
    brand: "نظام العيادات",
    sameSystem: "نفس الحجز والجدول لكل التخصصات",
    pickSpecialty: "اختار التخصص",
    clinicSchedule: "جدول العيادة",
    loading: "بنحمّل التخصصات",
    offlineTitle: "السيرفر مش متصل",
    offlineHint: "شغّلي الباك على بورت 4000، وبعدين حدّثي الصفحة.",
    specialties: "التخصصات",
    specialtiesHint: "كل تخصص له خدماته ومدة الميعاد. المريض يشوف تخصص عيادته بس.",
    fieldBadge: "ميدانية",
    stops: "مكان النزول",
    stopsHint: "العيادة الميدانية بتنزل في مكان مختلف كل يوم. اختار المكان الأول.",
    fieldTimeHint: (place) => `المواعيد دي في ${place} بس.`,
    service: "الخدمة",
    priceHint: "الأسعار مثال، وكل عيادة تحط أسعارها.",
    dayAndTime: "اليوم والساعة",
    closedHint: (day) => `${day} إجازة في النموذج ده. المواعيد المحجوزة مقفولة.`,
    appointments: "المواعيد",
    taken: "محجوز",
    selected: "مختار",
    free: "فاضي",
    off: "إجازة",
    patientDetails: "بيانات المريض",
    name: "الاسم",
    namePlaceholder: "مثال: هدى أحمد",
    phone: "الموبايل",
    phonePlaceholder: "01xxxxxxxxx",
    phoneHint: "ينفع تكتب الرقم محلي، أو دولي زي +20 11xxxxxxxx.",
    phoneAs: (phone) => `هيتحفظ ${phone}`,
    booked: "تم الحجز",
    bookedHint: "التذكير ده هو اللي الدكتور محتاج يشوفه.",
    patient: "المريض",
    serviceLabel: "الخدمة",
    when: "الميعاد",
    whatsapp: "واتساب",
    dayCount: "مواعيد اليوم المختار",
    waitingCount: "بانتظار التأكيد",
    newCount: "حجز جديد",
    time: "الساعة",
    status: "الحالة",
    clearDemo: "مسح الحجوزات التجريبية",
    booking: "الحجز",
    schedule: "الجدول",
    specialtiesNav: "التخصصات",
    continueTime: "متابعة لاختيار الميعاد",
    back: "رجوع",
    continue: "متابعة",
    saving: "بنسجل الحجز",
    confirm: "تأكيد الحجز",
    showInSchedule: "اعرض الحجز في الجدول",
    copied: "اتنسخت",
    copyReminder: "نسخ رسالة التذكير",
    newFromPatient: "حجز جديد من نظرة المريض",
    servicesCount: (count) => `${count} خدمات`,
    minutes: (count) => `${count} دقيقة`,
    eyebrow: (label, area) => `نموذج · ${label} · ${area}`,
    reminder: ({ name, when, time, clinic, service, place }) =>
      `مرحباً ${name}، بنفكرك بميعادك يوم ${when} الساعة ${time} في ${place ? `${clinic}، ${place}` : clinic} (${service}).\nاكتب: تأكيد أو إلغاء.`,
    errors: {
      bad_date: "اختار يوم صحيح.",
      closed_day: "اليوم ده إجازة.",
      not_a_stop: "العيادة الميدانية مش نازلة في اليوم ده. اختار مكان من الجدول.",
      bad_time: "اختار ساعة من مواعيد العيادة.",
      bad_service: "اختار خدمة من التخصص.",
      bad_name: "اكتب الاسم اللي العيادة هتنادي بيه.",
      bad_phone: "اكتب موبايل مصري يبدأ بـ 010 أو 011 أو 012 أو 015، زي 011xxxxxxxx أو +201xxxxxxxx.",
      taken: "الميعاد ده اتحجز. اختار ساعة تانية.",
      missing_specialty: "التخصص مش موجود.",
      request_failed: "السيرفر رفض الطلب.",
    },
  },
  en: {
    metaTitle: "Clinic booking",
    brand: "Clinic system",
    sameSystem: "The same booking and schedule for every specialty",
    pickSpecialty: "Choose a specialty",
    clinicSchedule: "Clinic schedule",
    loading: "Loading specialties",
    offlineTitle: "Server is offline",
    offlineHint: "Start the API on port 4000, then refresh this page.",
    specialties: "Specialties",
    specialtiesHint: "Each specialty has its own services and visit length. A patient only sees their clinic.",
    fieldBadge: "Field",
    stops: "Field stop",
    stopsHint: "The field clinic sets up in a different place each day. Choose the place first.",
    fieldTimeHint: (place) => `These times are only at ${place}.`,
    service: "Service",
    priceHint: "Prices are examples. Each clinic sets its own.",
    dayAndTime: "Day and time",
    closedHint: (day) => `${day} is closed in this demo. Booked times are locked.`,
    appointments: "Times",
    taken: "Booked",
    selected: "Selected",
    free: "Open",
    off: "Closed",
    patientDetails: "Patient details",
    name: "Name",
    namePlaceholder: "e.g. Huda Ahmed",
    phone: "Mobile",
    phonePlaceholder: "01xxxxxxxxx",
    phoneHint: "Use a local number, or an international one like +20 11xxxxxxxx.",
    phoneAs: (phone) => `Saved as ${phone}`,
    booked: "Booked",
    bookedHint: "This reminder is what the doctor needs to see.",
    patient: "Patient",
    serviceLabel: "Service",
    when: "Time",
    whatsapp: "WhatsApp",
    dayCount: "Appointments on this day",
    waitingCount: "Waiting for confirmation",
    newCount: "New booking",
    time: "Time",
    status: "Status",
    clearDemo: "Clear demo bookings",
    booking: "Booking",
    schedule: "Schedule",
    specialtiesNav: "Specialties",
    continueTime: "Continue to pick a time",
    back: "Back",
    continue: "Continue",
    saving: "Saving the booking",
    confirm: "Confirm booking",
    showInSchedule: "Show it on the schedule",
    copied: "Copied",
    copyReminder: "Copy the reminder",
    newFromPatient: "New booking as a patient",
    servicesCount: (count) => `${count} services`,
    minutes: (count) => `${count} min`,
    eyebrow: (label, area) => `Demo · ${label} · ${area}`,
    reminder: ({ name, when, time, clinic, service, place }) =>
      `Hello ${name}, this is a reminder of your appointment on ${when} at ${time} at ${place ? `${clinic}, ${place}` : clinic} (${service}).\nReply: confirm or cancel.`,
    errors: {
      bad_date: "Choose a valid day.",
      closed_day: "That day is closed.",
      not_a_stop: "The field clinic is not visiting that day. Choose a stop from the list.",
      bad_time: "Choose a time from the clinic hours.",
      bad_service: "Choose a service from this specialty.",
      bad_name: "Enter the name the clinic should use.",
      bad_phone: "Use an Egyptian mobile starting with 010, 011, 012, or 015, like 011xxxxxxxx or +201xxxxxxxx.",
      taken: "That time was just booked. Choose another one.",
      missing_specialty: "That specialty does not exist.",
      request_failed: "The server rejected the request.",
    },
  },
};

export const statusLabel: Record<Locale, Record<"confirmed" | "waiting" | "new", string>> = {
  ar: { confirmed: "مؤكد", waiting: "بانتظار التأكيد", new: "جديد" },
  en: { confirmed: "Confirmed", waiting: "Waiting", new: "New" },
};
