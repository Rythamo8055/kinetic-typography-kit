# Glossary — what to call these edits

There is no single universal name. Use the term that fits the discipline, or use the bold phrase for this library.

| Term | What it means | Where it’s used |
|---|---|---|
| **Kinetic typography** | Text as the main moving visual; type is animated rather than static. | Motion graphics, video editing |
| **Knockout text** | Text punched out of a solid colour so the background shows through the letters. | Graphic design, print, Photoshop/Illustrator |
| **Knockout typography** | The same idea used as a design style. | Design |
| **Text matte** / **typographic matte** | The text is the transparency mask (matte) used to composite footage. | After Effects, Premiere Pro, VFX |
| **Alpha matte** | A matte that uses transparency/alpha. The text is the alpha channel. | Post-production |
| **Luma matte** | A matte that uses brightness instead of alpha. A grayscale person matte is a luma matte. | Post-production |
| **Track matte** | The NLE/AE layer that uses another layer as a matte. Premiere: *Track Matte Key*. | Premiere Pro, After Effects |
| **Text mask reveal** | A generic name for any transition where text grows/wipes to reveal footage. | Motion graphics |
| **Text mask transition** | Same as above, used as a transition. | Editing |
| **Fill-to-matte reveal** | This library’s name for 04: cream text fill dissolves and becomes a transparent matte. | This library |
| **Zoom-through text** | The camera zooms into the letters until the frame is inside the text; the footage fills the screen. | Motion graphics, title sequences |
| **Letter zoom** / **logo zoom** | Zooming into a single letter or logo mark. | Motion graphics |
| **Text portal** | Footage visible through a text-shaped window; one-source (black outside) or two-source (06). | Short-form video |
| **Dual-video text matte** | Two videos: A inside the text mask, B outside as the plate; the mask grows until A fills the frame. | This library (06) |
| **Video matte composite** | Compositing two videos with a text matte; the mask’s alpha/luma chooses A vs B. | Post-production |
| **Video-in-text** | Footage playing inside text; often a two-source composite. | Motion graphics |
| **Two-source text portal** | A text window showing one video over another video. | Short-form video |
| **Through-the-letter transition** | Descriptive name for the final no-fade move in 05. | Editing |
| **Text behind subject** | Type passes behind a person/object; the subject hides part of the word. | Motion graphics, sports edits |
| **Text behind person/object** | The same effect named by what it occludes. | Short-form video |
| **Subject matte** / **person matte** | A grayscale or alpha cutout of the subject, used to layer them over the type. | VFX, post-production |
| **Rotoscoping** / **roto** | Cutting a subject out of footage, manually or with a model. | VFX |
| **Occlusion text** / **depth layering** | Type placed at a different apparent depth so the subject occludes it. | Motion design |
| **Multi-plane text** | Two or more text layers at different apparent depths; some behind, some in front of the subject. | This library (08) |
| **Parallax typography** | Layers move at different speeds/directions to imply depth. | Motion design |
| **Tracked text** / **text tag** | A label pinned to a point on the subject; it follows the motion. | Motion graphics, sports edits |
| **Leader line** | A thin line connecting a label to its tracked point. | UI, motion graphics |
| **Foreground/background text** | Text split across the subject so part is hidden and part is on top. | Compositing |
| **Variable font** | One font file with continuous axes (weight, width, optical size) instead of separate static weights. | Typography |
| **Weight axis** / **width axis** | The `wght` / `wdth` controls inside a variable font. | Typography |
| **3D extrude** / **extruded type** | Type given depth by repeating offset copies or real 3D geometry. | Motion graphics |
| **Grain / print texture** | Noise, paper fibers, halftone or risograph texture applied to the type. | Print, motion design |
| **Audio-reactive type** | Type driven by an audio signal: amplitude, beat, frequency bands. | Music visuals |
| **RMS envelope** | Per-frame loudness of an audio track; a simple, readable driver for animation. | Audio |
| **Segmentation** | Per-pixel classification (person vs background) used to build a matte. | Computer vision |
| **Sandwich composite** | Background → text → subject cutout, so the text sits between the plates. | This library (07) |
| **Holdout matte** | A matte that removes part of a layer so another layer can sit in front. | VFX |
| **Clipping mask** | Design-tool term for using a shape/text as a mask. | Photoshop, Illustrator, Figma |
| **`background-clip: text`** | The CSS property that clips a background/video to text. | Web/CSS |
| **See-through text** / **cutout text** | Colloquial names for the knockout look. | Social video |
| **Kinetic text matte** | A useful umbrella for the whole family. | This library |

## The exact names for this library’s current effects

> **Knockout-text zoom-through** (05)  
> also: **transparent text-matte zoom reveal**, **text portal zoom**, **through-the-letter transition**

> **Dual-video text matte** (06)  
> also: **video matte composite**, **video-in-text**, **two-source text portal**

> **Text behind subject** (07)  
> also: **subject-matte occlusion**, **roto text**, **text behind person/object**, **depth-layered type**

> **Multi-plane + tracked text** (08)  
> also: **parallax typography**, **multi-layer text**, **tracked text tag**, **foreground/background text**

> **Variable-font pulse** (09)  
> also: **variable-weight animation**, **living type**, **responsive type**

> **3D extrude** (10)  
> also: **extruded type**, **fake 3D text**, **block type**, **long-shadow type**

> **Grain / texture type** (11)  
> also: **paper texture type**, **print grain**, **risograph type**, **analog type**

> **Audio-reactive type** (12)  
> also: **beat-reactive text**, **audio-driven type**, **music pulse**

One-sentence briefs for an editor:

> “A **knockout-text zoom-through**: the word is punched out so the footage shows through the letters, then it scales up and we zoom through the letter until the video fills the frame — no fade, no white fill.”

> “A **dual-video text matte**: video B replaces the black plate, video A plays inside the growing word mask, and A takes over the frame. No fade.”

> “**Text behind subject**: a subject matte cuts the person out and the word passes behind them, so the head and body occlude the type. No green screen.”

> “**Multi-plane text with a tracked tag**: a big slow word sits behind the person, a small fast word sits in front, and a tracked label follows the hand. The speed difference sells the depth.”

> “**Variable-font pulse**: one word breathes from hairline to black, twice. No movement, just the letterforms changing weight.”

> “**Audio-reactive type**: every kick pushes the word heavier, larger and brighter, with a level line underneath.”
