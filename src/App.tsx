import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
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
import Feriados from "./pages/Feriados.tsx";
import Diretoria from "./pages/Diretoria.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/quem-somos" element={<QuemSomos />} />
          <Route path="/servicos" element={<Servicos />} />
          <Route path="/servicos/:slug" element={<ServicoDetalhe />} />
          <Route path="/contato" element={<Contato />} />
          <Route path="/associar-se" element={<AssociarSe />} />
          <Route path="/convencao-coletiva" element={<ConvencaoColetiva />} />
          <Route path="/feriados" element={<Feriados />} />
          <Route path="/diretoria" element={<Diretoria />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;