import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { applyOp, formatResult, formatEntry, nextEntry, type Op } from "@/lib/calculator";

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

type TapeEntry = { expr: string; result: string; value: number };
const tapeKey = "tally:paper-tape:v1";
const tapeLimit = 10;

function readTape(): TapeEntry[] {
  try {
    const rows: unknown = JSON.parse(localStorage.getItem(tapeKey) ?? "[]");
    if (!Array.isArray(rows)) return [];
    return rows
      .filter(
        (row): row is TapeEntry =>
          row !== null &&
          typeof row === "object" &&
          typeof row.expr === "string" &&
          typeof row.result === "string" &&
          Number.isFinite(row.value),
      )
      .slice(0, tapeLimit);
  } catch {
    return [];
  }
}

type EntryMode = "typing" | "waiting" | "replace";

function Calculator() {
  const [entry, setEntry] = useState("0");
  const [acc, setAcc] = useState<number | null>(null);
  const [op, setOp] = useState<Op | null>(null);
  const [entryMode, setEntryMode] = useState<EntryMode>("replace");
  const [error, setError] = useState(false);
  const [history, setHistory] = useState<TapeEntry[] | null>(null);
  const tape = history ?? [];
  useEffect(() => {
    setHistory((current) => current ?? readTape());
  }, []);
  useEffect(() => {
    if (history === null) return;
    try {
      if (history.length === 0) localStorage.removeItem(tapeKey);
      else localStorage.setItem(tapeKey, JSON.stringify(history));
    } catch {
      // Storage can be blocked. The current tab's calculator still works.
    }
  }, [history]);

  const status = error
    ? { label: "Error", className: "text-coral" }
    : op !== null
      ? { label: "Pending", className: "text-sun" }
      : entryMode !== "typing"
        ? { label: "Ready", className: "text-coral" }
        : { label: "Typing", className: "text-mint" };

  const expressionLine = useMemo(() => {
    if (error) return "";
    if (op !== null && acc !== null) {
      return `${formatResult(acc)} ${op}`;
    }
    const last = history?.[0];
    return last && entry === String(last.value) && entryMode === "replace" ? `${last.expr} =` : "";
  }, [acc, op, entry, entryMode, error, history]);

  const inputDigit = useCallback(
    (d: string) => {
      if (error) return;
      setEntry((prev) => nextEntry(prev, d, entryMode !== "typing"));
      setEntryMode("typing");
    },
    [error, entryMode],
  );

  const chooseOp = useCallback(
    (next: Op) => {
      if (error) return;
      const current = parseFloat(entry);
      if (op !== null && acc !== null && entryMode !== "waiting") {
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
      setEntryMode("waiting");
    },
    [acc, entry, op, entryMode, error],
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
    setHistory((h) =>
      [{ expr, result: formatResult(value), value }, ...(h ?? readTape())].slice(0, tapeLimit),
    );
    setAcc(null);
    setOp(null);
    setEntry(String(value));
    setEntryMode("replace");
  }, [acc, entry, op, error]);

  const clearAll = useCallback(() => {
    setEntry("0");
    setAcc(null);
    setOp(null);
    setEntryMode("replace");
    setError(false);
  }, []);

  const backspace = useCallback(() => {
    if (error) {
      clearAll();
      return;
    }
    if (entryMode !== "typing") return;
    setEntry((prev) => {
      if (prev.length <= 1 || (prev.length === 2 && prev.startsWith("-"))) {
        return "0";
      }
      return prev.slice(0, -1);
    });
  }, [error, entryMode, clearAll]);

  const percent = useCallback(() => {
    if (error || entryMode === "waiting") return;
    setEntry((prev) => String(parseFloat(prev) / 100));
    setEntryMode("replace");
  }, [error, entryMode]);

  const negate = useCallback(() => {
    if (error) return;
    setEntry((prev) => {
      if (prev === "0") return prev;
      return prev.startsWith("-") ? prev.slice(1) : "-" + prev;
    });
  }, [error]);

  const restore = useCallback((value: number) => {
    setEntry(String(value));
    setEntryMode("replace");
    setError(false);
    setAcc(null);
    setOp(null);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target instanceof HTMLElement ? e.target : null;
      if (target?.closest("input, textarea, select, [contenteditable=true]")) return;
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
        // Enter runs Equals on the keypad without also clicking the focused key.
        if (e.key === "Enter" && target?.closest("a, button:not([data-keypad] button)")) return;
        e.preventDefault();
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
        op === current && entryMode === "waiting" ? "ring-4 ring-inset ring-ink/30" : ""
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
          <span className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">v1.1</span>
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

        <div data-keypad className="mt-5 grid grid-cols-4 gap-3">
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

        <div className="mt-5 flex flex-1 items-end gap-2">
          <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {tape.length === 0 ? (
              <span className="shrink-0 rounded-full bg-key px-3 py-2 text-xs font-medium text-muted-foreground">
                Your tape is empty. Try a calculation.
              </span>
            ) : (
              tape.map((h, i) => (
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
          {tape.length > 0 && (
            <button
              type="button"
              onClick={() => setHistory([])}
              className="mb-1 shrink-0 self-end rounded px-2 py-1 text-xs font-semibold text-muted-foreground underline"
            >
              Clear tape
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
