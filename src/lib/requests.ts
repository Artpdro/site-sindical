import { z } from "zod";

export type RequestType = "domingo" | "feriado";

export const TYPE_LABEL: Record<RequestType, string> = { domingo: "Domingo", feriado: "Feriado" };

export const onlyDigits = (v: string) => v.replace(/\D/g, "");

export const formatPhone = (v: string) => {
  const d = onlyDigits(v);
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return v;
};

/** yyyy-mm-dd -> partes, sem passar por Date (evita deslocamento de fuso). */
export const dateParts = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return {
    day: String(d).padStart(2, "0"),
    month: dt.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "").toUpperCase(),
    year: String(y),
    weekday: dt.toLocaleDateString("pt-BR", { weekday: "long" }),
    full: dt.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" }),
  };
};

const todayISO = () => {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
};

/** Validação do formulário público (não existe campo de CNPJ). */
export const requestSchema = z.object({
  company_name: z.string().trim().min(2, "Informe o nome da empresa.").max(200, "Máximo de 200 caracteres."),
  responsible_name: z.string().trim().min(2, "Informe o nome do responsável.").max(200, "Máximo de 200 caracteres."),
  phone: z
    .string()
    .transform(onlyDigits)
    .refine((v) => v.length === 10 || v.length === 11, "Informe um telefone com DDD."),
  email: z.string().trim().email("Informe um e-mail válido.").max(200, "Máximo de 200 caracteres."),
  request_type: z.enum(["domingo", "feriado"], { required_error: "Selecione o tipo de solicitação." }),
  desired_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Informe a data desejada.")
    .refine((v) => v >= todayISO(), "A data não pode ser anterior a hoje."),
  notes: z.string().trim().max(1000, "Máximo de 1000 caracteres.").optional(),
});
export type RequestInput = z.infer<typeof requestSchema>;
