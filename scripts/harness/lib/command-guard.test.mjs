import { describe, expect, it } from "vitest";
import { evaluateCommand, MESSAGES } from "./command-guard.mjs";

const onBranch = (branch) => ({ getCurrentBranch: () => branch });
const FEATURE = onBranch("12-connexion-sso");
const MAIN = onBranch("main");

describe("evaluateCommand — commandes sans risque", () => {
  it.each([
    "git status",
    "pnpm test",
    "git log -n 5",
    "git push -u origin HEAD",
    "git push --force-with-lease",
    "git push origin 12-connexion-sso",
    'git commit -m "feat(auth): ajoute la connexion SSO"',
    'git commit -m "docs: explique pourquoi --no-verify est interdit"',
    "git switch -c 12-connexion-sso",
    "git checkout -b 7-crash-login origin/main",
    "git branch -d 3-ancien-ticket",
    "git branch --show-current",
    "git config core.hooksPath .githooks",
    "gh pr view 12",
    "gh issue develop --list 12",
    "node scripts/harness/bin/take-ticket.mjs 12",
    "gh issue develop 12 --name 12-connexion-sso --base main",
    "gh pr create --fill",
    "gh api repos/valakama/VibeBoarding/issues/12",
    "gh api -X GET repos/valakama/VibeBoarding/pulls",
  ])("autorise « %s »", (command) => {
    expect(evaluateCommand(command, FEATURE).decision).toBe("allow");
  });

  it("ne consulte pas la branche courante pour une commande sans rapport avec git", () => {
    const context = {
      getCurrentBranch: () => {
        throw new Error("ne doit pas être appelé");
      },
    };
    expect(evaluateCommand("pnpm lint && ls", context).decision).toBe("allow");
  });
});

describe("evaluateCommand — contournement des hooks", () => {
  it.each([
    'git commit --no-verify -m "feat: x"',
    'git commit -nm "feat: x"',
    "git push --no-verify",
    "git -c core.hooksPath=/dev/null commit -m x",
    "git config core.hooksPath .husky",
    "git config --unset core.hooksPath",
    "FOO=1 git commit -n -m x",
  ])("refuse « %s »", (command) => {
    const verdict = evaluateCommand(command, FEATURE);
    expect(verdict.decision).toBe("deny");
    expect(verdict.reason).toMatch(/hooks/i);
  });
});

describe("evaluateCommand — protection de main", () => {
  it.each([
    "git push origin main",
    "git push origin HEAD:main",
    "git push origin 12-connexion-sso:refs/heads/main",
    "git push --force-with-lease origin main",
    "git push --all",
    "git push --mirror origin",
    "git push origin --delete main",
    "git push origin :main",
  ])("refuse « %s » depuis une branche de travail", (command) => {
    const verdict = evaluateCommand(command, FEATURE);
    expect(verdict.decision).toBe("deny");
    expect(verdict.reason).toMatch(/main/);
  });

  it.each(["git push", "git push -u origin HEAD", "git push origin"])(
    "refuse « %s » quand la branche courante est main",
    (command) => {
      expect(evaluateCommand(command, MAIN).decision).toBe("deny");
    },
  );

  it.each(['git commit -m "feat: x"', "git cherry-pick abc123", "git revert HEAD"])(
    "refuse « %s » sur main en rappelant la prise de ticket",
    (command) => {
      const verdict = evaluateCommand(command, MAIN);
      expect(verdict.decision).toBe("deny");
      expect(verdict.reason).toMatch(/skill \/ticket/);
    },
  );

  it("tient compte d'un changement de branche plus tôt dans la même commande", () => {
    expect(evaluateCommand('git switch -c 12-sso && git commit -m "feat: x"', MAIN).decision).toBe("allow");
    expect(evaluateCommand("git checkout -b 12-sso && git push -u origin HEAD", MAIN).decision).toBe("allow");
    expect(evaluateCommand('git switch main && git commit -m "feat: x"', FEATURE).decision).toBe("deny");
  });
});

describe("evaluateCommand — push forcé", () => {
  it.each(["git push --force", "git push -f origin 12-connexion-sso", "git push -uf origin HEAD", "git push origin +12-connexion-sso"])(
    "refuse « %s » et propose --force-with-lease",
    (command) => {
      const verdict = evaluateCommand(command, FEATURE);
      expect(verdict.decision).toBe("deny");
      expect(verdict.reason).toMatch(/force-with-lease/);
    },
  );
});

