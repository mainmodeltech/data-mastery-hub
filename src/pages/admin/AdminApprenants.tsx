/**
 * AdminApprenants.tsx — comptes apprenants et accès aux sessions.
 * Un compte est créé automatiquement à la confirmation du premier paiement ; on peut aussi
 * inviter un apprenant à la main (e-mail d'invitation valable 72 h), le désactiver (les jetons
 * déjà émis sont refusés) ou renvoyer l'invitation tant que le mot de passe n'est pas défini.
 */
import { useAuth } from "@/hooks/useAuth";
import { useMemo, useState } from "react";
import { ChevronRight, Loader2, Plus, Search } from "lucide-react";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { day, ENROLLMENT_LABELS, ENROLLMENT_PILL, LearnerDrawer } from "@/components/admin/LearnerDrawer";
import { EmptyState, ErrorNotice, errorMessage, Field, inputClass, Pager } from "@/components/admin/AdminKit";
import { Button, Card, Pill } from "@/components/shared";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { useAdminLearners, useCreateLearner, useResendInvitation, useSetLearnerActive } from "@/hooks/useAccountsAdmin";
import { useEnrollments } from "@/hooks/usePayments";
import { usePagination } from "@/hooks/usePagination";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { AdminLearner, LearnerPayload } from "@/types/accounts.type";
import type { AdminEnrollment } from "@/types/payment.type";

