import express from "express";
import {
  clinicBoard,
  followUpText,
  joinWaitlist,
  savePatientNote,
  saveSettings,
  saveAdmin,
  updateBooking,
  searchPatients,
  setPay,
  checkDesk,
  clearNewBookings,
  createBooking,
  dayView,
  findSpecialty,
  language,
  markReminder,
  publicBooking,
  publicList,
  publicSpecialty,
  reminderFeed,
  replyToBooking,
  setBlock,
  setBookingStatus,
} from "./catalog.js";

const app = express();
const port = 4000;

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }
  next();
});
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/specialties", (req, res) => {
  res.json(publicList(language(req.query.lang)));
});

app.get("/api/specialties/:id", (req, res) => {
  const spec = findSpecialty(req.params.id);
  if (!spec) {
    res.status(404).json({ code: "missing_specialty" });
    return;
  }
  res.json(publicSpecialty(spec, language(req.query.lang)));
});

app.get("/api/specialties/:id/days/:date", (req, res) => {
  const spec = findSpecialty(req.params.id);
  if (!spec) {
    res.status(404).json({ code: "missing_specialty" });
    return;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(req.params.date)) {
    res.status(400).json({ code: "bad_date" });
    return;
  }
  const lang = language(req.query.lang);
  res.json(dayView(spec, req.params.date, lang, checkDesk(spec, req.query.code), String(req.query.doctor || "")));
});

app.post("/api/specialties/:id/desk", (req, res) => {
  const spec = findSpecialty(req.params.id);
  if (!spec) {
    res.status(404).json({ code: "missing_specialty" });
    return;
  }
  if (!checkDesk(spec, req.body?.code)) {
    res.status(401).json({ code: "bad_code" });
    return;
  }
  res.json({ ok: true });
});

app.get("/api/specialties/:id/reminders", (req, res) => {
  const spec = findSpecialty(req.params.id);
  if (!spec) {
    res.status(404).json({ code: "missing_specialty" });
    return;
  }
  if (!checkDesk(spec, req.query.code)) {
    res.status(401).json({ code: "bad_code" });
    return;
  }
  res.json(reminderFeed(spec, language(req.query.lang)));
});

app.post("/api/specialties/:id/bookings/:bookingId/reminder", (req, res) => {
  const spec = findSpecialty(req.params.id);
  if (!spec) {
    res.status(404).json({ code: "missing_specialty" });
    return;
  }
  if (!checkDesk(spec, req.body?.code)) {
    res.status(401).json({ code: "bad_code" });
    return;
  }
  const result = markReminder(spec, req.params.bookingId, req.body?.kind);
  res.status(result.status).json(result.status === 200 ? { ok: true } : { code: result.code });
});

app.get("/api/specialties/:id/bookings/:bookingId", (req, res) => {
  const spec = findSpecialty(req.params.id);
  if (!spec) {
    res.status(404).json({ code: "missing_specialty" });
    return;
  }
  const booking = publicBooking(spec, req.params.bookingId, language(req.query.lang));
  if (!booking) {
    res.status(404).json({ code: "missing_booking" });
    return;
  }
  res.json(booking);
});

app.post("/api/specialties/:id/bookings/:bookingId/reply", (req, res) => {
  const spec = findSpecialty(req.params.id);
  if (!spec) {
    res.status(404).json({ code: "missing_specialty" });
    return;
  }
  const lang = language(req.body?.lang || req.query.lang);
  const result = replyToBooking(spec, req.params.bookingId, req.body || {}, lang);
  res.status(result.status).json(result.status === 200 ? { booking: result.booking } : { code: result.code });
});

app.post("/api/specialties/:id/bookings/:bookingId/status", (req, res) => {
  const spec = findSpecialty(req.params.id);
  if (!spec) {
    res.status(404).json({ code: "missing_specialty" });
    return;
  }
  if (!checkDesk(spec, req.body?.code)) {
    res.status(401).json({ code: "bad_code" });
    return;
  }
  const result = setBookingStatus(spec, req.params.bookingId, req.body?.status);
  res.status(result.status).json(result.status === 200 ? { ok: true } : { code: result.code });
});

app.post("/api/specialties/:id/blocks", (req, res) => {
  const spec = findSpecialty(req.params.id);
  if (!spec) {
    res.status(404).json({ code: "missing_specialty" });
    return;
  }
  if (!checkDesk(spec, req.body?.code)) {
    res.status(401).json({ code: "bad_code" });
    return;
  }
  const result = setBlock(spec, String(req.body?.date || ""), String(req.body?.time || ""), Boolean(req.body?.blocked), String(req.body?.doctorId || ""));
  res.status(result.status).json(result.status === 200 ? { ok: true } : { code: result.code });
});

app.post("/api/specialties/:id/bookings", (req, res) => {
  const spec = findSpecialty(req.params.id);
  if (!spec) {
    res.status(404).json({ code: "missing_specialty" });
    return;
  }
  const lang = language(req.body?.lang || req.query.lang);
  const result = createBooking(spec, req.body || {}, lang);
  res.status(result.status).json(result.status === 201
    ? { booking: result.booking, count: result.count || 1, reminder: result.reminder }
    : { code: result.code });
});

