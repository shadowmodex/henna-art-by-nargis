import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { motion, useScroll, useTransform, useMotionValue, useSpring, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, MessageCircle, Sparkles, Leaf, Award, MapPin, Instagram, Calendar } from "lucide-react";

import heroImg from "@/assets/hero-mehndi.jpg";
import aboutImg from "@/assets/about-artist.jpg";
import { Reveal } from "@/components/site/Reveal";
import { GoldDivider } from "@/components/site/GoldDivider";
import { SectionHeading } from "@/components/site/SectionHeading";
import { useLang } from "@/lib/i18n";
import {
  categoriesQuery,
  featuredImagesQuery,
  galleryImageUrl,
  instagramQuery,
  reviewsQuery,
} from "@/lib/queries";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Henna Art by Nargis — Bespoke Bridal Mehndi in Delhi NCR" },
      { name: "description", content: "Handcrafted bridal, Arabic, and traditional mehndi by Nargis. Bespoke designs, premium organic henna, serving Faridabad and Delhi NCR." },
      { property: "og:title", content: "Henna Art by Nargis" },
      { property: "og:description", content: "Timeless mehndi for the moments that matter. Bespoke bridal artistry across Delhi NCR." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(categoriesQuery),
      context.queryClient.ensureQueryData(featuredImagesQuery),
      context.queryClient.ensureQueryData(reviewsQuery),
      context.queryClient.ensureQueryData(instagramQuery),
    ]);
  },
  errorComponent: ({ error }) => <div className="container-luxe py-40 text-center text-muted-foreground">{error.message}</div>,
  notFoundComponent: () => <div className="container-luxe py-40 text-center text-muted-foreground">Not found</div>,
  component: HomePage,
});

