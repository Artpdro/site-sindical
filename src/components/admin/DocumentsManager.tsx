import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ExternalLink, FileText, Loader2, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { ApiError, apiForm, apiGet, DocItem, formatBytes } from "@/lib/api";

interface Section { key: string; label: string; page: string }
interface AdminDocs { sections: Section[]; limits: { max_mb: number }; items: DocItem[] }

const ALLOWED = ["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "jpg", "jpeg", "png"];

const DocumentsManager = () => {
  const qc = useQueryClient();
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ["admin-docs"], queryFn: () => apiGet<AdminDocs>("/api/documents.php?admin=1") });
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState<DocItem | "new" | null>(null);
  const [removing, setRemoving] = useState<DocItem | null>(null);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin-docs"] });
    qc.invalidateQueries({ queryKey: ["documents"] });
  };

  const del = useMutation({
    mutationFn: (id: number) => {
      const f = new FormData();
      f.append("id", String(id));
      return apiForm("/api/documents.php?action=delete", f);
    },
    onSuccess: () => { toast.success("Documento excluído."); setRemoving(null); refresh(); },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : "Erro ao excluir."),
  });

  if (isLoading) return <div className="flex justify-center py-16"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>;
  if (isError || !data) return <p className="py-10 text-center text-sm text-muted-foreground">Não foi possível carregar. <button className="text-primary underline" onClick={() => refetch()}>Tentar novamente</button></p>;

  const label = (k: string) => data.sections.find((s) => s.key === k)?.label ?? k;
  const items = data.items.filter((d) => filter === "all" || d.section === filter);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:w-80">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger aria-label="Filtrar por seção"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as abas/seções ({data.items.length})</SelectItem>
              {data.sections.map((s) => (
                <SelectItem key={s.key} value={s.key}>{s.label} ({data.items.filter((d) => d.section === s.key).length})</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => setEditing("new")}><Plus className="mr-2 h-4 w-4" /> Novo documento</Button>
      </div>

      <div className="mt-4 space-y-2">
        {items.length === 0 && <p className="border border-border bg-card p-8 text-center text-sm text-muted-foreground">Nenhum documento nesta seção.</p>}
        {items.map((d) => (
          <div key={d.id} className="flex flex-col gap-3 border border-border bg-card p-4 sm:flex-row sm:items-center">
            <FileText className="hidden h-5 w-5 shrink-0 text-primary sm:block" />
            <div className="min-w-0 flex-1">
              <p className="font-medium text-card-foreground break-words">{d.title}</p>
              {d.description && <p className="mt-0.5 text-sm text-muted-foreground">{d.description}</p>}
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <Badge variant="secondary">{label(d.section)}</Badge>
                <Badge variant="outline">{d.is_file ? `Arquivo${d.file_size ? ` · ${formatBytes(d.file_size)}` : ""}` : "Link externo"}</Badge>
                {d.is_file && d.file_name && <span className="truncate">{d.file_name}</span>}
                <span>Atualizado em {d.updated_at.slice(8, 10)}/{d.updated_at.slice(5, 7)}/{d.updated_at.slice(0, 4)}</span>
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              {d.url && (
                <Button variant="outline" size="icon" asChild aria-label="Abrir">
                  <a href={d.url} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" /></a>
                </Button>
              )}
              <Button variant="outline" size="icon" aria-label="Editar / substituir" onClick={() => setEditing(d)}><Pencil className="h-4 w-4" /></Button>
              <Button variant="outline" size="icon" aria-label="Excluir" onClick={() => setRemoving(d)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <DocumentDialog key={editing === "new" ? "new" : editing.id} doc={editing === "new" ? null : editing} data={data} defaultSection={filter !== "all" ? filter : ""} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />
      )}

      <AlertDialog open={!!removing} onOpenChange={(o) => !o && setRemoving(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir documento?</AlertDialogTitle>
            <AlertDialogDescription>"{removing?.title}" deixará de aparecer no site{removing?.is_file ? " e o arquivo será apagado do servidor" : ""}. Esta ação não pode ser desfeita.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={(e) => { e.preventDefault(); if (removing) del.mutate(removing.id); }} disabled={del.isPending}>
              {del.isPending ? "Excluindo..." : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

const DocumentDialog = ({ doc, data, defaultSection, onClose, onSaved }: { doc: DocItem | null; data: AdminDocs; defaultSection: string; onClose: () => void; onSaved: () => void }) => {
  const [section, setSection] = useState(doc?.section ?? defaultSection);
  const [title, setTitle] = useState(doc?.title ?? "");
  const [description, setDescription] = useState(doc?.description ?? "");
  const [externalUrl, setExternalUrl] = useState(doc && !doc.is_file ? doc.url ?? "" : "");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const save = useMutation({
    mutationFn: () => {
      const f = new FormData();
      if (doc) f.append("id", String(doc.id));
      f.append("section", section);
      f.append("title", title);
      f.append("description", description);
      if (externalUrl) f.append("external_url", externalUrl);
      if (file) f.append("file", file);
      return apiForm(`/api/documents.php?action=${doc ? "update" : "create"}`, f);
    },
    onSuccess: () => { toast.success(doc ? "Documento atualizado." : "Documento publicado."); onSaved(); },
    onError: (e) => setError(e instanceof ApiError ? e.message : "Erro ao salvar."),
  });

  const pick = (f: File | null) => {
    setError("");
    if (!f) return setFile(null);
    const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
    if (!ALLOWED.includes(ext)) { setError("Formato não permitido. Use PDF, DOC(X), XLS(X), PPT(X), JPG ou PNG."); if (input.current) input.current.value = ""; return; }
    if (f.size > data.limits.max_mb * 1024 * 1024) { setError(`O arquivo excede ${data.limits.max_mb} MB.`); if (input.current) input.current.value = ""; return; }
    setFile(f);
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, ""));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!section) return setError("Selecione a aba/seção do site.");
    if (!title.trim()) return setError("Informe o título.");
    if (!doc && !file && !externalUrl.trim()) return setError("Envie um arquivo ou informe um link.");
    save.mutate();
  };

  return (
    <Dialog open onOpenChange={(o) => !o && !save.isPending && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{doc ? "Editar documento" : "Novo documento"}</DialogTitle>
          <DialogDescription>O documento aparece no site assim que for salvo.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          {error && <div role="alert" className="border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}

          <div>
            <Label>Aba / seção do site *</Label>
            <Select value={section} onValueChange={setSection}>
              <SelectTrigger className="mt-1.5"><SelectValue placeholder="Selecione onde será exibido" /></SelectTrigger>
              <SelectContent>
                {data.sections.map((s) => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="doc-title">Título *</Label>
            <Input id="doc-title" className="mt-1.5" value={title} maxLength={255} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: CCT Comércio 2026/2027" />
          </div>

          <div>
            <Label htmlFor="doc-desc">Descrição (opcional)</Label>
            <Textarea id="doc-desc" className="mt-1.5" rows={2} value={description} maxLength={2000} onChange={(e) => setDescription(e.target.value)} />
          </div>

          <div>
            <Label htmlFor="doc-file">{doc?.is_file ? "Substituir arquivo (opcional)" : "Arquivo"}</Label>
            <div className="mt-1.5 flex items-center gap-2">
              <Input id="doc-file" ref={input} type="file" accept={ALLOWED.map((e) => "." + e).join(",")} onChange={(e) => pick(e.target.files?.[0] ?? null)} />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              PDF, Word, Excel, PowerPoint, JPG ou PNG · até {data.limits.max_mb} MB.
              {doc?.is_file && doc.file_name ? ` Atual: ${doc.file_name}.` : ""}
            </p>
          </div>

          {!doc?.is_file && (
            <div>
              <Label htmlFor="doc-url">Ou link externo</Label>
              <Input id="doc-url" type="url" className="mt-1.5" value={externalUrl} onChange={(e) => setExternalUrl(e.target.value)} placeholder="https://..." disabled={!!file} />
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={onClose} disabled={save.isPending}>Cancelar</Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
              {save.isPending ? "Salvando..." : doc ? "Salvar alterações" : "Publicar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default DocumentsManager;
