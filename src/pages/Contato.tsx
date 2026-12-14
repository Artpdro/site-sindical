import { MapPin, Phone, Mail, Instagram } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import LocationMap from "@/components/LocationMap";
import { SINDICATO, ENDERECO_COMPLETO } from "@/data/sindicato";

const itens = [
  { icon: MapPin, label: "Endereço", value: ENDERECO_COMPLETO, href: undefined },
  { icon: Phone, label: "Telefone", value: SINDICATO.telefone, href: SINDICATO.telefoneHref },
  { icon: Mail, label: "E-mail", value: SINDICATO.email, href: `mailto:${SINDICATO.email}` },
  { icon: Mail, label: "E-mail", value: SINDICATO.emailSecundario, href: `mailto:${SINDICATO.emailSecundario}` },
  { icon: Instagram, label: "Instagram", value: `@${SINDICATO.instagram.usuario}`, href: SINDICATO.instagram.url },
];

const Contato = () => (
  <PageLayout eyebrow="Fale conosco" title="Contato" subtitle="Atendimento às empresas do comércio de Santa Cruz do Capibaribe.">
    <section className="py-14 md:py-20">
      <div className="container">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {itens.map((i) => {
            const body = (
              <>
                <i.icon className="h-6 w-6 text-accent" />
                <p className="eyebrow mt-4 text-muted-foreground">{i.label}</p>
                <p className="mt-1 break-words text-sm font-medium text-foreground">{i.value}</p>
              </>
            );
            return i.href ? (
              <a key={i.label + i.value} href={i.href} target={i.href.startsWith("http") ? "_blank" : undefined} rel={i.href.startsWith("http") ? "noopener noreferrer" : undefined} className="border border-border bg-card p-6 shadow-card transition-shadow hover:shadow-card-hover">{body}</a>
            ) : (
              <div key={i.label + i.value} className="border border-border bg-card p-6 shadow-card">{body}</div>
            );
          })}
        </div>
        <div className="mt-10">
          <LocationMap />
        </div>
      </div>
    </section>
  </PageLayout>
);
export default Contato;
