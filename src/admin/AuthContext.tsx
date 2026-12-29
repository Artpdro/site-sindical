import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from "react";
import { apiGet, apiPost, ApiError, setCsrf } from "@/lib/api";

export interface AdminUser { name: string; email: string }

interface AuthState {
  admin: AdminUser | null;
  isAdmin: boolean;
  loading: boolean;
  /** true quando o servidor da API não respondeu (ex.: ambiente sem PHP). */
  unavailable: boolean;
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
}

const Ctx = createContext<AuthState | null>(null);

interface AuthResponse { logged_in?: boolean; admin?: AdminUser | null; csrf: string }

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);

  // Pergunta ao servidor se há sessão válida (a sessão fica em cookie HttpOnly).
  useEffect(() => {
    let active = true;
    apiGet<AuthResponse>("/api/auth.php")
      .then((r) => { if (!active) return; setCsrf(r.csrf); setAdmin(r.logged_in ? r.admin ?? null : null); })
      .catch(() => { if (active) setUnavailable(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    try {
      const r = await apiPost<AuthResponse>("/api/auth.php?action=login", { email, password });
      setCsrf(r.csrf);
      setAdmin(r.admin ?? null);
      return null;
    } catch (e) {
      if (e instanceof ApiError && e.status > 0 && e.status < 500) return e.message;
      return "Não foi possível entrar agora. Tente novamente em instantes.";
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      const r = await apiPost<AuthResponse>("/api/auth.php?action=logout", {});
      setCsrf(r.csrf);
    } catch { /* sessão local será descartada de qualquer forma */ }
    setAdmin(null);
  }, []);

  return <Ctx.Provider value={{ admin, isAdmin: !!admin, loading, unavailable, signIn, signOut }}>{children}</Ctx.Provider>;
};

export const useAuth = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth fora do AuthProvider");
  return c;
};
