import type { News } from "@/lib/news";
import { SINDICATO } from "@/data/sindicato";

/**
 * Notícias fixas do site. Por enquanto são as ÚNICAS exibidas (lista, home e página da notícia),
 * sem depender do Supabase: para publicar uma nova, acrescente um item aqui (e a imagem em public/imagens/noticias).
 * Para voltar às notícias cadastradas no painel (/admin/noticias), defina VITE_NOTICIAS_DO_BANCO=true no .env;
 * a mesma notícia está em supabase/migrations/002_noticia_feriados_novembro.sql para ir ao banco nessa hora.
 */
export const NOTICIAS_INICIAIS: News[] = [
  {
    id: "inicial-feriados-novembro-2026",
    title: "Sindilojas orienta sobre o funcionamento do comércio nos feriados de novembro",
    slug: "sindilojas-orienta-sobre-o-funcionamento-do-comercio-nos-feriados-de-novembro",
    summary:
      "O Sindilojas informou aos empresários e comerciantes como fica o funcionamento das empresas nos feriados nacionais de 15 de novembro (Proclamação da República) e 20 de novembro (Dia da Consciência Negra): abertura negociável, mediante autorização prévia junto ao Sindilojas e ao Sindecom.",
    content: [
      "O Sindilojas, Sindicato das Empresas do Comércio de Bens e Serviços de Santa Cruz do Capibaribe, divulgou um informativo aos empresários e comerciantes com as orientações sobre o funcionamento das empresas nos feriados de novembro. O comunicado foi publicado nas redes sociais do sindicato e traz a marca do Sindilojas e também a do Sindecom, o Sindicato dos Empregados no Comércio de Bens e Serviços dos Municípios de Santa Cruz do Capibaribe, Toritama e Surubim.",
      "O informativo trata de dois feriados nacionais. Em 15 de novembro, data da Proclamação da República, o funcionamento do comércio é negociável, mediante autorização prévia junto ao Sindilojas e ao Sindecom.",
      "A mesma orientação vale para 20 de novembro, Dia da Consciência Negra. Também feriado nacional, a data tem funcionamento negociável, mediante autorização prévia junto aos dois sindicatos.",
      "O Sindilojas reforça a importância de que os empregadores solicitem a autorização com antecedência, garantindo o cumprimento das normas trabalhistas e das convenções coletivas.",
      `O sindicato atende pelo telefone ${SINDICATO.telefone} e pelo e-mail ${SINDICATO.email}. A página Domingos e Feriados deste site reúne o calendário de feriados e o formulário para solicitar abertura.`,
    ].join("\n\n"),
    cover_url: "/imagens/noticias/informativo-feriados-novembro-2026.jpg",
    category: "Domingos e Feriados",
    status: "published",
    published_at: "2026-11-12T09:00:00-03:00",
    created_at: "2026-11-12T09:00:00-03:00",
    updated_at: "2026-11-12T09:00:00-03:00",
  },
];
