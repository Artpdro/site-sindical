import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import { Button } from "@/components/ui/button";
import { SINDICATO } from "@/data/sindicato";

const anos = new Date().getFullYear() - SINDICATO.anoFundacao;

const QuemSomos = () => (
  <PageLayout eyebrow="Institucional" title="O Sindicato" subtitle="Entidade patronal do comércio de bens e serviços de Santa Cruz do Capibaribe.">
    <section className="paper py-16 md:py-24">
      <div className="container grid gap-14 lg:grid-cols-[1fr_1.4fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="font-display text-[7rem] font-bold leading-none text-ink md:text-[9rem]">{anos}</p>
          <p className="font-display text-xl text-primary">anos defendendo o comércio de Santa Cruz</p>
          <div className="mt-6 h-1 w-20 bg-brass" />
        </div>
        <div className="space-y-6 leading-relaxed text-muted-foreground">
          <h2 className="font-display text-3xl font-bold text-ink md:text-4xl">Representatividade para quem movimenta a economia da cidade</h2>
          <p>
            <span className="mono mr-2 text-xs font-semibold text-accent">Art. 1º</span>
            O <strong className="text-foreground">{SINDICATO.razaoSocial}</strong>, o Sindilojas, foi fundado em {SINDICATO.fundacao} e é a
            entidade sindical patronal que representa as empresas do comércio de bens e serviços do município, no Agreste de Pernambuco.
          </p>
          <p>
            <span className="mono mr-2 text-xs font-semibold text-accent">Art. 2º</span>
            Em uma cidade reconhecida como um dos maiores polos de confecções do país, o sindicato atua para dar segurança às relações de
            trabalho, defender os interesses do empresariado e contribuir com o desenvolvimento do comércio local.
          </p>
        </div>
      </div>
    </section>

    <section className="bg-primary py-16 text-primary-foreground md:py-20">
      <div className="container grid gap-10 md:grid-cols-3">
        {[
          ["Missão", "Representar e fortalecer as empresas do comércio de bens e serviços de Santa Cruz do Capibaribe."],
          ["Base territorial", `${SINDICATO.baseTerritorial}.`],
          ["Categoria", `${SINDICATO.categoria}.`],
        ].map(([t, d]) => (
          <div key={t} className="border-t-2 border-brass pt-5">
            <h3 className="font-display text-2xl font-semibold">{t}</h3>
            <p className="mt-3 text-sm leading-relaxed text-primary-foreground/75">{d}</p>
          </div>
        ))}
      </div>
    </section>

    <section className="py-16 md:py-20">
      <div className="container grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <p className="eyebrow text-accent">Dados cadastrais</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-ink">Ficha da entidade</h2>
        </div>
        <dl className="divide-y divide-border border-y border-ink">
          {[
            ["Razão social", SINDICATO.razaoSocial],
            ["CNPJ", SINDICATO.cnpj],
            ["Fundação", SINDICATO.fundacao],
            ["Sede", `${SINDICATO.endereco.logradouro}, ${SINDICATO.endereco.bairro} – ${SINDICATO.endereco.cidade}/${SINDICATO.endereco.uf}`],
          ].map(([k, v]) => (
            <div key={k} className="grid gap-1 py-4 sm:grid-cols-[160px_1fr]">
              <dt className="eyebrow text-muted-foreground">{k}</dt>
              <dd className="text-sm text-foreground">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="container mt-12 flex flex-wrap gap-3">
        <Button className="rounded-none bg-ink hover:bg-primary" asChild>
          <Link to="/servicos">Ver serviços <ArrowRight className="ml-2 h-4 w-4" /></Link>
        </Button>
        <Button variant="outline" className="rounded-none border-ink" asChild>
          <Link to="/diretoria">Diretoria</Link>
        </Button>
      </div>
    </section>
  </PageLayout>
);
export default QuemSomos;
