# Henna Art by Nargis — Luxury Portfolio & Booking Platform

A cinematic, database-driven React site. No fake data — every number, gallery image, review, and service is served from Lovable Cloud (Supabase under the hood).

## Design foundation

- **Palette (tokens in `src/styles.css`):** bg `#0B0F0D`, surface `#121815`, gold `#D4AF37`, soft-gold text, white, muted gray. All as semantic tokens — no hardcoded colors in components.
- **Type:** Cormorant Garamond (headings, tight tracking, generous size scale), Inter (body), Poppins (buttons/labels). Loaded via `<link>` in `__root.tsx` head, registered under `@theme`.
- **Motion:** Framer Motion for reveal, parallax hero, magnetic CTAs, hover lift, image zoom on gallery. Lenis for smooth scroll. Custom gold cursor on desktop only. Route transitions on the router outlet. Luxury loader on first paint. Subtle floating gold particles behind the hero — restrained, not busy.
- **Composition:** editorial, asymmetric, lots of whitespace, thin gold hairline dividers, sharp corners (radius ≤ 4px), no childish rounded cards, no gradient soup.

## Pages (each is its own route with unique head/meta)

```text
/                 Home — cinematic hero, philosophy, featured gallery, testimonials strip, CTA
/about            Nargis's story, craft, atelier
/gallery          All categories index
/gallery/$slug    Category grid (Bridal, Arabic, Traditional, Engagement, Festival, Minimal, Foot, Kids)
/services         Service tiers with real pricing
/booking          Multi-step booking form (date, service, location, notes)
/reviews          All client testimonials
/contact          Contact + WhatsApp + address
/admin            Auth-gated dashboard (Nargis manages content)
/admin/gallery    Upload/manage images per category
/admin/bookings   View/update booking requests
/admin/reviews    Approve/publish testimonials
/admin/services   Edit services & pricing
/auth             Admin login
```

Plus `sitemap.xml` and `robots.txt`.

## Data model (Lovable Cloud)

```text
profiles(id, full_name, avatar_url)
user_roles(user_id, role)          -- 'admin' | 'user', has_role() SECURITY DEFINER
categories(id, slug, name_en, name_hi, description, sort_order)
gallery_images(id, category_id, storage_path, alt, is_featured, sort_order, created_at)
services(id, name_en, name_hi, description, base_price, duration_minutes, is_active, sort_order)
bookings(id, user_id?, name, phone, email, event_date, service_id, location, notes, status, created_at)
reviews(id, client_name, avatar_url, rating, body_en, body_hi, is_published, created_at)
site_stats(key, value)             -- editable counters (happy_clients, years_experience, rating, coverage)
instagram_posts(id, image_url, permalink, sort_order)  -- manually curated, no fake feed
```

- RLS on every table. Public SELECT only on published/active rows. Writes restricted to `admin` role via `has_role(auth.uid(),'admin')`. `bookings` INSERT open to anon (form submission); SELECT/UPDATE admin-only.
- Storage bucket `gallery` (public read, admin write) for image uploads.
- All GRANTs written explicitly per public-schema rules.

## Bilingual (EN / HI)

Lightweight i18n via a `LanguageProvider` (context + `localStorage`) reading `name_en`/`name_hi`, `body_en`/`body_hi` columns. Static UI strings in `src/i18n/{en,hi}.ts`. Language toggle in nav.

## Booking flow

React Hook Form + Zod. Steps: service → date/time → contact → review. Submits to `bookings` via a server function that inserts with `status='pending'`. Optional WhatsApp handoff link built from form values. Admin sees new bookings in dashboard.

## Architecture

- TanStack Router file-based routes, TanStack Query for all reads (`ensureQueryData` in loaders + `useSuspenseQuery` in components), `errorComponent` + `notFoundComponent` on every loader route.
- `createServerFn` for mutations (bookings, admin CRUD). Public reads use the browser Supabase client with RLS.
- Reusable primitives: `SectionHeader`, `GoldDivider`, `RevealOnScroll`, `MagneticButton`, `LuxuryImage` (zoom + lazy), `Marquee`, `Stat`, `ReviewCard`, `GalleryTile`, `LanguageToggle`, `AdminTable`.
- SEO: unique title/description/OG per route, JSON-LD `LocalBusiness` + `Person` on home, semantic HTML, alt text on all images.

## Build order

1. Enable Lovable Cloud, create schema + RLS + storage bucket + seed admin role helper.
2. Design system: tokens, fonts, base primitives, cursor, smooth scroll, loader, page transitions.
3. Public shell: nav, footer, language provider, route scaffolding with head metadata.
4. Home page (hero, philosophy, featured gallery from DB, stats from `site_stats`, testimonials from DB, CTA).
5. Gallery index + category routes.
6. Services, Reviews, About, Contact.
7. Booking multi-step form + server function.
8. Auth + admin dashboard (gallery upload, bookings, reviews, services, stats).
9. Sitemap, robots, JSON-LD, meta polish.
10. Responsive pass (desktop → tablet → mobile), motion tuning, accessibility sweep.

## Notes / open items

- **Empty state:** on first launch, gallery/reviews/bookings are empty by design (no fake data). The public site renders elegant empty states ("New collection coming soon") until you upload via `/admin`. I'll seed only the 8 category rows and service placeholders you can edit.
- **Admin account:** after Cloud is enabled, sign up once at `/auth` and I'll grant admin via a migration keyed to that email.
- **Instagram:** the strip pulls from `instagram_posts` you curate in admin (real Meta API needs a business token + review; happy to wire it later if you want).
- **Cursor effects & particles** are desktop-only and respect `prefers-reduced-motion`.
