import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Clock } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { GoldDivider } from "@/components/site/GoldDivider";
import { SectionHeading } from "@/components/site/SectionHeading";
import { useLang } from "@/lib/i18n";
import { servicesQuery } from "@/lib/queries";

export const Route = createFileRoute("/services")({
  loader: ({ context }) => context.queryClient.ensureQueryData(servicesQuery),
  head: () => ({
    meta: [
      { title: "Services — Henna Art by Nargis" },
      { name: "description", content: "Bridal, engagement, party and travel mehndi services by Nargis in Delhi NCR." },
      { property: "og:title", content: "Services — Henna Art by Nargis" },
      { property: "og:description", content: "Bridal, engagement, party and travel mehndi services." },
    ],
  }),
  errorComponent: ({ error }) => <div className="container-luxe py-40 text-center text-muted-foreground">{error.message}</div>,
  notFoundComponent: () => <div className="container-luxe py-40 text-center text-muted-foreground">Not found</div>,
  component: ServicesPage,
});

function ServicesPage() {
  const { t, pick } = useLang();
  const { data: services } = useSuspenseQuery(servicesQuery);

  return (
    <>
      <section className="pt-40 pb-16">
        <div className="container-luxe text-center">
          <Reveal><p className="eyebrow">The Offerings</p></Reveal>
          <Reveal delay={0.1}>
            <h1 className="mt-6 font-display text-[clamp(2.5rem,6vw,5.5rem)] leading-[1.02] text-foreground">
              Curated <em className="italic text-gold">Services</em>
            </h1>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mx-auto mt-6 max-w-xl text-muted-foreground">
              Every service begins with a conversation and ends with mehndi drawn slowly by hand.
            </p>
          </Reveal>
          <Reveal delay={0.25}><GoldDivider className="mt-10" /></Reveal>
        </div>
      </section>

      <section className="pb-32">
        <div className="container-luxe">
          {services.length === 0 ? (
            <Reveal>
              <div className="mx-auto max-w-md border border-border bg-surface p-16 text-center">
                <div className="mx-auto h-10 w-10 rotate-45 border border-gold/40" />
                <p className="mt-8 font-display text-2xl text-foreground">Curating the menu</p>
                <p className="mt-3 text-sm text-muted-foreground">{t("empty.services")}</p>
                <Link to="/contact" className="btn-ghost-luxe mt-10 inline-flex">Enquire directly</Link>
              </div>
            </Reveal>
          ) : (
            <div className="grid gap-px border border-border bg-border md:grid-cols-2">
              {services.map((s, i) => (
                <Reveal key={s.id} delay={i * 0.05}>
                  <article className="flex h-full flex-col bg-surface p-10 md:p-14">
                    <div className="flex items-start justify-between gap-6">
                      <div>
                        <h2 className="font-display text-3xl text-foreground md:text-4xl">{pick(s, "name")}</h2>
                        {s.duration_minutes ? (
                          <p className="mt-3 inline-flex items-center gap-2 font-button text-[10px] text-muted-foreground">
                            <Clock size={12} className="text-gold" /> {s.duration_minutes} min approx.
                          </p>
                        ) : null}
                      </div>
                      {s.base_price ? (
                        <p className="font-display text-3xl text-gold">₹{s.base_price.toLocaleString("en-IN")}<span className="ml-1 font-button text-[10px] text-muted-foreground">from</span></p>
                      ) : null}
                    </div>
                    {s.description_en ? (
                      <p className="mt-8 flex-1 text-base leading-relaxed text-muted-foreground">{pick(s, "description")}</p>
                    ) : null}
                    <div className="mt-10 flex flex-wrap gap-3">
                      <Link to="/booking" className="btn-luxe">{t("cta.book")} <ArrowRight size={14} /></Link>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
