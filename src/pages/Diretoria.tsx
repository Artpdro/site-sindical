import { Users } from "lucide-react";
import PageLayout from "@/components/PageLayout";

type Membro = { role: string; name: string };
/** Preencher com a diretoria oficial quando informada pelo sindicato. */
const diretoria: Membro[] = [];

const Diretoria = () => (
  <PageLayout eyebrow="Institucional" title="Diretoria" subtitle="Composição da diretoria do Sindilojas Santa Cruz do Capibaribe.">
    <section className="py-14 md:py-20">
      <div className="container max-w-3xl">
        {diretoria.length === 0 ? (
          <div className="border border-dashed border-border bg-card p-10 text-center">
            <Users className="mx-auto h-8 w-8 text-accent" />
            <h2 className="mt-4 font-display text-xl font-semibold text-primary">Informações em breve</h2>
            <p className="mt-2 text-sm text-muted-foreground">A composição atual da diretoria será publicada aqui.</p>
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {diretoria.map((m) => (
              <li key={m.role + m.name} className="border border-border bg-card p-4 shadow-card">
                <p className="eyebrow text-accent">{m.role}</p>
                <p className="mt-1 font-semibold">{m.name}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  </PageLayout>
);
export default Diretoria;
