export type ClinicKind = "fixed" | "field";

export type FieldStop = {
  id: string;
  date: string;
  area: string;
  place: string;
};

export type SpecialtyListItem = {
  id: string;
  kind: ClinicKind;
  label: string;
  blurb: string;
  area: string;
  serviceCount: number;
  photo?: string;
  orgId?: string;
  orgName?: string;
  plan?: string;
  sms?: boolean;
};

export type ClinicServiceForm = {
  id?: string;
  nameAr: string;
  nameEn: string;
  detailAr: string;
  detailEn: string;
  minutes: number | string;
  sessions: number | string;
  priceAr: string;
  priceEn: string;
};

export type ClinicForm = {
  id: string;
  labelAr: string;
  labelEn: string;
  nameAr: string;
  nameEn: string;
  areaAr: string;
  areaEn: string;
  blurbAr: string;
  blurbEn: string;
  services: ClinicServiceForm[];
};

export type Service = {
  id: string;
  name: string;
  detail: string;
  minutes: number;
  sessions?: number;
  price: string;
};

export type Doctor = { id: string; name: string; visible?: boolean; offWeekdays?: number[] };

export type Specialty = {
  id: string;
  kind: ClinicKind;
  label: string;
  blurb: string;
  clinic: { name: string; doctor: string; area: string };
  closedWeekday: number;
  slots: string[];
  photo?: string;
  orgId?: string;
  orgName?: string;
  plan?: string;
  sms?: boolean;
  doctors: Doctor[];
  stops: FieldStop[];
  services: Service[];
};

export type VisitStatus = "new" | "confirmed" | "waiting" | "arrived" | "missed" | "cancelled";

export type Appointment = {
  id: string;
  time: string;
  name: string;
  phone: string;
  serviceId: string;
  serviceName: string;
  status: VisitStatus;
  doctorId: string;
  pay: "due" | "deposit" | "paid";
  price?: string;
  sessions: number;
  sessionsTotal: number;
};

export type DayView = {
  date: string;
  closed: boolean;
  slots: { time: string; taken: boolean; blocked?: boolean }[];
  appointments: Appointment[];
  place?: string;
};

export type ReminderItem = {
  id: string;
  name: string;
  phone: string;
  dateKey: string;
  time: string;
  kind: "day_before" | "two_hours";
  due: boolean;
  text: string;
};

export type AdminStop = { id: string; date: string; placeAr: string; placeEn: string; areaAr: string; areaEn: string };

export type ClinicBoard = {
  report: { booked: number; arrived: number; missed: number; due: number };
  week?: { from: string; to: string; booked: number; arrived: number; missed: number; due: number };
  waitlist: { id: string; name: string; phone: string; time: string; serviceName: string }[];
  patients: { phone: string; name: string; note: string; sessions: number; sessionsTotal: number }[];
  settings: {
    open: string;
    close: string;
    step: number;
    closedWeekday: number;
    prices: Record<string, string>;
    photo: string;
    stops?: { id: string; date: string; place: string; area: string }[];
    doctorShifts?: Record<string, { open: string; close: string; offWeekdays: number[] }>;
    doctors?: { id: string; nameAr: string; nameEn: string; visible?: boolean }[];
    adminStops?: AdminStop[];
    services?: { id: string; name: string; minutes: number; defaultPrice: string; price: string }[];
    showSeeds?: boolean;
    slots?: string[];
    hiddenSlots?: string[];
  };
};

export type ClinicStats = {
  date: string;
  today: { booked: number; arrived: number; missed: number; pending: number };
  week: { from: string; to: string; booked: number; previous: number; arrived: number; missed: number; cancelled: number; attendance: number | null };
  days: { date: string; booked: number; arrived: number }[];
  services: { id: string; name: string; count: number }[];
  doctors: { id: string; name: string; count: number }[];
  bookings: (Appointment & { date: string; doctorName: string })[];
};

export type Invoice = {
  id: string;
  number: string;
  name: string;
  phone: string;
  serviceName: string;
  amount: string;
  pay: "due" | "deposit" | "paid";
  dateKey: string;
  time: string;
  createdAt: string;
};

export type MessageLog = {
  id: string;
  name: string;
  phone: string;
  channel: "whatsapp" | "sms";
  kind: string;
  text: string;
  sentAt: string;
};

export type BillingPlan = {
  orgId: string;
  orgName: string;
  plan: string;
  planName: string;
  planSince: string;
  sms: boolean;
  limits: { clinics: number; doctors: number; bookings: number };
  usage: { clinics: number; bookings: number };
  plans: { id: string; name: string; clinics: number; doctors: number; bookings: number; sms: boolean }[];
};

export type ReplyBooking = {
  id: string;
  name: string;
  date: string;
  time: string;
  serviceName: string;
  status: VisitStatus;
  clinic: string;
  place: string;
};

export type BookingResult = {
  booking: {
    id: string;
    dateKey: string;
    time: string;
    serviceId: string;
    name: string;
    phone: string;
    status: "new";
  };
  reminder: string;
  count?: number;
};

export type Screen =
  | "loading"
  | "offline"
  | "specialties"
  | "stops"
  | "services"
  | "time"
  | "details"
  | "done"
  | "desk"
  | "staff";
