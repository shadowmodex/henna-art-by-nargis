import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, MessageCircle } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { GoldDivider } from "@/components/site/GoldDivider";
import { Masonry, MasonryItem } from "@/components/site/Masonry";
import { LuxuryImage } from "@/components/site/LuxuryImage";
import { useLang } from "@/lib/i18n";
import { categoriesQuery, galleryImagesQuery, galleryImageUrl } from "@/lib/queries";

export const Route = createFileRoute("/gallery/$slug")({
  loader: async ({ context, params }) => {
    const cats = await context.queryClient.ensureQueryData(categoriesQuery);
    if (!cats.find((c) => c.slug === params.slug)) throw notFound();
    await context.queryClient.ensureQueryData(galleryImagesQuery);
  },
  head: ({ params }) => ({
    meta: [
      { title: `${cap(params.slug)} Mehndi — Henna Art by Nargis` },
      { name: "description", content: `${cap(params.slug)} mehndi designs by Nargis, serving Delhi NCR from Faridabad.` },
      { property: "og:title", content: `${cap(params.slug)} Mehndi — Henna Art by Nargis` },
      { property: "og:description", content: `${cap(params.slug)} mehndi designs by Nargis.` },
    ],
  }),
  errorComponent: ({ error }) => <div className="container-luxe py-40 text-center text-muted-foreground">{error.message}</div>,
  notFoundComponent: () => (
    <div className="container-luxe py-40 text-center">
      <p className="eyebrow">Not found</p>
      <h1 className="mt-4 font-display text-4xl text-foreground">Category not found</h1>
      <Link to="/gallery" className="btn-ghost-luxe mt-8 inline-flex">Back to gallery</Link>
    </div>
  ),
  component: CategoryPage,
});

function cap(s: string) { return s.split("-").map((w) => w[0]?.toUpperCase() + w.slice(1)).join(" "); }

