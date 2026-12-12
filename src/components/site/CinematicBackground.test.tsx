import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BACKGROUND_SCENE_DURATION, CinematicBackground } from "./CinematicBackground";

afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

async function loadPhoto(testId: string) {
  const image = screen.getByTestId(testId);
  Object.defineProperty(image, "decode", { value: () => Promise.resolve(), configurable: true });
  await act(async () => { fireEvent.load(image); });
}

describe("Independent cinematic scenery", () => {
  it("changes scenes only after the next photograph loads", async () => {
    vi.useFakeTimers();
    render(<CinematicBackground paused={false} onReducedMotion={() => {}} />);
    await loadPhoto("hero-background");
    act(() => { vi.advanceTimersByTime(BACKGROUND_SCENE_DURATION); });
    expect(screen.getByTestId("cinematic-background")).toHaveAttribute("data-active-scene", "0");
    await loadPhoto("architecture-photo-1");
    act(() => { vi.advanceTimersByTime(BACKGROUND_SCENE_DURATION); });
    expect(screen.getByTestId("cinematic-background")).toHaveAttribute("data-active-scene", "1");
  });

  it("holds the current scene when the visitor pauses the background", async () => {
    vi.useFakeTimers();
    const { rerender } = render(<CinematicBackground paused={false} onReducedMotion={() => {}} />);
    await loadPhoto("hero-background");
    await loadPhoto("architecture-photo-1");
    rerender(<CinematicBackground paused={true} onReducedMotion={() => {}} />);
    act(() => { vi.advanceTimersByTime(BACKGROUND_SCENE_DURATION * 4); });
    expect(screen.getByTestId("cinematic-background")).toHaveAttribute("data-active-scene", "0");
  });

  it("does not advance when reduced motion is requested", async () => {
    vi.useFakeTimers();
    vi.spyOn(window, "matchMedia").mockImplementation(query => ({
      matches: query === "(prefers-reduced-motion: reduce)", media: query,
      onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false,
    }));
    const preference = vi.fn();
    render(<CinematicBackground paused={false} onReducedMotion={preference} />);
    await loadPhoto("hero-background");
    await loadPhoto("architecture-photo-1");
    act(() => { vi.advanceTimersByTime(BACKGROUND_SCENE_DURATION * 3); });
    expect(preference).toHaveBeenCalledWith(true);
    expect(screen.getByTestId("cinematic-background")).toHaveAttribute("data-active-scene", "0");
  });
});