import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, X, RotateCcw, Trash2, Phone, Mail, User, StickyNote, Search, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/lib/supabase";
import {
  STATUS_META, TYPE_LABEL, dateParts, formatPhone, timeAgo,
  type HolidayRequest, type RequestStatus,
} from "@/lib/requests";

type Filter = "all" | RequestStatus;
const ORDER: Record<RequestStatus, number> = { pending: 0, approved: 1, rejected: 2 };

const StatusBadge = ({ status, large = false }: { status: RequestStatus; large?: boolean }) => (
  <span
    className={`mono inline-flex items-center border font-bold uppercase tracking-wider ${STATUS_META[status].badge} ${
      large ? "px-3 py-1.5 text-xs" : "px-2 py-0.5 text-[10px]"
    }`}
  >
    {STATUS_META[status].label}
  </span>
);

/** Bloco de data em formato de calendário, para a data pretendida saltar aos olhos. */
const DateBlock = ({ iso }: { iso: string }) => {
  const p = dateParts(iso);
  return (
    <div className="w-[84px] shrink-0 border-2 border-ink bg-card text-center">
      <div className="mono bg-ink py-0.5 text-[10px] font-bold tracking-widest text-primary-foreground">{p.month}</div>
      <div className="font-display text-3xl font-extrabold leading-none text-ink pt-2">{p.day}</div>
      <div className="mono pb-1.5 pt-1 text-[10px] uppercase text-muted-foreground">{p.weekday.slice(0, 3)} · {p.year}</div>
    </div>
  );
};

