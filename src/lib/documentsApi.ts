import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { documentos as estaticos } from "@/data/convencoes";
import { DOCUMENT_TYPES, fileExtension, validateDocumentFile, type DocumentRow, type DocumentSection } from "@/lib/documents";

export const DOCUMENTS_BUCKET = "documents";

/** Conteúdo estático (src/data/convencoes.ts): usado SOMENTE se o banco estiver indisponível. */
const fallback = (section: DocumentSection): DocumentRow[] =>
  (section === "cct" || section === "aditivo" || section === "complementar" ? estaticos[section] : []).map((d) => ({
    id: `static-${d.id}`, section, title: d.titulo,
    description: [d.vigencia, d.descricao].filter(Boolean).join(" – ") || null,
    file_url: d.url, file_path: null, file_name: null, file_size: null, mime: "application/pdf",
    created_at: "", updated_at: "",
  }));

/** Documentos publicados de uma seção (mais recentes primeiro). */
export async function fetchDocuments(section: DocumentSection): Promise<DocumentRow[]> {
  if (!isSupabaseConfigured) return fallback(section);
  const { data, error } = await supabase.from("documents").select("*").eq("section", section).order("created_at", { ascending: false });
  if (error) return fallback(section);
  return (data ?? []) as DocumentRow[];
}

/* ---------------------------- Administração ---------------------------- */

export async function listAllDocuments(): Promise<DocumentRow[]> {
  const { data, error } = await supabase.from("documents").select("*").order("created_at", { ascending: false });
  if (error) throw new Error("Não foi possível carregar os documentos.");
  return (data ?? []) as DocumentRow[];
}

async function uploadFile(section: DocumentSection, file: File) {
  const msg = await validateDocumentFile(file);
  if (msg) throw new Error(msg);
  const ext = fileExtension(file.name);
  const mime = DOCUMENT_TYPES[ext].mime;
  const path = `${section}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(DOCUMENTS_BUCKET).upload(path, file, { contentType: mime, cacheControl: "3600" });
  if (error) throw new Error("Falha ao enviar o arquivo. Tente novamente.");
  const url = supabase.storage.from(DOCUMENTS_BUCKET).getPublicUrl(path).data.publicUrl;
  return { path, url, mime, name: file.name, size: file.size };
}

/** Remove um arquivo do storage (apenas objetos do nosso bucket). Falhas são ignoradas. */
export async function removeStoredFile(path: string | null | undefined) {
  if (path) await supabase.storage.from(DOCUMENTS_BUCKET).remove([path]);
}

interface DocInput { section: DocumentSection; title: string; description: string; file?: File | null }

const checkText = (i: DocInput) => {
  if (i.title.trim().length < 3 || i.title.trim().length > 200) throw new Error("Informe o título (3 a 200 caracteres).");
  if (i.description.length > 500) throw new Error("A descrição deve ter no máximo 500 caracteres.");
};

export async function createDocument(input: DocInput): Promise<void> {
  checkText(input);
  if (!input.file) throw new Error("Selecione o arquivo.");
  const up = await uploadFile(input.section, input.file);
  const { error } = await supabase.from("documents").insert({
    section: input.section, title: input.title.trim(), description: input.description.trim() || null,
    file_url: up.url, file_path: up.path, file_name: up.name, file_size: up.size, mime: up.mime,
  });
  if (error) { await removeStoredFile(up.path); throw new Error("Não foi possível salvar o documento."); }
}

/** Atualiza dados e, se `file` for informado, substitui o arquivo (o antigo é apagado depois). */
export async function updateDocument(row: DocumentRow, input: DocInput): Promise<void> {
  checkText(input);
  const patch: Record<string, unknown> = { section: input.section, title: input.title.trim(), description: input.description.trim() || null };
  let up: Awaited<ReturnType<typeof uploadFile>> | null = null;
  if (input.file) {
    up = await uploadFile(input.section, input.file);
    Object.assign(patch, { file_url: up.url, file_path: up.path, file_name: up.name, file_size: up.size, mime: up.mime });
  }
  const { error } = await supabase.from("documents").update(patch).eq("id", row.id);
  if (error) { if (up) await removeStoredFile(up.path); throw new Error("Não foi possível salvar as alterações."); }
  if (up) await removeStoredFile(row.file_path);
}

export async function deleteDocument(row: DocumentRow): Promise<void> {
  const { error } = await supabase.from("documents").delete().eq("id", row.id);
  if (error) throw new Error("Não foi possível excluir o documento.");
  await removeStoredFile(row.file_path);
}
