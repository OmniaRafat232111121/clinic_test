import express from "express";
import {
  bookingDoctor,
  clinicBoard,
  clinicDoctors,
  clinicForm,
  clinicBilling,
  clinicInvoices,
  clinicMessages,
  clinicStats,
  createClinic,
  listOrgs,
  setOrgPlan,
  removeClinic,
  updateClinic,
  doctorDay,
  followUpText,
  joinWaitlist,
  savePatientNote,
  saveSettings,
  saveAdmin,
  staffSeed,
  updateBooking,
  searchPatients,
  setPay,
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
import {
  closeDb,
  countUsers,
  createUser,
  deleteUser,
  login,
  logout,
  sessionUser,
  setUserPassword,
  userById,
  usernameTaken,
  usersFor,
} from "./store.js";

const app = express();
const isProd = process.env.NODE_ENV === "production";
const port = Number(process.env.PORT) || 4000;
const host = process.env.HOST || "127.0.0.1";
const STAFF = ["owner", "manager"];
const MIN_PASSWORD_LENGTH = 8;

app.disable("x-powered-by");
if (process.env.TRUST_PROXY === "1" || process.env.TRUST_PROXY === "true") {
  app.set("trust proxy", 1);
}

const defaultDevOrigins = [
  "http://localhost:4173",
  "http://127.0.0.1:4173",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
];
const allowedOrigins = new Set(
  process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(",").map((item) => item.trim()).filter(Boolean)
    : (isProd ? [] : defaultDevOrigins),
);

function seedInitialUsers() {
  if (countUsers()) return;
  const ownerPassword = process.env.SEED_OWNER_PASSWORD || (isProd ? "" : "owner1234");
  if (!ownerPassword || (isProd && ownerPassword.length < MIN_PASSWORD_LENGTH)) {
    throw new Error(`No users exist yet. Set SEED_OWNER_PASSWORD (at least ${MIN_PASSWORD_LENGTH} characters) to initialize the owner account.`);
  }
  const ownerUsername = (process.env.SEED_OWNER_USERNAME || "owner").trim();
  createUser({ username: ownerUsername, name: "Owner", role: "owner", password: ownerPassword });
  if (!process.env.SEED_OWNER_PASSWORD && !isProd) {
    console.warn("WARNING: Seeded default development owner account. Set SEED_OWNER_PASSWORD before deploying.");
  }
  const seedStaff = process.env.SEED_DEMO_STAFF === "true" || (!isProd && process.env.SEED_DEMO_STAFF !== "false");
  if (seedStaff) {
    const staffPassword = process.env.SEED_STAFF_PASSWORD || (isProd ? "" : "1234");
    if (!staffPassword || (isProd && staffPassword.length < MIN_PASSWORD_LENGTH)) {
      throw new Error(`SEED_DEMO_STAFF=true requires SEED_STAFF_PASSWORD (at least ${MIN_PASSWORD_LENGTH} characters).`);
    }
    for (const user of staffSeed()) createUser({ ...user, password: staffPassword });
  }
}

seedInitialUsers();

function createRateLimiter({ windowMs, max, keyFn }) {
  const hits = new Map();
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) {
      if (entry.resetAt <= now) hits.delete(key);
    }
  }, windowMs);
  timer.unref();
  return (req, res, next) => {
    const key = keyFn(req);
    const now = Date.now();
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    if (entry.count > max) {
      res.setHeader("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
      res.status(429).json({ code: "rate_limited" });
      return;
    }
    next();
  };
}

const apiLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 240,
  keyFn: (req) => req.ip || "unknown",
});

const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  keyFn: (req) => `${req.ip || "unknown"}:${String(req.body?.username || "").trim().toLowerCase()}`,
});

const publicWriteLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 20,
  keyFn: (req) => req.ip || "unknown",
});

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  const origin = req.headers.origin;
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,DELETE,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  }
  if (req.method === "OPTIONS") {
    res.sendStatus(origin && allowedOrigins.has(origin) ? 204 : 403);
    return;
  }
  next();
});
app.use(express.json({ limit: "256kb" }));
app.use("/api", apiLimiter);
app.use((req, _res, next) => {
  const header = String(req.headers.authorization || "");
  req.token = header.startsWith("Bearer ") ? header.slice(7) : "";
  req.user = sessionUser(req.token);
  next();
});

function specOr404(req, res) {
  const spec = findSpecialty(req.params.id);
  if (!spec) res.status(404).json({ code: "missing_specialty" });
  return spec;
}

function canReach(user, spec, roles) {
  if (!user || !roles.includes(user.role)) return false;
  return user.role === "owner" || user.clinicId === spec.id;
}

