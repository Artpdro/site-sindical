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

const anosDeHistoria = new Date().getFullYear() - SINDICATO.anoFundacao;

const FAIXA = [
  "Comércio de bens e serviços",
  "Santa Cruz do Capibaribe",
  "Convenção Coletiva de Trabalho",
  "Representação sindical",
  "Desde 2010",
];

const Hero = () => (
  <section className="relative overflow-hidden bg-ink text-primary-foreground">
    <div className="stripes absolute inset-0 opacity-40" aria-hidden />
    <ChevronMark className="pointer-events-none absolute -right-24 -top-16 hidden h-[125%] text-accent/30 lg:block" />
    <div className="container relative grid gap-12 pb-28 pt-16 md:pt-24 lg:grid-cols-[1.5fr_1fr] lg:pb-36">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <p className="eyebrow flex items-center gap-3 text-brass">
          <span className="h-px w-10 bg-brass" /> Sindicato patronal do comércio
        </p>
        <h1 className="mt-6 font-display text-[2.6rem] font-bold leading-[1.02] text-balance md:text-6xl lg:text-[4.6rem]">
          A voz do comércio de <span className="italic text-accent">Santa Cruz</span> do Capibaribe
        </h1>
        <p className="mt-7 max-w-xl text-base leading-relaxed text-primary-foreground/75 md:text-lg">
          Representamos as empresas do comércio de bens e serviços do município, negociamos a Convenção Coletiva da
          categoria e orientamos empresários no dia a dia do negócio.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Button size="lg" className="rounded-none bg-brass font-semibold text-ink hover:bg-brass/90" asChild>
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
  <div className="mt-20 overflow-hidden border-y border-ink bg-brass py-3 text-ink" aria-hidden="true">
    <div className="marquee-track flex w-max gap-10 whitespace-nowrap">
      {[...FAIXA, ...FAIXA, ...FAIXA, ...FAIXA].map((t, i) => (
        <span key={i} className="mono flex items-center gap-10 text-xs font-medium uppercase tracking-[0.2em]">
          {t}
          <span className="text-ink/50">◆</span>
        </span>
      ))}
    </div>
  </div>
);

const Sobre = () => (
  <section className="paper py-20 md:py-28">
    <div className="container grid gap-14 lg:grid-cols-[1fr_1.3fr] lg:items-start">
      <motion.div {...fadeUp} className="lg:sticky lg:top-28">
        <p className="eyebrow text-accent">O Sindicato</p>
        <p className="mt-4 font-display text-[7rem] font-bold leading-none text-ink md:text-[9rem]">{anosDeHistoria}</p>
        <p className="mt-1 font-display text-xl text-primary">anos defendendo o comércio de Santa Cruz</p>
        <div className="mt-6 h-1 w-20 bg-brass" />
      </motion.div>

      <motion.div {...fadeUp} transition={{ duration: 0.5, delay: 0.1 }} className="space-y-6">
        <h2 className="font-display text-3xl font-bold leading-tight text-ink md:text-4xl">
          Representatividade para quem movimenta a economia da cidade
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          <span className="mono mr-2 text-xs font-semibold text-accent">Art. 1º</span>
          O <strong className="text-foreground">{SINDICATO.razaoSocial}</strong> é a entidade sindical patronal que
          representa as empresas do comércio de bens e serviços de Santa Cruz do Capibaribe, no Agreste de Pernambuco.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          <span className="mono mr-2 text-xs font-semibold text-accent">Art. 2º</span>
          Em uma cidade reconhecida como um dos maiores polos de confecções do país, o sindicato atua para dar segurança
          às relações de trabalho, defender os interesses do empresariado e contribuir com o desenvolvimento do comércio
          local.
        </p>
        <Button variant="outline" className="rounded-none border-ink text-ink hover:bg-ink hover:text-primary-foreground" asChild>
          <Link to="/quem-somos">
            Saiba mais sobre o sindicato <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </motion.div>
    </div>
  </section>
);

const Atuacao = () => (
  <section className="bg-primary py-20 text-primary-foreground md:py-28">
    <div className="container">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="eyebrow text-brass">Atuação</p>
          <h2 className="mt-3 max-w-xl font-display text-3xl font-bold md:text-5xl">Como o sindicato apoia sua empresa</h2>
        </div>
        <Link to="/servicos" className="mono inline-flex items-center gap-2 text-xs uppercase tracking-widest text-brass hover:underline">
          Ver todos os serviços <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <ul className="mt-14 border-t border-white/25">
        {SERVICOS.map((s, i) => (
          <motion.li key={s.title} {...fadeUp} transition={{ duration: 0.4, delay: i * 0.05 }}>
            <Link
              to={s.link}
              className="group grid items-center gap-x-8 gap-y-2 border-b border-white/25 px-2 py-7 transition-colors hover:bg-white/[0.06] md:grid-cols-[70px_1fr_1.2fr_40px] md:px-4"
            >
              <span className="mono text-sm text-brass">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="font-display text-2xl font-semibold transition-transform group-hover:translate-x-1">{s.title}</h3>
              <p className="text-sm leading-relaxed text-primary-foreground/70">{s.description}</p>
              <ArrowUpRight className="hidden h-5 w-5 text-brass opacity-40 transition-all group-hover:opacity-100 md:block" />
            </Link>
          </motion.li>
        ))}
      </ul>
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
        <Button size="lg" className="rounded-none bg-brass font-semibold text-ink hover:bg-brass/90" asChild>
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
      <Sobre />
      <Atuacao />
      <Localizacao />
      <Chamada />
    </main>
    <Footer />
  </div>
);

export default Index;
