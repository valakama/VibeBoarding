import { SectionCard } from "@/components/vb/section-card";
import { StatusPill } from "@/components/vb/status-pill";

import type { WatchlistRow } from "./stats";

function lateLabel(row: WatchlistRow): string {
  const missions = `${row.lateMissions} ${row.lateMissions > 1 ? "missions" : "mission"}`;
  return row.health === "blocked" ? `${missions} · bloqué` : missions;
}

/** Onboardés en retard ou bloqués, toutes équipes confondues. */
export function WatchlistTable({ rows }: { rows: readonly WatchlistRow[] }) {
  return (
    <SectionCard title="À surveiller" className="gap-3.5">
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">Personne n&apos;est en retard ni bloqué. Tout roule !</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-sm">
            <thead>
              <tr className="text-left text-[13px] text-muted-foreground">
                <th className="py-2 pr-3 font-semibold">Onboardé</th>
                <th className="px-3 py-2 font-semibold">Équipe</th>
                <th className="px-3 py-2 font-semibold">Manager</th>
                <th className="px-3 py-2 font-semibold">Avancement</th>
                <th className="py-2 pl-3 font-semibold">Retards</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t">
                  <th scope="row" className="py-3.5 pr-3 text-left font-semibold">
                    {row.name}
                  </th>
                  <td className="px-3 py-3.5">{row.teamName ?? "—"}</td>
                  <td className="px-3 py-3.5">{row.managerName ?? "—"}</td>
                  <td className="px-3 py-3.5">{row.progress} %</td>
                  <td className="py-3.5 pl-3">
                    <StatusPill status="late" size="sm">
                      {lateLabel(row)}
                    </StatusPill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  );
}