function CategoryPage() {
  const { slug } = Route.useParams();
  const { pick, t } = useLang();
  const { data: categories } = useSuspenseQuery(categoriesQuery);
  const { data: images } = useSuspenseQuery(galleryImagesQuery);
  const cat = categories.find((c) => c.slug === slug)!;
  const catImages = images.filter((img) => img.category_id === cat.id);
  const cover = catImages.find((i) => i.is_featured) ?? catImages[0];
  const related = categories.filter((c) => c.slug !== slug).slice(0, 4);

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const opacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.15]);

  return (
    <>
      {/* Luxury Hero Banner */}
      <section ref={heroRef} className="relative isolate min-h-[70vh] overflow-hidden md:min-h-[85vh]">
        <motion.div style={{ y, opacity }} className="absolute inset-0">
          {cover ? (
            <img
              src={galleryImageUrl(cover.storage_path)}
              alt={pick(cat, "name")}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full bg-surface" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/40" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/70 via-transparent to-background/60" />
          <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.5) 100%)" }} />
        </motion.div>

        <div className="pointer-events-none absolute inset-6 hidden border border-gold/15 md:block" />

        <div className="container-luxe relative z-10 flex min-h-[70vh] flex-col justify-end pb-16 pt-40 md:min-h-[85vh] md:pb-24">
          <Reveal>
            <Link to="/gallery" className="inline-flex items-center gap-2 font-button text-[10px] tracking-[0.3em] text-muted-foreground transition-colors hover:text-gold">
              <ArrowLeft size={12} /> All Galleries
            </Link>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="mt-10 flex items-center gap-3">
              <span className="h-px w-10 bg-gold" />
              <p className="eyebrow">Collection</p>
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <h1 className="mt-6 font-display leading-[0.94] text-foreground text-balance" style={{ fontSize: "clamp(3rem, 8vw, 7rem)" }}>
              <em className="italic text-gold">{pick(cat, "name")}</em>
              <span className="block">Mehndi</span>
            </h1>
          </Reveal>
          <Reveal delay={0.25}>
            <div className="mt-8 flex items-center gap-6">
              <span className="font-button text-[10px] tracking-[0.35em] text-gold">
                {catImages.length} {catImages.length === 1 ? "DESIGN" : "DESIGNS"}
              </span>
              <span className="h-px w-16 bg-gold/50" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Description */}
      {cat.description_en ? (
        <section className="border-t border-border py-24 md:py-32">
          <div className="container-luxe grid gap-10 md:grid-cols-12">
            <Reveal className="md:col-span-4">
              <p className="eyebrow">On this collection</p>
            </Reveal>
            <Reveal delay={0.1} className="md:col-span-8">
              <p className="font-display text-2xl leading-[1.5] text-foreground md:text-3xl">
                {pick(cat, "description")}
              </p>
              <GoldDivider className="mt-10 mx-0" />
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* Masonry */}
      <section className="pb-32 md:pb-40">
        <div className="container-luxe">
          {catImages.length === 0 ? (
            <Reveal>
              <div className="mx-auto max-w-md border border-border bg-surface p-16 text-center">
                <div className="mx-auto h-10 w-10 rotate-45 border border-gold/40" />
                <p className="mt-8 font-display text-2xl text-foreground">New collection in the works</p>
                <p className="mt-3 text-sm text-muted-foreground">{t("empty.gallery")}</p>
                <Link to="/booking" className="btn-ghost-luxe mt-10 inline-flex">Reserve a date</Link>
              </div>
            </Reveal>
          ) : (
            <Masonry>
              {catImages.map((img, i) => (
                <MasonryItem key={img.id}>
                  <Link to="/gallery/$slug/$imageId" params={{ slug: cat.slug, imageId: img.id }} className="block">
                    <LuxuryImage
                      src={galleryImageUrl(img.storage_path)}
                      alt={img.alt ?? pick(cat, "name")}
                      index={i}
                      eager={i < 4}
                    />
                  </Link>
                </MasonryItem>
              ))}
            </Masonry>
          )}
        </div>
      </section>

      {/* Related Categories */}
      <section className="border-t border-border bg-surface/20 py-24 md:py-32">
        <div className="container-luxe">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <Reveal>
              <p className="eyebrow">Continue exploring</p>
              <h2 className="mt-6 font-display text-4xl leading-tight text-foreground md:text-5xl">
                Related <em className="italic text-gold">Collections</em>
              </h2>
            </Reveal>
            <Reveal delay={0.15}>
              <Link to="/gallery" className="btn-ghost-luxe">All Galleries <ArrowUpRight size={14} /></Link>
            </Reveal>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((rc, i) => {
              const rcImages = images.filter((img) => img.category_id === rc.id);
              const rcCover = rcImages.find((im) => im.is_featured) ?? rcImages[0];
              return (
                <Reveal key={rc.id} delay={i * 0.06}>
                  <Link to="/gallery/$slug" params={{ slug: rc.slug }} className="group relative block aspect-[3/4] overflow-hidden border border-border bg-surface">
                    {rcCover ? (
                      <img src={galleryImageUrl(rcCover.storage_path)} alt={pick(rc, "name")} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1400ms] group-hover:scale-[1.06]" />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <div className="h-10 w-10 rotate-45 border border-gold/30" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                      <div>
                        <p className="font-display text-xl text-foreground">{pick(rc, "name")}</p>
                        <p className="mt-1 font-button text-[10px] tracking-[0.3em] text-gold">{rcImages.length} {rcImages.length === 1 ? "DESIGN" : "DESIGNS"}</p>
                      </div>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-gold/50 text-gold transition-all duration-500 group-hover:bg-gold group-hover:text-primary-foreground">
                        <ArrowUpRight size={14} />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Booking CTA */}
      <section className="border-t border-border py-24 md:py-32">
        <div className="container-luxe">
          <div className="grid items-center gap-10 md:grid-cols-[1fr_auto]">
            <Reveal>
              <p className="eyebrow">Reserve your date</p>
              <h3 className="mt-4 font-display text-3xl leading-tight text-foreground md:text-5xl text-balance">
                Let&rsquo;s bring this into <em className="italic text-gold">your celebration.</em>
              </h3>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="flex flex-wrap items-center gap-4">
                <Link to="/booking" className="btn-luxe">Book an Appointment <ArrowRight size={14} /></Link>
                <a href="https://wa.me/919876543210" target="_blank" rel="noreferrer" className="btn-ghost-luxe">
                  <MessageCircle size={14} /> WhatsApp
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