function guard(req, res, spec, roles = STAFF) {
  if (!req.user) {
    res.status(401).json({ code: "login_required" });
    return false;
  }
  if (!canReach(req.user, spec, roles)) {
    res.status(403).json({ code: "forbidden" });
    return false;
  }
  return true;
}

function staffRoute(handler, roles = STAFF) {
  return (req, res) => {
    const spec = specOr404(req, res);
    if (!spec || !guard(req, res, spec, roles)) return;
    handler(req, res, spec);
  };
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/auth/login", loginLimiter, (req, res) => {
  const session = login(req.body?.username, req.body?.password);
  if (!session) {
    res.status(401).json({ code: "bad_login" });
    return;
  }
  res.json(session);
});

app.get("/api/auth/me", (req, res) => {
  if (!req.user) {
    res.status(401).json({ code: "login_required" });
    return;
  }
  res.json({ user: req.user });
});

app.post("/api/auth/logout", (req, res) => {
  if (req.token) logout(req.token);
  res.json({ ok: true });
});

app.get("/api/me/clinics", (req, res) => {
  if (!req.user) {
    res.status(401).json({ code: "login_required" });
    return;
  }
  const all = publicList(language(req.query.lang));
  res.json(req.user.role === "owner" ? all : all.filter((item) => item.id === req.user.clinicId));
});

app.get("/api/me/day", (req, res) => {
  if (!req.user) {
    res.status(401).json({ code: "login_required" });
    return;
  }
  if (req.user.role !== "doctor") {
    res.status(403).json({ code: "forbidden" });
    return;
  }
  const spec = findSpecialty(req.user.clinicId);
  const date = String(req.query.date || "");
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    res.status(400).json({ code: "bad_date" });
    return;
  }
  const view = spec ? doctorDay(spec, req.user.doctorId, date, language(req.query.lang)) : null;
  if (!view) {
    res.status(404).json({ code: "missing_doctor" });
    return;
  }
  res.json(view);
});

app.get("/api/specialties", (req, res) => {
  res.json(publicList(language(req.query.lang)));
});

app.get("/api/specialties/:id", (req, res) => {
  const spec = specOr404(req, res);
  if (!spec) return;
  res.json(publicSpecialty(spec, language(req.query.lang)));
});

app.get("/api/specialties/:id/days/:date", (req, res) => {
  const spec = specOr404(req, res);
  if (!spec) return;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(req.params.date)) {
    res.status(400).json({ code: "bad_date" });
    return;
  }
  const lang = language(req.query.lang);
  const user = req.user;
  let doctor = String(req.query.doctor || "");
  let deskOk = canReach(user, spec, STAFF);
  if (canReach(user, spec, ["doctor"])) {
    doctor = user.doctorId;
    deskOk = true;
  }
  res.json(dayView(spec, req.params.date, lang, deskOk, doctor));
});

app.get("/api/specialties/:id/reminders", staffRoute((req, res, spec) => {
  res.json(reminderFeed(spec, language(req.query.lang)));
}));

app.post("/api/specialties/:id/bookings/:bookingId/reminder", staffRoute((req, res, spec) => {
  const result = markReminder(spec, req.params.bookingId, req.body?.kind, req.body?.channel, req.body?.text, language(req.body?.lang || req.query.lang));
  res.status(result.status).json(result.status === 200 ? { ok: true, message: result.message } : { code: result.code });
}));

app.get("/api/specialties/:id/bookings/:bookingId", (req, res) => {
  const spec = specOr404(req, res);
  if (!spec) return;
  const booking = publicBooking(spec, req.params.bookingId, language(req.query.lang));
  if (!booking) {
    res.status(404).json({ code: "missing_booking" });
    return;
  }
  res.json(booking);
});

app.post("/api/specialties/:id/bookings/:bookingId/reply", publicWriteLimiter, (req, res) => {
  const spec = specOr404(req, res);
  if (!spec) return;
  const lang = language(req.body?.lang || req.query.lang);
  const result = replyToBooking(spec, req.params.bookingId, req.body || {}, lang);
  res.status(result.status).json(result.status === 200 ? { booking: result.booking } : { code: result.code });
});

app.post("/api/specialties/:id/bookings/:bookingId/status", staffRoute((req, res, spec) => {
  const status = req.body?.status;
  if (req.user.role === "doctor") {
    if (!["arrived", "missed"].includes(status) || bookingDoctor(spec, req.params.bookingId) !== req.user.doctorId) {
      res.status(403).json({ code: "forbidden" });
      return;
    }
  }
  const result = setBookingStatus(spec, req.params.bookingId, status);
  res.status(result.status).json(result.status === 200 ? { ok: true } : { code: result.code });
}, [...STAFF, "doctor"]));

