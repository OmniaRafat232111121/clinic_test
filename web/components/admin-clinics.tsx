"use client";

import { useEffect, useRef, useState } from "react";
import { Building2, Plus, Save, Tag, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { api, withLang } from "@/lib/api";
import { weekdayByIndex } from "@/lib/dates";
import type { BillingPlan, ClinicForm, ClinicServiceForm } from "@/lib/types";
import { useLocale } from "@/components/locale";
import { Field, OptionSelect } from "@/components/admin-fields";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

type Profile = Omit<ClinicForm, "id" | "services">;

const blankProfile: Profile = { labelAr: "", labelEn: "", nameAr: "", nameEn: "", areaAr: "", areaEn: "", blurbAr: "", blurbEn: "" };

const blankService = (): ClinicServiceForm => ({ nameAr: "", nameEn: "", detailAr: "", detailEn: "", minutes: 30, sessions: 0, priceAr: "", priceEn: "" });

const json = (body: unknown): RequestInit => ({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

function TextField({ id, label, value, onChange, dir }: { id: string; label: string; value: string; onChange: (value: string) => void; dir: "rtl" | "ltr" }) {
  return (
    <Field label={label} htmlFor={id}>
      <Input id={id} dir={dir} className={dir === "ltr" ? "font-latin h-10" : "h-10"} value={value} onChange={(event) => onChange(event.target.value)} />
    </Field>
  );
}

function ProfileFields({ prefix, profile, onChange }: { prefix: string; profile: Profile; onChange: (patch: Partial<Profile>) => void }) {
  const { t } = useLocale();
  const pairs: [keyof Profile, keyof Profile, string, string][] = [
    ["labelAr", "labelEn", t.specialtyAr, t.specialtyEn],
    ["nameAr", "nameEn", t.clinicNameAr, t.clinicNameEn],
    ["areaAr", "areaEn", t.areaAr, t.areaEn],
    ["blurbAr", "blurbEn", t.blurbAr, t.blurbEn],
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {pairs.map(([ar, en, arLabel, enLabel]) => (
        <div key={ar} className="contents">
          <TextField id={`${prefix}-${ar}`} label={arLabel} dir="rtl" value={profile[ar]} onChange={(value) => onChange({ [ar]: value })} />
          <TextField id={`${prefix}-${en}`} label={enLabel} dir="ltr" value={profile[en]} onChange={(value) => onChange({ [en]: value })} />
        </div>
      ))}
    </div>
  );
}

function ServicesEditor({ prefix, services, onChange }: { prefix: string; services: ClinicServiceForm[]; onChange: (next: ClinicServiceForm[]) => void }) {
  const { t } = useLocale();
  const update = (index: number, patch: Partial<ClinicServiceForm>) =>
    onChange(services.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)));
  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 font-bold">
          <Tag className="size-4 text-primary" />
          {t.servicesTab}
        </h3>
        <Button type="button" variant="outline" size="sm" onClick={() => onChange([...services, blankService()])}>
          <Plus />
          {t.addService}
        </Button>
      </div>
      {services.map((service, index) => {
        const key = `${prefix}-service-${index}`;
        return (
          <div key={service.id || key} className="grid gap-3 rounded-xl border bg-muted/30 p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField id={`${key}-ar`} label={t.serviceNameAr} dir="rtl" value={service.nameAr} onChange={(value) => update(index, { nameAr: value })} />
              <TextField id={`${key}-en`} label={t.serviceNameEn} dir="ltr" value={service.nameEn} onChange={(value) => update(index, { nameEn: value })} />
            </div>
            <div className="grid grid-cols-2 items-end gap-3 lg:grid-cols-[1fr_1fr_1fr_1fr_auto]">
              <TextField id={`${key}-min`} label={t.durationMinutes} dir="ltr" value={String(service.minutes)} onChange={(value) => update(index, { minutes: value })} />
              <TextField id={`${key}-sessions`} label={t.sessionsCount} dir="ltr" value={String(service.sessions || "")} onChange={(value) => update(index, { sessions: value })} />
              <TextField id={`${key}-price-ar`} label={t.priceAr} dir="rtl" value={service.priceAr} onChange={(value) => update(index, { priceAr: value })} />
              <TextField id={`${key}-price-en`} label={t.priceEn} dir="ltr" value={service.priceEn} onChange={(value) => update(index, { priceEn: value })} />
              <Button
                type="button"
                variant="destructive"
                size="icon-lg"
                className="size-10"
                aria-label={t.removeService}
                title={t.removeService}
                disabled={services.length < 2}
                onClick={() => onChange(services.filter((_item, itemIndex) => itemIndex !== index))}
              >
                <Trash2 />
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ClinicInfoPanel({
  clinicId,
  canDelete,
  onSaved,
  onDeleted,
  onError,
}: {
  clinicId: string;
  canDelete: boolean;
  onSaved: () => void;
  onDeleted: () => void;
  onError: (caught: unknown) => void;
}) {
  const { t, locale } = useLocale();
  const [form, setForm] = useState<ClinicForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const reportError = useRef(onError);

  useEffect(() => {
    reportError.current = onError;
  });

  useEffect(() => {
    let alive = true;
    api<ClinicForm>(`/api/clinics/${clinicId}`)
      .then((next) => {
        if (alive) setForm(next);
      })
      .catch((caught) => reportError.current(caught));
    return () => {
      alive = false;
    };
  }, [clinicId]);

  const current = form?.id === clinicId ? form : null;
  if (!current) return <Skeleton className="h-96 w-full" />;

  async function save() {
    if (!current) return;
    setSaving(true);
    try {
      setForm(await api<ClinicForm>(withLang(`/api/clinics/${clinicId}`, locale), json(current)));
      onSaved();
      toast.success(t.adminSaved);
    } catch (caught) {
      onError(caught);
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    try {
      await api(`/api/clinics/${clinicId}`, { method: "DELETE" });
      toast.success(t.clinicDeleted);
      onDeleted();
    } catch (caught) {
      onError(caught);
    }
  }

  return (
    <div className="grid gap-4">
      <Card className="shadow-sm">
        <CardHeader className="border-b">
          <CardTitle className="text-lg font-bold">{t.clinicTab}</CardTitle>
          <CardDescription>{t.clinicInfoHint}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <ProfileFields prefix="edit" profile={current} onChange={(patch) => setForm({ ...current, ...patch })} />
          <Separator />
          <ServicesEditor prefix="edit" services={current.services} onChange={(services) => setForm({ ...current, services })} />
        </CardContent>
        <CardFooter className="justify-end">
          <Button size="lg" className="h-10 px-5" disabled={saving} onClick={() => void save()}>
            <Save />
            {t.saveAdmin}
          </Button>
        </CardFooter>
      </Card>

      {canDelete ? (
        <Card size="sm" className="border-destructive/30 shadow-none">
          <CardContent className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-bold text-destructive">{t.deleteClinic}</p>
              <p className="text-sm text-muted-foreground">{t.deleteClinicHint}</p>
            </div>
            <div className="flex gap-2">
              {confirming ? (
                <Button variant="outline" onClick={() => setConfirming(false)}>
                  <X />
                  {t.back}
                </Button>
              ) : null}
              <Button variant="destructive" onClick={() => void remove()}>
                <Trash2 />
                {confirming ? t.confirmDeleteClinic : t.deleteClinic}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

export function NewClinicPanel({ onCreated, onClose, onError }: { onCreated: (id: string) => void; onClose: () => void; onError: (caught: unknown) => void }) {
  const { t, locale } = useLocale();
  const [id, setId] = useState("");
  const [profile, setProfile] = useState<Profile>(blankProfile);
  const [doctor, setDoctor] = useState({ nameAr: "", nameEn: "" });
  const [hours, setHours] = useState({ open: "10:00", close: "20:00", step: "30", closedWeekday: "5" });
  const [services, setServices] = useState<ClinicServiceForm[]>([blankService()]);
  const [managerPassword, setManagerPassword] = useState("");
  const [orgs, setOrgs] = useState<BillingPlan[]>([]);
  const [orgId, setOrgId] = useState("clinova");
  const [newOrg, setNewOrg] = useState({ nameAr: "", nameEn: "" });
  const [saving, setSaving] = useState(false);
  const slug = id.trim().toLowerCase();
  const reportError = useRef(onError);

  useEffect(() => {
    reportError.current = onError;
  });

  useEffect(() => {
    api<{ orgs: BillingPlan[] }>(withLang("/api/orgs", locale))
      .then((payload) => {
        setOrgs(payload.orgs);
        setOrgId((current) => payload.orgs.some((org) => org.orgId === current) ? current : payload.orgs[0]?.orgId || "clinova");
      })
      .catch((caught) => reportError.current(caught));
  }, [locale]);

  async function create() {
    setSaving(true);
    try {
      const result = await api<{ manager: { username: string } }>(
        "/api/clinics",
        json({
          lang: locale,
          id: slug,
          orgId: orgId === "__new" ? "" : orgId,
          ...(orgId === "__new" ? { newOrg } : {}),
          ...profile,
          doctors: [doctor],
          ...hours,
          step: Number(hours.step),
          closedWeekday: Number(hours.closedWeekday),
          services,
          managerPassword,
        }),
      );
      toast.success(t.clinicCreated(result.manager.username));
      onCreated(slug);
    } catch (caught) {
      onError(caught);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="border-primary/30 shadow-sm">
      <CardHeader className="border-b">
        <CardTitle className="flex items-center gap-2 text-lg font-bold">
          <Building2 className="size-5 text-primary" />
          {t.newClinic}
        </CardTitle>
        <CardDescription>{t.newClinicHint}</CardDescription>
        <CardAction>
          <Button variant="ghost" size="icon" aria-label={t.back} title={t.back} onClick={onClose}>
            <X />
          </Button>
        </CardAction>
      </CardHeader>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void create();
        }}
      >
        <CardContent className="grid gap-6 py-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t.orgLabel} htmlFor="new-org" className="sm:col-span-2">
              <OptionSelect
                id="new-org"
                value={orgId}
                onChange={setOrgId}
                options={[...orgs.map((org) => ({ value: org.orgId, label: org.orgName })), { value: "__new", label: t.newOrg }]}
              />
            </Field>
            {orgId === "__new" ? (
              <>
                <TextField id="new-org-ar" label={t.orgNameAr} dir="rtl" value={newOrg.nameAr} onChange={(value) => setNewOrg((current) => ({ ...current, nameAr: value }))} />
                <TextField id="new-org-en" label={t.orgNameEn} dir="ltr" value={newOrg.nameEn} onChange={(value) => setNewOrg((current) => ({ ...current, nameEn: value }))} />
              </>
            ) : null}
            <Field label={t.clinicLink} htmlFor="new-id">
              <Input id="new-id" dir="ltr" className="font-latin h-10" placeholder="eyes" value={id} onChange={(event) => setId(event.target.value)} />
              <p className="font-latin text-xs text-muted-foreground" dir="ltr">{t.clinicLinkHint(slug)}</p>
            </Field>
            <Field label={t.managerPassword} htmlFor="new-password">
              <Input id="new-password" type="password" autoComplete="new-password" dir="ltr" className="font-latin h-10" value={managerPassword} onChange={(event) => setManagerPassword(event.target.value)} />
            </Field>
          </div>
          <ProfileFields prefix="new" profile={profile} onChange={(patch) => setProfile((current) => ({ ...current, ...patch }))} />
          <Separator />
          <div className="grid gap-4">
            <h3 className="font-bold">{t.firstDoctor}</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField id="new-doctor-ar" label={t.doctorNameAr} dir="rtl" value={doctor.nameAr} onChange={(value) => setDoctor((current) => ({ ...current, nameAr: value }))} />
              <TextField id="new-doctor-en" label={t.doctorNameEn} dir="ltr" value={doctor.nameEn} onChange={(value) => setDoctor((current) => ({ ...current, nameEn: value }))} />
            </div>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <TextField id="new-open" label={t.openTime} dir="ltr" value={hours.open} onChange={(value) => setHours((current) => ({ ...current, open: value }))} />
              <TextField id="new-close" label={t.closeTime} dir="ltr" value={hours.close} onChange={(value) => setHours((current) => ({ ...current, close: value }))} />
              <TextField id="new-step" label={t.slotStep} dir="ltr" value={hours.step} onChange={(value) => setHours((current) => ({ ...current, step: value }))} />
              <Field label={t.closedDay} htmlFor="new-closed">
                <OptionSelect
                  id="new-closed"
                  value={hours.closedWeekday}
                  onChange={(value) => setHours((current) => ({ ...current, closedWeekday: value }))}
                  options={[0, 1, 2, 3, 4, 5, 6].map((dayIndex) => ({ value: String(dayIndex), label: weekdayByIndex(dayIndex, locale) }))}
                />
              </Field>
            </div>
          </div>
          <Separator />
          <ServicesEditor prefix="new" services={services} onChange={setServices} />
        </CardContent>
        <CardFooter className="justify-end gap-2">
          <Button type="button" variant="outline" size="lg" className="h-10" onClick={onClose}>
            {t.back}
          </Button>
          <Button type="submit" size="lg" className="h-10 px-5" disabled={saving || !slug || !profile.labelAr || !profile.nameAr || !doctor.nameAr || managerPassword.length < 8 || (orgId === "__new" && !newOrg.nameAr)}>
            <Plus />
            {t.createClinic}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
