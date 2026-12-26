import { tools } from "@/lib/calculators";
import { useState } from "react";
const colors = "Black Brown Red Orange Yellow Green Blue Violet Gray White".split(" ");
export default function Tools() {
  const [i, I] = useState(0),
    [values, V] = useState(["1", "0", "4", "0"]);
  const [, fields, formula, calc, unit] = tools[i]!,
    v = values.map(Number),
    [a = 0, b = 0] = v;
  const result = calc(...v);
  const fmt = (x: number) => Number(x.toPrecision(7));
  return (
    <div className="bench">
      <select
        aria-label="Calculator"
        value={i}
        onChange={(e) => {
          I(+e.target.value);
          V(+e.target.value === 7 ? ["2", "5", "0", "0"] : ["5", "2", "4", "0"]);
          if (!+e.target.value) V(["1", "0", "4", "0"]);
        }}
      >
        {tools.map(([name], j) => (
          <option key={name} value={j}>
            {name}
          </option>
        ))}
      </select>
      {fields.split(",").map((f, j) => {
        const choices =
          i === 0
            ? j === 3
              ? ["Gold ±5%", "Silver ±10%"]
              : j === 2
                ? ["Silver", "Gold", ...colors]
                : colors
            : i === 9 && j
              ? ["nano", "micro", "milli", "base", "kilo", "mega", "giga"]
              : null;
        function change(s: string) {
          V(values.map((t, k) => (k === j ? s : t)));
        }
        return (
          <label key={f}>
            {f}
            {choices ? (
              <select value={values[j]} onChange={(e) => change(e.target.value)}>
                {choices.map((n, k) => (
                  <option key={n} disabled={!i && !j && !k} value={k}>
                    {n}
                  </option>
                ))}
              </select>
            ) : (
              <input type="number" value={values[j]} onChange={(e) => change(e.target.value)} />
            )}
          </label>
        );
      })}
      <p>{formula}</p>
      <output>
        {values.includes("") || v.some((n) => n < 0) || !Number.isFinite(result) ? (
          "Check input range and nonzero divisors"
        ) : (
          <>
            {i === 6 ? "Series " : ""}
            {fmt(result)} {unit}{" "}
            {!i
              ? v[3]
                ? "±10%"
                : "±5%"
              : i === 6
                ? " · Parallel " + fmt(a + b ? (a * b) / (a + b) : 0) + " Ω"
                : ""}
          </>
        )}
      </output>
    </div>
  );
}
