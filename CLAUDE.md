# NOCT — Project guide for Claude Code

This document is the canonical reference for AI assistants working on this codebase. Read it fully before making changes.

## What this project is

NOCT is a **browser-based AI-powered VJ application** for live club/event use. It generates audio-reactive visuals via WebGL fragment shaders. Users can:

- Mix two shader "decks" with a crossfader (DJ-style)
- Generate/edit shaders via natural-language chat with Claude (Anthropic API)
- Save/load **scenes** (DECK A + DECK B + crossfade position)
- Output to a projector via a separate output window (BroadcastChannel sync)
- React to mic input (LOW/MID/HIGH bands + auto-detected BPM + tap tempo)

The user is **Kaika at dawn合同会社**, a Japanese micro-corp doing video production and web development. The audience is non-programmer VJs.

## Stack

- **Vite + React 19 + TypeScript (strict)**
- **Zustand** for global state (chosen over Context for performance with high-frequency audio state updates)
- **WebGL 1.0** rendering (NOT WebGL 2 — broader compatibility, sufficient for our needs)
- **Anthropic Messages API** called directly from browser with `anthropic-dangerous-direct-browser-access` (development only; production needs a proxy)
- **No CSS framework** — handwritten CSS, design tokens in `src/ui/styles/tokens.css`

## Critical architectural principles

### 1. WebGL lives outside React

The render loop is a `requestAnimationFrame` outside React's render cycle. React handles the UI panels (chat, deck names, sliders); WebGL renders into a `<canvas>` independently.

**Never** call `setState` from inside the render loop. Audio data, FPS, BPM, etc. are read from a **mutable shared state object** (in Zustand or a plain singleton) and consumed by the render loop on each frame. UI components subscribe via Zustand selectors with **shallow equality + throttling** for high-frequency values.

### 2. Contracts first

`src/contracts/` defines the types and constants every other module depends on:

- `uniforms.ts` — the GLSL uniform contract (`u_time`, `u_low`, `u_mid`, `u_high`, `u_beat`, `u_bpm`, `u_resolution`). Changing this is a **breaking change** that requires updating every shader and every renderer.
- `scene.ts` — `Scene`, `Deck` types
- `audio-frame.ts` — `AudioFrame` type (the per-frame audio analysis output)
- `events.ts` — `AppEvent` discriminated union for the event bus

If you need to add a new uniform or scene field, **update the contract first**, then update all consumers. Run `npm run typecheck` and the compiler will tell you what to fix.

### 3. Event bus for cross-cutting concerns

`src/core/event-bus.ts` is a tiny typed pub/sub. It's how features that don't directly know about each other communicate:

- Keyboard handler emits `tap-tempo` → audio module catches it
- MIDI handler (future) emits `xfade-set` → deck module catches it
- AI module emits `shader-loaded` → output module syncs to projector window

This keeps features decoupled. **Don't import a feature from another feature unless they're in the same domain.** Use the event bus.

### 4. One concern per file

If a file is over ~200 lines, split it. A file should answer one question:
- "How do I render a shader?" → `shader-renderer.ts`
- "How do I detect BPM?" → `bpm-detector.ts`
- "How do I save a scene?" → `scene-store.ts`

## Directory layout

```
src/
├── contracts/          # Shared types & constants (uniforms, scenes, events)
├── core/               # Render engine, event bus, render loop, resize
├── audio/              # Mic, FFT analysis, BPM detection, tap tempo
├── shaders/            # Shader text + presets index
│   └── presets/        # Individual .glsl files
├── decks/              # DECK A/B state, crossfader, blend logic
├── ai/                 # Anthropic API client, prompts, response parsers
├── scenes/             # Snapshot save/load, localStorage I/O
├── output/             # BroadcastChannel, output window, projector mode
├── controls/           # Keyboard handler (and future: MIDI, gamepad)
├── ui/                 # React components for the operator UI
├── hooks/              # Reusable React hooks
├── store/              # Zustand stores
├── main.tsx            # Operator-mode entry
└── output-entry.tsx    # Projector-mode entry (loaded when ?mode=output)
```

## Branch strategy (single-developer worktree-based)

Use `git worktree` to run multiple Claude Code sessions in parallel.

Setup:
```bash
git worktree add ../noct-midi feature/midi
git worktree add ../noct-lfo feature/lfo
# Now Claude Code can run in each worktree independently
```

Branch naming:
- `main` — stable
- `feature/<domain>-<thing>` — e.g. `feature/audio-lfo`, `feature/controls-midi`
- `fix/<short-name>` — bug fixes
- `chore/<short-name>` — refactors, deps, tooling

