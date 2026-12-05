import { afterEach, describe, expect, it, vi } from "vitest";

const run = vi.hoisted(() => vi.fn().mockResolvedValue({ reminders: 3, alerts: 1 }));
vi.mock("@/features/relances/store", () => ({ remindersDeps: {} }));
vi.mock("@/features/relances/relances", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/features/relances/relances")>()),
  runReminders: run,
}));

import { GET } from "./route";

function call(authorization?: string) {
  return GET(new Request("http://localhost/api/cron/reminders", { headers: authorization ? { authorization } : {} }));
}

describe("GET /api/cron/reminders", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    run.mockClear();
  });

  it("refuse un appel sans le bon secret", async () => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    expect((await call()).status).toBe(401);
    expect((await call("Bearer faux")).status).toBe(401);
    expect(run).not.toHaveBeenCalled();
  });

  it("lance les relances et renvoie le nombre d'envois", async () => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    const response = await call("Bearer s3cret");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ reminders: 3, alerts: 1 });
  });
});
