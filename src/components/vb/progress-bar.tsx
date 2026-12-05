import { cn } from "@/lib/utils";

type ProgressBarProps = {
  /** Pourcentage, borné entre 0 et 100. */
  value: number;
  /** Nom accessible de la barre. */
  label: string;
  /** Affiche « 58 % » à droite de la barre. */
  showValue?: boolean;
  size?: "md" | "sm";
  /** Pour changer la couleur du rail, par exemple `bg-tint-soft` sur le bloc parcours. */
  trackClassName?: string;
  className?: string;
};

export function ProgressBar({ value, label, showValue = false, size = "md", trackClassName, className }: ProgressBarProps) {
  const percent = Math.round(Math.min(100, Math.max(0, value)));
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className={cn("flex-1 overflow-hidden rounded-full bg-separator", size === "md" ? "h-2.5" : "h-2", trackClassName)}
      >
        <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${percent}%` }} />
      </div>
      {showValue ? <strong className="text-sm tabular-nums">{percent} %</strong> : null}
    </div>
  );
}
