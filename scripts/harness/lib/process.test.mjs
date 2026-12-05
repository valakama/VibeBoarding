import { describe, expect, it } from "vitest";
import { CommandError, runAttached, runCommand, runOrThrow } from "./process.mjs";

const node = process.execPath;

describe("runCommand", () => {
  it("exécute sans shell et capture les sorties", () => {
    const result = runCommand(node, ["-e", "process.stdout.write('é ok'); process.stderr.write('warn'); process.exit(3)"]);
    expect(result).toEqual({ status: 3, stdout: "é ok", stderr: "warn" });
  });

  it("transmet l'entrée standard", () => {
    expect(runCommand(node, ["-e", "process.stdin.pipe(process.stdout)"], { input: "bonjour" }).stdout).toBe("bonjour");
  });

  it("lève l'erreur système quand la commande n'existe pas", () => {
    expect(() => runCommand("commande-qui-n-existe-pas-vb", [])).toThrow(/ENOENT/);
  });
});

describe("runOrThrow", () => {
  it("renvoie la sortie standard d'une commande réussie", () => {
    expect(runOrThrow(runCommand, node, ["-e", "console.log('ok')"])).toBe("ok\n");
  });

  it("lève une CommandError avec le détail de l'échec", () => {
    const failing = () => ({ status: 2, stdout: "sortie", stderr: "" });
    expect(() => runOrThrow(failing, "gh", ["pr", "view"])).toThrow(new CommandError("gh", ["pr", "view"], { status: 2, stdout: "sortie", stderr: "" }));
    try {
      runOrThrow(() => ({ status: 1, stdout: "", stderr: "" }), "git", ["x"]);
    } catch (error) {
      expect(error).toBeInstanceOf(CommandError);
      expect(error.message).toBe("« git x » a échoué (code 1)");
      expect(error.result.status).toBe(1);
    }
  });
});

describe("runAttached", () => {
  it("renvoie le code de sortie", () => {
    expect(runAttached(node, ["-e", "process.exit(4)"])).toBe(4);
  });

  it("lève l'erreur système quand la commande n'existe pas", () => {
    expect(() => runAttached("commande-qui-n-existe-pas-vb", [])).toThrow(/ENOENT/);
  });
});
