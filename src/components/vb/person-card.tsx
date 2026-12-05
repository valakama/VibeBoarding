import { cn } from "@/lib/utils";

import { InitialsAvatar } from "./initials-avatar";

export type PersonCardVariant = "default" | "outline" | "tint" | "muted";

const VARIANT_CLASSES: Record<PersonCardVariant, string> = {
  /** Personne de l'organigramme. */
  default: "border border-input bg-card",
  /** Personne mise en avant, ex. « ta manager ». */
  outline: "border-2 border-primary bg-card",
  /** Dirigeant ou « toi ». */
  tint: "bg-tint text-tint-foreground",
  /** Collègue dans une liste compacte. */
  muted: "bg-muted",
};

type PersonCardProps = {
  name: string;
  role?: string;
  /** Mention ajoutée au rôle, ex. « ta manager », « ton buddy ». */
  note?: string;
  variant?: PersonCardVariant;
  /** Avatar d'initiales à gauche ; sans avatar, la carte est centrée (organigramme). */
  avatar?: boolean;
  className?: string;
};

export function PersonCard({ name, role, note, variant = "default", avatar = false, className }: PersonCardProps) {
  const detail = [role, note].filter(Boolean).join(" · ");
  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-3 rounded-lg px-4 py-2.5",
        avatar ? "text-left" : "justify-center text-center",
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {avatar ? <InitialsAvatar name={name} /> : null}
      <div className="min-w-0">
        <div className="truncate text-sm font-semibold">{name}</div>
        {detail ? (
          <div className={cn("text-xs", variant === "tint" ? "text-tint-muted-foreground" : "text-muted-foreground")}>
            {detail}
          </div>
        ) : null}
      </div>
    </div>
  );
}
