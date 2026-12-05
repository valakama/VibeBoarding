// @ts-check
// Découpe une ligne de commande shell (Bash ou PowerShell) en commandes et en mots,
// pour que le garde-fou analyse chaque commande enchaînée sans se laisser piéger par les guillemets.
// Volontairement simple : ce n'est pas un interpréteur shell, seulement un analyseur prudent.

const SEPARATORS = new Set(["\n", ";", "|", "&"]);
const ESCAPABLE_IN_DOUBLE_QUOTES = new Set(['"', "\\", "$", "`"]);

/** @typedef {{ segments: string[][], words: string[], word: string, started: boolean }} State */

/**
 * @param {string} command
 * @returns {string[][]} une liste de commandes, chacune étant une liste de mots
 */
export function splitCommandSegments(command) {
  /** @type {State} */
  const state = { segments: [], words: [], word: "", started: false };
  let index = 0;
  while (index < command.length) index = consume(command, index, state);
  endSegment(state);
  return state.segments;
}

/**
 * Traite le caractère à la position index et renvoie la position suivante.
 * @param {string} command
 * @param {number} index
 * @param {State} state
 */
function consume(command, index, state) {
  const char = command[index];
  if (char === "'") return readSingleQuoted(command, index + 1, state);
  if (char === '"') return readDoubleQuoted(command, index + 1, state);
  if (char === "\\") return readEscaped(command, index + 1, state);
  if (SEPARATORS.has(char) && !isRedirectionAmpersand(command, index)) endSegment(state);
  else if (/\s/.test(char)) endWord(state);
  else append(state, char);
  return index + 1;
}

/** @param {string} command @param {number} start @param {State} state */
function readSingleQuoted(command, start, state) {
  const closing = command.indexOf("'", start);
  const end = closing === -1 ? command.length : closing;
  append(state, command.slice(start, end));
  return end + 1;
}

/** @param {string} command @param {number} start @param {State} state */
function readDoubleQuoted(command, start, state) {
  append(state, "");
  let index = start;
  while (index < command.length && command[index] !== '"') {
    const next = command[index + 1];
    const escaped = command[index] === "\\" && next !== undefined && ESCAPABLE_IN_DOUBLE_QUOTES.has(next);
    append(state, escaped ? next : command[index]);
    index += escaped ? 2 : 1;
  }
  return index + 1;
}

/** Barre oblique inverse : échappe le caractère suivant, ou continue la ligne. @param {string} command @param {number} next @param {State} state */
function readEscaped(command, next, state) {
  const char = command[next];
  if (char !== undefined && char !== "\n") append(state, char);
  return next + 1;
}

/** @param {State} state @param {string} text */
function append(state, text) {
  state.word += text;
  state.started = true;
}

/** @param {State} state */
function endWord(state) {
  if (state.started) state.words.push(state.word);
  state.word = "";
  state.started = false;
}

/** @param {State} state */
function endSegment(state) {
  endWord(state);
  if (state.words.length > 0) state.segments.push(state.words);
  state.words = [];
}

/**
 * « 2>&1 » ou « &> fichier » sont des redirections, pas des séparateurs de commandes.
 * @param {string} command
 * @param {number} index
 */
function isRedirectionAmpersand(command, index) {
  return command[index] === "&" && (command[index - 1] === ">" || command[index + 1] === ">");
}
