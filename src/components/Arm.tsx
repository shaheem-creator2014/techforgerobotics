import { useState } from "react";
import { solve } from "@/lib/instruments";
export default function Arm() {
  const [x, X] = useState(105),
    [y, Y] = useState(80),
    [flip, F] = useState(true);
  const { a, b, u, v, shoulder, elbow } = solve(x, y, flip);
  const deg = (r: number) => ((r * 180) / Math.PI).toFixed(1) + "°";
  const clamp = (n: number) => Math.max(-180, Math.min(180, Math.round(n)));
  return (
    <div className="bench">
      <p>Inverse kinematics · Drag the target or use the sliders. Links measure 100 and 80 mm.</p>
      <svg
        viewBox="-195 -195 390 390"
        className="instrument"
        style={{ height: "min(42vh,380px)", touchAction: "none", cursor: "crosshair" }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e);
        }}
        onPointerMove={(e) => {
          if (e.buttons) move(e);
        }}
      >
        <g transform="scale(1,-1)" fill="none" stroke="#24516c">
          {[20, 60, 100, 140, 180].map((r) => (
            <circle key={r} r={r} strokeDasharray="4 4" />
          ))}
          <path d="M-185 0H185 M0 -185V185" />
          <path
            d={`M0 0L${a} ${b}L${u} ${v}`}
            stroke="#299aff"
            strokeWidth="14"
            strokeLinejoin="round"
          />
          <path d={`M${a} ${b}L${u} ${v}`} stroke="#4bf5ed" strokeWidth="9" />
          {[
            [0, 0],
            [a, b],
            [u, v],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="9" stroke="white" fill="#09182a" strokeWidth="3" />
          ))}
          <circle cx={x} cy={y} r="14" stroke="#ffc857" strokeWidth="2" />
        </g>
      </svg>
      <output>
        Shoulder {deg(shoulder)} · Elbow {deg(elbow)} ·{" "}
        {Math.hypot(u - x, v - y) > 0.01 ? "Outside reach · clamped" : "Target reached"}
      </output>
      <label>
        X · {x} mm
        <input type="range" min="-180" max="180" value={x} onChange={(e) => X(+e.target.value)} />
      </label>
      <label>
        Y · {y} mm
        <input type="range" min="-180" max="180" value={y} onChange={(e) => Y(+e.target.value)} />
      </label>
      <button className="btn btn-ghost" onClick={() => F(!flip)}>
        Flip elbow
      </button>
    </div>
  );
  function move(e: React.PointerEvent<SVGSVGElement>) {
    const matrix = e.currentTarget.getScreenCTM();
    if (!matrix) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
    X(clamp(p.x));
    Y(clamp(-p.y));
  }
}
