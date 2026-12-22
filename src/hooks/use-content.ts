import { useQuery } from "@tanstack/react-query";
import { apiGet, DocItem, NewsItem } from "@/lib/api";

/** Documentos publicados de uma seção do site (atualiza sozinho quando o admin publica). */
export const useDocuments = (section: string) =>
  useQuery({
    queryKey: ["documents", section],
    queryFn: () => apiGet<{ items: DocItem[] }>(`/api/documents.php?section=${encodeURIComponent(section)}`).then((r) => r.items),
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });

export const useNews = (limit?: number) =>
  useQuery({
    queryKey: ["news", limit ?? "all"],
    queryFn: () => apiGet<{ items: NewsItem[] }>(`/api/news.php${limit ? `?limit=${limit}` : ""}`).then((r) => r.items),
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });

export const useNewsItem = (id: number) =>
  useQuery({
    queryKey: ["news-item", id],
    queryFn: () => apiGet<{ item: NewsItem }>(`/api/news.php?id=${id}`).then((r) => r.item),
    enabled: Number.isFinite(id) && id > 0,
    retry: false,
  });
