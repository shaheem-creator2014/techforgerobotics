import { publishedFallback } from "@/config/published";
// Everything you add from /admin is an "Item".
// This file has the Item type, loading items, and file upload helpers.
import { useEffect, useState } from "react";
import { MEDIA_BUCKET, supabase } from "@/lib/supabase";

export type ItemType = "app" | "project" | "portfolio" | "video" | "gallery" | "file" | "custom";

export type Item = {
  id: string;
  type: ItemType;
  section: string | null;
  title: string;
  description: string;
  details: string;
  tags: string[];
  link_url: string | null;
  file_url: string | null;
  file_name: string | null;
  file_size: number | null;
  icon_url: string | null;
  images: string[];
  version: string | null;
  published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

// Labels shown in the admin page for each type.
export const ITEM_TYPES: { value: ItemType; label: string; hint: string }[] = [
  {
    value: "app",
    label: "App (APK)",
    hint: "Shows in the Apps section with a Download APK button.",
  },
  { value: "project", label: "Robotics Project", hint: "Shows in Robotics Projects. Add photos!" },
  {
    value: "portfolio",
    label: "Portfolio Website",
    hint: "Shows in Website Portfolio. Add the website link.",
  },
  {
    value: "video",
    label: "Video",
    hint: "Paste a YouTube link, or upload a video file (max 50 MB).",
  },
  { value: "gallery", label: "Gallery Images", hint: "Shows photos in the Gallery section." },
  {
    value: "file",
    label: "Download File",
    hint: "Any file people can download (PDF, ZIP, code...).",
  },
  {
    value: "custom",
    label: "New Section",
    hint: "Creates a brand-new section on the homepage with the name you type.",
  },
];

// Load all published items once when the page opens.
export function usePublishedItems(): Item[] {
  const [items, setItems] = useState<Item[]>(supabase ? [] : publishedFallback);

  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;
    supabase
      .from("items")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          console.error("Could not load items:", error.message);
          return;
        }
        if (!cancelled)
          setItems(
            ((data ?? []) as Item[]).map((item) => ({
              ...item,
              link_url: publicLink(item.link_url),
              file_url: publicLink(item.file_url),
            })),
          );
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return items;
}

// Upload one file to Supabase storage and return its public link.
export async function uploadFile(file: File, folder: string): Promise<string> {
  if (!supabase) throw new Error("Supabase is not connected.");
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${folder}/${Date.now()}-${safeName}`;
  let contentType = file.type;
  if (file.name.toLowerCase().endsWith(".apk"))
    contentType = "application/vnd.android.package-archive";
  const { error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(path, file, { contentType: contentType || "application/octet-stream", upsert: false });
  if (error) throw error;
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}

// Delete uploaded files (used when you delete an item or remove an image).
export async function deleteStoredFiles(urls: (string | null | undefined)[]) {
  if (!supabase) return;
  const marker = `/object/public/${MEDIA_BUCKET}/`;
  const paths = urls
    .filter((u): u is string => !!u && u.includes(marker))
    .map((u) => decodeURIComponent((u.split(marker)[1] ?? "").split("?")[0] ?? ""));
  if (paths.length > 0) await supabase.storage.from(MEDIA_BUCKET).remove(paths);
}

// Link that forces the browser to download the file with its real name.
export function downloadUrl(item: Pick<Item, "file_url" | "file_name">): string {
  if (!item.file_url) return "#";
  const name = item.file_name || "download";
  return `${item.file_url}?download=${encodeURIComponent(name)}`;
}

export function formatSize(bytes: number | null): string {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// Turn a normal YouTube link into an embeddable link. Returns null if not YouTube.
export function youtubeEmbed(url: string | null): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/,
  );
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

export function isVideoFile(url: string | null): boolean {
  return !!url && /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url);
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "section"
  );
}
function publicLink(url: string | null) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return ["https:", "http:"].includes(parsed.protocol) ? parsed.href : null;
  } catch {
    return null;
  }
}
