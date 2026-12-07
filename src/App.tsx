import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import ScrollToTop from "@/components/ScrollToTop";
import Index from "./pages/Index.tsx";
import QuemSomos from "./pages/QuemSomos.tsx";
import Servicos from "./pages/Servicos.tsx";
import ServicoDetalhe from "./pages/ServicoDetalhe.tsx";
import Contato from "./pages/Contato.tsx";
import AssociarSe from "./pages/AssociarSe.tsx";
import ConvencaoColetiva from "./pages/ConvencaoColetiva.tsx";
import DomingosFeriados from "./pages/DomingosFeriados.tsx";
import Diretoria from "./pages/Diretoria.tsx";
import Noticias from "./pages/Noticias.tsx";
import NoticiaDetalhe from "./pages/NoticiaDetalhe.tsx";
import SolicitacaoDomingosFeriados from "./pages/SolicitacaoDomingosFeriados.tsx";
import AdminLogin from "./pages/AdminLogin.tsx";
import AdminSolicitacoes from "./pages/AdminSolicitacoes.tsx";
import AdminNoticias from "./pages/AdminNoticias.tsx";
import AdminNewsForm from "./pages/AdminNewsForm.tsx";
import { AuthProvider } from "./admin/AuthContext.tsx";
import ProtectedRoute from "./admin/ProtectedRoute.tsx";
import AdminLayout from "./admin/AdminLayout.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <AuthProvider>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/quem-somos" element={<QuemSomos />} />
          <Route path="/servicos" element={<Servicos />} />
          <Route path="/servicos/:slug" element={<ServicoDetalhe />} />
          <Route path="/contato" element={<Contato />} />
          <Route path="/associar-se" element={<AssociarSe />} />
          <Route path="/convencao-coletiva" element={<ConvencaoColetiva />} />
          <Route path="/domingos-e-feriados" element={<DomingosFeriados />} />
          <Route path="/feriados" element={<Navigate to="/domingos-e-feriados" replace />} />
          <Route path="/diretoria" element={<Diretoria />} />
          <Route path="/noticias" element={<Noticias />} />
          <Route path="/noticias/:slug" element={<NoticiaDetalhe />} />
          <Route path="/domingos-e-feriados/solicitar" element={<SolicitacaoDomingosFeriados />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Navigate to="solicitacoes" replace />} />
              <Route path="solicitacoes" element={<AdminSolicitacoes />} />
              <Route path="noticias" element={<AdminNoticias />} />
              <Route path="noticias/nova" element={<AdminNewsForm />} />
              <Route path="noticias/:id" element={<AdminNewsForm />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;