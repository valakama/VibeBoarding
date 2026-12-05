import { describe, expect, it, vi } from "vitest";

import { createNotifier, type NotificationRow } from "./notify";

function setup({ userEmail = "michel.durand@nebula.example", personEmail = "lea@nebula.example" } = {}) {
  const notifications: NotificationRow[] = [];
  const sendEmail = vi.fn(async () => ({ id: "email-1", status: "logged" as const }));
  const notifier = createNotifier({
    store: {
      async insertNotification(row) {
        notifications.push(row);
        return { id: `notif-${notifications.length}` };
      },
      async findUserEmail(userId) {
        return userId === "user-1" ? userEmail : null;
      },
      async findPersonEmail(personId) {
        return personId === "person-1" ? personEmail : null;
      },
    },
    sendEmail,
  });
  return { notifier, notifications, sendEmail };
}

describe("notify", () => {
  it("crée la notification sans e-mail quand aucun n'est demandé", async () => {
    const { notifier, notifications, sendEmail } = setup();

    const result = await notifier.notify("user-1", {
      kind: "mission_returned",
      title: "Ta mission t'a été renvoyée",
      body: "Claire a laissé un retour.",
      href: "/onboardee/missions/42",
    });

    expect(result).toEqual({ notificationId: "notif-1", email: null });
    expect(notifications).toEqual([
      {
        userId: "user-1",
        kind: "mission_returned",
        title: "Ta mission t'a été renvoyée",
        body: "Claire a laissé un retour.",
        href: "/onboardee/missions/42",
      },
    ]);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("crée la notification et envoie l'e-mail associé à l'adresse de l'utilisateur", async () => {
    const { notifier, notifications, sendEmail } = setup();
    const react = <p>Ta mission t&apos;a été renvoyée</p>;

    const result = await notifier.notify("user-1", {
      kind: "mission_returned",
      title: "Ta mission t'a été renvoyée",
      email: { subject: "Retour sur ta mission", react },
    });

    expect(notifications).toHaveLength(1);
    expect(sendEmail).toHaveBeenCalledWith({
      to: "michel.durand@nebula.example",
      subject: "Retour sur ta mission",
      react,
      kind: "mission_returned",
    });
    expect(result).toEqual({ notificationId: "notif-1", email: { id: "email-1", status: "logged" } });
  });

  it("crée la notification sans e-mail quand l'utilisateur est introuvable", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const { notifier, notifications, sendEmail } = setup();

    const result = await notifier.notify("user-inconnu", {
      kind: "mission_returned",
      title: "Ta mission t'a été renvoyée",
      email: { subject: "Retour", react: <p>…</p> },
    });

    expect(notifications).toHaveLength(1);
    expect(sendEmail).not.toHaveBeenCalled();
    expect(result.email).toBeNull();
  });
});

describe("notifyPerson", () => {
  it("envoie seulement un e-mail à la personne de l'organigramme", async () => {
    const { notifier, notifications, sendEmail } = setup();
    const react = <p>Tu es le buddy de Camille</p>;

    const result = await notifier.notifyPerson("person-1", {
      subject: "Tu es buddy",
      react,
      kind: "buddy_assigned",
    });

    expect(notifications).toHaveLength(0);
    expect(sendEmail).toHaveBeenCalledWith({
      to: "lea@nebula.example",
      subject: "Tu es buddy",
      react,
      kind: "buddy_assigned",
    });
    expect(result).toEqual({ id: "email-1", status: "logged" });
  });

  it("ne fait rien et renvoie null quand la personne n'a pas d'adresse", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { notifier, sendEmail } = setup();

    const result = await notifier.notifyPerson("person-inconnue", {
      subject: "Tu es buddy",
      react: <p>…</p>,
      kind: "buddy_assigned",
    });

    expect(result).toBeNull();
    expect(sendEmail).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalled();
  });
});
