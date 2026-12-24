export type DocumentSection =
  | "cct-comercio" | "aditivo-comercio"
  | "cct-supermercado" | "aditivo-supermercado"
  | "complementar" | "feriados";

export interface SectionInfo {
  key: DocumentSection;
  label: string;
  page: string;
  empty: string;
  /** Agrupamento exibido na página de Convenções Coletivas (ex.: Comércio, Supermercados). */
  group?: string;
}

/** Seções do site que recebem documentos. A chave é a mesma da coluna documents.section. */
export const DOCUMENT_SECTIONS: SectionInfo[] = [
  { key: "cct-comercio", group: "Comércio", label: "Convenção Coletiva de Trabalho (CCT)", page: "Convenções Coletivas", empty: "Nenhuma convenção coletiva do comércio disponível no momento." },
  { key: "aditivo-comercio", group: "Comércio", label: "Termos Aditivos", page: "Convenções Coletivas", empty: "Nenhum termo aditivo do comércio disponível no momento." },
  { key: "cct-supermercado", group: "Supermercados", label: "Convenção Coletiva de Trabalho (CCT)", page: "Convenções Coletivas", empty: "Nenhuma convenção coletiva de supermercados disponível no momento." },
  { key: "aditivo-supermercado", group: "Supermercados", label: "Termos Aditivos", page: "Convenções Coletivas", empty: "Nenhum termo aditivo de supermercados disponível no momento." },
  { key: "complementar", label: "Documentos Complementares", page: "Convenções Coletivas", empty: "Nenhum documento complementar disponível no momento." },
  { key: "feriados", label: "Documentos de Feriados", page: "Feriados", empty: "" },
];

/** Nome completo da seção, usado no painel e em listagens (ex.: "Comércio – Termos Aditivos"). */
export const sectionFullLabel = (s: Pick<SectionInfo, "group" | "label">) => (s.group ? `${s.group} – ${s.label}` : s.label);

export interface DocumentRow {
  id: string;
  section: DocumentSection;
  title: string;
  description: string | null;
  file_url: string;
  file_path: string | null;
  file_name: string | null;
  file_size: number | null;
  mime: string | null;
  created_at: string;
  updated_at: string;
}

export const MAX_DOCUMENT_BYTES = 15 * 1024 * 1024;

/** Formatos aceitos: extensão -> tipo MIME e assinatura (primeiros bytes) esperada do arquivo. */
export const DOCUMENT_TYPES: Record<string, { mime: string; magic: number[] }> = {
  pdf: { mime: "application/pdf", magic: [0x25, 0x50, 0x44, 0x46] },
  doc: { mime: "application/msword", magic: [0xd0, 0xcf, 0x11, 0xe0] },
  xls: { mime: "application/vnd.ms-excel", magic: [0xd0, 0xcf, 0x11, 0xe0] },
  ppt: { mime: "application/vnd.ms-powerpoint", magic: [0xd0, 0xcf, 0x11, 0xe0] },
  docx: { mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", magic: [0x50, 0x4b, 0x03, 0x04] },
  xlsx: { mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", magic: [0x50, 0x4b, 0x03, 0x04] },
  pptx: { mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation", magic: [0x50, 0x4b, 0x03, 0x04] },
  jpg: { mime: "image/jpeg", magic: [0xff, 0xd8, 0xff] },
  jpeg: { mime: "image/jpeg", magic: [0xff, 0xd8, 0xff] },
  png: { mime: "image/png", magic: [0x89, 0x50, 0x4e, 0x47] },
};

export const DOCUMENT_ACCEPT = Object.keys(DOCUMENT_TYPES).map((e) => `.${e}`).join(",");

export const fileExtension = (name: string) => (name.includes(".") ? name.split(".").pop()!.toLowerCase() : "");

/** Valida extensão, tamanho e assinatura real do arquivo. Retorna a mensagem de erro ou null se válido. */
export async function validateDocumentFile(file: Pick<File, "name" | "size" | "slice">): Promise<string | null> {
  const ext = fileExtension(file.name);
  const type = DOCUMENT_TYPES[ext];
  if (!type) return "Formato não permitido. Use PDF, Word, Excel, PowerPoint, JPG ou PNG.";
  if (/\.(php\d?|phtml|phar|js|html?|exe|sh|bat|svg)\./i.test(file.name)) return "Nome de arquivo não permitido.";
  if (file.size <= 0) return "O arquivo está vazio.";
  if (file.size > MAX_DOCUMENT_BYTES) return `O arquivo excede ${MAX_DOCUMENT_BYTES / 1024 / 1024} MB.`;
  const head = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  if (!type.magic.every((b, i) => head[i] === b)) return `O conteúdo do arquivo não corresponde ao formato .${ext}.`;
  return null;
}

export const formatBytes = (n: number | null | undefined) =>
  n == null ? "" : n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;
