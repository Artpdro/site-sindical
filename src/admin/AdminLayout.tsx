import { useEffect } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, LogOut } from "lucide-react";
import logo from "@/assets/logo-sindilojas-scc.png";
import { useAuth } from "@/admin/AuthContext";
import { supabase } from "@/lib/supabase";

/** Estrutura do painel: barra superior, abas (com contador de pendentes) e área de conteúdo. */
const AdminLayout = () => {
  const { signOut, session } = useAuth();

  useEffect(() => {
    document.title = "Painel | Sindilojas Santa Cruz do Capibaribe";
  }, []);

  const { data: pendentes } = useQuery({
    queryKey: ["admin-requests-pending-count"],
    refetchInterval: 60_000,
    queryFn: async () => {
      const { count, error } = await supabase
        .from("holiday_requests")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending");
      if (error) throw error;
      return count ?? 0;
    },
  });

  const tab = ({ isActive }: { isActive: boolean }) =>
    `relative inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold transition-colors ${
      isActive ? "bg-secondary text-ink" : "text-primary-foreground/75 hover:text-primary-foreground"
    }`;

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
        <nav className="container flex gap-1" aria-label="Seções do painel">
          <NavLink to="/admin/solicitacoes" className={tab}>
            Solicitações
            {!!pendentes && (
              <span className="mono min-w-[1.4rem] bg-amber-500 px-1.5 py-0.5 text-center text-[11px] font-bold text-ink" aria-label={`${pendentes} pendentes`}>
                {pendentes}
              </span>
            )}
          </NavLink>
          <NavLink to="/admin/noticias" className={tab}>Notícias</NavLink>
        </nav>
      </header>
      <main className="container py-8">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
