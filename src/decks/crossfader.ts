/**
 * Crossfader compositor.
 *
 * TODO: Implement during the `feature/decks` branch.
 *  - Manages two ShaderRenderer instances (one per deck) plus a blend canvas
 *  - On every frame: render both decks, set blend canvas opacity = xfade
 *  - Listen for deck.shader-loaded events to swap shaders
 *  - Expose a `mount(mainCanvas, blendCanvas)` method
 *
 * For the v1.1 prototype reference, see prototypes/v1.1.html lines
 * around the `frame2()` function and the `blendCanvas` setup.
 */

export {};
