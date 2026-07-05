import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { useMemo, useState } from "react";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight,
  Clock, Sparkles, Tag, Share2, MessageCircle, Calendar,
} from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { GoldDivider } from "@/components/site/GoldDivider";
import { useLang } from "@/lib/i18n";
import { categoriesQuery, galleryImagesQuery, galleryImageUrl } from "@/lib/queries";

/**
 * Design detail page.
 * Route: /gallery/$slug/$imageId
 *
 * The gallery_images row currently exposes: id, storage_path, alt,
 * is_featured, sort_order, category_id. Future columns (title,
 * description, price, time_required, difficulty, occasion, extra_images)
 * are read defensively via bracket access — the UI is ready but never
 * displays hardcoded values. If a column is missing the field is
 * omitted or a subtle placeholder shown.
 */

type ImageMeta = {
  title?: string | null;
  description?: string | null;
  price?: string | number | null;
  time_required?: string | null;
  difficulty?: string | null;
  occasion?: string | null;
  extra_images?: string[] | null;
};

export const Route = createFileRoute("/gallery/$slug/$imageId")({
  loader: async ({ context, params }) => {
    const cats = await context.queryClient.ensureQueryData(categoriesQuery);
    const cat = cats.find((c) => c.slug === params.slug);
    if (!cat) throw notFound();
    const images = await context.queryClient.ensureQueryData(galleryImagesQuery);
    if (!images.find((i) => i.id === params.imageId)) throw notFound();
  },
  head: ({ params }) => ({
    meta: [
      { title: `Design — ${cap(params.slug)} Mehndi · Henna Art by Nargis` },
      { name: "description", content: `A bespoke ${params.slug} mehndi design by Nargis. Book an appointment or explore related work.` },
      { property: "og:title", content: `Design — ${cap(params.slug)} Mehndi` },
      { property: "og:description", content: `Bespoke ${params.slug} mehndi by Nargis.` },
    ],
  }),
  errorComponent: ({ error }) => <div className="container-luxe py-40 text-center text-muted-foreground">{error.message}</div>,
  notFoundComponent: () => (
    <div className="container-luxe py-40 text-center">
      <p className="eyebrow">Not found</p>
      <h1 className="mt-4 font-display text-4xl text-foreground">Design not found</h1>
      <Link to="/gallery" className="btn-ghost-luxe mt-8 inline-flex">Back to gallery</Link>
    </div>
  ),
  component: DesignDetailPage,
});

function cap(s: string) { return s.split("-").map((w) => w[0]?.toUpperCase() + w.slice(1)).join(" "); }

