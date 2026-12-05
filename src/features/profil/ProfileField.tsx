import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { OriginBadge, type BadgeView } from "./OriginBadge";

type ProfileFieldProps = {
  id: string;
  label: string;
  badge: BadgeView;
  name?: string;
  defaultValue?: string;
  readOnly?: boolean;
  placeholder?: string;
  className?: string;
};

export const INPUT_CLASSES =
  "h-12 w-full rounded-xl border border-input bg-background px-3.5 text-[15px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function FieldLabel({ htmlFor, children, badge }: { htmlFor?: string; children: ReactNode; badge: BadgeView }) {
  const content = (
    <>
      {children}
      <OriginBadge badge={badge} />
    </>
  );
  const classes = "flex items-center justify-between gap-2 text-[13px] font-semibold";
  return htmlFor ? (
    <label htmlFor={htmlFor} className={classes}>
      {content}
    </label>
  ) : (
    <span className={classes}>{content}</span>
  );
}

/** Champ texte du profil, avec son badge d'origine et la raison s'il est « À vérifier ». */
export function ProfileField({ id, label, badge, name, defaultValue, readOnly, placeholder, className }: ProfileFieldProps) {
  const toVerify = badge.kind === "verify";
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <FieldLabel htmlFor={id} badge={badge}>
        {label}
      </FieldLabel>
      <input
        id={id}
        name={name}
        defaultValue={defaultValue}
        readOnly={readOnly}
        placeholder={placeholder}
        aria-invalid={toVerify || undefined}
        aria-describedby={toVerify ? `${id}-reason` : undefined}
        className={cn(
          INPUT_CLASSES,
          readOnly && "border-border bg-muted text-muted-foreground",
          toVerify && "border-2 border-destructive bg-card",
        )}
      />
      {toVerify ? (
        <span id={`${id}-reason`} className="text-[13px] text-destructive">
          {badge.reason}
        </span>
      ) : null}
    </div>
  );
}
