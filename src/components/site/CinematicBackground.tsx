import { useEffect, useRef, useState } from "react";
import exterior from "@/assets/residential-exterior.webp.asset.json";
import interior from "@/assets/skyline-interior.webp.asset.json";
import apartments from "@/assets/contemporary-apartments.webp.asset.json";
import addis from "@/assets/addis-cityscape.webp.asset.json";

export const firstArchitecturePhoto = exterior.url;
export const BACKGROUND_SCENE_DURATION = 12000;
const photographs = [exterior, interior, apartments, addis];

/** Background playback is intentionally independent of the rental journey. */
export function CinematicBackground({ paused, onReducedMotion }: { paused: boolean; onReducedMotion: (reduce: boolean) => void }) {
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState<number[]>([]);
  const [loadLater, setLoadLater] = useState(false);
  const [visible, setVisible] = useState(true);
  const layer = useRef<HTMLDivElement>(null);
  const reducedMotion = useRef(false);

  useEffect(() => {
    const first = layer.current?.querySelector<HTMLImageElement>("img");
    if (first?.complete && first.naturalWidth > 0) {
      setReady(previous => previous.includes(0) ? previous : [...previous, 0]);
      setLoadLater(true);
    }
  }, []);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { reducedMotion.current = preference.matches; onReducedMotion(preference.matches); };
    update();
    preference.addEventListener("change", update);
    const visibility = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => { preference.removeEventListener("change", update); document.removeEventListener("visibilitychange", visibility); };
  }, [onReducedMotion]);

  useEffect(() => {
    if (paused || !visible || reducedMotion.current) return;
    const timer = window.setInterval(() => {
      setActive(current => {
        for (let step = 1; step < photographs.length; step++) {
          const next = (current + step) % photographs.length;
          if (ready.includes(next)) return next;
        }
        return current;
      });
    }, BACKGROUND_SCENE_DURATION);
    return () => window.clearInterval(timer);
  }, [paused, visible, ready]);

  useEffect(() => {
    if (paused || reducedMotion.current || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const element = layer.current;
    const hero = element?.parentElement;
    if (!element || !hero) return;
    let frame = 0;
    const move = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = hero.getBoundingClientRect();
        element.style.setProperty("--camera-x", `${((event.clientX - box.left) / box.width - 0.5) * 14}px`);
        element.style.setProperty("--camera-y", `${((event.clientY - box.top) / box.height - 0.5) * 10}px`);
      });
    };
    const reset = () => { element.style.setProperty("--camera-x", "0px"); element.style.setProperty("--camera-y", "0px"); };
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", reset);
    return () => { cancelAnimationFrame(frame); hero.removeEventListener("pointermove", move); hero.removeEventListener("pointerleave", reset); reset(); };
  }, [paused]);

  return (
    <div ref={layer} className="rental-hero-environment cinematic-environment" aria-hidden="true" data-testid="cinematic-background" data-active-scene={active} data-playing={!paused && visible}>
      <div className="cinematic-camera">
        {photographs.map((photo, index) => (index === 0 || loadLater) && (
          <div key={photo.asset_id} className="cinematic-scene" data-active={active === index} data-ready={index === 0 || ready.includes(index)} data-scene={index}>
            <img
              src={photo.url} alt="" width={1920} height={1280}
              fetchPriority={index === 0 ? "high" : "low"}
              // Later images are deferred by mounting after the initial photo decodes.
              // Native lazy loading skips opacity-zero slides, so fetch them once mounted.
              loading="eager"
              className="cinematic-photograph"
              data-testid={index === 0 ? "hero-background" : `architecture-photo-${index}`}
              onLoad={event => {
                const image = event.currentTarget;
                void image.decode().catch(() => {}).then(() => {
                  setReady(previous => previous.includes(index) ? previous : [...previous, index]);
                  if (index === 0) setLoadLater(true);
                });
              }}
              onError={() => {
                setReady(previous => previous.filter(value => value !== index));
                if (index === 0) setLoadLater(true);
              }}
            />
          </div>
        ))}
      </div>
      <div className="rental-hero-shade" />
      <div className="rental-hero-aurora rental-hero-aurora-a" />
      <div className="rental-hero-light" />
      <div className="cinematic-architectural-lines" />
      <div className="rental-hero-vignette" />
    </div>
  );
}