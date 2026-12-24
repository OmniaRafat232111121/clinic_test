"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  CalendarDays,
  ChartColumn,
  Clock,
  CreditCard,
  Receipt,
  Eye,
  EyeOff,
  LogIn,
  LogOut,
  MapPin,
  Tag,
  UserRound,
  UsersRound,
  Pencil,
  Plus,
  Save,
  ShieldCheck,
  Stethoscope,
  Trash2,
  WifiOff,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { ApiError, api, getAuth, signIn, signOut, withLang, type Role, type StaffUser } from "@/lib/api";
import { DoctorApp } from "@/components/doctor-app";
import { UsersPanel } from "@/components/admin-users";
import { StatsPanel } from "@/components/admin-stats";
import { ClinicInfoPanel, NewClinicPanel } from "@/components/admin-clinics";
import { InvoicesPanel, PlanPanel } from "@/components/admin-billing";
import { Skeleton } from "@/components/ui/skeleton";
import { dayLabel, formatSlot, keyOf, parseKey, upcomingDays, weekdayByIndex, weekdayName } from "@/lib/dates";
import type { AdminStop, Appointment, ClinicBoard, DayView, Specialty, SpecialtyListItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/logo";
import { useLocale } from "@/components/locale";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Field, OptionSelect, codeOf } from "@/components/admin-fields";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toaster } from "@/components/ui/sonner";

type AdminDoctor = { id: string; nameAr: string; nameEn: string; visible?: boolean };

