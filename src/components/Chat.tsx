import { useEffect, useRef, useState } from "react";
import { Wllama } from "@wllama/wllama";
type Message = { role: "user" | "assistant"; content: string };
const models = [
  ["0.6", "Fast · 397 MB"],
  ["1.7", "Balanced · 1.11 GB"],
  ["4", "Quality · 2.5 GB · high memory"],
];
export default function Chat() {
  const [size, choose] = useState("1.7"),
    [input, edit] = useState(""),
    [log, setLog] = useState<Message[]>([]),
    [busy, work] = useState(false),
    [status, report] = useState(""),
    [ready, loaded] = useState(false);
  const [quota, setQuota] = useState(Infinity);
  useEffect(() => {
    navigator.storage
      ?.estimate?.()
      .then(({ quota }) => {
        if (!quota || task.current || engine.current) return;
        setQuota(quota);
        if (quota < 1200000000) choose("0.6");
      })
      .catch(() => {});
  }, []);
  const engine = useRef<Wllama | null>(null),
    task = useRef<AbortController | null>(null),
    feed = useRef<HTMLDivElement>(null);
  useEffect(
    () => () => {
      task.current?.abort();
      void engine.current?.exit().catch(() => {});
      engine.current = null;
    },
    [],
  );
  useEffect(() => {
    const el = feed.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [log]);
  async function ask() {
    const text = input.trim();
    if (!text || busy) return;
    const controller = new AbortController();
    task.current = controller;
    const { signal } = controller;
    work(true);
    let answer = "";
    const next: Message[] = [...log, { role: "user", content: text }];
    try {
      if (!engine.current) {
        report("Preparing local AI…");
        const ai = new Wllama({ default: location.origin + "/runtime/wllama.wasm" });
        engine.current = ai;
        const name = "Qwen3-" + size + "B";
        await ai.loadModelFromUrl(
          "https://huggingface.co/unsloth/" + name + "-GGUF/resolve/main/" + name + "-Q4_K_M.gguf",
          {
            signal,
            n_ctx: 4096,
            n_threads: 1,
            progressCallback: ({ loaded, total }) =>
              report(
                loaded >= total
                  ? "Starting model…"
                  : "Downloading · " + Math.floor((100 * loaded) / total) + "%",
              ),
          },
        );
        signal.throwIfAborted();
        loaded(true);
      }
      report("Thinking…");
      edit("");
      setLog(next);
      const history = next.slice(-7);
      while (
        history.length > 1 &&
        history.reduce((sum, m) => sum + new TextEncoder().encode(m.content).length, 0) > 3000
      )
        history.splice(0, 2);
      const stream = await engine.current.createChatCompletion({
        messages: [
          {
            role: "system",
            content:
              "You are a helpful general-purpose assistant. Answer directly in the user's language. Be accurate and concise. Admit uncertainty. You have no live web access.",
          },
          ...history,
        ],
        stream: true,
        abortSignal: signal,
        max_tokens: 640,
        temperature: 0.3,
        top_p: 0.8,
        top_k: 20,
        chat_template_kwargs: { enable_thinking: false },
      });
      for await (const chunk of stream) {
        if (signal.aborted) break;
        const delta = chunk.choices[0]?.delta.content;
        if (delta) {
          answer += delta;
          report("Generating…");
          setLog([...next, { role: "assistant", content: answer }]);
        }
      }
      if (!answer) throw Error("No response");
      report(signal.aborted ? "Stopped" : "");
    } catch (error) {
      if (!signal.aborted) console.warn("Local inference failed", error);
      if (!answer) {
        edit(text);
        setLog(log);
      }
      report(
        signal.aborted
          ? "Stopped"
          : String(error).includes("QuotaExceeded")
            ? "Browser storage is full. Free space or open a regular browser window and retry."
            : "Unable to run this model. Check your network, browser storage and available memory. Try Fast in desktop Chrome.",
      );
      const old = engine.current;
      engine.current = null;
      loaded(false);
      await old?.exit().catch(() => {});
    } finally {
      task.current = null;
      work(false);
    }
  }
  return (
    <div className="bench">
      <div className="flex items-center justify-between gap-2">
        <strong className="text-cyan">Qwen3 · {ready ? "On device" : "Local AI"}</strong>
        <button
          className="btn btn-ghost !py-1"
          disabled={busy}
          onClick={() => {
            setLog([]);
            edit("");
            report("");
          }}
        >
          New chat
        </button>
      </div>
      {!ready && (
        <>
          <label>
            Choose your model
            <select value={size} disabled={busy} onChange={(e) => choose(e.target.value)}>
              {models.map(([id, title]) => (
                <option
                  key={id}
                  value={id}
                  disabled={id === "4" ? quota < 2700000000 : id === "1.7" && quota < 1200000000}
                >
                  Qwen3 {id}B · {title}
                </option>
              ))}
            </select>
          </label>
          <p className="text-sm text-muted-foreground">
            {quota < 1200000000 && "Limited browser storage detected. Fast selected. "}First send
            downloads the model from Hugging Face. Use Wi-Fi. Your prompts stay on this device.
            Speed depends on hardware. Closing chat clears messages and unloads the model.
          </p>
        </>
      )}
      <div ref={feed} className="max-h-[38dvh] overflow-y-auto space-y-3" role="log">
        {!log.length && !busy && (
          <div className="flex flex-wrap gap-2">
            {["Why is the sky blue?", "Plan a week of math practice", "Explain Python loops"].map(
              (s) => (
                <button key={s} className="btn btn-ghost !py-2" onClick={() => edit(s)}>
                  {s}
                </button>
              ),
            )}
          </div>
        )}
        {log.map((m, i) => (
          <div key={i} className="glass p-3 whitespace-pre-wrap [overflow-wrap:anywhere]">
            <b className="block text-cyan text-xs mb-2">{m.role === "user" ? "YOU" : "QWEN3"}</b>
            {m.content}
          </div>
        ))}
      </div>
      {status && (
        <p role="status" className="text-cyan">
          {status}
        </p>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void ask();
        }}
      >
        <textarea
          className="field"
          rows={3}
          aria-label="Ask anything"
          placeholder="Ask anything…"
          value={input}
          maxLength={750}
          disabled={busy}
          onChange={(e) => edit(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              void ask();
            }
          }}
        />
        <div className="flex items-center justify-between gap-3 mt-2">
          <small>Uses recent messages. No live web access. Verify important answers.</small>
          {busy ? (
            <button type="button" className="btn btn-ghost" onClick={() => task.current?.abort()}>
              Stop
            </button>
          ) : (
            <button disabled={!input.trim()} className="btn btn-primary shrink-0">
              {ready ? "Send" : "Load & send"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
