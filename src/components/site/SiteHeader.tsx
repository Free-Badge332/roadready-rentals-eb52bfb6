import { Link } from "@tanstack/react-router";
import { Bell, ChevronDown, Languages, LayoutDashboard, LogOut, Menu, ShieldCheck, X } from "lucide-react";
import logoAsset from "@/assets/imported/faydarent-logo-mark.png.source";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const NAV = [
  { to: "/", label: "nav.home" },
  { to: "/rentals", label: "nav.rentals" },
  { to: "/categories", label: "nav.categories" },
  { to: "/verify", label: "nav.verify" },
] as const;

function GuidesMenu({ onDone, mobile = false }: { onDone?: () => void; mobile?: boolean }) {
  const { t } = useI18n();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className={mobile ? "justify-start px-0 text-foreground" : "px-3 text-muted-foreground"}>
          {t("nav.guides")}<ChevronDown aria-hidden className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-44">
        <DropdownMenuItem asChild><Link to="/how-it-works" onClick={onDone}>{t("nav.how")}</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link to="/safety" onClick={onDone}>{t("nav.safety")}</Link></DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function LanguageSelect() {
  const { lang, setLang, t } = useI18n();
  return (
    <label className="flex items-center gap-1 text-sm text-muted-foreground">
      <Languages className="h-4 w-4 shrink-0" aria-hidden />
      <span className="sr-only">{t("lang.label")}</span>
      <select value={lang} onChange={(e) => setLang(e.target.value === "am" ? "am" : "en")} className="h-8 rounded-md border border-input bg-card px-1 text-sm" aria-label={t("lang.label")}>
        <option value="en">English</option>
        <option value="am">አማርኛ</option>
      </select>
    </label>
  );
}

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 shrink-0 rounded-lg transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="FaydaRent home" title="Go to homepage">
      <img src={logoAsset.url} alt="" width={36} height={36} className="h-9 w-9" />
      <span className="font-display text-lg font-bold tracking-tight text-primary">
        Fayda<span className="text-accent">Rent</span>
      </span>
    </Link>
  );
}

function AuthButtons({ onDone }: { onDone?: () => void }) {
  const { session, name, role, verified, signOut } = useAuth();
  const { t } = useI18n();
  if (session)
    return (
      <>
        <Button asChild variant="ghost" size="icon" title="Notifications"><Link to="/notifications" aria-label="Notifications"><Bell /></Link></Button>
        {!verified ? (
          <Button asChild variant="outline" size="sm" className="border-amber-500/50 bg-amber-500/10 text-amber-800 dark:text-amber-300 hover:bg-amber-500/20">
            <Link to="/verify" onClick={onDone}>
              <ShieldCheck className="mr-1 h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              {t("auth.verify")}
            </Link>
          </Button>
        ) : (
          <Button asChild variant="ghost" size="sm" className="text-emerald-600 dark:text-emerald-400">
            <Link to="/verify" onClick={onDone}>
              <ShieldCheck className="mr-1 h-3.5 w-3.5 text-emerald-500" />
              {t("auth.verified")}
            </Link>
          </Button>
        )}
        <Button asChild variant="outline" size="sm"><Link to="/dashboard" onClick={onDone}><LayoutDashboard />{name ? name.split(" ")[0] : t("nav.dashboard")}{role && <span className="ml-1 rounded bg-accent-soft px-1.5 text-[10px] font-bold uppercase text-accent">{role}</span>}</Link></Button>
        <Button variant="ghost" size="sm" onClick={() => { void signOut(); onDone?.(); }} aria-label={t("auth.signout")}><LogOut /></Button>
      </>
    );
  return (
    <>
      <Button asChild variant="ghost" size="sm"><Link to="/signin" onClick={onDone}>{t("auth.signin")}</Link></Button>
      <Button asChild variant="outline" size="sm"><Link to="/signin" search={{ mode: "signup" }} onClick={onDone}>{t("auth.signup")}</Link></Button>
    </>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { role } = useAuth();
  const { t } = useI18n();
  const canList = !role || role === "owner";
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
              activeProps={{ className: "text-foreground" }}
            >
              {t(n.label)}
            </Link>
          ))}
          <GuidesMenu />
        </nav>
        <div className="hidden lg:flex items-center gap-2">
          <LanguageSelect />
          <AuthButtons />
          {canList && (
            <Button asChild variant="accent" size="sm">
              <Link to={role === "owner" ? "/owner" : "/list-property"} search={role === "owner" ? { tab: "new" } : {}}>
                {t("nav.list")}
              </Link>
            </Button>
          )}
        </div>
        <button className="lg:hidden p-2" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-border bg-card lg:hidden">
          <nav className="container-page flex flex-col py-3" aria-label="Mobile">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="py-2.5 text-sm font-medium">
                {t(n.label)}
              </Link>
            ))}
            <GuidesMenu mobile onDone={() => setOpen(false)} />
            <div className="mt-2"><LanguageSelect /></div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <AuthButtons onDone={() => setOpen(false)} />
              {canList && (
                <Button asChild variant="accent" className="col-span-2">
                  <Link to={role === "owner" ? "/owner" : "/list-property"} search={role === "owner" ? { tab: "new" } : {}} onClick={() => setOpen(false)}>
                    {t("nav.list")}
                  </Link>
                </Button>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
