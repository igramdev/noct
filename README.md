# NOCT — AI VJ

Browser-based VJ application with audio-reactive GLSL shaders, AI shader generation, and projector output.

For live use in clubs and events.

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:5173. Click ▶ MIC, click + SAVE to save a scene, paste an Anthropic API key (⚙ API KEY) to enable AI features.

## Stack

- Vite + React 19 + TypeScript (strict)
- Zustand for state
- WebGL 1.0 for rendering (no Three.js, no react-three-fiber)
- Anthropic Messages API for AI shader generation

## Project structure

```
src/
├── contracts/   # Shared types & constants (uniforms, scenes, events)
├── core/        # Render engine, event bus, render loop
├── audio/       # Mic, FFT analysis, BPM detection
├── shaders/     # Shader text + presets (.glsl files)
├── decks/       # DECK A/B logic
├── ai/          # Anthropic API client, prompts, parser
├── scenes/      # Save/load to localStorage
├── output/      # BroadcastChannel + projector window
├── controls/    # Keyboard (and future: MIDI)
├── ui/          # React components
├── hooks/       # React hooks (audio, deck rendering)
├── store/       # Zustand stores
├── main.tsx     # Operator entry
└── output-entry.tsx  # Projector entry (?mode=output)
```

## For AI assistants (Claude Code)

Read **`CLAUDE.md`** before making changes. It covers:
- Architectural principles (WebGL outside React, contracts-first, event bus)
- Conventions (TypeScript style, naming, CSS)
- Performance budgets

Read **`docs/BRANCHES.md`** to understand the parallel-development branch strategy.

Read **`docs/MIGRATION.md`** for a map of where prototype features live in the new structure.

The original prototypes live in `prototypes/` and are the canonical behavioral spec.

## Scripts

```bash
npm run dev        # Vite dev server
npm run build      # Production build (tsc + vite build)
npm run preview    # Preview built app
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
```

## License

Private — dawn合同会社
