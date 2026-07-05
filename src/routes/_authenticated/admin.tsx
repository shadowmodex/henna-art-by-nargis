import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Trash2, Upload, LogOut, Plus, Star, ExternalLink, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { categoriesQuery, galleryImagesQuery, servicesQuery, reviewsQuery, statsQuery, galleryImageUrl } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Atelier — Henna Art by Nargis" }, { name: "robots", content: "noindex" }] }),
  component: AdminPage,
});

type Tab = "gallery" | "bookings" | "reviews" | "services" | "stats";

function AdminPage() {
  const [tab, setTab] = useState<Tab>("gallery");
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) { navigate({ to: "/auth" }); return; }
      // Try claim in case first user hasn't claimed yet
      await supabase.rpc("claim_admin_if_first");
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", userData.user.id).eq("role", "admin").maybeSingle();
      setIsAdmin(!!data);
    })();
  }, [navigate]);

  const signOut = async () => { await supabase.auth.signOut(); navigate({ to: "/auth" }); };

  if (isAdmin === null) return <div className="container-luxe py-40 text-center text-muted-foreground">Loading…</div>;
  if (!isAdmin) return (
    <div className="container-luxe py-40 text-center">
      <h1 className="font-display text-3xl text-foreground">Not authorized</h1>
      <p className="mt-4 text-muted-foreground">This account is signed in but is not an admin.</p>
      <button onClick={signOut} className="btn-ghost-luxe mt-8">Sign out</button>
    </div>
  );

  return (
    <section className="pt-32 pb-24">
      <div className="container-luxe">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-border pb-8">
          <div>
            <p className="eyebrow">Atelier Dashboard</p>
            <h1 className="mt-3 font-display text-4xl text-foreground">Manage your studio</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/" className="btn-ghost-luxe">View site</Link>
            <button onClick={signOut} className="btn-ghost-luxe"><LogOut size={12} /> Sign out</button>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap gap-1 border border-border">
          {(["gallery","bookings","reviews","services","stats"] as Tab[]).map((k) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`font-button flex-1 px-6 py-3 text-[10px] tracking-[0.2em] transition-colors ${tab === k ? "bg-gold text-primary-foreground" : "text-muted-foreground hover:text-gold"}`}
            >{k}</button>
          ))}
        </div>
        <div className="mt-10">
          {tab === "gallery" && <GalleryAdmin />}
          {tab === "bookings" && <BookingsAdmin />}
          {tab === "reviews" && <ReviewsAdmin />}
          {tab === "services" && <ServicesAdmin />}
          {tab === "stats" && <StatsAdmin />}
        </div>
      </div>
    </section>
  );
}

