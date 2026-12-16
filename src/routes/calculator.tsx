import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/calculator")({
  head: () => ({
    meta: [
      { title: "Calculator | Tally" },
      {
        name: "description",
        content:
          "Tally is a playful pop calculator with a paper-tape display, colorful keypad, and a running history of every calculation.",
      },
      { property: "og:title", content: "Calculator | Tally" },
      {
        property: "og:description",
        content:
          "Tap, tally, repeat. A colorful calculator with a live expression tape and history.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Calculator,
});

type Op = "+" | "−" | "×" | "÷";

const MAX_LEN = 14;

function applyOp(a: number, b: number, op: Op): number {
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

function formatResult(n: number): string {
  if (!Number.isFinite(n)) return "Error";
  const rounded = parseFloat(n.toPrecision(12));
  return rounded.toLocaleString("en-US", { maximumFractionDigits: 10 });
}

function formatEntry(raw: string): string {
  const neg = raw.startsWith("-");
  const body = neg ? raw.slice(1) : raw;
  const dot = body.indexOf(".");
  const intPart = dot === -1 ? body : body.slice(0, dot);
  const fracPart = dot === -1 ? "" : body.slice(dot);
  const grouped = intPart ? Number(intPart).toLocaleString("en-US") : "0";
  return (neg ? "-" : "") + grouped + fracPart;
}

function Calculator() {
  const [entry, setEntry] = useState("0");
  const [acc, setAcc] = useState<number | null>(null);
  const [op, setOp] = useState<Op | null>(null);
  const [overwrite, setOverwrite] = useState(true);
  const [error, setError] = useState(false);
  const [history, setHistory] = useState<{ expr: string; result: string; value: number }[]>([]);

  const status = error
    ? { label: "Error", className: "text-coral" }
    : op !== null
      ? { label: "Pending", className: "text-sun" }
      : overwrite
        ? { label: "Ready", className: "text-coral" }
        : { label: "Typing", className: "text-mint" };

  const expressionLine = useMemo(() => {
    if (error) return "";
    if (op !== null && acc !== null) {
      return `${formatResult(acc)} ${op}`;
    }
    const last = history[0];
    return last ? `${last.expr} =` : "";
  }, [acc, op, error, history]);

  const inputDigit = useCallback(
    (d: string) => {
      if (error) return;
      setEntry((prev) => {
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
      });
      setOverwrite(false);
    },
    [error, overwrite],
  );

  const chooseOp = useCallback(
    (next: Op) => {
      if (error) return;
      const current = parseFloat(entry);
      if (op !== null && acc !== null && !overwrite) {
        const result = applyOp(acc, current, op);
        if (!Number.isFinite(result)) {
          setError(true);
          return;
        }
        setAcc(parseFloat(result.toPrecision(12)));
      } else if (acc === null || op === null) {
        setAcc(current);
      }
      setOp(next);
      setOverwrite(true);
    },
    [acc, entry, op, overwrite, error],
  );

  const equals = useCallback(() => {
    if (error) return;
    if (op === null || acc === null) return;
    const current = parseFloat(entry);
    const result = applyOp(acc, current, op);
    if (!Number.isFinite(result)) {
      setError(true);
      return;
    }
    const value = parseFloat(result.toPrecision(12));
    const expr = `${formatResult(acc)} ${op} ${formatEntry(entry)}`;
    setHistory((h) => [{ expr, result: formatResult(value), value }, ...h].slice(0, 10));
    setAcc(null);
    setOp(null);
    setEntry(String(value));
    setOverwrite(true);
  }, [acc, entry, op, error]);

  const clearAll = useCallback(() => {
    setEntry("0");
    setAcc(null);
    setOp(null);
    setOverwrite(true);
    setError(false);
  }, []);

  const backspace = useCallback(() => {
    if (error) {
      clearAll();
      return;
    }
    if (overwrite) return;
    setEntry((prev) => {
      if (prev.length <= 1 || (prev.length === 2 && prev.startsWith("-"))) {
        return "0";
      }
      return prev.slice(0, -1);
    });
  }, [error, overwrite, clearAll]);

  const percent = useCallback(() => {
    if (error) return;
    setEntry((prev) => String(parseFloat(prev) / 100));
    setOverwrite(true);
  }, [error]);

  const negate = useCallback(() => {
    if (error) return;
    setEntry((prev) => {
      if (prev === "0") return prev;
      return prev.startsWith("-") ? prev.slice(1) : "-" + prev;
    });
  }, [error]);

  const restore = useCallback((value: number) => {
    setEntry(String(value));
    setOverwrite(true);
    setError(false);
    setAcc(null);
    setOp(null);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) {
        inputDigit(e.key);
      } else if (e.key === ".") {
        inputDigit(".");
      } else if (e.key === "+") {
        chooseOp("+");
      } else if (e.key === "-") {
        chooseOp("−");
      } else if (e.key === "*") {
        chooseOp("×");
      } else if (e.key === "/") {
        e.preventDefault();
        chooseOp("÷");
      } else if (e.key === "Enter" || e.key === "=") {
        equals();
      } else if (e.key === "Backspace") {
        backspace();
      } else if (e.key === "Escape") {
        clearAll();
      } else if (e.key === "%") {
        percent();
      } else {
        return;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inputDigit, chooseOp, equals, backspace, clearAll, percent]);

  const numKey = (label: string, onPress: () => void, extra = "") => (
    <button
      key={label}
      type="button"
      onClick={onPress}
      className={`key-press h-16 rounded-2xl bg-key font-display text-2xl font-medium text-foreground sm:h-[4.5rem] ${extra}`}
    >
      {label}
    </button>
  );

  const opKey = (label: string, current: Op, tone: string) => (
    <button
      key={label}
      type="button"
      onClick={() => chooseOp(current)}
      className={`key-press h-16 rounded-2xl font-display text-2xl font-bold text-ink sm:h-[4.5rem] ${tone} ${
        op === current && overwrite ? "ring-4 ring-inset ring-ink/30" : ""
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex min-h-dvh w-full flex-col bg-background text-foreground">
      <div className="mx-auto flex h-dvh max-w-[390px] w-full flex-col px-5 pt-6 pb-5">
        <header className="flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky"
            aria-label="Tally home"
          >
            <span className="grid size-8 place-items-center rounded-xl bg-coral font-display text-lg font-bold text-ink">
              +
            </span>
            <span className="font-display text-lg font-bold tracking-tight">Tally</span>
          </Link>
          <span className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">v1.0</span>
        </header>

        <div className="mt-6 rounded-[28px] bg-card p-5 text-card-foreground shadow-[var(--shadow-pop)]">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-ink/40">
            <span>Result</span>
            <span className={`font-semibold ${status.className}`}>{status.label}</span>
          </div>
          <div className="mt-2 flex min-h-[104px] flex-col items-end justify-end">
            <div className="h-8 truncate font-display text-xl text-ink/40">{expressionLine}</div>
            <div
              key={entry}
              className="result-snap truncate font-display text-[clamp(2.5rem,14vw,4rem)] font-bold leading-none tracking-tight"
              style={
                entry.replace("-", "").replace(".", "").length > 8
                  ? { fontSize: "2rem" }
                  : undefined
              }
            >
              {error ? "Error" : formatEntry(entry)}
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-4 gap-3">
          <button
            type="button"
            onClick={clearAll}
            className="key-press h-16 rounded-2xl bg-key font-display text-2xl font-medium text-muted-foreground sm:h-[4.5rem]"
          >
            AC
          </button>
          <button
            type="button"
            onClick={negate}
            className="key-press h-16 rounded-2xl bg-key font-display text-2xl font-medium text-muted-foreground sm:h-[4.5rem]"
          >
            ±
          </button>
          <button
            type="button"
            onClick={percent}
            className="key-press h-16 rounded-2xl bg-key font-display text-2xl font-medium text-muted-foreground sm:h-[4.5rem]"
          >
            %
          </button>
          {opKey("÷", "÷", "bg-coral")}

          {numKey("7", () => inputDigit("7"))}
          {numKey("8", () => inputDigit("8"))}
          {numKey("9", () => inputDigit("9"))}
          {opKey("×", "×", "bg-sun")}

          {numKey("4", () => inputDigit("4"))}
          {numKey("5", () => inputDigit("5"))}
          {numKey("6", () => inputDigit("6"))}
          {opKey("−", "−", "bg-sun")}

          {numKey("1", () => inputDigit("1"))}
          {numKey("2", () => inputDigit("2"))}
          {numKey("3", () => inputDigit("3"))}
          {opKey("+", "+", "bg-sun")}

          {numKey("0", () => inputDigit("0"))}
          {numKey(".", () => inputDigit("."))}
          <button
            type="button"
            onClick={backspace}
            className="key-press h-16 rounded-2xl bg-key font-display text-2xl font-medium text-muted-foreground sm:h-[4.5rem]"
          >
            ⌫
          </button>
          <button
            type="button"
            onClick={equals}
            className="key-press h-16 rounded-2xl bg-mint font-display text-2xl font-bold text-ink sm:h-[4.5rem]"
          >
            =
          </button>
        </div>

        <div className="mt-5 flex flex-1 items-end">
          <div className="flex w-full gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {history.length === 0 ? (
              <span className="shrink-0 rounded-full bg-key px-3 py-2 text-xs font-medium text-muted-foreground">
                Your tape is empty. Try a calculation.
              </span>
            ) : (
              history.map((h, i) => (
                <button
                  key={`${h.expr}-${i}`}
                  type="button"
                  onClick={() => restore(h.value)}
                  className="shrink-0 rounded-full bg-key px-3 py-2 text-xs font-medium text-foreground/70 transition-transform active:scale-95"
                >
                  {h.expr} = <span className="font-semibold text-mint">{h.result}</span>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
