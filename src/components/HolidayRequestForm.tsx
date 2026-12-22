import { useState } from "react";
import { CheckCircle2, AlertCircle, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ApiError, apiJson } from "@/lib/api";

const MUNICIPIOS = ["Olinda", "Paulista", "Abreu e Lima", "Igarassu", "Itapissuma", "Ilha de Itamaracá"];

const emptyForm = {
  company: "",
  cnpj: "",
  municipality: "",
  applicant_name: "",
  applicant_role: "",
  email: "",
  phone: "",
  holiday_date: "",
  holiday_name: "",
  hours: "",
  notes: "",
  website: "", // honeypot (campo invisível anti-robô)
};
type FormState = typeof emptyForm;
type Errors = Partial<Record<keyof FormState, string>>;

const onlyDigits = (s: string) => s.replace(/\D/g, "");
const maskCnpj = (v: string) => {
  const d = onlyDigits(v).slice(0, 14);
  return d
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
};
const maskPhone = (v: string) => {
  const d = onlyDigits(v).slice(0, 11);
  if (d.length <= 2) return d ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

const validCnpj = (value: string) => {
  const c = onlyDigits(value);
  if (c.length !== 14 || /^(\d)\1{13}$/.test(c)) return false;
  for (const len of [12, 13]) {
    let sum = 0;
    let w = len - 7;
    for (let i = 0; i < len; i++) {
      sum += Number(c[i]) * w;
      w = w === 2 ? 9 : w - 1;
    }
    const dv = sum % 11 < 2 ? 0 : 11 - (sum % 11);
    if (Number(c[len]) !== dv) return false;
  }
  return true;
};

const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const validate = (f: FormState): Errors => {
  const e: Errors = {};
  if (!f.company.trim()) e.company = "Informe a razão social ou nome da empresa.";
  if (!validCnpj(f.cnpj)) e.cnpj = "CNPJ inválido.";
  if (!f.municipality) e.municipality = "Selecione o município.";
  if (!f.applicant_name.trim()) e.applicant_name = "Informe o nome do solicitante.";
  if (!f.applicant_role) e.applicant_role = "Informe se você é sócio ou contador.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "E-mail inválido.";
  if (onlyDigits(f.phone).length < 10) e.phone = "Telefone inválido (informe DDD + número).";
  if (!f.holiday_date) e.holiday_date = "Informe a data do feriado.";
  else if (f.holiday_date < todayIso()) e.holiday_date = "A data do feriado não pode estar no passado.";
  return e;
};

const FieldError = ({ id, msg }: { id: string; msg?: string }) =>
  msg ? (
    <p id={id} role="alert" className="mt-1 text-xs text-destructive">
      {msg}
    </p>
  ) : null;

const HolidayRequestForm = () => {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState("");
  const [protocol, setProtocol] = useState<number | null>(null);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (sending) return;
    setFailure("");
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(`hf-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    setSending(true);
    try {
      const res = await apiJson<{ protocol: number }>("/api/holiday.php", form);
      setProtocol(res.protocol);
      setForm(emptyForm);
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields as Errors);
      setFailure(err instanceof ApiError ? err.message : "Não foi possível enviar sua solicitação. Tente novamente.");
    } finally {
      setSending(false);
    }
  };

  if (protocol !== null) {
    return (
      <div role="status" className="border border-primary/30 bg-primary/5 p-6 text-center md:p-8">
        <CheckCircle2 className="mx-auto h-10 w-10 text-primary" />
        <h3 className="mt-3 font-display text-lg font-bold text-foreground">Solicitação enviada com sucesso!</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Recebemos o seu pedido e entraremos em contato pelo e-mail ou telefone informados.
        </p>
        <p className="mt-3 text-sm font-semibold text-foreground">Protocolo nº {String(protocol).padStart(5, "0")}</p>
        <Button className="mt-5" variant="outline" onClick={() => setProtocol(null)}>
          Fazer nova solicitação
        </Button>
      </div>
    );
  }

  const invalid = (k: keyof FormState) => (errors[k] ? true : undefined);

  return (
    <form onSubmit={submit} noValidate className="border border-border bg-card p-5 shadow-card md:p-7">
      {/* Honeypot: invisível para pessoas */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Não preencha este campo
          <input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set("website", e.target.value)} />
        </label>
      </div>

      {failure && (
        <div role="alert" className="mb-5 flex items-start gap-2 border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{failure}</span>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <Label htmlFor="hf-company">Razão social / Empresa *</Label>
          <Input id="hf-company" className="mt-1.5" value={form.company} maxLength={190} aria-invalid={invalid("company")} onChange={(e) => set("company", e.target.value)} />
          <FieldError id="hf-company-err" msg={errors.company} />
        </div>

        <div>
          <Label htmlFor="hf-cnpj">CNPJ *</Label>
          <Input id="hf-cnpj" className="mt-1.5" inputMode="numeric" placeholder="00.000.000/0000-00" value={form.cnpj} aria-invalid={invalid("cnpj")} onChange={(e) => set("cnpj", maskCnpj(e.target.value))} />
          <FieldError id="hf-cnpj-err" msg={errors.cnpj} />
        </div>

        <div>
          <Label htmlFor="hf-municipality">Município *</Label>
          <Select value={form.municipality} onValueChange={(v) => set("municipality", v)}>
            <SelectTrigger id="hf-municipality" className="mt-1.5" aria-invalid={invalid("municipality")}>
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              {MUNICIPIOS.map((m) => (
                <SelectItem key={m} value={m}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError id="hf-municipality-err" msg={errors.municipality} />
        </div>

        <div>
          <Label htmlFor="hf-applicant_name">Nome do solicitante *</Label>
          <Input id="hf-applicant_name" className="mt-1.5" value={form.applicant_name} maxLength={150} aria-invalid={invalid("applicant_name")} onChange={(e) => set("applicant_name", e.target.value)} />
          <FieldError id="hf-applicant_name-err" msg={errors.applicant_name} />
        </div>

        <div>
          <Label htmlFor="hf-applicant_role">Você é *</Label>
          <Select value={form.applicant_role} onValueChange={(v) => set("applicant_role", v)}>
            <SelectTrigger id="hf-applicant_role" className="mt-1.5" aria-invalid={invalid("applicant_role")}>
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="socio">Sócio da empresa</SelectItem>
              <SelectItem value="contador">Contador</SelectItem>
            </SelectContent>
          </Select>
          <FieldError id="hf-applicant_role-err" msg={errors.applicant_role} />
        </div>

        <div>
          <Label htmlFor="hf-email">E-mail *</Label>
          <Input id="hf-email" type="email" className="mt-1.5" placeholder="seu@email.com" value={form.email} maxLength={190} aria-invalid={invalid("email")} onChange={(e) => set("email", e.target.value)} />
          <FieldError id="hf-email-err" msg={errors.email} />
        </div>

        <div>
          <Label htmlFor="hf-phone">Telefone / WhatsApp *</Label>
          <Input id="hf-phone" type="tel" inputMode="tel" className="mt-1.5" placeholder="(81) 90000-0000" value={form.phone} aria-invalid={invalid("phone")} onChange={(e) => set("phone", maskPhone(e.target.value))} />
          <FieldError id="hf-phone-err" msg={errors.phone} />
        </div>

        <div>
          <Label htmlFor="hf-holiday_date">Data do feriado *</Label>
          <Input id="hf-holiday_date" type="date" className="mt-1.5" min={todayIso()} value={form.holiday_date} aria-invalid={invalid("holiday_date")} onChange={(e) => set("holiday_date", e.target.value)} />
          <FieldError id="hf-holiday_date-err" msg={errors.holiday_date} />
        </div>

        <div>
          <Label htmlFor="hf-holiday_name">Feriado</Label>
          <Input id="hf-holiday_name" className="mt-1.5" placeholder="Ex.: Tiradentes" value={form.holiday_name} maxLength={150} onChange={(e) => set("holiday_name", e.target.value)} />
        </div>

        <div className="md:col-span-2">
          <Label htmlFor="hf-hours">Horário de funcionamento pretendido</Label>
          <Input id="hf-hours" className="mt-1.5" placeholder="Ex.: 08h às 18h" value={form.hours} maxLength={80} onChange={(e) => set("hours", e.target.value)} />
        </div>

        <div className="md:col-span-2">
          <Label htmlFor="hf-notes">Observações</Label>
          <Textarea id="hf-notes" className="mt-1.5" rows={4} value={form.notes} maxLength={2000} onChange={(e) => set("notes", e.target.value)} />
        </div>
      </div>

      <Button type="submit" size="lg" className="mt-6 w-full md:w-auto" disabled={sending}>
        {sending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
        {sending ? "Enviando..." : "Enviar solicitação"}
      </Button>
    </form>
  );
};

export default HolidayRequestForm;
