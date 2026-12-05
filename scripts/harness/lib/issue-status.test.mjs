import { describe, expect, it } from "vitest";
import { findStatusOption, statusCategory } from "./issue-status.mjs";

describe("statusCategory", () => {
  it.each([
    ["Todo", "todo"],
    ["Backlog", "todo"],
    ["📋 À faire", "todo"],
    ["In Progress", "inProgress"],
    ["In progress", "inProgress"],
    ["🏗 En cours", "inProgress"],
    ["Doing", "inProgress"],
    ["In Review", "inReview"],
    ["En relecture", "inReview"],
    ["Done", "done"],
    ["Terminé", "done"],
    ["Blocked", "unknown"],
  ])("classe « %s » en %s", (name, category) => {
    expect(statusCategory(name)).toBe(category);
  });

  it("classe une absence de statut en 'todo'", () => {
    expect(statusCategory(null)).toBe("todo");
    expect(statusCategory("")).toBe("todo");
  });
});

describe("findStatusOption", () => {
  const options = [
    { id: "a", name: "Todo" },
    { id: "b", name: "In progress" },
    { id: "c", name: "Done" },
  ];

  it("trouve l'option correspondant à une catégorie, quelle que soit sa graphie", () => {
    expect(findStatusOption(options, "inProgress")).toEqual({ id: "b", name: "In progress" });
  });

  it("renvoie undefined quand le dépôt n'a pas de statut pour cette catégorie", () => {
    expect(findStatusOption(options, "inReview")).toBeUndefined();
  });
});
