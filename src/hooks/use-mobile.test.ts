import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useIsMobile } from "./use-mobile";

function stubMatchMedia(initiallyMatches: boolean) {
  const listeners = new Set<() => void>();
  const query = { matches: initiallyMatches };
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      get matches() {
        return query.matches;
      },
      addEventListener: (_: string, listener: () => void) => listeners.add(listener),
      removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
    })),
  );
  return {
    resize(matches: boolean) {
      query.matches = matches;
      listeners.forEach((listener) => listener());
    },
    listenerCount: () => listeners.size,
  };
}

describe("useIsMobile", () => {
  it("indique un écran mobile sous 768 px", () => {
    stubMatchMedia(true);

    const { result } = renderHook(() => useIsMobile());

    expect(result.current).toBe(true);
    expect(window.matchMedia).toHaveBeenCalledWith("(max-width: 767px)");
  });

  it("suit les changements de taille d'écran", () => {
    const screen = stubMatchMedia(false);
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(false);

    act(() => screen.resize(true));

    expect(result.current).toBe(true);
  });

  it("cesse d'écouter l'écran une fois démonté", () => {
    const screen = stubMatchMedia(false);
    const { unmount } = renderHook(() => useIsMobile());

    unmount();

    expect(screen.listenerCount()).toBe(0);
  });
});