const AdminSolicitacoes = () => {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [toDelete, setToDelete] = useState<HolidayRequest | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-requests"],
    queryFn: async () => {
      const { data, error } = await supabase.from("holiday_requests").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data as HolidayRequest[];
    },
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin-requests"] });
    qc.invalidateQueries({ queryKey: ["admin-requests-pending-count"] });
  };

  const setStatus = useMutation({
    mutationFn: async ({ r, status }: { r: HolidayRequest; status: RequestStatus }) => {
      const { error } = await supabase.from("holiday_requests").update({ status }).eq("id", r.id);
      if (error) throw error;
      return status;
    },
    onSuccess: (status, { r }) => {
      refresh();
      toast({ title: `Solicitação ${STATUS_META[status].label.toLowerCase()}`, description: r.company_name });
    },
    onError: () => toast({ title: "Não foi possível atualizar o status", variant: "destructive" }),
  });

  const remove = useMutation({
    mutationFn: async (r: HolidayRequest) => {
      const { error } = await supabase.from("holiday_requests").delete().eq("id", r.id);
      if (error) throw error;
    },
    onSuccess: () => { refresh(); toast({ title: "Solicitação excluída" }); setToDelete(null); },
    onError: () => toast({ title: "Não foi possível excluir", variant: "destructive" }),
  });

  const counts = useMemo(() => {
    const c = { all: 0, pending: 0, approved: 0, rejected: 0 };
    for (const r of data ?? []) { c.all++; c[r.status]++; }
    return c;
  }, [data]);

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data ?? [])
      .filter((r) => filter === "all" || r.status === filter)
      .filter((r) => !q || r.company_name.toLowerCase().includes(q) || r.responsible_name.toLowerCase().includes(q))
      .sort((a, b) => ORDER[a.status] - ORDER[b.status] || a.desired_date.localeCompare(b.desired_date));
  }, [data, filter, search]);

  const tiles: { key: Filter; label: string; n: number; cls: string }[] = [
    { key: "pending", label: "Pendentes", n: counts.pending, cls: STATUS_META.pending.tile },
    { key: "approved", label: "Aprovadas", n: counts.approved, cls: STATUS_META.approved.tile },
    { key: "rejected", label: "Recusadas", n: counts.rejected, cls: STATUS_META.rejected.tile },
    { key: "all", label: "Total", n: counts.all, cls: "border-ink/30 bg-card" },
  ];

  return (
    <div>
      <div>
        <p className="eyebrow text-accent">Domingos e Feriados</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-ink">Solicitações</h1>
      </div>

      {/* Contadores por status (também funcionam como filtro) */}
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <button
            key={t.key}
            onClick={() => setFilter(t.key)}
            aria-pressed={filter === t.key}
            className={`border-2 p-4 text-left transition-shadow ${t.cls} ${filter === t.key ? "shadow-card-hover ring-2 ring-ink ring-offset-2 ring-offset-secondary" : "hover:shadow-card"}`}
          >
            <span className="mono block text-[11px] uppercase tracking-widest text-muted-foreground">{t.label}</span>
            <span className="mt-1 block font-display text-4xl font-extrabold text-ink">{t.n}</span>
          </button>
        ))}
      </div>

      <div className="relative mt-6 max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Buscar por empresa ou responsável" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Buscar solicitações" />
      </div>

      <div className="mt-6 space-y-4">
        {isLoading && [0, 1, 2].map((i) => <div key={i} className="h-40 animate-pulse border border-border bg-card" />)}
        {error && <p role="alert" className="border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">Não foi possível carregar as solicitações.</p>}

        {!isLoading && !error && list.length === 0 && (
          <div className="border border-dashed border-border bg-card p-10 text-center">
            <Inbox className="mx-auto h-8 w-8 text-accent" />
            <p className="mt-3 font-display text-lg font-semibold text-primary">
              {counts.all === 0 ? "Nenhuma solicitação recebida ainda" : "Nenhuma solicitação neste filtro"}
            </p>
          </div>
        )}

        {list.map((r) => {
          const meta = STATUS_META[r.status];
          const pending = r.status === "pending";
          return (
            <article
              key={r.id}
              className={`relative overflow-hidden border bg-card shadow-card ${pending ? "border-amber-400 shadow-card-hover" : "border-border"}`}
            >
              <div className={`absolute inset-y-0 left-0 w-1.5 ${meta.bar}`} aria-hidden />
              <div className="flex flex-col gap-5 p-5 pl-7 md:flex-row md:items-start">
                <DateBlock iso={r.desired_date} />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={r.status} large />
                    <span className="mono border border-ink/40 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-ink">
                      {TYPE_LABEL[r.request_type]}
                    </span>
                    <span className="mono text-[11px] text-muted-foreground">Recebida {timeAgo(r.created_at)}</span>
                  </div>
                  <h2 className="mt-2 break-words font-display text-xl font-bold text-ink">{r.company_name}</h2>

                  <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-sm text-muted-foreground sm:grid-cols-2">
                    <li className="flex items-center gap-2"><User className="h-4 w-4 shrink-0 text-accent" />{r.responsible_name}</li>
                    <li><a className="flex items-center gap-2 hover:text-primary" href={`tel:+55${r.phone}`}><Phone className="h-4 w-4 shrink-0 text-accent" /><span className="mono">{formatPhone(r.phone)}</span></a></li>
                    <li className="sm:col-span-2"><a className="flex items-center gap-2 break-all hover:text-primary" href={`mailto:${r.email}`}><Mail className="h-4 w-4 shrink-0 text-accent" />{r.email}</a></li>
                    {r.notes && <li className="flex items-start gap-2 sm:col-span-2"><StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-accent" /><span className="whitespace-pre-line">{r.notes}</span></li>}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-2 md:w-48 md:flex-col">
                  {pending ? (
                    <>
                      <Button size="sm" className="rounded-none bg-emerald-700 hover:bg-emerald-800" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ r, status: "approved" })}>
                        <Check className="mr-1.5 h-4 w-4" /> Aprovar
                      </Button>
                      <Button size="sm" variant="outline" className="rounded-none border-red-600 text-red-700 hover:bg-red-50 hover:text-red-800" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ r, status: "rejected" })}>
                        <X className="mr-1.5 h-4 w-4" /> Recusar
                      </Button>
                    </>
                  ) : (
                    <Button size="sm" variant="outline" className="rounded-none" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ r, status: "pending" })}>
                      <RotateCcw className="mr-1.5 h-4 w-4" /> Voltar a pendente
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" className="rounded-none text-muted-foreground hover:text-destructive" onClick={() => setToDelete(r)}>
                    <Trash2 className="mr-1.5 h-4 w-4" /> Excluir
                  </Button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir esta solicitação?</AlertDialogTitle>
            <AlertDialogDescription>
              A solicitação de “{toDelete?.company_name}” será removida definitivamente. Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => toDelete && remove.mutate(toDelete)}>
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminSolicitacoes;
