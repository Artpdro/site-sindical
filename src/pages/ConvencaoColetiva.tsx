import { PageLayout } from "@/components/PageLayout";
import DocumentList from "@/components/DocumentList";
import { DOCUMENT_SECTIONS, type SectionInfo } from "@/lib/documents";

const secoes = DOCUMENT_SECTIONS.filter((s) => s.page === "Convenções Coletivas");

/** Agrupa as seções na ordem definida: Comércio (CCT + aditivos), Supermercados (CCT + aditivos) e demais. */
const grupos = secoes.reduce<{ nome: string | null; itens: SectionInfo[] }[]>((acc, s) => {
  const nome = s.group ?? null;
  const atual = acc.find((g) => g.nome === nome);
  if (atual) atual.itens.push(s);
  else acc.push({ nome, itens: [s] });
  return acc;
}, []);

const ConvencaoColetiva = () => (
  <PageLayout title="Convenções Coletivas" subtitle="Consulte e baixe as convenções coletivas e documentos do Sindilojas Garanhuns – Sindicato do Comércio da cidade de Garanhuns.">
    <section className="bg-background py-12 md:py-16">
      <div className="container max-w-4xl space-y-14">
        {grupos.map((g) => (
          <div key={g.nome ?? "outros"} className="space-y-8">
            {g.nome && <h2 className="border-b-2 border-primary pb-2 font-display text-2xl font-bold text-foreground">{g.nome}</h2>}
            {g.itens.map((s) => (
              <div key={s.key}>
                {g.nome ? (
                  <h3 className="font-display text-lg font-semibold text-foreground">{s.label}</h3>
                ) : (
                  <h2 className="font-display text-xl font-bold text-foreground">{s.label}</h2>
                )}
                <div className="mt-4">
                  <DocumentList section={s.key} emptyTitle={s.empty} />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  </PageLayout>
);

export default ConvencaoColetiva;
