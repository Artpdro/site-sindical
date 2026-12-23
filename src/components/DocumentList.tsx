import { Download, FileText } from "lucide-react";
import { EmptyState } from "@/components/PageLayout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSectionDocuments } from "@/hooks/use-documents";
import { formatBytes, type DocumentSection } from "@/lib/documents";

/** Lista de documentos de uma seção, alimentada pelo painel administrativo. */
const DocumentList = ({ section, emptyTitle }: { section: DocumentSection; emptyTitle: string }) => {
  const { data, isLoading, error } = useSectionDocuments(section);

  if (isLoading) return <div className="space-y-3">{[0, 1].map((i) => <Skeleton key={i} className="h-20 w-full" />)}</div>;
  if (error) return <EmptyState title="Não foi possível carregar os documentos" description="Tente novamente em alguns instantes." />;
  if (!data || data.length === 0) return <EmptyState title={emptyTitle} description="Os documentos serão disponibilizados em breve." />;

  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.id} className="flex flex-col gap-3 border border-border bg-card p-4 shadow-card sm:flex-row sm:items-center">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-primary/10 text-primary"><FileText className="h-5 w-5" /></div>
          <div className="flex-1">
            <h3 className="font-display text-sm font-semibold text-card-foreground">{d.title}</h3>
            {(d.description || d.file_size) && (
              <p className="text-xs text-muted-foreground">{[d.description, formatBytes(d.file_size)].filter(Boolean).join(" – ")}</p>
            )}
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" asChild><a href={d.file_url} target="_blank" rel="noopener noreferrer">Visualizar</a></Button>
            <Button size="sm" asChild><a href={d.file_url} download={d.file_name ?? undefined} target="_blank" rel="noopener noreferrer"><Download className="mr-1.5 h-4 w-4" />Baixar</a></Button>
          </div>
        </li>
      ))}
    </ul>
  );
};

export default DocumentList;
