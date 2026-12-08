import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import ChevronMark from "@/components/ChevronMark";
import { formatDate, type News } from "@/lib/news";

/** Cartão de notícia (capa, categoria, data, título e resumo). */
const NewsCard = ({ news }: { news: News }) => (
  <Link
    to={`/noticias/${news.slug}`}
    className="group flex h-full flex-col border border-border bg-card shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
  >
    <div className="relative aspect-[16/10] overflow-hidden bg-primary">
      {news.cover_url ? (
        <img
          src={news.cover_url}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <ChevronMark className="absolute -right-6 -top-4 h-[130%] text-white/15" />
      )}
      <span className="mono absolute left-0 top-4 bg-ink px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-primary-foreground">
        {news.category}
      </span>
    </div>
    <div className="flex flex-1 flex-col p-6">
      <time dateTime={news.published_at} className="mono text-xs text-muted-foreground">
        {formatDate(news.published_at)}
      </time>
      <h3 className="mt-2 font-display text-xl font-bold leading-snug text-ink">{news.title}</h3>
      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">{news.summary}</p>
      <span className="mono mt-5 inline-flex items-center gap-1 text-xs uppercase tracking-widest text-accent">
        Ler notícia <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </div>
  </Link>
);

export default NewsCard;
