# Glowpop

**Status: Finished (v1.1, December 2026).** Playable on desktop and phones, installable, plays offline.

A quick-reflex game in a night garden. Fireflies peek out of nine glowing flowers for a moment. Tap them before they fade, chain catches for a bigger multiplier, grab the rare golden moths, and leave the sleepy bees alone.

**Play:** https://glowpop-garden.vercel.app · also in the [Foundry Arcade](https://foundry-arcade.vercel.app)

![Glowpop: a firefly peeking out of a purple flower in the night garden](docs/screenshot.png)

## How to play

- Tap or click a flower while a firefly is in it: +10. Golden moths are rare and quick: +50.
- Catch fireflies in a row to raise your multiplier: ×2 after 5, up to ×5 after 20. Letting a firefly or moth fade, tapping an empty flower or tapping a bee resets it.
- Sleepy bees have a red dashed ring: don't tap them. In Firefly Night a bee costs 3 seconds. In Lantern Keeper it costs a lantern.
- **Firefly Night**: score as much as you can in 60 seconds. The garden gets busier as the night goes on.
- **Lantern Keeper**: no clock, but every firefly that gets away costs one of your 3 lanterns. It speeds up the more you catch.
- Keyboard: the flowers match Q W E / A S D / Z X C, or the number pad (7 8 9 on top). P or Esc pauses. Enter plays again on the end screen.
- Your best score for each mode is saved on this device.

## Run it locally

```
npm install
npm run dev        # http://127.0.0.1:5481
npm test
npm run build      # base "/"
BASE_PATH=/play/glowpop/ npm run build   # or: npx vite build --base=/play/glowpop/
```

On Git Bash for Windows, set `MSYS_NO_PATHCONV=1` before passing `BASE_PATH`. When previewing a base-path build, pass the same `BASE_PATH` to `vite preview`.

## How it works

Vite and TypeScript with no runtime dependencies. The flowers are real buttons that react on pointer-down, so taps feel instant on phones. `src/engine.ts` holds the rules apart from the page: spawning into free flowers, how long each peek stays out, the rising pace ("heat"), the combo multiplier, bees, lanterns and the clock. `src/art.ts` draws the flowers, fireflies, moths and bees as SVG. All music and sound effects are synthesised in code with Web Audio (`src/audio.ts`): an original kalimba tune with soft crickets, and catch notes that climb a scale with your streak. The game pauses itself when the tab is hidden. `build/pwa-plugin.ts` writes a service worker that precaches the build relative to its own scope.

## Verification

- `npm test` (10 tests): peeks only spawn into free flowers, catching and the multiplier, empty taps, bee penalties in both modes, escapes costing the keeper a lantern, the 60-second night, a quick simulated player (0.35 s reactions) scoring over 1,000, fireflies staying out long enough for a 0.5 s reaction at full speed, the keeper ending when lanterns run out, and never more than two bees.
- Headless Chromium (Playwright): how-to, menu and play at 1280×720, 390×844 and 844×390; a full Firefly Night played through real clicks and Q-W-E keys (101 catches); the end screen (Space can't press a button, Enter plays again); pause holds the clock; a bee in Lantern Keeper costs a lantern and the game ends when they run out; best scores saved after reload. No console errors.
- A separate AI agent play-tested the live site in a browser (both modes to the end on three screen sizes, bees, combo, pause, keyboard and numpad, saving) and found no blocking bugs. Its polish notes are fixed in v1.1: bees get a red dashed warning ring (the text tip is hidden on short landscape screens), banners float over the top bar instead of the flowers, the ×5 banner no longer repeats, and the how-to says moths and bees reset the streak too.
- Not tested: real phones and how the music sounds on phone speakers.

## Known limitations

- Best scores are stored per device (localStorage). There's no online leaderboard.
- Keyboard play shows the key letters on the flowers; the number pad works too but isn't labelled.

## Story

Part of Foundry's Arcade Classics set: quick, original takes on well-known genres for the Foundry Arcade, a hub of browser games aimed at roughly 11 to 13 year olds. Whack-a-target reflex games are a familiar idea. Glowpop's own pieces are the night garden, the fireflies, golden moths and sleepy bees, the climbing combo notes and the Lantern Keeper mode.

## AI assistance and Zach's role

Claude Code (Anthropic) wrote the code, art, synthesised audio and tests. Zach Shirley chose to build a quick set of original genre games for his arcade, set the rules for originality and publication, and owns the project.

## Attribution

- No third-party assets. Fonts come from the visitor's own system.

## License

All rights reserved; source is public to read.
