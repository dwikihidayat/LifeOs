import { describe, expect, it } from "vitest";
import {
  calcProgress,
  formatPercent,
  formatRupiah,
  formatRupiahShort,
} from "./format";

describe("format utilities", () => {
  it("uses Indonesian rupiah formatting", () => {
    expect(formatRupiah(1_250_000)).toBe("Rp 1.250.000");
  });

  it("formats chart amounts in short Indonesian units", () => {
    expect(formatRupiahShort(1_200_000)).toBe("Rp 1,2 jt");
  });

  it("returns null instead of 100% when progress has no denominator", () => {
    expect(calcProgress(0, 0)).toBeNull();
  });

  it("clamps calculated progress", () => {
    expect(calcProgress(1, 1)).toBe(100);
    expect(calcProgress(2, 1)).toBe(100);
  });

  it("formats percentages and empty values", () => {
    expect(formatPercent(57)).toBe("57%");
    expect(formatPercent(null)).toBe("-");
  });
});
