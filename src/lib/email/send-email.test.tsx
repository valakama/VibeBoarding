import { describe, expect, it, vi } from "vitest";

import {
  createEmailSender,
  isReservedAddress,
  type Mailer,
  type OutboxPatch,
  type OutboxRow,
} from "./send-email";

const FROM = "Nébula <bado@nebula.arnaud-fievet.fr>";

function memoryStore() {
  const rows = new Map<string, OutboxRow & OutboxPatch>();
  let next = 0;
  return {
    rows,
    async insert(row: OutboxRow) {
      const id = `email-${++next}`;
      rows.set(id, { ...row, status: "logged" });
      return { id };
    },
    async update(id: string, patch: OutboxPatch) {
      rows.set(id, { ...rows.get(id)!, ...patch });
    },
  };
}

function fakeMailer(result: Awaited<ReturnType<Mailer["emails"]["send"]>>) {
  return { emails: { send: vi.fn(async () => result) } };
}

const email = {
  to: "camille@gmail.com",
  subject: "Bienvenue chez Nébula",
  react: <p>Bonjour Camille</p>,
  kind: "invitation",
};

describe("sendEmail", () => {
  it("enregistre l'e-mail sans l'envoyer quand il n'y a pas de clé Resend", async () => {
    const store = memoryStore();
    const sendEmail = createEmailSender({ store, getMailer: () => null, from: FROM });

    const result = await sendEmail(email);

    expect(result).toEqual({ id: "email-1", status: "logged" });
    expect(store.rows.get("email-1")).toMatchObject({
      to: "camille@gmail.com",
      subject: "Bienvenue chez Nébula",
      kind: "invitation",
      status: "logged",
    });
    expect(store.rows.get("email-1")?.html).toContain("Bonjour Camille");
  });

  it("envoie l'e-mail avec Resend et le marque envoyé", async () => {
    const store = memoryStore();
    const mailer = fakeMailer({ data: { id: "re_123" }, error: null, headers: null });
    const sendEmail = createEmailSender({ store, getMailer: () => mailer, from: FROM });

    const result = await sendEmail(email);

    expect(result).toEqual({ id: "email-1", status: "sent" });
    expect(mailer.emails.send).toHaveBeenCalledWith(
      expect.objectContaining({
        from: FROM,
        to: "camille@gmail.com",
        subject: "Bienvenue chez Nébula",
        html: expect.stringContaining("Bonjour Camille"),
      }),
    );
    expect(store.rows.get("email-1")).toMatchObject({
      status: "sent",
      providerMessageId: "re_123",
      sentAt: expect.any(Date),
    });
  });

  it("marque l'e-mail en échec sans lever d'erreur quand Resend répond une erreur", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const store = memoryStore();
    const mailer = fakeMailer({
      data: null,
      error: { message: "Domaine non vérifié", name: "validation_error", statusCode: 403 },
      headers: null,
    });
    const sendEmail = createEmailSender({ store, getMailer: () => mailer, from: FROM });

    const result = await sendEmail(email);

    expect(result).toEqual({ id: "email-1", status: "failed" });
    expect(store.rows.get("email-1")).toMatchObject({
      status: "failed",
      error: "Domaine non vérifié",
    });
  });

  it("marque l'e-mail en échec sans lever d'erreur quand le client Resend lève une exception", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const store = memoryStore();
    const mailer = {
      emails: {
        send: vi.fn(async () => {
          throw new Error("réseau coupé");
        }),
      },
    };
    const sendEmail = createEmailSender({ store, getMailer: () => mailer, from: FROM });

    const result = await sendEmail(email);

    expect(result.status).toBe("failed");
    expect(store.rows.get("email-1")?.error).toBe("réseau coupé");
  });

  it("n'envoie jamais vers un domaine réservé, même avec une clé", async () => {
    const store = memoryStore();
    const mailer = fakeMailer({ data: { id: "re_123" }, error: null, headers: null });
    const sendEmail = createEmailSender({ store, getMailer: () => mailer, from: FROM });

    const result = await sendEmail({ ...email, to: "x@nebula.example" });

    expect(mailer.emails.send).not.toHaveBeenCalled();
    expect(result).toEqual({ id: "email-1", status: "logged" });
    expect(store.rows.get("email-1")?.status).toBe("logged");
  });
});

describe("isReservedAddress", () => {
  it.each([
    "michel.durand@nebula.example",
    "a@b.test",
    "a@b.invalid",
    "a@app.localhost",
    "a@example.com",
    "a@sub.example.org",
    "A@NEBULA.EXAMPLE",
  ])("reconnaît %s comme réservée", (address) => {
    expect(isReservedAddress(address)).toBe(true);
  });

  it.each(["camille@gmail.com", "bado@nebula.arnaud-fievet.fr", "a@myexample.com", "a@test.fr"])(
    "laisse passer %s",
    (address) => {
      expect(isReservedAddress(address)).toBe(false);
    },
  );
});
