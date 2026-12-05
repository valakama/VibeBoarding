// @ts-check
// Décide si un ticket peut être pris : jamais deux personnes sur le même ticket, ni sur les mêmes fichiers.

import { statusCategory } from "./issue-status.mjs";
import { dependenciesOf, findOverlaps, HUMAN_LABEL, ownedPaths, TAKEN_LABEL } from "./ticket.mjs";

/**
 * @typedef {{
 *   number: number,
 *   title: string,
 *   state: string,
 *   body: string,
 *   status: string | null,
 *   assignees: string[],
 *   labels: string[],
 *   linkedBranches: string[],
 *   openPullRequests: { number: number, author: string }[],
 *   blockedBy: { number: number, title: string, state: string }[],
 * }} IssueSnapshot
 * @typedef {{ number: number, title: string, body: string, assignees: string[] }} TicketInProgress
 * @typedef {{ verdict: "claim" | "resume" | "blocked", blockers: string[], warnings: string[] }} ClaimDecision
 */

const STARTED_CATEGORIES = new Set(["inProgress", "inReview", "done"]);

/**
 * @param {IssueSnapshot} issue
 * @param {string} me login GitHub de la personne qui prend le ticket
 * @param {TicketInProgress[]} inProgress tickets ouverts étiquetés « en cours »
 * @returns {ClaimDecision}
 */
export function evaluateClaim(issue, me, inProgress) {
  const isMe = (/** @type {string} */ login) => login.toLowerCase() === me.toLowerCase();
  const others = issue.assignees.filter((login) => !isMe(login));
  const closed = issue.state !== "OPEN" ? [`Le ticket #${issue.number} est fermé.`] : [];

  if (issue.assignees.some(isMe)) {
    const warnings = others.length > 0 ? [`Ticket partagé avec ${mentions(others)} : binôme assumé ?`] : [];
    // Sans branche, une pré-assignation n'est pas un travail commencé : les dépendances et conflits comptent encore.
    const notStarted = issue.linkedBranches.length === 0 ? readiness(issue, inProgress) : [];
    const blockers = [...closed, ...notStarted];
    return decide(blockers.length > 0 ? "blocked" : "resume", blockers, warnings);
  }
  const blockers = [
    ...closed,
    ...(others.length > 0
      ? [`Déjà pris par ${mentions(others)}. Coordonne-toi avec eux, ou choisis un autre ticket.`]
      : signsOfStartedWork(issue)),
    ...readiness(issue, inProgress),
  ];
  const declaresFiles = ownedPaths(issue.body).length > 0 || issue.labels.includes(HUMAN_LABEL);
  const warnings = declaresFiles ? [] : [NO_OWNED_FILES];
  return decide(blockers.length > 0 ? "blocked" : "claim", blockers, warnings);
}

const NO_OWNED_FILES =
  "Le ticket ne déclare aucun fichier « **Possède** » (section Fichiers) : impossible de vérifier qu'il ne recoupe aucun ticket en cours. Annonce ton périmètre à l'équipe.";

/** @param {IssueSnapshot} issue */
function signsOfStartedWork(issue) {
  const signs = [];
  if (issue.labels.includes(TAKEN_LABEL)) {
    signs.push(`Étiquette « ${TAKEN_LABEL} » mais personne n'est assigné : demande à l'équipe qui s'en occupe.`);
  }
  if (STARTED_CATEGORIES.has(statusCategory(issue.status))) {
    signs.push(`Statut « ${issue.status} » alors que personne n'est assigné : quelqu'un a peut-être commencé.`);
  }
  if (issue.linkedBranches.length > 0) {
    signs.push(`Une branche est déjà liée au ticket (${issue.linkedBranches.join(", ")}) : quelqu'un a peut-être commencé.`);
  }
  for (const pr of issue.openPullRequests) {
    signs.push(`Une PR ouverte ferme déjà ce ticket : #${pr.number} par @${pr.author}.`);
  }
  return signs;
}

/**
 * Le ticket est-il prêt à être codé : pas réservé aux humains, dépendances fermées, fichiers libres ?
 * @param {IssueSnapshot} issue
 * @param {TicketInProgress[]} inProgress
 */
const readiness = (issue, inProgress) => [...notForCode(issue), ...openDependencies(issue), ...fileConflicts(issue, inProgress)];

/** @param {IssueSnapshot} issue */
function notForCode(issue) {
  if (!issue.labels.includes(HUMAN_LABEL)) return [];
  return [`Tâche « ${HUMAN_LABEL} » (sans code) : prends-la directement sur GitHub (assigne-toi et pose « ${TAKEN_LABEL} »), sans branche.`];
}

/** @param {IssueSnapshot} issue */
function openDependencies(issue) {
  const open = issue.blockedBy.filter((dependency) => dependency.state === "OPEN");
  if (open.length === 0) return [];
  const list = open.map((dependency) => `#${dependency.number} ${dependency.title}`).join(", ");
  return [`Bloqué par des tickets encore ouverts (${list}) : attends leur fusion ou choisis un autre ticket.`];
}

/**
 * @param {IssueSnapshot} issue
 * @param {TicketInProgress[]} inProgress
 */
function fileConflicts(issue, inProgress) {
  const mine = ownedPaths(issue.body);
  return inProgress
    // Un ticket en cours qui attend la fusion de celui-ci n'avancera pas avant : pas de conflit (sinon interblocage).
    .filter((other) => other.number !== issue.number && !dependenciesOf(other.body).includes(issue.number))
    .flatMap((other) => {
      const overlaps = findOverlaps(mine, ownedPaths(other.body));
      if (overlaps.length === 0) return [];
      const pairs = overlaps.map(([a, b]) => (a === b ? `\`${a}\`` : `\`${a}\` ↔ \`${b}\``)).join(", ");
      const who = other.assignees.length > 0 ? ` (${mentions(other.assignees)})` : "";
      return [`Fichiers déjà en cours de modification par #${other.number} ${other.title}${who} : ${pairs}.`];
    });
}

/** @param {string[]} logins */
const mentions = (logins) => logins.map((login) => `@${login}`).join(", ");

/**
 * @param {ClaimDecision["verdict"]} verdict
 * @param {string[]} blockers
 * @param {string[]} warnings
 * @returns {ClaimDecision}
 */
const decide = (verdict, blockers, warnings) => ({ verdict, blockers, warnings });
