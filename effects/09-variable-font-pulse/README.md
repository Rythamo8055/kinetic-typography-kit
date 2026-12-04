# 09 — Variable-font pulse

**Also called:** variable font animation, weight pulse, living type, responsive type, kinetic weight.

**What it does:** One word — **PULSE** — breathes between hairline and black. The variable font’s **weight axis** moves continuously from 120 to 900, while a small horizontal scale adds width. Two slow pulses across five seconds, no cuts, no fills.

This is the 2026 “type behaves like a living thing” direction: the letterforms themselves change, not just their position.

**Timeline (5s, 30fps):**

- **0.0s** — weight ~120, slightly narrow.
- **1.25s** — weight ~900, widest.
- **2.5s** — back to thin.
- **3.75s** — black again.
- **5.0s** — thin.

## Files

| Path | What |
|---|---|
| `code/variable-pulse.html` | canvas overlay (`?text=` supported) |
| `out/variable-pulse.mov` | rendered ProRes 4444 alpha |
| `preview/contact.jpg` | 0.5s / 1.5s / 2.5s / 3.5s / 4.5s |
| `preview/frame.jpg` | hero frame at 1.25s |
| `output/variable-pulse.mp4` | 5s sample over the dark stage |

## Recreate

```bash
cd /home/rythamo/data/kinetic-typography

node bin/kt.js render effects/09-variable-font-pulse/code/variable-pulse.html \
  -o effects/09-variable-font-pulse/out/variable-pulse.mov \
  --duration 5 --text PULSE

node bin/kt.js composite assets/stage.mp4 \
  effects/09-variable-font-pulse/out/variable-pulse.mov \
  -o effects/09-variable-font-pulse/output/variable-pulse.mp4 \
  --duration 5
```

## Prompt

```text
Create a 5s 1280x720 30fps transparent canvas overlay with the word “PULSE” in Archivo Variable (cream #F2EFE4). Animate the weight axis continuously from 120 to 900 and back twice over 5s, with a subtle horizontal scale from 0.94 to 1.07. No cuts, no fills, no background. Render to ProRes 4444 alpha and composite over a dark warm stage.
```

## Notes

- Font: `assets/Archivo-Variable.ttf` (SIL OFL 1.1, `assets/Archivo-OFL.txt`).
- Canvas can animate the **weight** axis with `ctx.font = "${weight} ..."`.
- Canvas does not expose a continuous `wdth` axis reliably, so width is a horizontal scale. If you need true width, use `ctx.fontStretch` keywords (condensed → expanded) or render the type in CSS/SVG instead.
- The effect accepts `--text`; longer words auto-shrink via `SIZE`.
