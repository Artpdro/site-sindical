import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { Calendar, Loader2 } from "lucide-react";
import NewsLink from "@/components/NewsLink";
import { useNews } from "@/hooks/use-content";
import { formatNewsDate } from "@/lib/api";

const Noticias = () => {
  const { data: allNews, isLoading, isError, refetch } = useNews();
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <section className="bg-primary py-16 md:py-24">
          <div className="container">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-display text-3xl font-extrabold text-primary-foreground md:text-4xl"
            >
              Notícias
            </motion.h1>
            <p className="mt-4 max-w-2xl text-lg text-primary-foreground/80">
              Acompanhe as últimas novidades do SINDNORTE e do comércio regional.
            </p>
          </div>
        </section>

        <section className="bg-background py-16 md:py-24">
          <div className="container max-w-5xl">
            {isLoading && (
              <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Carregando notícias...
              </div>
            )}
            {isError && (
              <p className="py-16 text-center text-sm text-muted-foreground">
                Não foi possível carregar as notícias agora.{" "}
                <button className="font-medium text-primary underline" onClick={() => refetch()}>Tentar novamente</button>
              </p>
            )}
            {allNews && allNews.length === 0 && (
              <p className="py-16 text-center text-sm text-muted-foreground">Nenhuma notícia publicada no momento.</p>
            )}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {allNews?.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: Math.min(index, 8) * 0.06 }}
                  className="flex"
                >
                  <NewsLink
                    item={item}
                    className="group flex w-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-card transition-all duration-200 hover:shadow-card-hover hover:-translate-y-0.5"
                  >
                    {item.image && (
                      <div className="aspect-[4/3] overflow-hidden">
                        <img src={item.image} alt={item.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                      </div>
                    )}
                    <div className="bg-primary/5 px-6 py-3">
                      <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                        {item.category}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <h2 className="font-display text-base font-semibold leading-snug text-card-foreground line-clamp-2">
                        {item.title}
                      </h2>
                      <p className="mt-2 flex-1 text-sm text-muted-foreground line-clamp-3">
                        {item.excerpt}
                      </p>
                      <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatNewsDate(item.published_at)}
                      </div>
                    </div>
                  </NewsLink>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Noticias;
