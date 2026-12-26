export function solve(x: number, y: number, flip: boolean) {
  const angle = Math.atan2(y, x);
  const elbow =
    Math.acos(Math.min(1, Math.max(-1, (x * x + y * y - 10000 - 6400) / 16000))) * (flip ? -1 : 1);
  const shoulder = angle - Math.atan2(80 * Math.sin(elbow), 100 + 80 * Math.cos(elbow));
  const a = 100 * Math.cos(shoulder),
    b = 100 * Math.sin(shoulder);
  return {
    a,
    b,
    shoulder,
    elbow,
    u: a + 80 * Math.cos(shoulder + elbow),
    v: b + 80 * Math.sin(shoulder + elbow),
  };
}
export function sample(line: string) {
  const s = line.trim();
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) && Math.abs(n) <= 1e30 ? n : null;
}
export function sketch(pins: number[], delay: number) {
  return `// ESP32 DevKit · active-high LEDs with individual series resistors
const int pins[] = {${pins.join(", ")}};
void setup() {
  for (int pin : pins) pinMode(pin, OUTPUT);
}
void loop() {
  for (int pin : pins) {
    digitalWrite(pin, HIGH);
    delay(${delay});
    digitalWrite(pin, LOW);
  }
}
`;
}
