// Essai de la génération du parcours (ticket #15).
// Lancement depuis la racine du projet : node src/features/generation/prompt-lab/essai.mjs
// Prérequis : les dépendances du ticket #6 (@anthropic-ai/sdk, zod) et un identifiant Anthropic,
// soit ANTHROPIC_API_KEY dans .env.local, soit une connexion `ant auth login`.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";

try {
  process.loadEnvFile(".env.local");
} catch {
  // Pas de .env.local : le SDK cherchera une connexion `ant auth login`.
}

const dossier = new URL(".", import.meta.url);
const lire = (nom) => readFileSync(new URL(nom, dossier), "utf8");
const system = lire("prompt-systeme.md");
const contexte = lire("contexte-michel.md");

const Mission = z.object({
  key: z.string(),
  title: z.string(),
  description: z.string(),
  why: z.string(),
  kind: z.enum(["personal", "team"]),
  objectiveRef: z.string().nullable(),
  validation: z.enum(["self", "manager"]),
  referentPersonId: z.string().nullable(),
  prerequisites: z.array(z.string()),
  sourceIds: z.array(z.string()),
  tags: z.array(z.string()),
});
const Parcours = z.object({
  managerSummary: z.string(),
  buddy: z.object({ personId: z.string(), reason: z.string() }),
  personalObjectives: z.array(z.object({ key: z.string(), title: z.string() })),
  stages: z.array(
    z.object({
      period: z.enum(["before_arrival", "week_1", "weeks_2_3", "month_2", "month_3"]),
      title: z.string(),
      objective: z.string(),
      missions: z.array(Mission),
    }),
  ),
});

const client = new Anthropic();
const debut = Date.now();
let response;
try {
  response = await client.messages.parse({
    model: process.env.ANTHROPIC_MODEL ?? "claude-opus-5-5",
    max_tokens: 16000,
    system,
    messages: [{ role: "user", content: contexte }],
    output_config: { format: zodOutputFormat(Parcours), effort: "medium" },
  });
} catch (erreur) {
  if (erreur instanceof Anthropic.AuthenticationError) {
    console.error("Aucun identifiant valide : ajoute ANTHROPIC_API_KEY dans .env.local ou lance `ant auth login`.");
  } else if (erreur instanceof Anthropic.APIError) {
    console.error(`Erreur de l'API (${erreur.status}) :`, erreur.message);
  } else {
    console.error(erreur instanceof Error ? erreur.message : erreur);
    console.error("Si c'est un problème d'identifiant : ajoute ANTHROPIC_API_KEY dans .env.local ou lance `ant auth login`.");
  }
  process.exit(1);
}

const secondes = ((Date.now() - debut) / 1000).toFixed(1);
console.log(`Réponse en ${secondes} s · ${response.usage.input_tokens} tokens en entrée, ${response.usage.output_tokens} en sortie`);
if (response.stop_reason === "refusal") {
  console.error("L'IA a refusé :", response.stop_details?.explanation);
  process.exit(1);
}
if (response.stop_reason === "max_tokens") {
  console.error("Réponse coupée : augmente max_tokens.");
  process.exit(1);
}
const p = response.parsed_output;
if (!p) {
  console.error("La réponse ne respecte pas le format attendu.");
  process.exit(1);
}

// Affichage lisible
const ids = new Set([...contexte.matchAll(/`([a-z0-9-]+)`/g)].map((m) => m[1]));
const nom = (id) => (id ? (contexte.match(new RegExp(`- ([^\`]+) \`${id}\``))?.[1] ?? id) : "aucun");
console.log(`\nPour le manager : ${p.managerSummary}`);
console.log(`Buddy : ${nom(p.buddy.personId)} (${p.buddy.reason})`);
console.log(`Objectifs personnels : ${p.personalObjectives.map((o) => `${o.key} ${o.title}`).join(" · ")}`);
for (const etape of p.stages) {
  console.log(`\n[${etape.period}] ${etape.title} : ${etape.objective}`);
  for (const m of etape.missions) {
    console.log(`  ${m.key} ${m.title}`);
    console.log(`     ${m.kind} → ${m.objectiveRef ?? "sans objectif"} · ${m.validation === "self" ? "cochée par l'onboardé" : "validée par le manager"} · référent : ${nom(m.referentPersonId)} · ${m.tags.join(", ")}`);
    console.log(`     pourquoi : ${m.why}`);
  }
}

// Contrôles automatiques
const problemes = [];
const cles = new Set();
const servis = new Set();
const objectifsPerso = new Set(p.personalObjectives.map((o) => o.key));
const tags = new Set(["Culture", "Outils", "Équipe", "Technique"]);
const periodes = p.stages.map((e) => e.period);
if (new Set(periodes).size !== periodes.length) problemes.push("deux étapes ont la même période");
if (p.stages.length < 3 || p.stages.length > 5) problemes.push(`${p.stages.length} étapes (attendu : 3 à 5)`);
if (!ids.has(p.buddy.personId)) problemes.push(`buddy inconnu : ${p.buddy.personId}`);
if (p.buddy.personId === "p-claire-petit") problemes.push("le buddy est la manager");
let total = 0;
for (const etape of p.stages) {
  if (etape.missions.length === 0) problemes.push(`étape vide : ${etape.title}`);
  for (const m of etape.missions) {
    total += 1;
    for (const pre of m.prerequisites) if (!cles.has(pre)) problemes.push(`${m.key} : prérequis ${pre} absent ou postérieur`);
    cles.add(m.key);
    if (m.referentPersonId && !ids.has(m.referentPersonId)) problemes.push(`${m.key} : référent inconnu ${m.referentPersonId}`);
    for (const s of m.sourceIds) if (!ids.has(s)) problemes.push(`${m.key} : document inconnu ${s}`);
    for (const t of m.tags) if (!tags.has(t)) problemes.push(`${m.key} : tag inconnu ${t}`);
    if (m.objectiveRef !== null) {
      servis.add(m.objectiveRef);
      const objectifOk = m.kind === "team" ? ids.has(m.objectiveRef) && m.objectiveRef.startsWith("obj-") : objectifsPerso.has(m.objectiveRef);
      if (!objectifOk) problemes.push(`${m.key} : objectif ${m.objectiveRef} incohérent avec le type ${m.kind}`);
    }
    // Le profil ne doit pas transparaître dans le « pourquoi » (le manager ne le voit pas)
    if (/agence|préfère|vise|trois (premiers )?mois|son (dernier|ancien) poste/i.test(m.why)) {
      problemes.push(`${m.key} : le « pourquoi » semble recopier le profil : « ${m.why} »`);
    }
  }
}
for (const o of p.personalObjectives) if (!servis.has(o.key)) problemes.push(`objectif personnel ${o.key} servi par aucune mission`);
if (total < 8 || total > 12) problemes.push(`${total} missions (attendu : 8 à 12)`);
console.log(problemes.length ? `\n${problemes.length} problème(s) :\n- ${problemes.join("\n- ")}` : "\nAucun problème détecté par les contrôles.");

// Sauvegarde pour comparer les essais
mkdirSync(new URL("sorties/", dossier), { recursive: true });
const fichier = new URL(`sorties/${new Date().toISOString().replace(/[:.]/g, "-")}.json`, dossier);
writeFileSync(fichier, JSON.stringify(p, null, 2));
console.log(`Réponse complète : ${fichier.pathname}`);
