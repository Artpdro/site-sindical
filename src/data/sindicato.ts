/**
 * Dados institucionais do Sindilojas Santa Cruz do Capibaribe.
 * Fonte: cadastro público do CNPJ 11.867.031/0001-60 e comunicados públicos do sindicato.
 * Centralize aqui qualquer atualização de contato/endereço — todo o site lê deste arquivo.
 */
export const SINDICATO = {
  sigla: "SINDILOJAS",
  nomeCurto: "Sindilojas Santa Cruz do Capibaribe",
  razaoSocial:
    "Sindicato das Empresas do Comércio de Bens e Serviços de Santa Cruz do Capibaribe – PE",
  cnpj: "11.867.031/0001-60",
  fundacao: "16/04/2010",
  anoFundacao: 2010,
  baseTerritorial: "Santa Cruz do Capibaribe – PE",
  categoria: "Sindicato patronal do comércio de bens e serviços",

  endereco: {
    logradouro: "Rua Júlia Aragão, 249",
    bairro: "Centro",
    cidade: "Santa Cruz do Capibaribe",
    uf: "PE",
  },

  telefone: "(81) 3731-2850",
  telefoneHref: "tel:+558137312850",
  email: "sindcomscc@yahoo.com.br",
} as const;

export const ENDERECO_COMPLETO = `${SINDICATO.endereco.logradouro}, ${SINDICATO.endereco.bairro}, ${SINDICATO.endereco.cidade} – ${SINDICATO.endereco.uf}`;

const mapsQuery = encodeURIComponent(
  `${SINDICATO.endereco.logradouro}, ${SINDICATO.endereco.bairro}, ${SINDICATO.endereco.cidade} - ${SINDICATO.endereco.uf}, Brasil`,
);

/** URL de incorporação do Google Maps (não exige chave de API). */
export const MAPA_EMBED_URL = `https://maps.google.com/maps?q=${mapsQuery}&z=17&hl=pt-BR&output=embed`;
/** Link para abrir a rota no Google Maps. */
export const MAPA_LINK_URL = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

export const NAV_LINKS = [
  { label: "Início", path: "/" },
  { label: "O Sindicato", path: "/quem-somos" },
  { label: "Serviços", path: "/servicos" },
  { label: "Convenção Coletiva", path: "/convencao-coletiva" },
  { label: "Feriados", path: "/feriados" },
  { label: "Diretoria", path: "/diretoria" },
  { label: "Contato", path: "/contato" },
];

export const LINKS_UTEIS = [
  { name: "Fecomércio PE", url: "https://www.fecomercio-pe.com.br/" },
  { name: "Sesc PE", url: "https://www.sescpe.org.br/" },
  { name: "Senac PE", url: "https://www.pe.senac.br/" },
  { name: "CNC – Confederação Nacional do Comércio", url: "https://www.portaldocomercio.org.br/" },
  { name: "Mediador – Convenções Coletivas (MTE)", url: "https://www3.mte.gov.br/sistemas/mediador/ConsultarInstColetivo" },
];
