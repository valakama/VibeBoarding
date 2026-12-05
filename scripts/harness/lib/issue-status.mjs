// @ts-check
// Reconnaît les statuts d'un ticket (statuts natifs GitHub : Backlog, Todo, In progress, In review, Done…),
// quelle que soit leur graphie. Ajoute ici un alias plutôt que de renommer un statut.

/** @typedef {"todo" | "inProgress" | "inReview" | "done" | "unknown"} StatusCategory */

/** @type {Record<Exclude<StatusCategory, "unknown">, string[]>} */
const ALIASES = {
  todo: ["todo", "backlog", "afaire", "ready", "pret", "new", "nouveau"],
  inProgress: ["inprogress", "encours", "doing", "wip", "started", "demarre"],
  inReview: ["inreview", "review", "enrevue", "enrelecture", "arelire", "toreview", "codereview"],
  done: ["done", "termine", "fini", "closed", "merged", "livre"],
};

/** @param {string} name */
function normalize(name) {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
}

/**
 * @param {string | null | undefined} name
 * @returns {StatusCategory}
 */
export function statusCategory(name) {
  if (!name) return "todo";
  const key = normalize(name);
  const match = Object.entries(ALIASES).find(([, aliases]) => aliases.includes(key));
  return match ? /** @type {StatusCategory} */ (match[0]) : "unknown";
}

/**
 * @template {{ id: string, name: string }} Option
 * @param {Option[]} options
 * @param {StatusCategory} category
 * @returns {Option | undefined}
 */
export function findStatusOption(options, category) {
  return options.find((option) => statusCategory(option.name) === category);
}
