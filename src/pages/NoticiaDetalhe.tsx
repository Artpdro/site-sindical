import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, ExternalLink, Loader2 } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useNewsItem } from "@/hooks/use-content";
import { formatNewsDate } from "@/lib/api";

const NoticiaDetalhe = () => {
  const { id } = useParams();
  const { data: item, isLoading, isError } = useNewsItem(Number(id));

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <section className="bg-background py-12 md:py-16">
          <div className="container max-w-3xl">
            <Button variant="ghost" size="sm" asChild className="-ml-3 mb-4">
              <Link to="/noticias">
                <ArrowLeft className="mr-1 h-4 w-4" /> Todas as notícias
              </Link>
            </Button>

            {isLoading && (
              <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Carregando...
              </div>
            )}
            {isError && (
              <div className="py-20 text-center">
                <h1 className="font-display text-2xl font-bold text-foreground">Notícia não encontrada</h1>
                <p className="mt-2 text-sm text-muted-foreground">Ela pode ter sido removida ou ainda não foi publicada.</p>
              </div>
            )}
            {item && (
              <article>
                <span className="bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{item.category}</span>
                <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight text-foreground md:text-4xl">{item.title}</h1>
                <div className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  {formatNewsDate(item.published_at)}
                </div>
                {item.image && (
                  <img src={item.image} alt={item.title} className="mt-6 w-full border border-border object-cover" />
                )}
                {/* Texto puro: parágrafos preservados, sem HTML (evita injeção de scripts) */}
                <div className="mt-6 space-y-4 text-base leading-relaxed text-foreground/90">
                  {(item.content ?? "")
                    .split(/\r?\n\s*\r?\n/)
                    .filter((p) => p.trim())
                    .map((p, i) => (
                      <p key={i} className="whitespace-pre-line">{p}</p>
                    ))}
                </div>
                {item.link_url && (
                  <Button variant="outline" className="mt-8" asChild>
                    <a href={item.link_url} target="_blank" rel="noopener noreferrer">
                      Ler mais <ExternalLink className="ml-2 h-3.5 w-3.5" />
                    </a>
                  </Button>
                )}
              </article>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default NoticiaDetalhe;