app.post("/api/specialties/:id/blocks", staffRoute((req, res, spec) => {
  const result = setBlock(spec, String(req.body?.date || ""), String(req.body?.time || ""), Boolean(req.body?.blocked), String(req.body?.doctorId || ""));
  res.status(result.status).json(result.status === 200 ? { ok: true } : { code: result.code });
}));

app.post("/api/specialties/:id/bookings", publicWriteLimiter, (req, res) => {
  const spec = specOr404(req, res);
  if (!spec) return;
  const lang = language(req.body?.lang || req.query.lang);
  const result = createBooking(spec, req.body || {}, lang);
  res.status(result.status).json(result.status === 201
    ? { booking: result.booking, count: result.count || 1, reminder: result.reminder }
    : { code: result.code });
});

app.delete("/api/specialties/:id/bookings", staffRoute((_req, res, spec) => {
  clearNewBookings(spec);
  res.json({ ok: true });
}));

app.get("/api/specialties/:id/board", staffRoute((req, res, spec) => {
  res.json(clinicBoard(spec, String(req.query.date || ""), language(req.query.lang)));
}));

app.get("/api/specialties/:id/stats", staffRoute((req, res, spec) => {
  res.json(clinicStats(spec, String(req.query.date || ""), language(req.query.lang)));
}));

app.post("/api/specialties/:id/settings", staffRoute((req, res, spec) => {
  saveSettings(spec, req.body || {});
  res.json(publicSpecialty(spec, language(req.body?.lang)));
}));

app.get("/api/specialties/:id/admin", staffRoute((req, res, spec) => {
  const dateKey = String(req.query.date || "");
  res.json({
    specialty: publicSpecialty(spec, language(req.query.lang)),
    board: clinicBoard(spec, dateKey, language(req.query.lang)),
    day: dateKey ? dayView(spec, dateKey, language(req.query.lang), true, String(req.query.doctor || "")) : null,
  });
}));

app.post("/api/specialties/:id/admin", staffRoute((req, res, spec) => {
  const result = saveAdmin(spec, req.body || {});
  res.status(result.status).json(result.status === 200 ? { doctors: result.doctors, showSeeds: result.showSeeds, specialty: publicSpecialty(spec, language(req.body?.lang)) } : { code: result.code });
}));

app.post("/api/specialties/:id/bookings/:bookingId", staffRoute((req, res, spec) => {
  const result = updateBooking(spec, req.params.bookingId, req.body || {});
  res.status(result.status).json(result.status === 200 ? { ok: true } : { code: result.code });
}));

app.post("/api/specialties/:id/waitlist", publicWriteLimiter, (req, res) => {
  const spec = specOr404(req, res);
  if (!spec) return;
  const result = joinWaitlist(spec, req.body || {});
  res.status(result.status).json(result.status === 201 ? { item: result.item } : { code: result.code });
});

app.get("/api/specialties/:id/patients/search", staffRoute((req, res, spec) => {
  res.json(searchPatients(spec, req.query.q));
}));

app.post("/api/specialties/:id/patients", staffRoute((req, res, spec) => {
  const result = savePatientNote(spec, req.body?.phone, req.body?.note);
  res.status(result.status).json(result.status === 200 ? { patient: result.patient } : { code: result.code });
}));

app.post("/api/specialties/:id/bookings/:bookingId/pay", staffRoute((req, res, spec) => {
  const result = setPay(spec, req.params.bookingId, req.body?.pay, language(req.body?.lang || req.query.lang));
  res.status(result.status).json(result.status === 200 ? { ok: true, invoice: result.invoice } : { code: result.code });
}));

app.get("/api/specialties/:id/invoices", staffRoute((_req, res, spec) => {
  res.json({ invoices: clinicInvoices(spec.id) });
}));

app.get("/api/specialties/:id/messages", staffRoute((_req, res, spec) => {
  res.json({ messages: clinicMessages(spec.id) });
}));

app.get("/api/specialties/:id/billing", staffRoute((req, res, spec) => {
  res.json(clinicBilling(spec, language(req.query.lang)));
}));

app.get("/api/orgs", (req, res) => {
  if (!req.user) {
    res.status(401).json({ code: "login_required" });
    return;
  }
  if (req.user.role !== "owner") {
    res.status(403).json({ code: "forbidden" });
    return;
  }
  res.json({ orgs: listOrgs(language(req.query.lang)) });
});

app.post("/api/orgs/:id/plan", (req, res) => {
  if (!req.user) {
    res.status(401).json({ code: "login_required" });
    return;
  }
  if (req.user.role !== "owner") {
    res.status(403).json({ code: "forbidden" });
    return;
  }
  const result = setOrgPlan(req.params.id, String(req.body?.plan || ""));
  res.status(result.status).json(result.status === 200 ? clinicBilling({ orgId: result.org.id }, language(req.body?.lang)) : { code: result.code });
});

