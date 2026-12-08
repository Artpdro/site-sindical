import { Link } from "react-router-dom";
import { ArrowRight, CalendarCheck } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import { Button } from "@/components/ui/button";

type Feriado = { data: string; dia: string; nome: string; tipo: "Nacional" | "Estadual" };
const feriados: Feriado[] = [
  { data: "01/01", dia: "Quinta-feira", nome: "Confraternização Universal", tipo: "Nacional" },
  { data: "06/03", dia: "Sexta-feira", nome: "Data Magna de Pernambuco", tipo: "Estadual" },
  { data: "03/04", dia: "Sexta-feira", nome: "Paixão de Cristo", tipo: "Nacional" },
  { data: "21/04", dia: "Terça-feira", nome: "Tiradentes", tipo: "Nacional" },
  { data: "01/05", dia: "Sexta-feira", nome: "Dia do Trabalho", tipo: "Nacional" },
  { data: "07/09", dia: "Segunda-feira", nome: "Independência do Brasil", tipo: "Nacional" },
  { data: "12/10", dia: "Segunda-feira", nome: "Nossa Senhora Aparecida", tipo: "Nacional" },
  { data: "02/11", dia: "Segunda-feira", nome: "Finados", tipo: "Nacional" },
  { data: "15/11", dia: "Domingo", nome: "Proclamação da República", tipo: "Nacional" },
  { data: "20/11", dia: "Sexta-feira", nome: "Consciência Negra", tipo: "Nacional" },
  { data: "25/12", dia: "Sexta-feira", nome: "Natal", tipo: "Nacional" },
];

const DomingosFeriados = () => (
  <PageLayout
    eyebrow="Funcionamento do comércio"
    title="Domingos e Feriados"
    subtitle="Calendário de feriados e solicitação de abertura do comércio em domingos e feriados, conforme a Convenção Coletiva vigente."
  >
    <section className="py-14 md:py-20">
      <div className="container max-w-3xl space-y-10">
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
          <h2 className="font-display text-2xl font-bold text-ink">Feriados 2026</h2>
          <div className="mt-4 overflow-hidden border border-border bg-card shadow-card">
            <table className="w-full text-left text-sm">
              <thead className="bg-primary text-primary-foreground">
                <tr>
                  <th className="p-3">Data</th>
                  <th className="p-3">Dia</th>
                  <th className="p-3">Feriado</th>
                  <th className="p-3">Tipo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {feriados.map((f) => (
                  <tr key={f.data} className="hover:bg-secondary">
                    <td className="p-3 font-semibold text-primary">{f.data}</td>
                    <td className="p-3 text-muted-foreground">{f.dia}</td>
                    <td className="p-3">{f.nome}</td>
                    <td className="p-3 text-muted-foreground">{f.tipo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Feriados municipais de Santa Cruz do Capibaribe serão publicados após confirmação pelo sindicato.
          </p>
        </div>
      </div>
    </section>
  </PageLayout>
);
export default DomingosFeriados;
