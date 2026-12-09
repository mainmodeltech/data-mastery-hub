/**
 * AdminSuivi.tsx — suivi des apprenants sur toutes les cohortes (S3).
 * Route : /admin/suivi  (onglet et semaine dans l'adresse : ?onglet=rapport&semaine=2026-11-30)
 *
 * Trois onglets : « Cohortes » (où en est chaque cohorte en cours, qui relancer), « Quiz » (résultats par quiz, toutes cohortes) et « Rapport hebdomadaire »
 * (l'activité de la semaine, exportable en PDF ou en CSV ; le même rapport peut être envoyé chaque lundi par e-mail à la
 * direction et à la pédagogie : réglage côté serveur). Réservé au personnel de session (formateur : ses cohortes ; pas d'accès partenaire).
 */
import { useSearchParams } from "react-router-dom";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { CohortsOverview } from "@/components/admin/suivi/CohortsOverview";
import { QuizOverview } from "@/components/admin/suivi/QuizOverview";
import { WeeklyReport } from "@/components/admin/suivi/WeeklyReport";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { mondayOf } from "@/lib/trackingReport";

const TABS = [
  { value: "cohortes", label: "Cohortes" },
  { value: "quiz", label: "Quiz" },
  { value: "rapport", label: "Rapport hebdomadaire" },
] as const;

type TabValue = (typeof TABS)[number]["value"];

function parseTab(raw: string | null): TabValue {
  return TABS.some((t) => t.value === raw) ? (raw as TabValue) : "cohortes";
}

/** Une semaine valide est un jour au format aaaa-mm-jj, ramené à son lundi ; sinon : la dernière semaine écoulée. */
function parseWeek(raw: string | null): string | undefined {
  return raw && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? mondayOf(raw) : undefined;
}

export default function AdminSuivi() {
  const [params, setParams] = useSearchParams();
  const tab = parseTab(params.get("onglet"));
  const week = parseWeek(params.get("semaine"));
  const includeEnded = params.get("terminees") === "1";

  const update = (change: (next: URLSearchParams) => void) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      change(next);
      return next;
    }, { replace: true });

  return (
    <AdminLayout title="Suivi des apprenants" description="Toutes les cohortes : où en sont les apprenants, qui relancer, le point de la semaine">
      <Tabs
        value={tab}
        onValueChange={(v) => update((next) => { if (v === "cohortes") next.delete("onglet"); else next.set("onglet", v); })}
        className="flex flex-col gap-5"
      >
        <TabsList aria-label="Sections du suivi" className="h-auto w-full justify-start gap-1 overflow-x-auto rounded-xl bg-[#ECE6DB] p-1">
          {TABS.map((t) => (
            <TabsTrigger
              key={t.value}
              value={t.value}
              className="rounded-[10px] px-4 py-2 text-sm font-semibold text-ink-secondary data-[state=active]:bg-white data-[state=active]:text-navy"
            >
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="cohortes" className="mt-0">
          <CohortsOverview
            includeEnded={includeEnded}
            onIncludeEndedChange={(v) => update((next) => { if (v) next.set("terminees", "1"); else next.delete("terminees"); })}
          />
        </TabsContent>
        <TabsContent value="quiz" className="mt-0"><QuizOverview /></TabsContent>
        <TabsContent value="rapport" className="mt-0">
          <WeeklyReport from={week} onFromChange={(from) => update((next) => next.set("semaine", from))} />
        </TabsContent>
      </Tabs>
    </AdminLayout>
  );
}
