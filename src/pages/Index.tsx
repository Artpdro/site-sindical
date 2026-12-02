import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, CalendarDays, FileText, Phone, Users, MapPin } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LocationMap from "@/components/LocationMap";
import { Button } from "@/components/ui/button";
import logo from "@/assets/logo-sindilojas-scc.png";
import { SINDICATO } from "@/data/sindicato";
import { SERVICOS } from "@/data/servicos";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45 },
};

const atalhos = [
  { icon: FileText, title: "Convenção Coletiva", text: "Regras vigentes para o comércio", to: "/convencao-coletiva" },
  { icon: CalendarDays, title: "Feriados 2026", text: "Calendário e funcionamento", to: "/feriados" },
  { icon: Users, title: "Associe-se", text: "Fortaleça a sua categoria", to: "/associar-se" },
  { icon: Phone, title: "Fale com o Sindicato", text: SINDICATO.telefone, to: "/contato" },
];

const Hero = () => (
  <section className="relative overflow-hidden bg-primary text-primary-foreground">
    <div className="stripes absolute inset-0 opacity-60" aria-hidden />
    <div className="chevron-mark absolute -top-10 right-[8%] hidden h-[115%] w-[420px] bg-accent/90 lg:block" aria-hidden />
    <div className="container relative grid items-center gap-10 py-16 md:py-20 lg:grid-cols-[1.25fr_1fr] lg:py-24">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <p className="eyebrow inline-flex items-center gap-2 border-l-[3px] border-accent pl-3 text-primary-foreground/80">
          Sindicato patronal · Desde {SINDICATO.anoFundacao}
        </p>
        <h1 className="mt-5 font-display text-4xl font-bold leading-[1.08] md:text-5xl lg:text-6xl text-balance">
          A voz do comércio de Santa Cruz do Capibaribe
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-primary-foreground/80 md:text-lg">
          O Sindilojas representa as empresas do comércio de bens e serviços do município, negocia a Convenção
          Coletiva da categoria e orienta empresários no dia a dia do seu negócio.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" variant="secondary" className="rounded-sm" asChild>
            <Link to="/servicos">
              Conheça nossa atuação <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button
            size="lg"
            variant="ghost"
            className="rounded-sm border border-white/30 text-primary-foreground hover:bg-white/10 hover:text-primary-foreground"
            asChild
          >
            <Link to="/contato">
              <MapPin className="mr-2 h-4 w-4" /> Onde estamos
            </Link>
          </Button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="relative mx-auto w-full max-w-sm"
      >
        <div className="bg-white p-6 shadow-2xl">
          <img src={logo} alt="Logo do Sindilojas Santa Cruz do Capibaribe" className="w-full" />
        </div>
        <div className="absolute -bottom-4 -left-4 -z-0 hidden h-full w-full border-2 border-accent md:block" aria-hidden />
      </motion.div>
    </div>
  </section>
);

const Atalhos = () => (
  <section className="relative z-10 -mt-px border-b border-border bg-card">
    <div className="container grid divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
      {atalhos.map((a) => (
        <Link key={a.title} to={a.to} className="group flex items-center gap-4 px-2 py-6 transition-colors hover:bg-secondary lg:px-6">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            <a.icon className="h-5 w-5" />
          </span>
          <span className="flex-1">
            <span className="block text-sm font-semibold text-foreground">{a.title}</span>
            <span className="block text-xs text-muted-foreground">{a.text}</span>
          </span>
          <ArrowUpRight className="h-4 w-4 text-accent opacity-0 transition-opacity group-hover:opacity-100" />
        </Link>
      ))}
    </div>
  </section>
);

