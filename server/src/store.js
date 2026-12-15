import fs from "fs";
import path from "path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "url";

const dataDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "../data");
const dbFile = path.join(dataDir, "clinic.sqlite");
const legacyFile = path.join(dataDir, "bookings.json");

fs.mkdirSync(dataDir, { recursive: true });

const db = new DatabaseSync(dbFile);
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    clinic_id TEXT NOT NULL,
    date_key TEXT NOT NULL,
    time TEXT NOT NULL,
    service_id TEXT NOT NULL,
    doctor_id TEXT NOT NULL DEFAULT '',
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    pay TEXT NOT NULL DEFAULT 'due',
    status TEXT NOT NULL,
    reminders TEXT NOT NULL DEFAULT '{}'
  );
  CREATE TABLE IF NOT EXISTS blocks (
    clinic_id TEXT NOT NULL,
    date_key TEXT NOT NULL,
    time TEXT NOT NULL,
    doctor_id TEXT NOT NULL DEFAULT '',
    PRIMARY KEY (clinic_id, date_key, time, doctor_id)
  );
  CREATE TABLE IF NOT EXISTS patients (
    clinic_id TEXT NOT NULL,
    phone TEXT NOT NULL,
    name TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    last_visit TEXT,
    PRIMARY KEY (clinic_id, phone)
  );
  CREATE TABLE IF NOT EXISTS waitlist (
    id TEXT PRIMARY KEY,
    clinic_id TEXT NOT NULL,
    date_key TEXT NOT NULL,
    time TEXT NOT NULL,
    doctor_id TEXT NOT NULL DEFAULT '',
    service_id TEXT NOT NULL,
    name TEXT NOT NULL,
    phone TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS settings (
    clinic_id TEXT PRIMARY KEY,
    data TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_bookings_clinic_date ON bookings(clinic_id, date_key);
  CREATE INDEX IF NOT EXISTS idx_blocks_clinic_date ON blocks(clinic_id, date_key);
  CREATE INDEX IF NOT EXISTS idx_waitlist_clinic_date ON waitlist(clinic_id, date_key);
`);

function meta(key) {
  return db.prepare("SELECT value FROM meta WHERE key = ?").get(key)?.value;
}

function setMeta(key, value) {
  db.prepare("INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(key, value);
}

function emptyClinic() {
  return { bookings: [], blocks: [], patients: [], waitlist: [], settings: {} };
}

function parseJson(value, fallback) {
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function legacyData() {
  try {
    const parsed = JSON.parse(fs.readFileSync(legacyFile, "utf8"));
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function entry(raw) {
  if (Array.isArray(raw)) return { ...emptyClinic(), bookings: raw };
  if (raw && typeof raw === "object") {
    return {
      ...emptyClinic(),
      ...raw,
      bookings: raw.bookings || [],
      blocks: raw.blocks || [],
      patients: raw.patients || [],
      waitlist: raw.waitlist || [],
      settings: raw.settings || {},
    };
  }
  return emptyClinic();
}

const insertBooking = db.prepare(`
  INSERT INTO bookings (id, clinic_id, date_key, time, service_id, doctor_id, name, phone, pay, status, reminders)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
const insertBlock = db.prepare(`
  INSERT INTO blocks (clinic_id, date_key, time, doctor_id) VALUES (?, ?, ?, ?)
`);
const insertPatient = db.prepare(`
  INSERT INTO patients (clinic_id, phone, name, note, last_visit) VALUES (?, ?, ?, ?, ?)
`);
const insertWait = db.prepare(`
  INSERT INTO waitlist (id, clinic_id, date_key, time, doctor_id, service_id, name, phone) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);
const upsertSettings = db.prepare(`
  INSERT INTO settings (clinic_id, data) VALUES (?, ?)
  ON CONFLICT(clinic_id) DO UPDATE SET data = excluded.data
`);

function replaceBookings(clinicId, items) {
  db.prepare("DELETE FROM bookings WHERE clinic_id = ?").run(clinicId);
  for (const item of items) {
    insertBooking.run(
      String(item.id),
      clinicId,
      item.dateKey,
      item.time,
      item.serviceId || "",
      item.doctorId || "",
      item.name || "",
      item.phone || "",
      item.pay || "due",
      item.status || "new",
      JSON.stringify(item.reminders || {}),
    );
  }
}

function replaceBlocks(clinicId, items) {
  db.prepare("DELETE FROM blocks WHERE clinic_id = ?").run(clinicId);
  for (const item of items) {
    insertBlock.run(clinicId, item.dateKey, item.time, item.doctorId || "");
  }
}

function replacePatients(clinicId, items) {
  db.prepare("DELETE FROM patients WHERE clinic_id = ?").run(clinicId);
  for (const item of items) {
    insertPatient.run(
      clinicId,
      item.phone,
      item.name || "",
      item.note || "",
      item.lastVisit ? JSON.stringify(item.lastVisit) : null,
    );
  }
}

function replaceWaitlist(clinicId, items) {
  db.prepare("DELETE FROM waitlist WHERE clinic_id = ?").run(clinicId);
  for (const item of items) {
    insertWait.run(
      String(item.id),
      clinicId,
      item.dateKey,
      item.time,
      item.doctorId || "",
      item.serviceId || "",
      item.name || "",
      item.phone || "",
    );
  }
}

function replaceSettings(clinicId, settings) {
  upsertSettings.run(clinicId, JSON.stringify(settings || {}));
}

function writeClinic(clinicId, record) {
  replaceBookings(clinicId, record.bookings);
  replaceBlocks(clinicId, record.blocks);
  replacePatients(clinicId, record.patients);
  replaceWaitlist(clinicId, record.waitlist);
  replaceSettings(clinicId, record.settings);
}

function importLegacy() {
  if (meta("imported") === "1") return;
  const all = legacyData();
  db.exec("BEGIN");
  try {
    for (const [clinicId, raw] of Object.entries(all)) {
      writeClinic(clinicId, entry(raw));
    }
    setMeta("imported", "1");
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

importLegacy();

function mapBooking(row) {
  return {
    id: row.id,
    dateKey: row.date_key,
    time: row.time,
    serviceId: row.service_id,
    doctorId: row.doctor_id || undefined,
    name: row.name,
    phone: row.phone,
    pay: row.pay,
    status: row.status,
    reminders: parseJson(row.reminders, {}),
  };
}

export function bookingsFor(specialtyId) {
  return db.prepare("SELECT * FROM bookings WHERE clinic_id = ? ORDER BY date_key, time").all(specialtyId).map(mapBooking);
}

export function blocksFor(specialtyId) {
  return db.prepare("SELECT * FROM blocks WHERE clinic_id = ?").all(specialtyId).map((row) => ({
    dateKey: row.date_key,
    time: row.time,
    doctorId: row.doctor_id || undefined,
  }));
}

export function patientsFor(specialtyId) {
  return db.prepare("SELECT * FROM patients WHERE clinic_id = ?").all(specialtyId).map((row) => ({
    phone: row.phone,
    name: row.name,
    note: row.note,
    lastVisit: parseJson(row.last_visit, null),
  }));
}

export function waitlistFor(specialtyId) {
  return db.prepare("SELECT * FROM waitlist WHERE clinic_id = ? ORDER BY date_key, time").all(specialtyId).map((row) => ({
    id: row.id,
    dateKey: row.date_key,
    time: row.time,
    doctorId: row.doctor_id || undefined,
    serviceId: row.service_id,
    name: row.name,
    phone: row.phone,
  }));
}

export function settingsFor(specialtyId) {
  const row = db.prepare("SELECT data FROM settings WHERE clinic_id = ?").get(specialtyId);
  return parseJson(row?.data, {});
}

export function clinicRecord(specialtyId) {
  return {
    bookings: bookingsFor(specialtyId),
    blocks: blocksFor(specialtyId),
    patients: patientsFor(specialtyId),
    waitlist: waitlistFor(specialtyId),
    settings: settingsFor(specialtyId),
  };
}

export function readBookings() {
  const ids = db.prepare(`
    SELECT clinic_id FROM bookings
    UNION SELECT clinic_id FROM blocks
    UNION SELECT clinic_id FROM patients
    UNION SELECT clinic_id FROM waitlist
    UNION SELECT clinic_id FROM settings
  `).all();
  return Object.fromEntries(ids.map((row) => [row.clinic_id, clinicRecord(row.clinic_id)]));
}

export function writeBookings(data) {
  db.exec("BEGIN");
  try {
    for (const table of ["bookings", "blocks", "patients", "waitlist", "settings"]) {
      db.exec(`DELETE FROM ${table}`);
    }
    for (const [clinicId, raw] of Object.entries(data || {})) {
      writeClinic(clinicId, entry(raw));
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function savePart(specialtyId, patch) {
  db.exec("BEGIN");
  try {
    if (patch.bookings) replaceBookings(specialtyId, patch.bookings);
    if (patch.blocks) replaceBlocks(specialtyId, patch.blocks);
    if (patch.patients) replacePatients(specialtyId, patch.patients);
    if (patch.waitlist) replaceWaitlist(specialtyId, patch.waitlist);
    if (patch.settings) replaceSettings(specialtyId, patch.settings);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function saveClinic(specialtyId, bookings, blocks) {
  savePart(specialtyId, {
    ...(bookings ? { bookings } : {}),
    ...(blocks ? { blocks } : {}),
  });
}

export function saveSpecialtyBookings(specialtyId, bookings) {
  savePart(specialtyId, { bookings });
}
