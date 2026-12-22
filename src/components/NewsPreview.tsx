import { Link } from "react-router-dom";
import { ArrowRight, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import NewsLink from "@/components/NewsLink";
import { useNews } from "@/hooks/use-content";
import { formatNewsDate } from "@/lib/api";

const NewsPreview = () => {
  const { data: news } = useNews(3);
  if (!news || news.length === 0) return null;
  return (
    <section className="bg-background py-16 md:py-24">
      <div className="container">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground md:text-3xl">
              Últimas Notícias
            </h2>
            <p className="mt-2 text-sm text-muted-foreground md:text-base">
              Fique por dentro das novidades do sindicato e do comércio.
            </p>
          </div>
          <Button variant="ghost" className="hidden md:inline-flex" asChild>
            <Link to="/noticias">
              Ver todas
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {news.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="flex"
            >
              <NewsLink
                item={item}
                className="group flex w-full flex-col border border-border bg-card overflow-hidden shadow-card transition-all duration-200 hover:shadow-card-hover hover:border-primary/30"
              >
                {item.image && (
                  <div className="aspect-[4/3] overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-6">
                  <span className="mb-2 w-fit bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                    {item.category}
                  </span>
                  <h3 className="font-display text-base font-semibold leading-snug text-card-foreground line-clamp-2">
                    {item.title}
                  </h3>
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

        <div className="mt-8 text-center md:hidden">
          <Button variant="outline" asChild>
            <Link to="/noticias">
              Ver todas as notícias
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default NewsPreview;
