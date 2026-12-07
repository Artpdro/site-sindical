import { z } from "zod";

export type RequestStatus = "pending" | "approved" | "rejected";
export type RequestType = "domingo" | "feriado";

export interface HolidayRequest {
  id: string;
  company_name: string;
  responsible_name: string;
  phone: string;
  email: string;
  request_type: RequestType;
  desired_date: string; // yyyy-mm-dd
  notes: string | null;
  status: RequestStatus;
  created_at: string;
  updated_at: string;
}

/** Aparência de cada status (classes Tailwind completas, para o JIT enxergar). */
export const STATUS_META: Record<
  RequestStatus,
  { label: string; plural: string; badge: string; bar: string; tile: string }
> = {
  pending: {
    label: "Pendente",
    plural: "Pendentes",
    badge: "bg-amber-100 text-amber-900 border-amber-300",
    bar: "bg-amber-500",
    tile: "border-amber-400 bg-amber-50",
  },
  approved: {
    label: "Aprovada",
    plural: "Aprovadas",
    badge: "bg-emerald-100 text-emerald-900 border-emerald-300",
    bar: "bg-emerald-600",
    tile: "border-emerald-300 bg-emerald-50",
  },
  rejected: {
    label: "Recusada",
    plural: "Recusadas",
    badge: "bg-red-100 text-red-900 border-red-300",
    bar: "bg-red-600",
    tile: "border-red-300 bg-red-50",
  },
};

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

export const timeAgo = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "agora há pouco";
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.floor(h / 24);
  if (d < 30) return `há ${d} ${d === 1 ? "dia" : "dias"}`;
  return new Date(iso).toLocaleDateString("pt-BR");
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
