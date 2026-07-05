import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowRight } from "lucide-react";

import { Reveal } from "@/components/site/Reveal";
import { GoldDivider } from "@/components/site/GoldDivider";
import { useLang } from "@/lib/i18n";
import { servicesQuery } from "@/lib/queries";
import { supabase } from "@/integrations/supabase/client";

const schema = z.object({
  full_name: z.string().min(2, "Please share your name"),
  phone: z.string().min(7, "A valid phone helps us confirm"),
  email: z.string().email().or(z.literal("")).optional(),
  event_date: z.string().min(1, "Choose an event date"),
  event_time: z.string().optional(),
  service_id: z.string().optional(),
  location: z.string().optional(),
  notes: z.string().max(1000).optional(),
});
type FormValues = z.infer<typeof schema>;

export const Route = createFileRoute("/booking")({
  loader: ({ context }) => context.queryClient.ensureQueryData(servicesQuery),
  head: () => ({
    meta: [
      { title: "Book an Appointment — Henna Art by Nargis" },
      { name: "description", content: "Reserve your mehndi appointment with Nargis. Bridal, engagement and party bookings across Delhi NCR." },
      { property: "og:title", content: "Book an Appointment — Henna Art by Nargis" },
      { property: "og:description", content: "Reserve your mehndi appointment." },
    ],
  }),
  errorComponent: ({ error }) => <div className="container-luxe py-40 text-center text-muted-foreground">{error.message}</div>,
  notFoundComponent: () => <div className="container-luxe py-40 text-center text-muted-foreground">Not found</div>,
  component: BookingPage,
});

function BookingPage() {
  const { t, pick } = useLang();
  const { data: services } = useSuspenseQuery(servicesQuery);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const { error } = await supabase.from("bookings").insert({
        full_name: values.full_name,
        phone: values.phone,
        email: values.email || null,
        event_date: values.event_date,
        event_time: values.event_time || null,
        service_id: values.service_id || null,
        location: values.location || null,
        notes: values.notes || null,
      });
      if (error) throw error;
    },
    onSuccess: () => { toast.success(t("form.success")); reset(); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <section className="pt-40 pb-32">
      <div className="container-luxe">
        <div className="mx-auto max-w-3xl">
          <Reveal><p className="eyebrow text-center">{t("booking.title")}</p></Reveal>
          <Reveal delay={0.1}>
            <h1 className="mt-6 text-center font-display text-[clamp(2.5rem,6vw,5rem)] leading-[1.02] text-foreground">
              Reserve Your <em className="italic text-gold">Date</em>
            </h1>
          </Reveal>
          <Reveal delay={0.2}><GoldDivider className="mt-10" /></Reveal>
          <Reveal delay={0.25}>
            <p className="mx-auto mt-8 max-w-lg text-center text-muted-foreground">{t("booking.sub")}</p>
          </Reveal>

          <Reveal delay={0.3}>
            <form
              onSubmit={handleSubmit((v) => mutation.mutate(v))}
              className="mt-16 grid gap-8 border border-border bg-surface p-8 md:grid-cols-2 md:p-12"
            >
              <Field label={t("form.name")} error={errors.full_name?.message}>
                <input {...register("full_name")} className={inputCls} placeholder="Aditi Sharma" />
              </Field>
              <Field label={t("form.phone")} error={errors.phone?.message}>
                <input {...register("phone")} className={inputCls} placeholder="+91 98765 43210" />
              </Field>
              <Field label={t("form.email")} error={errors.email?.message}>
                <input {...register("email")} type="email" className={inputCls} placeholder="you@example.com" />
              </Field>
              <Field label={t("form.service")}>
                <select {...register("service_id")} className={inputCls}>
                  <option value="">— Select a service —</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>{pick(s, "name")}</option>
                  ))}
                </select>
              </Field>
              <Field label={t("form.date")} error={errors.event_date?.message}>
                <input {...register("event_date")} type="date" className={inputCls} />
              </Field>
              <Field label={t("form.time")}>
                <input {...register("event_time")} type="time" className={inputCls} />
              </Field>
              <div className="md:col-span-2">
                <Field label={t("form.location")}>
                  <input {...register("location")} className={inputCls} placeholder="Venue, area, city" />
                </Field>
              </div>
              <div className="md:col-span-2">
                <Field label={t("form.notes")}>
                  <textarea {...register("notes")} rows={4} className={inputCls} placeholder="Share your occasion, preferences, references…" />
                </Field>
              </div>
              <div className="md:col-span-2 mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8">
                <p className="text-[11px] text-muted-foreground font-button">Nargis will confirm within 24 hours.</p>
                <button type="submit" disabled={mutation.isPending} className="btn-luxe disabled:opacity-50">
                  {mutation.isPending ? "Sending…" : t("form.submit")} <ArrowRight size={14} />
                </button>
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

const inputCls = "w-full border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-gold";

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="eyebrow mb-3 block text-[10px]">{label}</span>
      {children}
      {error ? <span className="mt-2 block text-[11px] text-destructive">{error}</span> : null}
    </label>
  );
}
