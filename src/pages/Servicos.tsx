import { Link } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import { SERVICOS } from "@/data/servicos";

const Servicos = () => (
  <PageLayout eyebrow="Atuação" title="Serviços" subtitle="Como o Sindilojas apoia as empresas do comércio de Santa Cruz do Capibaribe.">
    <section className="py-14 md:py-20">
      <div className="container grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {SERVICOS.map((s) => (
          <Link key={s.title} to={s.link} className="group border border-border bg-card p-7 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover">
            <s.icon className="h-7 w-7 text-accent" />
            <h2 className="mt-5 font-display text-lg font-semibold text-primary">{s.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.description}</p>
          </Link>
        ))}
      </div>
    </section>
  </PageLayout>
);
export default Servicos;
