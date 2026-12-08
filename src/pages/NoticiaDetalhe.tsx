import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import { fetchNewsBySlug } from "@/lib/newsApi";
import { formatDate } from "@/lib/news";

const NoticiaDetalhe = () => {
  const { slug = "" } = useParams();
  const { data: news, isLoading, error } = useQuery({
    queryKey: ["news", slug],
    queryFn: () => fetchNewsBySlug(slug),
  });

  useEffect(() => {
    if (news) document.title = `${news.title} | Sindilojas Santa Cruz do Capibaribe`;
  }, [news]);

  if (isLoading) {
    return (
      <PageLayout title="Notícia">
        <div className="container py-20 text-sm text-muted-foreground">Carregando…</div>
      </PageLayout>
    );
  }

  if (error || !news) {
    return (
      <PageLayout title="Notícia não encontrada">
        <div className="container py-16">
          <p className="text-muted-foreground">Esta notícia não existe ou não está mais disponível.</p>
          <Link to="/noticias" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-accent">
            <ArrowLeft className="h-4 w-4" /> Ver todas as notícias
          </Link>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout eyebrow={news.category} title={news.title} subtitle={news.summary}>
      <article className="py-12 md:py-16">
        <div className="container max-w-3xl">
          <time dateTime={news.published_at} className="mono text-xs uppercase tracking-widest text-muted-foreground">
            Publicado em {formatDate(news.published_at)}
          </time>
          {news.cover_url && <img src={news.cover_url} alt="" className="mt-6 w-full border border-border object-cover" />}
          <div className="mt-8 space-y-5 text-base leading-relaxed text-foreground">
            {news.content
              .split(/\n{2,}/)
              .filter((p) => p.trim())
              .map((p, i) => (
                <p key={i} className="whitespace-pre-line">
                  {p}
                </p>
              ))}
          </div>
          <Link to="/noticias" className="mono mt-12 inline-flex items-center gap-2 border-t-2 border-ink pt-5 text-xs uppercase tracking-widest text-muted-foreground hover:text-primary">
            <ArrowLeft className="h-4 w-4" /> Todas as notícias
          </Link>
        </div>
      </article>
    </PageLayout>
  );
};

export default NoticiaDetalhe;
