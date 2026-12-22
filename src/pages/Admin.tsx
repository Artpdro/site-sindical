import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { FileText, Loader2, LogOut, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AdminLogin from "@/components/admin/AdminLogin";
import DocumentsManager from "@/components/admin/DocumentsManager";
import NewsManager from "@/components/admin/NewsManager";
import { apiGet, apiJson, setCsrf } from "@/lib/api";
import logo from "@/assets/logo-sindnorte.png";

type Admin = { name: string; email: string };
type State = { status: "loading" } | { status: "out" } | { status: "in"; admin: Admin } | { status: "error" };

const AdminPage = () => {
  const [state, setState] = useState<State>({ status: "loading" });
  const qc = useQueryClient();

  useEffect(() => {
    document.title = "Painel administrativo";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex,nofollow";
    document.head.appendChild(meta);
    apiGet<{ logged_in: boolean; admin: Admin | null; csrf: string }>("/api/auth.php")
      .then((r) => {
        setCsrf(r.csrf);
        setState(r.logged_in && r.admin ? { status: "in", admin: r.admin } : { status: "out" });
      })
      .catch(() => setState({ status: "error" }));
    return () => meta.remove();
  }, []);

  // Sessão expirada no meio do uso: volta para o login.
  useEffect(() => {
    const unsub = qc.getQueryCache().subscribe((ev) => {
      const err = ev.type === "updated" ? (ev.query.state.error as { status?: number } | null) : null;
      if (err?.status === 401) setState({ status: "out" });
    });
    return unsub;
  }, [qc]);

  const logout = async () => {
    try {
      const r = await apiJson<{ csrf: string }>("/api/auth.php?action=logout", {});
      setCsrf(r.csrf);
    } catch { /* encerra no cliente de qualquer forma */ }
    qc.removeQueries({ queryKey: ["admin-docs"] });
    qc.removeQueries({ queryKey: ["admin-news"] });
    setState({ status: "out" });
  };

  if (state.status === "loading")
    return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;

  if (state.status === "error")
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
        <p className="text-sm text-muted-foreground">Não foi possível conectar ao servidor.</p>
        <Button onClick={() => location.reload()}>Tentar novamente</Button>
      </div>
    );

  if (state.status === "out") return <AdminLogin onLoggedIn={(admin) => setState({ status: "in", admin })} />;

  return (
    <div className="min-h-screen bg-secondary/30">
      <header className="border-b border-border bg-card">
        <div className="container flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src={logo} alt="" className="h-9 w-auto" />
            <div className="leading-tight">
              <p className="font-display text-sm font-bold text-foreground">Painel administrativo</p>
              <p className="hidden text-xs text-muted-foreground sm:block">{state.admin.name} · {state.admin.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild><a href="/" target="_blank" rel="noopener noreferrer">Ver site</a></Button>
            <Button variant="outline" size="sm" onClick={logout}><LogOut className="mr-2 h-4 w-4" /> Sair</Button>
          </div>
        </div>
      </header>

      <main className="container max-w-5xl py-8">
        <Tabs defaultValue="documents">
          <TabsList>
            <TabsTrigger value="documents"><FileText className="mr-2 h-4 w-4" /> Documentos</TabsTrigger>
            <TabsTrigger value="news"><Newspaper className="mr-2 h-4 w-4" /> Notícias</TabsTrigger>
          </TabsList>
          <TabsContent value="documents" className="mt-5"><DocumentsManager /></TabsContent>
          <TabsContent value="news" className="mt-5"><NewsManager /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminPage;
