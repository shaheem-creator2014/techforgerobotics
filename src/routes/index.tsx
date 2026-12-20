import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Menu, X, Cpu, Code2, Globe, Zap, Youtube, MessageCircle, ChevronDown, Check, CircuitBoard, Music2, ArrowUpRight, ArrowDown, Radio, Bot, Lightbulb, SlidersHorizontal, Monitor, ExternalLink } from "lucide-react";
import { packages, projects, site, videos, waLink } from "@/config/site";
import { ChannelLinks, ForgeAssistant, Modal, TikTokButton, WhatsAppFloat } from "@/components/Widgets";
import { AppsGrid, CustomCards, FileList, GalleryGrid, VideoCard } from "@/components/DynamicContent";
import { slugify, usePublishedItems, type Item } from "@/lib/content";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tech Forge — Robotics, Electronics & Website Development" },
      { name: "description", content: "Tech Forge: robotics, electronics and programming projects, plus modern professional websites from $10." },
      { property: "og:title", content: "Tech Forge — Build. Code. Innovate." },
      { property: "og:description", content: "Robotics & electronics projects and professional website development." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const NAV: [string, string][] = [["Home", "home"], ["Projects", "projects"], ["Apps", "apps"], ["Portfolio", "portfolio"], ["Videos", "videos"], ["Services", "services"], ["Order Website", "order"], ["About", "about"], ["Contact", "contact"]];
// One shape for project cards, whether they come from site.ts or from /admin.
type ProjectView = { title: string; desc: string; tags: string[]; details: string; image?: string | undefined; images?: string[]; link?: string | null };
const fromItem = (item: Item): ProjectView => ({ title: item.title, desc: item.description, tags: item.tags, details: item.details || item.description, image: item.icon_url || item.images[0], images: item.images, link: item.link_url });

const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

const FAQ = [
  ["What is Tech Forge?", "Tech Forge is a creative technology brand focused on robotics, electronics, programming and website development."],
  ["What type of websites do you create?", "Business, portfolio, personal, e-commerce, educational, blog websites and more."],
  ["How much does a website cost?", "Packages start at $10 (Basic), $20 (Business) and $40 (Premium). Final pricing depends on your requirements; domain, hosting and third-party fees may be additional."],
  ["How can I order a website?", "Fill in the order form on this page. It opens WhatsApp with your details prefilled — press Send to place your order."],
  ["How long does development take?", "It depends on the project's size and requirements. Discuss your timeline with us on WhatsApp."],
  ["Can I contact you on WhatsApp?", "Yes! Message us at +94 77 647 1681."],
  ["Where can I watch your videos?", "On our YouTube channel @techforge.26 and our TikTok @tech.forge26."],
];
const TYPES = ["Business", "Portfolio", "Personal", "E-commerce", "Educational", "Blog", "Other"];
const DISCIPLINES = [[Cpu, "Robotics"], [CircuitBoard, "Electronics"], [Code2, "Programming"], [Globe, "Web Development"]] as const;

function Section({ id, title, children }: { id: string; title?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        element.classList.add("is-visible");
        observer.disconnect();
      }
    }, { threshold: 0.06 });
    element.classList.add("reveal-ready");
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <section ref={ref} id={id} className="forge-section mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8">
      {title && <div className="section-heading"><span className="section-kicker">{id === "services" ? "DIGITAL EXPERIENCES" : id === "apps" ? "BUILT FOR ANDROID" : id === "projects" ? "ENGINEERED TO INSPIRE" : `TECH FORGE / ${(id.startsWith("s-") ? title : id).toUpperCase()}`}</span><h2 className="mt-3 text-2xl font-extrabold md:text-4xl">{title}</h2><div className="heading-rule" /></div>}
      {children}
    </section>
  );
}

