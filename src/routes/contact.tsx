import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Phone, Instagram } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { GoldDivider } from "@/components/site/GoldDivider";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Henna Art by Nargis" },
      { name: "description", content: "Reach Nargis for enquiries, bookings, and bridal consultations across Delhi NCR." },
      { property: "og:title", content: "Contact — Henna Art by Nargis" },
      { property: "og:description", content: "Reach Nargis for enquiries and bookings." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <>
      <section className="pt-40 pb-16">
        <div className="container-luxe text-center">
          <Reveal><p className="eyebrow">Get in touch</p></Reveal>
          <Reveal delay={0.1}>
            <h1 className="mt-6 font-display text-[clamp(2.5rem,6vw,5.5rem)] leading-[1.02] text-foreground">
              Let's <em className="italic text-gold">Talk</em>
            </h1>
          </Reveal>
          <Reveal delay={0.2}><GoldDivider className="mt-10" /></Reveal>
        </div>
      </section>

      <section className="pb-32">
        <div className="container-luxe grid gap-px border border-border bg-border md:grid-cols-2">
          {[
            { icon: Phone, label: "Phone", value: "+91 98765 43210", href: "tel:+919876543210" },
            { icon: MessageCircle, label: "WhatsApp", value: "Chat directly", href: "https://wa.me/919876543210" },
            { icon: Mail, label: "Email", value: "hello@hennaartbynargis.com", href: "mailto:hello@hennaartbynargis.com" },
            { icon: MapPin, label: "Atelier", value: "Faridabad, Haryana · Serving Delhi NCR" },
            { icon: Instagram, label: "Instagram", value: "@henna_art_by_nargis", href: "https://instagram.com" },
          ].map(({ icon: Icon, label, value, href }) => (
            <Reveal key={label}>
              <a href={href ?? "#"} target={href?.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="group block bg-surface p-10 transition-colors hover:bg-surface-2">
                <div className="flex items-start gap-6">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-gold/50 text-gold transition-colors group-hover:bg-gold group-hover:text-primary-foreground">
                    <Icon size={16} />
                  </div>
                  <div>
                    <p className="eyebrow">{label}</p>
                    <p className="mt-3 font-display text-2xl text-foreground">{value}</p>
                  </div>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
