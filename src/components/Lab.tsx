import { useEffect, useState } from "react";
const demos = [
  [
    "LED",
    "Brightness %",
    100,
    "D9 → 330 Ω → anode, cathode → GND. PWM changes perceived brightness.",
  ],
  [
    "RGB LED",
    "Red",
    255,
    "D9, D10, D11 → separate 330 Ω resistors → R, G, B. Common cathode → GND.",
  ],
  [
    "Ultrasonic",
    "Distance cm",
    400,
    "HC-SR04 on 5 V Uno · TRIG D7, ECHO D8, 5V and GND. Sound travels out and back.",
  ],
  [
    "Servo",
    "Angle °",
    180,
    "D9 → signal. Use a regulated external servo supply and common ground.",
  ],
  [
    "Traffic lights",
    "Phase seconds",
    10,
    "D2, D3, D4 → separate 330 Ω resistors → red, amber, green LEDs → GND.",
  ],
  [
    "OLED",
    "Text",
    0,
    "SSD1306 on Uno · SDA A4, SCL A5, GND and rated supply. Use a 5 V compatible module.",
  ],
  [
    "Buzzer",
    "Frequency Hz",
    2000,
    "D9 → 330 Ω → passive piezo → GND. Press Play for a short tone.",
  ],
  [
    "Temperature",
    "Temperature °C",
    100,
    "TMP36 → 5 V, OUT to A0, GND. Output increases 10 mV per °C.",
  ],
] as const;
export default function Lab() {
  const [i, I] = useState(0),
    [board, B] = useState("Arduino Uno"),
    [pin, P] = useState("GND"),
    [ports, W] = useState<number[]>([]),
    [run, R] = useState(true),
    [tick, T] = useState(0),
    [v, V] = useState(50),
    [g, G] = useState(180),
    [b, H] = useState(245),
    [msg, M] = useState("Tech Forge");
  const [, field, max, notes] = demos[i]!;
  const uno = board === "Arduino Uno",
    n = +pin.replace(/\D/g, "");
  useEffect(() => {
    if (run && i === 4) {
      const t = setInterval(() => T((k) => (k + 1) % 3), v * 1000);
      return () => clearInterval(t);
    }
    return undefined;
  }, [run, i, v]);
  function reset(j: number) {
    I(j);
    V(j === 4 ? 2 : j === 6 ? 440 : 50);
    G(180);
    H(245);
    T(0);
    M("Tech Forge");
    R(true);
    W([]);
  }
  const color = i ? "rgb(" + [v, g, b] + ")" : "rgba(0,220,255," + v / 100 + ")";
  return (
    <div className="bench">
      <p>
        Illustrative circuit models · no firmware emulation. Wiring examples use an Arduino Uno.
      </p>
      <select aria-label="Simulation" value={i} onChange={(e) => reset(+e.target.value)}>
        {demos.map(([name], k) => (
          <option key={name} value={k}>
            {name}
          </option>
        ))}
      </select>
      <div className="screen">
        {!run ? (
          "Stopped"
        ) : i < 2 ? (
          <span
            style={{
              background: color,
              boxShadow: "0 0 45px " + color,
              width: 65,
              height: 65,
              borderRadius: "50%",
            }}
          />
        ) : i === 2 ? (
          "Echo " + ((v * 2) / 0.0343).toFixed(1) + " µs"
        ) : i === 3 ? (
          <span style={{ transform: "rotate(" + (v - 90) + "deg)", fontSize: 44 }}>➜</span>
        ) : i === 4 ? (
          ["🔴 Stop", "🟢 Go", "🟡 Wait"][tick]
        ) : i === 5 ? (
          msg
        ) : i === 6 ? (
          <button
            onClick={() => {
              if (!window.AudioContext) return alert("Audio unavailable");
              const c = new AudioContext(),
                o = c.createOscillator(),
                gain = c.createGain();
              gain.gain.value = 0.04;
              o.frequency.value = v;
              o.connect(gain).connect(c.destination);
              o.onended = () => void c.close();
              o.start();
              o.stop(c.currentTime + 0.3);
            }}
          >
            ▶ Play {v} Hz
          </button>
        ) : (
          ((500 + 10 * v) / 1000).toFixed(2) + " V"
        )}
      </div>
      {i === 5 ? (
        <input
          aria-label="OLED text"
          value={msg}
          maxLength={24}
          onChange={(e) => M(e.target.value)}
        />
      ) : (
        <label>
          {field} · {v}
          <input
            type="range"
            min={i === 4 ? 1 : i === 6 ? 50 : i === 2 ? 2 : 0}
            max={max}
            value={v}
            onChange={(e) => V(+e.target.value)}
          />
        </label>
      )}
      {i === 1 && (
        <>
          <label>
            Green · {g}
            <input type="range" max="255" value={g} onChange={(e) => G(+e.target.value)} />
          </label>
          <label>
            Blue · {b}
            <input type="range" max="255" value={b} onChange={(e) => H(+e.target.value)} />
          </label>
        </>
      )}
      <div>
        <button className="btn btn-primary" onClick={() => R(!run)}>
          {run ? "Stop" : "Start"}
        </button>
        <button className="btn btn-ghost" onClick={() => reset(i)}>
          Reset
        </button>
      </div>
      {notes}
      <details>
        <summary>Pin explorer</summary>
        <select
          aria-label="Board"
          value={board}
          onChange={(e) => {
            B(e.target.value);
            P("GND");
          }}
        >
          <option>Arduino Uno</option>
          <option>ESP32 WROOM</option>
        </select>
        <div className="flex flex-wrap gap-1">
          {[
            "GND",
            "3V3",
            ...(uno
              ? [
                  "5V",
                  ...Array.from({ length: 14 }, (_, k) => "D" + k),
                  ..."012345".split("").map((k) => "A" + k),
                ]
              : [
                  0, 1, 2, 3, 4, 5, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33,
                  34, 35, 36, 39,
                ].map((k) => "GPIO" + k)),
          ].map((k) => (
            <button className="border p-2" key={k} onClick={() => P(k)}>
              {k}
            </button>
          ))}
        </div>
        <output>
          {pin} ·{" "}
          {pin === "GND"
            ? "common ground"
            : pin.includes("V")
              ? "power rail"
              : uno
                ? pin.startsWith("A")
                  ? "Analog input " + (n === 4 ? "SDA" : n === 5 ? "SCL" : "")
                  : "5 V digital " + ([3, 5, 6, 9, 10, 11].includes(n) ? "PWM" : "")
                : n >= 34
                  ? "3.3 V input only"
                  : "3.3 V digital " +
                    (n === 21
                      ? "SDA"
                      : n === 22
                        ? "SCL"
                        : [0, 2, 5, 12, 15].includes(n)
                          ? "boot strap pin"
                          : "")}
        </output>
      </details>
      <details>
        <summary>Virtual breadboard</summary>Tap two holes to bridge strips. Each vertical group of
        five is connected. Tap Clear to remove jumpers.
        <div className="grid grid-cols-8 gap-1 bg-slate-300 p-2">
          {Array.from({ length: 80 }, (_, k) => (
            <button
              key={k}
              aria-label={"Hole " + k}
              className="text-black"
              style={{
                marginTop: k >= 40 && k < 48 ? 14 : 0,
                background: ports.includes(k) ? "#32daff" : "white",
              }}
              onClick={() => W([...ports, k])}
            >
              {ports.includes(k) ? Math.floor(ports.indexOf(k) / 2) + 1 : "•"}
            </button>
          ))}
        </div>
        {ports.map((k, j) =>
          j % 2 ? (
            <p key={j}>
              Wire {(j + 1) / 2} · strip{" "}
              {Math.floor(ports[j - 1]! / 40) * 8 + (ports[j - 1]! % 8) + 1} ↔{" "}
              {Math.floor(k / 40) * 8 + (k % 8) + 1}
            </p>
          ) : null,
        )}
        <button className="btn" onClick={() => W([])}>
          Clear
        </button>
      </details>
    </div>
  );
}
