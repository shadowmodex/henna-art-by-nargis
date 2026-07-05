import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Reveal } from "@/components/site/Reveal";
import { GoldDivider } from "@/components/site/GoldDivider";
import { useLang } from "@/lib/i18n";
import { reviewsQuery } from "@/lib/queries";

export const Route = createFileRoute("/reviews")({
  loader: ({ context }) => context.queryClient.ensureQueryData(reviewsQuery),
  head: () => ({
    meta: [
      { title: "Reviews — Henna Art by Nargis" },
      { name: "description", content: "Read what brides and clients across Delhi NCR say about Henna Art by Nargis." },
      { property: "og:title", content: "Reviews — Henna Art by Nargis" },
      { property: "og:description", content: "What our clients say." },
    ],
  }),
  errorComponent: ({ error }) => <div className="container-luxe py-40 text-center text-muted-foreground">{error.message}</div>,
  notFoundComponent: () => <div className="container-luxe py-40 text-center text-muted-foreground">Not found</div>,
  component: ReviewsPage,
});

function ReviewsPage() {
  const { t, pick } = useLang();
  const { data: reviews } = useSuspenseQuery(reviewsQuery);

  return (
    <>
      <section className="pt-40 pb-16">
        <div className="container-luxe text-center">
          <Reveal><p className="eyebrow">Client Stories</p></Reveal>
          <Reveal delay={0.1}>
            <h1 className="mt-6 font-display text-[clamp(2.5rem,6vw,5.5rem)] leading-[1.02] text-foreground">
              In Their <em className="italic text-gold">Words</em>
            </h1>
          </Reveal>
          <Reveal delay={0.2}><GoldDivider className="mt-10" /></Reveal>
        </div>
      </section>

      <section className="pb-32">
        <div className="container-luxe">
          {reviews.length === 0 ? (
            <Reveal>
              <div className="mx-auto max-w-md border border-border bg-surface p-16 text-center">
                <div className="mx-auto h-10 w-10 rotate-45 border border-gold/40" />
                <p className="mt-8 font-display text-2xl text-foreground">Coming soon</p>
                <p className="mt-3 text-sm text-muted-foreground">{t("empty.reviews")}</p>
              </div>
            </Reveal>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((r, i) => (
                <Reveal key={r.id} delay={(i % 6) * 0.06}>
                  <figure className="flex h-full flex-col border border-border bg-surface p-8">
                    <div className="flex text-gold">{Array.from({ length: r.rating }).map((_, k) => <span key={k}>★</span>)}</div>
                    <blockquote className="mt-6 flex-1 font-display text-xl leading-relaxed text-foreground italic">
                      “{pick(r, "body")}”
                    </blockquote>
                    <figcaption className="mt-8 border-t border-border pt-6">
                      <p className="font-display text-lg text-foreground">{r.client_name}</p>
                      {r.event_type ? <p className="mt-1 font-button text-[10px] text-gold">{r.event_type}</p> : null}
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
