import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { downloadUrl, slugify, youtubeEmbed } from "@/lib/content";
import { routeTree } from "@/routeTree.gen";

describe("admin content helpers", () => {
  it("matches the /admin page", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/admin").at(-1)?.routeId).toBe("/admin");
  });

  it("turns YouTube links into embed links", () => {
    expect(youtubeEmbed("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(
      "https://www.youtube.com/embed/dQw4w9WgXcQ",
    );
    expect(youtubeEmbed("https://youtu.be/dQw4w9WgXcQ")).toBe(
      "https://www.youtube.com/embed/dQw4w9WgXcQ",
    );
    expect(youtubeEmbed("https://youtube.com/shorts/dQw4w9WgXcQ")).toBe(
      "https://www.youtube.com/embed/dQw4w9WgXcQ",
    );
    expect(youtubeEmbed("https://tiktok.com/@x/video/1")).toBeNull();
  });

  it("builds a download link with the real file name", () => {
    expect(downloadUrl({ file_url: "https://x.supabase.co/a.apk", file_name: "My App.apk" })).toBe(
      "https://x.supabase.co/a.apk?download=My%20App.apk",
    );
    expect(slugify("3D Prints & Games")).toBe("3d-prints-games");
  });
});
