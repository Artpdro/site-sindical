import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, AlertTriangle, CalendarDays, Phone, Mail } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { requestSchema, formatPhone, onlyDigits, dateParts, TYPE_LABEL, type RequestType } from "@/lib/requests";
import { SINDICATO } from "@/data/sindicato";

type FormState = {
  company_name: string;
  responsible_name: string;
  phone: string;
  email: string;
  request_type: RequestType | "";
  desired_date: string;
  notes: string;
  website: string; // honeypot
};
const empty: FormState = {
  company_name: "", responsible_name: "", phone: "", email: "", request_type: "", desired_date: "", notes: "", website: "",
};

const today = () => {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
};

const SolicitacaoDomingosFeriados = () => {
  const [form, setForm] = useState<FormState>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<{ company: string; type: RequestType; date: string } | null>(null);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    if (form.website) return; // robô: ignora silenciosamente

    const parsed = requestSchema.safeParse({ ...form, notes: form.notes || undefined });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] ??= issue.message;
      setErrors(next);
      return;
    }
    setErrors({});

    if (!isSupabaseConfigured) {
      setSubmitError("O envio de solicitações ainda não está disponível. Tente novamente mais tarde ou ligue para o sindicato.");
      return;
    }

    setSending(true);
    const d = parsed.data;
    const { error } = await supabase.from("holiday_requests").insert({
      company_name: d.company_name,
      responsible_name: d.responsible_name,
      phone: d.phone,
      email: d.email,
      request_type: d.request_type,
      desired_date: d.desired_date,
      notes: d.notes ?? null,
    });
    setSending(false);

    // Só mostramos sucesso quando o banco confirmou o registro.
    if (error) {
      setSubmitError("Não foi possível registrar sua solicitação. Verifique os dados e tente novamente.");
      return;
    }
    setSent({ company: d.company_name, type: d.request_type, date: d.desired_date });
    setForm(empty);
  };

  const err = (k: string) => errors[k] && <p className="mt-1 text-xs text-destructive">{errors[k]}</p>;

  return (
    <PageLayout
      eyebrow="Domingos e Feriados"
      title="Solicitar abertura"
      subtitle="Empresas do comércio: registre aqui o pedido de funcionamento em domingos e feriados."
    >
      <section className="py-12 md:py-16">
        <div className="container grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          {sent ? (
            <div role="status" className="border-2 border-emerald-600 bg-emerald-50 p-8">
              <CheckCircle2 className="h-10 w-10 text-emerald-700" />
              <h2 className="mt-4 font-display text-2xl font-bold text-ink">Solicitação registrada</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                O pedido de abertura em <strong className="text-foreground">{TYPE_LABEL[sent.type].toLowerCase()}</strong>
                {" "}({dateParts(sent.date).full}) da empresa <strong className="text-foreground">{sent.company}</strong> foi recebido e
                está com o status <strong className="text-amber-900">Pendente</strong>.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button className="rounded-none bg-ink hover:bg-primary" onClick={() => setSent(null)}>Enviar outra solicitação</Button>
                <Button variant="outline" className="rounded-none border-ink" asChild>
                  <Link to="/domingos-e-feriados">Voltar</Link>
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="space-y-6 border border-border bg-card p-6 shadow-card md:p-8">
              {!isSupabaseConfigured && (
                <div role="alert" className="flex gap-3 border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  O envio de solicitações ainda não está disponível neste ambiente.
                </div>
              )}

              <fieldset>
                <legend className="text-sm font-medium">Tipo de solicitação *</legend>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  {(["domingo", "feriado"] as const).map((t) => (
                    <label
                      key={t}
                      className={`flex cursor-pointer items-center gap-3 border-2 p-4 transition-colors ${
                        form.request_type === t ? "border-ink bg-secondary" : "border-border hover:border-ink/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="request_type"
                        value={t}
                        checked={form.request_type === t}
                        onChange={() => set("request_type", t)}
                        className="h-4 w-4 accent-[hsl(var(--primary))]"
                      />
                      <span className="font-display text-lg font-semibold text-ink">{TYPE_LABEL[t]}</span>
                    </label>
                  ))}
                </div>
                {err("request_type")}
              </fieldset>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label htmlFor="company_name">Nome da empresa *</Label>
                  <Input id="company_name" className="mt-1.5" maxLength={200} value={form.company_name} onChange={(e) => set("company_name", e.target.value)} aria-invalid={!!errors.company_name} />
                  {err("company_name")}
                </div>
                <div>
                  <Label htmlFor="responsible_name">Responsável *</Label>
                  <Input id="responsible_name" className="mt-1.5" maxLength={200} value={form.responsible_name} onChange={(e) => set("responsible_name", e.target.value)} aria-invalid={!!errors.responsible_name} />
                  {err("responsible_name")}
                </div>
                <div>
                  <Label htmlFor="phone">Telefone / WhatsApp *</Label>
                  <Input id="phone" className="mt-1.5" inputMode="tel" placeholder="(81) 90000-0000" value={form.phone} onChange={(e) => set("phone", formatPhone(onlyDigits(e.target.value).slice(0, 11)))} aria-invalid={!!errors.phone} />
                  {err("phone")}
                </div>
                <div>
                  <Label htmlFor="email">E-mail *</Label>
                  <Input id="email" type="email" className="mt-1.5" maxLength={200} value={form.email} onChange={(e) => set("email", e.target.value)} aria-invalid={!!errors.email} />
                  {err("email")}
                </div>
                <div>
                  <Label htmlFor="desired_date">Data desejada *</Label>
                  <Input id="desired_date" type="date" className="mt-1.5" min={today()} value={form.desired_date} onChange={(e) => set("desired_date", e.target.value)} aria-invalid={!!errors.desired_date} />
                  {err("desired_date")}
                </div>
              </div>

              <div>
                <Label htmlFor="notes">Observações</Label>
                <Textarea id="notes" rows={4} className="mt-1.5" maxLength={1000} value={form.notes} onChange={(e) => set("notes", e.target.value)} />
                <p className="mt-1 text-xs text-muted-foreground">{form.notes.length}/1000</p>
                {err("notes")}
              </div>

              {/* Campo-isca anti-robô: invisível para pessoas */}
              <div className="absolute -left-[9999px]" aria-hidden="true">
                <label htmlFor="website">Não preencha</label>
                <input id="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set("website", e.target.value)} />
              </div>

              {submitError && (
                <p role="alert" className="border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">{submitError}</p>
              )}

              <Button type="submit" size="lg" disabled={sending} className="w-full rounded-none bg-ink hover:bg-primary sm:w-auto">
                {sending ? "Enviando…" : "Enviar solicitação"}
              </Button>
            </form>
          )}

          <aside className="h-fit space-y-6 bg-ink p-8 text-primary-foreground">
            <div>
              <p className="eyebrow text-brass">Como funciona</p>
              <ol className="mt-4 space-y-4 text-sm text-primary-foreground/80">
                <li className="flex gap-3"><span className="mono text-brass">01</span><span>Você preenche e envia o formulário.</span></li>
                <li className="flex gap-3"><span className="mono text-brass">02</span><span>A solicitação fica registrada como <strong className="text-white">Pendente</strong>.</span></li>
                <li className="flex gap-3"><span className="mono text-brass">03</span><span>O sindicato analisa e atualiza o status: Aprovada ou Recusada.</span></li>
              </ol>
            </div>
            <div className="space-y-3 border-t border-white/15 pt-6 text-sm">
              <p className="flex items-center gap-2 text-primary-foreground/70"><CalendarDays className="h-4 w-4 text-brass" /> Dúvidas? Fale com a sede:</p>
              <a href={SINDICATO.telefoneHref} className="flex items-center gap-3 hover:text-brass"><Phone className="h-4 w-4 text-brass" /><span className="mono">{SINDICATO.telefone}</span></a>
              <a href={`mailto:${SINDICATO.email}`} className="flex items-center gap-3 break-all hover:text-brass"><Mail className="h-4 w-4 shrink-0 text-brass" /><span className="mono text-[13px]">{SINDICATO.email}</span></a>
            </div>
          </aside>
        </div>
      </section>
    </PageLayout>
  );
};

export default SolicitacaoDomingosFeriados;
