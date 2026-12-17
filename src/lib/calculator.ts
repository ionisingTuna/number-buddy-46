// Pure calculator logic for the Tally keypad, extracted from the route
// component so it can be unit-tested without a DOM.

export type Op = "+" | "−" | "×" | "÷";

export const MAX_LEN = 14;

export function applyOp(a: number, b: number, op: Op): number {
  switch (op) {
    case "+":
      return a + b;
    case "−":
      return a - b;
    case "×":
      return a * b;
    case "÷":
      return a / b;
  }
}

export function formatResult(n: number): string {
  if (!Number.isFinite(n)) return "Error";
  const rounded = parseFloat(n.toPrecision(12));
  return rounded.toLocaleString("en-US", { maximumFractionDigits: 10 });
}

export function formatEntry(raw: string): string {
  const neg = raw.startsWith("-");
  const body = neg ? raw.slice(1) : raw;
  const dot = body.indexOf(".");
  const intPart = dot === -1 ? body : body.slice(0, dot);
  const fracPart = dot === -1 ? "" : body.slice(dot);
  const grouped = intPart ? Number(intPart).toLocaleString("en-US") : "0";
  return (neg ? "-" : "") + grouped + fracPart;
}

/**
 * Compute the next entry string after pressing a digit or dot.
 * Pure version of the component's inputDigit reducer.
 */
export function nextEntry(prev: string, d: string, overwrite: boolean): string {
  if (overwrite) return d === "." ? "0." : d;
  if (d === ".") {
    if (prev.includes(".")) return prev;
    return prev + ".";
  }
  const body = prev.startsWith("-") ? prev.slice(1) : prev;
  if (body.replace(".", "").length >= MAX_LEN) return prev;
  if (prev === "0") return d;
  if (prev === "-0") return "-" + d;
  return prev + d;
}
