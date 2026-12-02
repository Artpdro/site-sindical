import PageLayout from "@/components/PageLayout";
import { SINDICATO } from "@/data/sindicato";

const QuemSomos = () => (
  <PageLayout eyebrow="Institucional" title="O Sindicato" subtitle="Entidade patronal do comércio de bens e serviços de Santa Cruz do Capibaribe.">
    <section className="py-14 md:py-20">
      <div className="container grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5 leading-relaxed text-muted-foreground">
          <p>
            O <strong className="text-foreground">{SINDICATO.razaoSocial}</strong>, o Sindilojas, foi fundado em{" "}
            {SINDICATO.fundacao} e representa as empresas do comércio de bens e serviços do município.
          </p>
          <p>
            Santa Cruz do Capibaribe, no Agreste pernambucano, é um dos maiores polos de confecções do Brasil. O
            Sindilojas atua pela defesa dos interesses do empresariado local, pela negociação da Convenção Coletiva de
            Trabalho e pela orientação às empresas da categoria.
          </p>
          <h2 className="pt-4 font-display text-2xl font-bold text-primary">Missão</h2>
          <p>Representar e fortalecer as empresas do comércio de bens e serviços de Santa Cruz do Capibaribe.</p>
        </div>
        <dl className="h-fit divide-y divide-border border border-border bg-card shadow-card">
          {[
            ["Razão social", SINDICATO.razaoSocial],
            ["CNPJ", SINDICATO.cnpj],
            ["Fundação", SINDICATO.fundacao],
            ["Base territorial", SINDICATO.baseTerritorial],
            ["Categoria", SINDICATO.categoria],
          ].map(([k, v]) => (
            <div key={k} className="p-5">
              <dt className="eyebrow text-accent">{k}</dt>
              <dd className="mt-1 text-sm text-foreground">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  </PageLayout>
);
export default QuemSomos;
