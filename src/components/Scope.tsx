import { useState, useRef, useEffect } from "react";
import { sample } from "@/lib/instruments";
type Port = {
  open: (config: { baudRate: number }) => Promise<void>;
  close: () => Promise<void>;
  readable: ReadableStream<Uint8Array>;
};
type Point = { t: number; v: number };
export default function Scope() {
  const api = (navigator as Navigator & { serial?: { requestPort: () => Promise<Port> } }).serial;
  const [points, S] = useState<Point[]>([]),
    [mode, M] = useState("Idle"),
    [baud, B] = useState(115200),
    [note, N] = useState("");
  const cancel = useRef(() => {});
  useEffect(() => () => cancel.current(), []);
  function start(demo: boolean) {
    const buffer: Point[] = [];
    let reader: ReadableStreamDefaultReader<Uint8Array> | undefined,
      closed = false;
    const clock = performance.now();
    S([]);
    N("");
    M(demo ? "Demo" : "Connecting");
    const id = setInterval(() => {
      const t = Math.round(performance.now() - clock);
      if (demo) buffer.push({ t, v: Math.sin(t / 340) * 2 + Math.cos(t / 70) * 0.35 });
      if (buffer.length > 1000) buffer.splice(0, buffer.length - 1000);
      if (buffer.length) S(buffer.slice());
    }, 80);
    cancel.current = () => {
      closed = true;
      clearInterval(id);
      void reader?.cancel().catch(() => {});
      M("Idle");
    };
    if (demo) return;
    async function connect() {
      let port: Port | undefined;
      try {
        if (!api) return;
        port = await api.requestPort();
        if (closed) return;
        await port.open({ baudRate: baud });
        if (closed) return;
        M("USB live");
        reader = port.readable.getReader();
        const decoder = new TextDecoder();
        let pending = "";
        while (!closed) {
          const { value, done } = await reader.read();
          if (done) break;
          const lines = (pending + decoder.decode(value, { stream: true })).split("\n");
          pending = (lines.pop() || "").slice(-256);
          for (const line of lines) {
            const v = sample(line);
            if (v !== null) buffer.push({ v, t: Math.round(performance.now() - clock) });
          }
          if (buffer.length > 1000) buffer.splice(0, buffer.length - 1000);
        }
      } catch {
        if (!closed)
          N(
            "Connection cancelled or unavailable. Check the cable and close other serial monitors.",
          );
      } finally {
        reader?.releaseLock();
        await port?.close().catch(() => {});
        if (!closed) {
          clearInterval(id);
          S(buffer.slice());
          M("Idle");
        }
      }
    }
    void connect();
  }
  const values = points.slice(-180).map((p) => p.v);
  const min = values.length ? Math.min(...values) : 0,
    max = values.length ? Math.max(...values) : 0;
  return (
    <div className="bench">
      <p>
        Stream one number per line from an ESP32 or Arduino. USB access is read-only. Opening a
        serial port may reset your board.
      </p>
      <label>
        Baud rate
        <select disabled={mode !== "Idle"} value={baud} onChange={(e) => B(Number(e.target.value))}>
          {[9600, 19200, 38400, 57600, 115200, 230400].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <div className="flex flex-wrap gap-2">
        {mode === "Idle" ? (
          <>
            {api && (
              <button className="btn btn-primary" onClick={() => start(false)}>
                Connect USB
              </button>
            )}
            <button className="btn btn-ghost" onClick={() => start(true)}>
              Run demo
            </button>
          </>
        ) : (
          <button className="btn btn-primary" onClick={() => cancel.current()}>
            Stop
          </button>
        )}
      </div>
      {!api && (
        <small>
          USB needs a Web Serial browser such as desktop Chrome or Edge. Demo mode works here.
        </small>
      )}
      <p role="status">
        {note || mode} · {points.length} samples
      </p>
      <svg
        className="instrument"
        viewBox="0 0 600 200"
        aria-label="Latest 180 readings by sample index"
      >
        <polyline
          stroke="#4aeeff"
          strokeWidth="3"
          fill="none"
          points={values
            .map((v, i) =>
              [
                10 + (i * 580) / 179,
                max === min ? 100 : 185 - (170 * (v - min)) / (max - min),
              ].join(","),
            )
            .join(" ")}
        />
      </svg>
      {!!points.length && (
        <>
          <output>
            Latest {values.at(-1)?.toPrecision(5)} · Min {min.toPrecision(4)} · Max{" "}
            {max.toPrecision(4)}
          </output>
          <a
            className="btn btn-ghost"
            download="telemetry.csv"
            href={
              "data:text/csv," +
              encodeURIComponent(
                ["elapsed_ms,value", ...points.map((p) => p.t + "," + p.v)].join("\n"),
              )
            }
          >
            Export CSV
          </a>
        </>
      )}
      <small>
        Chart statistics cover 180 readings. CSV keeps the latest 1,000 samples in this tab.
      </small>
      <details>
        <summary>ESP32 example · serial test signal</summary>
        <pre className="overflow-auto">{`void setup() { Serial.begin(115200); }
void loop() {
  Serial.println(sin(millis() / 500.0));
  delay(50);
}`}</pre>
      </details>
    </div>
  );
}
