import { useId, type ReactNode } from "react";

import { cn } from "@/lib/utils";

type SectionCardProps = {
  title?: ReactNode;
  /** Petit libellé en capitales au-dessus du titre. */
  eyebrow?: ReactNode;
  /** Lien ou bouton à droite du titre. */
  action?: ReactNode;
  children?: ReactNode;
  id?: string;
  className?: string;
};

/** Carte blanche d'une section d'écran (missions, agenda, organigramme…). */
export function SectionCard({ title, eyebrow, action, children, id, className }: SectionCardProps) {
  const headingId = useId();
  return (
    <section
      id={id}
      aria-labelledby={title ? headingId : undefined}
      className={cn("flex min-w-0 flex-col gap-4 rounded-2xl border bg-card p-6 text-card-foreground sm:p-7", className)}
    >
      {title || action ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-2">
            {eyebrow ? (
              <p className="text-[13px] font-bold tracking-[0.06em] text-muted-foreground uppercase">{eyebrow}</p>
            ) : null}
            {title ? (
              <h2 id={headingId} className="text-xl font-semibold tracking-[-0.01em]">
                {title}
              </h2>
            ) : null}
          </div>
          {action ? <div className="text-sm font-semibold">{action}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}
