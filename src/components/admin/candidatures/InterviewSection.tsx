/**
 * InterviewSection — entretien de découverte de 15 minutes dans la fiche candidat. Recommandé, jamais bloquant :
 * l'agenda de réservation est externe, l'équipe note ici le créneau réservé puis l'entretien fait.
 */
import { useState } from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

import { Button } from "@/components/shared";
import type { Registration } from "@/types";

const stamp = (iso: string) => format(new Date(iso), "d MMM yyyy 'à' HH:mm", { locale: fr });

function statusOf(r: Registration): string {
  if (r.interviewDoneAt) return `Fait le ${stamp(r.interviewDoneAt)}${r.interviewDoneBy ? ` par ${r.interviewDoneBy}` : ""}`;
  if (r.interviewPlannedAt) return `Créneau réservé (noté le ${stamp(r.interviewPlannedAt)})`;
  if (r.interviewInvitedAt) {
    return `Invitation envoyée le ${stamp(r.interviewInvitedAt)}${r.interviewRemindedAt ? ` · relancé le ${stamp(r.interviewRemindedAt)}` : ""}`;
  }
  return "Aucune invitation envoyée";
}

export function InterviewSection({
  registration: r, onInvite, onRecord,
}: {
  registration: Registration;
  onInvite: () => void;
  onRecord: (done: boolean, notes: string) => void;
}) {
  const [notes, setNotes] = useState("");
  const [writing, setWriting] = useState(false);
  const pending = r.status === "PENDING";
  const open = r.status !== "REJECTED" && r.status !== "CANCELLED";

  return (
    <div className="flex flex-col gap-3 pt-1">
      <p className="text-sm text-ink">{statusOf(r)}</p>
      {r.interviewNotes && <p className="whitespace-pre-wrap text-sm text-ink-secondary">{r.interviewNotes}</p>}

      {open && !r.interviewDoneAt && !writing && (
        // « Entretien fait » reste en premier : le focus d'ouverture de la fiche ne doit pas se poser sur un envoi d'e-mail.
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" shape="rounded" size="sm" onClick={() => setWriting(true)}>Entretien fait</Button>
          {pending && !r.interviewPlannedAt && (
            <Button type="button" variant="outline" shape="rounded" size="sm" onClick={() => onRecord(false, "")}>Créneau réservé</Button>
          )}
          {pending && (
            <Button type="button" variant="outline" shape="rounded" size="sm" onClick={onInvite}>
              {r.interviewInvitedAt ? "Renvoyer l'invitation" : "Envoyer l'invitation"}
            </Button>
          )}
        </div>
      )}

      {open && !r.interviewDoneAt && writing && (
        <>
          <label className="sr-only" htmlFor="cd-interview-notes">Compte rendu de l'entretien</label>
          <textarea
            id="cd-interview-notes"
            autoFocus
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={2000}
            rows={3}
            placeholder="Compte rendu (facultatif) : besoin, niveau, orientation"
            className="rounded-[10px] border border-[#D6CEC0] bg-white px-3 py-2 text-sm"
          />
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="navy" shape="rounded" size="sm" onClick={() => onRecord(true, notes)}>Enregistrer</Button>
            <Button type="button" variant="outline" shape="rounded" size="sm" onClick={() => setWriting(false)}>Annuler</Button>
          </div>
        </>
      )}
    </div>
  );
}
