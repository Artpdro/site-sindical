import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X, Phone, Mail, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/logo-sindilojas-scc.png";
import { NAV_LINKS, SINDICATO, ENDERECO_COMPLETO, MAPA_LINK_URL } from "@/data/sindicato";

const TopBar = () => (
  <div className="hidden bg-ink text-primary-foreground md:block">
    <div className="container flex h-9 items-center justify-between text-xs">
      <a
        href={MAPA_LINK_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1.5 opacity-85 transition-opacity hover:opacity-100"
      >
        <MapPin className="h-3.5 w-3.5" />
        {ENDERECO_COMPLETO}
      </a>
      <div className="flex items-center gap-5">
        <a href={SINDICATO.telefoneHref} className="flex items-center gap-1.5 opacity-85 hover:opacity-100">
          <Phone className="h-3.5 w-3.5" />
          {SINDICATO.telefone}
        </a>
        <a href={`mailto:${SINDICATO.email}`} className="flex items-center gap-1.5 opacity-85 hover:opacity-100">
          <Mail className="h-3.5 w-3.5" />
          {SINDICATO.email}
        </a>
      </div>
    </div>
  </div>
);

const Header = () => {
  const [open, setOpen] = useState(false);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `relative whitespace-nowrap px-2.5 py-2 text-sm font-medium transition-colors after:absolute after:inset-x-2.5 after:-bottom-[1px] after:h-[3px] after:origin-left after:bg-brass after:transition-transform ${
      isActive
        ? "text-primary after:scale-x-100"
        : "text-muted-foreground hover:text-primary after:scale-x-0 hover:after:scale-x-100"
    }`;

  return (
    <>
      <TopBar />
      <header className="sticky top-0 z-50 border-b-2 border-ink bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/90">
        <div className="container flex h-20 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3" aria-label="Página inicial do Sindilojas Santa Cruz do Capibaribe">
            <img src={logo} alt="Logo do Sindilojas Santa Cruz do Capibaribe" className="h-14 w-auto" />
            <span className="hidden leading-tight sm:block">
              <span className="block font-display text-xl font-bold text-ink">Sindilojas</span>
              <span className="mono hidden text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground 2xl:block">
                Santa Cruz do Capibaribe
              </span>
            </span>
          </Link>

          <nav className="hidden items-center xl:flex" aria-label="Navegação principal">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.path} to={link.path} end={link.path === "/"} className={linkClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden xl:block">
            <Button asChild className="rounded-none bg-ink hover:bg-primary">
              <Link to="/associar-se">Associe-se</Link>
            </Button>
          </div>

          <button
            onClick={() => setOpen(!open)}
            className="rounded-none p-2 text-primary xl:hidden"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {open && (
          <div className="border-t border-border bg-card px-4 pb-5 pt-2 xl:hidden">
            <nav className="flex flex-col" aria-label="Navegação móvel">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end={link.path === "/"}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `border-l-[3px] px-3 py-2.5 text-sm font-medium ${
                      isActive ? "border-brass bg-secondary text-primary" : "border-transparent text-muted-foreground"
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-4 space-y-2 border-t border-border pt-4 text-sm text-muted-foreground">
              <a href={SINDICATO.telefoneHref} className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-accent" /> {SINDICATO.telefone}
              </a>
              <a href={`mailto:${SINDICATO.email}`} className="flex items-center gap-2 break-all">
                <Mail className="h-4 w-4 shrink-0 text-accent" /> {SINDICATO.email}
              </a>
            </div>
            <Button asChild className="mt-4 w-full rounded-none bg-ink">
              <Link to="/associar-se" onClick={() => setOpen(false)}>
                Associe-se
              </Link>
            </Button>
          </div>
        )}
      </header>
    </>
  );
};

export default Header;
