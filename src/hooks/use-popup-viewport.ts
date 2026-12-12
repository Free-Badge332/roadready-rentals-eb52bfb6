import { useEffect } from "react";

/** Keep modal controls within the visible screen when a mobile keyboard opens. */
export function usePopupViewport() {
  useEffect(() => {
    const viewport = window.visualViewport;
    const root = document.documentElement;
    const update = () => {
      root.style.setProperty("--popup-height", `${viewport?.height ?? window.innerHeight}px`);
      root.style.setProperty("--popup-top", `${viewport?.offsetTop ?? 0}px`);
    };
    update();
    viewport?.addEventListener("resize", update);
    viewport?.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      viewport?.removeEventListener("resize", update);
      viewport?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      root.style.removeProperty("--popup-height");
      root.style.removeProperty("--popup-top");
    };
  }, []);
}