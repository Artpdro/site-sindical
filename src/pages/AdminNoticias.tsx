import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Eye, EyeOff, ExternalLink, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/lib/supabase";
import { formatDate, type News } from "@/lib/news";
import { removeCover } from "@/lib/newsAdminApi";
import { NOTICIAS_DO_BANCO } from "@/lib/newsApi";

const AdminNoticias = () => {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [toDelete, setToDelete] = useState<News | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-news"],
    queryFn: async () => {
      const { data, error } = await supabase.from("news").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data as News[];
    },
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin-news"] });
    qc.invalidateQueries({ queryKey: ["news"] });
  };

  const toggle = useMutation({
    mutationFn: async (n: News) => {
      const next = n.status === "published" ? "draft" : "published";
      const { error } = await supabase.from("news").update({ status: next }).eq("id", n.id);
      if (error) throw error;
      return next;
    },
    onSuccess: (next) => { refresh(); toast({ title: next === "published" ? "Notícia publicada" : "Notícia movida para rascunho" }); },
    onError: () => toast({ title: "Não foi possível alterar a publicação", variant: "destructive" }),
  });

  const remove = useMutation({
    mutationFn: async (n: News) => {
      const { error } = await supabase.from("news").delete().eq("id", n.id);
      if (error) throw error;
      await removeCover(n.cover_url);
    },
    onSuccess: () => { refresh(); toast({ title: "Notícia excluída" }); setToDelete(null); },
    onError: () => toast({ title: "Não foi possível excluir", variant: "destructive" }),
  });

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-accent">Informativo</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink">Notícias</h1>
        </div>
        <Button className="rounded-none bg-ink hover:bg-primary" asChild>
          <Link to="/admin/noticias/nova"><Plus className="mr-2 h-4 w-4" />Nova notícia</Link>
        </Button>
      </div>

      {!NOTICIAS_DO_BANCO && (
        <p role="note" className="mt-6 border border-brass/60 bg-brass/10 p-4 text-sm text-ink">
          O site está exibindo apenas as notícias fixas. As notícias cadastradas aqui só aparecem no site quando
          <span className="mono"> VITE_NOTICIAS_DO_BANCO=true</span> estiver no <span className="mono">.env</span>.
        </p>
      )}

      <div className="mt-6 space-y-3">
        {isLoading && [0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse border border-border bg-card" />)}
        {error && <p role="alert" className="border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">Não foi possível carregar as notícias.</p>}

        {!isLoading && !error && data?.length === 0 && (
          <div className="border border-dashed border-border bg-card p-10 text-center">
            <Newspaper className="mx-auto h-8 w-8 text-accent" />
            <p className="mt-3 font-display text-lg font-semibold text-primary">Nenhuma notícia cadastrada</p>
            <Button className="mt-4 rounded-none bg-ink hover:bg-primary" asChild><Link to="/admin/noticias/nova">Cadastrar a primeira</Link></Button>
          </div>
        )}

        {data?.map((n) => {
          const published = n.status === "published";
          return (
            <article key={n.id} className="flex flex-col gap-4 border border-border bg-card p-4 shadow-card sm:flex-row sm:items-center">
              <div className="h-20 w-full shrink-0 overflow-hidden bg-primary sm:w-32">
                {n.cover_url && <img src={n.cover_url} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`mono border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${published ? "border-emerald-300 bg-emerald-100 text-emerald-900" : "border-border bg-muted text-muted-foreground"}`}>
                    {published ? "Publicada" : "Rascunho"}
                  </span>
                  <span className="mono text-[11px] text-muted-foreground">{n.category} · {formatDate(n.published_at)}</span>
                </div>
                <h2 className="mt-1 truncate font-display text-lg font-bold text-ink">{n.title}</h2>
              </div>
              <div className="flex shrink-0 gap-1">
                {published && (
                  <Button variant="ghost" size="icon" asChild title="Ver no site" aria-label="Ver no site">
                    <Link to={`/noticias/${n.slug}`} target="_blank"><ExternalLink className="h-4 w-4" /></Link>
                  </Button>
                )}
                <Button variant="ghost" size="icon" title={published ? "Retirar do ar" : "Publicar"} aria-label={published ? "Retirar do ar" : "Publicar"} onClick={() => toggle.mutate(n)} disabled={toggle.isPending}>
                  {published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
                <Button variant="ghost" size="icon" asChild title="Editar" aria-label="Editar">
                  <Link to={`/admin/noticias/${n.id}`}><Pencil className="h-4 w-4" /></Link>
                </Button>
                <Button variant="ghost" size="icon" title="Excluir" aria-label="Excluir" className="hover:text-destructive" onClick={() => setToDelete(n)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </article>
          );
        })}
      </div>

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir esta notícia?</AlertDialogTitle>
            <AlertDialogDescription>“{toDelete?.title}” será removida definitivamente. Esta ação não pode ser desfeita.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => toDelete && remove.mutate(toDelete)}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminNoticias;
