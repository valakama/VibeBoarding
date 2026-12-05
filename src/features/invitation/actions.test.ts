// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth/session", () => ({
  requireRole: vi.fn().mockRejectedValue(new Error("NEXT_REDIRECT")),
}));
vi.mock("@/db", () => ({ db: {} }));
vi.mock("@/lib/email", () => ({ sendEmail: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { createOnboardeeFromForm } from "./actions";

describe("createOnboardeeFromForm", () => {
  it("ne lit pas le fichier quand le rôle est refusé", async () => {
    const file = new File(["%PDF-1.4"], "cv.pdf", { type: "application/pdf" });
    const read = vi.spyOn(file, "arrayBuffer");
    const formData = new FormData();
    formData.set("cv", file);

    await expect(createOnboardeeFromForm(formData)).rejects.toThrow("NEXT_REDIRECT");
    expect(read).not.toHaveBeenCalled();
  });
});
