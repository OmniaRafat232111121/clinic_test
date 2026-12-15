export class ApiError extends Error {
  code: string;

  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

export function withLang(path: string, locale: string) {
  const joiner = path.includes("?") ? "&" : "?";
  return `${path}${joiner}lang=${locale}`;
}

export async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, options);
  const data = (await response.json().catch(() => ({}))) as { code?: string; error?: string };
  if (!response.ok) {
    throw new ApiError(data.code || "request_failed");
  }
  return data as T;
}
