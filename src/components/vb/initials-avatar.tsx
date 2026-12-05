import { cn } from "@/lib/utils";

export type AvatarTone = "tint" | "accent" | "brand" | "neutral";

const TONE_CLASSES: Record<AvatarTone, string> = {
  tint: "bg-tint text-tint-foreground",
  accent: "bg-secondary text-secondary-foreground",
  brand: "bg-primary text-primary-foreground",
  neutral: "bg-muted text-foreground ring-1 ring-border",
};

const SIZE_CLASSES = {
  sm: "size-7 text-[11px]",
  md: "size-[38px] text-[13px]",
  lg: "size-12 text-base",
} as const;

const AUTO_TONES: AvatarTone[] = ["tint", "accent", "brand"];

/** « Michel Durand » → « MD » ; un nom seul donne ses deux premières lettres. */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

/** Teinte stable pour un nom : une liste de personnes reste variée sans réglage. */
export function avatarToneFor(name: string): AvatarTone {
  const sum = [...name].reduce((total, char) => total + char.charCodeAt(0), 0);
  return AUTO_TONES[sum % AUTO_TONES.length];
}

type InitialsAvatarProps = {
  name: string;
  size?: keyof typeof SIZE_CLASSES;
  /** « auto » (défaut) choisit une teinte stable d'après le nom. */
  tone?: AvatarTone | "auto";
  className?: string;
};

export function InitialsAvatar({ name, size = "md", tone = "auto", className }: InitialsAvatarProps) {
  const resolvedTone = tone === "auto" ? avatarToneFor(name) : tone;
  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-full font-bold",
        SIZE_CLASSES[size],
        TONE_CLASSES[resolvedTone],
        className,
      )}
    >
      <span aria-hidden="true">{initialsOf(name)}</span>
    </span>
  );
}