app.delete("/api/specialties/:id/bookings", (req, res) => {
  const spec = findSpecialty(req.params.id);
  if (!spec) {
    res.status(404).json({ code: "missing_specialty" });
    return;
  }
  clearNewBookings(spec);
  res.json({ ok: true });
});

app.get("/api/specialties/:id/board", (req, res) => {
  const spec = findSpecialty(req.params.id);
  if (!spec) {
    res.status(404).json({ code: "missing_specialty" });
    return;
  }
  if (!checkDesk(spec, req.query.code)) {
    res.status(401).json({ code: "bad_code" });
    return;
  }
  res.json(clinicBoard(spec, String(req.query.date || ""), language(req.query.lang)));
});

app.post("/api/specialties/:id/settings", (req, res) => {
  const spec = findSpecialty(req.params.id);
  if (!spec) {
    res.status(404).json({ code: "missing_specialty" });
    return;
  }
  if (!checkDesk(spec, req.body?.code)) {
    res.status(401).json({ code: "bad_code" });
    return;
  }
  saveSettings(spec, req.body || {});
  res.json(publicSpecialty(spec, language(req.body?.lang)));
});

app.get("/api/specialties/:id/admin", (req, res) => {
  const spec = findSpecialty(req.params.id);
  if (!spec) {
    res.status(404).json({ code: "missing_specialty" });
    return;
  }
  if (!checkDesk(spec, req.query.code)) {
    res.status(401).json({ code: "bad_code" });
    return;
  }
  const dateKey = String(req.query.date || "");
  res.json({
    specialty: publicSpecialty(spec, language(req.query.lang)),
    board: clinicBoard(spec, dateKey, language(req.query.lang)),
    day: dateKey ? dayView(spec, dateKey, language(req.query.lang), true, String(req.query.doctor || "")) : null,
  });
});

app.post("/api/specialties/:id/admin", (req, res) => {
  const spec = findSpecialty(req.params.id);
  if (!spec) {
    res.status(404).json({ code: "missing_specialty" });
    return;
  }
  if (!checkDesk(spec, req.body?.code)) {
    res.status(401).json({ code: "bad_code" });
    return;
  }
  const result = saveAdmin(spec, req.body || {});
  res.status(result.status).json(result.status === 200 ? { doctors: result.doctors, showSeeds: result.showSeeds, specialty: publicSpecialty(spec, language(req.body?.lang)) } : { code: result.code });
});

app.post("/api/specialties/:id/bookings/:bookingId", (req, res) => {
  const spec = findSpecialty(req.params.id);
  if (!spec) {
    res.status(404).json({ code: "missing_specialty" });
    return;
  }
  if (!checkDesk(spec, req.body?.code)) {
    res.status(401).json({ code: "bad_code" });
    return;
  }
  const result = updateBooking(spec, req.params.bookingId, req.body || {});
  res.status(result.status).json(result.status === 200 ? { ok: true } : { code: result.code });
});

app.post("/api/specialties/:id/waitlist", (req, res) => {
  const spec = findSpecialty(req.params.id);
  if (!spec) {
    res.status(404).json({ code: "missing_specialty" });
    return;
  }
  const result = joinWaitlist(spec, req.body || {});
  res.status(result.status).json(result.status === 201 ? { item: result.item } : { code: result.code });
});

app.get("/api/specialties/:id/patients/search", (req, res) => {
  const spec = findSpecialty(req.params.id);
  if (!spec) {
    res.status(404).json({ code: "missing_specialty" });
    return;
  }
  if (!checkDesk(spec, req.query.code)) {
    res.status(401).json({ code: "bad_code" });
    return;
  }
  res.json(searchPatients(spec, req.query.q));
});

app.post("/api/specialties/:id/patients", (req, res) => {
  const spec = findSpecialty(req.params.id);
  if (!spec) {
    res.status(404).json({ code: "missing_specialty" });
    return;
  }
  if (!checkDesk(spec, req.body?.code)) {
    res.status(401).json({ code: "bad_code" });
    return;
  }
  const result = savePatientNote(spec, req.body?.phone, req.body?.note);
  res.status(result.status).json(result.status === 200 ? { patient: result.patient } : { code: result.code });
});

app.post("/api/specialties/:id/bookings/:bookingId/pay", (req, res) => {
  const spec = findSpecialty(req.params.id);
  if (!spec) {
    res.status(404).json({ code: "missing_specialty" });
    return;
  }
  if (!checkDesk(spec, req.body?.code)) {
    res.status(401).json({ code: "bad_code" });
    return;
  }
  const result = setPay(spec, req.params.bookingId, req.body?.pay);
  res.status(result.status).json(result.status === 200 ? { ok: true } : { code: result.code });
});

app.listen(port, () => {
  console.log(`clinic api http://127.0.0.1:${port}`);
});
