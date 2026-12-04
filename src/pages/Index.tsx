import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Phone } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LocationMap from "@/components/LocationMap";
import ChevronMark from "@/components/ChevronMark";
import { Button } from "@/components/ui/button";
import logo from "@/assets/logo-sindilojas-scc.png";
import { SINDICATO } from "@/data/sindicato";
import { SERVICOS } from "@/data/servicos";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.5 },
};

const FAIXA = [
  "Comércio de bens e serviços",
  "Santa Cruz do Capibaribe",
  "Convenção Coletiva de Trabalho",
  "Representação sindical",
  "Desde 2010",
];

const Hero = () => (
  <section className="relative overflow-hidden bg-primary text-primary-foreground">
    <div className="stripes absolute inset-0 opacity-40" aria-hidden />
    <ChevronMark className="pointer-events-none absolute -right-24 -top-16 hidden h-[125%] text-accent/30 lg:block" />
    <div className="container relative grid gap-12 pb-28 pt-16 md:pt-24 lg:grid-cols-[1.5fr_1fr] lg:pb-36">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <p className="eyebrow flex items-center gap-3 text-sky">
          <span className="h-px w-10 bg-brass" /> Sindicato patronal do comércio
        </p>
        <h1 className="mt-6 font-display text-[2.6rem] font-bold leading-[1.02] text-balance md:text-6xl lg:text-[4.6rem]">
          A voz do comércio de <span className="italic text-sky">Santa Cruz</span> do Capibaribe
        </h1>
        <p className="mt-7 max-w-xl text-base leading-relaxed text-primary-foreground/75 md:text-lg">
          Representamos as empresas do comércio de bens e serviços do município, negociamos a Convenção Coletiva da
          categoria e orientamos empresários no dia a dia do negócio.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Button size="lg" className="rounded-none bg-accent font-semibold text-white hover:bg-accent/90" asChild>
            <Link to="/servicos">
              Nossa atuação <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button size="lg" variant="ghost" className="rounded-none border border-white/30 text-primary-foreground hover:bg-white/10 hover:text-primary-foreground" asChild>
            <a href="#localizacao">Onde estamos</a>
          </Button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="relative hidden self-end lg:block"
      >
        <div className="absolute -bottom-3 -right-3 h-full w-full border border-brass" aria-hidden />
        <div className="relative bg-white p-5 shadow-2xl">
          <img src={logo} alt="Logo do Sindilojas Santa Cruz do Capibaribe" className="w-full" />
        </div>
      </motion.div>
    </div>
  </section>
);

