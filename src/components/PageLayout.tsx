import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ChevronMark from "@/components/ChevronMark";

type PageLayoutProps = { title: string; subtitle?: string; eyebrow?: string; children: ReactNode };

/** Layout das páginas internas: cabeçalho de "documento oficial" sobre papel, com a marca ao fundo. */
const PageLayout = ({ title, subtitle, eyebrow, children }: PageLayoutProps) => (
  <div className="flex min-h-screen flex-col">
    <Header />
    <main className="flex-1">
      <section className="paper relative overflow-hidden border-b-4 border-primary">
        <ChevronMark className="pointer-events-none absolute -right-16 -top-10 hidden h-[130%] text-primary/[0.07] md:block" />
        <div className="container relative py-12 md:py-20">
          <p className="mono flex items-center gap-2 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-primary hover:underline">Início</Link>
            <span className="text-accent">/</span>
            <span className="text-primary">{title}</span>
          </p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            {eyebrow && <p className="eyebrow mt-8 text-accent">{eyebrow}</p>}
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold text-ink md:text-6xl">{title}</h1>
            <div className="mt-5 h-1 w-20 bg-brass" />
            {subtitle && <p className="mt-5 max-w-2xl text-base text-muted-foreground md:text-lg">{subtitle}</p>}
          </motion.div>
        </div>
      </section>
      {children}
    </main>
    <Footer />
  </div>
);

export default PageLayout;
