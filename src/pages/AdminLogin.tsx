import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import logo from "@/assets/logo-sindilojas-scc.png";
import { useAuth } from "@/admin/AuthContext";
import { isSupabaseConfigured } from "@/lib/supabase";

const AdminLogin = () => {
  const { session, isAdmin, loading, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || "/admin";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = "Entrar | Sindilojas Santa Cruz do Capibaribe";
  }, []);

  if (!loading && session && isAdmin) return <Navigate to={from} replace />;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    const msg = await signIn(email.trim(), password);
    setBusy(false);
    if (msg) setError(msg);
    else navigate(from, { replace: true });
  };

  return (
    <div className="paper flex min-h-screen items-center justify-center bg-secondary px-4">
      <div className="w-full max-w-sm border-t-4 border-ink bg-card p-8 shadow-card-hover">
        <img src={logo} alt="Sindilojas Santa Cruz do Capibaribe" className="mx-auto h-16 w-auto" />
        <h1 className="mt-6 text-center font-display text-2xl font-bold text-ink">Área administrativa</h1>
        <p className="mt-1 text-center text-sm text-muted-foreground">Acesso restrito a administradores.</p>

        {!isSupabaseConfigured && (
          <p role="alert" className="mt-5 border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
            O Supabase não está configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY (veja .env.example).
          </p>
        )}

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" type="email" autoComplete="username" className="mt-1.5" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="password">Senha</Label>
            <Input id="password" type="password" autoComplete="current-password" className="mt-1.5" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={busy || !isSupabaseConfigured} className="w-full rounded-none bg-ink hover:bg-primary">
            {busy ? "Entrando…" : "Entrar"}
          </Button>
        </form>
        <Link to="/" className="mono mt-6 block text-center text-xs uppercase tracking-widest text-muted-foreground hover:text-primary">
          ← Voltar ao site
        </Link>
      </div>
    </div>
  );
};

export default AdminLogin;