/* -------- Gallery -------- */
function GalleryAdmin() {
  const qc = useQueryClient();
  const { data: cats = [] } = useQuery(categoriesQuery);
  const { data: images = [] } = useQuery(galleryImagesQuery);
  const fileRef = useRef<HTMLInputElement>(null);
  const [categoryId, setCategoryId] = useState<string>("");
  const [featured, setFeatured] = useState(false);
  const [uploading, setUploading] = useState(false);

  const onUpload = async (files: FileList | null) => {
    if (!files || !categoryId) { toast.error("Choose a category first"); return; }
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const path = `${categoryId}/${Date.now()}-${file.name.replace(/[^a-z0-9.-]/gi, "_")}`;
        const { error: upErr } = await supabase.storage.from("gallery").upload(path, file, { upsert: false });
        if (upErr) throw upErr;
        const { error: insErr } = await supabase.from("gallery_images").insert({
          category_id: categoryId, storage_path: path, alt: file.name, is_featured: featured,
        });
        if (insErr) throw insErr;
      }
      toast.success("Uploaded");
      qc.invalidateQueries({ queryKey: ["gallery_images"] });
      if (fileRef.current) fileRef.current.value = "";
    } catch (e) { toast.error((e as Error).message); }
    finally { setUploading(false); }
  };

  const delImg = async (id: string, path: string) => {
    if (!confirm("Delete this image?")) return;
    await supabase.storage.from("gallery").remove([path]);
    await supabase.from("gallery_images").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["gallery_images"] });
  };

  const toggleFeatured = async (id: string, cur: boolean) => {
    await supabase.from("gallery_images").update({ is_featured: !cur }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["gallery_images"] });
  };

  return (
    <div>
      <div className="border border-border bg-surface p-6">
        <p className="eyebrow">Upload new images</p>
        <div className="mt-4 grid gap-4 md:grid-cols-[1fr_auto_auto_auto]">
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputCls}>
            <option value="">— Category —</option>
            {cats.map((c) => <option key={c.id} value={c.id}>{c.name_en}</option>)}
          </select>
          <label className="flex items-center gap-2 border border-border px-4 text-sm text-muted-foreground">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} /> Featured
          </label>
          <input ref={fileRef} type="file" accept="image/*" multiple onChange={(e) => onUpload(e.target.files)} className="hidden" id="file-in" />
          <label htmlFor="file-in" className="btn-luxe cursor-pointer">{uploading ? "Uploading…" : <><Upload size={12} /> Choose files</>}</label>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
        {images.map((img) => (
          <div key={img.id} className="group relative aspect-square overflow-hidden border border-border bg-surface">
            <img src={galleryImageUrl(img.storage_path)} alt={img.alt ?? ""} className="h-full w-full object-cover" />
            <div className="absolute inset-0 flex flex-col justify-between bg-background/70 p-3 opacity-0 transition-opacity group-hover:opacity-100">
              <button onClick={() => toggleFeatured(img.id, img.is_featured)} className={`self-end border p-1 ${img.is_featured ? "border-gold text-gold" : "border-border text-muted-foreground"}`}>
                <Star size={12} />
              </button>
              <button onClick={() => delImg(img.id, img.storage_path)} className="self-start border border-destructive p-1 text-destructive">
                <Trash2 size={12} />
              </button>
            </div>
          </div>
        ))}
        {images.length === 0 && <p className="col-span-full py-16 text-center text-sm text-muted-foreground">No images yet.</p>}
      </div>
    </div>
  );
}

