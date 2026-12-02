import { MapPin, Phone, Mail, Navigation, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SINDICATO, ENDERECO_COMPLETO, MAPA_EMBED_URL, MAPA_LINK_URL } from "@/data/sindicato";

type Props = { heightClass?: string };

/** Mapa (Google Maps embed) com cartão de contato sobreposto. */
const LocationMap = ({ heightClass = "h-[420px] md:h-[480px]" }: Props) => (
  <div className="relative border border-border bg-card shadow-card">
    <iframe
      title="Mapa: localização da sede do Sindilojas Santa Cruz do Capibaribe"
      src={MAPA_EMBED_URL}
      className={`block w-full ${heightClass}`}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
    />
    <div className="border-t border-border bg-card p-6 md:absolute md:left-6 md:top-6 md:w-[340px] md:border md:shadow-card-hover">
      <p className="eyebrow text-accent">Sede</p>
      <h3 className="mt-1 font-display text-xl font-bold text-primary">Sindilojas Santa Cruz</h3>
      <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
        <li className="flex items-start gap-2.5">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          {ENDERECO_COMPLETO}
        </li>
        <li>
          <a href={SINDICATO.telefoneHref} className="flex items-center gap-2.5 hover:text-primary">
            <Phone className="h-4 w-4 shrink-0 text-accent" />
            {SINDICATO.telefone}
          </a>
        </li>
        <li>
          <a href={`mailto:${SINDICATO.email}`} className="flex items-center gap-2.5 break-all hover:text-primary">
            <Mail className="h-4 w-4 shrink-0 text-accent" />
            {SINDICATO.email}
          </a>
        </li>
        <li className="flex items-center gap-2.5">
          <FileText className="h-4 w-4 shrink-0 text-accent" />
          CNPJ {SINDICATO.cnpj}
        </li>
      </ul>
      <Button asChild className="mt-5 w-full rounded-sm">
        <a href={MAPA_LINK_URL} target="_blank" rel="noopener noreferrer">
          <Navigation className="mr-2 h-4 w-4" />
          Como chegar
        </a>
      </Button>
    </div>
  </div>
);

export default LocationMap;
