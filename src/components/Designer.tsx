import { useState, useEffect } from "react";
import { sketch } from "@/lib/instruments";
const pins = [25, 26, 27, 32];
const colors = ["#ff597a", "#ffd44c", "#51ffaf", "#42ceff"];
export default function Designer() {
  const [links, L] = useState<number[]>(() => {
    try {
      const data = JSON.parse(localStorage.getItem("forge-led") || "null");
      if (
        Array.isArray(data) &&
        data.length === 4 &&
        data.every((v) => v === 0 || pins.includes(v))
      )
        return data;
    } catch {}
    return [25, 26, 27, 0];
  });
  const [pin, P] = useState(32),
    [delay, D] = useState(450),
    [run, R] = useState(false),
    [tick, T] = useState(0);
  const active = links.filter(Boolean);
  useEffect(() => {
    try {
      localStorage.setItem("forge-led", JSON.stringify(links));
    } catch {}
  }, [links]);
  useEffect(() => {
    if (!run) return;
    const id = setInterval(() => T((t) => t + 1), delay);
    return () => clearInterval(id);
  }, [run, delay]);
  function wire(i: number, n: number) {
    R(false);
    T(0);
    L(links.map((old, k) => (k === i ? (old === n ? 0 : n) : old === n ? 0 : old)));
  }
  const code = sketch(active, delay);
  return (
    <div className="bench">
      <p>
        ESP32 DevKit · Drag a GPIO to an LED, or select a pin and tap a channel. Repeat to
        disconnect. Each pin drives one LED.
      </p>
      <div className="wiring">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {links.map((p, i) =>
            p ? (
              <path
                key={i}
                d={`M16 ${pins.indexOf(p) * 25 + 12.5} C53 ${pins.indexOf(p) * 25 + 12.5} 47 ${i * 25 + 12.5} 84 ${i * 25 + 12.5}`}
                stroke={colors[i]}
                fill="none"
                vectorEffect="non-scaling-stroke"
                strokeWidth="3"
              />
            ) : null,
          )}
        </svg>
        {pins.map((n, i) => (
          <div className="flex justify-between items-center relative" key={n}>
            <button
              draggable
              onDragStart={(e) => {
                P(n);
                e.dataTransfer.setData("text/plain", String(n));
              }}
              aria-pressed={pin === n}
              onClick={() => P(n)}
            >
              GPIO {n}
            </button>
            <button
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const p = Number(e.dataTransfer.getData("text/plain"));
                if (pins.includes(p)) wire(i, p);
              }}
              onClick={() => wire(i, pin)}
              style={{
                color: colors[i],
                boxShadow:
                  run && active[tick % active.length] === links[i] ? "0 0 24px currentColor" : "",
              }}
            >
              ● LED {i + 1}
            </button>
          </div>
        ))}
      </div>
      <label>
        Step · {delay} ms
        <input
          type="range"
          min="100"
          max="1500"
          step="50"
          value={delay}
          onChange={(e) => D(+e.target.value)}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <button
          className="btn btn-primary"
          disabled={!active.length}
          onClick={() => {
            T(0);
            R(!run);
          }}
        >
          {run ? "Stop" : "Simulate"}
        </button>
        <button
          className="btn btn-ghost"
          onClick={() => {
            R(false);
            L([0, 0, 0, 0]);
          }}
        >
          Clear wiring
        </button>
        {!!active.length && (
          <a
            className="btn btn-ghost"
            download="ForgeLED.ino"
            href={"data:text/plain;charset=utf-8," + encodeURIComponent(code)}
          >
            Download .ino
          </a>
        )}
      </div>
      {links.map((p, i) =>
        p ? (
          <p key={i}>
            GPIO {p} → 330 Ω → LED {i + 1} anode · cathode → GND
          </p>
        ) : null,
      )}
      {!!active.length && (
        <details>
          <summary>Arduino sketch</summary>
          <pre className="overflow-auto">{code}</pre>
        </details>
      )}
      <small>
        Sequence preview only. Check your board pinout and disconnect power before wiring.
      </small>
    </div>
  );
}
