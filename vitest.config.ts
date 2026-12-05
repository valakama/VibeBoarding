import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Proposition du harness, à fusionner dans le vitest.config.ts du ticket #6 après sa fusion.
// Couverture mesurée partout, bloquante seulement là où la logique est pure (domaine, harness) :
// voir docs/engineering/tests.md. Les seuils ne font que monter, jamais baisser pour faire passer une PR.
const PURE_LOGIC = { lines: 90, statements: 90, functions: 90, branches: 85 };

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    restoreMocks: true,
    unstubGlobals: true,
    unstubEnvs: true,
    projects: [
      {
        extends: true,
        test: {
          name: "app",
          environment: "jsdom",
          include: ["src/**/*.test.{ts,tsx}"],
          setupFiles: ["./src/test/setup.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "harness",
          environment: "node",
          include: ["scripts/**/*.test.mjs"],
        },
      },
    ],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}", "scripts/harness/**/*.mjs"],
      exclude: [
        "**/*.test.{ts,tsx,mjs}",
        "**/*.d.ts",
        "src/test/**",
        // Primitives shadcn/ui générées (code vendu, non modifié à la main).
        "src/components/ui/**",
        // Points d'entrée Next.js de pure composition : couverts par les tests e2e (Playwright).
        "src/app/**/{layout,page,loading,error,global-error,not-found,template,default}.tsx",
        // Points d'entrée du harness : simples appels aux fonctions testées.
        "scripts/harness/bin/**",
      ],
      reporter: ["text-summary", "html", "lcov", "json-summary"],
      thresholds: {
        "src/lib/domain/**": PURE_LOGIC,
        "scripts/harness/lib/**": PURE_LOGIC,
      },
    },
  },
});