function HomePage() {
  const { t, pick } = useLang();

  const { data: categories } = useSuspenseQuery(categoriesQuery);
  const { data: featured } = useSuspenseQuery(featuredImagesQuery);
  const { data: reviews } = useSuspenseQuery(reviewsQuery);
  const { data: instagram } = useSuspenseQuery(instagramQuery);

  return (
    <>
      <CinematicHero />
      <FloatingBookCTA />
      <MarqueeStrip />
      <FeaturedCollections categories={categories} featured={featured} pick={pick} t={t} />
      <PhilosophySection t={t} />
      <WhyChooseSection t={t} />
      <ProcessTimeline />
      <TestimonialsSection reviews={reviews} pick={pick} t={t} />
      <InstagramPreview posts={instagram} />
      <FinalBookingCTA t={t} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* HERO                                                                */
/* ------------------------------------------------------------------ */

function CinematicHero() {
  const { t } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yImg = useTransform(scrollYProgress, [0, 1], [0, 220]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const opacity = useTransform(scrollYProgress, [0, 0.9], [1, 0]);

  // mouse parallax
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 20 });
  const sy = useSpring(my, { stiffness: 60, damping: 20 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      mx.set(nx * 18);
      my.set(ny * 18);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [mx, my]);

  return (
    <section ref={ref} className="relative isolate min-h-[100svh] overflow-hidden">
      {/* Background image with scroll parallax + mouse parallax */}
      <motion.div style={{ y: yImg, scale, opacity }} className="absolute inset-0">
        <motion.div style={{ x: sx, y: sy }} className="absolute -inset-8">
          <img
            src={heroImg}
            alt="Bridal mehndi artistry"
            className="h-full w-full object-cover"
          />
        </motion.div>
        {/* Elegant overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-background/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/10 to-background/60" />
        {/* Vignette */}
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.55) 100%)" }} />
        {/* Gold grain accent */}
        <div className="absolute inset-0 opacity-[0.06] mix-blend-overlay" style={{
          backgroundImage: "radial-gradient(circle at 30% 20%, #D4AF37 0%, transparent 40%), radial-gradient(circle at 80% 70%, #D4AF37 0%, transparent 45%)",
        }} />
      </motion.div>

      {/* Frame lines */}
      <div className="pointer-events-none absolute inset-6 hidden border border-gold/15 md:block" />

      {/* Corner index */}
      <div className="pointer-events-none absolute left-8 top-28 z-10 hidden lg:block">
        <div className="flex items-center gap-3">
          <span className="h-px w-10 bg-gold" />
          <span className="font-button text-[10px] tracking-[0.4em] text-gold">N° 01 — ATELIER</span>
        </div>
      </div>
      <div className="pointer-events-none absolute right-8 top-28 z-10 hidden lg:flex items-center gap-3">
        <span className="font-button text-[10px] tracking-[0.4em] text-muted-foreground">FARIDABAD · DELHI NCR</span>
        <span className="h-px w-10 bg-gold" />
      </div>

      {/* Content */}
      <div className="container-luxe relative z-10 flex min-h-[100svh] flex-col justify-center pt-40 pb-32">
        <div className="max-w-3xl">
          <motion.p
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.3 }}
            className="eyebrow"
          >
            {t("hero.eyebrow")}
          </motion.p>

          <motion.h1
            initial="hidden" animate="show"
            variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: 0.5 } } }}
            className="mt-10 font-display leading-[0.92] text-foreground text-balance"
            style={{ fontSize: "clamp(3.25rem, 8.5vw, 8rem)" }}
          >
            <motion.span
              variants={{ hidden: { opacity: 0, y: 60 }, show: { opacity: 1, y: 0, transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] } } }}
              className="block"
            >
              {t("hero.title.1")}
            </motion.span>
            <motion.span
              variants={{ hidden: { opacity: 0, y: 60 }, show: { opacity: 1, y: 0, transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] } } }}
              className="block italic shimmer-text"
            >
              {t("hero.title.2")}
            </motion.span>
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, scaleX: 0 }} animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 1, delay: 1.1 }}
            className="mt-12 h-px w-40 origin-left bg-gradient-to-r from-gold via-gold/60 to-transparent"
          />

          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 1.25 }}
            className="mt-10 max-w-xl text-base leading-[1.9] text-muted-foreground md:text-lg"
          >
            {t("hero.sub")}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 1.45 }}
            className="mt-14 flex flex-wrap items-center gap-5"
          >
            <Link to="/booking" className="btn-luxe group">
              {t("cta.book")}
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <a href="https://wa.me/919876543210" target="_blank" rel="noreferrer" className="btn-ghost-luxe">
              <MessageCircle size={14} /> {t("cta.whatsapp")}
            </a>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8, duration: 1 }}
        className="pointer-events-none absolute inset-x-0 bottom-8 z-10 flex flex-col items-center gap-3"
      >
        <span className="font-button text-[9px] tracking-[0.5em] text-gold/80">SCROLL</span>
        <motion.span
          animate={{ scaleY: [0.2, 1, 0.2], originY: 0 }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          className="block h-10 w-px bg-gold"
        />
      </motion.div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* FLOATING BOOK CTA                                                   */
/* ------------------------------------------------------------------ */

function FloatingBookCTA() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.9);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.9 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-6 right-6 z-40 hidden md:block"
        >
          <Link
            to="/booking"
            className="group relative flex items-center gap-3 bg-background/80 py-3 pl-3 pr-5 backdrop-blur-xl border border-gold/40 shadow-luxe transition-all hover:border-gold hover:pr-6"
          >
            <span className="flex h-10 w-10 items-center justify-center bg-gold text-primary-foreground transition-transform group-hover:rotate-12">
              <Calendar size={16} />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-button text-[9px] tracking-[0.3em] text-gold">RESERVE</span>
              <span className="font-display text-sm text-foreground">Book Appointment</span>
            </span>
            <ArrowUpRight size={14} className="ml-2 text-gold transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* MARQUEE                                                             */
/* ------------------------------------------------------------------ */