/** "Ficha" do sindicato, sobreposta à base do hero, como cabeçalho de documento. */
const Ficha = () => (
  <section className="relative z-10 -mt-14">
    <div className="container">
      <dl className="grid divide-y divide-border border border-ink/15 bg-card shadow-card-hover sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {[
          ["Fundação", SINDICATO.fundacao],
          ["Base territorial", SINDICATO.baseTerritorial],
          ["Categoria", "Comércio de bens e serviços"],
          ["CNPJ", SINDICATO.cnpj],
        ].map(([k, v]) => (
          <div key={k} className="p-6">
            <dt className="eyebrow text-muted-foreground">{k}</dt>
            <dd className="mt-2 font-display text-lg font-semibold text-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
);

const Faixa = () => (
  <div className="mt-20 overflow-hidden border-y border-ink bg-accent py-3 text-white" aria-hidden="true">
    <div className="marquee-track flex w-max gap-10 whitespace-nowrap">
      {[...FAIXA, ...FAIXA, ...FAIXA, ...FAIXA].map((t, i) => (
        <span key={i} className="mono flex items-center gap-10 text-xs font-medium uppercase tracking-[0.2em]">
          {t}
          <span className="text-white/60">◆</span>
        </span>
      ))}
    </div>
  </div>
);

const PORTAIS = [
  { to: "/quem-somos", titulo: "O Sindicato", texto: "Quem somos, missão e dados da entidade." },
  { to: "/servicos", titulo: "Serviços", texto: "Como apoiamos as empresas do comércio." },
  { to: "/convencao-coletiva", titulo: "Convenção Coletiva", texto: "Regras e instrumentos da categoria." },
  { to: "/feriados", titulo: "Feriados 2026", texto: "Calendário e funcionamento do comércio." },
  { to: "/diretoria", titulo: "Diretoria", texto: "Quem representa a categoria." },
  { to: "/contato", titulo: "Contato", texto: "Telefone, e-mail, endereço e mapa." },
];

const Portal = () => (
  <section className="paper py-20 md:py-28">
    <div className="container">
      <div className="max-w-2xl">
        <p className="eyebrow text-accent">Navegue pelo site</p>
        <h2 className="mt-3 font-display text-3xl font-bold text-ink md:text-5xl">O que você procura?</h2>
        <p className="mt-4 text-muted-foreground">
          O Sindilojas representa as empresas do comércio de bens e serviços de Santa Cruz do Capibaribe. Escolha uma seção para continuar.
        </p>
      </div>
      <div className="mt-12 grid border-l border-t border-ink/25 sm:grid-cols-2 lg:grid-cols-3">
        {PORTAIS.map((p, i) => (
          <motion.div key={p.to} {...fadeUp} transition={{ duration: 0.4, delay: i * 0.05 }}>
            <Link
              to={p.to}
              className="group relative flex h-full min-h-[210px] flex-col justify-between border-b border-r border-ink/25 p-8 transition-colors hover:bg-ink hover:text-primary-foreground"
            >
              <span className="mono text-xs text-accent group-hover:text-sky">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="font-display text-2xl font-semibold md:text-3xl">{p.titulo}</h3>
                <p className="mt-2 text-sm text-muted-foreground group-hover:text-primary-foreground/70">{p.texto}</p>
              </div>
              <ArrowUpRight className="absolute right-6 top-6 h-5 w-5 text-accent opacity-60 transition-all group-hover:text-sky group-hover:opacity-100" />
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

const Localizacao = () => (
  <section className="py-20 md:py-28" id="localizacao">
    <div className="container">
      <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="eyebrow text-accent">Localização</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-ink md:text-5xl">Onde estamos</h2>
        </div>
        <p className="max-w-sm text-sm text-muted-foreground">
          Nossa sede fica no Centro de Santa Cruz do Capibaribe. Visite-nos ou fale com a equipe pelos canais ao lado.
        </p>
      </div>
      <motion.div {...fadeUp}>
        <LocationMap />
      </motion.div>
    </div>
  </section>
);

const Chamada = () => (
  <section className="border-t-4 border-brass bg-ink text-primary-foreground">
    <div className="container flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center">
      <div>
        <h2 className="font-display text-3xl font-bold md:text-4xl">Sua empresa é do comércio de Santa Cruz?</h2>
        <p className="mt-2 text-primary-foreground/70">Fale com o Sindilojas e conheça como podemos apoiar o seu negócio.</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button size="lg" className="rounded-none bg-accent font-semibold text-white hover:bg-accent/90" asChild>
          <Link to="/associar-se">Quero me associar</Link>
        </Button>
        <Button size="lg" variant="ghost" className="rounded-none border border-white/30 text-primary-foreground hover:bg-white/10 hover:text-primary-foreground" asChild>
          <a href={SINDICATO.telefoneHref}>
            <Phone className="mr-2 h-4 w-4" /> {SINDICATO.telefone}
          </a>
        </Button>
      </div>
    </div>
  </section>
);

const Index = () => (
  <div className="flex min-h-screen flex-col">
    <Header />
    <main className="flex-1">
      <Hero />
      <Ficha />
      <Faixa />
      <Portal />
      <Localizacao />
      <Chamada />
    </main>
    <Footer />
  </div>
);

export default Index;
