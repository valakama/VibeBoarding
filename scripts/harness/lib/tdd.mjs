// @ts-check
// Distingue le code de production des tests dans une liste de fichiers modifiés (règle TDD).

/** Tests unitaires (*.test.ts, *.spec.ts, __tests__/) et tout le dossier e2e/ de Playwright. */
const TEST_FILE = /^e2e\/|(^|\/)__tests__\/|\.(test|spec)\.[cm]?[jt]sx?$/;
const PRODUCTION_FILE = /^(src\/.+\.(ts|tsx)|scripts\/.+\.mjs)$/;
const NOT_HAND_WRITTEN = [/^src\/components\/ui\//, /^src\/test\//, /\.d\.ts$/];

/**
 * @param {string[]} files chemins relatifs à la racine du dépôt
 * @returns {{ production: string[], tests: string[] }}
 */
export function classifyChanges(files) {
  const normalized = files.map((file) => file.replaceAll("\\", "/"));
  return {
    production: normalized.filter(
      (file) => PRODUCTION_FILE.test(file) && !TEST_FILE.test(file) && !NOT_HAND_WRITTEN.some((p) => p.test(file)),
    ),
    tests: normalized.filter((file) => TEST_FILE.test(file)),
  };
}
