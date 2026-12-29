import { apiGet, apiPost, ApiError } from "@/lib/api";
import { documentos as estaticos } from "@/data/convencoes";
import { validateDocumentFile, type DocumentRow, type DocumentSection } from "@/lib/documents";

/** Conteúdo estático (src/data/convencoes.ts): usado SOMENTE se a API estiver indisponível. */
const fallback = (section: DocumentSection): DocumentRow[] =>
  (section === "feriados" ? [] : estaticos[section]).map((d) => ({
    id: `static-${d.id}`, section, title: d.titulo,
    description: [d.vigencia, d.descricao].filter(Boolean).join(" – ") || null,
    file_url: d.url, file_path: null, file_name: null, file_size: null, mime: "application/pdf",
    created_at: "", updated_at: "",
  }));

/** Documentos publicados de uma seção (mais recentes primeiro). */
export async function fetchDocuments(section: DocumentSection): Promise<DocumentRow[]> {
  try {
    return (await apiGet<{ items: DocumentRow[] }>(`/api/documents.php?section=${section}`)).items;
  } catch {
    return fallback(section);
  }
}

/* ---------------------------- Administração ---------------------------- */

const fail = (e: unknown, fallback: string): never => {
  throw new Error(e instanceof ApiError && e.status > 0 && e.status < 500 ? e.message : fallback);
};

export async function listAllDocuments(): Promise<DocumentRow[]> {
  try {
    return (await apiGet<{ items: DocumentRow[] }>("/api/documents.php?admin=1")).items;
  } catch (e) { return fail(e, "Não foi possível carregar os documentos."); }
}

interface DocInput { section: DocumentSection; title: string; description: string; file?: File | null }

const checkText = (i: DocInput) => {
  if (i.title.trim().length < 3 || i.title.trim().length > 200) throw new Error("Informe o título (3 a 200 caracteres).");
  if (i.description.length > 500) throw new Error("A descrição deve ter no máximo 500 caracteres.");
};

const toForm = (input: DocInput, id?: string) => {
  const fd = new FormData();
  if (id) fd.append("id", id);
  fd.append("section", input.section);
  fd.append("title", input.title.trim());
  fd.append("description", input.description.trim());
  if (input.file) fd.append("file", input.file);
  return fd;
};

export async function createDocument(input: DocInput): Promise<void> {
  checkText(input);
  if (!input.file) throw new Error("Selecione o arquivo.");
  const msg = await validateDocumentFile(input.file);
  if (msg) throw new Error(msg);
  try {
    await apiPost("/api/documents.php?action=create", toForm(input));
  } catch (e) { fail(e, "Não foi possível salvar o documento."); }
}

/** Atualiza dados e, se `file` for informado, substitui o arquivo (o antigo é apagado depois). */
export async function updateDocument(row: DocumentRow, input: DocInput): Promise<void> {
  checkText(input);
  if (input.file) {
    const msg = await validateDocumentFile(input.file);
    if (msg) throw new Error(msg);
  }
  try {
    await apiPost("/api/documents.php?action=update", toForm(input, row.id));
  } catch (e) { fail(e, "Não foi possível salvar as alterações."); }
}

export async function deleteDocument(row: DocumentRow): Promise<void> {
  try {
    await apiPost("/api/documents.php?action=delete", toForm({ section: row.section, title: row.title, description: "" }, row.id));
  } catch (e) { fail(e, "Não foi possível excluir o documento."); }
}
