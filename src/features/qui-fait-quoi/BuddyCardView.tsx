import Link from "next/link";

import { InitialsAvatar } from "@/components/vb/initials-avatar";
import { SectionCard } from "@/components/vb/section-card";

import type { BuddyViewModel } from "./model";

export function BuddyCardView({ data }: { data: BuddyViewModel }) {
  return (
    <SectionCard title="Ton buddy" eyebrow="Tes points de repère">
      {data.buddy ? (
        <div className="flex flex-col gap-2 rounded-xl bg-tint-soft p-3.5">
          <p className="text-xs font-medium text-tint-soft-foreground">
            Ton buddy pour tout ce qui n&apos;a pas de référent
          </p>
          <div className="flex items-center gap-3">
            <InitialsAvatar name={data.buddy.fullName} tone="brand" />
            <div className="min-w-0">
              <p className="font-semibold text-tint-foreground">{data.buddy.fullName}</p>
              {data.buddy.jobTitle ? (
                <p className="text-xs text-tint-soft-foreground">{data.buddy.jobTitle}</p>
              ) : null}
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Aucun buddy assigné pour le moment.</p>
      )}

      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Référents{data.currentStageLabel ? ` · ${data.currentStageLabel}` : ""}
        </p>
        {data.referents.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Ton buddy est ton référent principal sur cette étape.
          </p>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {data.referents.map((ref) => (
              <li
                key={`${ref.missionId}-${ref.referentName}`}
                className="flex items-center gap-2.5 rounded-xl bg-muted px-3 py-2 text-sm"
              >
                <InitialsAvatar name={ref.referentName} size="sm" />
                <div className="min-w-0 flex-1">
                  <span className="font-semibold">{ref.referentName}</span>
                  <Link
                    href={`/missions/${ref.missionId}`}
                    className="block truncate text-xs text-link hover:text-link-hover"
                  >
                    {ref.missionTitle}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </SectionCard>
  );
}
