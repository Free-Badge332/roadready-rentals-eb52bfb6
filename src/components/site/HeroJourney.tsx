import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  BadgeCheck,
  CalendarCheck,
  CarFront,
  Check,
  CheckCircle2,
  FileCheck2,
  FileText,
  KeyRound,
  MapPin,
  Pause,
  Play,
  Search,
  Send,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import p1Asset from "@/assets/imported/roadready/p1.jpg.source";
import vehicleAsset from "@/assets/imported/roadready/v-suv.jpg.source";
import equipmentAsset from "@/assets/imported/roadready/e-excavator.jpg.source";

export const JOURNEY_STAGE_DURATION = 3200;

const stages = [
  { label: "Discover" },
  { label: "Verify" },
  { label: "Connect" },
  { label: "Rent" },
] as const;

function DiscoverStage() {
  const listings = [
    { image: p1Asset.url, icon: KeyRound, kind: "Apartment", title: "Modern Bole apartment", price: "ETB 45,000/mo" },
    { image: vehicleAsset.url, icon: CarFront, kind: "Vehicle", title: "Toyota Land Cruiser", price: "ETB 12,000/day" },
    { image: equipmentAsset.url, icon: Wrench, kind: "Equipment", title: "Excavator + operator", price: "ETB 18,500/day" },
  ];

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center gap-2 rounded-lg border border-border bg-card p-2 shadow-card">
        <MapPin className="ml-1 h-4 w-4 shrink-0 text-accent" />
        <span className="text-xs font-semibold">Addis Ababa</span>
        <span className="h-4 w-px bg-border" />
        <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">All rental categories</span>
        <span className="rounded-md bg-accent p-2 text-accent-foreground"><Search className="h-3.5 w-3.5" /></span>
      </div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted-foreground">Curated near you</p>
          <h3 className="mt-0.5 text-sm font-bold">Rentals in Addis Ababa</h3>
        </div>
        <span className="text-xs font-semibold text-accent">128 results</span>
      </div>
      <div className="journey-map" aria-hidden="true">
        <span className="journey-pin" style={{ left: "18%", top: "38%" }} />
        <span className="journey-pin" style={{ left: "52%", top: "62%", animationDelay: "160ms" }} />
        <span className="journey-pin" style={{ left: "78%", top: "30%", animationDelay: "320ms" }} />
      </div>
      <div className="grid flex-1 grid-cols-3 gap-2.5 sm:gap-3">
        {listings.map(({ image, icon: Icon, kind, title, price }) => (
          <article key={title} className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card shadow-card">
            <div className="relative h-24 shrink-0 overflow-hidden sm:h-28">
              <img src={image} alt="" className="h-full w-full object-cover" />
              <span className="absolute left-2 top-2 rounded-full bg-card/95 px-2 py-1 text-[9px] font-bold text-card-foreground shadow-card">{kind}</span>
            </div>
            <div className="flex min-w-0 flex-1 flex-col p-2.5">
              <Icon className="h-3.5 w-3.5 text-accent" />
              <p className="mt-1.5 line-clamp-2 text-[11px] font-bold leading-snug">{title}</p>
              <p className="mt-auto pt-2 text-[9px] font-semibold text-muted-foreground sm:text-[10px]">{price}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function VerifyStage() {
  return (
    <div className="flex h-full flex-col gap-3">
      <article className="flex items-center gap-3 rounded-lg border border-border bg-card p-3 shadow-card">
        <img src={p1Asset.url} alt="" className="h-20 w-24 shrink-0 rounded-md object-cover sm:h-24 sm:w-32" />
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-accent">Selected rental</p>
          <h3 className="mt-1 truncate text-sm font-bold">Modern Bole apartment</h3>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3" /> Bole, Addis Ababa</p>
          <p className="mt-2 text-xs font-bold">ETB 45,000 <span className="font-normal text-muted-foreground">/ month</span></p>
        </div>
      </article>
      <section className="flex-1 rounded-lg border border-border bg-card p-4 shadow-card" aria-label="Identity verification details">
        <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-accent-soft p-2 text-accent"><ShieldCheck className="h-5 w-5" /></span>
            <div><p className="text-xs font-bold">Owner verification</p><p className="text-[10px] text-muted-foreground">Fayda identity check</p></div>
          </div>
          <span className="flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-1 text-[10px] font-bold text-accent"><CheckCircle2 className="h-3 w-3" /> ID verified</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-md bg-accent-soft p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-accent"><Check className="h-3.5 w-3.5" /> Identity</p>
            <p className="mt-1 text-[10px] text-muted-foreground">Government ID confirmed</p>
          </div>
          <div className="rounded-md bg-warning-soft p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-warning"><FileText className="h-3.5 w-3.5" /> Ownership</p>
            <p className="mt-1 text-[10px] text-muted-foreground">Review documents separately</p>
          </div>
        </div>
        <p className="mt-3 border-l-2 border-warning pl-2.5 text-[10px] leading-relaxed text-muted-foreground">
          Confirms identity, not ownership. View before you pay.
        </p>
      </section>
    </div>
  );
}

function ConnectStage() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card shadow-card">
      <header className="flex shrink-0 items-center gap-3 border-b border-border p-3.5">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">S</span>
        <div className="min-w-0 flex-1"><p className="text-sm font-bold">Selam A.</p><p className="flex items-center gap-1 text-[10px] text-muted-foreground"><span className="h-1.5 w-1.5 rounded-full bg-accent" /> Owner · typically replies quickly</p></div>
        <BadgeCheck className="h-5 w-5 text-accent" />
      </header>
      <div className="flex min-h-0 flex-1 flex-col justify-center gap-2 overflow-hidden bg-secondary/45 p-3">
        <div className="max-w-[85%] self-start rounded-xl rounded-tl-sm border border-border bg-card p-2.5 text-xs leading-relaxed shadow-card">
          Hello! Is the Bole apartment still available for June?
        </div>
        <div className="max-w-[85%] self-end rounded-xl rounded-tr-sm bg-primary p-2.5 text-xs leading-relaxed text-primary-foreground shadow-card">
          Yes, it is. Would you like to schedule a viewing?
        </div>
        <div className="max-w-[88%] self-start rounded-xl rounded-tl-sm border border-border bg-card p-2.5 text-xs shadow-card">
          <p className="flex items-center gap-2 font-semibold"><CalendarCheck className="h-4 w-4 text-accent" /> Viewing proposed</p>
          <p className="mt-1 text-muted-foreground">Saturday, 2:00 PM · Bole</p>
          <span className="mt-1.5 inline-block rounded-md bg-accent-soft px-2.5 py-1 text-[10px] font-bold text-accent">Accept viewing</span>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 border-t border-border p-3">
        <span className="flex-1 rounded-full bg-secondary px-3 py-2 text-[10px] text-muted-foreground">Write a message…</span>
        <span className="rounded-full bg-accent p-2 text-accent-foreground"><Send className="h-3.5 w-3.5" /></span>
      </div>
    </div>
  );
}

function RentStage() {
  return (
    <div className="flex h-full flex-col gap-3">
      <section className="flex-1 rounded-lg border border-border bg-card p-4 shadow-card">
        <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
          <div className="flex items-center gap-2.5"><span className="rounded-lg bg-accent-soft p-2 text-accent"><FileCheck2 className="h-5 w-5" /></span><div><p className="text-xs font-bold">Rental agreement</p><p className="text-[9px] text-muted-foreground">FR-2026-0184 · Ready to sign</p></div></div>
          <span className="rounded-full bg-accent-soft px-2 py-1 text-[9px] font-bold text-accent">Terms agreed</span>
        </div>
        <dl className="mt-3 space-y-2 text-[11px]">
          <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Rental</dt><dd className="text-right font-semibold">Modern Bole apartment</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Rental period</dt><dd className="font-semibold">12 months</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Monthly rent</dt><dd className="font-semibold">ETB 45,000</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Start date</dt><dd className="font-semibold">01 July 2026</dd></div>
        </dl>
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3">
          <div><p className="text-[9px] text-muted-foreground">Renter</p><p className="mt-1 flex items-center gap-1 text-[10px] font-bold text-accent"><CheckCircle2 className="h-3.5 w-3.5" /> Signed</p></div>
          <div><p className="text-[9px] text-muted-foreground">Owner</p><p className="mt-1 flex items-center gap-1 text-[10px] font-bold text-accent"><CheckCircle2 className="h-3.5 w-3.5" /> Signed</p></div>
        </div>
      </section>
      <div className="flex items-center gap-3 rounded-lg bg-accent p-3.5 text-accent-foreground shadow-card">
        <span className="rounded-full bg-accent-foreground/15 p-2"><KeyRound className="h-5 w-5" /></span>
        <p className="text-xs font-bold">Rental journey complete</p>
        <CheckCircle2 className="ml-auto h-5 w-5 shrink-0" />
      </div>
    </div>
  );
}

const stageComponents = [DiscoverStage, VerifyStage, ConnectStage, RentStage];

export function HeroJourney({ onStageChange }: { onStageChange?: (stage: string) => void } = {}) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [motionReady, setMotionReady] = useState(false);

  useEffect(() => {
    onStageChange?.(stages[active]?.label.toLowerCase() ?? "discover");
  }, [active, onStageChange]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedMotion(media.matches);
      setMotionReady(true);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!motionReady || reducedMotion || paused) return;
    const timer = window.setTimeout(() => setActive((current) => (current + 1) % stages.length), JOURNEY_STAGE_DURATION);
    return () => window.clearTimeout(timer);
  }, [active, motionReady, paused, reducedMotion]);

  const selectStage = (index: number) => {
    setActive(index);
    setPaused(true);
  };
  const ActiveStage = stageComponents[active] ?? DiscoverStage;
  const rootRef = useRef<HTMLDivElement>(null);
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType !== "mouse" || !rootRef.current) return;
    const rect = rootRef.current.getBoundingClientRect();
    rootRef.current.style.setProperty("--tilt-x", `${((event.clientX - rect.left) / rect.width - 0.5) * 2}`);
    rootRef.current.style.setProperty("--tilt-y", `${((event.clientY - rect.top) / rect.height - 0.5) * 2}`);
  };
  const onPointerLeave = () => {
    rootRef.current?.style.setProperty("--tilt-x", "0");
    rootRef.current?.style.setProperty("--tilt-y", "0");
  };

  return (
    <div ref={rootRef} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave} className="rental-journey relative min-w-0" role="region" aria-label="How renting with FaydaRent works" data-active-stage={stages[active]?.label.toLowerCase()}>
      <p className="sr-only" aria-live="polite">Current demonstration stage: {stages[active]?.label}</p>
      <div className="rental-journey-frame overflow-hidden rounded-2xl border border-primary-foreground/15 bg-card text-card-foreground shadow-lift">
        <header className="flex items-center gap-3 border-b border-border px-4 py-3 sm:px-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"><KeyRound className="h-4 w-4" /></span>
          <p className="min-w-0 flex-1 truncate text-xs font-extrabold">Rental journey</p>
          <span className="rounded-full bg-accent-soft px-2.5 py-1 text-[10px] font-bold text-accent">{String(active + 1).padStart(2, "0")} / 04</span>
        </header>
        <div className="h-[400px] bg-background p-4 sm:h-[430px] sm:p-5">
          <div key={active} className="journey-stage h-full" data-testid="journey-stage" data-stage={stages[active]?.label.toLowerCase()}>
            <ActiveStage />
          </div>
        </div>
        <footer className="border-t border-border bg-card p-3 sm:p-4">
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2" role="group" aria-label="Rental journey stages">
            {stages.map((stage, index) => (
              <button
                key={stage.label}
                type="button"
                aria-label={`Show ${stage.label} stage`}
                aria-pressed={active === index}
                onClick={() => selectStage(index)}
                className={cn("min-w-0 rounded-md px-1.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", active === index ? "bg-accent-soft text-accent" : "text-muted-foreground hover:bg-secondary hover:text-foreground")}
              >
                <span className="block h-0.5 overflow-hidden rounded-full bg-border">
                  {active === index && <span key={`${active}-${paused}`} className={cn("block h-full origin-left bg-accent", !reducedMotion && "journey-progress")} style={{ animationDuration: `${JOURNEY_STAGE_DURATION}ms`, animationPlayState: paused ? "paused" : "running" }} />}
                </span>
                <span className="mt-2 block text-[9px] font-bold sm:text-[10px]">{String(index + 1).padStart(2, "0")}</span>
                <span className="mt-0.5 block truncate text-[10px] font-semibold sm:text-xs">{stage.label}</span>
              </button>
            ))}
          </div>
          {!reducedMotion && (
            <div className="mt-2 flex justify-end px-1">
              <Button type="button" variant="ghost" size="sm" className="h-7 w-7 shrink-0 p-0" onClick={() => setPaused((value) => !value)} aria-label={paused ? "Play rental journey" : "Pause rental journey"} aria-pressed={paused}>
                {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </Button>
            </div>
          )}
        </footer>
      </div>
    </div>
  );
}
