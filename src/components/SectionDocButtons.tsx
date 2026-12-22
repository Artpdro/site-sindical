import { ExternalLink, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDocuments } from "@/hooks/use-content";

interface Props {
  section: string;
  /** Rótulo usado só no fallback (API indisponível); com a API, cada botão mostra o título do documento */
  label: string;
  /** Link original, usado enquanto carrega ou se a API estiver indisponível */
  fallbackUrl: string;
  variant?: "default" | "outline";
  size?: "default" | "lg";
  className?: string;
  trailingIcon?: boolean;
}

/** Botão(ões) de download alimentados pelo painel admin; o texto do botão é o título do documento. */
const SectionDocButtons = ({ section, label, fallbackUrl, variant = "outline", size = "default", className = "", trailingIcon = true }: Props) => {
  const { data, isError } = useDocuments(section);
  const docs = data && data.length > 0 ? data : null;
  const list = docs ?? (isError || !data ? [{ id: 0, title: label, url: fallbackUrl }] : []);

  return (
    <>
      {list.map((d) => (
        <Button key={d.id} variant={variant} size={size} className={className} asChild>
          <a href={d.url ?? "#"} target="_blank" rel="noopener noreferrer">
            <FileText className="mr-2 h-4 w-4" />
            {d.title}
            {trailingIcon && <ExternalLink className="ml-auto h-3.5 w-3.5 sm:ml-2" />}
          </a>
        </Button>
      ))}
    </>
  );
};

export default SectionDocButtons;