function DesignDetailPage() {
  const { slug, imageId } = Route.useParams();
  const { pick } = useLang();
  const { data: categories } = useSuspenseQuery(categoriesQuery);
  const { data: images } = useSuspenseQuery(galleryImagesQuery);

  const cat = categories.find((c) => c.slug === slug)!;
  const catImages = images.filter((i) => i.category_id === cat.id);
  const idx = catImages.findIndex((i) => i.id === imageId);
  const image = catImages[idx]!;
  const prev = idx > 0 ? catImages[idx - 1] : catImages[catImages.length - 1];
  const next = idx < catImages.length - 1 ? catImages[idx + 1] : catImages[0];
  const related = catImages.filter((i) => i.id !== imageId).slice(0, 4);

  const meta = image as unknown as ImageMeta;
  const title = meta.title || image.alt || `${pick(cat, "name")} Design`;
  const description = meta.description || "A one-of-a-kind design, drawn by hand — refined together with the wearer until it feels unmistakably theirs.";

  const carousel = useMemo<string[]>(() => {
    const arr: string[] = [galleryImageUrl(image.storage_path)];
    if (Array.isArray(meta.extra_images)) {
      for (const p of meta.extra_images) if (typeof p === "string" && p) arr.push(galleryImageUrl(p));
    }
    // If no extra images provided, show sibling designs as visual references.
    if (arr.length === 1) {
      for (const sib of related.slice(0, 3)) arr.push(galleryImageUrl(sib.storage_path));
    }
    return arr;
  }, [image, meta.extra_images, related]);

  const [active, setActive] = useState(0);
  const step = (d: number) => setActive((a) => (a + d + carousel.length) % carousel.length);

  const onShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const shareData = { title, text: description, url };
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share(shareData);
      } else if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(url);
      }
    } catch { /* ignore */ }
  };

  const meta_items = [
    meta.price ? { icon: Tag, label: "From", value: typeof meta.price === "number" ? `₹${meta.price.toLocaleString()}` : String(meta.price) } : null,
    meta.time_required ? { icon: Clock, label: "Duration", value: meta.time_required } : null,
    meta.difficulty ? { icon: Sparkles, label: "Craft", value: meta.difficulty } : null,
    meta.occasion ? { icon: Calendar, label: "Occasion", value: meta.occasion } : null,
  ].filter((x): x is { icon: typeof Tag; label: string; value: string } => !!x);

  return (
    <>
      <div className="pt-32">
        <div className="container-luxe">
          <Link to="/gallery/$slug" params={{ slug }} className="inline-flex items-center gap-2 font-button text-[10px] tracking-[0.3em] text-muted-foreground transition-colors hover:text-gold">
            <ArrowLeft size={12} /> Back to {pick(cat, "name")}
          </Link>
        </div>
      </div>

      {/* Hero + info split */}
      <section className="py-16 md:py-24">
        <div className="container-luxe grid gap-12 md:grid-cols-12 md:gap-16">
          {/* Carousel */}
          <div className="md:col-span-7">
            <Reveal>
              <div className="relative aspect-[4/5] overflow-hidden border border-border bg-surface">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={active}
                    src={carousel[active]}
                    alt={title}
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </AnimatePresence>
                <div className="pointer-events-none absolute inset-3 border border-gold/15" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/40 via-transparent to-transparent" />

                {carousel.length > 1 ? (
                  <>
                    <button
                      onClick={() => step(-1)}
                      aria-label="Previous image"
                      className="absolute left-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center border border-gold/50 bg-background/60 text-gold backdrop-blur-md transition-colors hover:bg-gold hover:text-primary-foreground"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      onClick={() => step(1)}
                      aria-label="Next image"
                      className="absolute right-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center border border-gold/50 bg-background/60 text-gold backdrop-blur-md transition-colors hover:bg-gold hover:text-primary-foreground"
                    >
                      <ChevronRight size={16} />
                    </button>
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 border border-gold/30 bg-background/60 px-3 py-1.5 backdrop-blur-md">
                      <span className="font-button text-[10px] tracking-[0.3em] text-gold">
                        {String(active + 1).padStart(2, "0")} / {String(carousel.length).padStart(2, "0")}
                      </span>
                    </div>
                  </>
                ) : null}
              </div>
            </Reveal>

            {carousel.length > 1 ? (
              <div className="mt-4 grid grid-cols-4 gap-3 md:mt-6 md:gap-4">
                {carousel.map((src, i) => (
                  <button
                    key={src + i}
                    onClick={() => setActive(i)}
                    aria-label={`View image ${i + 1}`}
                    className={`group relative aspect-square overflow-hidden border transition-colors ${i === active ? "border-gold" : "border-border hover:border-gold/50"}`}
                  >
                    <img src={src} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    {i !== active ? <div className="absolute inset-0 bg-background/40" /> : null}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {/* Info */}
          <div className="md:col-span-5 md:pl-4">
            <Reveal>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-gold" />
                <p className="eyebrow">{pick(cat, "name")} Collection</p>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <h1 className="mt-6 font-display leading-[1.02] text-foreground text-balance" style={{ fontSize: "clamp(2rem, 4.5vw, 3.75rem)" }}>
                {title}
              </h1>
            </Reveal>
            <Reveal delay={0.2}><GoldDivider className="mt-8 mx-0" /></Reveal>
            <Reveal delay={0.3}>
              <p className="mt-8 text-base leading-[1.9] text-muted-foreground">{description}</p>
            </Reveal>

            {meta_items.length > 0 ? (
              <Reveal delay={0.4}>
                <dl className="mt-12 grid grid-cols-2 gap-px border border-border bg-border">
                  {meta_items.map(({ icon: Icon, label, value }) => (
                    <div key={label} className="bg-surface p-5">
                      <div className="flex items-center gap-2 text-gold">
                        <Icon size={14} />
                        <dt className="font-button text-[10px] tracking-[0.3em]">{label}</dt>
                      </div>
                      <dd className="mt-3 font-display text-xl text-foreground">{value}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            ) : (
              <Reveal delay={0.4}>
                <div className="mt-12 border border-dashed border-border p-5 text-sm text-muted-foreground">
                  Design details — price, duration, occasion — will appear here once added.
                </div>
              </Reveal>
            )}

            <Reveal delay={0.5}>
              <div className="mt-12 flex flex-wrap items-center gap-4">
                <Link to="/booking" className="btn-luxe">Book this design <ArrowRight size={14} /></Link>
                <button onClick={onShare} className="btn-ghost-luxe">
                  <Share2 size={14} /> Share
                </button>
              </div>
            </Reveal>

            {/* Prev / next */}
            <Reveal delay={0.6}>
              <nav className="mt-14 grid grid-cols-2 gap-px border border-border bg-border" aria-label="Design navigation">
                {[
                  { dir: "Previous", img: prev, icon: ChevronLeft, align: "left" as const },
                  { dir: "Next", img: next, icon: ChevronRight, align: "right" as const },
                ].map(({ dir, img, icon: Icon, align }) => (
                  img ? (
                    <Link
                      key={dir}
                      to="/gallery/$slug/$imageId"
                      params={{ slug, imageId: img.id }}
                      className={`group flex items-center gap-4 bg-surface p-5 transition-colors hover:bg-surface-2 ${align === "right" ? "flex-row-reverse text-right" : ""}`}
                    >
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden border border-border">
                        <img src={galleryImageUrl(img.storage_path)} alt="" className="h-full w-full object-cover" loading="lazy" />
                      </div>
                      <div className={align === "right" ? "flex flex-col items-end" : "flex flex-col"}>
                        <span className="flex items-center gap-1 font-button text-[9px] tracking-[0.3em] text-gold">
                          {align === "left" ? <Icon size={12} /> : null}
                          {dir}
                          {align === "right" ? <Icon size={12} /> : null}
                        </span>
                        <span className="mt-1 font-display text-sm text-foreground">{img.alt ?? "Untitled design"}</span>
                      </div>
                    </Link>
                  ) : null
                ))}
              </nav>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Related designs */}
      {related.length > 0 ? (
        <section className="border-t border-border bg-surface/20 py-24 md:py-32">
          <div className="container-luxe">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <Reveal>
                <p className="eyebrow">More from this collection</p>
                <h2 className="mt-6 font-display text-4xl leading-tight text-foreground md:text-5xl">
                  Related <em className="italic text-gold">Designs</em>
                </h2>
              </Reveal>
              <Reveal delay={0.15}>
                <Link to="/gallery/$slug" params={{ slug }} className="btn-ghost-luxe">
                  All {pick(cat, "name")} <ArrowUpRight size={14} />
                </Link>
              </Reveal>
            </div>

            <div className="mt-16 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
              {related.map((img, i) => (
                <Reveal key={img.id} delay={i * 0.06}>
                  <Link to="/gallery/$slug/$imageId" params={{ slug, imageId: img.id }} className="group relative block aspect-[3/4] overflow-hidden border border-border bg-surface">
                    <img src={galleryImageUrl(img.storage_path)} alt={img.alt ?? title} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1400ms] group-hover:scale-[1.06]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent opacity-70 transition-opacity group-hover:opacity-100" />
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-4">
                      <span className="font-button text-[10px] tracking-[0.3em] text-gold">DESIGN N° {String(i + 1).padStart(2, "0")}</span>
                      <span className="flex h-9 w-9 items-center justify-center border border-gold/50 text-gold transition-all duration-500 group-hover:bg-gold group-hover:text-primary-foreground">
                        <ArrowUpRight size={12} />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Floating WhatsApp */}
      <a
        href="https://wa.me/919876543210"
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-6 left-6 z-40 flex h-14 w-14 items-center justify-center border border-gold/60 bg-background/80 text-gold shadow-luxe backdrop-blur-xl transition-all duration-300 hover:scale-105 hover:bg-gold hover:text-primary-foreground"
      >
        <MessageCircle size={20} />
        <span className="pointer-events-none absolute inset-0 animate-ping border border-gold/30" style={{ animationDuration: "3s" }} />
      </a>
    </>
  );
}