function MarqueeStrip() {
  const items = ["Bridal Mehndi", "Arabic", "Traditional", "Engagement", "Festival", "Foot Design", "Minimal", "Kids", "Since 2015"];
  const row = [...items, ...items];
  return (
    <section className="relative overflow-hidden border-y border-border bg-surface/40 py-8">
      <div className="flex gap-16 whitespace-nowrap animate-[marquee_50s_linear_infinite]">
        {row.map((label, i) => (
          <span key={i} className="flex items-center gap-16 font-display text-2xl italic text-muted-foreground/70 md:text-3xl">
            {label}
            <span className="text-gold">✦</span>
          </span>
        ))}
      </div>
      <style>{`@keyframes marquee { from { transform: translateX(0);} to { transform: translateX(-50%);} }`}</style>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* FEATURED COLLECTIONS — editorial cards                              */
/* ------------------------------------------------------------------ */

type CatT = { id: string; slug: string; sort_order?: number | null; name_en?: string | null; name_hi?: string | null; description_en?: string | null; description_hi?: string | null };
type ImgT = { id: string; category_id: string | null; storage_path: string };

function FeaturedCollections({ categories, featured, pick, t }: {
  categories: CatT[]; featured: ImgT[]; pick: ReturnType<typeof useLang>["pick"]; t: ReturnType<typeof useLang>["t"];
}) {
  const showcase = categories.slice(0, 4);
  return (
    <section className="relative py-32 md:py-40">
      <div className="container-luxe">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
          <SectionHeading align="left" eyebrow={t("section.collection")} title={<>The Craft in <em className="italic text-gold">Every Line</em></>}>
            Eight distinct traditions of mehndi — each carrying centuries of storytelling into the present moment.
          </SectionHeading>
          <Reveal delay={0.2}>
            <Link to="/gallery" className="btn-ghost-luxe self-start md:self-auto">
              {t("cta.viewAll")} <ArrowUpRight size={14} />
            </Link>
          </Reveal>
        </div>

        <div className="mt-20 grid gap-8 md:grid-cols-12 md:gap-6">
          {showcase.map((cat, i) => {
            const img = featured.find((f) => f.category_id === cat.id);
            const span = i === 0 ? "md:col-span-7 md:row-span-2" : i === 1 ? "md:col-span-5" : "md:col-span-6";
            const aspect = i === 0 ? "aspect-[4/5]" : "aspect-[5/4]";
            return (
              <Reveal key={cat.id} delay={i * 0.08} className={span}>
                <Link to="/gallery/$slug" params={{ slug: cat.slug }} className="group block">
                  <EditorialCard
                    src={img ? galleryImageUrl(img.storage_path) : undefined}
                    aspect={aspect}
                    index={String(i + 1).padStart(2, "0")}
                    title={pick(cat, "name")}
                    sub={pick(cat, "description") || "Explore collection"}
                  />
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function EditorialCard({ src, aspect, index, title, sub }: { src?: string; aspect: string; index: string; title: string; sub: string }) {
  return (
    <figure className={`relative overflow-hidden border border-border bg-surface ${aspect}`}>
      {src ? (
        <motion.img
          src={src}
          alt={title}
          loading="lazy"
          initial={{ scale: 1.1 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.06]"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-14 w-14 rotate-45 border border-gold/30" />
            <p className="mt-4 font-button text-[10px] tracking-[0.3em] text-muted-foreground">Coming soon</p>
          </div>
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
      <div className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100" style={{
        background: "linear-gradient(140deg, rgba(212,175,55,0.10), transparent 50%)",
      }} />

      <div className="absolute left-6 top-6 flex items-center gap-3">
        <span className="font-button text-[10px] tracking-[0.35em] text-gold">N° {index}</span>
      </div>

      <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-6 md:p-8">
        <div>
          <p className="font-display text-3xl leading-tight text-foreground md:text-4xl">{title}</p>
          <p className="mt-2 max-w-xs text-sm text-muted-foreground">{sub}</p>
        </div>
        <span className="flex h-12 w-12 shrink-0 items-center justify-center border border-gold/60 text-gold transition-all duration-500 group-hover:bg-gold group-hover:text-primary-foreground">
          <ArrowUpRight size={16} />
        </span>
      </figcaption>
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* PHILOSOPHY                                                          */
/* ------------------------------------------------------------------ */

function PhilosophySection({ t }: { t: ReturnType<typeof useLang>["t"] }) {
  return (
    <section className="border-t border-border bg-surface/30 py-32 md:py-40">
      <div className="container-luxe grid gap-16 md:grid-cols-12 md:items-center">
        <Reveal className="md:col-span-5">
          <div className="relative aspect-[4/5] overflow-hidden border border-border">
            <img src={aboutImg} alt="Nargis at work" className="h-full w-full object-cover" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-background/50 to-transparent" />
            <div className="absolute left-6 top-6 flex items-center gap-3">
              <span className="h-px w-8 bg-gold" />
              <span className="font-button text-[10px] tracking-[0.35em] text-gold">THE ARTIST</span>
            </div>
          </div>
        </Reveal>
        <div className="md:col-span-7 md:pl-8 lg:pl-16">
          <SectionHeading align="left" eyebrow={t("section.about")} title={<>Art in Every Line,<br /><em className="italic text-gold">Beauty in Every Detail</em></>} />
          <Reveal delay={0.15}>
            <p className="mt-10 max-w-xl font-display text-2xl leading-[1.5] italic text-foreground/90 md:text-3xl">
              &ldquo;Mehndi is not decoration — it is devotion. Each pattern is drawn slowly, without templates, shaped by the wearer's story.&rdquo;
            </p>
          </Reveal>
          <Reveal delay={0.3}>
            <p className="mt-8 max-w-lg text-sm leading-[1.9] text-muted-foreground">
              A signature no other hand could replicate — quiet, precise, deeply personal.
            </p>
          </Reveal>
          <Reveal delay={0.4}>
            <div className="mt-12">
              <Link to="/about" className="btn-ghost-luxe">{t("cta.discover")} <ArrowRight size={14} /></Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* WHY CHOOSE                                                          */
/* ------------------------------------------------------------------ */

function WhyChooseSection({ t }: { t: ReturnType<typeof useLang>["t"] }) {
  const items = [
    { icon: Sparkles, k: "why.custom" as const, b: "why.custom.body" as const },
    { icon: Leaf, k: "why.premium" as const, b: "why.premium.body" as const },
    { icon: Award, k: "why.pro" as const, b: "why.pro.body" as const },
    { icon: MapPin, k: "why.travel" as const, b: "why.travel.body" as const },
  ];
  return (
    <section className="py-32 md:py-40">
      <div className="container-luxe">
        <SectionHeading eyebrow="The Difference" title={<>Why <em className="italic text-gold">Henna Art</em> by Nargis</>}>
          The details that set every appointment apart, from first sketch to final line.
        </SectionHeading>

        <div className="mt-20 grid gap-px border border-border bg-border md:grid-cols-2 lg:grid-cols-4">
          {items.map(({ icon: Icon, k, b }, i) => (
            <Reveal key={k} delay={i * 0.08}>
              <div className="group relative h-full overflow-hidden bg-surface p-10 md:p-12">
                <div className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100" style={{
                  background: "radial-gradient(circle at 50% 0%, rgba(212,175,55,0.08), transparent 60%)",
                }} />
                <span className="font-button text-[10px] tracking-[0.35em] text-gold/70">0{i + 1}</span>
                <div className="mt-8 flex h-14 w-14 items-center justify-center border border-gold/50 text-gold transition-transform duration-500 group-hover:rotate-6 group-hover:border-gold">
                  <Icon size={20} />
                </div>
                <p className="mt-8 font-display text-2xl leading-tight text-foreground">{t(k)}</p>
                <p className="mt-4 text-sm leading-[1.8] text-muted-foreground">{t(b)}</p>
                <span className="absolute bottom-0 left-0 h-px w-0 bg-gold transition-all duration-700 group-hover:w-full" />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* PROCESS TIMELINE                                                    */
/* ------------------------------------------------------------------ */

function ProcessTimeline() {
  const steps = [
    { n: "01", title: "Consultation", body: "A quiet conversation to understand your story, occasion, and vision." },
    { n: "02", title: "Design Selection", body: "A bespoke motif is sketched — refined together until it feels unmistakably yours." },
    { n: "03", title: "Application", body: "Applied by hand, cone by cone, in unhurried presence — the way heritage intended." },
    { n: "04", title: "Celebration", body: "Rich color, radiant hands, and a memory that lingers long after the henna fades." },
  ];
  return (
    <section className="border-y border-border bg-surface/20 py-32 md:py-40">
      <div className="container-luxe">
        <SectionHeading eyebrow="The Ritual" title={<>A <em className="italic text-gold">Four-Movement</em> Experience</>}>
          Every appointment unfolds with the same care — never rushed, always yours.
        </SectionHeading>

        <div className="relative mt-20">
          {/* horizontal line desktop */}
          <div className="pointer-events-none absolute left-0 right-0 top-16 hidden h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent md:block" />

          <div className="grid gap-14 md:grid-cols-4 md:gap-8">
            {steps.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.12}>
                <div className="relative flex flex-col items-start md:items-center md:text-center">
                  <div className="relative flex h-12 w-12 items-center justify-center rounded-full border border-gold/60 bg-background font-button text-[11px] tracking-[0.15em] text-gold">
                    {s.n}
                    <span className="absolute inset-0 animate-ping rounded-full border border-gold/40" style={{ animationDuration: "3s" }} />
                  </div>
                  <p className="mt-8 font-display text-2xl text-foreground">{s.title}</p>
                  <p className="mt-4 max-w-xs text-sm leading-[1.8] text-muted-foreground">{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* TESTIMONIALS                                                        */
/* ------------------------------------------------------------------ */

type ReviewT = { id: string; client_name: string; rating: number; event_type?: string | null; body_en?: string | null; body_hi?: string | null };

function TestimonialsSection({ reviews, pick, t }: { reviews: ReviewT[]; pick: ReturnType<typeof useLang>["pick"]; t: ReturnType<typeof useLang>["t"] }) {
  return (
    <section className="py-32 md:py-40">
      <div className="container-luxe">
        <SectionHeading eyebrow={t("section.testimonials")} title={<>In Their <em className="italic text-gold">Words</em></>} />

        {reviews.length === 0 ? (
          <Reveal>
            <div className="mx-auto mt-20 max-w-md border border-border bg-surface p-12 text-center">
              <GoldDivider />
              <p className="mt-6 text-sm text-muted-foreground">{t("empty.reviews")}</p>
            </div>
          </Reveal>
        ) : (
          <div className="mt-20 grid gap-6 md:grid-cols-3">
            {reviews.slice(0, 3).map((r, i) => (
              <Reveal key={r.id} delay={i * 0.1}>
                <figure className="group relative flex h-full flex-col border border-border bg-surface p-10 transition-colors hover:border-gold/40">
                  <span className="absolute -top-4 left-8 bg-background px-3 font-display text-6xl leading-none text-gold/70">&ldquo;</span>
                  <div className="mt-2 flex gap-1 text-gold" aria-label={`${r.rating} out of 5`}>
                    {Array.from({ length: r.rating }).map((_, k) => <span key={k}>★</span>)}
                  </div>
                  <blockquote className="mt-8 flex-1 font-display text-xl leading-[1.6] text-foreground italic">
                    {pick(r, "body")}
                  </blockquote>
                  <figcaption className="mt-10 flex items-center justify-between border-t border-border pt-6">
                    <div>
                      <p className="font-display text-lg text-foreground">{r.client_name}</p>
                      {r.event_type ? <p className="mt-1 font-button text-[10px] tracking-[0.3em] text-gold">{r.event_type}</p> : null}
                    </div>
                    <span className="h-px w-8 bg-gold/60" />
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* INSTAGRAM PREVIEW                                                   */
/* ------------------------------------------------------------------ */

type IgT = { id: string; image_url?: string | null; caption?: string | null; permalink?: string | null };

function InstagramPreview({ posts }: { posts: IgT[] }) {
  const slots: (IgT | null)[] = Array.from({ length: 6 }, (_, i) => posts[i] ?? null);
  return (
    <section className="border-t border-border py-32 md:py-40">
      <div className="container-luxe">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading align="left" eyebrow="Follow the Atelier" title={<>Latest from <em className="italic text-gold">Instagram</em></>}>
            A closer look at hands, henna, and the quiet moments in between.
          </SectionHeading>
          <Reveal delay={0.15}>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="btn-ghost-luxe">
              <Instagram size={14} /> @hennaartbynargis
            </a>
          </Reveal>
        </div>

        <div className="mt-16 grid grid-cols-2 gap-3 md:grid-cols-6 md:gap-4">
          {slots.map((post, i) => (
            <Reveal key={i} delay={i * 0.05}>
              {post?.image_url ? (
                <a href={post.permalink ?? "#"} target="_blank" rel="noreferrer" className="group relative block aspect-square overflow-hidden border border-border">
                  <img src={post.image_url} alt={post.caption ?? "Instagram"} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-110" />
                  <div className="absolute inset-0 bg-background/0 transition-colors duration-500 group-hover:bg-background/50" />
                  <span className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                    <Instagram size={20} className="text-gold" />
                  </span>
                </a>
              ) : (
                <div className="group relative aspect-square overflow-hidden border border-border bg-surface">
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="h-10 w-10 rotate-45 border border-gold/30" />
                    <p className="mt-3 font-button text-[9px] tracking-[0.35em] text-muted-foreground">Soon</p>
                  </div>
                  <div className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100" style={{
                    background: "linear-gradient(140deg, rgba(212,175,55,0.10), transparent 60%)",
                  }} />
                </div>
              )}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* FINAL BOOKING CTA                                                   */
/* ------------------------------------------------------------------ */

function FinalBookingCTA({ t }: { t: ReturnType<typeof useLang>["t"] }) {
  return (
    <section className="relative isolate overflow-hidden border-t border-border">
      <div className="absolute inset-0">
        <img src={heroImg} alt="" aria-hidden className="h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/85 to-background" />
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.7) 100%)" }} />
      </div>

      <div className="container-luxe relative py-32 md:py-48">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal><p className="eyebrow">Reserve your date</p></Reveal>
          <Reveal delay={0.1}>
            <h2 className="mt-8 font-display leading-[0.98] text-foreground text-balance" style={{ fontSize: "clamp(2.5rem, 6vw, 5.5rem)" }}>
              Let&rsquo;s craft the mehndi that <em className="italic text-gold shimmer-text">tells your story.</em>
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <GoldDivider className="mt-10" />
          </Reveal>
          <Reveal delay={0.3}>
            <p className="mx-auto mt-8 max-w-lg text-base leading-[1.9] text-muted-foreground">
              Dates fill quickly in wedding season. Reserve early to secure a personal appointment with Nargis.
            </p>
          </Reveal>
          <Reveal delay={0.4}>
            <div className="mt-14 flex flex-wrap items-center justify-center gap-4">
              <Link to="/booking" className="btn-luxe group">
                {t("cta.book")} <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <a href="https://wa.me/919876543210" target="_blank" rel="noreferrer" className="btn-ghost-luxe">
                <MessageCircle size={14} /> {t("cta.whatsapp")}
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
