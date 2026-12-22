import { Link } from "react-router-dom";
import type { NewsItem } from "@/lib/api";

/** Notícia com texto próprio abre a página interna; só com link externo abre o link; senão é um cartão simples. */
const NewsLink = ({ item, className, children }: { item: NewsItem; className?: string; children: React.ReactNode }) => {
  if (item.has_content) return <Link to={`/noticias/${item.id}`} className={className}>{children}</Link>;
  if (item.link_url)
    return (
      <a href={item.link_url} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  return <div className={className}>{children}</div>;
};

export default NewsLink;
