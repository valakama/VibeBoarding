import { ProgressBar } from "@/components/vb/progress-bar";
import { SectionCard } from "@/components/vb/section-card";
import { StageStepper } from "@/components/vb/stage-stepper";
import { StatusPill } from "@/components/vb/status-pill";
import { currentStage, journeyProgress, type IsoDate } from "@/lib/domain";

import { missionPill, stageSteps, type FicheFeedback, type FicheStage } from "./fiche";

function FeedbackLine({ feedback }: { feedback: FicheFeedback | null }) {
  if (!feedback) return <span className="text-[13px] text-muted-foreground">Pas encore de retour</span>;
  const verdict = feedback.useful ? "Utile" : "Pas utile";
  return (
    <span className={feedback.useful ? "text-[13px] text-status-done-fg" : "text-[13px] text-status-late-fg"}>
      {verdict}
      {feedback.comment ? ` · « ${feedback.comment} »` : null}
    </span>
  );
}

function StageMissions({ stage, isCurrent, today }: { stage: FicheStage; isCurrent: boolean; today: IsoDate }) {
  return (
    <div className="flex flex-col gap-1">
      <h3 className="text-sm font-bold">{stage.title}</h3>
      <ul aria-label={`Missions · ${stage.title}`} className="flex flex-col">
        {stage.missions.map((mission) => (
          <li key={mission.id} className="flex items-center gap-3.5 border-t py-3">
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <strong className="font-semibold">{mission.title}</strong>
              <FeedbackLine feedback={mission.feedback} />
            </span>
            <StatusPill status={missionPill(mission, { stageIsCurrent: isCurrent, today })} size="sm" />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Avancement par étape, puis chaque mission avec son statut et le retour de l'onboardé. */
export function JourneyProgressCard({ stages, today }: { stages: readonly FicheStage[]; today: IsoDate }) {
  const ordered = [...stages].sort((a, b) => a.position - b.position);
  const current = currentStage(ordered);
  const progress = journeyProgress(ordered.flatMap((s) => s.missions));

  return (
    <SectionCard title="Avancement du parcours" eyebrow={`${progress.done} missions terminées sur ${progress.total}`}>
      <div className="flex flex-col gap-6">
        <ProgressBar value={progress.percent} label="Avancement du parcours" showValue />
        <StageStepper stages={stageSteps(ordered)} />
        {ordered
          .filter((stage) => stage.missions.length > 0)
          .map((stage) => (
            <StageMissions key={stage.id} stage={stage} isCurrent={stage === current} today={today} />
          ))}
      </div>
    </SectionCard>
  );
}
