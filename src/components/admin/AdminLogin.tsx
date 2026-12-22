import { useState } from "react";
import { Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, apiJson, setCsrf } from "@/lib/api";
import logo from "@/assets/logo-sindnorte.png";

const AdminLogin = ({ onLoggedIn }: { onLoggedIn: (admin: { name: string; email: string }) => void }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);
    try {
      const res = await apiJson<{ admin: { name: string; email: string }; csrf: string }>("/api/auth.php?action=login", { email, password });
      setCsrf(res.csrf);
      setPassword("");
      onLoggedIn(res.admin);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível entrar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary/40 px-4 py-10">
      <form onSubmit={submit} className="w-full max-w-sm border border-border bg-card p-6 shadow-card md:p-8">
        <div className="mb-6 text-center">
          <img src={logo} alt="" className="mx-auto h-14 w-auto" />
          <h1 className="mt-4 flex items-center justify-center gap-2 font-display text-xl font-extrabold text-foreground">
            <Lock className="h-4 w-4 text-primary" /> Área do administrador
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Acesso restrito. Entre com suas credenciais.</p>
        </div>

        {error && (
          <div role="alert" className="mb-4 border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <Label htmlFor="adm-email">E-mail</Label>
        <Input id="adm-email" type="email" autoComplete="username" required className="mt-1.5" value={email} onChange={(e) => setEmail(e.target.value)} />

        <Label htmlFor="adm-pass" className="mt-4 block">Senha</Label>
        <Input id="adm-pass" type="password" autoComplete="current-password" required className="mt-1.5" value={password} onChange={(e) => setPassword(e.target.value)} />

        <Button type="submit" className="mt-6 w-full" size="lg" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {loading ? "Entrando..." : "Entrar"}
        </Button>
      </form>
    </div>
  );
};

export default AdminLogin;
