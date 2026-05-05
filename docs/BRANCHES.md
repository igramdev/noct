# Branch strategy for parallel Claude Code sessions

This project uses `git worktree` to run multiple Claude Code sessions in parallel without conflicts. Below is the recommended branch order and what each one should achieve.

## Setup once

```bash
# In the main repo
git checkout main
git pull

# Create worktrees for each parallel feature (only the ones you want to work on now)
git worktree add ../noct-decks      feature/decks
git worktree add ../noct-ai-chat    feature/ai-chat
git worktree add ../noct-scenes-ui  feature/scenes-ui
# ... etc
```

Each worktree is a real working directory you can `cd` into. Run `claude` (Claude Code) in each. They share `.git/` but have independent file states.

## Recommended branch order

### Phase 1 — Critical path (do these first, sequentially or carefully parallel)

These touch shared core. Doing them together causes merge pain.

#### `feature/decks` (1–2 days)
**Goal**: dual-canvas crossfade in `OutputView` is fully working with audio-reactive shaders.

Files touched:
- `src/ui/components/OutputView.tsx` — already scaffolded, needs FPS counter + fullscreen
- `src/ui/components/DeckPanel.tsx` — wire preset grid, "Chat → A/B" target, "Copy GLSL"
- `src/decks/crossfader.ts` — currently a stub; may not be needed if dual-canvas approach is enough
- `src/store/deck-store.ts` — already complete

Acceptance:
- Open the app, see two presets running with crossfader between them
- Click presets in DECK A and DECK B, both update live
- Move xfader, output blends correctly

#### `feature/audio-wiring` (a few hours)
**Goal**: meters in `BottomBar` reflect mic input, mic toggle works, BPM displays.

Files touched:
- `src/ui/components/BottomBar.tsx` — bind to audio store
- `src/ui/components/TopBar.tsx` — BPM readout
- `src/hooks/useAudioAnalyzer.ts` — already complete

Depends on: nothing (audio module is fully done)

Acceptance:
- Click MIC button, see meters move
- Tap SPACE four times, see BPM update
- Click TAP TEMPO button, same effect

### Phase 2 — Independent features (highly parallel-safe)

After Phase 1, these can be worked on in worktrees concurrently with no expected conflicts.

#### `feature/ai-chat`
Files: `src/ui/components/ChatPanel.tsx`, possibly new `ApiKeyModal.tsx`
Goal: full chat flow works end-to-end (send message, receive shader, apply to current deck).
Conflict surface: only `ChatPanel.tsx`.

#### `feature/scenes-ui`
Files: `src/ui/components/ScenesBar.tsx`, scene save/load handlers
Goal: SAVE button captures current state, chips load it back. Delete and rename work.
Conflict surface: only `ScenesBar.tsx` and small `useSceneStore` consumer code.

#### `feature/output-window`
Files: `src/output/output-window.ts`, `src/output-entry.tsx`, `src/ui/components/TopBar.tsx`
Goal: OPEN OUTPUT button works, output window mirrors main, BroadcastChannel sync, heartbeat status dot.
Conflict surface: TopBar (only the OUTPUT button section).

#### `feature/api-key`
Files: new `ApiKeyModal.tsx`, small additions to `BottomBar.tsx` and `TopBar.tsx`
Goal: ⚙ API KEY button opens modal, key stored in localStorage, status dot lights up.
Conflict surface: minor UI insertions.

#### `feature/help-panel`
Files: new `HelpPanel.tsx`, small `OutputView.tsx` insertion
Goal: H key (already wired to bus) shows/hides keyboard shortcut overlay.
Conflict surface: minor.

### Phase 3 — New capabilities (greenfield, no conflict risk)

These add new modules without touching existing ones.

#### `feature/controls-midi`
New file: `src/controls/midi.ts`
Goal: Web MIDI API; map controller knobs to xfader and other params.

#### `feature/audio-modulators`
New file: `src/audio/modulators.ts`
Goal: LFO and envelope-follower as additional modulation sources for shaders.
Note: requires extending `FrameState` in `contracts/uniforms.ts` — coordinate first.

#### `feature/scenes-export`
New file: `src/scenes/io.ts`
Goal: export scenes as JSON file (for backup, sharing); import works the reverse direction.

#### `feature/preset-library`
New files: `src/shaders/library.ts`, related UI
Goal: save AI-generated shaders as named presets in localStorage; appear alongside built-in presets.

## Conflict-resolution rules

If two branches must touch the same file:

1. **First merger wins**. Other branch rebases onto main and resolves.
2. **For `contracts/`**: never change in a feature branch. Land contract changes on `main` first as a tiny PR, then rebase features.
3. **For `App.tsx`**: never reorder/restructure in a feature branch. Only add new components below existing ones.

## How a typical Claude Code session goes

```
cd ../noct-ai-chat  (the worktree for this feature)
claude

> Read CLAUDE.md and docs/BRANCHES.md, then implement feature/ai-chat as
> described. Use the existing src/ai/* modules and the prototype at
> prototypes/v1.1.html as a behavioral spec.

[Claude Code makes changes, runs tests, etc.]

> Commit and push.
```

Then in another terminal:
```
cd ../noct-scenes-ui
claude

> Implement feature/scenes-ui. The chat feature is being worked on in a
> sibling worktree, so don't touch ChatPanel.tsx.

[Claude Code makes changes...]
```

Both branches will eventually merge cleanly into main.