function Index() {
  const [menu, setMenu] = useState(false);
  const [channels, setChannels] = useState(false);
  const [proj, setProj] = useState<ProjectView | null>(null);

  // Content added from the /admin page, grouped by type.
  const items = usePublishedItems();
  const ofType = (t: Item["type"]) => items.filter((i) => i.type === t);
  const apps = ofType("app");
  const dbVideos = ofType("video");
  const gallery = ofType("gallery");
  const files = ofType("file");
  const allProjects: ProjectView[] = [...ofType("project").map(fromItem), ...projects];
  const customSections: { name: string; id: string; items: Item[] }[] = [];
  for (const item of ofType("custom")) {
    const name = item.section?.trim() || "More";
    let group = customSections.find((g) => g.name === name);
    if (!group) { group = { name, id: `s-${slugify(name)}`, items: [] }; customSections.push(group); }
    group.items.push(item);
  }
  const nav: [string, string][] = [
    ...NAV.slice(0, -2),
    ...(gallery.length ? [["Gallery", "gallery"] as [string, string]] : []),
    ...(files.length ? [["Downloads", "downloads"] as [string, string]] : []),
    ...customSections.map((g) => [g.name, g.id] as [string, string]),
    ...NAV.slice(-2),
  ];
  const [tab, setTab] = useState<"tiktok" | "youtube">("tiktok");
  const [faq, setFaq] = useState<number | null>(0);
  const [pkg, setPkg] = useState("");
  const [sent, setSent] = useState(false);

  const order = (p?: string) => { if (p) setPkg(p); go("order"); };

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) || "").trim() || "-";
    const msg = `*NEW WEBSITE ORDER — TECH FORGE*\n\nName: ${v("name")}\nEmail: ${v("email")}\nWhatsApp: ${v("phone")}\nBusiness/Website Name: ${v("biz")}\nWebsite Type: ${v("type")}\nPackage: ${v("pkg")}\n\nRequirements:\n${v("req")}\n\nPreferred Colors: ${v("colors")}\nBudget: ${v("budget")}\nPreferred Completion Date: ${v("date")}\nNotes: ${v("notes")}`;
    window.open(waLink(msg), "_blank", "noopener");
    setSent(true);
  };

  return (
    <div className="forge-page relative isolate">
      <div className="circuit-bg pointer-events-none fixed inset-0 -z-10" />
      <header className="forge-header sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <button onClick={() => go("home")} className="flex min-w-0 items-center gap-3">
            <img src="/file_000000009f0881f48eba09926dd4a2e0.png" alt="Tech Forge logo" width={40} height={40} className="size-10 shrink-0 rounded-full" />
            <span className="truncate font-display text-sm font-extrabold tracking-wider">TECH <span className="text-cyan">FORGE</span></span>
          </button>
          <nav className="hidden gap-5 text-sm text-muted-foreground lg:flex" aria-label="Main navigation">
            {nav.filter(([, id]) => id !== "order").map(([n, id]) => <button key={id} onClick={() => go(id)} className="hover:text-cyan">{n}</button>)}
          </nav>
          <button onClick={() => order()} className="btn btn-primary hidden !py-2 text-sm lg:inline-flex">Order Website</button>
          <button className="rounded-lg border p-2 text-cyan lg:hidden" onClick={() => setMenu(!menu)} aria-label="Menu" aria-expanded={menu}>{menu ? <X /> : <Menu />}</button>
        </div>
        {menu && (
          <nav className="grid gap-1 border-t px-4 py-3 lg:hidden">
            {nav.map(([n, id]) => <button key={id} onClick={() => { setMenu(false); go(id); }} className="py-2 text-left hover:text-cyan">{n}</button>)}
          </nav>
        )}
      </header>

      {/* HERO */}
      <section id="home" className="forge-hero relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.15fr_1fr] md:py-24">
        <div className="hero-copy relative z-10 min-w-0">
          <div className="hero-eyebrow"><span className="status-dot" /> BUILD. CODE. INNOVATE.</div>
          <h1 className="hero-title mt-6 font-extrabold">WELCOME TO <span className="text-gradient block">TECH FORGE</span></h1>
          <p className="mt-6 max-w-lg text-lg font-semibold leading-relaxed text-foreground md:text-xl">Building the Future Through<br className="hidden lg:block" /> Robotics & Technology</p>
          <p className="mt-4 max-w-lg text-sm leading-7 text-muted-foreground md:text-base">Explore robotics, electronics, programming, and innovative technology projects. We also create modern, professional websites for businesses, creators, and personal brands.</p>
          <div className="hero-actions mt-8 flex flex-wrap gap-3">
            <button onClick={() => go("projects")} className="btn btn-primary">Explore Projects <ArrowUpRight className="size-4" /></button>
            <button onClick={() => setChannels(true)} className="btn btn-ghost"><Youtube className="size-4" />View Channel</button>
            <button onClick={() => order()} className="btn btn-ghost">Order a Website <ArrowUpRight className="size-4" /></button>
          </div>
          <a href={waLink()} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-cyan"><MessageCircle className="size-4 text-whatsapp" />Chat on WhatsApp <ArrowUpRight className="size-3" /></a>
        </div>
        <div className="hero-visual relative flex items-center justify-center">
          <div className="particle-field" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 23) % 100}%`, animationDelay: `${i * -0.7}s` }} />)}</div>
          <div className="orbit orbit-one" aria-hidden="true" /><div className="orbit orbit-two" aria-hidden="true" />
          <div className="logo-core"><img src="/file_000000009f0881f48eba09926dd4a2e0.png" alt="Tech Forge official logo" width={400} height={400} className="w-full rounded-full" fetchPriority="high" /></div>
          <div className="tech-label tech-label-top"><Cpu className="size-4 text-cyan" /><span>ROBOTICS & ELECTRONICS</span></div>
          <div className="tech-label tech-label-bottom"><Code2 className="size-4 text-cyan" /><span>CODE. CREATE. CONNECT.</span></div>
          <span className="visual-coordinate" aria-hidden="true">TF / SYSTEM 01</span>
        </div>
        <div className="hero-bottom md:col-span-2"><div className="flex flex-wrap gap-5 text-xs text-muted-foreground sm:gap-8">{DISCIPLINES.map(([Icon, label]) => <span key={label} className="flex items-center gap-2"><Icon className="size-4 text-cyan" />{label}</span>)}</div><button onClick={() => go("projects")} className="hidden items-center gap-3 text-xs text-muted-foreground sm:flex">EXPLORE THE FORGE <ArrowDown className="size-4 text-cyan" /></button></div>
      </section>

      <Section id="projects" title="Robotics Projects">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {allProjects.map((p, index) => {
            const ProjectIcon = [Bot, Radio, Lightbulb, SlidersHorizontal, Monitor, CircuitBoard][index] ?? CircuitBoard;
            return (
            <div key={p.title} className="project-card glass flex flex-col p-5 transition hover:-translate-y-1">
              <div className="project-visual mb-5 flex h-36 items-center justify-center rounded-xl">{p.image ? <img src={p.image} alt={p.title} className="absolute inset-0 size-full object-cover" loading="lazy" /> : <ProjectIcon className="size-12 text-cyan" strokeWidth={1.2} />}<span className="project-index">{String(index + 1).padStart(2, "0")} / TECH FORGE</span><span className="project-corner" /></div>
              <h3 className="text-lg">{p.title}</h3>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{p.desc}</p>
              <div className="my-3 flex flex-wrap gap-2">{p.tags.map((t) => <span key={t} className="rounded-full border px-2 py-0.5 text-xs text-cyan">{t}</span>)}</div>
              <button onClick={() => setProj(p)} className="btn btn-ghost !py-2 text-sm">View Details</button>
            </div>
          ); })}
        </div>
      </Section>

      <Section id="apps" title="Apps">
        <p className="mx-auto -mt-6 mb-10 max-w-2xl text-center text-muted-foreground">Android apps built by Tech Forge. Download the APK and try them on your phone.</p>
        <AppsGrid apps={apps} />
      </Section>

      <Section id="portfolio" title="Website Portfolio">
        <p className="mx-auto mb-8 max-w-2xl text-center text-muted-foreground">Explore websites developed by TECH FORGE.</p>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <article className="glass flex flex-col overflow-hidden p-5">
            <div className="mb-4 flex h-36 items-center justify-center rounded-xl bg-background/60">
              <Globe className="size-14 text-cyan" aria-hidden="true" />
            </div>
            <h3 className="text-xl font-bold">StudySnap HW</h3>
            <p className="mt-2 flex-1 text-sm text-muted-foreground">A student-focused website project. Explore it to see the experience.</p>
            <div className="mt-5">
              <a href="https://studysnaphw.vercel.app/" target="_blank" rel="noopener noreferrer" className="btn btn-primary">Visit Website</a>
            </div>
          </article>
          {ofType("portfolio").map((site) => (
            <article key={site.id} className="glass flex flex-col overflow-hidden p-5">
              <div className="mb-4 flex h-36 items-center justify-center overflow-hidden rounded-xl bg-background/60">
                {site.icon_url || site.images[0] ? <img src={site.icon_url || site.images[0]} alt={site.title} className="size-full object-cover" loading="lazy" /> : <Globe className="size-14 text-cyan" aria-hidden="true" />}
              </div>
              <h3 className="text-xl font-bold">{site.title}</h3>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{site.description}</p>
              {site.link_url && <div className="mt-5"><a href={site.link_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Visit Website</a></div>}
            </article>
          ))}
        </div>
      </Section>

      <Section id="videos" title="Videos">
        {dbVideos.length > 0 && <div className="mb-8 grid gap-6 md:grid-cols-2">{dbVideos.map((v) => <VideoCard key={v.id} video={v} />)}</div>}
        <div className="mb-6 flex justify-center gap-2">
          {(["tiktok", "youtube"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`btn !py-2 ${tab === t ? "btn-primary" : "btn-ghost"}`}>{t === "tiktok" ? "TikTok Videos" : "YouTube Videos"}</button>
          ))}
        </div>
        <div className="glass p-8 text-center">
          {videos[tab].length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">{videos[tab].map((v) => <iframe key={v} src={v} className="aspect-video w-full rounded-xl" allowFullScreen title="Tech Forge video" />)}</div>
          ) : tab === "tiktok" ? (
            <>
              <p className="mb-4 text-muted-foreground">Watch Tech Forge on TikTok — new videos are posted on our profile.</p>
              <a href={site.tiktokUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary"><Music2 className="size-4" />Visit our TikTok</a>
            </>
          ) : (
            <p className="mb-4 text-muted-foreground">Watch all our robotics and electronics videos on YouTube.</p>
          )}
          {tab === "youtube" && <a href={site.youtubeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-4"><Youtube className="size-4" />Watch on YouTube</a>}
        </div>
      </Section>

      {gallery.length > 0 && <Section id="gallery" title="Gallery"><GalleryGrid items={gallery} /></Section>}
      {files.length > 0 && <Section id="downloads" title="Downloads"><FileList items={files} /></Section>}
      {customSections.map((g) => <Section key={g.id} id={g.id} title={g.name}><CustomCards items={g.items} /></Section>)}

      <Section id="services" title="Let's Build Your Dream Website">
        <p className="mx-auto -mt-6 mb-10 max-w-2xl text-center text-muted-foreground">Get a modern, professional, and mobile-friendly website built for your business, personal brand, or project.</p>
        <div className="grid gap-6 md:grid-cols-3">
          {packages.map((p) => (
            <div key={p.id} className={`glass relative flex flex-col p-6 ${p.popular ? "glow border-cyan" : ""}`}>
              {p.popular && <span className="btn-primary absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-xs font-bold">Most Popular</span>}
              <h3 className="text-xl text-cyan">{p.name}</h3>
              <div className="my-4"><span className="text-sm text-muted-foreground">Starting at </span><span className="font-display text-4xl font-extrabold">${p.price}</span> <span className="text-sm text-muted-foreground">USD</span></div>
              <ul className="mb-6 flex-1 space-y-2 text-sm">{p.features.map((f) => <li key={f} className="flex gap-2"><Check className="size-4 shrink-0 text-cyan" />{f}</li>)}</ul>
              <button onClick={() => order(p.id)} className="btn btn-primary">Order Now</button>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-muted-foreground">Final pricing depends on your requirements. Domain, hosting, and third-party service fees may be additional.</p>
        <div className="mt-6 text-center"><a href={waLink()} target="_blank" rel="noopener noreferrer" className="btn btn-wa"><MessageCircle className="size-4" />Ask on WhatsApp</a></div>
      </Section>

      <Section id="order" title="Order Your Website">
        <form onSubmit={submit} className="glass mx-auto grid max-w-3xl gap-4 p-6 md:grid-cols-2">
          <label className="grid gap-1 text-sm">Full Name *<input name="name" required className="field" /></label>
          <label className="grid gap-1 text-sm">Email Address *<input name="email" type="email" required className="field" /></label>
          <label className="grid gap-1 text-sm">WhatsApp Number *<input name="phone" type="tel" required pattern="[+0-9 \-]{7,}" className="field" /></label>
          <label className="grid gap-1 text-sm">Business / Website Name<input name="biz" className="field" /></label>
          <label className="grid gap-1 text-sm">Website Type *
            <select name="type" required className="field" defaultValue=""><option value="" disabled>Select type</option>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
          </label>
          <label className="grid gap-1 text-sm">Selected Package *
            <select name="pkg" required className="field" value={pkg} onChange={(e) => setPkg(e.target.value)}><option value="" disabled>Select package</option>{packages.map((p) => <option key={p.id} value={p.id}>{p.name} — from ${p.price}</option>)}</select>
          </label>
          <label className="grid gap-1 text-sm md:col-span-2">Website Requirements *<textarea name="req" required rows={4} className="field" /></label>
          <label className="grid gap-1 text-sm">Preferred Colors<input name="colors" className="field" /></label>
          <label className="grid gap-1 text-sm">Budget<input name="budget" className="field" /></label>
          <label className="grid gap-1 text-sm">Preferred Completion Date<input name="date" type="date" className="field" /></label>
          <label className="grid gap-1 text-sm md:col-span-2">Additional Notes<textarea name="notes" rows={3} className="field" /></label>
          <div className="flex flex-wrap gap-3 md:col-span-2">
            <button type="submit" className="btn btn-primary">Submit Order</button>
            <a href={waLink()} target="_blank" rel="noopener noreferrer" className="btn btn-wa"><MessageCircle className="size-4" />WhatsApp Us</a>
          </div>
          {sent && <p className="rounded-xl border border-cyan p-3 text-sm text-cyan md:col-span-2">WhatsApp has opened with your order details. Please press <b>Send</b> in WhatsApp to finish placing your order.</p>}
        </form>
      </Section>

      <Section id="about" title="About Tech Forge">
        <div className="glass grid items-center gap-8 p-8 md:grid-cols-[1fr_auto]">
          <p className="text-lg text-muted-foreground">Tech Forge is a creative technology brand dedicated to robotics, electronics, programming, and digital innovation. We explore exciting projects using Arduino, ESP32, and modern technology while also helping individuals and businesses build professional websites.</p>
          <div className="grid grid-cols-2 gap-4">{[Cpu, Code2, Globe, Zap].map((I, i) => <div key={i} className="glow flex size-16 items-center justify-center rounded-2xl bg-background/60"><I className="size-8 text-cyan" /></div>)}</div>
        </div>
      </Section>

      <Section id="faq" title="FAQ">
        <div className="mx-auto max-w-3xl space-y-3">
          {FAQ.map(([q, a], i) => (
            <div key={q} className="glass">
              <button onClick={() => setFaq(faq === i ? null : i)} aria-expanded={faq === i} className="flex w-full items-center justify-between p-4 text-left font-semibold">{q}<ChevronDown className={`size-5 transition ${faq === i ? "rotate-180" : ""}`} /></button>
              {faq === i && <p className="px-4 pb-4 text-muted-foreground">{a}</p>}
            </div>
          ))}
        </div>
      </Section>

      <Section id="contact" title="Contact">
        <div className="glass flex flex-wrap justify-center gap-3 p-8">
          <a href={waLink()} target="_blank" rel="noopener noreferrer" className="btn btn-wa"><MessageCircle className="size-4" />WhatsApp</a>
          <a href={site.youtubeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost"><Youtube className="size-4" />YouTube</a>
          <TikTokButton />
          <button onClick={() => order()} className="btn btn-primary">Order Website</button>
        </div>
      </Section>

      <footer className="border-t bg-card/40">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
          <div>
            <img src="/file_000000009f0881f48eba09926dd4a2e0.png" alt="Tech Forge logo" width={64} height={64} loading="lazy" className="mb-3 size-16 rounded-full" />
            <p className="text-cyan">{site.tagline}</p>
          </div>
          <div className="grid gap-1 text-sm">
            <b>Quick Links</b>
            {nav.map(([n, id]) => <button key={id} onClick={() => go(id)} className="text-left text-muted-foreground hover:text-cyan">{n === "Projects" ? "Robotics Projects" : n === "Services" ? "Website Services" : n}</button>)}
          </div>
          <div className="grid content-start gap-1 text-sm">
            <b>Connect</b>
            <a href={site.youtubeUrl} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-cyan">YouTube</a>
            <a href={site.tiktokUrl} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-cyan">TikTok</a>
            <a href={waLink()} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-cyan">WhatsApp</a>
            <p className="mt-3 text-xs text-muted-foreground">Privacy: this site does not store your personal information. Order details are sent only through WhatsApp when you choose to send them.</p>
          </div>
        </div>
        <p className="pb-6 text-center text-xs text-muted-foreground">© 2026 Tech Forge. All rights reserved.</p>
      </footer>

      <Modal open={channels} onClose={() => setChannels(false)} title="Our Channels"><ChannelLinks /></Modal>
      <Modal open={!!proj} onClose={() => setProj(null)} title={proj?.title ?? ""}>
        {proj && <>
          {proj.images && proj.images.length > 0 && <div className="mb-4 flex gap-2 overflow-x-auto">{proj.images.map((src) => <img key={src} src={src} alt={proj.title} className="h-40 shrink-0 rounded-lg object-cover" />)}</div>}
          <p className="whitespace-pre-line text-muted-foreground">{proj.details}</p>
          <div className="mt-4 flex flex-wrap gap-2">{proj.tags.map((t) => <span key={t} className="rounded-full border px-2 py-0.5 text-xs text-cyan">{t}</span>)}</div>
          {proj.link && <a href={proj.link} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-4"><ExternalLink className="size-4" />Open link</a>}
        </>}
      </Modal>
      <WhatsAppFloat />
      <ForgeAssistant onOrder={() => order()} />
    </div>
  );
}
