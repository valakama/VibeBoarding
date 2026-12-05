import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// ─── Architecture ────────────────────────────────────────────────────────────
// Les dépendances descendent, jamais l'inverse (voir docs/engineering/architecture.md) :
//   src/app (routes) ──▶ src/features (emplacements) ──▶ src/lib (domain, services) ──▶ src/db
// src/lib/domain reste du TypeScript pur : les règles métier se testent sans base, sans réseau, sans React.
const NO_UPWARD = {
  regex: "^@/(app|features)(/|$)",
  message:
    "Une couche basse (lib, db, components) ne dépend pas des écrans : déplace le code partagé vers src/lib ou src/components.",
};
const NO_APP = {
  regex: "^@/app(/|$)",
  message: "Un emplacement (src/features) ne dépend pas des routes : c'est la page de src/app qui l'importe.",
};
const DOMAIN_PURE = [
  {
    regex: "^(next|react|react-dom)(/.*)?$",
    message: "src/lib/domain reste du TypeScript pur : ni Next ni React (passe les données en paramètres).",
  },
  {
    regex: "^@/(app|components|features|hooks)(/|$)",
    message: "src/lib/domain ne dépend pas de la présentation : c'est elle qui appelle le domaine.",
  },
  {
    regex: "^@/lib/(auth|ai|email|notify)(/|$)",
    message: "src/lib/domain ne dépend pas des services (auth, IA, e-mail, notifications) : reçois leurs résultats en paramètres.",
  },
  {
    regex: "^(drizzle-orm|postgres|better-auth|@anthropic-ai/sdk|resend|@react-email/.+)(/.*)?$",
    message: "src/lib/domain n'accède ni à la base ni aux API externes : il calcule à partir des données reçues.",
  },
  {
    regex: "^@/db(/|$)",
    allowTypeImports: true,
    message: "src/lib/domain n'importe que des types du schéma (`import type { … } from \"@/db/schema\"`), jamais le client de base.",
  },
];

const architecture = [
  {
    files: ["src/lib/**/*.{ts,tsx}", "src/db/**/*.{ts,tsx}", "src/components/**/*.{ts,tsx}"],
    rules: { "no-restricted-imports": ["error", { patterns: [NO_UPWARD] }] },
  },
  {
    files: ["src/features/**/*.{ts,tsx}"],
    rules: { "no-restricted-imports": ["error", { patterns: [NO_APP] }] },
  },
  {
    files: ["src/lib/domain/**/*.{ts,tsx}"],
    rules: { "@typescript-eslint/no-restricted-imports": ["error", { patterns: DOMAIN_PURE }] },
  },
];

// ─── Clean Code ──────────────────────────────────────────────────────────────
// Une fonction fait une chose et se lit d'un coup d'œil. Avertissements sur l'application (ils guident sans
// bloquer l'équipe pendant le hackathon), erreurs sur le harness. Détails : docs/engineering/architecture.md
const cleanCodeRules = (level) => ({
  complexity: [level, 10],
  "max-depth": [level, 3],
  "max-params": [level, 4],
  "max-lines-per-function": [level, { max: 50, skipBlankLines: true, skipComments: true }],
  "max-lines": [level, { max: 300, skipBlankLines: true, skipComments: true }],
  "no-nested-ternary": level,
  eqeqeq: [level, "smart"],
});
const VENDORED = ["src/components/ui/**"];
const TESTS = ["**/*.test.{ts,tsx,mjs}", "e2e/**"];

const cleanCode = [
  { files: ["src/**/*.{ts,tsx}"], ignores: VENDORED, rules: cleanCodeRules("warn") },
  {
    // Un composant porte son balisage : plafond plus large, mais extrais les sous-composants au-delà.
    files: ["src/**/*.tsx"],
    ignores: VENDORED,
    rules: { "max-lines-per-function": ["warn", { max: 80, skipBlankLines: true, skipComments: true }] },
  },
  { files: ["scripts/harness/**/*.mjs"], rules: cleanCodeRules("error") },
  { files: ["src/**/*.{ts,tsx}", "scripts/harness/**/*.mjs"], rules: { "no-var": "error", "prefer-const": "error" } },
  {
    // Les tests décrivent des comportements : de longs blocs describe sont normaux.
    files: TESTS,
    rules: { "max-lines-per-function": "off", "max-lines": "off" },
  },
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...architecture,
  ...cleanCode,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "coverage/**",
    ".claude/worktrees/**",
  ]),
]);

export default eslintConfig;
