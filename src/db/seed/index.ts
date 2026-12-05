// `pnpm db:seed` : remplit une base vide avec l'univers Nébula.
import { db } from "@/db";

import { NINA_CV_PATH, seed } from "./seed";

async function main() {
  const started = Date.now();
  const summary = await seed(db);
  console.log("Seed Nébula terminé :", summary);
  if (summary.cvDocuments === 0) {
    console.log(`(CV de Nina absent : ${NINA_CV_PATH} n'existe pas encore, voir #41.)`);
  }
  console.log(`Durée : ${((Date.now() - started) / 1000).toFixed(1)} s`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => db.$client.end());
