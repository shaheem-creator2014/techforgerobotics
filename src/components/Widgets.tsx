import { useEffect, useRef, useState } from "react";
import { Bot, MessageCircle, Send, X, Youtube, Music2 } from "lucide-react";
import { projects, packages, site, waLink } from "@/config/site";

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) ref.current?.showModal();
  }, [open]);
  if (!open) return null;
  return (
    <dialog
      ref={ref}
      onCancel={onClose}
      className="mx-auto my-auto bg-transparent text-foreground"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="glass glow max-h-[90vh] w-full !bg-card overflow-y-auto p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg text-cyan">{title}</h3>
          <button onClick={onClose} aria-label="Close">
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function ChannelLinks() {
  return (
    <div className="grid gap-3">
      <a
        href={site.youtubeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="glass flex items-center gap-4 p-4 hover:glow"
      >
        <Youtube className="size-8 text-destructive" style={{ color: "oklch(0.63 0.24 27)" }} />
        <div>
          <div className="font-semibold">YouTube</div>
          <div className="text-sm text-muted-foreground">Visit our YouTube channel</div>
        </div>
      </a>
      <TikTokButton card />
    </div>
  );
}

export function TikTokButton({ card }: { card?: boolean }) {
  if (card)
    return (
      <a
        href={site.tiktokUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="glass flex items-center gap-4 p-4 hover:glow"
      >
        <Music2 className="size-8 text-cyan" />
        <div>
          <div className="font-semibold">TikTok</div>
          <div className="text-sm text-muted-foreground">Visit our TikTok</div>
        </div>
      </a>
    );
  return (
    <a href={site.tiktokUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
      <Music2 className="size-4" />
      TikTok
    </a>
  );
}

export function WhatsAppFloat() {
  return (
    <a
      href={waLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="btn btn-wa fixed bottom-5 right-5 z-50 size-14 !p-0 shadow-lg"
    >
      <MessageCircle className="size-7" />
    </a>
  );
}

type Msg = { from: "bot" | "user"; text: string; actions?: ("order" | "wa" | "yt" | "tt")[] };
const WELCOME =
  "Hello! Welcome to Tech Forge. I'm Forge Assistant, your automated technology helper. How can I assist you today?";
const SUGGEST = [
  "Website prices",
  "How to order?",
  "Robotics projects",
  "Contact on WhatsApp",
  "YouTube channel",
  "TikTok",
];

function reply(q: string): Msg {
  const t = q.toLowerCase();
  const has = (...k: string[]) => k.some((x) => t.includes(x));
  if (has("price", "cost", "package", "how much", "plan"))
    return {
      from: "bot",
      text:
        "Our website packages (starting prices, USD):\n" +
        packages.map((p) => `• ${p.name} — $${p.price}: ${p.features.join(", ")}`).join("\n") +
        "\nFinal pricing depends on your requirements.",
      actions: ["order"],
    };
  if (has("order", "buy", "hire", "build my"))
    return {
      from: "bot",
      text: "To order, fill in the website order form. Your details are sent to Tech Forge via WhatsApp — just press Send in WhatsApp to finish.",
      actions: ["order", "wa"],
    };
  if (has("whatsapp", "contact", "phone", "talk", "reach"))
    return {
      from: "bot",
      text: "You can contact Tech Forge directly on WhatsApp: +94 77 647 1681.",
      actions: ["wa"],
    };
  if (has("youtube", "video", "watch"))
    return {
      from: "bot",
      text: "Watch Tech Forge projects on YouTube: @techforge.26",
      actions: ["yt"],
    };
  if (has("tiktok"))
    return { from: "bot", text: "Follow Tech Forge on TikTok: @tech.forge26", actions: ["tt"] };
  if (has("robot", "project", "arduino", "esp32", "led", "oled", "electronic"))
    return {
      from: "bot",
      text: "Tech Forge builds robotics & electronics projects like an ESP32 Traffic Light System, Arduino Knight Rider LEDs, an RGB LED Controller and OLED display projects. Check the Projects section!",
    };
  if (has("website", "web", "develop"))
    return {
      from: "bot",
      text: "We build modern, mobile-friendly websites for businesses, creators and personal brands — Basic, Business and Premium packages available.",
      actions: ["order"],
    };
  if (has("tech forge", "who", "about", "what is"))
    return {
      from: "bot",
      text: "Tech Forge is a creative technology brand dedicated to robotics, electronics, programming and website development.",
    };
  if (has("hi", "hello", "hey"))
    return {
      from: "bot",
      text: "Hi there! Ask me about prices, ordering, projects or how to contact us.",
    };
  return {
    from: "bot",
    text: "I'm not sure about that yet. You can contact Tech Forge directly on WhatsApp for more information.",
    actions: ["wa"],
  };
}

export function ForgeAssistant({
  onAI,
  onOrder,
  command,
}: {
  onAI?: () => void;
  command?: (s: string) => string | undefined;
  onOrder: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "bot", text: WELCOME }]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, typing]);

  const [voice, A] = useState(false);
  function listen() {
    const api = window as unknown as Record<
      string,
      new () => {
        start(): void;
        onresult: (e: { results: { transcript: string }[][] }) => void;
        onerror: () => void;
      }
    >;
    const Speech = api["SpeechRecognition"] || api["webkitSpeechRecognition"];
    const fail = () =>
      setMsgs((m) => [...m, { from: "bot", text: "Speech unavailable. Type a command instead." }]);
    if (!Speech) return fail();
    const mic = new Speech();
    mic.onerror = fail;
    mic.onresult = (e) => send(e.results[0]![0]!.transcript, true);
    try {
      mic.start();
    } catch {
      fail();
    }
  }
  const send = (text: string, spoken = false) => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { from: "user", text }]);
    setInput("");
    const v = text.toLowerCase(),
      action = command?.(v);
    const knowledge = [
      [
        "pwm",
        "Pulse width modulation varies the on time of a repeating signal to adjust average power.",
      ],
      ["gpio", "GPIO pins read or drive logic signals. ESP32 pins use 3.3 V logic."],
      [
        "servo",
        "A hobby servo reads repeated pulses to set a shaft angle. Use a suitable separate supply and common ground.",
      ],
      ["resistor", "A resistor limits current. Try the LED resistor calculator in Toolbox."],
      ["ultrasonic", "Multiply echo time by the speed of sound and divide by two for distance."],
    ].find(([key]) => v.includes(key!));
    const answer =
      action ||
      knowledge?.[1] ||
      projects
        .slice(0, 5)
        .find((p) => p.title.split(" ").some((w) => w.length > 4 && v.includes(w.toLowerCase())))
        ?.details;
    const response: Msg = answer ? { from: "bot", text: answer } : reply(text);
    if ((spoken || voice) && window.speechSynthesis)
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(response.text));
    if (action) setOpen(false);
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, response]);
    }, 700);
  };

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        aria-label="Open Forge Assistant"
        className="btn btn-primary fixed bottom-24 right-5 z-50 size-14 !p-0"
      >
        {open ? <X /> : <Bot className="size-7" />}
      </button>
      {open && (
        <div className="glass glow fixed bottom-40 right-3 z-50 flex h-[28rem] max-h-[calc(100dvh-11rem)] w-[calc(100vw-1.5rem)] max-w-sm flex-col overflow-hidden !bg-card">
          <div className="border-b p-3">
            <div className="flex items-center gap-2 font-display text-cyan">
              <Bot className="size-5" />
              TechForge JARVIS
              {onAI && (
                <button
                  className="btn btn-primary ml-auto !py-1"
                  onClick={() => {
                    setOpen(false);
                    onAI();
                  }}
                >
                  Ask AI
                </button>
              )}
            </div>
            <div className="text-xs text-muted-foreground">
              Rule-based · Try “Open Robotics Lab”
            </div>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-3 text-sm">
            {msgs.map((m, i) => (
              <div key={i} className={m.from === "user" ? "text-right" : ""}>
                <div
                  className={`inline-block max-w-[85%] whitespace-pre-line rounded-2xl px-3 py-2 text-left ${m.from === "user" ? "bg-primary text-primary-foreground" : "bg-background/60"}`}
                >
                  {m.text}
                </div>
                {m.actions && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {m.actions.includes("order") && (
                      <button
                        className="btn btn-primary !px-3 !py-1 text-xs"
                        onClick={() => {
                          setOpen(false);
                          onOrder();
                        }}
                      >
                        Order Website
                      </button>
                    )}
                    {m.actions.includes("wa") && (
                      <a
                        className="btn btn-wa !px-3 !py-1 text-xs"
                        href={waLink()}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        WhatsApp
                      </a>
                    )}
                    {m.actions.includes("yt") && (
                      <a
                        className="btn btn-ghost !px-3 !py-1 text-xs"
                        href={site.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        YouTube
                      </a>
                    )}
                    {m.actions.includes("tt") && (
                      <a
                        className="btn btn-ghost !px-3 !py-1 text-xs"
                        href={site.tiktokUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        TikTok
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}
            {typing && (
              <div className="inline-block animate-pulse rounded-2xl bg-background/60 px-3 py-2">
                •••
              </div>
            )}
            <div ref={end} />
          </div>
          <div className="flex gap-1 overflow-x-auto px-3 pb-2">
            {SUGGEST.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="shrink-0 rounded-full border px-2 py-1 text-xs text-cyan"
              >
                {s}
              </button>
            ))}
          </div>
          <form
            className="flex gap-2 border-t p-3"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <button type="button" onClick={listen}>
              Mic
            </button>
            <button type="button" aria-pressed={voice} onClick={() => A(!voice)}>
              Voice {voice ? "on" : "off"}
            </button>
            <input
              className="field min-w-0"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a question..."
              aria-label="Message"
            />
            <button className="btn btn-primary !p-3" aria-label="Send">
              <Send className="size-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
