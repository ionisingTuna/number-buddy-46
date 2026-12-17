import { describe, expect, test } from "bun:test";
import { applyOp, formatResult, formatEntry, nextEntry, MAX_LEN } from "./calculator.ts";

describe("applyOp", () => {
  test("applies the four operators", () => {
    expect(applyOp(2, 3, "+")).toBe(5);
    expect(applyOp(2, 3, "−")).toBe(-1);
    expect(applyOp(2, 3, "×")).toBe(6);
    expect(applyOp(7, 2, "÷")).toBe(3.5);
  });

  test("division by zero yields a non-finite result", () => {
    expect(Number.isFinite(applyOp(1, 0, "÷"))).toBe(false);
  });
});

describe("formatResult", () => {
  test("shows Error for non-finite results", () => {
    expect(formatResult(Infinity)).toBe("Error");
    expect(formatResult(NaN)).toBe("Error");
  });

  test("rounds away floating point noise", () => {
    expect(formatResult(0.1 + 0.2)).toBe("0.3");
  });

  test("groups thousands", () => {
    expect(formatResult(1234567.5)).toBe("1,234,567.5");
  });

  test("keeps integers plain", () => {
    expect(formatResult(42)).toBe("42");
    expect(formatResult(-7)).toBe("-7");
  });
});

describe("formatEntry", () => {
  test("groups the integer part and keeps the fraction as typed", () => {
    expect(formatEntry("1234567")).toBe("1,234,567");
    expect(formatEntry("1234.56")).toBe("1,234.56");
  });

  test("keeps a trailing dot while typing", () => {
    expect(formatEntry("12.")).toBe("12.");
  });

  test("shows 0 for an empty integer part", () => {
    expect(formatEntry(".5")).toBe("0.5");
  });

  test("handles negatives", () => {
    expect(formatEntry("-1234")).toBe("-1,234");
    expect(formatEntry("-0")).toBe("-0");
  });
});

describe("nextEntry", () => {
  test("overwrite starts a fresh entry", () => {
    expect(nextEntry("123", "7", true)).toBe("7");
    expect(nextEntry("123", ".", true)).toBe("0.");
  });

  test("digits append", () => {
    expect(nextEntry("12", "3", false)).toBe("123");
  });

  test("a single leading zero is replaced", () => {
    expect(nextEntry("0", "5", false)).toBe("5");
  });

  test("-0 keeps the sign", () => {
    expect(nextEntry("-0", "5", false)).toBe("-5");
  });

  test("only one dot is allowed", () => {
    expect(nextEntry("1.5", ".", false)).toBe("1.5");
    expect(nextEntry("1", ".", false)).toBe("1.");
  });

  test("entry length is capped at MAX_LEN digits", () => {
    const long = "9".repeat(MAX_LEN);
    expect(nextEntry(long, "9", false)).toBe(long);
    // the dot does not count towards the cap
    const withDot = "9".repeat(MAX_LEN - 2) + ".0";
    expect(nextEntry(withDot, "9", false)).toBe(withDot + "9");
  });
});
