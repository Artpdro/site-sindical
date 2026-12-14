import { Link } from "react-router-dom";
import { ArrowRight, CalendarCheck } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Situacao = "fechado" | "negociavel" | "facultativo" | "confirmar";

/** Situação de cada data, conforme a relação informada pelo sindicato (ficha de 08/12/2026). */
const SITUACAO: Record<Situacao, { label: string; detalhe?: string; className: string }> = {
  fechado: { label: "Fechado", detalhe: "sem negociação", className: "border-ink bg-ink text-primary-foreground" },
  negociavel: { label: "Negociável", detalhe: "abertura com autorização", className: "border-brass bg-brass/15 text-ink" },
  facultativo: { label: "Ponto facultativo", className: "border-border bg-secondary text-foreground" },
  confirmar: { label: "A confirmar", className: "border-dashed border-border bg-card text-muted-foreground" },
};

type Feriado = {
  /** dd/mm de 2026 */
  data: string;
  nome: string;
  situacao: Situacao;
  /** Estadual, Municipal ou Categoria (omitido para feriados nacionais) */
  tipo?: string;
  obs?: string;
  destaque?: boolean;
};

const feriados: Feriado[] = [
  { data: "01/01", nome: "Confraternização Universal", situacao: "fechado" },
  { data: "16/02", nome: "Carnaval", situacao: "facultativo" },
  { data: "17/02", nome: "Carnaval", situacao: "facultativo" },
  { data: "18/02", nome: "Quarta-feira de Cinzas", situacao: "facultativo", obs: "até as 14h" },
  { data: "06/03", nome: "Carta Magna de Pernambuco", situacao: "negociavel", tipo: "Estadual" },
  { data: "03/04", nome: "Sexta-feira Santa", situacao: "fechado" },
  { data: "21/04", nome: "Tiradentes", situacao: "negociavel" },
  { data: "01/05", nome: "Dia do Trabalhador", situacao: "fechado" },
  { data: "04/06", nome: "Corpus Christi", situacao: "facultativo" },
  { data: "24/06", nome: "São João", situacao: "negociavel" },
  { data: "03/08", nome: "Dia do Comerciário", situacao: "fechado", tipo: "Categoria", obs: "1ª segunda-feira de agosto", destaque: true },
  { data: "07/09", nome: "Independência do Brasil", situacao: "negociavel" },
  { data: "29/09", nome: "Padroeiros de Santa Cruz do Capibaribe", situacao: "negociavel", tipo: "Municipal" },
  { data: "05/10", nome: "Aniversário da morte do Padre Zuzinha", situacao: "negociavel", tipo: "Municipal" },
  { data: "12/10", nome: "Nossa Senhora Aparecida", situacao: "negociavel" },
  { data: "19/10", nome: "Dia dos Mercadeiros", situacao: "confirmar", tipo: "Categoria", obs: "3ª segunda-feira de outubro", destaque: true },
  { data: "02/11", nome: "Dia de Finados", situacao: "negociavel" },
  { data: "15/11", nome: "Proclamação da República", situacao: "negociavel" },
  { data: "20/11", nome: "Dia da Consciência Negra", situacao: "negociavel" },
  { data: "25/12", nome: "Natal", situacao: "fechado" },
  { data: "29/12", nome: "Emancipação Política de Santa Cruz do Capibaribe", situacao: "negociavel", tipo: "Municipal" },
];

const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

