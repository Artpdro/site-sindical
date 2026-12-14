-- Notícia: orientações do Sindilojas sobre os feriados de novembro (informativo com capa).
-- Execute no SQL Editor do Supabase, depois do 001_init.sql. Pode rodar mais de uma vez:
-- se a notícia já existir (mesmo endereço/slug), nada é alterado.
-- Depois de inserida, ela pode ser editada ou excluída normalmente em /admin/noticias.
-- A imagem de capa fica no próprio site (public/imagens/noticias).

insert into public.news (title, slug, summary, content, cover_url, category, status, published_at)
values (
  'Sindilojas orienta sobre o funcionamento do comércio nos feriados de novembro',
  'sindilojas-orienta-sobre-o-funcionamento-do-comercio-nos-feriados-de-novembro',
  'O Sindilojas informou aos empresários e comerciantes como fica o funcionamento das empresas nos feriados nacionais de 15 de novembro (Proclamação da República) e 20 de novembro (Dia da Consciência Negra): abertura negociável, mediante autorização prévia junto ao Sindilojas e ao Sindecom.',
  'O Sindilojas, Sindicato das Empresas do Comércio de Bens e Serviços de Santa Cruz do Capibaribe, divulgou um informativo aos empresários e comerciantes com as orientações sobre o funcionamento das empresas nos feriados de novembro. O comunicado foi publicado nas redes sociais do sindicato e traz a marca do Sindilojas e também a do Sindecom, o Sindicato dos Empregados no Comércio de Bens e Serviços dos Municípios de Santa Cruz do Capibaribe, Toritama e Surubim.

O informativo trata de dois feriados nacionais. Em 15 de novembro, data da Proclamação da República, o funcionamento do comércio é negociável, mediante autorização prévia junto ao Sindilojas e ao Sindecom.

A mesma orientação vale para 20 de novembro, Dia da Consciência Negra. Também feriado nacional, a data tem funcionamento negociável, mediante autorização prévia junto aos dois sindicatos.

O Sindilojas reforça a importância de que os empregadores solicitem a autorização com antecedência, garantindo o cumprimento das normas trabalhistas e das convenções coletivas.

O sindicato atende pelo telefone (81) 99606-5684 e pelo e-mail sindilojasscc@outlook.com. A página Domingos e Feriados deste site reúne o calendário de feriados e o formulário para solicitar abertura.',
  '/imagens/noticias/informativo-feriados-novembro-2026.jpg',
  'Domingos e Feriados',
  'published',
  '2026-11-12T09:00:00-03:00'
)
on conflict (slug) do nothing;
