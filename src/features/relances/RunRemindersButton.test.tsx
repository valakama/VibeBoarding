import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

const action = vi.hoisted(() => vi.fn().mockResolvedValue({ ok: true, message: "3 relances, 1 alerte envoyées" }));
vi.mock("./actions", () => ({ runRemindersAction: action }));
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast }));

import { RunRemindersButton } from "./RunRemindersButton";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("RunRemindersButton", () => {
  it("n'apparaît qu'en mode démo", () => {
    vi.stubEnv("DEMO_MODE", "false");
    const { container } = render(<RunRemindersButton />);
    expect(container).toBeEmptyDOMElement();
  });

  it("lance les relances et affiche le résumé", async () => {
    vi.stubEnv("DEMO_MODE", "true");
    render(<RunRemindersButton />);
    await userEvent.click(screen.getByRole("button", { name: "Lancer les relances" }));
    expect(action).toHaveBeenCalled();
    expect(toast.success).toHaveBeenCalledWith("3 relances, 1 alerte envoyées");
  });
});
