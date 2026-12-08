import { Phone, Mail } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import { Button } from "@/components/ui/button";
import { SINDICATO } from "@/data/sindicato";

const AssociarSe = () => (
  <PageLayout eyebrow="Faça parte" title="Associe-se" subtitle="Fortaleça o comércio de Santa Cruz do Capibaribe participando da sua entidade representativa.">
    <section className="py-14 md:py-20">
      <div className="container max-w-3xl">
        <p className="leading-relaxed text-muted-foreground">
          Empresas do comércio de bens e serviços do município podem se associar ao Sindilojas. Entre em contato com a
          nossa sede para conhecer as condições e a documentação necessária.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" className="rounded-none" asChild>
            <a href={SINDICATO.telefoneHref}><Phone className="mr-2 h-4 w-4" />{SINDICATO.telefone}</a>
          </Button>
          <Button size="lg" variant="outline" className="rounded-none" asChild>
            <a href={`mailto:${SINDICATO.email}?subject=Quero%20me%20associar`}><Mail className="mr-2 h-4 w-4" />Enviar e-mail</a>
          </Button>
        </div>
      </div>
    </section>
  </PageLayout>
);
export default AssociarSe;
