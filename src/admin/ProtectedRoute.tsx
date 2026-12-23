import { Outlet } from "react-router-dom";
import { useAuth } from "./AuthContext";
import AdminLogin from "@/pages/AdminLogin";

/**
 * Só renderiza o painel para administradores verificados no banco.
 * Sem sessão válida, a própria URL (/admin, /admin/noticias/...) mostra a tela de login.
 */
const ProtectedRoute = () => {
  const { session, isAdmin, loading } = useAuth();
  if (loading) return <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">Verificando acesso…</div>;
  if (!session || !isAdmin) return <AdminLogin />;
  return <Outlet />;
};

export default ProtectedRoute;
