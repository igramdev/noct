# Migration map: prototype → React

This document maps where each piece of the original prototype lives in the new React/TypeScript codebase. Use it to find the right place to implement the next feature.

## Overall

| Prototype concern | New location |
|---|---|
| Single 1300-line HTML | `index.html` + `src/main.tsx` |
| Inline `<style>` tokens | `src/ui/styles/tokens.css` |
| Inline component CSS | `src/ui/components/*.module.css` |
| `<script>` block | Modular `src/**/*.ts(x)` files |

## Engine

| Prototype | New |
|---|---|
| `class ShaderRenderer` | `src/core/shader-renderer.ts` |
| `requestAnimationFrame(frame2)` loop | `src/core/render-loop.ts` (singleton) |
| Inline `bcast()` helper | `src/core/event-bus.ts` (typed pub/sub) |
| Inline resize handler | `useShaderDeck` hook + ResizeObserver |

## Audio

| Prototype | New |
|---|---|
| `class AudioAnalyzer` | `src/audio/analyzer.ts` |
| BPM detection inside Analyzer | `src/audio/bpm-detector.ts` (split out) |
| `audio.tap(now)` direct calls | `bus.emit({type: 'audio.tap-tempo'})` event |
| Direct mic toggle button | `bus.emit({type: 'audio.mic-toggle'})` event |

## Shaders

| Prototype | New |
|---|---|
| `const PRESETS = [...]` array of {name, code} | `src/shaders/presets/*.glsl` files |
| Inline GLSL strings | Imported via `?raw` Vite suffix |
| Indexed by array order | `PRESETS` const array in `presets/index.ts` |

## Decks & crossfader

| Prototype | New |
|---|---|
| `state.decks.A`, `state.decks.B` | `useDeckStore` (Zustand) |
| `state.xfade` | `useDeckStore.xfade` |
| `loadDeck2(deck, code, name)` | `deckStore.setDeck(id, {code, name})` |
| `xfader.addEventListener('input', ...)` | `<input type="range" onChange>` in `BottomBar.tsx` |
| Dual-canvas blend with CSS opacity | Same approach in `OutputView.tsx` |

## AI

| Prototype | New |
|---|---|
| `SYSTEM_PROMPT` const | `src/ai/prompts.ts` |
| `async function callAI(...)` | `src/ai/client.ts` `callAI()` |
| Inline scene-mode parse with regex | `src/ai/parser.ts` `parseSceneResponse()` |
| Inline fence-stripping | `src/ai/parser.ts` `stripFences()` |
| Mode select in UI | `<select>` in `ChatPanel.tsx` |

## Scenes

| Prototype | New |
|---|---|
| `scenes` global array | `useSceneStore` (Zustand) |
| `localStorage.getItem('noct_scenes_v1')` | `src/scenes/store.ts` `loadScenes()` |
| `saveScene()` function | `useSceneStore.add(scene)` |
| `loadScene(id)` function | `useSceneStore` + reload in component handler |
| Render scene chips inline | `src/ui/components/ScenesBar.tsx` |

## Projector output

| Prototype | New |
|---|---|
| `?mode=output` URL switch | `src/main.tsx` routes to `OutputApp` |
| `BroadcastChannel('noct-vj')` | `src/output/broadcast.ts` typed wrapper |
| Inline `runOutputMode()` function | `src/output-entry.tsx` `OutputApp` component |
| `window.open()` for output | `src/output/output-window.ts` `openOutputWindow()` |
| Heartbeat ping/pong | TODO in output-window.ts |

## UI panels

| Prototype | New file |
|---|---|
| Top bar `<div class="topbar">` | `src/ui/components/TopBar.tsx` |
| Left column with deck thumbs | `src/ui/components/DeckColumn.tsx` + `DeckPanel.tsx` |
| Center output canvas | `src/ui/components/OutputView.tsx` |
| Right chat panel | `src/ui/components/ChatPanel.tsx` |
| Scenes bar | `src/ui/components/ScenesBar.tsx` |
| Bottom bar (meters + xfade) | `src/ui/components/BottomBar.tsx` |
| API key modal | TODO — likely `src/ui/components/ApiKeyModal.tsx` |
| Help panel overlay | TODO — likely `src/ui/components/HelpPanel.tsx` |

## Inputs

| Prototype | New |
|---|---|
| `window.addEventListener('keydown', ...)` | `src/controls/keyboard.ts` `installKeyboardShortcuts()` |
| Hardcoded shortcut handlers | Emit `AppEvent` to bus, handlers in respective domains |
| (no MIDI) | TODO — `feature/midi` branch creates `src/controls/midi.ts` |

## What's missing from the React rewrite right now

The skeleton is in place, but most components have `// TODO` markers indicating which feature branch should fill them in. See `docs/BRANCHES.md` for the recommended order.
