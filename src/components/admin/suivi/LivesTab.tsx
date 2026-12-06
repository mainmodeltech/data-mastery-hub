/**
 * Onglet « Lives » : séances, présence, et noms des absents pour relancer.
 */
import { Check } from "lucide-react";

import { Button, Card, Pill } from "@/components/shared";
import type { SessionLive, SessionTracking } from "@/types/evaluation.type";
import { EmptyNote } from "./shared";
import { formatDateTime } from "./format";

function LiveCard({ live, tracking }: { live: SessionLive; tracking: SessionTracking }) {
  const total = tracking.learners.length;
  const present = live.presentLearnerIds;
  const absent = present ? tracking.learners.filter((l) => !present.includes(l.learnerId)) : [];

  let pill: React.ReactNode;
  if (present) {
    const n = present.length;
    pill = <Pill variant={total > 0 && n / total >= 0.75 ? "success" : "warning"}>{n}/{total} présents</Pill>;
  } else if (live.status === "UPCOMING") {
    pill = <Pill variant="neutral">À venir</Pill>;
  } else {
    pill = <Pill variant="warning">Appel à faire</Pill>;
  }

  return (
    <Card radius="stat" className="flex flex-col gap-2 border border-[#E7E0D4] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col">
          <h2 className="truncate font-heading text-lg font-bold text-navy">{live.title}</h2>
          <span className="text-xs text-ink-secondary">{formatDateTime(live.startsAt)}</span>
        </div>
        {pill}
      </div>
      {present && absent.length > 0 && (
        <p className="text-sm text-ink-secondary">
          <span className="font-semibold text-ink">Absents :</span> {absent.map((l) => l.name).join(", ")}
        </p>
      )}
      {present && absent.length === 0 && total > 0 && <p className="text-sm text-ink-secondary">Tout le monde était là.</p>}
    </Card>
  );
}

export function LivesTab({ tracking, onTakeAttendance }: { tracking: SessionTracking; onTakeAttendance: () => void }) {
  if (tracking.lives.length === 0) {
    return (
      <Card radius="stat" className="border border-[#E7E0D4] p-5 lg:p-6">
        <EmptyNote>Aucune séance planifiée pour cette session.</EmptyNote>
      </Card>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      {tracking.learners.length > 0 && (
        <div>
          <Button type="button" variant="outline" shape="rounded" onClick={onTakeAttendance}>
            <Check />Faire l'appel
          </Button>
        </div>
      )}
      {tracking.lives.map((live) => <LiveCard key={live.id} live={live} tracking={tracking} />)}
    </div>
  );
}
