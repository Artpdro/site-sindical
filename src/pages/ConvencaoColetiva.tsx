import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { FileText, Download, Loader2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDocuments } from "@/hooks/use-content";
import { formatBytes } from "@/lib/api";

const isCCTHighlight = (label: string) =>
  /^CCT (Comércio|Supermercado)/i.test(label);

const DocList = ({ section }: { section: string }) => {
  const { data: docs, isLoading, isError, refetch } = useDocuments(section);

  if (isLoading)
    return (
      <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Carregando documentos...
      </div>
    );
  if (isError)
    return (
      <div className="border border-border bg-card p-6 text-center text-sm text-muted-foreground">
        Não foi possível carregar os documentos agora.{" "}
        <button className="font-medium text-primary underline" onClick={() => refetch()}>
          Tentar novamente
        </button>
      </div>
    );
  if (!docs || docs.length === 0)
    return <div className="border border-border bg-card p-6 text-center text-sm text-muted-foreground">Nenhum documento disponível no momento.</div>;

  return (
    <div className="space-y-2">
      {docs.map((doc) => {
        const highlight = isCCTHighlight(doc.title);
        return (
          <a
            key={doc.id}
            href={doc.url ?? "#"}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-3 border transition-colors ${
              highlight
                ? "border-primary/40 bg-primary/5 hover:bg-primary/10 p-4 shadow-sm"
                : "border-border bg-card hover:bg-secondary p-3"
            }`}
          >
            <FileText className={`shrink-0 ${highlight ? "h-5 w-5 text-primary" : "h-4 w-4 text-muted-foreground"}`} />
            <span className="flex-1">
              <span className={`block ${highlight ? "text-sm font-bold text-primary" : "text-sm font-medium text-card-foreground"}`}>
                {doc.title}
              </span>
              {doc.description && <span className="mt-0.5 block text-xs text-muted-foreground">{doc.description}</span>}
            </span>
            {doc.is_file && doc.file_size ? <span className="hidden text-xs text-muted-foreground sm:block">{formatBytes(doc.file_size)}</span> : null}
            <Download className={`shrink-0 ${highlight ? "h-4 w-4 text-primary" : "h-3.5 w-3.5 text-muted-foreground"}`} />
          </a>
        );
      })}
    </div>
  );
};

const ConvencaoColetiva = () => {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <section className="bg-primary py-14 md:py-20">
          <div className="container">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center bg-primary-foreground/10">
                <FileText className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-display text-3xl font-extrabold text-primary-foreground md:text-4xl">
                  Convenção Coletiva de Trabalho
                </h1>
                <p className="mt-1 text-base text-primary-foreground/80">
                  Acesse todas as CCTs e termos aditivos
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="bg-background py-10 md:py-14">
          <div className="container max-w-4xl">
            <div className="border border-border bg-card p-4 shadow-card md:p-5">
              <h2 className="font-display text-lg font-bold text-card-foreground">O que é uma Convenção Coletiva?</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                A convenção coletiva de trabalho (CCT) é uma importante ferramenta de gestão que garante que os sindicatos e os trabalhadores tenham voz para exigirem seus direitos trabalhistas. É um acordo feito entre os colaboradores e as contratantes da classe sindicalizada, onde são definidas condições como: ajustes e piso salarial, benefícios, normas e jornada de trabalho, regras para cada função e os deveres e direitos de cada um.
              </p>
            </div>

            <div className="mt-8">
              <Tabs defaultValue="olinda">
                <TabsList className="w-full flex-wrap">
                  <TabsTrigger value="olinda" className="flex-1">Olinda</TabsTrigger>
                  <TabsTrigger value="paulista" className="flex-1">Paulista à Ilha de Itamaracá</TabsTrigger>
                  <TabsTrigger value="supermercado" className="flex-1">Supermercados</TabsTrigger>
                </TabsList>
                <TabsContent value="olinda" className="mt-4">
                  <DocList section="cct-olinda" />
                </TabsContent>
                <TabsContent value="paulista" className="mt-4">
                  <DocList section="cct-paulista" />
                </TabsContent>
                <TabsContent value="supermercado" className="mt-4">
                  <DocList section="cct-supermercado" />
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default ConvencaoColetiva;
