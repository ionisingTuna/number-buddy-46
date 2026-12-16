import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

const title = "Tally | A playful everyday calculator";
const description =
  "Do quick sums with Tally, a browser calculator with a colourful keypad, keyboard input and a reusable calculation tape.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: LandingPage,
});

const examples = [
  { name: "Split a bill", expression: "48 ÷ 4", result: "12", detail: "per person" },
  { name: "Price a batch", expression: "7.50 × 6", result: "45", detail: "for six items" },
  { name: "Add a basket", expression: "12.40 + 5.60", result: "18", detail: "total" },
] as const;

const features = [
  {
    icon: "÷",
    colour: "bg-coral",
    title: "Everyday maths",
    body: "Work with decimals, percentages and negative numbers, as well as the four basic operations.",
  },
  {
    icon: "↵",
    colour: "bg-sun",
    title: "Tap or type",
    body: "Use the colour-coded keypad or type on your keyboard. Press Enter for a result or Esc to clear.",
  },
  {
    icon: "↺",
    colour: "bg-mint",
    title: "Pick up a past result",
    body: "See your last ten calculations from this session. Tap a result to bring it back into the display.",
  },
];

function LandingPage() {
  const [selected, setSelected] = useState(0);
  const example = examples[selected] ?? examples[0];

  return (
    <div className="tally-landing">
      <header className="tally-shell tally-header">
        <span className="tally-wordmark">
          <span aria-hidden="true">+</span> Tally
        </span>
        <span className="tally-caption">Everyday calculator</span>
      </header>
      <main className="tally-shell">
        <section className="tally-hero" aria-labelledby="tally-title">
          <div className="tally-intro">
            <p className="tally-kicker">
              <span aria-hidden="true" /> READY TO ADD UP
            </p>
            <h1 id="tally-title">
              Good with
              <br />
              <em>numbers.</em>
            </h1>
            <p className="tally-description">
              Split the bill, add up a basket or check a quick sum. Tally keeps the keypad simple
              and your recent results within reach.
            </p>
            <Link to="/calculator" className="tally-cta">
              Open calculator <span aria-hidden="true">↗</span>
            </Link>
            <p className="tally-note">No sign-in. Just open and calculate.</p>
          </div>
          <div className="tally-demo">
            <div className="tally-demo-heading">
              <span>
                <span aria-hidden="true">✳</span> THE SAMPLE TAPE
              </span>
              <span aria-hidden="true">0{selected + 1} / 03</span>
            </div>
            <div className="tally-ticket" aria-live="polite" aria-atomic="true">
              <p className="tally-ticket-title">{example.name}</p>
              <p className="tally-expression">{example.expression}</p>
              <p className="tally-total">
                <span aria-hidden="true">=</span>
                <span>{example.result}</span>
              </p>
              <p className="tally-ticket-note">{example.detail}</p>
            </div>
            <div className="tally-examples" role="group" aria-label="Sample calculations">
              {examples.map((sample, i) => (
                <button
                  key={sample.name}
                  type="button"
                  aria-pressed={selected === i}
                  onClick={() => setSelected(i)}
                >
                  {sample.name}
                </button>
              ))}
            </div>
          </div>
        </section>
        <section className="tally-features" aria-label="Calculator features">
          {features.map((feature) => (
            <article key={feature.title}>
              <span aria-hidden="true" className={`tally-feature-icon ${feature.colour}`}>
                {feature.icon}
              </span>
              <h2>{feature.title}</h2>
              <p>{feature.body}</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
