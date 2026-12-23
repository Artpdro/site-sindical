import { useQuery } from "@tanstack/react-query";
import { fetchDocuments } from "@/lib/documentsApi";
import type { DocumentSection } from "@/lib/documents";

/** Documentos de uma seção do site (atualiza ao voltar para a aba do navegador). */
export const useSectionDocuments = (section: DocumentSection) =>
  useQuery({ queryKey: ["documents", section], queryFn: () => fetchDocuments(section), staleTime: 30_000, refetchOnWindowFocus: true });
