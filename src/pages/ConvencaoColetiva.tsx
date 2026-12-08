import { FileText, ExternalLink } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import { SINDICATO } from "@/data/sindicato";

type Documento = { label: string; descricao?: string; url: string };
/** Documentos da página. Para acrescentar outro, coloque o PDF em public/documentos e inclua um item aqui. */
const documentos: Documento[] = [
  {
    label: "CCT 2026-2027B",
    descricao: "Convenção Coletiva de Trabalho 2026/2027 · Vigência de 01/03/2026 a 28/02/2027 · Registro no MTE PE000636/2026",
    url: "/documentos/cct-2026-2027b.pdf",
  },
];

const ConvencaoColetiva = () => (
  <PageLayout eyebrow="Relações de trabalho" title="Convenção Coletiva" subtitle="Instrumentos coletivos da categoria do comércio de Santa Cruz do Capibaribe.">
    <section className="py-14 md:py-20">
      <div className="container max-w-3xl">
        {documentos.length === 0 ? (
          <div className="border border-dashed border-border bg-card p-10 text-center">
            <FileText className="mx-auto h-8 w-8 text-accent" />
            <h2 className="mt-4 font-display text-xl font-semibold text-primary">Documentos em breve</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Para receber a Convenção Coletiva vigente, fale com o sindicato: {SINDICATO.telefone} ou {SINDICATO.email}.
            </p>
          </div>
        ) : (
          <>
            <ul className="divide-y divide-border border border-l-4 border-border border-l-brass bg-card shadow-card">
              {documentos.map((d) => (
                <li key={d.url}>
                  <a
                    href={d.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col gap-4 p-5 hover:bg-secondary sm:flex-row sm:items-center sm:p-6"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-ink text-primary-foreground">
                      <FileText className="h-6 w-6" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-xl font-bold text-ink">{d.label}</span>
                      {d.descricao && <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{d.descricao}</span>}
                    </span>
                    <span className="mono inline-flex shrink-0 items-center gap-2 text-xs uppercase tracking-widest text-accent">
                      Abrir PDF <ExternalLink className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-muted-foreground">
              Dúvidas sobre a Convenção Coletiva? Fale com o sindicato: {SINDICATO.telefone} ou {SINDICATO.email}.
            </p>
          </>
        )}
      </div>
    </section>
  </PageLayout>
);
export default ConvencaoColetiva;
