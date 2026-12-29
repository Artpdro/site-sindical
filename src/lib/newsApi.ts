import { apiGet } from "@/lib/api";
import type { News } from "@/lib/news";
import { noticiasEstaticas } from "@/data/noticias";

const limitar = (list: News[], limit?: number) => (limit ? list.slice(0, limit) : list);

/**
 * Notícias publicadas vindas do banco (a API só devolve as publicadas e já no horário).
 * O conteúdo estático (src/data/noticias.ts) só é usado como contingência, quando a API não responde.
 * Assim, o que o admin exclui no painel não reaparece no site.
 */
export async function fetchPublishedNews(limit?: number): Promise<News[]> {
  try {
    const r = await apiGet<{ items: News[] }>(`/api/news.php${limit ? `?limit=${limit}` : ""}`);
    return r.items;
  } catch {
    return limitar(noticiasEstaticas, limit);
  }
}

export async function fetchNewsBySlug(slug: string): Promise<News | null> {
  try {
    const r = await apiGet<{ item: News | null }>(`/api/news.php?slug=${encodeURIComponent(slug)}`);
    return r.item;
  } catch {
    return noticiasEstaticas.find((n) => n.slug === slug) ?? null;
  }
}
