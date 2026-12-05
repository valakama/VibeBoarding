import type { ReactNode } from "react";

import { Bado } from "@/components/bado/bado";
import { cn } from "@/lib/utils";

type EmptyStateProps = {
  title: string;
  /** Texte d'accompagnement, au tutoiement (ton de Bado). */
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
};

/** État vide : Bado au repos, un titre, une phrase rassurante et une action. */
export function EmptyState({ title, children, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center gap-3 px-6 py-10 text-center", className)}>
      <Bado state="repos" size={112} />
      <p className="font-heading text-lg font-semibold tracking-tight">{title}</p>
      {children ? <div className="max-w-sm text-muted-foreground">{children}</div> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
