"use client";

import { useEffect, useState } from "react";
import { KeyRound, Plus, ShieldCheck, Stethoscope, Trash2, UserRound } from "lucide-react";
import { toast } from "sonner";
import { api, type Role, type StaffUser } from "@/lib/api";
import { useLocale } from "@/components/locale";
import { Field, OptionSelect } from "@/components/admin-fields";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type UsersPayload = { users: StaffUser[]; doctors: { id: string; name: string }[] };

export function UsersPanel({ clinicId, me, onError }: { clinicId: string; me: StaffUser; onError: (caught: unknown) => void }) {
  const { t } = useLocale();
  const [data, setData] = useState<UsersPayload>({ users: [], doctors: [] });
  const [role, setRole] = useState<Role>("doctor");
  const [passwords, setPasswords] = useState<Record<string, string>>({});
  const [formKey, setFormKey] = useState(0);

  const load = () => api<UsersPayload>(`/api/specialties/${clinicId}/users`).then(setData).catch(onError);
  useEffect(() => {
    void load();
  }, [clinicId]);

  const roleLabel = (value: Role) => (value === "owner" ? t.roleOwner : value === "manager" ? t.roleManager : t.roleDoctor);
  const doctorName = (id: string) => data.doctors.find((doctor) => doctor.id === id)?.name || id;
  const canEdit = (user: StaffUser) => user.id !== me.id && (me.role === "owner" || user.role === "doctor");

  async function addUser(form: FormData) {
    try {
      await api(`/api/specialties/${clinicId}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: String(form.get("username") || ""),
          name: String(form.get("name") || ""),
          password: String(form.get("password") || ""),
          role,
          doctorId: String(form.get("doctorId") || ""),
        }),
      });
      toast.success(t.userAdded);
      setFormKey((key) => key + 1);
      await load();
    } catch (caught) {
      onError(caught);
    }
  }

  async function changePassword(user: StaffUser) {
    try {
      await api(`/api/users/${user.id}/password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passwords[user.id] || "" }),
      });
      setPasswords((current) => ({ ...current, [user.id]: "" }));
      toast.success(t.passwordSaved);
    } catch (caught) {
      onError(caught);
    }
  }

  async function removeUser(user: StaffUser) {
    try {
      await api(`/api/users/${user.id}`, { method: "DELETE" });
      await load();
    } catch (caught) {
      onError(caught);
    }
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[1fr_360px]">
      <Card className="shadow-sm">
        <CardHeader className="border-b">
          <CardTitle className="text-lg font-bold">{t.usersTab}</CardTitle>
          <CardDescription>{t.usersHint}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-2">
          {data.users.map((user) => (
            <div key={user.id} className="flex flex-wrap items-center gap-3 rounded-xl border p-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                {user.role === "doctor" ? <Stethoscope className="size-4" /> : <ShieldCheck className="size-4" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-semibold">
                  {user.name}
                  <Badge variant={user.role === "manager" ? "default" : "secondary"}>{roleLabel(user.role)}</Badge>
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  <span className="font-latin" dir="ltr">@{user.username}</span>
                  {user.role === "doctor" ? <span> · {doctorName(user.doctorId)}</span> : null}
                </p>
              </div>
              {canEdit(user) ? (
                <div className="flex items-center gap-1.5">
                  <Input
                    type="password"
                    placeholder={t.newPassword}
                    aria-label={t.newPassword}
                    value={passwords[user.id] || ""}
                    onChange={(event) => setPasswords((current) => ({ ...current, [user.id]: event.target.value }))}
                    dir="ltr"
                    className="font-latin h-8 w-32"
                  />
                  <Button variant="outline" size="sm" disabled={!passwords[user.id]} onClick={() => void changePassword(user)}>
                    <KeyRound />
                    {t.setPassword}
                  </Button>
                  <Button variant="destructive" size="icon-sm" aria-label={t.deleteUser} title={t.deleteUser} onClick={() => void removeUser(user)}>
                    <Trash2 />
                  </Button>
                </div>
              ) : null}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="shadow-sm lg:sticky lg:top-20">
        <CardHeader className="border-b">
          <CardTitle className="flex items-center gap-2 text-lg font-bold">
            <Plus className="size-4 text-primary" />
            {t.addUser}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            key={`${formKey}-${data.doctors.length}`}
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              void addUser(new FormData(event.currentTarget));
            }}
          >
            {me.role === "owner" ? (
              <Field label={t.roleManager + " / " + t.roleDoctor}>
                <OptionSelect
                  value={role}
                  onChange={(value) => setRole(value as Role)}
                  options={[
                    { value: "doctor", label: t.roleDoctor },
                    { value: "manager", label: t.roleManager },
                  ]}
                />
              </Field>
            ) : null}
            {role === "doctor" ? (
              <Field label={t.linkedDoctor}>
                <OptionSelect name="doctorId" defaultValue={data.doctors[0]?.id} options={data.doctors.map((doctor) => ({ value: doctor.id, label: doctor.name }))} />
              </Field>
            ) : null}
            <Field label={t.displayName} htmlFor="user-name">
              <Input id="user-name" name="name" required className="h-10" />
            </Field>
            <Field label={t.username} htmlFor="user-username">
              <Input id="user-username" name="username" required dir="ltr" autoComplete="off" className="font-latin h-10" />
            </Field>
            <Field label={t.password} htmlFor="user-password">
              <Input id="user-password" name="password" type="password" required dir="ltr" autoComplete="new-password" className="font-latin h-10" />
            </Field>
            <Button type="submit" size="lg" className="h-10">
              <UserRound />
              {t.addUser}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
