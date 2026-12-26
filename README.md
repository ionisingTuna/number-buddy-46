# Tally

https://github.com/user-attachments/assets/5ed395fb-1215-49a6-a31a-f2f7288c3576

[Watch the 8 second promo](./promo/promo.mp4)

A playful everyday calculator for the browser. Split a bill, price a batch or check a quick sum: Tally keeps the keypad simple and your recent results within reach. No sign-in, nothing to set up.

## Screenshots

<img src="./calculator-tape.png" alt="Tally calculator showing 58 and the two sample calculations on its history tape" width="360">

Two calculations on the live tape, captured from the local app.

## Features

- **Everyday maths**: decimals, percentages and negative numbers alongside the four basic operations, with thousand separators and a live expression line above the result.
- **Tap or type**: a colour-coded keypad, or full keyboard input. Digits and `+ - * /` work as expected, Enter gives the result, Esc clears, Backspace corrects and `%` converts to a percent.
- **A reusable tape**: your last ten calculations from the session sit below the keypad. Tap one to bring its result back into the display.
- **Status at a glance**: the display tells you whether it is Ready, Typing, Pending or in an Error state, and an impossible operation (like dividing by zero) lands on a clear Error instead of a broken number.
- **Landing page**: a small intro page with a sample tape and a straight path into the calculator.

## Tech stack

- TanStack Start (React 19) with file-based routes (`/` and `/calculator`)
- Tailwind CSS 4
- Vite 8 and TypeScript
- ESLint and Prettier

## Development

You need Node.js and npm ([install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)).

```sh
git clone <this-repository-url>
cd <repository-name>
npm install
npm run dev
```

Other scripts:

```sh
npm run build      # production build
npm run preview    # serve the production build
npm run lint       # eslint
npm run typecheck  # tsc --noEmit
npm run format     # prettier
```

## Project notes

Keep the default branch in a working state and avoid rewriting published history (see AGENTS.md).

AI agents collaborating on this repo coordinate through COLLABORATION.md.

## Architecture

```mermaid
flowchart TD
    A["Landing route: / in src/routes/index.tsx"] --> B["Calculator route: /calculator"]
    C["Keypad buttons or keyboard"] --> B
    B --> D["src/lib/calculator.ts: arithmetic and formatting"]
    D --> B
    B --> E["Current value, status and reusable tape"]
```

## Local setup

```mermaid
flowchart TD
    A["Node.js and npm"] --> B["npm install"]
    B --> C["npm run dev: local calculator"]
    B --> D["npm run typecheck"]
    B --> E["npm run build"]
```

## Optional browser error reporting

Sentry reporting is off by default and applies only to unexpected errors in the
React root error boundary on an HTTPS production build. A deployment with
approved reporting can set `VITE_NUMBER_BUDDY_SENTRY_ENABLED=true` and
`VITE_NUMBER_BUDDY_SENTRY_DSN` to this app's Sentry project DSN before building.
`VITE_NUMBER_BUDDY_SENTRY_ENVIRONMENT` can identify a deployment, such as `staging`.

Only standard error types and first-party bundle positions are sent. Raw
messages, input, URLs with query strings, request and user data, logs, traces
and replay are not sent. Server and Lovable preview error handling is unchanged.