describe("evaluateCommand — nommage des branches", () => {
  it.each([
    "git checkout -b ma-branche",
    "git switch -c feature/truc",
    "git switch -c feat/12-truc",
    "git switch --create=wip",
    "git worktree add -b wip ../vibe-wip",
    "git branch nouvelle-branche",
    "git branch -m nouveau-nom",
    "git checkout --orphan vide",
  ])("refuse la création « %s » et rappelle la convention", (command) => {
    const verdict = evaluateCommand(command, FEATURE);
    expect(verdict.decision).toBe("deny");
    expect(verdict.reason).toMatch(/<numéro>-<slug> \(ex\. 17-accueil-onboarde\)/);
  });
});

describe("evaluateCommand — GitHub", () => {
  it("refuse une fusion qui contourne les protections", () => {
    expect(evaluateCommand("gh pr merge 12 --admin --squash", FEATURE).decision).toBe("deny");
  });

  it("refuse la suppression du dépôt", () => {
    expect(evaluateCommand("gh repo delete valakama/VibeBoarding --yes", FEATURE).decision).toBe("deny");
  });

  it.each([
    "gh pr merge 12 --squash",
    "gh -R valakama/VibeBoarding pr merge 12",
    "gh pr review 12 --approve",
    "gh api -X DELETE repos/valakama/VibeBoarding/git/refs/heads/12-x",
    "gh api --method PUT repos/valakama/VibeBoarding/pulls/3/merge",
    "gh api --method=patch repos/valakama/VibeBoarding/issues/3",
    "gh api -XPOST repos/valakama/VibeBoarding/issues",
  ])("demande confirmation à l'humain pour « %s »", (command) => {
    expect(evaluateCommand(command, FEATURE).decision).toBe("ask");
  });
});

describe("evaluateCommand — commandes destructrices", () => {
  it.each([
    "git reset --hard origin/main",
    "git clean -fd",
    "git branch -D 3-ancien-ticket",
    "git push origin --delete 3-ancien-ticket",
    "git checkout -- .",
    "git restore .",
    "git stash drop",
    "git stash clear",
  ])("demande confirmation pour « %s »", (command) => {
    expect(evaluateCommand(command, FEATURE).decision).toBe("ask");
  });

  it("garde le refus prioritaire sur la demande de confirmation", () => {
    expect(evaluateCommand("git reset --hard && git push --force", FEATURE).decision).toBe("deny");
  });
});

describe("evaluateCommand — formes détournées (revue adversariale)", () => {
  it.each([
    "x=$(git push origin main)",
    "(git push origin main)",
    "{ git push origin main; }",
    "if true; then git push origin main; fi",
    'bash -c "git push origin main"',
    'pwsh -Command "git push origin main"',
    "$r = git push origin main",
    "timeout 60 git push origin HEAD:main",
    "git push origin HEAD:heads/main",
    "git push --mirr origin",
    "git push --al origin",
  ])("refuse le push vers main caché dans « %s »", (command) => {
    expect(evaluateCommand(command, FEATURE).decision).toBe("deny");
  });

  it.each([
    'git commit --no-verif -m "x"',
    'git push --no-ve origin 12-connexion-sso',
    'git commit -anm"feat: x"',
    "git commit --no`-verify -m x",
    "git --config-env=core.hooksPath=HOOKS commit -m x",
    "GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.hooksPath GIT_CONFIG_VALUE_0=/dev/null git commit -m x",
  ])("refuse le contournement des hooks « %s »", (command) => {
    expect(evaluateCommand(command, FEATURE)).toMatchObject({ decision: "deny", reason: MESSAGES.hooksBypass });
  });

  it.each([
    'git log -S "--no-verify"',
    "git grep -n -- --no-verify",
    'git commit -m "-n"',
    "gh pr view 3 | grep git",
  ])("ne confond pas une recherche avec un contournement « %s »", (command) => {
    expect(evaluateCommand(command, FEATURE).decision).toBe("allow");
  });

  it.each([
    "gh api repos/o/r/pulls/3/reviews -f event=APPROVE",
    "gh api repos/o/r/issues --input body.json",
    "gh api graphql -f query='mutation { mergePullRequest(input: {}) { clientMutationId } }'",
  ])("demande confirmation pour une écriture implicite via l'API « %s »", (command) => {
    expect(evaluateCommand(command, FEATURE).decision).toBe("ask");
  });

  it("laisse passer une requête GraphQL en lecture", () => {
    expect(evaluateCommand("gh api graphql -f query='query { viewer { login } }'", FEATURE).decision).toBe("allow");
  });

  it.each(["git checkout -f", "git switch --discard-changes 3-x", "git checkout main src/a.ts"])(
    "demande confirmation avant d'écraser des fichiers « %s »",
    (command) => {
      expect(evaluateCommand(command, FEATURE).decision).toBe("ask");
    },
  );

  it.each(["git checkout -bwip", "git switch -cwip", "gh issue develop 12 --name wip"])(
    "refuse une branche hors convention créée par « %s »",
    (command) => {
      expect(evaluateCommand(command, FEATURE).decision).toBe("deny");
    },
  );
});
