import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { NotificationItem } from "./notifications";
import { NotificationPanel } from "./NotificationPanel";

const actions = vi.hoisted(() => ({
  markNotificationReadAction: vi.fn().mockResolvedValue({ ok: true }),
  markAllNotificationsReadAction: vi.fn().mockResolvedValue({ ok: true }),
}));
vi.mock("./actions", () => actions);

const router = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

afterEach(cleanup);

const NOW = "2026-12-05T14:00:00.000Z";

const LATE: NotificationItem = {
  id: "n-late",
  title: "Mission en retard",
  body: "« Compléter ton dossier RH » était prévue hier.",
  href: "/missions/m-rh",
  createdAt: "2026-12-05T11:00:00.000Z",
  read: false,
};

const WELCOME: NotificationItem = {
  id: "n-welcome",
  title: "Bienvenue chez Nébula !",
  body: null,
  href: null,
  createdAt: "2026-11-20T09:00:00.000Z",
  read: true,
};

async function open(unread = 1, items = [LATE, WELCOME]) {
  render(<NotificationPanel items={items} unread={unread} now={NOW} />);
  await userEvent.click(screen.getByRole("button", { name: /^Notifications/ }));
  return screen.getByRole("dialog");
}

describe("NotificationPanel", () => {
  it("affiche le nombre de non lues sur la cloche", () => {
    render(<NotificationPanel items={[LATE]} unread={3} now={NOW} />);
    const bell = screen.getByRole("button", { name: "Notifications, 3 non lues" });
    expect(within(bell).getByText("3")).toBeInTheDocument();
  });

  it("n'affiche pas de pastille sans notification non lue", () => {
    render(<NotificationPanel items={[WELCOME]} unread={0} now={NOW} />);
    const bell = screen.getByRole("button", { name: "Notifications" });
    expect(bell.textContent).toBe("");
  });

  it("liste les notifications avec titre, texte et ancienneté", async () => {
    const panel = await open();
    const [late, welcome] = within(panel).getAllByRole("listitem");
    expect(late).toHaveTextContent("Mission en retard");
    expect(late).toHaveTextContent("« Compléter ton dossier RH » était prévue hier.");
    expect(late).toHaveTextContent("il y a 3 h");
    expect(late).toHaveAttribute("data-read", "false");
    expect(welcome).toHaveAttribute("data-read", "true");
  });

  it("marque une notification comme lue et ouvre son lien", async () => {
    const panel = await open();

    await userEvent.click(within(panel).getByRole("button", { name: /Mission en retard/ }));

    expect(actions.markNotificationReadAction).toHaveBeenCalledWith("n-late");
    expect(router.push).toHaveBeenCalledWith("/missions/m-rh");
  });

  it("marque une notification sans lien comme lue sans changer de page", async () => {
    router.push.mockClear();
    const panel = await open(1, [{ ...WELCOME, read: false }]);

    await userEvent.click(within(panel).getByRole("button", { name: /Bienvenue/ }));

    expect(actions.markNotificationReadAction).toHaveBeenCalledWith("n-welcome");
    expect(router.push).not.toHaveBeenCalled();
    expect(router.refresh).toHaveBeenCalled();
  });

  it("marque tout comme lu", async () => {
    const panel = await open();

    await userEvent.click(within(panel).getByRole("button", { name: "Tout marquer comme lu" }));

    expect(actions.markAllNotificationsReadAction).toHaveBeenCalled();
    expect(router.refresh).toHaveBeenCalled();
  });

  it("ne propose pas « Tout marquer comme lu » quand tout est lu", async () => {
    const panel = await open(0, [WELCOME]);
    expect(within(panel).queryByRole("button", { name: "Tout marquer comme lu" })).not.toBeInTheDocument();
  });

  it("montre Bado au repos quand il n'y a aucune notification", async () => {
    const panel = await open(0, []);
    expect(within(panel).getByText("Rien de neuf pour l'instant")).toBeInTheDocument();
    expect(panel.querySelector('[data-state="repos"]')).not.toBeNull();
  });
});
