/**
 * Cliente da API PHP (public/api). Mesmo domínio do site: a sessão do admin vai em cookie
 * HttpOnly e toda requisição que altera dados leva o token CSRF.
 */
export class ApiError extends Error {
  constructor(message: string, public status: number, public code?: string) {
    super(message);
  }
}

let csrf = "";
export const setCsrf = (t: string) => { csrf = t; };

async function request<T>(path: string, init: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, { credentials: "same-origin", ...init });
  } catch {
    throw new ApiError("Sem conexão com o servidor.", 0, "network");
  }
  let data: (T & { ok?: boolean; error?: string }) | null = null;
  try { data = await res.json(); } catch { /* resposta sem JSON (API indisponível) */ }
  if (!data) throw new ApiError("Servidor indisponível.", res.status || 502, "unavailable");
  if (!res.ok || data.ok === false) throw new ApiError(data.error || "Erro inesperado.", res.status, data.error);
  return data;
}

export const apiGet = <T>(path: string) => request<T>(path, { method: "GET", headers: { Accept: "application/json" } });

/** POST com JSON ou FormData (upload). */
export function apiPost<T>(path: string, body: unknown): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json", "X-CSRF-Token": csrf };
  let payload: BodyInit;
  if (body instanceof FormData) {
    payload = body;
  } else {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body ?? {});
  }
  return request<T>(path, { method: "POST", headers, body: payload });
}
