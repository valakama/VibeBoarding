import { describe, expect, it } from "vitest";
import { splitCommandSegments } from "./shell-words.mjs";

describe("splitCommandSegments", () => {
  it("découpe une commande simple en mots", () => {
    expect(splitCommandSegments("git status --short")).toEqual([["git", "status", "--short"]]);
  });

  it("sépare les commandes enchaînées par &&, ||, ;, | et &", () => {
    expect(splitCommandSegments("a && b || c; d | e & f")).toEqual([["a"], ["b"], ["c"], ["d"], ["e"], ["f"]]);
  });

  it("sépare les commandes sur plusieurs lignes", () => {
    expect(splitCommandSegments("git add .\ngit commit -m x")).toEqual([
      ["git", "add", "."],
      ["git", "commit", "-m", "x"],
    ]);
  });

  it("garde le contenu entre guillemets dans un seul mot, opérateurs compris", () => {
    expect(splitCommandSegments(`git commit -m "feat: a && b" ; echo 'x | y'`)).toEqual([
      ["git", "commit", "-m", "feat: a && b"],
      ["echo", "x | y"],
    ]);
  });

  it("gère les échappements dans les guillemets doubles et hors guillemets", () => {
    expect(splitCommandSegments(`echo "dit \\"salut\\"" a\\ b`)).toEqual([["echo", 'dit "salut"', "a b"]]);
  });

  it("garde un message de commit en heredoc dans un seul mot", () => {
    const command = `git commit -m "$(cat <<'EOF'\nfeat: x\n\nexplique --no-verify\nEOF\n)"`;
    const segments = splitCommandSegments(command);
    expect(segments).toHaveLength(1);
    expect(segments[0].slice(0, 3)).toEqual(["git", "commit", "-m"]);
    expect(segments[0][3]).toContain("--no-verify");
  });

  it("traite la barre oblique inverse en fin de ligne comme une continuation", () => {
    expect(splitCommandSegments("git push \\\n  --force")).toEqual([["git", "push", "--force"]]);
  });

  it("accepte les mots vides entre guillemets", () => {
    expect(splitCommandSegments(`git -c core.hooksPath= commit`)).toEqual([
      ["git", "-c", "core.hooksPath=", "commit"],
    ]);
    expect(splitCommandSegments(`echo ""`)).toEqual([["echo", ""]]);
  });

  it("ignore les espaces et séparateurs superflus", () => {
    expect(splitCommandSegments("  ;;  \n ")).toEqual([]);
  });
});
