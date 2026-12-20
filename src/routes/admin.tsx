// /admin — your private control panel.
// Log in, then add / edit / hide / delete anything on the website.
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { ArrowLeft, Eye, EyeOff, LogOut, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import {
  ITEM_TYPES,
  deleteStoredFiles,
  formatSize,
  uploadFile,
  type Item,
  type ItemType,
} from "@/lib/content";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Admin — Tech Forge" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: AdminPage,
});

const MAX_FILE_BYTES = 50 * 1024 * 1024; // Supabase free plan: 50 MB per file

function AdminPage() {
  if (!supabase) return <NotConnected />;
  return <AdminApp />;
}

// ---------------------------------------------------------------
// Shown when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are missing
// ---------------------------------------------------------------
function NotConnected() {
  return (
    <Shell>
      <div className="glass mx-auto max-w-lg p-8 text-center">
        <h1 className="text-xl font-extrabold">Admin not connected yet</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Add <code className="text-cyan">VITE_SUPABASE_URL</code> and{" "}
          <code className="text-cyan">VITE_SUPABASE_ANON_KEY</code> in Vercel → Settings →
          Environment Variables, then redeploy. Full steps are in <b>ADMIN-SETUP.md</b>.
        </p>
      </div>
    </Shell>
  );
}

// ---------------------------------------------------------------
// Login + admin check
// ---------------------------------------------------------------
function AdminApp() {
  const db = supabase!;
  const [session, setSession] = useState<Session | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    db.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoadingSession(false);
    });
    const { data } = db.auth.onAuthStateChange((_event, newSession) => setSession(newSession));
    return () => data.subscription.unsubscribe();
  }, [db]);

  useEffect(() => {
    if (!session) {
      setIsAdmin(null);
      return;
    }
    db.rpc("is_admin").then(({ data, error }) => setIsAdmin(!error && data === true));
  }, [db, session]);

  if (loadingSession)
    return (
      <Shell>
        <p className="text-center text-muted-foreground">Loading…</p>
      </Shell>
    );
  if (!session)
    return (
      <Shell>
        <LoginForm />
      </Shell>
    );
  if (isAdmin === null)
    return (
      <Shell>
        <p className="text-center text-muted-foreground">Checking access…</p>
      </Shell>
    );
  if (!isAdmin) {
    return (
      <Shell>
        <div className="glass mx-auto max-w-md p-8 text-center">
          <p>This account ({session.user.email}) is not an admin.</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Add your email to the <b>admins</b> table in Supabase (see ADMIN-SETUP.md).
          </p>
          <button className="btn btn-ghost mt-5" onClick={() => db.auth.signOut()}>
            Log out
          </button>
        </div>
      </Shell>
    );
  }
  return <Dashboard email={session.user.email ?? ""} />;
}

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await supabase!.auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
    setBusy(false);
  };

  return (
    <form onSubmit={login} className="glass mx-auto grid max-w-sm gap-4 p-6">
      <h1 className="text-center text-xl font-extrabold">Admin Login</h1>
      <label className="grid gap-1 text-sm">
        Email
        <input
          className="field"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />
      </label>
      <label className="grid gap-1 text-sm">
        Password
        <input
          className="field"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
        />
      </label>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <button className="btn btn-primary" disabled={busy}>
        {busy ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}

// ---------------------------------------------------------------
// Dashboard: list of everything + add/edit
// ---------------------------------------------------------------
function Dashboard({ email }: { email: string }) {
  const db = supabase!;
  const [items, setItems] = useState<Item[]>([]);
  const [filter, setFilter] = useState<ItemType | "all">("all");
  const [editing, setEditing] = useState<FormState | null>(null);
  const [message, setMessage] = useState("");

  const load = async () => {
    const { data, error } = await db
      .from("items")
      .select("*")
      .order("sort_order")
      .order("created_at", { ascending: false });
    if (error) setMessage(`Error loading: ${error.message}`);
    else setItems((data ?? []) as Item[]);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const togglePublished = async (item: Item) => {
    const { error } = await db
      .from("items")
      .update({ published: !item.published, updated_at: new Date().toISOString() })
      .eq("id", item.id);
    if (error) setMessage(`Error: ${error.message}`);
    load();
  };

  const remove = async (item: Item) => {
    if (!window.confirm(`Delete "${item.title}" and its uploaded files? This can't be undone.`))
      return;
    const { error } = await db.from("items").delete().eq("id", item.id);
    if (error) {
      setMessage(`Error: ${error.message}`);
      return;
    }
    await deleteStoredFiles([item.file_url, item.icon_url, ...item.images]);
    setMessage(`Deleted "${item.title}".`);
    load();
  };

  const shown = filter === "all" ? items : items.filter((i) => i.type === filter);
  const typeLabel = (t: ItemType) => ITEM_TYPES.find((x) => x.value === t)?.label ?? t;

  if (editing) {
    return (
      <Shell email={email}>
        <ItemForm
          initial={editing}
          onCancel={() => setEditing(null)}
          onSaved={(title) => {
            setEditing(null);
            setMessage(`Saved "${title}". It's live on the website now.`);
            load();
          }}
        />
      </Shell>
    );
  }

  return (
    <Shell email={email}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Content</h1>
        <button
          className="btn btn-primary"
          onClick={() => setEditing({ ...EMPTY_FORM, type: filter === "all" ? "app" : filter })}
        >
          <Plus className="size-4" />
          Add new
        </button>
      </div>

      {message && (
        <p className="mb-4 rounded-xl border border-cyan p-3 text-sm text-cyan">{message}</p>
      )}

      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {(["all", ...ITEM_TYPES.map((t) => t.value)] as const).map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`btn shrink-0 !px-3 !py-1.5 text-xs ${filter === t ? "btn-primary" : "btn-ghost"}`}
          >
            {t === "all"
              ? `All (${items.length})`
              : `${typeLabel(t)} (${items.filter((i) => i.type === t).length})`}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="glass p-8 text-center text-muted-foreground">
          Nothing here yet. Press <b>Add new</b>.
        </div>
      ) : (
        <div className="grid gap-3">
          {shown.map((item) => (
            <div
              key={item.id}
              className={`glass flex flex-wrap items-center gap-4 p-3 ${item.published ? "" : "opacity-60"}`}
            >
              {item.icon_url || item.images[0] ? (
                <img
                  src={item.icon_url || item.images[0]}
                  alt=""
                  className="size-14 shrink-0 rounded-xl object-cover"
                />
              ) : (
                <div className="size-14 shrink-0 rounded-xl bg-background/60" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{item.title}</p>
                <p className="text-xs text-muted-foreground">
                  {typeLabel(item.type)}
                  {item.type === "custom" && item.section ? ` · ${item.section}` : ""}
                  {item.version ? ` · v${item.version}` : ""}
                  {item.file_size ? ` · ${formatSize(item.file_size)}` : ""}
                  {item.published ? "" : " · HIDDEN"}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  className="btn btn-ghost !p-2"
                  title="Edit"
                  aria-label="Edit"
                  onClick={() => setEditing(itemToForm(item))}
                >
                  <Pencil className="size-4" />
                </button>
                <button
                  className="btn btn-ghost !p-2"
                  title={item.published ? "Hide" : "Show"}
                  aria-label={item.published ? "Hide" : "Show"}
                  onClick={() => togglePublished(item)}
                >
                  {item.published ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                </button>
                <button
                  className="btn btn-ghost !p-2 text-red-400"
                  title="Delete"
                  aria-label="Delete"
                  onClick={() => remove(item)}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Shell>
  );
}

// ---------------------------------------------------------------
// Add / edit form
// ---------------------------------------------------------------
type FormState = {
  id?: string;
  type: ItemType;
  section: string;
  title: string;
  description: string;
  details: string;
  tags: string; // comma separated in the form
  link_url: string;
  version: string;
  published: boolean;
  sort_order: number;
  file_url: string | null;
  file_name: string | null;
  file_size: number | null;
  icon_url: string | null;
  images: string[];
};

const EMPTY_FORM: FormState = {
  type: "app",
  section: "",
  title: "",
  description: "",
  details: "",
  tags: "",
  link_url: "",
  version: "",
  published: true,
  sort_order: 0,
  file_url: null,
  file_name: null,
  file_size: null,
  icon_url: null,
  images: [],
};

function itemToForm(item: Item): FormState {
  return {
    id: item.id,
    type: item.type,
    section: item.section ?? "",
    title: item.title,
    description: item.description,
    details: item.details,
    tags: item.tags.join(", "),
    link_url: item.link_url ?? "",
    version: item.version ?? "",
    published: item.published,
    sort_order: item.sort_order,
    file_url: item.file_url,
    file_name: item.file_name,
    file_size: item.file_size,
    icon_url: item.icon_url,
    images: item.images,
  };
}

function ItemForm({
  initial,
  onCancel,
  onSaved,
}: {
  initial: FormState;
  onCancel: () => void;
  onSaved: (title: string) => void;
}) {
  const [form, setForm] = useState<FormState>(initial);
  const [uploading, setUploading] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadedNow, setUploadedNow] = useState<string[]>([]); // deleted if you press Cancel
  const [toDelete, setToDelete] = useState<string[]>([]); // old files deleted after Save

  const t = form.type;
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));
  const typeInfo = ITEM_TYPES.find((x) => x.value === t)!;

  const showMainFile =
    t === "app" || t === "video" || t === "file" || t === "custom" || t === "project";
  const mainFileLabel =
    t === "app"
      ? "APK file *"
      : t === "video"
        ? "Video file (or use a YouTube link below)"
        : "File to download";
  const mainFileAccept = t === "app" ? ".apk" : t === "video" ? "video/*" : undefined;
  const linkLabel =
    t === "portfolio"
      ? "Website link *"
      : t === "video"
        ? "YouTube / TikTok link"
        : "Link (optional)";
  const iconLabel = t === "app" ? "App icon" : "Cover image";
  const imagesLabel = t === "app" ? "Screenshots" : "Photos";

  const doUpload = async (file: File, folder: string): Promise<string | null> => {
    if (file.size > MAX_FILE_BYTES) {
      setError(`"${file.name}" is ${formatSize(file.size)}. The limit is 50 MB.`);
      return null;
    }
    setError("");
    setUploading(file.name);
    try {
      const url = await uploadFile(file, folder);
      setUploadedNow((list) => [...list, url]);
      return url;
    } catch (e) {
      setError(`Upload failed: ${e instanceof Error ? e.message : String(e)}`);
      return null;
    } finally {
      setUploading(null);
    }
  };

  const onMainFile = async (file: File | undefined) => {
    if (!file) return;
    const url = await doUpload(file, t === "app" ? "apks" : "files");
    if (!url) return;
    if (form.file_url) setToDelete((d) => [...d, form.file_url!]);
    setForm((f) => ({ ...f, file_url: url, file_name: file.name, file_size: file.size }));
  };

  const onIcon = async (file: File | undefined) => {
    if (!file) return;
    const url = await doUpload(file, "images");
    if (!url) return;
    if (form.icon_url) setToDelete((d) => [...d, form.icon_url!]);
    set("icon_url", url);
  };

  const onImages = async (files: FileList | null) => {
    if (!files) return;
    for (const file of Array.from(files)) {
      const url = await doUpload(file, "images");
      if (url) setForm((f) => ({ ...f, images: [...f.images, url] }));
    }
  };

  const removeImage = (url: string) => {
    setToDelete((d) => [...d, url]);
    setForm((f) => ({ ...f, images: f.images.filter((u) => u !== url) }));
  };

  const cancel = async () => {
    await deleteStoredFiles(uploadedNow);
    onCancel();
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (t === "custom" && !form.section.trim()) {
      setError("Type a name for the new section.");
      return;
    }
    setSaving(true);
    setError("");
    const row = {
      type: form.type,
      section: t === "custom" ? form.section.trim() : null,
      title: form.title.trim(),
      description: form.description.trim(),
      details: form.details.trim(),
      tags: form.tags
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      link_url: form.link_url.trim() || null,
      version: form.version.trim() || null,
      published: form.published,
      sort_order: Number(form.sort_order) || 0,
      file_url: form.file_url,
      file_name: form.file_name,
      file_size: form.file_size,
      icon_url: form.icon_url,
      images: form.images,
      updated_at: new Date().toISOString(),
    };
    const db = supabase!;
    const { error } = form.id
      ? await db.from("items").update(row).eq("id", form.id)
      : await db.from("items").insert(row);
    setSaving(false);
    if (error) {
      setError(`Save failed: ${error.message}`);
      return;
    }
    await deleteStoredFiles(toDelete);
    onSaved(row.title);
  };

  return (
    <form onSubmit={save} className="glass mx-auto grid max-w-2xl gap-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold">{form.id ? "Edit" : "Add new"}</h1>
        <button type="button" onClick={cancel} className="btn btn-ghost !p-2" aria-label="Cancel">
          <X className="size-4" />
        </button>
      </div>

      <label className="grid gap-1 text-sm">
        What are you adding?
        <select
          className="field"
          value={t}
          onChange={(e) => set("type", e.target.value as ItemType)}
        >
          {ITEM_TYPES.map((x) => (
            <option key={x.value} value={x.value}>
              {x.label}
            </option>
          ))}
        </select>
        <span className="text-xs text-muted-foreground">{typeInfo.hint}</span>
      </label>

      {t === "custom" && (
        <label className="grid gap-1 text-sm">
          New section name *
          <input
            className="field"
            value={form.section}
            onChange={(e) => set("section", e.target.value)}
            placeholder="e.g. 3D Prints, Tutorials, Games"
          />
          <span className="text-xs text-muted-foreground">
            Use the same name again to add more cards to the same section.
          </span>
        </label>
      )}

      <label className="grid gap-1 text-sm">
        Title *
        <input
          className="field"
          required
          value={form.title}
          onChange={(e) => set("title", e.target.value)}
        />
      </label>
      <label className="grid gap-1 text-sm">
        Short description
        <textarea
          className="field"
          rows={2}
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
        />
      </label>

      {(t === "app" || t === "project") && (
        <label className="grid gap-1 text-sm">
          Full details (shown in the popup)
          <textarea
            className="field"
            rows={4}
            value={form.details}
            onChange={(e) => set("details", e.target.value)}
          />
        </label>
      )}

      {t === "app" && (
        <label className="grid gap-1 text-sm">
          Version
          <input
            className="field"
            value={form.version}
            onChange={(e) => set("version", e.target.value)}
            placeholder="1.0.0"
          />
        </label>
      )}

      {showMainFile && (
        <div className="grid gap-1 text-sm">
          <span>{mainFileLabel}</span>
          {form.file_url && (
            <p className="text-xs text-cyan">
              Current: {form.file_name} {form.file_size ? `(${formatSize(form.file_size)})` : ""}
            </p>
          )}
          <FilePicker
            label={form.file_url ? "Replace file" : "Choose file"}
            accept={mainFileAccept}
            onPick={(files) => onMainFile(files?.[0])}
          />
        </div>
      )}

      {t !== "gallery" && (
        <label className="grid gap-1 text-sm">
          {linkLabel}
          <input
            className="field"
            type="url"
            value={form.link_url}
            onChange={(e) => set("link_url", e.target.value)}
            placeholder="https://"
          />
        </label>
      )}

      <div className="grid gap-1 text-sm">
        <span>{iconLabel}</span>
        {form.icon_url && (
          <div className="relative w-fit">
            <img src={form.icon_url} alt="" className="size-20 rounded-xl object-cover" />
            <button
              type="button"
              className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1"
              aria-label="Remove image"
              onClick={() => {
                setToDelete((d) => [...d, form.icon_url!]);
                set("icon_url", null);
              }}
            >
              <X className="size-3" />
            </button>
          </div>
        )}
        <FilePicker
          label={form.icon_url ? "Replace image" : "Choose image"}
          accept="image/*"
          onPick={(files) => onIcon(files?.[0])}
        />
      </div>

      <div className="grid gap-1 text-sm">
        <span>{imagesLabel} (you can pick many)</span>
        {form.images.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {form.images.map((url) => (
              <div key={url} className="relative">
                <img src={url} alt="" className="h-24 rounded-lg object-cover" />
                <button
                  type="button"
                  className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1"
                  aria-label="Remove image"
                  onClick={() => removeImage(url)}
                >
                  <X className="size-3" />
                </button>
              </div>
            ))}
          </div>
        )}
        <FilePicker label="Add images" accept="image/*" multiple onPick={onImages} />
      </div>

      <label className="grid gap-1 text-sm">
        Tags (comma separated)
        <input
          className="field"
          value={form.tags}
          onChange={(e) => set("tags", e.target.value)}
          placeholder="Android, AI, ESP32"
        />
      </label>

      <div className="grid grid-cols-2 gap-4">
        <label className="grid gap-1 text-sm">
          Order (smaller = first)
          <input
            className="field"
            type="number"
            value={form.sort_order}
            onChange={(e) => set("sort_order", Number(e.target.value))}
          />
        </label>
        <label className="flex items-center gap-2 self-end pb-3 text-sm">
          <input
            type="checkbox"
            checked={form.published}
            onChange={(e) => set("published", e.target.checked)}
            className="size-4"
          />
          Show on website
        </label>
      </div>

      {uploading && <p className="text-sm text-cyan">Uploading {uploading}… please wait.</p>}
      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="flex gap-3">
        <button className="btn btn-primary" disabled={saving || !!uploading}>
          {saving ? "Saving…" : "Save"}
        </button>
        <button type="button" className="btn btn-ghost" onClick={cancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function FilePicker({
  label,
  accept,
  multiple,
  onPick,
}: {
  label: string;
  accept?: string | undefined;
  multiple?: boolean;
  onPick: (files: FileList | null) => void;
}) {
  return (
    <label className="btn btn-ghost w-fit cursor-pointer !py-2 text-sm">
      <Upload className="size-4" />
      {label}
      <input
        type="file"
        className="hidden"
        accept={accept}
        multiple={multiple}
        onChange={(e) => {
          onPick(e.target.files);
          e.target.value = ""; // allow picking the same file again
        }}
      />
    </label>
  );
}

// ---------------------------------------------------------------
// Page frame with top bar
// ---------------------------------------------------------------
function Shell({ children, email }: { children: React.ReactNode; email?: string }) {
  return (
    <div className="min-h-screen">
      <header className="border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-5 py-4">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-cyan"
          >
            <ArrowLeft className="size-4" />
            Website
          </Link>
          <span className="font-display text-sm font-extrabold tracking-wider">
            TECH <span className="text-cyan">FORGE</span> ADMIN
          </span>
          {email ? (
            <button
              onClick={() => supabase?.auth.signOut()}
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-cyan"
              title={email}
            >
              <LogOut className="size-4" />
              Log out
            </button>
          ) : (
            <span className="w-16" />
          )}
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-5 py-10">{children}</main>
    </div>
  );
}
