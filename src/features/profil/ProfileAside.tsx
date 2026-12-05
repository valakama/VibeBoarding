import { FileText } from "lucide-react";

import { CvUploadButton } from "./CvUploadButton";
import type { OriginCounts } from "./fields";

const SOURCES = [
  { label: "Ton profil, ici", dot: "bg-primary" },
  { label: "Le contexte de Nébula : culture, équipes, process", dot: "bg-tint-accent" },
  { label: "La doc connectée : Notion, Slack, Drive", dot: "bg-primary" },
];

function CvCard({ fileName, counts }: { fileName: string | null; counts: OriginCounts }) {
  return (
    <section aria-labelledby="cv-title" className="flex flex-col gap-4 rounded-3xl border bg-card p-6">
      <h2 id="cv-title" className="m-0 text-sm font-semibold text-muted-foreground">
        Ton CV
      </h2>
      <div className="flex items-center gap-3">
        <span className="grid h-[52px] w-11 flex-none place-items-center rounded-[10px] bg-secondary text-secondary-foreground">
          <FileText className="size-5" aria-hidden="true" />
        </span>
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate font-semibold">{fileName ?? "Aucun CV"}</span>
          <span className="text-[13px] font-semibold text-status-done-fg">{fileName ? "Analysé" : "Saisie manuelle"}</span>
        </span>
      </div>
      <dl className="m-0 flex flex-col gap-2 text-sm">
        <div className="flex justify-between">
          <dt>Champs préremplis</dt>
          <dd className="m-0 font-bold">{counts.prefilled}</dd>
        </div>
        <div className="flex justify-between">
          <dt>À vérifier</dt>
          <dd className="m-0 font-bold text-destructive">{counts.toVerify}</dd>
        </div>
        <div className="flex justify-between">
          <dt>À compléter par toi</dt>
          <dd className="m-0 font-bold">{counts.toComplete}</dd>
        </div>
      </dl>
      <CvUploadButton className="h-11 w-full rounded-full border border-input bg-card font-semibold hover:bg-muted">
        {fileName ? "Remplacer le CV" : "Ajouter mon CV"}
      </CvUploadButton>
    </section>
  );
}

function WhyCard({ managerName }: { managerName: string | null }) {
  return (
    <section aria-labelledby="why-title" className="flex flex-col gap-4 rounded-3xl bg-tint p-6 text-tint-foreground">
      <h2 id="why-title" className="m-0 font-heading text-[19px] tracking-[-0.01em]">
        Ce qu&apos;on en fait
      </h2>
      <p className="m-0 text-sm leading-normal text-tint-muted-foreground">
        L&apos;IA croise trois sources pour construire ton parcours et tes premières missions :
      </p>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {SOURCES.map((source) => (
          <li key={source.label} className="flex items-center gap-3 rounded-[14px] bg-tint-soft px-3.5 py-3 text-sm">
            <span aria-hidden="true" className={`size-2.5 flex-none rounded-full ${source.dot}`} />
            {source.label}
          </li>
        ))}
      </ul>
      <p className="m-0 text-[13px] text-tint-muted-foreground">
        {managerName ?? "Ton manager"} voit ton avancement, pas le détail de tes réponses.
      </p>
    </section>
  );
}

type ProfileAsideProps = {
  fileName: string | null;
  counts: OriginCounts;
  managerName: string | null;
};

/** Colonne de droite : carte du CV et « Ce qu'on en fait ». */
export function ProfileAside({ fileName, counts, managerName }: ProfileAsideProps) {
  return (
    <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-5">
      <CvCard fileName={fileName} counts={counts} />
      <WhyCard managerName={managerName} />
    </aside>
  );
}
