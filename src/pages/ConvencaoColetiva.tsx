import { PageLayout } from "@/components/PageLayout";
import DocumentList from "@/components/DocumentList";
import { DOCUMENT_SECTIONS } from "@/lib/documents";

const secoes = DOCUMENT_SECTIONS.filter((s) => s.page === "Convenções Coletivas");

const ConvencaoColetiva = () => (
  <PageLayout title="Convenções Coletivas" subtitle="Consulte e baixe as convenções coletivas e documentos do Sindilojas Garanhuns – Sindicato do Comércio da cidade de Garanhuns.">
    <section className="bg-background py-12 md:py-16">
      <div className="container max-w-4xl space-y-12">
        {secoes.map((s) => (
          <div key={s.key}>
            <h2 className="font-display text-xl font-bold text-foreground">{s.label}</h2>
            <div className="mt-4">
              <DocumentList section={s.key} emptyTitle={s.empty} />
            </div>
          </div>
        ))}
      </div>
    </section>
  </PageLayout>
);

export default ConvencaoColetiva;
