import PageLayout from "@/components/PageLayout";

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

const Feriados = () => (
  <PageLayout eyebrow="Calendário" title="Feriados 2026" subtitle="Feriados nacionais e estaduais. Feriados municipais e regras de funcionamento seguem a Convenção Coletiva vigente.">
    <section className="py-14 md:py-20">
      <div className="container max-w-3xl">
        <div className="overflow-hidden border border-border bg-card shadow-card">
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
          Feriados municipais de Santa Cruz do Capibaribe e o Dia do Comerciário serão publicados após confirmação pelo sindicato.
        </p>
      </div>
    </section>
  </PageLayout>
);
export default Feriados;
