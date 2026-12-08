import { useQuery } from "@tanstack/react-query";
import { Newspaper } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import NewsCard from "@/components/NewsCard";
import { fetchPublishedNews } from "@/lib/newsApi";

const Noticias = () => {
  const { data, isLoading, error } = useQuery({ queryKey: ["news"], queryFn: () => fetchPublishedNews() });

  return (
    <PageLayout eyebrow="Informativo" title="Notícias" subtitle="Comunicados e novidades do Sindilojas Santa Cruz do Capibaribe.">
      <section className="py-14 md:py-20">
        <div className="container">
          {isLoading && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-80 animate-pulse border border-border bg-secondary" />
              ))}
            </div>
          )}

          {error && (
            <p role="alert" className="border border-destructive/40 bg-destructive/5 p-6 text-sm text-destructive">
              Não foi possível carregar as notícias agora. Tente novamente em instantes.
            </p>
          )}

          {!isLoading && !error && data && data.length === 0 && (
            <div className="mx-auto max-w-xl border border-dashed border-border bg-card p-10 text-center">
              <Newspaper className="mx-auto h-8 w-8 text-accent" />
              <h2 className="mt-4 font-display text-xl font-semibold text-primary">Nenhuma notícia publicada</h2>
              <p className="mt-2 text-sm text-muted-foreground">As novidades do sindicato aparecerão aqui.</p>
            </div>
          )}

          {data && data.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {data.map((n) => (
                <NewsCard key={n.id} news={n} />
              ))}
            </div>
          )}
        </div>
      </section>
    </PageLayout>
  );
};

export default Noticias;
