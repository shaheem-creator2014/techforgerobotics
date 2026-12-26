import { expect, it } from "vitest";
import { tools } from "@/lib/calculators";
const cases: [number[], number][] = [
  [[4, 7, 4], 4700],
  [[12, 4], 3],
  [[5, 1000, 1000], 2.5],
  [[5, 2, 10], 300],
  [[5, 2], 10],
  [[2200, 100], 22],
  [[10, 20], 30],
  [[3, 10], 30],
  [[1000], 0.001],
  [[1, 3, 2], 1000],
];
tools.forEach(([label, , , calculate], index) => {
  it(label, () => {
    const [input, expected] = cases[index]!;
    expect(calculate(...input)).toBeCloseTo(expected, 8);
  });
});
it("rejects a negative LED voltage drop and excessive on time", () => {
  expect(tools[3]![3](2, 3, 10)).toBeNaN();
  expect(tools[7]![3](10, 4)).toBeNaN();
});
