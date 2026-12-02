import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

type PageLayoutProps = {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  children: ReactNode;
};

/** Layout padrão das páginas internas: cabeçalho institucional com faixas da logo + breadcrumb. */
const PageLayout = ({ title, subtitle, eyebrow, children }: PageLayoutProps) => (
  <div className="flex min-h-screen flex-col">
    <Header />
    <main className="flex-1">
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="stripes absolute inset-y-0 right-0 hidden w-1/2 md:block" aria-hidden />
        <div
          className="chevron-mark absolute -right-10 top-0 hidden h-full w-72 bg-accent/80 md:block"
          aria-hidden
        />
        <div className="container relative py-12 md:py-16">
          <nav className="flex items-center gap-1 text-xs opacity-75" aria-label="Breadcrumb">
            <Link to="/" className="hover:underline">
              Início
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span>{title}</span>
          </nav>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            {eyebrow && <p className="eyebrow mt-6 text-accent-foreground/80">{eyebrow}</p>}
            <h1 className="mt-2 max-w-2xl font-display text-3xl font-bold md:text-5xl">{title}</h1>
            {subtitle && <p className="mt-4 max-w-2xl text-base opacity-80 md:text-lg">{subtitle}</p>}
          </motion.div>
        </div>
      </section>
      {children}
    </main>
    <Footer />
  </div>
);

export default PageLayout;
