export class ApiError extends Error {
  code: string;

  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

export type Role = "owner" | "manager" | "doctor";

export type StaffUser = {
  id: string;
  username: string;
  name: string;
  role: Role;
  clinicId: string;
  doctorId: string;
};

const authKey = "clinic-auth";

export function getAuth(): { token: string; user: StaffUser } | null {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem(authKey) || "null");
  } catch {
    return null;
  }
}

export function setAuth(session: { token: string; user: StaffUser }) {
  localStorage.setItem(authKey, JSON.stringify(session));
}

export function clearAuth() {
  localStorage.removeItem(authKey);
}

export function withLang(path: string, locale: string) {
  const joiner = path.includes("?") ? "&" : "?";
  return `${path}${joiner}lang=${locale}`;
}

export async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getAuth()?.token;
  const headers = new Headers(options?.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(path, { ...options, headers });
  const data = (await response.json().catch(() => ({}))) as { code?: string; error?: string };
  if (!response.ok) {
    if (response.status === 401 && token) clearAuth();
    throw new ApiError(data.code || "request_failed");
  }
  return data as T;
}

export async function signIn(username: string, password: string) {
  const session = await api<{ token: string; user: StaffUser }>("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: username.trim(), password }),
  });
  setAuth(session);
  return session.user;
}

export async function signOut() {
  await api("/api/auth/logout", { method: "POST" }).catch(() => undefined);
  clearAuth();
}
