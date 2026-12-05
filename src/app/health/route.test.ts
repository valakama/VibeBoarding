import { describe, expect, it, vi } from "vitest";

vi.mock("next/server", () => ({ connection: vi.fn(async () => undefined) }));

import { connection } from "next/server";
import { GET } from "./route";

describe("GET /health", () => {
  it("répond 200 avec le statut ok", async () => {
    const response = await GET();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ status: "ok" });
  });

  it("attend une vraie requête pour ne jamais être prérendue", async () => {
    await GET();

    expect(connection).toHaveBeenCalled();
  });
});
