import { FileText } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import { SINDICATO } from "@/data/sindicato";

type Documento = { label: string; url: string };
/** Adicione aqui os documentos (PDF ou link do Mediador/MTE) quando forem fornecidos pelo sindicato. */
const documentos: Documento[] = [];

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
          <ul className="divide-y divide-border border border-border bg-card">
            {documentos.map((d) => (
              <li key={d.url}>
                <a href={d.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-4 text-sm hover:bg-secondary">
                  <FileText className="h-4 w-4 text-accent" /> {d.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  </PageLayout>
);
export default ConvencaoColetiva;
