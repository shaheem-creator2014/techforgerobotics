// Homepage pieces that show content you add from /admin.
import { useState } from "react";
import { Download, ExternalLink, FileDown, Smartphone } from "lucide-react";
import { Modal } from "@/components/Widgets";
import { downloadUrl, formatSize, isVideoFile, youtubeEmbed, type Item } from "@/lib/content";

// ---------- APPS ----------
export function AppsGrid({ apps }: { apps: Item[] }) {
  const [open, setOpen] = useState<Item | null>(null);

  if (apps.length === 0) {
    return (
      <div className="glass p-8 text-center">
        <Smartphone className="mx-auto mb-3 size-10 text-cyan" />
        <p className="text-muted-foreground">Android apps by Tech Forge are coming soon.</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {apps.map((app) => (
          <article key={app.id} className="project-card glass flex flex-col p-5">
            <div className="flex items-center gap-4">
              {app.icon_url ? (
                <img
                  src={app.icon_url}
                  alt={`${app.title} icon`}
                  className="size-16 shrink-0 rounded-2xl object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-background/60">
                  <Smartphone className="size-8 text-cyan" />
                </div>
              )}
              <div className="min-w-0">
                <h3 className="truncate text-lg">{app.title}</h3>
                <p className="text-xs text-muted-foreground">
                  {app.version ? `v${app.version}` : "Android"}
                  {app.file_size ? ` · ${formatSize(app.file_size)}` : ""}
                </p>
              </div>
            </div>
            <p className="mt-4 flex-1 text-sm text-muted-foreground">{app.description}</p>
            {app.images.length > 0 && (
              <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                {app.images.map((src) => (
                  <img
                    key={src}
                    src={src}
                    alt={`${app.title} screenshot`}
                    className="h-40 shrink-0 rounded-lg border object-cover"
                    loading="lazy"
                  />
                ))}
              </div>
            )}
            {app.tags.length > 0 && (
              <div className="my-3 flex flex-wrap gap-2">
                {app.tags.map((t) => (
                  <span key={t} className="rounded-full border px-2 py-0.5 text-xs text-cyan">
                    {t}
                  </span>
                ))}
              </div>
            )}
            <div className="mt-3 grid gap-2">
              {app.file_url ? (
                <a href={downloadUrl(app)} className="btn btn-primary">
                  <Download className="size-4" />
                  Download APK
                </a>
              ) : (
                <span className="btn btn-ghost opacity-60">Download coming soon</span>
              )}
              {(app.details || app.link_url) && (
                <button onClick={() => setOpen(app)} className="btn btn-ghost !py-2 text-sm">
                  View Details
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-muted-foreground">
        To install: download the APK on your Android phone, open it, and allow “Install unknown
        apps” if asked.
      </p>
      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.title ?? ""}>
        {open && (
          <>
            <p className="whitespace-pre-line text-muted-foreground">
              {open.details || open.description}
            </p>
            {open.link_url && (
              <a
                href={open.link_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost mt-4"
              >
                <ExternalLink className="size-4" />
                Open link
              </a>
            )}
          </>
        )}
      </Modal>
    </>
  );
}

// ---------- VIDEOS ----------
export function VideoCard({ video }: { video: Item }) {
  const embed = youtubeEmbed(video.link_url);
  const fileSrc = isVideoFile(video.file_url)
    ? video.file_url
    : isVideoFile(video.link_url)
      ? video.link_url
      : null;
  return (
    <div className="glass overflow-hidden p-3 text-left">
      {embed ? (
        <iframe
          src={embed}
          className="aspect-video w-full rounded-xl"
          allowFullScreen
          title={video.title}
          loading="lazy"
        />
      ) : fileSrc ? (
        <video
          src={fileSrc}
          controls
          preload="metadata"
          className="aspect-video w-full rounded-xl bg-black"
        />
      ) : video.link_url ? (
        <a
          href={video.link_url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex aspect-video w-full items-center justify-center rounded-xl bg-background/60 text-cyan"
        >
          <ExternalLink className="mr-2 size-5" />
          Watch video
        </a>
      ) : null}
      <h3 className="mt-3 px-1">{video.title}</h3>
      {video.description && (
        <p className="px-1 text-sm text-muted-foreground">{video.description}</p>
      )}
    </div>
  );
}

// ---------- GALLERY ----------
export function GalleryGrid({ items }: { items: Item[] }) {
  const [big, setBig] = useState<string | null>(null);
  const photos = items.flatMap((item) =>
    [item.icon_url, ...item.images]
      .filter((src): src is string => !!src)
      .map((src) => ({ src, title: item.title })),
  );
  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {photos.map((p) => (
          <button
            key={p.src}
            onClick={() => setBig(p.src)}
            className="overflow-hidden rounded-xl border"
          >
            <img
              src={p.src}
              alt={p.title}
              className="aspect-square w-full object-cover transition hover:scale-105"
              loading="lazy"
            />
          </button>
        ))}
      </div>
      <Modal open={!!big} onClose={() => setBig(null)} title="Photo">
        {big && <img src={big} alt="" className="w-full rounded-xl" />}
      </Modal>
    </>
  );
}

// ---------- DOWNLOAD FILES ----------
export function FileList({ items }: { items: Item[] }) {
  return (
    <div className="mx-auto grid max-w-3xl gap-3">
      {items.map((f) => (
        <div key={f.id} className="glass flex flex-wrap items-center gap-4 p-4">
          <FileDown className="size-8 shrink-0 text-cyan" />
          <div className="min-w-0 flex-1">
            <h3>{f.title}</h3>
            <p className="text-sm text-muted-foreground">
              {f.description}
              {f.file_size ? ` · ${formatSize(f.file_size)}` : ""}
            </p>
          </div>
          {f.file_url && (
            <a href={downloadUrl(f)} className="btn btn-primary !py-2 text-sm">
              <Download className="size-4" />
              Download
            </a>
          )}
          {!f.file_url && f.link_url && (
            <a
              href={f.link_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost !py-2 text-sm"
            >
              <ExternalLink className="size-4" />
              Open
            </a>
          )}
        </div>
      ))}
    </div>
  );
}

// ---------- NEW CUSTOM SECTIONS ----------
export function CustomCards({ items }: { items: Item[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((c) => (
        <article key={c.id} className="project-card glass flex flex-col overflow-hidden p-5">
          {(c.icon_url || c.images[0]) && (
            <img
              src={c.icon_url || c.images[0]}
              alt={c.title}
              className="mb-4 h-40 w-full rounded-xl object-cover"
              loading="lazy"
            />
          )}
          <h3 className="text-lg">{c.title}</h3>
          <p className="mt-2 flex-1 whitespace-pre-line text-sm text-muted-foreground">
            {c.description}
          </p>
          {c.tags.length > 0 && (
            <div className="my-3 flex flex-wrap gap-2">
              {c.tags.map((t) => (
                <span key={t} className="rounded-full border px-2 py-0.5 text-xs text-cyan">
                  {t}
                </span>
              ))}
            </div>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            {c.file_url && (
              <a href={downloadUrl(c)} className="btn btn-primary !py-2 text-sm">
                <Download className="size-4" />
                Download
              </a>
            )}
            {c.link_url && (
              <a
                href={c.link_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost !py-2 text-sm"
              >
                <ExternalLink className="size-4" />
                Open
              </a>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
