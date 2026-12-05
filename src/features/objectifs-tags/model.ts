export type TagColorKey = "brand" | "accent" | "success" | "info" | "warning" | "danger" | "neutral";

export type TagPaletteOption = {
  key: TagColorKey;
  label: string;
  chipClass: string;
  dotClass: string;
};

export const TAG_PALETTE_OPTIONS: readonly TagPaletteOption[] = [
  {
    key: "brand",
    label: "Marque",
    chipClass: "bg-secondary text-secondary-foreground",
    dotClass: "bg-chart-1",
  },
  {
    key: "accent",
    label: "Accent",
    chipClass: "bg-tint text-tint-foreground",
    dotClass: "bg-chart-2",
  },
  {
    key: "success",
    label: "Succès",
    chipClass: "bg-status-done-bg text-status-done-fg",
    dotClass: "bg-status-done-fg",
  },
  {
    key: "info",
    label: "Outils",
    chipClass: "bg-status-pending-bg text-status-pending-fg",
    dotClass: "bg-status-pending-fg",
  },
  {
    key: "warning",
    label: "Technique",
    chipClass: "bg-status-returned-bg text-status-returned-fg",
    dotClass: "bg-status-returned-fg",
  },
  {
    key: "danger",
    label: "Alerte",
    chipClass: "bg-status-late-bg text-status-late-fg",
    dotClass: "bg-status-late-fg",
  },
  {
    key: "neutral",
    label: "Neutre",
    chipClass: "bg-muted text-muted-foreground",
    dotClass: "bg-muted-foreground",
  },
];

const LEGACY_HEX_TO_TOKEN: Record<string, TagColorKey> = {
  "#7a2e5a": "brand",
  "#2563eb": "info",
  "#1b6b43": "success",
  "#b45309": "warning",
};

export type TeamObjectiveItem = {
  id: string;
  title: string;
  description: string | null;
  linkedMissionsCount: number;
};

export type TeamTagItem = {
  id: string;
  label: string;
  color: string | null;
  linkedMissionsCount: number;
};

export type ValidationResult<T> = { ok: true; data: T } | { ok: false; error: string };

export function normalizeLabel(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function resolveTagColorToken(color: string | null | undefined): TagPaletteOption {
  const normalized = (color ?? "").trim().toLowerCase();
  const mappedKey = LEGACY_HEX_TO_TOKEN[normalized] ?? normalized;
  return (
    TAG_PALETTE_OPTIONS.find((option) => option.key === mappedKey) ?? TAG_PALETTE_OPTIONS[0]
  );
}

export function validateObjectiveInput(input: {
  title: string;
  description?: string | null;
}): ValidationResult<{ title: string; description: string | null }> {
  const title = input.title.trim();
  if (!title) {
    return { ok: false, error: "Le titre de l'objectif est obligatoire." };
  }
  if (title.length > 140) {
    return { ok: false, error: "Le titre de l'objectif ne peut pas dépasser 140 caractères." };
  }
  const description = (input.description ?? "").trim() || null;
  return { ok: true, data: { title, description } };
}

export function canDeleteObjective(
  linkedMissionCount: number,
): { allowed: true } | { allowed: false; reason: string } {
  if (linkedMissionCount <= 0) return { allowed: true };
  const suffix = linkedMissionCount > 1 ? "missions y sont rattachées" : "mission y est rattachée";
  return {
    allowed: false,
    reason: `Impossible de supprimer cet objectif : ${linkedMissionCount} ${suffix}.`,
  };
}

export function validateTagInput(input: {
  label: string;
  color?: string | null;
  existingLabels: readonly string[];
  currentLabel?: string | null;
}): ValidationResult<{ label: string; color: TagColorKey }> {
  const label = input.label.trim();
  if (!label) {
    return { ok: false, error: "Le libellé du tag est obligatoire." };
  }
  if (label.length > 40) {
    return { ok: false, error: "Le libellé du tag ne peut pas dépasser 40 caractères." };
  }

  const normalizedNew = normalizeLabel(label);
  const normalizedCurrent = input.currentLabel ? normalizeLabel(input.currentLabel) : null;
  const duplicate = input.existingLabels.find((existing) => {
    const norm = normalizeLabel(existing);
    return norm === normalizedNew && norm !== normalizedCurrent;
  });

  if (duplicate) {
    return { ok: false, error: `Un tag « ${duplicate} » existe déjà dans l'équipe.` };
  }

  const resolvedColor = resolveTagColorToken(input.color).key;
  return { ok: true, data: { label, color: resolvedColor } };
}
