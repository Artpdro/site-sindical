import { UserRound } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import { SINDICATO } from "@/data/sindicato";

type Membro = { role: string; name: string; foto?: string };

/** Presidente (em destaque). */
const presidente: Membro = {
  role: "Presidente",
  name: "Valmir Gomes Ribeiro",
  foto: "/imagens/diretoria/valmir-gomes-ribeiro.jpg",
};

/**
 * Demais cargos: ficam em branco até o sindicato informar os nomes.
 * Para preencher, escreva o nome (e, se houver, a foto em public/imagens/diretoria) no cargo correspondente.
 */
const demais: Membro[] = [
  { role: "Vice-Presidente", name: "" },
  { role: "Secretário", name: "" },
  { role: "Tesoureiro", name: "" },
];

const Diretoria = () => (
  <PageLayout eyebrow="Institucional" title="Diretoria" subtitle="Composição da diretoria do Sindilojas Santa Cruz do Capibaribe.">
    <section className="py-14 md:py-20">
      <div className="container max-w-3xl">
        <article className="flex flex-col items-center gap-6 border border-l-4 border-border border-l-brass bg-card p-6 text-center shadow-card sm:flex-row sm:items-center sm:p-8 sm:text-left">
          <img
            src={presidente.foto}
            alt={`${presidente.name}, ${presidente.role.toLowerCase()} do ${SINDICATO.sigla}`}
            width={160}
            height={160}
            className="h-40 w-40 shrink-0 border border-border object-cover object-top"
          />
          <div>
            <p className="eyebrow text-accent">{presidente.role}</p>
            <h2 className="mt-2 font-display text-2xl font-bold leading-tight text-ink md:text-3xl">{presidente.name}</h2>
            <p className="mt-3 text-balance text-sm text-muted-foreground">{SINDICATO.sigla} · Santa Cruz do Capibaribe&nbsp;–&nbsp;PE</p>
          </div>
        </article>

        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {demais.map((m) => (
            <li key={m.role} className="flex items-center gap-4 border border-border bg-card p-4 shadow-card">
              {m.foto ? (
                <img src={m.foto} alt={m.name} width={56} height={56} className="h-14 w-14 shrink-0 border border-border object-cover object-top" />
              ) : (
                <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center border border-border bg-secondary text-muted-foreground/60">
                  <UserRound className="h-6 w-6" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="eyebrow text-accent">{m.role}</p>
                {m.name ? (
                  <p className="mt-1 font-semibold">{m.name}</p>
                ) : (
                  <span className="mt-3 block h-px w-full bg-border" aria-label="Nome não informado" role="img" />
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  </PageLayout>
);
export default Diretoria;
