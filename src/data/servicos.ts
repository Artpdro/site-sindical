import { Landmark, FileText, CalendarDays, MessagesSquare, Users, Building2, type LucideIcon } from "lucide-react";

export type Servico = {
  icon: LucideIcon;
  title: string;
  description: string;
  link: string;
};

export const SERVICOS: Servico[] = [
  {
    icon: Landmark,
    title: "Representação Sindical",
    description:
      "Defesa dos interesses das empresas do comércio de bens e serviços de Santa Cruz do Capibaribe perante o poder público, entidades e a sociedade.",
    link: "/quem-somos",
  },
  {
    icon: FileText,
    title: "Convenção Coletiva de Trabalho",
    description:
      "Negociação da Convenção Coletiva com a representação dos trabalhadores do comércio, definindo regras de jornada, pisos e benefícios.",
    link: "/convencao-coletiva",
  },
  {
    icon: CalendarDays,
    title: "Feriados e Dia do Comerciário",
    description:
      "Orientação sobre o funcionamento do comércio em feriados, domingos e no Dia do Comerciário, conforme a Convenção Coletiva vigente.",
    link: "/feriados",
  },
  {
    icon: MessagesSquare,
    title: "Orientação às Empresas",
    description:
      "Atendimento a empresários e contadores para esclarecer dúvidas sobre obrigações sindicais e cláusulas da Convenção Coletiva.",
    link: "/contato",
  },
  {
    icon: Building2,
    title: "Fortalecimento do Comércio Local",
    description:
      "Atuação em favor do desenvolvimento do comércio e do polo de confecções de Santa Cruz do Capibaribe.",
    link: "/quem-somos",
  },
  {
    icon: Users,
    title: "Associe-se",
    description:
      "Empresas associadas participam das decisões da categoria e contam com o apoio direto do sindicato.",
    link: "/associar-se",
  },
];