const diaSemana = (data: string) => {
  const [d, m] = data.split("/").map(Number);
  const s = new Date(2026, m - 1, d).toLocaleDateString("pt-BR", { weekday: "long" });
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const porMes = MESES.map((mes, i) => ({
  mes,
  itens: feriados.filter((f) => Number(f.data.split("/")[1]) === i + 1),
})).filter((g) => g.itens.length > 0);

const DomingosFeriados = () => (
  <PageLayout
    eyebrow="Funcionamento do comércio"
    title="Domingos e Feriados"
    subtitle="Calendário de feriados e solicitação de abertura do comércio em domingos e feriados, conforme a Convenção Coletiva vigente."
  >
    <section className="py-14 md:py-20">
      <div className="container max-w-3xl space-y-12">
        <div className="flex flex-col gap-5 border-2 border-ink bg-card p-6 shadow-card md:flex-row md:items-center md:justify-between md:p-8">
          <div className="flex items-start gap-4">
            <CalendarCheck className="mt-1 h-8 w-8 shrink-0 text-accent" />
            <div>
              <h2 className="font-display text-xl font-bold text-ink">Solicitar abertura em domingos e feriados</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Empresas do comércio podem enviar a solicitação por aqui; o pedido chega por e-mail ao sindicato.
              </p>
            </div>
          </div>
          <Button className="shrink-0 rounded-none bg-ink hover:bg-primary" asChild>
            <Link to="/domingos-e-feriados/solicitar">
              Solicitar abertura <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold text-ink">Calendário 2026</h2>
          <div className="mt-4 divide-y divide-border border border-border bg-card shadow-card">
            {porMes.map(({ mes, itens }) => (
              <div key={mes}>
                <p className="eyebrow bg-secondary px-4 py-2 text-muted-foreground">{mes}</p>
                <ul className="divide-y divide-border">
                  {itens.map((f) => {
                    const s = SITUACAO[f.situacao];
                    const detalhe = [f.tipo, f.obs].filter(Boolean).join(" · ");
                    return (
                      <li
                        key={f.data + f.nome}
                        className={cn("flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:gap-5", f.destaque && "bg-brass/10")}
                      >
                        <div className="flex items-baseline gap-3 sm:w-44 sm:shrink-0">
                          <span className="font-display text-xl font-bold text-primary">{f.data}</span>
                          <span className="text-sm text-muted-foreground">{diaSemana(f.data)}</span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-foreground">{f.nome}</p>
                          {detalhe && <p className="mt-0.5 text-xs text-muted-foreground">{detalhe}</p>}
                        </div>
                        <span className={cn("inline-flex shrink-0 flex-wrap items-center gap-x-1 self-start border px-3 py-1 text-xs font-semibold sm:self-center", s.className)}>
                          {s.label}
                          {s.detalhe && <span className="font-normal opacity-85">· {s.detalhe}</span>}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            Nos dias negociáveis, a empresa só pode abrir com autorização prévia do Sindilojas e do Sindecom, conforme a Convenção
            Coletiva (cláusula 39). Calendário informado pelo sindicato.
          </p>
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold text-ink">Dia do Comerciário</h2>
          <div className="mt-4 border border-l-4 border-border border-l-brass bg-card p-6 shadow-card md:p-8">
            <p className="eyebrow text-accent">Em 2026 · Santa Cruz do Capibaribe</p>
            <p className="mt-2 font-display text-2xl font-bold text-ink md:text-3xl">Segunda-feira, 03 de agosto</p>
            <p className="mt-1 text-sm text-muted-foreground">Primeira segunda-feira de agosto</p>

            <dl className="mt-6 space-y-5 text-sm leading-relaxed">
              <div>
                <dt className="font-semibold text-ink">Funcionamento</dt>
                <dd className="mt-1 text-muted-foreground">
                  Fechado, sem negociação. O empregado comerciário fica dispensado de qualquer atividade neste dia, e a data está entre as
                  excluídas da autorização de abertura.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Previsão</dt>
                <dd className="mt-1 text-muted-foreground">
                  Convenção Coletiva de Trabalho 2026/2027: cláusula 38 (Dia do Comerciário) e cláusula 39, parágrafo primeiro.{" "}
                  <Link to="/convencao-coletiva" className="font-medium text-accent underline underline-offset-4 hover:text-primary">
                    Ver a Convenção Coletiva
                  </Link>
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Data nacional</dt>
                <dd className="mt-1 text-muted-foreground">
                  A Lei nº 12.790/2013 (art. 7º) institui o Dia do Comerciário em 30 de outubro, data que lembra a mobilização dos
                  comerciários, em 1932, por jornada menor e descanso aos domingos. Em Santa Cruz do Capibaribe, a data da folga é a definida
                  na Convenção Coletiva.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  </PageLayout>
);
export default DomingosFeriados;
