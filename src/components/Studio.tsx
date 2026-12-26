import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { cpp } from "@codemirror/lang-cpp";
import { useEffect, useState, useRef } from "react";
import { blink } from "@/lib/guides";
const templates = [
  `# Ultrasonic round-trip time
for distance in [5, 20, 100]:
    echo = 2 * distance / 0.0343
    print(distance, "cm", round(echo), "us")`,
  `from machine import Pin
from time import sleep
led = Pin(25, Pin.OUT)
while True:
    led.value(1)
    sleep(1)
    led.value(0)
    sleep(1)`,
  blink,
];
export default function Studio() {
  const [lang, L] = useState(0),
    [log, O] = useState("Ready"),
    [code, C] = useState(() => localStorage["tf0"] ?? templates[0]),
    [full, F] = useState(false),
    [busy, B] = useState(false);
  const w = useRef<Worker | null>(null);
  function stop(msg: string) {
    w.current?.terminate();
    O(msg);
    B(false);
  }
  useEffect(() => () => w.current?.terminate(), []);
  function change(s: string) {
    C(s);
    localStorage["tf" + lang] = s;
  }
  function run() {
    B(true);
    O("Loading Python…");
    const worker = (w.current = new Worker("/python.js"));
    worker.onmessage = (e) => stop(String(e.data));
    worker.onerror = () => stop("Could not run Python. Check your connection.");
    worker.postMessage(code);
  }
  return (
    <div className={"bench " + (full ? "expanded" : "")}>
      <select
        aria-label="Language"
        value={lang}
        onChange={(e) => {
          const i = +e.target.value;
          stop("Ready");
          L(i);
          C(localStorage["tf" + i] ?? templates[i]);
        }}
      >
        {["Python", "MicroPython", "Arduino"].map((v, i) => (
          <option key={v} value={i}>
            {v}
          </option>
        ))}
      </select>
      <CodeMirror
        theme="dark"
        height={full ? "55vh" : "32vh"}
        extensions={[lang === 2 ? cpp() : python()]}
        value={code}
        onChange={change}
      />
      <div className="flex flex-wrap">
        {!lang && (
          <button className="btn btn-primary" onClick={() => (busy ? stop("Stopped") : run())}>
            {busy ? "Stop" : "Run Python"}
          </button>
        )}
        <button
          className="btn"
          onClick={() =>
            navigator.clipboard
              ?.writeText(code)
              .then(() => O("Copied"))
              .catch(() => prompt("Copy", code)) ?? prompt("Copy", code)
          }
        >
          Copy
        </button>
        <a
          className="btn"
          download={lang === 2 ? "example.ino" : "example.py"}
          href={"data:text/plain," + encodeURIComponent(code)}
        >
          Download
        </a>
        <button className="btn" onClick={() => change(templates[lang]!)}>
          Reset code
        </button>
        <button className="btn" onClick={() => F(!full)}>
          {full ? "Restore" : "Full screen"}
        </button>
      </div>
      {lang ? "Edit only · requires hardware" : "Pyodide · only run trusted code"}
      <pre aria-live="polite" className="screen">
        {log}
      </pre>
    </div>
  );
}
