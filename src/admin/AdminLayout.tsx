import { useEffect } from "react";
import { Link, Outlet } from "react-router-dom";
import { ExternalLink, LogOut } from "lucide-react";
import logo from "@/assets/logo-sindilojas-scc.png";
import { useAuth } from "@/admin/AuthContext";

/** Estrutura do painel de notícias: barra superior e área de conteúdo. */
const AdminLayout = () => {
  const { signOut, session } = useAuth();

  useEffect(() => {
    document.title = "Painel | Sindilojas Santa Cruz do Capibaribe";
  }, []);

  return (
    <div className="min-h-screen bg-secondary">
      <header className="bg-ink text-primary-foreground">
        <div className="container flex flex-wrap items-center justify-between gap-3 py-3">
          <Link to="/admin" className="flex items-center gap-3">
            <img src={logo} alt="" className="h-10 w-auto bg-white p-0.5" />
            <span className="leading-tight">
              <span className="block font-display text-base font-bold">Painel administrativo</span>
              <span className="mono block text-[10px] uppercase tracking-[0.16em] opacity-60">Sindilojas Santa Cruz do Capibaribe</span>
            </span>
          </Link>
          <div className="flex items-center gap-4 text-xs">
            <span className="mono hidden opacity-60 md:inline">{session?.user.email}</span>
            <Link to="/" className="inline-flex items-center gap-1 opacity-80 hover:opacity-100">
              Ver site <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button onClick={signOut} className="inline-flex items-center gap-1 opacity-80 hover:opacity-100">
              <LogOut className="h-3.5 w-3.5" /> Sair
            </button>
          </div>
        </div>
      </header>
      <main className="container py-8">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
