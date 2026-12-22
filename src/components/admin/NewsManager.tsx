import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ExternalLink, Loader2, Newspaper, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { ApiError, apiForm, apiGet, formatNewsDate, NewsItem } from "@/lib/api";

interface AdminNews { categories: string[]; limits: { max_image_mb: number }; items: NewsItem[] }

const nowLocal = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

const NewsManager = () => {
  const qc = useQueryClient();
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ["admin-news"], queryFn: () => apiGet<AdminNews>("/api/news.php?admin=1") });
  const [editing, setEditing] = useState<NewsItem | "new" | null>(null);
  const [removing, setRemoving] = useState<NewsItem | null>(null);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin-news"] });
    qc.invalidateQueries({ queryKey: ["news"] });
    qc.invalidateQueries({ queryKey: ["news-item"] });
  };

  const del = useMutation({
    mutationFn: (id: number) => {
      const f = new FormData();
      f.append("id", String(id));
      return apiForm("/api/news.php?action=delete", f);
    },
    onSuccess: () => { toast.success("Notícia excluída."); setRemoving(null); refresh(); },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : "Erro ao excluir."),
  });

  if (isLoading) return <div className="flex justify-center py-16"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>;
  if (isError || !data) return <p className="py-10 text-center text-sm text-muted-foreground">Não foi possível carregar. <button className="text-primary underline" onClick={() => refetch()}>Tentar novamente</button></p>;

  const badge = (n: NewsItem) =>
    n.status === "draft" ? <Badge variant="outline">Rascunho</Badge> : n.scheduled ? <Badge variant="secondary">Agendada</Badge> : <Badge>Publicada</Badge>;

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{data.items.length} notícia(s) cadastrada(s)</p>
        <Button onClick={() => setEditing("new")}><Plus className="mr-2 h-4 w-4" /> Nova notícia</Button>
      </div>

      <div className="mt-4 space-y-2">
        {data.items.length === 0 && <p className="border border-border bg-card p-8 text-center text-sm text-muted-foreground">Nenhuma notícia cadastrada.</p>}
        {data.items.map((n) => (
          <div key={n.id} className="flex flex-col gap-3 border border-border bg-card p-4 sm:flex-row sm:items-center">
            {n.image ? (
              <img src={n.image} alt="" className="h-20 w-full shrink-0 object-cover sm:w-28" loading="lazy" />
            ) : (
              <div className="hidden h-20 w-28 shrink-0 items-center justify-center bg-secondary sm:flex"><Newspaper className="h-6 w-6 text-muted-foreground" /></div>
            )}
            <div className="min-w-0 flex-1">
              <p className="font-medium text-card-foreground break-words">{n.title}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                {badge(n)}
                <Badge variant="secondary">{n.category}</Badge>
                <span>{formatNewsDate(n.published_at)}</span>
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              {n.status === "published" && !n.scheduled && (n.has_content || n.link_url) && (
                <Button variant="outline" size="icon" asChild aria-label="Ver no site">
                  <a href={n.has_content ? `/noticias/${n.id}` : n.link_url!} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" /></a>
                </Button>
              )}
              <Button variant="outline" size="icon" aria-label="Editar" onClick={() => setEditing(n)}><Pencil className="h-4 w-4" /></Button>
              <Button variant="outline" size="icon" aria-label="Excluir" onClick={() => setRemoving(n)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <NewsDialog key={editing === "new" ? "new" : editing.id} item={editing === "new" ? null : editing} data={data} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />
      )}

      <AlertDialog open={!!removing} onOpenChange={(o) => !o && setRemoving(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir notícia?</AlertDialogTitle>
            <AlertDialogDescription>"{removing?.title}" será removida do site definitivamente.</AlertDialogDescription>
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

const NewsDialog = ({ item, data, onClose, onSaved }: { item: NewsItem | null; data: AdminNews; onClose: () => void; onSaved: () => void }) => {
  const [title, setTitle] = useState(item?.title ?? "");
  const [category, setCategory] = useState(item?.category ?? "");
  const [excerpt, setExcerpt] = useState(item?.excerpt ?? "");
  const [content, setContent] = useState(item?.content ?? "");
  const [linkUrl, setLinkUrl] = useState(item?.link_url ?? "");
  const [imageUrl, setImageUrl] = useState(item?.image_url ?? "");
  const [publishedAt, setPublishedAt] = useState(item ? item.published_at.replace(" ", "T").slice(0, 16) : nowLocal());
  const [image, setImage] = useState<File | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  const preview = image ? URL.createObjectURL(image) : removeImage ? null : item?.image ?? null;

  const save = useMutation({
    mutationFn: (status: "draft" | "published") => {
      const f = new FormData();
      if (item) f.append("id", String(item.id));
      f.append("title", title);
      f.append("category", category);
      f.append("excerpt", excerpt);
      f.append("content", content);
      f.append("link_url", linkUrl);
      f.append("image_url", imageUrl);
      f.append("published_at", publishedAt);
      f.append("status", status);
      if (image) f.append("image", image);
      if (removeImage) f.append("remove_image", "1");
      return apiForm(`/api/news.php?action=${item ? "update" : "create"}`, f);
    },
    onSuccess: (_r, status) => { toast.success(status === "draft" ? "Rascunho salvo." : "Notícia publicada."); onSaved(); },
    onError: (e) => setError(e instanceof ApiError ? e.message : "Erro ao salvar."),
  });

  const pickImage = (f: File | null) => {
    setError("");
    if (!f) return setImage(null);
    if (!/\.(jpe?g|png|webp)$/i.test(f.name)) { setError("Imagem deve ser JPG, PNG ou WEBP."); if (fileInput.current) fileInput.current.value = ""; return; }
    if (f.size > data.limits.max_image_mb * 1024 * 1024) { setError(`A imagem excede ${data.limits.max_image_mb} MB.`); if (fileInput.current) fileInput.current.value = ""; return; }
    setImage(f);
    setRemoveImage(false);
  };

  const submit = (status: "draft" | "published") => {
    setError("");
    if (!title.trim()) return setError("Informe o título.");
    if (!category) return setError("Selecione a categoria.");
    if (!content.trim() && !linkUrl.trim()) return setError("Escreva o conteúdo da notícia (ou informe um link externo).");
    save.mutate(status);
  };

  return (
    <Dialog open onOpenChange={(o) => !o && !save.isPending && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{item ? "Editar notícia" : "Nova notícia"}</DialogTitle>
          <DialogDescription>Rascunhos não aparecem no site. Datas futuras agendam a publicação.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {error && <div role="alert" className="border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}

          <div>
            <Label htmlFor="n-title">Título *</Label>
            <Input id="n-title" className="mt-1.5" value={title} maxLength={255} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Categoria *</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="mt-1.5"><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>{data.categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="n-date">Data de publicação</Label>
              <Input id="n-date" type="datetime-local" className="mt-1.5" value={publishedAt} onChange={(e) => setPublishedAt(e.target.value)} />
            </div>
          </div>

          <div>
            <Label htmlFor="n-content">Conteúdo *</Label>
            <Textarea id="n-content" className="mt-1.5" rows={9} value={content} maxLength={60000} onChange={(e) => setContent(e.target.value)} placeholder="Separe os parágrafos com uma linha em branco." />
          </div>

          <div>
            <Label htmlFor="n-excerpt">Resumo (opcional)</Label>
            <Textarea id="n-excerpt" className="mt-1.5" rows={2} value={excerpt} maxLength={500} onChange={(e) => setExcerpt(e.target.value)} placeholder="Se vazio, será gerado a partir do início do conteúdo." />
          </div>

          <div>
            <Label htmlFor="n-img">Imagem de destaque</Label>
            {preview && (
              <div className="mt-1.5 flex items-start gap-3">
                <img src={preview} alt="Prévia" className="h-24 w-36 border border-border object-cover" />
                <Button type="button" variant="outline" size="sm" onClick={() => { setImage(null); setRemoveImage(true); setImageUrl(""); if (fileInput.current) fileInput.current.value = ""; }}>Remover imagem</Button>
              </div>
            )}
            <Input id="n-img" ref={fileInput} type="file" accept=".jpg,.jpeg,.png,.webp" className="mt-1.5" onChange={(e) => pickImage(e.target.files?.[0] ?? null)} />
            <p className="mt-1 text-xs text-muted-foreground">JPG, PNG ou WEBP · até {data.limits.max_image_mb} MB.</p>
          </div>

          <div>
            <Label htmlFor="n-link">Link externo (opcional)</Label>
            <Input id="n-link" type="url" className="mt-1.5" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="https://... (exibido como “Ler mais”)" />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={save.isPending}>Cancelar</Button>
          <Button type="button" variant="outline" onClick={() => submit("draft")} disabled={save.isPending}>
            <Save className="mr-2 h-4 w-4" /> Salvar rascunho
          </Button>
          <Button type="button" onClick={() => submit("published")} disabled={save.isPending}>
            {save.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {item?.status === "published" ? "Salvar e manter publicada" : "Publicar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default NewsManager;