function InviteDialog({ onClose }: { onClose: () => void }) {
  const { toast } = useToast();
  const create = useCreateLearner();
  const [form, setForm] = useState<LearnerPayload>({ firstName: "", lastName: "", email: "", phone: "", country: "" });
  const [error, setError] = useState("");
  const set = (k: keyof LearnerPayload, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const clean = (v?: string) => (v && v.trim() ? v.trim() : undefined);
    try {
      await create.mutateAsync({
        firstName: form.firstName.trim(), lastName: clean(form.lastName), email: form.email.trim(),
        phone: clean(form.phone), country: clean(form.country),
      });
      toast({ title: "Invitation envoyée", description: form.email });
      onClose();
    } catch (err) {
      setError(errorMessage(err, "Création impossible."));
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && !create.isPending && onClose()}>
      <DialogContent className="max-w-lg rounded-callout">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-bold text-navy">Inviter un apprenant</DialogTitle>
          <DialogDescription className="text-ink-secondary">Un e-mail lui permet de définir son mot de passe (lien valable 72 h).</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-4">
          {error && <ErrorNotice>{error}</ErrorNotice>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Prénom *" htmlFor="ln-first"><input id="ln-first" required className={inputClass} value={form.firstName} onChange={(e) => set("firstName", e.target.value)} /></Field>
            <Field label="Nom" htmlFor="ln-last"><input id="ln-last" className={inputClass} value={form.lastName} onChange={(e) => set("lastName", e.target.value)} /></Field>
          </div>
          <Field label="E-mail *" htmlFor="ln-mail"><input id="ln-mail" type="email" required className={inputClass} value={form.email} onChange={(e) => set("email", e.target.value)} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Téléphone" htmlFor="ln-phone"><input id="ln-phone" className={inputClass} value={form.phone} onChange={(e) => set("phone", e.target.value)} /></Field>
            <Field label="Pays" htmlFor="ln-country"><input id="ln-country" className={inputClass} value={form.country} onChange={(e) => set("country", e.target.value)} /></Field>
          </div>
          <p className="text-xs text-ink-secondary">L'accès aux formations s'ouvre à la confirmation d'un paiement (Candidatures &amp; paiements).</p>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" shape="rounded" disabled={create.isPending} onClick={onClose}>Annuler</Button>
            <Button type="submit" shape="rounded" disabled={create.isPending}>{create.isPending ? <Loader2 className="animate-spin" /> : "Envoyer l'invitation"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const fullName = (l: AdminLearner) => `${l.firstName} ${l.lastName ?? ""}`.trim();
const initials = (l: AdminLearner) => `${l.firstName[0] ?? ""}${l.lastName?.[0] ?? ""}`.toUpperCase();

const STATUS_FILTERS = [
  { key: "ALL", label: "Tous", match: () => true },
  { key: "INVITED", label: "Invitation en attente", match: (l: AdminLearner) => !l.passwordSet },
  { key: "NEVER", label: "Jamais connectés", match: (l: AdminLearner) => l.passwordSet && !l.lastLoginAt },
  { key: "DISABLED", label: "Désactivés", match: (l: AdminLearner) => !l.active },
] as const;

const SORTS = {
  RECENT: { label: "Plus récents", compare: (a: AdminLearner, b: AdminLearner) => b.createdAt.localeCompare(a.createdAt) },
  NAME: { label: "Nom", compare: (a: AdminLearner, b: AdminLearner) => fullName(a).localeCompare(fullName(b), "fr") },
  LOGIN: { label: "Dernière connexion", compare: (a: AdminLearner, b: AdminLearner) => (b.lastLoginAt ?? "").localeCompare(a.lastLoginAt ?? "") },
} as const;

const HEAD = "px-4 py-3 text-left text-xs font-bold uppercase tracking-[0.6px] text-ink-secondary";

/** « Formation — session » : sert à filtrer les comptes et les accès par session. */
function sessionOptions(enrollments: AdminEnrollment[]) {
  const labels = new Map<string, string>();
  enrollments.forEach((e) => labels.set(e.sessionId, `${e.bootcampTitle ?? "Formation"} — ${e.sessionName ?? "session"}`));
  return [...labels].sort((a, b) => a[1].localeCompare(b[1], "fr"));
}

function SessionSelect({ value, options, onChange }: { value: string; options: [string, string][]; onChange: (v: string) => void }) {
  if (options.length === 0) return null;
  return (
    <select aria-label="Session" value={value} onChange={(e) => onChange(e.target.value)} className={cn(inputClass, "w-auto max-w-full sm:max-w-[320px]")}>
      <option value="">Toutes les sessions</option>
      {options.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
    </select>
  );
}

function SearchBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative min-w-[220px] flex-1">
      <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary" />
      <input type="search" aria-label="Rechercher un apprenant" className={`${inputClass} pl-10`} placeholder="Nom, e-mail, téléphone…" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function LearnersTab({ enrollments, byLearner, onOpen }: {
  enrollments: AdminEnrollment[];
  byLearner: Map<string, AdminEnrollment[]>;
  onOpen: (id: string) => void;
}) {
  const { can } = useAuth();
  const canManage = can("LEARNERS_MANAGE");
  const { data: learners = [], isLoading, isError } = useAdminLearners();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<(typeof STATUS_FILTERS)[number]["key"]>("ALL");
  const [session, setSession] = useState("");
  const [sort, setSort] = useState<keyof typeof SORTS>("RECENT");
  const [inviting, setInviting] = useState(false);

  const sessions = useMemo(() => sessionOptions(enrollments), [enrollments]);

  const found = useMemo(() => {
    const q = query.trim().toLowerCase();
    return learners.filter((l) =>
      (!q || `${fullName(l)} ${l.email} ${l.phone ?? ""}`.toLowerCase().includes(q))
      && (!session || (byLearner.get(l.id) ?? []).some((e) => e.sessionId === session)));
  }, [learners, query, session, byLearner]);

  const shown = useMemo(() => {
    const filter = STATUS_FILTERS.find((f) => f.key === status) ?? STATUS_FILTERS[0];
    return found.filter(filter.match).sort(SORTS[sort].compare);
  }, [found, status, sort]);

  const paged = usePagination(shown, { resetKey: `${query}|${status}|${session}|${sort}` });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <SearchBox value={query} onChange={setQuery} />
        <SessionSelect value={session} options={sessions} onChange={setSession} />
        <select aria-label="Trier par" value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)} className={cn(inputClass, "w-auto")}>
          {Object.entries(SORTS).map(([key, s]) => <option key={key} value={key}>{s.label}</option>)}
        </select>
        {canManage && <Button type="button" shape="rounded" size="sm" onClick={() => setInviting(true)}><Plus />Inviter un apprenant</Button>}
      </div>

      <div role="group" aria-label="Filtrer les comptes" className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((f) => (
          <Button key={f.key} type="button" size="sm" shape="pill" variant={status === f.key ? "navy" : "outline"} aria-pressed={status === f.key} onClick={() => setStatus(f.key)}>
            {f.label}
            <span className="ml-1.5 rounded-pill bg-surface-sand px-1.5 text-[0.6875rem] font-bold text-ink-secondary">{found.filter(f.match).length}</span>
          </Button>
        ))}
      </div>

      {isLoading && <Loader2 className="mx-auto h-6 w-6 animate-spin text-ink-secondary" />}
      {isError && <ErrorNotice>Impossible de charger les apprenants.</ErrorNotice>}
      {!isLoading && !isError && learners.length === 0 && (
        <EmptyState title="Aucun apprenant" text="Les comptes sont créés à la confirmation du premier paiement, ou par invitation." />
      )}
      {learners.length > 0 && shown.length === 0 && <EmptyState title="Aucun apprenant ne correspond" text="Modifiez la recherche ou les filtres." />}

      {shown.length > 0 && (
        <>
          <Card radius="stat" className="overflow-x-auto border border-[#E7E0D4]">
            <table className="w-full text-sm">
              <thead className="border-b border-[#E7E0D4] bg-app-bg">
                <tr>
                  <th scope="col" className={HEAD}>Apprenant</th>
                  <th scope="col" className={cn(HEAD, "hidden lg:table-cell")}>Formation</th>
                  <th scope="col" className={cn(HEAD, "hidden sm:table-cell")}>Statut</th>
                  <th scope="col" className={cn(HEAD, "hidden md:table-cell")}>Dernière connexion</th>
                  <th scope="col" className="w-10"><span className="sr-only">Fiche</span></th>
                </tr>
              </thead>
              <tbody>
                {paged.items.map((l) => {
                  const access = byLearner.get(l.id) ?? [];
                  return (
                    <tr key={l.id} onClick={() => onOpen(l.id)} className="cursor-pointer border-b border-[#E7E0D4] last:border-b-0 hover:bg-app-bg">
                      <td className="max-w-0 px-4 py-2.5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-pill bg-navy text-xs font-bold text-white" aria-hidden="true">{initials(l)}</span>
                          <span className="flex min-w-0 flex-col">
                            <button type="button" onClick={(e) => { e.stopPropagation(); onOpen(l.id); }} className="truncate text-left font-semibold text-ink hover:underline">{fullName(l)}</button>
                            <span className="truncate text-xs text-ink-secondary">{l.email}</span>
                          </span>
                        </div>
                      </td>
                      <td className="hidden max-w-[240px] px-4 py-2.5 lg:table-cell">
                        {access.length === 0 ? <span className="text-ink-secondary">—</span> : (
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-ink" title={access.map((e) => e.bootcampTitle).join(", ")}>{access[0].bootcampTitle ?? "Formation"}</span>
                            {access.length > 1 && <span className="shrink-0 text-xs font-semibold text-ink-secondary">+{access.length - 1}</span>}
                          </div>
                        )}
                      </td>
                      <td className="hidden whitespace-nowrap px-4 py-2.5 sm:table-cell">
                        {!l.active ? <Pill variant="neutral">Désactivé</Pill> : !l.passwordSet ? <Pill variant="warning">Invité</Pill> : <Pill variant="success">Actif</Pill>}
                      </td>
                      <td className="hidden whitespace-nowrap px-4 py-2.5 text-ink-secondary md:table-cell">{l.lastLoginAt ? day(l.lastLoginAt) : "Jamais"}</td>
                      <td className="pr-3 text-ink-secondary"><ChevronRight className="h-4 w-4" aria-hidden="true" /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
          <Pager {...paged.pager} />
        </>
      )}
      {inviting && <InviteDialog onClose={() => setInviting(false)} />}
    </div>
  );
}

function EnrollmentsTab({ onOpen }: { onOpen: (id: string) => void }) {
  const { data: enrollments = [], isLoading, isError } = useEnrollments();
  const [query, setQuery] = useState("");
  const [session, setSession] = useState("");
  const [status, setStatus] = useState("");

  const sessions = useMemo(() => sessionOptions(enrollments), [enrollments]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrollments
      .filter((e) => (!q || `${e.learnerName} ${e.learnerEmail}`.toLowerCase().includes(q))
        && (!session || e.sessionId === session) && (!status || e.status === status))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [enrollments, query, session, status]);

  const paged = usePagination(shown, { resetKey: `${query}|${session}|${status}` });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <SearchBox value={query} onChange={setQuery} />
        <SessionSelect value={session} options={sessions} onChange={setSession} />
        <select aria-label="Statut de l'accès" value={status} onChange={(e) => setStatus(e.target.value)} className={cn(inputClass, "w-auto")}>
          <option value="">Tous les statuts</option>
          {Object.entries(ENROLLMENT_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>

      {isLoading && <Loader2 className="mx-auto h-6 w-6 animate-spin text-ink-secondary" />}
      {isError && <ErrorNotice>Impossible de charger les accès.</ErrorNotice>}
      {!isLoading && !isError && enrollments.length === 0 && (
        <EmptyState title="Aucun accès ouvert" text="Un accès est créé quand le premier paiement d'une inscription est confirmé." />
      )}
      {enrollments.length > 0 && shown.length === 0 && <EmptyState title="Aucun accès ne correspond" text="Modifiez la recherche ou les filtres." />}

      {shown.length > 0 && (
        <>
          <Card radius="stat" className="overflow-x-auto border border-[#E7E0D4]">
            <table className="w-full text-sm">
              <thead className="border-b border-[#E7E0D4] bg-app-bg">
                <tr>
                  <th scope="col" className={HEAD}>Apprenant</th>
                  <th scope="col" className={cn(HEAD, "hidden sm:table-cell")}>Formation / session</th>
                  <th scope="col" className={cn(HEAD, "hidden lg:table-cell")}>Accès</th>
                  <th scope="col" className={HEAD}>Statut</th>
                </tr>
              </thead>
              <tbody>
                {paged.items.map((e) => (
                  <tr key={e.id} onClick={() => onOpen(e.learnerId)} className="cursor-pointer border-b border-[#E7E0D4] last:border-b-0 hover:bg-app-bg">
                    <td className="max-w-0 px-4 py-2.5">
                      <div className="flex min-w-0 flex-col">
                        <button type="button" onClick={(ev) => { ev.stopPropagation(); onOpen(e.learnerId); }} className="truncate text-left font-semibold text-ink hover:underline">{e.learnerName}</button>
                        <span className="truncate text-xs text-ink-secondary">{e.learnerEmail}</span>
                      </div>
                    </td>
                    <td className="hidden max-w-[260px] px-4 py-2.5 sm:table-cell">
                      <div className="truncate text-ink">{e.bootcampTitle ?? "Formation"}</div>
                      <div className="truncate text-xs text-ink-secondary">{e.sessionName ?? "—"}</div>
                    </td>
                    <td className="hidden whitespace-nowrap px-4 py-2.5 text-ink-secondary lg:table-cell">{day(e.accessStartsAt)} → {day(e.accessEndsAt)}</td>
                    <td className="px-4 py-2.5"><Pill variant={ENROLLMENT_PILL[e.status]}>{ENROLLMENT_LABELS[e.status]}</Pill></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Pager {...paged.pager} />
        </>
      )}
    </div>
  );
}

export default function AdminApprenants() {
  const [tab, setTab] = useState<"learners" | "access">("learners");
  const [openId, setOpenId] = useState<string | null>(null);
  const { can } = useAuth();
  const { toast } = useToast();
  const { data: learners = [] } = useAdminLearners();
  const { data: enrollments = [] } = useEnrollments();
  const setActive = useSetLearnerActive();
  const resend = useResendInvitation();

  const byLearner = useMemo(() => {
    const map = new Map<string, AdminEnrollment[]>();
    enrollments.forEach((e) => map.set(e.learnerId, [...(map.get(e.learnerId) ?? []), e]));
    return map;
  }, [enrollments]);

  const toggle = async (l: AdminLearner) => {
    if (l.active && !window.confirm(`Désactiver ${fullName(l)} ? Ses connexions en cours seront refusées.`)) return;
    try {
      await setActive.mutateAsync({ id: l.id, active: !l.active });
      toast({ title: l.active ? "Compte désactivé" : "Compte réactivé" });
    } catch (err) {
      toast({ title: "Action impossible", description: errorMessage(err), variant: "destructive" });
    }
  };

  const reinvite = async (l: AdminLearner) => {
    try {
      await resend.mutateAsync(l.id);
      toast({ title: "Invitation renvoyée", description: l.email });
    } catch (err) {
      toast({ title: "Envoi impossible", description: errorMessage(err), variant: "destructive" });
    }
  };

  return (
    <AdminLayout title="Apprenants" description="Comptes et accès aux sessions">
      <div className="flex flex-col gap-5">
        <div role="tablist" aria-label="Apprenants" className="flex w-fit gap-1 rounded-xl bg-[#ECE6DB] p-1">
          {([["learners", "Comptes"], ["access", "Accès aux sessions"]] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={cn("rounded-[10px] px-4 py-2 text-sm font-semibold transition-colors", tab === key ? "bg-white text-navy shadow-sm" : "text-ink-secondary hover:text-navy")}
            >
              {label}
            </button>
          ))}
        </div>
        {tab === "learners"
          ? <LearnersTab enrollments={enrollments} byLearner={byLearner} onOpen={setOpenId} />
          : <EnrollmentsTab onOpen={setOpenId} />}
      </div>

      <LearnerDrawer
        learner={learners.find((l) => l.id === openId) ?? null}
        enrollments={openId ? byLearner.get(openId) ?? [] : []}
        canManage={can("LEARNERS_MANAGE")}
        canFollow={can("SESSIONS_VIEW")}
        busy={setActive.isPending || resend.isPending}
        onClose={() => setOpenId(null)}
        onReinvite={(l) => void reinvite(l)}
        onToggle={(l) => void toggle(l)}
      />
    </AdminLayout>
  );
}
