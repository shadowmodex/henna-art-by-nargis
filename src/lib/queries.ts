import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const categoriesQuery = queryOptions({
  queryKey: ["categories"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order");
    if (error) throw error;
    return data ?? [];
  },
});

export const galleryImagesQuery = queryOptions({
  queryKey: ["gallery_images"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("gallery_images")
      .select("*")
      .order("sort_order")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  },
});

export const featuredImagesQuery = queryOptions({
  queryKey: ["gallery_images", "featured"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("gallery_images")
      .select("*")
      .eq("is_featured", true)
      .order("sort_order")
      .limit(9);
    if (error) throw error;
    return data ?? [];
  },
});

export const servicesQuery = queryOptions({
  queryKey: ["services"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("is_active", true)
      .order("sort_order");
    if (error) throw error;
    return data ?? [];
  },
});

export const reviewsQuery = queryOptions({
  queryKey: ["reviews"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("is_published", true)
      .order("sort_order")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  },
});

export const statsQuery = queryOptions({
  queryKey: ["site_stats"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("site_stats")
      .select("*")
      .order("sort_order");
    if (error) throw error;
    return data ?? [];
  },
});

export const instagramQuery = queryOptions({
  queryKey: ["instagram_posts"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("instagram_posts")
      .select("*")
      .order("sort_order")
      .limit(9);
    if (error) throw error;
    return data ?? [];
  },
});

export function galleryImageUrl(path: string): string {
  const { data } = supabase.storage.from("gallery").getPublicUrl(path);
  return data.publicUrl;
}
