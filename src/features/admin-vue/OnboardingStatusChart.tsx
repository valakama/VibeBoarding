"use client";

import { Cell, Pie, PieChart } from "recharts";

import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { SectionCard } from "@/components/vb/section-card";
import { ONBOARDING_HEALTH_LABELS, type OnboardingHealth } from "@/lib/domain";

import type { HealthCounts } from "./stats";

const ORDER: readonly OnboardingHealth[] = ["on_track", "late", "blocked"];

const CONFIG = {
  on_track: { label: ONBOARDING_HEALTH_LABELS.on_track, color: "var(--chart-4)" },
  late: { label: ONBOARDING_HEALTH_LABELS.late, color: "var(--chart-2)" },
  blocked: { label: ONBOARDING_HEALTH_LABELS.blocked, color: "var(--chart-5)" },
} satisfies ChartConfig;

function summary(counts: HealthCounts): string {
  return `Onboardings en cours : ${counts.on_track} dans les temps, ${counts.late} en retard, ${counts.blocked} ${
    counts.blocked > 1 ? "bloqués" : "bloqué"
  }`;
}

export function OnboardingStatusChart({ counts }: { counts: HealthCounts }) {
  const data = ORDER.map((health) => ({ health, value: counts[health], fill: `var(--color-${health})` }));
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <SectionCard title="Statut des onboardings" className="gap-5">
      <p className="-mt-3 text-[13px] text-muted-foreground">Parcours en cours, aujourd&apos;hui</p>
      <div className="flex flex-wrap items-center gap-6">
        <div role="img" aria-label={summary(counts)} className="relative size-[180px] shrink-0">
          <ChartContainer config={CONFIG} className="aspect-square size-full">
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent nameKey="health" hideLabel />} />
              <Pie data={data} dataKey="value" nameKey="health" innerRadius={56} outerRadius={84} strokeWidth={3}>
                {data.map((item) => (
                  <Cell key={item.health} fill={item.fill} />
                ))}
              </Pie>
            </PieChart>
          </ChartContainer>
          <span className="pointer-events-none absolute inset-0 grid place-items-center text-center" aria-hidden="true">
            <span className="flex flex-col">
              <strong className="font-heading text-3xl">{total}</strong>
              <span className="text-xs text-muted-foreground">en cours</span>
            </span>
          </span>
        </div>
        <ul className="flex min-w-[180px] flex-1 flex-col gap-3">
          {data.map((item) => (
            <li key={item.health} className="flex items-center gap-2.5">
              <span className="size-3 rounded-[3px]" style={{ background: CONFIG[item.health].color }} aria-hidden="true" />
              <span className="flex-1">{CONFIG[item.health].label}</span>
              <strong>{item.value}</strong>
            </li>
          ))}
        </ul>
      </div>
    </SectionCard>
  );
}
