// @ts-check
// Réglages du harness partagés par toute l'équipe. Toute modification passe par une PR.

export const HARNESS_CONFIG = Object.freeze({
  /** Branche de référence : on part d'elle, on y revient par PR. */
  baseBranch: "main",
  /** Nombre de tickets ouverts assignés au-delà duquel take-ticket alerte (limite de travail en cours). */
  wipLimit: 1,
});
