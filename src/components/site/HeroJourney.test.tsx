import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HeroJourney, JOURNEY_STAGE_DURATION } from "./HeroJourney";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function currentStage() {
  return screen.getByTestId("journey-stage").getAttribute("data-stage");
}

describe("Hero rental journey", () => {
  it("automatically moves through all four stages and loops", () => {
    vi.useFakeTimers();
    render(<HeroJourney />);
    expect(currentStage()).toBe("discover");

    for (const stage of ["verify", "connect", "rent", "discover"]) {
      act(() => { vi.advanceTimersByTime(JOURNEY_STAGE_DURATION); });
      expect(currentStage()).toBe(stage);
    }
  });

  it("lets a visitor select a stage and pauses automatic transitions", () => {
    vi.useFakeTimers();
    render(<HeroJourney />);
    fireEvent.click(screen.getByRole("button", { name: "Show Verify stage" }));
    expect(currentStage()).toBe("verify");
    expect(screen.getByRole("button", { name: "Show Verify stage" })).toHaveAttribute("aria-pressed", "true");

    act(() => { vi.advanceTimersByTime(JOURNEY_STAGE_DURATION * 4); });
    expect(currentStage()).toBe("verify");
  });

  it("does not autoplay when reduced motion is preferred", () => {
    vi.useFakeTimers();
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList);
    render(<HeroJourney />);

    act(() => { vi.advanceTimersByTime(JOURNEY_STAGE_DURATION * 5); });
    expect(currentStage()).toBe("discover");
    fireEvent.click(screen.getByRole("button", { name: "Show Rent stage" }));
    expect(currentStage()).toBe("rent");
  });
});
