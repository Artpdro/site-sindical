import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import type { News } from "@/lib/news";
import { noticiasEstaticas } from "@/data/noticias";

const byDateDesc = (a: News, b: News) => b.published_at.localeCompare(a.published_at);

/**
 * Notícias publicadas vindas do banco (RLS garante que visitantes só vejam publicadas).
 * O conteúdo estático (src/data/noticias.ts) só é usado como contingência: sem Supabase configurado
 * ou se o banco estiver indisponível. Assim, o que o admin exclui no painel não reaparece.
 */
export async function fetchPublishedNews(limit?: number): Promise<News[]> {
  if (!isSupabaseConfigured) return limitar(noticiasEstaticas, limit);
  const { data, error } = await supabase
    .from("news")
    .select("*")
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false });
  if (error) return limitar(noticiasEstaticas, limit);
  return limitar(((data ?? []) as News[]).sort(byDateDesc), limit);
}

const limitar = (list: News[], limit?: number) => (limit ? list.slice(0, limit) : list);

export async function fetchNewsBySlug(slug: string): Promise<News | null> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from("news").select("*").eq("slug", slug).eq("status", "published").maybeSingle();
    if (!error) return (data as News | null) ?? null;
  }
  return noticiasEstaticas.find((n) => n.slug === slug) ?? null;
}
