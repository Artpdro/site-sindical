import { apiGet, apiPost, ApiError } from "@/lib/api";
import type { News } from "@/lib/news";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

const fail = (e: unknown, fallback: string): never => {
  throw new Error(e instanceof ApiError && e.status > 0 && e.status < 500 ? e.message : fallback);
};

/** Envia a imagem de capa e devolve o endereço público dela. */
export async function uploadCover(file: File): Promise<string> {
  if (!ALLOWED.includes(file.type)) throw new Error("Formato inválido. Use JPG, PNG ou WebP.");
  if (file.size > MAX_BYTES) throw new Error("A imagem deve ter no máximo 5 MB.");
  const fd = new FormData();
  fd.append("image", file);
  try {
    return (await apiPost<{ url: string }>("/api/news.php?action=cover", fd)).url;
  } catch (e) { return fail(e, "Falha ao enviar a imagem."); }
}

export async function listAdminNews(): Promise<News[]> {
  try {
    return (await apiGet<{ items: News[] }>("/api/news.php?admin=1")).items;
  } catch (e) { return fail(e, "Não foi possível carregar as notícias."); }
}

export async function getAdminNews(id: string): Promise<News | null> {
  try {
    return (await apiGet<{ item: News | null }>(`/api/news.php?admin=1&id=${encodeURIComponent(id)}`)).item;
  } catch (e) { return fail(e, "Não foi possível carregar a notícia."); }
}

export type NewsInput = Pick<News, "title" | "summary" | "content" | "category" | "status" | "cover_url" | "published_at">;

export async function saveNews(id: string | null, input: NewsInput): Promise<void> {
  try {
    await apiPost(`/api/news.php?action=${id ? "update" : "create"}`, id ? { id, ...input } : input);
  } catch (e) { fail(e, "Não foi possível salvar a notícia."); }
}

export async function setNewsStatus(id: string, status: News["status"]): Promise<void> {
  try {
    await apiPost("/api/news.php?action=status", { id, status });
  } catch (e) { fail(e, "Não foi possível alterar o status."); }
}

/** Exclui a notícia; o servidor também apaga a capa se ela foi enviada pelo painel. */
export async function deleteNews(id: string): Promise<void> {
  try {
    await apiPost("/api/news.php?action=delete", { id });
  } catch (e) { fail(e, "Não foi possível excluir a notícia."); }
}