app.post("/api/clinics", (req, res) => {
  if (!req.user) {
    res.status(401).json({ code: "login_required" });
    return;
  }
  if (req.user.role !== "owner") {
    res.status(403).json({ code: "forbidden" });
    return;
  }
  const password = String(req.body?.managerPassword || "");
  if (password.length < MIN_PASSWORD_LENGTH) {
    res.status(400).json({ code: "weak_password" });
    return;
  }
  const username = `${String(req.body?.id || "").trim().toLowerCase()}-manager`;
  if (usernameTaken(username)) {
    res.status(409).json({ code: "username_taken" });
    return;
  }
  const result = createClinic(req.body || {});
  if (result.status !== 200) {
    res.status(result.status).json({ code: result.code });
    return;
  }
  const manager = createUser({ username, name: result.spec.clinic.name.ar, role: "manager", clinicId: result.spec.id, password });
  res.status(201).json({ clinic: publicSpecialty(result.spec, language(req.body?.lang)), manager });
});

app.get("/api/clinics/:id", staffRoute((_req, res, spec) => {
  res.json(clinicForm(spec));
}));

app.post("/api/clinics/:id", staffRoute((req, res, spec) => {
  const result = updateClinic(spec, req.body || {});
  res.status(result.status).json(result.status === 200 ? clinicForm(result.spec) : { code: result.code });
}));

app.delete("/api/clinics/:id", staffRoute((_req, res, spec) => {
  removeClinic(spec);
  res.json({ ok: true });
}, ["owner"]));

app.get("/api/specialties/:id/users", staffRoute((_req, res, spec) => {
  res.json({ users: usersFor(spec.id), doctors: clinicDoctors(spec) });
}));

function canManage(actor, target) {
  if (actor.role === "owner") return target.role !== "owner";
  return actor.role === "manager" && target.role === "doctor" && target.clinicId === actor.clinicId;
}

app.post("/api/specialties/:id/users", staffRoute((req, res, spec) => {
  const username = String(req.body?.username || "").trim();
  const name = String(req.body?.name || "").trim();
  const password = String(req.body?.password || "");
  const role = String(req.body?.role || "doctor");
  const doctorId = role === "doctor" ? String(req.body?.doctorId || "") : "";
  if (!/^[a-zA-Z0-9._-]{3,32}$/.test(username) || name.length < 2) {
    res.status(400).json({ code: "bad_user" });
    return;
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    res.status(400).json({ code: "weak_password" });
    return;
  }
  if (!["manager", "doctor"].includes(role) || !canManage(req.user, { role, clinicId: spec.id })) {
    res.status(403).json({ code: "forbidden" });
    return;
  }
  if (role === "doctor" && !clinicDoctors(spec).some((doctor) => doctor.id === doctorId)) {
    res.status(400).json({ code: "bad_doctor" });
    return;
  }
  if (usernameTaken(username)) {
    res.status(409).json({ code: "username_taken" });
    return;
  }
  res.status(201).json({ user: createUser({ username, name, role, clinicId: spec.id, doctorId, password }) });
}));

function userRoute(handler) {
  return (req, res) => {
    if (!req.user) {
      res.status(401).json({ code: "login_required" });
      return;
    }
    const target = userById(req.params.userId);
    if (!target) {
      res.status(404).json({ code: "missing_user" });
      return;
    }
    if (target.id !== req.user.id && !canManage(req.user, target)) {
      res.status(403).json({ code: "forbidden" });
      return;
    }
    handler(req, res, target);
  };
}

app.post("/api/users/:userId/password", userRoute((req, res, target) => {
  const password = String(req.body?.password || "");
  if (password.length < MIN_PASSWORD_LENGTH) {
    res.status(400).json({ code: "weak_password" });
    return;
  }
  setUserPassword(target.id, password);
  res.json({ ok: true });
}));

app.delete("/api/users/:userId", userRoute((req, res, target) => {
  if (target.id === req.user.id) {
    res.status(400).json({ code: "forbidden" });
    return;
  }
  deleteUser(target.id);
  res.json({ ok: true });
}));

app.use((err, _req, res, _next) => {
  if (err?.type === "entity.parse.failed") {
    res.status(400).json({ code: "bad_json" });
    return;
  }
  console.error(err);
  res.status(500).json({ code: "server_error" });
});

const server = app.listen(port, host, () => {
  console.log(`clinic api http://${host}:${port} (${isProd ? "production" : "development"})`);
});

function shutdown(signal) {
  console.log(`Received ${signal}, shutting down gracefully...`);
  server.close(() => {
    try {
      closeDb();
    } catch (error) {
      console.error("Failed to close DB:", error);
    }
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 5000).unref();
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
