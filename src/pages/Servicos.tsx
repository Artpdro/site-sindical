import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import { SERVICOS } from "@/data/servicos";

const Servicos = () => (
  <PageLayout eyebrow="Atuação" title="Serviços" subtitle="Escolha um serviço para ver os detalhes e como o Sindilojas apoia as empresas do comércio de Santa Cruz do Capibaribe.">
    <section className="py-14 md:py-20">
      <ul className="container border-t-2 border-ink">
        {SERVICOS.map((s, i) => (
          <li key={s.slug}>
            <Link to={`/servicos/${s.slug}`} className="group grid items-start gap-x-8 gap-y-2 border-b border-border px-2 py-8 transition-colors hover:bg-secondary md:grid-cols-[70px_1fr_1.3fr_32px] md:px-4">
              <span className="mono text-sm text-accent">{String(i + 1).padStart(2, "0")}</span>
              <h2 className="font-display text-2xl font-semibold text-ink">{s.title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{s.description}</p>
              <ArrowUpRight className="hidden h-5 w-5 text-accent transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 md:block" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  </PageLayout>
);
export default Servicos;
