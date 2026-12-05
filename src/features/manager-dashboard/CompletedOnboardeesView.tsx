import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { InitialsAvatar } from "@/components/vb/initials-avatar";

import type { CompletedRow } from "./dashboard";

const endFormat = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** Onglet « Terminés » : nom, poste, date de fin, durée du parcours et lien vers la fiche (avec l'analyse). */
export function CompletedOnboardeesView({ rows }: { rows: readonly CompletedRow[] }) {
  if (rows.length === 0) {
    return <p className="text-sm text-muted-foreground">Aucun parcours terminé pour l&apos;instant.</p>;
  }
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Onboardé</TableHead>
          <TableHead>Fin du parcours</TableHead>
          <TableHead>Durée</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell>
              <div className="flex items-center gap-3">
                <InitialsAvatar name={row.name} size="sm" />
                <div className="flex flex-col">
                  <span className="font-semibold">{row.name}</span>
                  {row.jobTitle ? <span className="text-[13px] text-muted-foreground">{row.jobTitle}</span> : null}
                </div>
              </div>
            </TableCell>
            <TableCell className="text-muted-foreground">{endFormat.format(new Date(`${row.completedOn}T00:00:00Z`))}</TableCell>
            <TableCell>{row.duration ?? <span className="text-muted-foreground">—</span>}</TableCell>
            <TableCell className="text-right">
              <Link
                href={`/manager/onboardes/${row.id}`}
                aria-label={`Voir ${row.name}`}
                className={buttonVariants({ variant: "outline", size: "sm", className: "rounded-full" })}
              >
                Voir
              </Link>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
