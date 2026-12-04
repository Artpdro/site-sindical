import { MapPin, Phone, Mail, Navigation, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SINDICATO, ENDERECO_COMPLETO, MAPA_EMBED_URL, MAPA_LINK_URL } from "@/data/sindicato";

/** Painel de contato + mapa (Google Maps embed), lado a lado. */
const LocationMap = () => (
  <div className="grid overflow-hidden border border-ink/20 shadow-card-hover lg:grid-cols-[390px_1fr]">
    <div className="relative bg-ink p-8 text-primary-foreground">
      <p className="eyebrow text-brass">Sede · Centro</p>
      <h3 className="mt-3 font-display text-3xl font-bold leading-tight">Rua Júlia Aragão, 249</h3>
      <p className="mt-1 text-sm opacity-70">Santa Cruz do Capibaribe – PE</p>
      <ul className="mt-8 space-y-4 text-sm">
        <li className="flex items-start gap-3 border-t border-white/15 pt-4">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brass" />
          <span className="opacity-85">{ENDERECO_COMPLETO}</span>
        </li>
        <li className="border-t border-white/15 pt-4">
          <a href={SINDICATO.telefoneHref} className="flex items-center gap-3 hover:text-brass">
            <Phone className="h-4 w-4 shrink-0 text-brass" />
            <span className="mono">{SINDICATO.telefone}</span>
          </a>
        </li>
        <li className="border-t border-white/15 pt-4">
          <a href={`mailto:${SINDICATO.email}`} className="flex items-center gap-3 break-all hover:text-brass">
            <Mail className="h-4 w-4 shrink-0 text-brass" />
            <span className="mono text-[13px]">{SINDICATO.email}</span>
          </a>
        </li>
        <li className="flex items-center gap-3 border-t border-white/15 pt-4">
          <FileText className="h-4 w-4 shrink-0 text-brass" />
          <span className="mono text-[13px] opacity-85">CNPJ {SINDICATO.cnpj}</span>
        </li>
      </ul>
      <Button asChild className="mt-8 w-full rounded-none bg-brass font-semibold text-ink hover:bg-brass/90">
        <a href={MAPA_LINK_URL} target="_blank" rel="noopener noreferrer">
          <Navigation className="mr-2 h-4 w-4" />
          Como chegar
        </a>
      </Button>
    </div>
    <iframe
      title="Mapa: localização da sede do Sindilojas Santa Cruz do Capibaribe"
      src={MAPA_EMBED_URL}
      className="block h-[380px] w-full bg-secondary lg:h-full lg:min-h-[480px]"
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
    />
  </div>
);

export default LocationMap;
