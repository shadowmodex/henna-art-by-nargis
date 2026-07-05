import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { GoldDivider } from "@/components/site/GoldDivider";
import { useLang } from "@/lib/i18n";
import { categoriesQuery, galleryImagesQuery, galleryImageUrl } from "@/lib/queries";

export const Route = createFileRoute("/gallery/")({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(categoriesQuery),
      context.queryClient.ensureQueryData(galleryImagesQuery),
    ]);
  },
  head: () => ({
    meta: [
      { title: "Gallery — Henna Art by Nargis" },
      { name: "description", content: "Browse the mehndi portfolio: bridal, Arabic, traditional, engagement, festival, minimal, foot, kids." },
      { property: "og:title", content: "Gallery — Henna Art by Nargis" },
      { property: "og:description", content: "A living portfolio of bespoke mehndi artistry across Delhi NCR." },
    ],
  }),
  errorComponent: ({ error }) => <div className="container-luxe py-40 text-center text-muted-foreground">{error.message}</div>,
  notFoundComponent: () => <div className="container-luxe py-40 text-center text-muted-foreground">Not found</div>,
  component: GalleryIndex,
});

function GalleryIndex() {
  const { pick } = useLang();
  const { data: categories } = useSuspenseQuery(categoriesQuery);
  const { data: images } = useSuspenseQuery(galleryImagesQuery);

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden pt-40 pb-24">
        <div className="pointer-events-none absolute inset-0 opacity-40" style={{
          background: "radial-gradient(ellipse at 50% 0%, rgba(212,175,55,0.15), transparent 60%)",
        }} />
        <div className="container-luxe text-center">
          <Reveal>
            <div className="mx-auto flex items-center justify-center gap-3">
              <span className="h-px w-10 bg-gold" />
              <p className="eyebrow">The Portfolio</p>
              <span className="h-px w-10 bg-gold" />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className="mt-8 font-display leading-[0.98] text-foreground text-balance" style={{ fontSize: "clamp(2.75rem, 7vw, 6.5rem)" }}>
              A <em className="italic text-gold shimmer-text">Living</em> Collection
            </h1>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mx-auto mt-8 max-w-xl text-base leading-[1.9] text-muted-foreground md:text-lg">
              Eight traditions of mehndi, each rendered by hand — no templates, no shortcuts. Every design tells a story.
            </p>
          </Reveal>
          <Reveal delay={0.3}><GoldDivider className="mt-12" /></Reveal>
        </div>
      </section>

      {/* Category grid — editorial cover cards */}
      <section className="pb-32 md:pb-40">
        <div className="container-luxe">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat, i) => {
              const catImages = images.filter((img) => img.category_id === cat.id);
              const cover =
                catImages.find((img) => img.is_featured) ??
                catImages[0];
              const count = catImages.length;
              return (
                <Reveal key={cat.id} delay={(i % 4) * 0.06}>
                  <Link
                    to="/gallery/$slug"
                    params={{ slug: cat.slug }}
                    className="group relative block aspect-[3/4] overflow-hidden border border-border bg-surface"
                  >
                    {cover ? (
                      <motion.img
                        src={galleryImageUrl(cover.storage_path)}
                        alt={pick(cat, "name")}
                        loading="lazy"
                        initial={{ scale: 1.1 }}
                        whileInView={{ scale: 1 }}
                        viewport={{ once: true, margin: "-60px" }}
                        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] group-hover:scale-[1.08]"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <div className="mx-auto h-12 w-12 rotate-45 border border-gold/30" />
                          <p className="mt-4 font-button text-[10px] tracking-[0.3em] text-muted-foreground">Coming soon</p>
                        </div>
                      </div>
                    )}
                    {/* Overlays */}
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/25 to-transparent" />
                    <div className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100" style={{
                      background: "linear-gradient(140deg, rgba(212,175,55,0.14), transparent 55%)",
                    }} />
                    <div className="pointer-events-none absolute inset-3 border border-gold/0 transition-colors duration-700 group-hover:border-gold/25" />

                    {/* Corner index */}
                    <div className="absolute left-5 top-5 flex items-center gap-2">
                      <span className="font-button text-[10px] tracking-[0.35em] text-gold">
                        N° {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>

                    {/* Meta */}
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6">
                      <div>
                        <p className="font-display text-2xl leading-tight text-foreground md:text-3xl">{pick(cat, "name")}</p>
                        <p className="mt-2 font-button text-[10px] tracking-[0.3em] text-gold">
                          {count} {count === 1 ? "Design" : "Designs"}
                        </p>
                      </div>
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-gold/50 text-gold transition-all duration-500 group-hover:bg-gold group-hover:text-primary-foreground">
                        <ArrowUpRight size={14} />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>

          {/* Note strip */}
          <Reveal delay={0.2}>
            <div className="mt-20 flex flex-col items-center justify-center gap-4 border-t border-border pt-10 text-center md:flex-row md:justify-between md:text-left">
              <div className="flex items-center gap-3 text-muted-foreground">
                <Sparkles size={14} className="text-gold" />
                <p className="text-sm">Every design is drawn by hand — never repeated, never rushed.</p>
              </div>
              <Link to="/booking" className="btn-ghost-luxe">Reserve your date <ArrowUpRight size={14} /></Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
