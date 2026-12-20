import express from "express";
import {
  bookingDoctor,
  clinicBoard,
  clinicDoctors,
  clinicForm,
  clinicStats,
  createClinic,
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
const port = 4000;
const STAFF = ["owner", "manager"];

if (!countUsers()) {
  createUser({ username: "owner", name: "Owner", role: "owner", password: "owner1234" });
  for (const user of staffSeed()) createUser({ ...user, password: "1234" });
}

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }
  next();
});
app.use(express.json());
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

app.post("/api/auth/login", (req, res) => {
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
  const result = markReminder(spec, req.params.bookingId, req.body?.kind);
  res.status(result.status).json(result.status === 200 ? { ok: true } : { code: result.code });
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

app.post("/api/specialties/:id/bookings/:bookingId/reply", (req, res) => {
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

app.post("/api/specialties/:id/bookings", (req, res) => {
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

app.post("/api/specialties/:id/waitlist", (req, res) => {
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
  const result = setPay(spec, req.params.bookingId, req.body?.pay);
  res.status(result.status).json(result.status === 200 ? { ok: true } : { code: result.code });
}));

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
  if (password.length < 4) {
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
  if (password.length < 4) {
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
  if (password.length < 4) {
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

app.listen(port, () => {
  console.log(`clinic api http://127.0.0.1:${port}`);
});
