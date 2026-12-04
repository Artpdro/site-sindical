import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Phone, Mail } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import { Button } from "@/components/ui/button";
import { SERVICOS } from "@/data/servicos";
import { SINDICATO } from "@/data/sindicato";

const ServicoDetalhe = () => {
  const { slug } = useParams();
  const idx = SERVICOS.findIndex((s) => s.slug === slug);
  if (idx < 0) return <Navigate to="/servicos" replace />;
  const s = SERVICOS[idx];
  const prox = SERVICOS[(idx + 1) % SERVICOS.length];

  return (
    <PageLayout eyebrow={`Serviço ${String(idx + 1).padStart(2, "0")} de ${String(SERVICOS.length).padStart(2, "0")}`} title={s.title} subtitle={s.description}>
      <section className="py-14 md:py-20">
        <div className="container grid gap-12 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <s.icon className="h-10 w-10 text-accent" />
            <p className="mt-6 font-display text-2xl leading-snug text-ink md:text-3xl">{s.resumo}</p>
            <ul className="mt-10 divide-y divide-border border-y border-border">
              {s.pontos.map((p) => (
                <li key={p} className="flex items-start gap-4 py-5 text-muted-foreground">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-brass" />
                  {p}
                </li>
              ))}
            </ul>
            <Button size="lg" className="mt-10 rounded-none bg-ink hover:bg-primary" asChild>
              <Link to={s.link}>
                {s.linkLabel} <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <aside className="h-fit bg-ink p-8 text-primary-foreground">
            <p className="eyebrow text-brass">Precisa de ajuda?</p>
            <p className="mt-3 font-display text-2xl font-bold">Fale com a sede</p>
            <ul className="mt-6 space-y-4 text-sm">
              <li>
                <a href={SINDICATO.telefoneHref} className="flex items-center gap-3 hover:text-brass">
                  <Phone className="h-4 w-4 text-brass" /> <span className="mono">{SINDICATO.telefone}</span>
                </a>
              </li>
              <li>
                <a href={`mailto:${SINDICATO.email}`} className="flex items-center gap-3 break-all hover:text-brass">
                  <Mail className="h-4 w-4 shrink-0 text-brass" /> <span className="mono text-[13px]">{SINDICATO.email}</span>
                </a>
              </li>
            </ul>
          </aside>
        </div>

        <div className="container mt-16 flex items-center justify-between border-t-2 border-ink pt-6 text-sm">
          <Link to="/servicos" className="mono inline-flex items-center gap-2 uppercase tracking-widest text-muted-foreground hover:text-primary">
            <ArrowLeft className="h-4 w-4" /> Todos os serviços
          </Link>
          <Link to={`/servicos/${prox.slug}`} className="mono inline-flex items-center gap-2 uppercase tracking-widest text-primary hover:text-accent">
            Próximo: {prox.title} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </PageLayout>
  );
};
export default ServicoDetalhe;
