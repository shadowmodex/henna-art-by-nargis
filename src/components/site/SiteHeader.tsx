import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useLang } from "@/lib/i18n";

const links = [
  { to: "/", key: "nav.home" as const },
  { to: "/about", key: "nav.about" as const },
  { to: "/gallery", key: "nav.gallery" as const },
  { to: "/services", key: "nav.services" as const },
  { to: "/reviews", key: "nav.reviews" as const },
  { to: "/contact", key: "nav.contact" as const },
];

export function SiteHeader() {
  const { t, lang, setLang } = useLang();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled ? "bg-background/85 backdrop-blur-xl border-b border-border" : "bg-transparent"
      }`}
    >
      <div className="container-luxe flex h-20 items-center justify-between">
        <Link to="/" className="group flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center border border-gold/60 font-display text-lg text-gold">
            H<span className="text-[10px] -mt-1">N</span>
          </div>
          <div className="leading-tight">
            <div className="font-display text-lg tracking-wide text-foreground">Henna Art</div>
            <div className="font-button text-[9px] text-gold">by Nargis</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-9 lg:flex">
          {links.map((l) => {
            const active = pathname === l.to || (l.to !== "/" && pathname.startsWith(l.to));
            return (
              <Link
                key={l.to}
                to={l.to}
                className={`font-button relative text-[11px] tracking-[0.22em] transition-colors ${
                  active ? "text-gold" : "text-foreground/80 hover:text-gold"
                }`}
              >
                {t(l.key)}
                {active ? (
                  <motion.span layoutId="nav-underline" className="absolute -bottom-2 left-0 right-0 h-px bg-gold" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <div className="flex items-center gap-1 border border-border px-2 py-1 text-[10px] font-button">
            <button
              onClick={() => setLang("en")}
              className={`px-2 py-0.5 transition-colors ${lang === "en" ? "text-primary-foreground bg-gold" : "text-muted-foreground hover:text-gold"}`}
            >EN</button>
            <button
              onClick={() => setLang("hi")}
              className={`px-2 py-0.5 transition-colors ${lang === "hi" ? "text-primary-foreground bg-gold" : "text-muted-foreground hover:text-gold"}`}
            >HI</button>
          </div>
          <Link to="/booking" className="btn-luxe">{t("nav.booking")}</Link>
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className="lg:hidden text-foreground"
          aria-label="Menu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-border bg-background/95 backdrop-blur-xl lg:hidden"
          >
            <div className="container-luxe flex flex-col gap-5 py-8">
              {links.map((l) => (
                <Link key={l.to} to={l.to} className="font-display text-2xl text-foreground">
                  {t(l.key)}
                </Link>
              ))}
              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-1 border border-border px-2 py-1 text-[10px] font-button">
                  <button onClick={() => setLang("en")} className={`px-2 py-0.5 ${lang === "en" ? "text-primary-foreground bg-gold" : "text-muted-foreground"}`}>EN</button>
                  <button onClick={() => setLang("hi")} className={`px-2 py-0.5 ${lang === "hi" ? "text-primary-foreground bg-gold" : "text-muted-foreground"}`}>HI</button>
                </div>
                <Link to="/booking" className="btn-luxe">{t("nav.booking")}</Link>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
