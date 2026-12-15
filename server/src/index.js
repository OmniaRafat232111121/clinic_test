import express from "express";
import { clearNewBookings, createBooking, dayView, findSpecialty, language, publicList, publicSpecialty } from "./catalog.js";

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
  res.json(dayView(spec, req.params.date, language(req.query.lang)));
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
    ? { booking: result.booking, reminder: result.reminder }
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

app.listen(port, () => {
  console.log(`clinic api http://127.0.0.1:${port}`);
});
