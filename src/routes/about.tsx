import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Leaf, Sparkles, Heart, MapPin } from "lucide-react";
import aboutImg from "@/assets/about-artist.jpg";
import { Reveal } from "@/components/site/Reveal";
import { GoldDivider } from "@/components/site/GoldDivider";
import { SectionHeading } from "@/components/site/SectionHeading";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Nargis — Luxury Mehndi Artist | Henna Art by Nargis" },
      { name: "description", content: "Meet Nargis — the artist behind Henna Art by Nargis. Bespoke bridal, Arabic and traditional mehndi crafted in Faridabad, serving Delhi NCR." },
      { property: "og:title", content: "About Nargis — Luxury Mehndi Artist" },
      { property: "og:description", content: "Meet the artist behind Henna Art by Nargis." },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <>
      <section className="pt-40 pb-20">
        <div className="container-luxe">
          <Reveal><p className="eyebrow">The Artist</p></Reveal>
          <Reveal delay={0.1}>
            <h1 className="mt-6 max-w-4xl font-display text-[clamp(2.5rem,6vw,5.5rem)] leading-[1.02] text-foreground text-balance">
              A slow craft, a quiet devotion, a <em className="italic text-gold">signature drawn by hand.</em>
            </h1>
          </Reveal>
          <Reveal delay={0.2}><GoldDivider className="mt-10" /></Reveal>
        </div>
      </section>

      <section className="pb-32">
        <div className="container-luxe grid gap-16 md:grid-cols-12">
          <Reveal className="md:col-span-6">
            <div className="relative aspect-[4/5] overflow-hidden border border-border">
              <img src={aboutImg} alt="Nargis working" className="h-full w-full object-cover" loading="lazy" />
            </div>
          </Reveal>
          <div className="md:col-span-6 md:pt-16">
            <Reveal>
              <p className="eyebrow">Est. Faridabad</p>
              <h2 className="mt-6 font-display text-4xl text-foreground md:text-5xl">Nargis</h2>
              <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground">
                Nargis discovered mehndi as a child, tracing patterns onto her palms in the light of festival evenings.
                What began as tradition became a lifelong practice — one drawn slowly, without templates, guided by
                the wearer's story and the occasion that calls it forth.
              </p>
              <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground">
                Today, from her Faridabad atelier, she travels across Delhi NCR for brides, celebrations and quiet
                moments — bringing 100% natural henna, a steady cone, and an unhurried hand to every appointment.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-surface/30 py-32">
        <div className="container-luxe">
          <SectionHeading eyebrow="The Practice" title={<>Four <em className="italic text-gold">Principles</em></>} />
          <div className="mt-20 grid gap-px border border-border bg-border md:grid-cols-4">
            {[
              { icon: Heart, title: "Drawn by hand", body: "Every design is free-drawn — no templates, no stencils, no shortcuts." },
              { icon: Leaf, title: "Pure natural henna", body: "Only 100% natural cones, hand-mixed for rich, safe, long-lasting stain." },
              { icon: Sparkles, title: "Story-led design", body: "Every appointment begins with a conversation about the moment behind the mehndi." },
              { icon: MapPin, title: "We travel to you", body: "Home, hotel or venue — Nargis brings the atelier across Delhi NCR." },
            ].map(({ icon: Icon, title, body }) => (
              <div key={title} className="bg-surface p-10">
                <div className="flex h-11 w-11 items-center justify-center border border-gold/50 text-gold"><Icon size={16} /></div>
                <p className="mt-6 font-display text-2xl text-foreground">{title}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="container-luxe text-center">
          <Reveal>
            <Link to="/booking" className="btn-luxe">Reserve your date <ArrowRight size={14} /></Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
