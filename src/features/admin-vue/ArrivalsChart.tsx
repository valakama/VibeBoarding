import { SectionCard } from "@/components/vb/section-card";
import { cn } from "@/lib/utils";

import type { MonthArrivals } from "./stats";

const BAR_MAX_HEIGHT = 160;

function monthSummary({ label, arrived, planned }: MonthArrivals): string {
  return planned > 0 ? `${label} ${arrived} et ${planned} prévues` : `${label} ${arrived}`;
}

function height(value: number, max: number): number {
  return max === 0 ? 0 : Math.round((value / max) * BAR_MAX_HEIGHT);
}

/** Arrivées par mois (barres pleines) et arrivées prévues (barres en pointillés), comme la planche. */
export function ArrivalsChart({ months }: { months: readonly MonthArrivals[] }) {
  const max = Math.max(0, ...months.map((m) => m.arrived + m.planned));
  return (
    <SectionCard title="Arrivées par mois" className="gap-5">
      <p className="-mt-3 text-[13px] text-muted-foreground">En pointillés : arrivées prévues</p>
      <div
        role="img"
        aria-label={`Arrivées par mois : ${months.map(monthSummary).join(", ")}`}
        className="grid min-h-[220px] flex-1 items-end gap-3.5 border-b"
        style={{ gridTemplateColumns: `repeat(${months.length}, minmax(0, 1fr))` }}
      >
        {months.map((month) => (
          <div key={month.month} className="flex flex-col items-center gap-1.5">
            <strong className="text-sm">{month.arrived + month.planned}</strong>
            <span className="flex w-full max-w-12 flex-col">
              {month.planned > 0 ? (
                <span
                  className="rounded-t-lg border-2 border-b-0 border-dashed border-chart-1 bg-secondary"
                  style={{ height: height(month.planned, max) }}
                />
              ) : null}
              <span
                className={cn("bg-chart-1", month.planned === 0 && "rounded-t-lg")}
                style={{ height: height(month.arrived, max) }}
              />
            </span>
          </div>
        ))}
      </div>
      <div
        aria-hidden="true"
        className="-mt-2 grid gap-3.5 text-center text-[13px] text-muted-foreground"
        style={{ gridTemplateColumns: `repeat(${months.length}, minmax(0, 1fr))` }}
      >
        {months.map((month) => (
          <span key={month.month}>{month.label}</span>
        ))}
      </div>
    </SectionCard>
  );
}
