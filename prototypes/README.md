# Prototypes

These are the original single-file HTML prototypes that NOCT's React rewrite is based on. They are **the canonical reference** for how features should behave. When in doubt, run a prototype and compare.

## Files

- **v1.html** — DECK A/B + crossfader + AI chat + projector output via BroadcastChannel
- **v2.html** — 4-channel modular stack experiment (abandoned: too complex for live use)
- **v1.1.html** — v1 + scenes (saveable A+B+xfade snapshots). **This is the target behavior for the React rewrite.**

## How to run

Just open the HTML file in a modern browser. No build required. They're fully self-contained.

For AI features, you'll need an Anthropic API key. The "⚙ API KEY" button in the bottom-right opens a modal to paste one. The key is stored only in localStorage.

## Why keep these?

1. **Behavioral spec**: cleaner than written documentation
2. **Design reference**: the visual style is the target
3. **Fallback**: if the React rewrite breaks something subtle, compare frame-by-frame
4. **Demo material**: zero-setup demos for showing the project to others

These files should not be modified once committed. If the rewrite needs to deviate from prototype behavior, document it in the relevant feature branch.
