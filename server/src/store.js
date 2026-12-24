import crypto from "crypto";
import fs from "fs";
import path from "path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "url";

const defaultDataDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "../data");
const dataDir = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : defaultDataDir;
const dbFile = process.env.DB_FILE ? path.resolve(process.env.DB_FILE) : path.join(dataDir, "clinic.sqlite");
const legacyFile = path.join(dataDir, "bookings.json");

fs.mkdirSync(path.dirname(dbFile), { recursive: true });

const db = new DatabaseSync(dbFile);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA busy_timeout = 5000;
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
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    clinic_id TEXT NOT NULL DEFAULT '',
    doctor_id TEXT NOT NULL DEFAULT '',
    password TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS clinics (
    id TEXT PRIMARY KEY,
    position INTEGER NOT NULL DEFAULT 0,
    data TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS orgs (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS invoices (
    id TEXT PRIMARY KEY,
    clinic_id TEXT NOT NULL,
    booking_id TEXT NOT NULL,
    number TEXT NOT NULL,
    data TEXT NOT NULL
  );
  CREATE UNIQUE INDEX IF NOT EXISTS idx_invoices_booking ON invoices(clinic_id, booking_id);
  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    clinic_id TEXT NOT NULL,
    booking_id TEXT NOT NULL,
    channel TEXT NOT NULL,
    kind TEXT NOT NULL,
    sent_at TEXT NOT NULL,
    data TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_messages_clinic ON messages(clinic_id, sent_at);
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_bookings_clinic_date ON bookings(clinic_id, date_key);
  CREATE UNIQUE INDEX IF NOT EXISTS idx_bookings_active_slot
    ON bookings(clinic_id, doctor_id, date_key, time)
    WHERE status != 'cancelled';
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

export function clinicDefinitions() {
  return db.prepare("SELECT data FROM clinics ORDER BY position, id").all().map((row) => parseJson(row.data, null)).filter(Boolean);
}

export function seedClinicDefinitions(list) {
  if (meta("clinics_seeded") === "1") return;
  db.exec("BEGIN");
  try {
    list.forEach((item, index) => {
      db.prepare("INSERT OR IGNORE INTO clinics (id, position, data) VALUES (?, ?, ?)").run(item.id, index, JSON.stringify(item));
    });
    setMeta("clinics_seeded", "1");
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function saveClinicDefinition(definition) {
  const position = db.prepare("SELECT position FROM clinics WHERE id = ?").get(definition.id)?.position
    ?? (db.prepare("SELECT COALESCE(MAX(position), -1) + 1 AS next FROM clinics").get().next);
  db.prepare("INSERT INTO clinics (id, position, data) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data")
    .run(definition.id, position, JSON.stringify(definition));
}

export function deleteClinicEverywhere(clinicId) {
  db.exec("BEGIN");
  try {
    for (const table of ["bookings", "blocks", "patients", "waitlist", "settings", "invoices", "messages"]) {
      db.prepare(`DELETE FROM ${table} WHERE clinic_id = ?`).run(clinicId);
    }
    db.prepare("DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE clinic_id = ?)").run(clinicId);
    db.prepare("DELETE FROM users WHERE clinic_id = ?").run(clinicId);
    db.prepare("DELETE FROM clinics WHERE id = ?").run(clinicId);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

const sessionDays = 7;

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  return `${salt}:${crypto.scryptSync(String(password), salt, 32).toString("hex")}`;
}

function passwordMatches(password, stored) {
  const [salt, hash] = String(stored || "").split(":");
  if (!salt || !hash) return false;
  const given = crypto.scryptSync(String(password), salt, 32);
  return crypto.timingSafeEqual(given, Buffer.from(hash, "hex"));
}

function mapUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    name: row.name,
    role: row.role,
    clinicId: row.clinic_id || "",
    doctorId: row.doctor_id || "",
  };
}

export function countUsers() {
  return db.prepare("SELECT COUNT(*) AS n FROM users").get().n;
}

export function userById(id) {
  return mapUser(db.prepare("SELECT * FROM users WHERE id = ?").get(id));
}

export function usersFor(clinicId) {
  return db.prepare("SELECT * FROM users WHERE clinic_id = ? ORDER BY role, username").all(clinicId).map(mapUser);
}

export function createUser({ username, name, role, clinicId = "", doctorId = "", password }) {
  const id = `user-${crypto.randomUUID()}`;
  db.prepare("INSERT INTO users (id, username, name, role, clinic_id, doctor_id, password) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(id, username, name, role, clinicId, doctorId, hashPassword(password));
  return userById(id);
}

export function usernameTaken(username) {
  return Boolean(db.prepare("SELECT 1 FROM users WHERE username = ?").get(username));
}

export function setUserPassword(id, password) {
  db.prepare("UPDATE users SET password = ? WHERE id = ?").run(hashPassword(password), id);
  db.prepare("DELETE FROM sessions WHERE user_id = ?").run(id);
}

export function deleteUser(id) {
  db.prepare("DELETE FROM sessions WHERE user_id = ?").run(id);
  db.prepare("DELETE FROM users WHERE id = ?").run(id);
}

export function login(username, password) {
  const row = db.prepare("SELECT * FROM users WHERE username = ?").get(String(username || "").trim());
  if (!row || !passwordMatches(password, row.password)) return null;
  const token = crypto.randomBytes(32).toString("hex");
  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(Date.now());
  db.prepare("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)").run(token, row.id, Date.now() + sessionDays * 86400000);
  return { token, user: mapUser(row) };
}

export function sessionUser(token) {
  if (!token) return null;
  const row = db.prepare("SELECT user_id, expires_at FROM sessions WHERE token = ?").get(token);
  if (!row || row.expires_at < Date.now()) return null;
  return userById(row.user_id);
}

export function logout(token) {
  db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

const upsertBookingStmt = db.prepare(`
  INSERT INTO bookings (id, clinic_id, date_key, time, service_id, doctor_id, name, phone, pay, status, reminders)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    date_key = excluded.date_key,
    time = excluded.time,
    service_id = excluded.service_id,
    doctor_id = excluded.doctor_id,
    name = excluded.name,
    phone = excluded.phone,
    pay = excluded.pay,
    status = excluded.status,
    reminders = excluded.reminders
`);

const upsertPatientStmt = db.prepare(`
  INSERT INTO patients (clinic_id, phone, name, note, last_visit)
  VALUES (?, ?, ?, ?, ?)
  ON CONFLICT(clinic_id, phone) DO UPDATE SET
    name = excluded.name,
    note = excluded.note,
    last_visit = excluded.last_visit
`);

export function isSlotConflict(error) {
  return Boolean(error && /UNIQUE constraint failed/i.test(String(error.message || "")));
}

export function saveBookingRow(clinicId, item) {
  upsertBookingStmt.run(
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

export function createBookingsAndPatient(clinicId, created, patient) {
  db.exec("BEGIN IMMEDIATE");
  try {
    for (const item of created) {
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
    if (patient) {
      upsertPatientStmt.run(
        clinicId,
        patient.phone,
        patient.name || "",
        patient.note || "",
        patient.lastVisit ? JSON.stringify(patient.lastVisit) : null,
      );
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function deleteNewBookingsFor(clinicId) {
  db.prepare("DELETE FROM bookings WHERE clinic_id = ? AND status = 'new'").run(clinicId);
}

export function upsertPatientRow(clinicId, patient) {
  upsertPatientStmt.run(
    clinicId,
    patient.phone,
    patient.name || "",
    patient.note || "",
    patient.lastVisit ? JSON.stringify(patient.lastVisit) : null,
  );
}

export function insertWaitlistRow(clinicId, item) {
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

export function orgRecords() {
  return db.prepare("SELECT data FROM orgs ORDER BY id").all().map((row) => parseJson(row.data, null)).filter(Boolean);
}

export function orgRecord(id) {
  const row = db.prepare("SELECT data FROM orgs WHERE id = ?").get(id);
  return parseJson(row?.data, null);
}

export function saveOrgRecord(org) {
  db.prepare("INSERT INTO orgs (id, data) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data")
    .run(org.id, JSON.stringify(org));
}

export function deleteOrgRecord(id) {
  db.prepare("DELETE FROM orgs WHERE id = ?").run(id);
}

export function invoiceForBooking(clinicId, bookingId) {
  const row = db.prepare("SELECT data FROM invoices WHERE clinic_id = ? AND booking_id = ?").get(clinicId, bookingId);
  return parseJson(row?.data, null);
}

export function invoicesFor(clinicId) {
  return db.prepare("SELECT data FROM invoices WHERE clinic_id = ? ORDER BY number DESC").all(clinicId)
    .map((row) => parseJson(row.data, null))
    .filter(Boolean);
}

export function saveInvoiceRecord(invoice) {
  db.prepare(`
    INSERT INTO invoices (id, clinic_id, booking_id, number, data) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET data = excluded.data
  `).run(invoice.id, invoice.clinicId, invoice.bookingId, invoice.number, JSON.stringify(invoice));
}

export function nextInvoiceNumber(clinicId) {
  const count = db.prepare("SELECT COUNT(*) AS n FROM invoices WHERE clinic_id = ?").get(clinicId).n;
  return `${String(clinicId).toUpperCase()}-${String(count + 1).padStart(4, "0")}`;
}

export function messagesFor(clinicId) {
  return db.prepare("SELECT data FROM messages WHERE clinic_id = ? ORDER BY sent_at DESC LIMIT 80").all(clinicId)
    .map((row) => parseJson(row.data, null))
    .filter(Boolean);
}

export function insertMessage(message) {
  db.prepare("INSERT INTO messages (id, clinic_id, booking_id, channel, kind, sent_at, data) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(message.id, message.clinicId, message.bookingId, message.channel, message.kind, message.sentAt, JSON.stringify(message));
}

export function dbPath() {
  return dbFile;
}

export function closeDb() {
  db.close();
}

