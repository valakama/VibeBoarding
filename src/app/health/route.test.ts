import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/server", () => ({ connection: vi.fn(async () => undefined) }));
vi.mock("@/db", () => ({ db: { execute: vi.fn() } }));

import { connection } from "next/server";
import { db } from "@/db";
import { GET } from "./route";

const execute = vi.mocked(db.execute);

describe("GET /health", () => {
  beforeEach(() => {
    execute.mockReset();
  });

  it("répond 200 avec le statut ok quand la base répond", async () => {
    execute.mockResolvedValue([] as never);

    const response = await GET();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ status: "ok" });
    expect(execute).toHaveBeenCalledOnce();
  });

  it("répond 503 quand la base ne répond pas, pour que Docker passe l'app en unhealthy", async () => {
    execute.mockRejectedValue(new Error("connect ECONNREFUSED 127.0.0.1:5432"));

    const response = await GET();

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({ status: "db_unreachable" });
  });

  it("attend une vraie requête pour ne jamais être prérendue", async () => {
    execute.mockResolvedValue([] as never);

    await GET();

    expect(connection).toHaveBeenCalled();
  });
});
