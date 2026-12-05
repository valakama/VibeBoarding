// @ts-check
// Fait avancer le statut natif d'un ticket GitHub (In progress, In review).
// S'assigner seul ne met qu'en « Todo » : le harness pose le statut explicitement.
// Les statuts natifs sont en préversion chez GitHub : un échec n'arrête rien, l'étiquette « en cours » prévient l'équipe.

import { findStatusOption } from "./issue-status.mjs";

/**
 * @typedef {"inProgress" | "inReview"} TargetStatus
 * @typedef {{
 *   issueStatuses: (repo: { owner: string, name: string }) => { id: string, name: string }[],
 *   setIssueStatus: (issueId: string, statusId: string) => void,
 * }} StatusGitHub
 */

const TARGET_NAMES = Object.freeze({ inProgress: "In progress", inReview: "In review" });

/**
 * @param {TargetStatus} target
 * @param {{ github: StatusGitHub, repo: { owner: string, name: string }, issue: { id: string, status: string | null } }} context
 * @returns {{ ok: boolean, detail: string }}
 */
export function moveIssueTo(target, { github, repo, issue }) {
  try {
    const option = findStatusOption(github.issueStatuses(repo), target);
    if (!option) return { ok: false, detail: `le dépôt n'a pas de statut « ${TARGET_NAMES[target]} »` };
    github.setIssueStatus(issue.id, option.id);
    return { ok: true, detail: `${issue.status ?? "sans statut"} → ${option.name}` };
  } catch (error) {
    return { ok: false, detail: error instanceof Error ? error.message : String(error) };
  }
}