**Domains that should rarely conflict** (safe to parallel-develop):
- `audio/` modulators (LFO, envelope follower)
- `controls/` (MIDI, OSC, gamepad)
- `scenes/` (export/import, BPM lock per scene, timeline)
- `ai/` (new modes, model swap)
- `shaders/presets/` (new shaders are pure additions)

**Domains that need coordination** (avoid parallel work here):
- `contracts/` (changes affect everyone)
- `core/render-loop.ts` (everyone reads from it)
- `decks/` (architectural backbone)

When a feature must touch shared code, do it in `main` first as a small isolated commit, then rebase the worktrees.

## Conventions

### TypeScript

- `strict: true` is non-negotiable
- Prefer `type` over `interface` unless declaration merging is needed
- No `any`. Use `unknown` and narrow.
- Branded types for IDs: `type SceneId = string & { __brand: 'SceneId' }`

### React

- Function components only. Hooks rules apply.
- One component per file. Filename = `PascalCase.tsx`.
- Co-locate component-specific styles as `Component.module.css` next to the `.tsx`.
- For high-frequency updates (audio meters, FPS, BPM), subscribe with **selectors** from Zustand or write directly to the DOM/canvas (bypassing React).

### Naming

- Files: `kebab-case.ts` for non-component code, `PascalCase.tsx` for React components
- Functions: `camelCase`
- Types/Components: `PascalCase`
- Constants: `SCREAMING_SNAKE_CASE`

### CSS

- Design tokens (colors, spacing) live in `src/ui/styles/tokens.css` as CSS custom properties
- Component styles are CSS modules
- No utility-first frameworks (Tailwind etc.) — readability and design control matter more than speed here

## Anthropic API specifics

- Uses `claude-sonnet-4-5` model (most capable for code generation)
- System prompt enforces output format: pure GLSL, no markdown fences, declares only allowed uniforms
- Response parser strips fences defensively (LLMs sometimes add them anyway)
- For scene-edit mode: response is split by `=== SHADER A ===` / `=== SHADER B ===` markers

API key is stored in `localStorage` only. **Never log it. Never send it anywhere except `api.anthropic.com`.**

## WebGL specifics

- Single fullscreen quad rendered with a fragment shader per deck
- Two decks composited via a third "blend" canvas with CSS opacity (simpler than FBOs, sufficient quality)
- Shaders use **GLSL ES 1.00** (`precision highp float;`, no `#version`)
- Uniforms must match the names in `contracts/uniforms.ts` exactly

## Audio specifics

- `getUserMedia` with `echoCancellation/noiseSuppression/autoGainControl: false` (we want raw signal)
- FFT size 1024, smoothing 0.4
- LOW = bins 0–4%, MID = 4–20%, HIGH = 20–100% of frequency range
- BPM detection: median of recent beat intervals from low-band energy flux
- Tap tempo overrides auto-detection

## Output window (projector mode)

- Opened via `window.open(?mode=output)`, same origin → BroadcastChannel works
- Output runs its **own** audio analyzer (so the operator can have mic off on the laptop)
- Sync messages: `{type: 'shader', deck, code, name}`, `{type: 'xfade', value}`, etc.
- Heartbeat via `{type: 'hello'}` every 2s; main times out output as dead after 6s

## Performance budgets

- Target 60fps at 1080p on a 2020+ MacBook Pro
- Each shader frame: < 8ms GPU time (target 4ms)
- Avoid raymarching loops > 32 iterations in shaders
- Audio analysis budget: < 1ms per frame
- React renders should be rare in the hot path — most updates bypass React

## What NOT to do

- Don't introduce a UI framework (Material, Chakra, etc.). Custom CSS is intentional.
- Don't add a build step for shaders (no GLSL preprocessing). Keep them as `?raw` imports.
- Don't move WebGL into React via `react-three-fiber` etc. The point is direct control.
- Don't use Context for state that updates more than ~10 Hz. Use Zustand or refs.
- Don't rename a file in `contracts/` without updating every consumer in the same commit.

## Reference: original prototype

The development of NOCT went through three prototypes in pure HTML/JS:
- `prototypes/v1.html` — DECK A/B + crossfader + AI chat + projector output
- `prototypes/v2.html` — 4-channel modular stack (abandoned: too complex for live use)
- `prototypes/v1.1.html` — v1 + scenes (this is the model we're rebuilding)

When in doubt about expected behavior, check `prototypes/v1.1.html`. The Vite/React rewrite should match its functionality, with cleaner separation of concerns.
