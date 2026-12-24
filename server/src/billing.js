import crypto from "crypto";
import {
  clinicDefinitions,
  bookingsFor,
  insertMessage,
  invoiceForBooking,
  invoicesFor,
  messagesFor,
  nextInvoiceNumber,
  deleteOrgRecord,
  orgRecord,
  orgRecords,
  saveInvoiceRecord,
  saveOrgRecord,
} from "./store.js";

const L = (ar, en) => ({ ar, en });

function text(value, lang) {
  if (value && typeof value === "object") return value[lang] || value.ar;
  return value;
}

export const PLANS = {
  trial: { id: "trial", name: L("تجريبي", "Trial"), clinics: 1, doctors: 3, bookings: 80, sms: false },
  basic: { id: "basic", name: L("أساسي", "Basic"), clinics: 3, doctors: 6, bookings: 400, sms: true },
  pro: { id: "pro", name: L("برو", "Pro"), clinics: 0, doctors: 0, bookings: 0, sms: true },
};

const DEFAULT_ORG = {
  id: "clinova",
  name: L("مجموعة كلينوفا", "Clinova group"),
  plan: "pro",
  planSince: "",
};

export function ensureDefaultOrg() {
  if (!orgRecord(DEFAULT_ORG.id)) {
    saveOrgRecord({ ...DEFAULT_ORG, planSince: new Date().toISOString().slice(0, 10) });
  }
}

export function orgIdOf(spec) {
  return spec?.orgId || DEFAULT_ORG.id;
}

export function orgOf(spec) {
  ensureDefaultOrg();
  return orgRecord(orgIdOf(spec)) || DEFAULT_ORG;
}

export function planOf(org) {
  return PLANS[org?.plan] || PLANS.trial;
}

function monthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function clinicsInOrg(orgId) {
  return clinicDefinitions().filter((item) => orgIdOf(item) === orgId);
}

export function orgUsage(orgId, date = new Date()) {
  const clinics = clinicsInOrg(orgId);
  const month = monthKey(date);
  const bookings = clinics.reduce(
    (sum, clinic) => sum + bookingsFor(clinic.id).filter((item) => item.status !== "cancelled" && String(item.dateKey).startsWith(month)).length,
    0,
  );
  return { clinics: clinics.length, bookings };
}

export function publicPlan(org, lang = "ar") {
  const plan = planOf(org);
  const usage = orgUsage(org.id);
  return {
    orgId: org.id,
    orgName: text(org.name, lang),
    plan: plan.id,
    planName: text(plan.name, lang),
    planSince: org.planSince || "",
    sms: plan.sms,
    limits: { clinics: plan.clinics, doctors: plan.doctors, bookings: plan.bookings },
    usage,
    plans: Object.values(PLANS).map((item) => ({
      id: item.id,
      name: text(item.name, lang),
      clinics: item.clinics,
      doctors: item.doctors,
      bookings: item.bookings,
      sms: item.sms,
    })),
  };
}

export function listOrgs(lang = "ar") {
  ensureDefaultOrg();
  return orgRecords().map((org) => publicPlan(org, lang));
}

export function setOrgPlan(orgId, planId) {
  if (!PLANS[planId]) return { status: 400, code: "bad_plan" };
  ensureDefaultOrg();
  const org = orgRecord(orgId);
  if (!org) return { status: 404, code: "missing_org" };
  const next = { ...org, plan: planId, planSince: new Date().toISOString().slice(0, 10) };
  saveOrgRecord(next);
  return { status: 200, org: next };
}

export function createOrg(input) {
  const ar = String(input?.nameAr || "").trim().slice(0, 80);
  const fromName = String(input?.id || input?.nameEn || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 30);
  const id = /^[a-z][a-z0-9-]{1,29}$/.test(fromName) ? fromName : `org-${Date.now().toString(36)}`;
  if (!ar) return { status: 400, code: "bad_org" };
  if (orgRecord(id)) return { status: 409, code: "org_exists" };
  const org = {
    id,
    name: L(ar, String(input?.nameEn || "").trim().slice(0, 80) || ar),
    plan: "trial",
    planSince: new Date().toISOString().slice(0, 10),
  };
  saveOrgRecord(org);
  return { status: 200, org };
}

function over(limit, used) {
  return limit > 0 && used >= limit;
}

export function assertCanCreateClinic(orgId) {
  ensureDefaultOrg();
  const org = orgRecord(orgId);
  if (!org) return { status: 404, code: "missing_org" };
  const plan = planOf(org);
  if (over(plan.clinics, clinicsInOrg(orgId).length)) return { status: 409, code: "plan_clinics" };
  return null;
}

export function assertCanSaveDoctors(spec, count) {
  const plan = planOf(orgOf(spec));
  if (plan.doctors > 0 && count > plan.doctors) return { status: 409, code: "plan_doctors" };
  return null;
}

export function assertCanBook(spec, extra = 1) {
  const org = orgOf(spec);
  const plan = planOf(org);
  if (plan.bookings > 0 && orgUsage(org.id).bookings + extra > plan.bookings) {
    return { status: 409, code: "plan_bookings" };
  }
  return null;
}

export function assertSms(spec) {
  if (!planOf(orgOf(spec)).sms) return { status: 409, code: "plan_sms" };
  return null;
}

export function issueInvoice(spec, booking, lang, price, serviceName) {
  const existing = invoiceForBooking(spec.id, booking.id);
  const pay = booking.pay || "due";
  const invoice = {
    id: existing?.id || `inv-${booking.id}`,
    clinicId: spec.id,
    bookingId: booking.id,
    number: existing?.number || nextInvoiceNumber(spec.id),
    name: booking.name,
    phone: booking.phone || "",
    serviceId: booking.serviceId,
    serviceName,
    amount: price,
    pay,
    dateKey: booking.dateKey,
    time: booking.time,
    createdAt: existing?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  saveInvoiceRecord(invoice);
  return invoice;
}

export function clinicInvoices(clinicId) {
  return invoicesFor(clinicId);
}

export function logMessage(spec, booking, channel, kind, body) {
  const message = {
    id: `msg-${crypto.randomUUID()}`,
    clinicId: spec.id,
    bookingId: booking.id,
    phone: booking.phone || "",
    name: booking.name,
    channel,
    kind,
    text: body,
    sentAt: new Date().toISOString(),
  };
  insertMessage(message);
  return message;
}

export function clinicMessages(clinicId) {
  return messagesFor(clinicId);
}

export function dropEmptyOrg(orgId) {
  if (!orgId || orgId === "clinova") return;
  if (!clinicsInOrg(orgId).length) deleteOrgRecord(orgId);
}

export function orgPublic(spec, lang = "ar") {
  const org = orgOf(spec);
  return { orgId: org.id, orgName: text(org.name, lang), plan: planOf(org).id, sms: planOf(org).sms };
}
