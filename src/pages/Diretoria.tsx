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
 * Demais membros, conforme a ficha preenchida pela entidade (08/12/2026).
 * Para incluir a foto de alguém, coloque o arquivo em public/imagens/diretoria e preencha "foto".
 */
const grupos: { titulo: string; membros: Membro[] }[] = [
  {
    titulo: "Diretoria",
    membros: [
      { role: "Vice-Presidente", name: "José Adolfo de Albertins Belém" },
      { role: "Diretor Secretário", name: "Janilton Allan Maia Carneiro" },
      { role: "Diretor Tesoureiro", name: "Maria Lucia do Nascimento" },
      { role: "1º Suplente", name: "Sandra Maria Pereira de Souza" },
      { role: "2º Suplente", name: "Nila Lúcia e Silva" },
    ],
  },
  {
    titulo: "Conselho Fiscal",
    membros: [
      { role: "1º Conselheiro", name: "Nunes Paulino" },
      { role: "2º Conselheiro", name: "Isac Teodoro Aragão" },
      { role: "3º Conselheiro", name: "José Climerio Neto" },
    ],
  },
  {
    titulo: "Suplentes do Conselho Fiscal",
    membros: [
      { role: "Suplente", name: "José Ailton de Lima" },
      { role: "Suplente", name: "José Ronaldo da Silva" },
      { role: "Suplente", name: "João Carlos de Morae" },
    ],
  },
];

/** Iniciais (primeiro e último nome) para o quadrado de quem ainda não tem foto. */
const iniciais = (nome: string) => {
  const p = nome.split(" ").filter((w) => w.length > 2);
  return (p[0]?.[0] ?? "") + (p.length > 1 ? p[p.length - 1][0] : "");
};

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

        {grupos.map((g) => (
          <div key={g.titulo} className="mt-12">
            <h2 className="font-display text-xl font-bold text-ink">{g.titulo}</h2>
            <div className="mt-2 h-0.5 w-12 bg-brass" />
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {g.membros.map((m) => (
                <li key={m.role + m.name} className="flex items-center gap-4 border border-border bg-card p-4 shadow-card">
                  {m.foto ? (
                    <img src={m.foto} alt={m.name} width={56} height={56} className="h-14 w-14 shrink-0 border border-border object-cover object-top" />
                  ) : (
                    <span aria-hidden="true" className="mono flex h-14 w-14 shrink-0 items-center justify-center border border-border bg-secondary text-sm font-semibold text-primary">
                      {iniciais(m.name)}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="eyebrow text-accent">{m.role}</p>
                    <p className="mt-1 font-semibold leading-snug">{m.name}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  </PageLayout>
);
export default Diretoria;
