import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, FileText, Loader2, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { createDocument, deleteDocument, listAllDocuments, updateDocument } from "@/lib/documentsApi";
import {
  DOCUMENT_ACCEPT, DOCUMENT_SECTIONS, MAX_DOCUMENT_BYTES, formatBytes, sectionFullLabel, validateDocumentFile,
  type DocumentRow, type DocumentSection,
} from "@/lib/documents";

const sectionLabel = (k: string) => DOCUMENT_SECTIONS.find((s) => s.key === k);
const dateBr = (iso: string) => new Date(iso).toLocaleDateString("pt-BR");

const DocumentsManager = () => {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-documents"], queryFn: listAllDocuments });
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState<DocumentRow | "new" | null>(null);
  const [removing, setRemoving] = useState<DocumentRow | null>(null);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin-documents"] });
    qc.invalidateQueries({ queryKey: ["documents"] });
  };

  const del = useMutation({
    mutationFn: deleteDocument,
    onSuccess: () => { refresh(); setRemoving(null); toast({ title: "Documento excluído" }); },
    onError: (e: Error) => toast({ title: "Não foi possível excluir", description: e.message, variant: "destructive" }),
  });

  const items = (data ?? []).filter((d) => filter === "all" || d.section === filter);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Documentos</h1>
          <p className="text-sm text-muted-foreground">Envie, substitua ou exclua os arquivos das páginas do site. A alteração aparece no site na hora.</p>
        </div>
        <Button onClick={() => setEditing("new")}><Plus className="mr-1.5 h-4 w-4" />Novo documento</Button>
      </div>

      <div className="mt-5 w-full sm:w-80">
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger aria-label="Filtrar por seção"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as seções ({data?.length ?? 0})</SelectItem>
            {DOCUMENT_SECTIONS.map((s) => (
              <SelectItem key={s.key} value={s.key}>{s.page} — {sectionFullLabel(s)} ({data?.filter((d) => d.section === s.key).length ?? 0})</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-4 space-y-2">
        {isLoading && <p className="border border-border bg-card p-8 text-center text-sm text-muted-foreground">Carregando…</p>}
        {error && <p className="border border-border bg-card p-8 text-center text-sm text-destructive">Erro ao carregar documentos. Verifique se a migração 003 foi executada no Supabase.</p>}
        {data && items.length === 0 && <p className="border border-border bg-card p-8 text-center text-sm text-muted-foreground">Nenhum documento nesta seção.</p>}
        {items.map((d) => (
          <div key={d.id} className="flex flex-col gap-3 border border-border bg-card p-4 sm:flex-row sm:items-center">
            <FileText className="hidden h-5 w-5 shrink-0 text-primary sm:block" />
            <div className="min-w-0 flex-1">
              <p className="break-words font-medium text-card-foreground">{d.title}</p>
              {d.description && <p className="mt-0.5 text-sm text-muted-foreground">{d.description}</p>}
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <Badge variant="secondary">{sectionLabel(d.section)?.page} · {sectionLabel(d.section) ? sectionFullLabel(sectionLabel(d.section)!) : d.section}</Badge>
                {d.file_size ? <Badge variant="outline">{formatBytes(d.file_size)}</Badge> : null}
                {d.file_name && <span className="truncate">{d.file_name}</span>}
                <span>Atualizado em {dateBr(d.updated_at)}</span>
              </div>
            </div>
            <div className="flex shrink-0 gap-1">
              <Button variant="ghost" size="icon" asChild title="Abrir" aria-label="Abrir"><a href={d.file_url} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" /></a></Button>
              <Button variant="ghost" size="icon" title="Editar / substituir arquivo" aria-label="Editar" onClick={() => setEditing(d)}><Pencil className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" title="Excluir" aria-label="Excluir" onClick={() => setRemoving(d)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <DocumentDialog
          key={editing === "new" ? "new" : editing.id}
          doc={editing === "new" ? null : editing}
          defaultSection={filter !== "all" ? (filter as DocumentSection) : ""}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); refresh(); }}
        />
      )}

      <AlertDialog open={!!removing} onOpenChange={(o) => !o && setRemoving(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir documento?</AlertDialogTitle>
            <AlertDialogDescription>“{removing?.title}” deixará de aparecer no site{removing?.file_path ? " e o arquivo será apagado" : ""}. Esta ação não pode ser desfeita.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={(e) => { e.preventDefault(); if (removing) del.mutate(removing); }} disabled={del.isPending}>
              {del.isPending ? "Excluindo…" : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

const DocumentDialog = ({ doc, defaultSection, onClose, onSaved }: { doc: DocumentRow | null; defaultSection: DocumentSection | ""; onClose: () => void; onSaved: () => void }) => {
  const [section, setSection] = useState<DocumentSection | "">(doc?.section ?? defaultSection);
  const [title, setTitle] = useState(doc?.title ?? "");
  const [description, setDescription] = useState(doc?.description ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const save = useMutation({
    mutationFn: async () => {
      const payload = { section: section as DocumentSection, title, description, file };
      return doc ? updateDocument(doc, payload) : createDocument(payload);
    },
    onSuccess: onSaved,
    onError: (e: Error) => setError(e.message),
  });

  const pick = async (f: File | null) => {
    setError("");
    if (!f) return setFile(null);
    const msg = await validateDocumentFile(f);
    if (msg) { setError(msg); setFile(null); if (input.current) input.current.value = ""; return; }
    setFile(f);
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!section) return setError("Selecione a aba/seção do site.");
    if (title.trim().length < 3) return setError("Informe o título.");
    if (!doc && !file) return setError("Selecione o arquivo.");
    save.mutate();
  };

  return (
    <Dialog open onOpenChange={(o) => !o && !save.isPending && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{doc ? "Editar documento" : "Novo documento"}</DialogTitle>
          <DialogDescription>O documento aparece no site assim que for salvo.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          {error && <div role="alert" className="border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}

          <div className="space-y-1.5">
            <Label>Aba / seção do site *</Label>
            <Select value={section} onValueChange={(v) => setSection(v as DocumentSection)}>
              <SelectTrigger><SelectValue placeholder="Selecione onde será exibido" /></SelectTrigger>
              <SelectContent>
                {DOCUMENT_SECTIONS.map((s) => <SelectItem key={s.key} value={s.key}>{s.page} — {sectionFullLabel(s)}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="doc-title">Título *</Label>
            <Input id="doc-title" value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Convenção Coletiva de Trabalho 2027/2028" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="doc-desc">Descrição (opcional)</Label>
            <Textarea id="doc-desc" rows={2} maxLength={500} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="doc-file">{doc ? "Substituir arquivo (opcional)" : "Arquivo *"}</Label>
            <Input id="doc-file" ref={input} type="file" accept={DOCUMENT_ACCEPT} onChange={(e) => pick(e.target.files?.[0] ?? null)} />
            <p className="text-xs text-muted-foreground">
              PDF, Word, Excel, PowerPoint, JPG ou PNG · até {MAX_DOCUMENT_BYTES / 1024 / 1024} MB.
              {doc ? ` Atual: ${doc.file_name ?? "arquivo do site"}.` : ""}
            </p>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={onClose} disabled={save.isPending}>Cancelar</Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
              {save.isPending ? "Salvando…" : doc ? "Salvar alterações" : "Publicar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default DocumentsManager;
