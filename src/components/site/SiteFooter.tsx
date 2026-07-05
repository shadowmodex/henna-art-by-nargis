import { Link } from "@tanstack/react-router";
import { Instagram, Mail, MapPin, Phone } from "lucide-react";
import { useLang } from "@/lib/i18n";

export function SiteFooter() {
  const { t } = useLang();
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-border bg-surface/40">
      <div className="container-luxe grid gap-12 py-20 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center border border-gold/60 font-display text-lg text-gold">H<span className="text-[10px] -mt-1">N</span></div>
            <div>
              <div className="font-display text-xl text-foreground">Henna Art</div>
              <div className="font-button text-[10px] text-gold">by Nargis</div>
            </div>
          </div>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted-foreground">{t("footer.tagline")}</p>
          <div className="mt-8 flex gap-3">
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center border border-border text-gold transition-colors hover:border-gold" aria-label="Instagram">
              <Instagram size={16} />
            </a>
          </div>
        </div>
        <div className="md:col-span-3">
          <p className="eyebrow mb-6">Explore</p>
          <ul className="space-y-3 text-sm">
            {[
              { to: "/about", label: t("nav.about") },
              { to: "/gallery", label: t("nav.gallery") },
              { to: "/services", label: t("nav.services") },
              { to: "/reviews", label: t("nav.reviews") },
              { to: "/booking", label: t("nav.booking") },
              { to: "/contact", label: t("nav.contact") },
            ].map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-muted-foreground gold-underline hover:text-foreground">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-4">
          <p className="eyebrow mb-6">{t("nav.contact")}</p>
          <ul className="space-y-4 text-sm text-muted-foreground">
            <li className="flex items-start gap-3"><MapPin size={14} className="mt-1 text-gold" /> Faridabad, Haryana · Serving Delhi NCR</li>
            <li className="flex items-start gap-3"><Phone size={14} className="mt-1 text-gold" /> <a href="tel:+919876543210" className="hover:text-foreground">+91 98765 43210</a></li>
            <li className="flex items-start gap-3"><Mail size={14} className="mt-1 text-gold" /> <a href="mailto:hello@hennaartbynargis.com" className="hover:text-foreground">hello@hennaartbynargis.com</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="container-luxe flex flex-wrap items-center justify-between gap-2 py-6 text-[11px] text-muted-foreground font-button">
          <span>© {year} Henna Art by Nargis. {t("footer.rights")}</span>
          <span>Crafted with devotion in India.</span>
        </div>
      </div>
    </footer>
  );
}
