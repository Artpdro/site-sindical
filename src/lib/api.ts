// Cliente da API PHP (public/api). Em produção (Hostinger) o site e a API ficam no mesmo domínio.
export type ApiResult<T> = T & { ok: boolean; error?: string; fields?: Record<string, string> };

export class ApiError extends Error {
  status: number;
  fields?: Record<string, string>;
  constructor(message: string, status: number, fields?: Record<string, string>) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

let csrfToken = "";
export const setCsrf = (t: string) => {
  csrfToken = t;
};

async function request<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.method && init.method !== "GET" && csrfToken) headers.set("X-CSRF-Token", csrfToken);
  let res: Response;
  try {
    res = await fetch(url, { credentials: "same-origin", ...init, headers });
  } catch {
    throw new ApiError("Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.", 0);
  }
  let data: ApiResult<T> | null = null;
  try {
    data = await res.json();
  } catch {
    throw new ApiError("Resposta inesperada do servidor.", res.status);
  }
  if (!res.ok || !data?.ok) throw new ApiError(data?.error ?? "Erro inesperado.", res.status, data?.fields);
  return data as T;
}

export const apiGet = <T,>(url: string) => request<T>(url);
export const apiJson = <T,>(url: string, body: unknown) =>
  request<T>(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
export const apiForm = <T,>(url: string, form: FormData) => request<T>(url, { method: "POST", body: form });

/* ---------- Tipos ---------- */
export interface DocItem {
  id: number;
  section: string;
  title: string;
  description: string | null;
  url: string | null;
  is_file: boolean;
  file_name: string | null;
  file_size: number | null;
  sort_order: number;
  updated_at: string;
}

export interface NewsItem {
  id: number;
  title: string;
  category: string;
  excerpt: string | null;
  image: string | null;
  link_url: string | null;
  has_content: boolean;
  published_at: string;
  content?: string | null;
  // somente admin
  status?: "draft" | "published";
  image_url?: string | null;
  has_upload?: boolean;
  scheduled?: boolean;
  updated_at?: string;
}

export const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
/** "2026-03-27 09:00:00" -> "27 Mar 2026" (mesmo formato já usado no site) */
export const formatNewsDate = (s: string) => {
  const [y, m, d] = s.slice(0, 10).split("-");
  return `${d} ${MONTHS[Number(m) - 1]} ${y}`;
};

export const formatBytes = (n: number | null) =>
  n == null ? "" : n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;
