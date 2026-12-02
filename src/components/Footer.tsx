import { Link } from "react-router-dom";
import { MapPin, Phone, Mail, ExternalLink, FileText } from "lucide-react";
import logo from "@/assets/logo-sindilojas-scc.png";
import { NAV_LINKS, LINKS_UTEIS, SINDICATO, ENDERECO_COMPLETO, MAPA_LINK_URL } from "@/data/sindicato";

const Footer = () => {
  return (
    <footer className="relative overflow-hidden bg-[hsl(229_48%_18%)] text-primary-foreground">
      <div className="h-1.5 bg-gradient-to-r from-accent via-primary to-accent" />
      <div className="container py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <img src={logo} alt="" className="h-14 w-auto rounded-sm bg-white p-1" />
              <div>
                <p className="font-display text-xl font-bold">Sindilojas</p>
                <p className="text-xs uppercase tracking-wider opacity-70">Santa Cruz do Capibaribe – PE</p>
              </div>
            </div>
            <p className="mt-5 text-sm leading-relaxed opacity-75">{SINDICATO.razaoSocial}.</p>
            <p className="mt-3 flex items-center gap-2 text-xs opacity-60">
              <FileText className="h-3.5 w-3.5" /> CNPJ {SINDICATO.cnpj}
            </p>
          </div>

          <div>
            <h2 className="eyebrow text-accent">Navegação</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {[...NAV_LINKS, { label: "Associe-se", path: "/associar-se" }].map((link) => (
                <li key={link.path}>
                  <Link to={link.path} className="opacity-75 transition-opacity hover:opacity-100">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="eyebrow text-accent">Atendimento</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a href={MAPA_LINK_URL} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 opacity-80 hover:opacity-100">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  {ENDERECO_COMPLETO}
                </a>
              </li>
              <li>
                <a href={SINDICATO.telefoneHref} className="flex items-center gap-2 opacity-80 hover:opacity-100">
                  <Phone className="h-4 w-4 shrink-0 text-accent" />
                  {SINDICATO.telefone}
                </a>
              </li>
              <li>
                <a href={`mailto:${SINDICATO.email}`} className="flex items-center gap-2 break-all opacity-80 hover:opacity-100">
                  <Mail className="h-4 w-4 shrink-0 text-accent" />
                  {SINDICATO.email}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="eyebrow text-accent">Links úteis</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {LINKS_UTEIS.map((p) => (
                <li key={p.name}>
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 opacity-75 hover:opacity-100">
                    {p.name}
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/15 pt-6 text-xs opacity-60 md:flex-row md:justify-between">
          <span>© {new Date().getFullYear()} Sindilojas Santa Cruz do Capibaribe. Todos os direitos reservados.</span>
          <span>Representando o comércio de bens e serviços de Santa Cruz do Capibaribe.</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