/* -------- Bookings -------- */
function BookingsAdmin() {
  const qc = useQueryClient();
  const { data: bookings = [] } = useQuery({
    queryKey: ["bookings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("bookings").select("*, services(name_en)").order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const setStatus = async (id: string, status: string) => {
    await supabase.from("bookings").update({ status }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["bookings"] });
  };
  const del = async (id: string) => {
    if (!confirm("Delete this booking?")) return;
    await supabase.from("bookings").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["bookings"] });
  };

  return (
    <div className="border border-border bg-surface">
      {bookings.length === 0 ? (
        <p className="py-20 text-center text-sm text-muted-foreground">No booking requests yet.</p>
      ) : (
        <div className="divide-y divide-border">
          {bookings.map((b: any) => (
            <div key={b.id} className="grid gap-4 p-6 md:grid-cols-[1fr_auto]">
              <div>
                <div className="flex items-center gap-3">
                  <p className="font-display text-xl text-foreground">{b.full_name}</p>
                  <span className={`font-button px-2 py-0.5 text-[9px] ${b.status === "confirmed" ? "border border-gold text-gold" : b.status === "cancelled" ? "border border-destructive text-destructive" : "border border-border text-muted-foreground"}`}>{b.status}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
                  <span>{b.event_date} {b.event_time ?? ""}</span>
                  <a href={`tel:${b.phone}`} className="hover:text-gold">{b.phone}</a>
                  {b.email && <a href={`mailto:${b.email}`} className="hover:text-gold">{b.email}</a>}
                  {b.location && <span>· {b.location}</span>}
                  {b.services?.name_en && <span>· {b.services.name_en}</span>}
                </div>
                {b.notes && <p className="mt-3 text-sm italic text-muted-foreground">"{b.notes}"</p>}
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => setStatus(b.id, "confirmed")} className="btn-ghost-luxe !px-3 !py-2 text-[9px]"><Check size={10} /> Confirm</button>
                <button onClick={() => setStatus(b.id, "cancelled")} className="btn-ghost-luxe !px-3 !py-2 text-[9px]">Cancel</button>
                <button onClick={() => del(b.id)} className="border border-destructive px-3 py-2 text-destructive"><Trash2 size={12} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* -------- Reviews -------- */
function ReviewsAdmin() {
  const qc = useQueryClient();
  const { data: reviews = [] } = useQuery({
    queryKey: ["reviews_all"],
    queryFn: async () => {
      const { data, error } = await supabase.from("reviews").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const [form, setForm] = useState({ client_name: "", body_en: "", body_hi: "", rating: 5, event_type: "" });
  const add = async () => {
    if (!form.client_name || !form.body_en) return toast.error("Name and review required");
    const { error } = await supabase.from("reviews").insert({ ...form, is_published: true });
    if (error) return toast.error(error.message);
    setForm({ client_name: "", body_en: "", body_hi: "", rating: 5, event_type: "" });
    qc.invalidateQueries({ queryKey: ["reviews_all"] });
    qc.invalidateQueries({ queryKey: ["reviews"] });
  };
  const togglePub = async (id: string, cur: boolean) => {
    await supabase.from("reviews").update({ is_published: !cur }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["reviews_all"] });
    qc.invalidateQueries({ queryKey: ["reviews"] });
  };
  const del = async (id: string) => {
    if (!confirm("Delete review?")) return;
    await supabase.from("reviews").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["reviews_all"] });
    qc.invalidateQueries({ queryKey: ["reviews"] });
  };

  return (
    <div>
      <div className="border border-border bg-surface p-6">
        <p className="eyebrow">Add a review</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <input placeholder="Client name" value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} className={inputCls} />
          <input placeholder="Event type (e.g. Bridal)" value={form.event_type} onChange={(e) => setForm({ ...form, event_type: e.target.value })} className={inputCls} />
          <textarea placeholder="Review (English)" value={form.body_en} onChange={(e) => setForm({ ...form, body_en: e.target.value })} className={`${inputCls} md:col-span-2`} rows={3} />
          <textarea placeholder="Review (Hindi, optional)" value={form.body_hi} onChange={(e) => setForm({ ...form, body_hi: e.target.value })} className={`${inputCls} md:col-span-2`} rows={3} />
          <select value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} className={inputCls}>
            {[5,4,3,2,1].map((n) => <option key={n} value={n}>{n} stars</option>)}
          </select>
          <button onClick={add} className="btn-luxe"><Plus size={12} /> Add</button>
        </div>
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {reviews.map((r: any) => (
          <div key={r.id} className="border border-border bg-surface p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-display text-lg text-foreground">{r.client_name}</p>
                <p className="mt-1 text-[10px] text-gold font-button">{r.event_type}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => togglePub(r.id, r.is_published)} className={`border px-3 py-1 text-[10px] ${r.is_published ? "border-gold text-gold" : "border-border text-muted-foreground"}`}>{r.is_published ? "Published" : "Draft"}</button>
                <button onClick={() => del(r.id)} className="border border-destructive p-1 text-destructive"><Trash2 size={12} /></button>
              </div>
            </div>
            <p className="mt-3 text-sm italic text-muted-foreground">"{r.body_en}"</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------- Services -------- */
function ServicesAdmin() {
  const qc = useQueryClient();
  const { data: services = [] } = useQuery({
    queryKey: ["services_all"],
    queryFn: async () => {
      const { data, error } = await supabase.from("services").select("*").order("sort_order");
      if (error) throw error;
      return data ?? [];
    },
  });
  const [form, setForm] = useState({ name_en: "", name_hi: "", description_en: "", description_hi: "", base_price: "", duration_minutes: "" });
  const add = async () => {
    if (!form.name_en || !form.name_hi) return toast.error("Name required");
    const { error } = await supabase.from("services").insert({
      name_en: form.name_en, name_hi: form.name_hi,
      description_en: form.description_en || null, description_hi: form.description_hi || null,
      base_price: form.base_price ? Number(form.base_price) : null,
      duration_minutes: form.duration_minutes ? Number(form.duration_minutes) : null,
      is_active: true, sort_order: services.length,
    });
    if (error) return toast.error(error.message);
    setForm({ name_en: "", name_hi: "", description_en: "", description_hi: "", base_price: "", duration_minutes: "" });
    qc.invalidateQueries({ queryKey: ["services_all"] });
    qc.invalidateQueries({ queryKey: ["services"] });
  };
  const del = async (id: string) => {
    if (!confirm("Delete this service?")) return;
    await supabase.from("services").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["services_all"] });
    qc.invalidateQueries({ queryKey: ["services"] });
  };
  const toggle = async (id: string, cur: boolean) => {
    await supabase.from("services").update({ is_active: !cur }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["services_all"] });
    qc.invalidateQueries({ queryKey: ["services"] });
  };

  return (
    <div>
      <div className="border border-border bg-surface p-6">
        <p className="eyebrow">Add a service</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <input placeholder="Name (English)" value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} className={inputCls} />
          <input placeholder="Name (Hindi)" value={form.name_hi} onChange={(e) => setForm({ ...form, name_hi: e.target.value })} className={inputCls} />
          <textarea placeholder="Description (English)" value={form.description_en} onChange={(e) => setForm({ ...form, description_en: e.target.value })} className={`${inputCls} md:col-span-2`} rows={2} />
          <textarea placeholder="Description (Hindi)" value={form.description_hi} onChange={(e) => setForm({ ...form, description_hi: e.target.value })} className={`${inputCls} md:col-span-2`} rows={2} />
          <input placeholder="Base price (₹)" type="number" value={form.base_price} onChange={(e) => setForm({ ...form, base_price: e.target.value })} className={inputCls} />
          <input placeholder="Duration (minutes)" type="number" value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: e.target.value })} className={inputCls} />
          <button onClick={add} className="btn-luxe md:col-span-2"><Plus size={12} /> Add service</button>
        </div>
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {services.map((s: any) => (
          <div key={s.id} className="border border-border bg-surface p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-display text-2xl text-foreground">{s.name_en}</p>
                <p className="text-[10px] font-button text-muted-foreground">{s.name_hi}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => toggle(s.id, s.is_active)} className={`border px-3 py-1 text-[10px] ${s.is_active ? "border-gold text-gold" : "border-border text-muted-foreground"}`}>{s.is_active ? "Active" : "Hidden"}</button>
                <button onClick={() => del(s.id)} className="border border-destructive p-1 text-destructive"><Trash2 size={12} /></button>
              </div>
            </div>
            <div className="mt-3 flex gap-4 text-sm text-muted-foreground">
              {s.base_price && <span className="text-gold">₹{s.base_price.toLocaleString("en-IN")}</span>}
              {s.duration_minutes && <span>{s.duration_minutes} min</span>}
            </div>
            {s.description_en && <p className="mt-3 text-sm text-muted-foreground">{s.description_en}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------- Stats -------- */
function StatsAdmin() {
  const qc = useQueryClient();
  const { data: stats = [] } = useQuery(statsQuery);
  const update = async (key: string, value: string) => {
    await supabase.from("site_stats").update({ value }).eq("key", key);
    qc.invalidateQueries({ queryKey: ["site_stats"] });
  };
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {stats.map((s) => (
        <div key={s.key} className="border border-border bg-surface p-6">
          <p className="eyebrow">{s.label_en}</p>
          <input
            defaultValue={s.value}
            onBlur={(e) => update(s.key, e.target.value)}
            className={`${inputCls} mt-4 font-display text-3xl text-gold`}
          />
          <p className="mt-2 text-[10px] text-muted-foreground font-button">Changes save on blur</p>
        </div>
      ))}
    </div>
  );
}

const inputCls = "w-full border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-gold";
