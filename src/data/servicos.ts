import { Landmark, FileText, CalendarDays, MessagesSquare, Users, Building2, type LucideIcon } from "lucide-react";

export type Servico = {
  slug: string;
  icon: LucideIcon;
  title: string;
  description: string;
  /** Texto de abertura da página do serviço. */
  resumo: string;
  pontos: string[];
  /** Página relacionada e rótulo do botão. */
  link: string;
  linkLabel: string;
};

export const SERVICOS: Servico[] = [
  {
    slug: "representacao-sindical",
    icon: Landmark,
    title: "Representação Sindical",
    description:
      "Defesa dos interesses das empresas do comércio de bens e serviços de Santa Cruz do Capibaribe perante o poder público, entidades e a sociedade.",
    resumo:
      "O Sindilojas é a voz institucional das empresas do comércio de bens e serviços do município. Representa a categoria econômica em debates, negociações e demandas que afetam o dia a dia do empresário.",
    pontos: [
      "Representação da categoria perante o poder público e demais entidades.",
      "Defesa dos interesses coletivos das empresas da base territorial.",
      "Participação em pautas que impactam o comércio local.",
    ],
    link: "/quem-somos",
    linkLabel: "Conheça o sindicato",
  },
  {
    slug: "convencao-coletiva",
    icon: FileText,
    title: "Convenção Coletiva de Trabalho",
    description:
      "Negociação da Convenção Coletiva com a representação dos trabalhadores do comércio, definindo regras de jornada, pisos e benefícios.",
    resumo:
      "A Convenção Coletiva de Trabalho é o instrumento negociado entre o sindicato patronal e a representação dos trabalhadores. O Sindilojas conduz essa negociação pela categoria do comércio de Santa Cruz do Capibaribe.",
    pontos: [
      "Negociação das condições de trabalho aplicáveis à categoria.",
      "Esclarecimento às empresas sobre as cláusulas em vigor.",
      "Publicação dos documentos na página de Convenção Coletiva.",
    ],
    link: "/convencao-coletiva",
    linkLabel: "Ver Convenção Coletiva",
  },
  {
    slug: "feriados-e-dia-do-comerciario",
    icon: CalendarDays,
    title: "Feriados e Dia do Comerciário",
    description:
      "Orientação sobre o funcionamento do comércio em feriados, domingos e no Dia do Comerciário, conforme a Convenção Coletiva vigente.",
    resumo:
      "O funcionamento do comércio em feriados e domingos segue o que estabelece a Convenção Coletiva vigente. O sindicato orienta as empresas e divulga o calendário para facilitar o planejamento.",
    pontos: [
      "Calendário de feriados nacionais e estaduais.",
      "Orientação sobre regras de funcionamento da categoria.",
      "Comunicados do sindicato sobre datas especiais, como o Dia do Comerciário.",
    ],
    link: "/feriados",
    linkLabel: "Ver calendário de feriados",
  },
  {
    slug: "orientacao-as-empresas",
    icon: MessagesSquare,
    title: "Orientação às Empresas",
    description:
      "Atendimento a empresários e contadores para esclarecer dúvidas sobre obrigações sindicais e cláusulas da Convenção Coletiva.",
    resumo:
      "Empresários e contadores podem procurar o sindicato para tirar dúvidas sobre a Convenção Coletiva e as obrigações sindicais da categoria.",
    pontos: [
      "Atendimento por telefone e e-mail.",
      "Esclarecimento de dúvidas de empresários e contadores.",
      "Atendimento presencial na sede, no Centro de Santa Cruz do Capibaribe.",
    ],
    link: "/contato",
    linkLabel: "Falar com o sindicato",
  },
  {
    slug: "fortalecimento-do-comercio-local",
    icon: Building2,
    title: "Fortalecimento do Comércio Local",
    description:
      "Atuação em favor do desenvolvimento do comércio e do polo de confecções de Santa Cruz do Capibaribe.",
    resumo:
      "Santa Cruz do Capibaribe é conhecida como um dos grandes polos de confecções do país. O sindicato atua para que o comércio da cidade tenha segurança, representatividade e espaço para crescer.",
    pontos: [
      "Atuação em favor do desenvolvimento do comércio do município.",
      "Articulação em favor do comércio e do polo de confecções do município.",
      "Valorização das empresas e dos trabalhadores da categoria.",
    ],
    link: "/quem-somos",
    linkLabel: "Conheça o sindicato",
  },
  {
    slug: "associe-se",
    icon: Users,
    title: "Associe-se",
    description:
      "Empresas associadas participam das decisões da categoria e contam com o apoio direto do sindicato.",
    resumo:
      "Quanto mais empresas participam, mais forte é a representação do comércio. Para saber como se associar, fale diretamente com a sede do sindicato.",
    pontos: [
      "Participação nas decisões da categoria.",
      "Apoio direto do sindicato às empresas associadas.",
      "Informações sobre condições e documentação pelo telefone ou e-mail da sede.",
    ],
    link: "/associar-se",
    linkLabel: "Como me associar",
  },
];
