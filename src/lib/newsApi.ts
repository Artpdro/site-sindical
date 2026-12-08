import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import type { News } from "@/lib/news";
import { NOTICIAS_INICIAIS } from "@/data/noticiasIniciais";

/**
 * Por enquanto o site exibe apenas as notícias fixas de src/data/noticiasIniciais.ts.
 * Para voltar a exibir as notícias cadastradas no painel (Supabase), defina VITE_NOTICIAS_DO_BANCO=true no .env.
 */
export const NOTICIAS_DO_BANCO = import.meta.env.VITE_NOTICIAS_DO_BANCO === "true" && isSupabaseConfigured;

/** Notícias fixas já publicadas, da mais nova para a mais antiga. */
const iniciais = (limit?: number) =>
  NOTICIAS_INICIAIS.filter((n) => n.status === "published" && Date.parse(n.published_at) <= Date.now())
    .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at))
    .slice(0, limit);

/** Notícias publicadas (a RLS garante que visitantes só vejam publicadas e já liberadas). */
export async function fetchPublishedNews(limit?: number): Promise<News[]> {
  if (!NOTICIAS_DO_BANCO) return iniciais(limit);
  let q = supabase
    .from("news")
    .select("*")
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false });
  if (limit) q = q.limit(limit);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as News[];
}

export async function fetchNewsBySlug(slug: string): Promise<News | null> {
  if (!NOTICIAS_DO_BANCO) return iniciais().find((n) => n.slug === slug) ?? null;
  const { data, error } = await supabase.from("news").select("*").eq("slug", slug).eq("status", "published").maybeSingle();
  if (error) throw error;
  return (data as News | null) ?? null;
}
