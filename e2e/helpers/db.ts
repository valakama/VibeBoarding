import { execSync } from "node:child_process";

/** Remet la base dans l'état du seed (`pnpm db:reset`). À appeler en `beforeAll`. */
export function resetDb() {
  execSync("pnpm db:reset", { stdio: "inherit" });
}
