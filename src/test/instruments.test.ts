import { it, expect } from "vitest";
import { solve, sample, sketch } from "@/lib/instruments";
it("reaches a target in either elbow configuration", () => {
  for (const flip of [true, false]) {
    const p = solve(45, -77, flip);
    expect(p.u).toBeCloseTo(45);
    expect(p.v).toBeCloseTo(-77);
  }
});
it("limits the reach of both links", () => {
  expect(solve(0, 0, false).u).toBeCloseTo(20);
  expect(solve(200, 0, true).u).toBeCloseTo(180);
});
it("accepts numeric serial lines only", () => {
  expect(sample(" -1.5e2\r")).toBe(-150);
  for (const s of ["", "=1+2", "Infinity", "1e500", "abc"]) expect(sample(s)).toBeNull();
});
it("exports selected pins and timing", () => {
  const code = sketch([26, 32], 750);
  expect(code).toContain("{26, 32}");
  expect(code).toContain("delay(750)");
});