type AdminPayload = {
  specialty: Specialty;
  board: ClinicBoard;
  day: DayView | null;
};

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <Card size="sm" className="shadow-none">
      <CardContent className="flex items-center gap-3">
        <div className="hidden size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary sm:flex">{icon}</div>
        <div className="min-w-0">
          <p className="font-latin text-xl font-bold leading-none sm:text-2xl">{value}</p>
          <p className="mt-1 text-[11px] leading-tight text-muted-foreground sm:text-xs">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function AdminApp() {
  const { locale, setLocale, t, ready } = useLocale();
  const [clinics, setClinics] = useState<SpecialtyListItem[] | null>(null);
  const [clinicsVersion, setClinicsVersion] = useState(0);
  const [creating, setCreating] = useState(false);
  const [clinicId, setClinicId] = useState("");
  const [user, setUser] = useState<StaffUser | null>(null);
  const [checked, setChecked] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [spec, setSpec] = useState<Specialty | null>(null);
  const [board, setBoard] = useState<ClinicBoard | null>(null);
  const [day, setDay] = useState<DayView | null>(null);
  const [dateKey, setDateKey] = useState("");
  const [days, setDays] = useState<Date[]>([]);
  const [doctorId, setDoctorId] = useState("");
  const [doctors, setDoctors] = useState<AdminDoctor[]>([]);
  const [showSeeds, setShowSeeds] = useState(true);
  const [hiddenSlots, setHiddenSlots] = useState<string[]>([]);
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [stops, setStops] = useState<AdminStop[]>([]);
  const [open, setOpen] = useState("");
  const [close, setClose] = useState("");
  const [step, setStep] = useState("30");
  const [closedWeekday, setClosedWeekday] = useState("5");
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [errorCode, setErrorCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [offline, setOffline] = useState(false);

  const error = errorCode ? t.errors[errorCode] || t.errors.request_failed : "";
  useEffect(() => {
    setDateKey(keyOf(new Date()));
    setDays(upcomingDays());
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get("clinic") || "";
    if (fromQuery) setClinicId(fromQuery);
    if (!getAuth()) {
      setChecked(true);
      return;
    }
    api<{ user: StaffUser }>("/api/auth/me")
      .then(({ user: current }) => setUser(current))
      .catch((caught) => {
        if (!(caught instanceof ApiError)) setOffline(true);
      })
      .finally(() => setChecked(true));
  }, []);

  useEffect(() => {
    if (!ready || !user || user.role === "doctor") return;
    api<SpecialtyListItem[]>(withLang("/api/me/clinics", locale))
      .then((items) => {
        setClinics(items);
        setOffline(false);
        setClinicId((current) => (items.some((item) => item.id === current) ? current : items[0]?.id || ""));
      })
      .catch(() => setOffline(true));
  }, [locale, ready, user, clinicsVersion]);

  useEffect(() => {
    if (!ready || !user || user.role === "doctor" || !clinicId || !dateKey) return;
    if (spec?.id === clinicId) return;
    void loadAdmin(clinicId, dateKey, "").catch(fail);
  }, [ready, user, clinicId, dateKey]);

  function fail(caught: unknown) {
    const next = codeOf(caught);
    setErrorCode(next);
    if (unlocked) toast.error(t.errors[next] || t.errors.request_failed);
  }

  async function loadAdmin(nextClinic = clinicId, nextDate = dateKey, nextDoctor = doctorId) {
    const query = `${withLang(`/api/specialties/${nextClinic}/admin`, locale)}&date=${nextDate}${nextDoctor ? `&doctor=${encodeURIComponent(nextDoctor)}` : ""}`;
    const payload = await api<AdminPayload>(query);
    const stopDates = (payload.board.settings.adminStops || []).map((stop) => stop.date);
    if (payload.specialty.kind === "field" && stopDates.length && !stopDates.includes(nextDate)) {
      setDateKey(stopDates[0]);
      return loadAdmin(nextClinic, stopDates[0], nextDoctor);
    }
    setSpec(payload.specialty);
    setBoard(payload.board);
    setDay(payload.day);
    setDoctors(payload.board.settings.doctors || []);
    setShowSeeds(payload.board.settings.showSeeds !== false);
    setHiddenSlots(payload.board.settings.hiddenSlots || []);
    setPrices(Object.fromEntries((payload.board.settings.services || []).map((service) => [service.id, service.price])));
    setStops(payload.board.settings.adminStops || []);
    setOpen(payload.board.settings.open);
    setClose(payload.board.settings.close);
    setStep(String(payload.board.settings.step || 30));
    setClosedWeekday(String(payload.board.settings.closedWeekday));
    const firstDoctor = payload.specialty.doctors[0]?.id || "";
    const known = (id: string) => payload.specialty.doctors.some((doctor) => doctor.id === id);
    setDoctorId((current) => (known(nextDoctor) ? nextDoctor : known(current) ? current : firstDoctor));
    setUnlocked(true);
    setErrorCode("");
  }

  async function unlock() {
    if (!username.trim() || !password) return;
    try {
      const signed = await signIn(username, password);
      setPassword("");
      setErrorCode("");
      setUser(signed);
    } catch (caught) {
      fail(caught);
    }
  }

  async function logout() {
    await signOut();
    setUser(null);
    setUnlocked(false);
    setClinics(null);
    setCreating(false);
    setSpec(null);
    setBoard(null);
    setDay(null);
    setEditing(null);
  }

  function switchClinic(next: string) {
    if (!next || next === clinicId) return;
    setUnlocked(false);
    setSpec(null);
    setBoard(null);
    setDay(null);
    setEditing(null);
    setClinicId(next);
    window.history.replaceState(null, "", `/admin?clinic=${next}`);
  }

  function clinicCreated(next: string) {
    setCreating(false);
    setClinicsVersion((current) => current + 1);
    switchClinic(next);
  }

  function clinicDeleted() {
    setUnlocked(false);
    setSpec(null);
    setBoard(null);
    setDay(null);
    setEditing(null);
    setClinicId("");
    setClinicsVersion((current) => current + 1);
    window.history.replaceState(null, "", "/admin");
  }

  async function saveCatalog() {
    if (!spec) return;
    setSaving(true);
    try {
      await api(withLang(`/api/specialties/${spec.id}/admin`, locale), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang: locale,
          doctors,
          showSeeds,
          hiddenSlots,
          prices,
          ...(spec.kind === "field" ? { stops } : {}),
          open,
          close,
          step: Number(step),
          closedWeekday: Number(closedWeekday),
        }),
      });
      await loadAdmin(spec.id, dateKey, doctorId);
      toast.success(t.adminSaved);
    } catch (caught) {
      fail(caught);
    } finally {
      setSaving(false);
    }
  }

  async function saveVisit(form: FormData) {
    if (!spec) return;
    const payload = {
      lang: locale,
      date: String(form.get("date") || dateKey),
      time: String(form.get("time") || ""),
      doctorId: String(form.get("doctorId") || doctorId),
      serviceId: String(form.get("serviceId") || ""),
      name: String(form.get("name") || ""),
      phone: String(form.get("phone") || ""),
    };
    try {
      if (editing?.id) {
        await api(withLang(`/api/specialties/${spec.id}/bookings/${editing.id}`, locale), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        await api(withLang(`/api/specialties/${spec.id}/bookings`, locale), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }
      setEditing(null);
      await loadAdmin(spec.id, payload.date, payload.doctorId);
      setDateKey(payload.date);
      setDoctorId(payload.doctorId);
      toast.success(t.adminSaved);
    } catch (caught) {
      fail(caught);
    }
  }

  async function cancelVisit(id: string) {
    if (!spec) return;
    try {
      await api(withLang(`/api/specialties/${spec.id}/bookings/${id}/status`, locale), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });
      await loadAdmin(spec.id, dateKey, doctorId);
    } catch (caught) {
      fail(caught);
    }
  }

  const slots = board?.settings.slots || spec?.slots || [];
  const isField = spec?.kind === "field";
  const serviceRows = board?.settings.services || [];
  const updateStop = (index: number, patch: Partial<AdminStop>) =>
    setStops((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)));
  const pickDay = (key: string) => {
    if (!spec) return;
    setDateKey(key);
    void loadAdmin(spec.id, key, doctorId).catch(fail);
  };
  const visits = (day?.appointments ?? []).filter((item) => item.status !== "cancelled");
  const updateDoctor = (index: number, patch: Partial<AdminDoctor>) =>
    setDoctors((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)));

  const roleLabel = (role: Role) => (role === "owner" ? t.roleOwner : role === "manager" ? t.roleManager : t.roleDoctor);

  if (user?.role === "doctor") return <DoctorApp user={user} onLogout={() => void logout()} />;

  const saveBar = (
    <CardFooter className="justify-end gap-3">
      <Button size="lg" className="h-10 px-5" disabled={saving} onClick={() => void saveCatalog()}>
        <Save />
        {t.saveAdmin}
      </Button>
    </CardFooter>
  );

  return (
    <div className="min-h-screen bg-muted/60 text-foreground">
      <Toaster position="top-center" dir={locale === "ar" ? "rtl" : "ltr"} richColors />
      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <a href="/" className="text-xl"><Logo /></a>
            <Separator orientation="vertical" className="h-8" />
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-sm font-bold">
                <ShieldCheck className="size-4 text-primary" />
                {t.adminTitle}
              </p>
              <p className="truncate text-xs text-muted-foreground">{spec?.clinic.name || t.adminPick}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border bg-muted p-0.5">
              {(["ar", "en"] as const).map((lang) => (
                <Button
                  key={lang}
                  size="sm"
                  variant={locale === lang ? "default" : "ghost"}
                  onClick={() => setLocale(lang)}
                  className="h-7 px-3"
                >
                  {lang === "ar" ? "عربي" : "EN"}
                </Button>
              ))}
            </div>
            {user ? (
              <Badge variant="secondary" className="hidden h-7 gap-1.5 px-2.5 sm:inline-flex">
                <UserRound />
                {user.name} · {roleLabel(user.role)}
              </Badge>
            ) : null}
            {user ? (
              <Button variant="outline" size="sm" className="h-8" onClick={() => void logout()}>
                <LogOut />
                <span className="hidden sm:inline">{t.adminLogout}</span>
              </Button>
            ) : null}
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl gap-5 px-4 py-6 sm:px-6">
        {offline ? (
          <Card size="sm" className="border-destructive/30 bg-destructive/5 shadow-none">
            <CardContent className="flex items-center gap-3 text-sm">
              <WifiOff className="size-4 text-destructive" />
              <span className="font-semibold">{t.offlineTitle}.</span>
              <span className="text-muted-foreground">{t.offlineHint}</span>
            </CardContent>
          </Card>
        ) : null}

        {!checked ? null : !user ? (
          <Card className="mx-auto mt-6 w-full max-w-md shadow-sm">
            <CardHeader>
              <div className="mb-2 flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
                <ShieldCheck className="size-5" />
              </div>
              <CardTitle className="text-xl font-bold">{t.adminTitle}</CardTitle>
              <CardDescription>{t.signInHint}</CardDescription>
            </CardHeader>
            <CardContent>
              <form
                className="grid gap-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  void unlock();
                }}
              >
                <Field label={t.username} htmlFor="login-username">
                  <Input
                    id="login-username"
                    autoComplete="username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    dir="ltr"
                    className="font-latin h-10"
                  />
                </Field>
                <Field label={t.password} htmlFor="login-password">
                  <Input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    dir="ltr"
                    className="font-latin h-10"
                  />
                </Field>
                {error ? <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-semibold text-destructive">{error}</p> : null}
                <Button type="submit" size="lg" className="h-10" disabled={!username.trim() || !password}>
                  <LogIn />
                  {t.signIn}
                </Button>
              </form>
            </CardContent>
          </Card>
        ) : user.role === "owner" && clinics?.length === 0 ? (
          <NewClinicPanel onCreated={clinicCreated} onClose={() => undefined} onError={fail} />
        ) : !unlocked || !spec || !board ? (
          <div className="grid gap-3">
            <Skeleton className="h-16 w-full" />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-20" />)}
            </div>
            <Skeleton className="h-80 w-full" />
            {error ? <p className="font-semibold text-destructive">{error}</p> : null}
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold">{spec.clinic.name}</h1>
                  <Badge variant="secondary">{spec.label}</Badge>
                  <Badge variant="outline">{isField ? <MapPin /> : <Stethoscope />}{isField ? t.kindField : t.kindFixed}</Badge>
                  {spec.orgName ? <Badge variant="outline">{spec.orgName}</Badge> : null}
                </div>
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{t.adminHint}</p>
              </div>
              {user.role === "owner" ? (
                <div className="flex items-end gap-2">
                  {clinics && clinics.length > 1 ? (
                    <div className="w-56">
                      <Field label={t.switchClinic}>
                        <OptionSelect
                          value={clinicId}
                          onChange={switchClinic}
                          options={clinics.map((clinic) => ({ value: clinic.id, label: `${clinic.orgName ? `${clinic.orgName} · ` : ""}${clinic.label} · ${clinic.area}` }))}
                        />
                      </Field>
                    </div>
                  ) : null}
                  <Button variant={creating ? "secondary" : "outline"} className="h-10" onClick={() => setCreating((current) => !current)}>
                    <Building2 />
                    {t.newClinic}
                  </Button>
                </div>
              ) : null}
            </div>

            {creating ? <NewClinicPanel onCreated={clinicCreated} onClose={() => setCreating(false)} onError={fail} /> : null}

            <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
              <Stat icon={<Stethoscope className="size-5" />} label={t.statDoctors} value={doctors.filter((doctor) => doctor.visible !== false).length} />
              <Stat icon={<Clock className="size-5" />} label={t.statSlots} value={`${slots.length - hiddenSlots.filter((time) => slots.includes(time)).length}/${slots.length}`} />
              {isField ? (
                <Stat icon={<MapPin className="size-5" />} label={t.statStops} value={spec.stops.length} />
              ) : (
                <Stat icon={<Tag className="size-5" />} label={t.statServices} value={spec.services.length} />
              )}
              <Stat icon={<CalendarDays className="size-5" />} label={t.statBooked} value={visits.length} />
            </div>

            <Tabs defaultValue="overview" className="gap-4">
              <TabsList className="h-10 w-full justify-start overflow-x-auto overflow-y-hidden [scrollbar-width:none] sm:w-fit">
                <TabsTrigger value="overview" className="px-4"><ChartColumn />{t.overviewTab}</TabsTrigger>
                <TabsTrigger value="clinic" className="px-4"><Building2 />{t.clinicTab}</TabsTrigger>
                <TabsTrigger value="invoices" className="px-4"><Receipt />{t.invoicesTab}</TabsTrigger>
                <TabsTrigger value="plan" className="px-4"><CreditCard />{t.planTab}</TabsTrigger>
                <TabsTrigger value="doctors" className="px-4"><Stethoscope />{t.doctorsTitle}</TabsTrigger>
                <TabsTrigger value="services" className="px-4"><Tag />{t.servicesTab}</TabsTrigger>
                <TabsTrigger value="hours" className="px-4"><Clock />{t.hours}</TabsTrigger>
                {isField ? <TabsTrigger value="stops" className="px-4"><MapPin />{t.stopsTab}</TabsTrigger> : null}
                <TabsTrigger value="users" className="px-4"><UsersRound />{t.usersTab}</TabsTrigger>
                <TabsTrigger value="appointments" className="px-4"><CalendarDays />{t.dayAppointments}</TabsTrigger>
              </TabsList>

              <TabsContent value="overview">
                <StatsPanel clinicId={spec.id} onError={fail} />
              </TabsContent>

              <TabsContent value="clinic">
                <ClinicInfoPanel
                  clinicId={spec.id}
                  canDelete={user.role === "owner"}
                  onSaved={() => {
                    setClinicsVersion((current) => current + 1);
                    void loadAdmin(spec.id, dateKey, doctorId).catch(fail);
                  }}
                  onDeleted={clinicDeleted}
                  onError={fail}
                />
              </TabsContent>

              <TabsContent value="invoices">
                <InvoicesPanel clinicId={spec.id} onError={fail} />
              </TabsContent>

              <TabsContent value="plan">
                <PlanPanel clinicId={spec.id} canChange={user.role === "owner"} onError={fail} />
              </TabsContent>

              <TabsContent value="doctors">
                <Card className="shadow-sm">
                  <CardHeader className="border-b">
                    <CardTitle className="text-lg font-bold">{t.doctorsTitle}</CardTitle>
                    <CardDescription>{t.doctorVisible}</CardDescription>
                    <CardAction>
                      <Button
                        variant="outline"
                        onClick={() => setDoctors((current) => [...current, { id: `doc-${Date.now()}`, nameAr: "", nameEn: "", visible: true }])}
                      >
                        <Plus />
                        {t.addDoctor}
                      </Button>
                    </CardAction>
                  </CardHeader>
                  <CardContent className="grid gap-3">
                    {doctors.map((doctor, index) => {
                      const visible = doctor.visible !== false;
                      const initial = (locale === "ar" ? doctor.nameAr : doctor.nameEn).replace(/^(د\.|dr\.?)\s*/i, "").trim().charAt(0) || "؟";
                      return (
                        <div
                          key={doctor.id}
                          className={cn(
                            "grid items-end gap-3 rounded-xl border p-4 transition-opacity md:grid-cols-[auto_1fr_1fr_auto_auto]",
                            !visible && "bg-muted/50 opacity-70",
                          )}
                        >
                          <div className="flex size-10 items-center justify-center self-center rounded-full bg-secondary font-bold text-primary">{initial}</div>
                          <Field label={t.doctorNameAr} htmlFor={`ar-${doctor.id}`}>
                            <Input id={`ar-${doctor.id}`} dir="rtl" className="h-10" value={doctor.nameAr} onChange={(event) => updateDoctor(index, { nameAr: event.target.value })} />
                          </Field>
                          <Field label={t.doctorNameEn} htmlFor={`en-${doctor.id}`}>
                            <Input id={`en-${doctor.id}`} dir="ltr" className="font-latin h-10" value={doctor.nameEn} onChange={(event) => updateDoctor(index, { nameEn: event.target.value })} />
                          </Field>
                          <label className="flex h-10 items-center gap-2 rounded-lg border px-3 text-sm font-medium">
                            <Switch checked={visible} onCheckedChange={(checked) => updateDoctor(index, { visible: checked })} />
                            {visible ? <Eye className="size-4 text-primary" /> : <EyeOff className="size-4 text-muted-foreground" />}
                          </label>
                          <Button
                            variant="destructive"
                            size="icon-lg"
                            className="size-10"
                            aria-label={t.removeDoctor}
                            title={t.removeDoctor}
                            onClick={() => setDoctors((current) => current.filter((item) => item.id !== doctor.id))}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      );
                    })}
                  </CardContent>
                  {saveBar}
                </Card>
              </TabsContent>

              <TabsContent value="services">
                <Card className="shadow-sm">
                  <CardHeader className="border-b">
                    <CardTitle className="text-lg font-bold">{t.servicesTab}</CardTitle>
                    <CardDescription>{t.servicesHint}</CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-3 md:grid-cols-2">
                    {serviceRows.map((service) => (
                      <div key={service.id} className="flex items-center gap-3 rounded-xl border p-4">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                          <Tag className="size-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold">{service.name}</p>
                          <p className="text-xs text-muted-foreground">{t.minutes(service.minutes)} · {t.defaultPrice(service.defaultPrice)}</p>
                        </div>
                        <Input
                          aria-label={`${t.priceLabel} ${service.name}`}
                          value={prices[service.id] ?? ""}
                          placeholder={service.defaultPrice}
                          onChange={(event) => setPrices((current) => ({ ...current, [service.id]: event.target.value }))}
                          className="h-10 w-32 text-center"
                        />
                      </div>
                    ))}
                  </CardContent>
                  {saveBar}
                </Card>
              </TabsContent>

              {isField ? (
                <TabsContent value="stops">
                  <Card className="shadow-sm">
                    <CardHeader className="border-b">
                      <CardTitle className="text-lg font-bold">{t.stopsTab}</CardTitle>
                      <CardDescription>{t.stopsAdminHint}</CardDescription>
                      <CardAction>
                        <Button
                          variant="outline"
                          onClick={() =>
                            setStops((current) => [
                              ...current,
                              { id: `stop-${Date.now()}`, date: "", placeAr: "", placeEn: "", areaAr: "", areaEn: "" },
                            ])
                          }
                        >
                          <Plus />
                          {t.addStop}
                        </Button>
                      </CardAction>
                    </CardHeader>
                    <CardContent className="grid gap-3">
                      {stops.map((stop, index) => (
                        <div key={stop.id} className="grid items-end gap-3 rounded-xl border p-4 md:grid-cols-[auto_1fr_1fr_1fr_auto]">
                          <div className="flex size-10 items-center justify-center self-center rounded-full bg-secondary text-primary">
                            <MapPin className="size-4" />
                          </div>
                          <Field label={t.visitDate} htmlFor={`stop-date-${stop.id}`}>
                            <Input id={`stop-date-${stop.id}`} type="date" dir="ltr" className="font-latin h-10" value={stop.date} onChange={(event) => updateStop(index, { date: event.target.value })} />
                          </Field>
                          <div className="grid gap-2">
                            <Field label={t.placeAr} htmlFor={`stop-place-ar-${stop.id}`}>
                              <Input id={`stop-place-ar-${stop.id}`} dir="rtl" className="h-10" value={stop.placeAr} onChange={(event) => updateStop(index, { placeAr: event.target.value })} />
                            </Field>
                            <Field label={t.placeEn} htmlFor={`stop-place-en-${stop.id}`}>
                              <Input id={`stop-place-en-${stop.id}`} dir="ltr" className="font-latin h-10" value={stop.placeEn} onChange={(event) => updateStop(index, { placeEn: event.target.value })} />
                            </Field>
                          </div>
                          <div className="grid gap-2">
                            <Field label={t.areaAr} htmlFor={`stop-area-ar-${stop.id}`}>
                              <Input id={`stop-area-ar-${stop.id}`} dir="rtl" className="h-10" value={stop.areaAr} onChange={(event) => updateStop(index, { areaAr: event.target.value })} />
                            </Field>
                            <Field label={t.areaEn} htmlFor={`stop-area-en-${stop.id}`}>
                              <Input id={`stop-area-en-${stop.id}`} dir="ltr" className="font-latin h-10" value={stop.areaEn} onChange={(event) => updateStop(index, { areaEn: event.target.value })} />
                            </Field>
                          </div>
                          <Button
                            variant="destructive"
                            size="icon-lg"
                            className="size-10"
                            aria-label={t.removeStop}
                            title={t.removeStop}
                            onClick={() => setStops((current) => current.filter((item) => item.id !== stop.id))}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      ))}
                    </CardContent>
                    {saveBar}
                  </Card>
                </TabsContent>
              ) : null}

              <TabsContent value="hours">
                <Card className="shadow-sm">
                  <CardHeader className="border-b">
                    <CardTitle className="text-lg font-bold">{t.hours}</CardTitle>
                    <CardDescription>{t.slotsHint}</CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-6">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <Field label={t.openTime} htmlFor="open-time">
                        <Input id="open-time" value={open} onChange={(event) => setOpen(event.target.value)} dir="ltr" className="font-latin h-10" />
                      </Field>
                      <Field label={t.closeTime} htmlFor="close-time">
                        <Input id="close-time" value={close} onChange={(event) => setClose(event.target.value)} dir="ltr" className="font-latin h-10" />
                      </Field>
                      <Field label={t.slotStep} htmlFor="slot-step">
                        <Input id="slot-step" value={step} onChange={(event) => setStep(event.target.value)} dir="ltr" inputMode="numeric" className="font-latin h-10" />
                      </Field>
                      {spec.kind === "field" ? null : (
                        <Field label={t.closedDay} htmlFor="closed-day">
                          <OptionSelect
                            id="closed-day"
                            value={closedWeekday}
                            onChange={setClosedWeekday}
                            options={[0, 1, 2, 3, 4, 5, 6].map((dayIndex) => ({ value: String(dayIndex), label: weekdayByIndex(dayIndex, locale) }))}
                          />
                        </Field>
                      )}
                    </div>

                    <Separator />

                    <div>
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <h3 className="font-bold">{t.shownSlots}</h3>
                        <Badge variant="outline" className="font-latin">{slots.length - hiddenSlots.filter((time) => slots.includes(time)).length}/{slots.length}</Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8">
                        {slots.map((time) => {
                          const hidden = hiddenSlots.includes(time);
                          return (
                            <button
                              key={time}
                              type="button"
                              aria-pressed={!hidden}
                              onClick={() => setHiddenSlots((current) => (hidden ? current.filter((item) => item !== time) : [...current, time]))}
                              className={cn(
                                "flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2.5 text-sm font-semibold transition-colors",
                                hidden
                                  ? "border-dashed bg-muted/40 text-muted-foreground line-through decoration-muted-foreground/50"
                                  : "border-primary/30 bg-secondary text-secondary-foreground hover:border-primary",
                              )}
                            >
                              {hidden ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                              {formatSlot(time, locale)}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <label className="flex items-center justify-between gap-4 rounded-xl border bg-muted/40 p-4">
                      <span className="text-sm font-semibold">{t.showSeeds}</span>
                      <Switch checked={showSeeds} onCheckedChange={(checked) => setShowSeeds(checked)} />
                    </label>
                  </CardContent>
                  {saveBar}
                </Card>
              </TabsContent>

              <TabsContent value="appointments">
                <div className="grid items-start gap-4 lg:grid-cols-[1fr_360px]">
                  <Card className="shadow-sm">
                    <CardHeader className="border-b">
                      <CardTitle className="text-lg font-bold">{t.dayAppointments}</CardTitle>
                      <CardDescription>{dateKey ? dayLabel(parseKey(dateKey), locale) : ""}</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                      <div className="flex gap-2 overflow-x-auto pb-1">
                        {isField
                          ? spec.stops.map((stop) => {
                              const active = stop.date === dateKey;
                              const date = parseKey(stop.date);
                              return (
                                <button
                                  key={stop.date}
                                  type="button"
                                  onClick={() => pickDay(stop.date)}
                                  className={cn(
                                    "flex min-w-40 shrink-0 items-center gap-3 rounded-xl border px-3 py-2 text-start transition-colors",
                                    active ? "border-primary bg-primary text-primary-foreground shadow-sm" : "bg-background hover:bg-muted",
                                  )}
                                >
                                  <span className="flex flex-col items-center">
                                    <span className={cn("text-[11px]", active ? "text-primary-foreground/80" : "text-muted-foreground")}>{weekdayName(date, locale)}</span>
                                    <strong className="font-latin text-xl leading-tight">{date.getDate()}</strong>
                                  </span>
                                  <span className="min-w-0">
                                    <span className="block truncate text-sm font-semibold">{stop.place}</span>
                                    <span className={cn("flex items-center gap-1 text-xs", active ? "text-primary-foreground/80" : "text-muted-foreground")}>
                                      <MapPin className="size-3" />
                                      {stop.area}
                                    </span>
                                  </span>
                                </button>
                              );
                            })
                          : days.map((date) => {
                              const key = keyOf(date);
                              const active = key === dateKey;
                              const off = date.getDay() === spec.closedWeekday;
                              return (
                                <button
                                  key={key}
                                  type="button"
                                  onClick={() => pickDay(key)}
                                  className={cn(
                                    "flex min-w-16 shrink-0 flex-col items-center rounded-xl border px-3 py-2 transition-colors",
                                    active ? "border-primary bg-primary text-primary-foreground shadow-sm" : "bg-background hover:bg-muted",
                                    off && !active && "border-dashed opacity-60",
                                  )}
                                >
                                  <span className={cn("text-xs", active ? "text-primary-foreground/80" : "text-muted-foreground")}>{off ? t.off : weekdayName(date, locale)}</span>
                                  <strong className="font-latin text-xl leading-tight">{date.getDate()}</strong>
                                </button>
                              );
                            })}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {spec.doctors.map((doctor) => (
                          <Button
                            key={doctor.id}
                            size="sm"
                            variant={doctor.id === doctorId ? "secondary" : "outline"}
                            className={cn("h-8 rounded-full px-3", doctor.id === doctorId && "border-primary/40")}
                            onClick={() => {
                              setDoctorId(doctor.id);
                              void loadAdmin(spec.id, dateKey, doctor.id).catch(fail);
                            }}
                          >
                            <Stethoscope />
                            {doctor.name}
                          </Button>
                        ))}
                      </div>

                      <Separator />

                      {visits.length ? (
                        <ul className="grid gap-2">
                          {visits.map((visit) => (
                            <li
                              key={visit.id || visit.time}
                              className={cn(
                                "flex flex-wrap items-center gap-3 rounded-xl border p-3 transition-colors",
                                editing?.id && editing.id === visit.id ? "border-primary bg-secondary/60" : "bg-background",
                              )}
                            >
                              <div className="flex h-12 min-w-16 flex-col items-center justify-center rounded-lg bg-secondary px-2 text-secondary-foreground">
                                <span className="text-sm font-bold">{formatSlot(visit.time, locale)}</span>
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-semibold">{visit.name}</p>
                                <p className="truncate text-xs text-muted-foreground">
                                  {visit.serviceName}
                                  {visit.phone ? (
                                    <>
                                      <span className="mx-1.5">·</span>
                                      <span className="font-latin" dir="ltr">{visit.phone}</span>
                                    </>
                                  ) : null}
                                </p>
                              </div>
                              <div className="flex gap-1.5">
                                <Button variant="outline" size="sm" onClick={() => setEditing(visit)}>
                                  <Pencil />
                                  {t.editAppointment}
                                </Button>
                                {visit.id ? (
                                  <Button variant="destructive" size="sm" onClick={() => void cancelVisit(visit.id)}>
                                    <X />
                                    {t.cancelVisit}
                                  </Button>
                                ) : null}
                              </div>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed py-10 text-center text-sm text-muted-foreground">
                          <CalendarDays className="size-6" />
                          {day?.closed ? t.dayClosed : t.noAppointments}
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card className="shadow-sm lg:sticky lg:top-20">
                    <CardHeader className="border-b">
                      <CardTitle className="flex items-center gap-2 text-lg font-bold">
                        {editing ? <Pencil className="size-4 text-primary" /> : <Plus className="size-4 text-primary" />}
                        {editing ? t.editAppointment : t.addAppointment}
                      </CardTitle>
                      {editing ? <CardDescription>{editing.name} · {formatSlot(editing.time, locale)}</CardDescription> : null}
                    </CardHeader>
                    <CardContent>
                      <form
                        key={`${editing?.id || "new-appointment"}-${dateKey}-${doctorId}`}
                        className="grid gap-4"
                        onSubmit={(event) => {
                          event.preventDefault();
                          void saveVisit(new FormData(event.currentTarget));
                        }}
                      >
                        <Field label={t.name} htmlFor="visit-name">
                          <Input id="visit-name" name="name" required defaultValue={editing?.name || ""} className="h-10" />
                        </Field>
                        <Field label={t.phone} htmlFor="visit-phone">
                          <Input id="visit-phone" name="phone" defaultValue={editing?.phone || ""} dir="ltr" inputMode="tel" className="font-latin h-10" />
                        </Field>
                        <div className={cn("grid gap-3", isField ? "grid-cols-1" : "grid-cols-2")}>
                          <Field label={t.visitDate} htmlFor="visit-date">
                            {isField ? (
                              <OptionSelect
                                id="visit-date"
                                name="date"
                                defaultValue={dateKey}
                                options={spec.stops.map((stop) => ({ value: stop.date, label: `${parseKey(stop.date).getDate()} · ${stop.place}` }))}
                              />
                            ) : (
                              <Input id="visit-date" name="date" type="date" defaultValue={dateKey} dir="ltr" className="font-latin h-10" />
                            )}
                          </Field>
                          <Field label={t.time}>
                            <OptionSelect
                              name="time"
                              defaultValue={editing?.time || day?.slots.find((slot) => !slot.taken)?.time || day?.slots[0]?.time || ""}
                              options={(day?.slots ?? []).map((slot) => ({ value: slot.time, label: formatSlot(slot.time, locale) }))}
                            />
                          </Field>
                        </div>
                        <Field label={t.doctor}>
                          <OptionSelect
                            name="doctorId"
                            defaultValue={editing?.doctorId || doctorId}
                            options={spec.doctors.map((doctor) => ({ value: doctor.id, label: doctor.name }))}
                          />
                        </Field>
                        <Field label={t.serviceLabel}>
                          <OptionSelect
                            name="serviceId"
                            defaultValue={editing?.serviceId || spec.services[0]?.id}
                            options={spec.services.map((service) => ({ value: service.id, label: service.name }))}
                          />
                        </Field>
                        <div className="flex gap-2 pt-1">
                          <Button type="submit" size="lg" className="h-10 flex-1">
                            <Save />
                            {editing ? t.saveAppointment : t.addAppointment}
                          </Button>
                          {editing ? (
                            <Button type="button" variant="outline" size="lg" className="h-10" onClick={() => setEditing(null)}>
                              {t.back}
                            </Button>
                          ) : null}
                        </div>
                      </form>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="users">
                <UsersPanel clinicId={spec.id} me={user} onError={fail} />
              </TabsContent>
            </Tabs>
          </>
        )}
      </main>
    </div>
  );
}