const Sobre = () => (
  <section className="py-16 md:py-24">
    <div className="container grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
      <motion.div {...fadeUp}>
        <p className="eyebrow text-accent">O Sindicato</p>
        <h2 className="mt-2 font-display text-3xl font-bold text-primary md:text-4xl">
          Representatividade para quem movimenta a economia da cidade
        </h2>
        <p className="mt-5 leading-relaxed text-muted-foreground">
          O <strong className="text-foreground">{SINDICATO.razaoSocial}</strong> é a entidade sindical patronal que
          representa as empresas do comércio de bens e serviços de Santa Cruz do Capibaribe, no Agreste de Pernambuco.
        </p>
        <p className="mt-4 leading-relaxed text-muted-foreground">
          Em uma cidade reconhecida nacionalmente como um dos maiores polos de confecções do país, o sindicato atua para
          dar segurança às relações de trabalho, defender os interesses do empresariado e contribuir com o
          desenvolvimento do comércio local.
        </p>
        <Button variant="outline" className="mt-7 rounded-sm border-primary text-primary hover:bg-primary hover:text-primary-foreground" asChild>
          <Link to="/quem-somos">
            Saiba mais sobre o sindicato <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </motion.div>

      <motion.dl {...fadeUp} transition={{ duration: 0.45, delay: 0.1 }} className="grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2">
        {[
          { k: "Fundação", v: SINDICATO.fundacao },
          { k: "Base territorial", v: SINDICATO.baseTerritorial },
          { k: "Categoria", v: "Comércio de bens e serviços" },
          { k: "CNPJ", v: SINDICATO.cnpj },
        ].map((item) => (
          <div key={item.k} className="bg-card p-6">
            <dt className="eyebrow text-muted-foreground">{item.k}</dt>
            <dd className="mt-2 font-display text-xl font-semibold text-primary">{item.v}</dd>
          </div>
        ))}
      </motion.dl>
    </div>
  </section>
);

const Atuacao = () => (
  <section className="bg-secondary/60 py-16 md:py-24">
    <div className="container">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="eyebrow text-accent">Atuação</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-primary md:text-4xl">Como o sindicato apoia sua empresa</h2>
        </div>
        <Link to="/servicos" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-accent">
          Ver todos os serviços <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {SERVICOS.map((s, i) => (
          <motion.div key={s.title} {...fadeUp} transition={{ duration: 0.4, delay: i * 0.06 }}>
            <Link
              to={s.link}
              className="group relative flex h-full flex-col border border-border bg-card p-7 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
            >
              <span className="absolute right-6 top-6 font-display text-3xl font-bold text-secondary">
                {String(i + 1).padStart(2, "0")}
              </span>
              <s.icon className="h-7 w-7 text-accent" />
              <h3 className="mt-5 font-display text-lg font-semibold text-primary">{s.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{s.description}</p>
              <span className="mt-5 h-[3px] w-10 bg-accent transition-all group-hover:w-20" />
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

const Localizacao = () => (
  <section className="py-16 md:py-24" id="localizacao">
    <div className="container">
      <div className="mb-10 max-w-2xl">
        <p className="eyebrow text-accent">Localização</p>
        <h2 className="mt-2 font-display text-3xl font-bold text-primary md:text-4xl">Onde estamos</h2>
        <p className="mt-3 text-muted-foreground">
          Nossa sede fica no Centro de Santa Cruz do Capibaribe. Visite-nos ou entre em contato pelos canais abaixo.
        </p>
      </div>
      <motion.div {...fadeUp}>
        <LocationMap />
      </motion.div>
    </div>
  </section>
);

const Chamada = () => (
  <section className="bg-accent text-accent-foreground">
    <div className="container flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center">
      <div>
        <h2 className="font-display text-2xl font-bold md:text-3xl">Sua empresa é do comércio de Santa Cruz?</h2>
        <p className="mt-2 opacity-90">Fale com o Sindilojas e conheça como podemos apoiar o seu negócio.</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button size="lg" className="rounded-sm bg-primary text-primary-foreground hover:bg-primary/90" asChild>
          <Link to="/associar-se">Quero me associar</Link>
        </Button>
        <Button size="lg" variant="ghost" className="rounded-sm border border-white/50 hover:bg-white/15 hover:text-accent-foreground" asChild>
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
      <Atalhos />
      <Sobre />
      <Atuacao />
      <Localizacao />
      <Chamada />
    </main>
    <Footer />
  </div>
);

export default Index;
