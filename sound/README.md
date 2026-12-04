# Sound design & SFX

The type is only half the edit. This is the working sound plan for the kit, based on current motion-design and sound-design sources.

## What the sources say

- **Motion SFX are short.** A motion-graphics hit is usually **50–400 ms**, tied to one visible action — an entrance, emphasis, transition, counter tick, UI tap, or texture. ([Videohead](https://www.videohead.io/resources/motion-sfx-for-overlays))
- **One hero sound per beat, not one per element.** Two sounds in the same band turn into one muddy hit; three sounds in a second become clutter. Silence gives the next hit contrast. ([Videohead](https://www.videohead.io/resources/motion-sfx-for-overlays))
- **Timing is the effect.** Put the transient on the frame where the motion lands. A hit one frame late reads as a mistake. ([Ultratype](https://www.ultratype.tv/sound-type), [Stradal](https://stradal-audio.com/en/tutorials/sound-design/))
- **Whoosh = filtered noise sweep.** Automate a band-pass/low-pass filter; the filter movement, not the noise, creates the whoosh. The peak lands on the cut. ([Infinite Creation](https://infinitecreation.io/tutorial-sound-design-video))
- **Impact = sub + crack + tail.** Low sub for weight, mid crack for punch, bright noise tail for detail; align all attacks. ([Infinite Creation](https://infinitecreation.io/tutorial-sound-design-video), [Stradal](https://stradal-audio.com/en/tutorials/sound-design/))
- **Riser = pitched sweep**, 1–4s, ending on the cut. **Sub drop = 80–120 Hz down to 30–40 Hz** over 1–3s, in mono. ([Stradal](https://stradal-audio.com/en/tutorials/sound-design/))
- **Layering with jobs.** Give each layer one job (sub, body, material, crack, tail), filter it where it has no job, align the attacks, glue with light compression. ([Stradal](https://stradal-audio.com/en/tutorials/sound-design/), [Krotos](https://sound.krotosaudio.com/whoosh-sound-effects/))
- **Duck the music under hits.** Keep SFX roughly **6–10 dB below the voice**; sidechain or manually duck the bed so the hit reads. ([Stradal](https://stradal-audio.com/en/tutorials/sound-design/))
- **Kinetic type is sound + motion together.** At Ultratype, sound and motion are designed simultaneously; sometimes motion first, sometimes a sound inspires the move. Anticipation before the hit is often stronger than reacting on the hit. ([Ultratype](https://www.ultratype.tv/sound-type))

## Free SFX libraries

| Source | Commercial | Credit | Format | Notes |
|---|---|---|---|---|
| [Mixkit](https://mixkit.co/free-sound-effects/) | Yes | No | WAV/MP3 | Curated, no account; good whooshes/UI/transitions |
| [Pixabay](https://pixabay.com/sound-effects/) | Yes | No | MP3 | 130k+; quality varies; some audio is Content ID-registered |
| [Freesound](https://freesound.org/) | Per sound | Per license | WAV/AIFF/FLAC/MP3 | 744k+; filter **CC0** for no-credit commercial use |
| [Sonniss GDC](https://sonniss.com/gameaudiogdc) | Yes | No | WAV | Huge professional bundles; large download; no AI training |
| [ZapSplat](https://www.zapsplat.com/) | Yes | Yes on free tier | MP3/WAV | Broadcast-friendly; credit required on Basic |
| [Sonilo](https://sonilo.com/) | Yes | No | MP3/WAV | AI-generated, 3,400+ sounds; check current terms |
| [Uppbeat](https://uppbeat.io/) | Own channels only | No | MP3 | Client/business work needs a paid plan |
| [BBC Sound Effects](https://sound-effects.bbcrewind.co.uk/) | No | Yes | WAV/MP3 | Personal/education only — not for monetised work |
| [YouTube Audio Library](https://studio.youtube.com/) | YouTube only | CC tracks only | MP3 | Convenient for YouTube, not client work |

**Licensing warning:** most libraries forbid redistributing the raw SFX as standalone files or inside a template/package. Do **not** bundle downloaded SFX in the npm package. Use them in the final video, keep the licence/receipt, or generate your own.

## Skills worth installing

Install with `npx skills add <owner/repo@skill>`. Install counts are from skills.sh at research time; verify the source before installing.

| Skill | Installs | What it does |
|---|---|---|
| `remotion-dev/remotion@add-sfx` | 3.2K | Official Remotion: add SFX to a Remotion video |
| `ecliptic-ai/skills@beat-sync-video-editing` | 1.5K | Beat-sync edits |
| `sonilo-ai/skills@video-to-sfx` | 1.5K | Generate SFX from video |
| `sonilo-ai/skills@text-to-sfx` | 1.4K | Generate SFX from text |
| `guia-matthieu/clawfu-skills@sound-design-film` | 1.2K | Film sound-design workflow |
| `calesthio/generative-media-skills@sound-design-foley` | 716 | Foley / sound design |
| `dannyjpwilliams/ui-sound-design-skill@ui-sound-design` | 543 | UI and interface sounds |
| `bianbianzhu/procedural-sfx@procedural-sfx` | 138 | Procedural SFX; lower installs, inspect first |

Already installed in this environment: **`hyperframes-audio`** (mixing, ducking, EQ, automation) and **`media-use`** (media sourcing and mixing). Both are useful references even when the final render is ffmpeg.

## Tools for generated SFX

| Tool | Stars | License | Use |
|---|---|---|---|
| [ZzFX](https://github.com/KilledByAPixel/ZzFX) | 822 | MIT | Tiny JS SFX synth — retro hits, coins, explosions |
| [jsfxr](https://github.com/grumdrig/jsfxr) | 282 | Unlicense | Browser port of sfxr — 8-bit-style effects |
| [Tone.js](https://github.com/Tonejs/Tone.js) | 15K | MIT | Web Audio synthesis, sequencing, effects |
| ffmpeg | — | — | Noise sweeps, sine drops, filters, mixing, loudness |

Generated SFX are the safest option for a package: no sample licence, no redistribution problem, and reproducible from code.

## Cue map for the 12 effects

| Effect | Sound |
|---|---|
| 01–04 Static / growing knockout | Soft whoosh on the reveal; low impact when the card clears |
| 05 Zoom-through | Riser into the push; impact when the frame is inside the stroke |
| 06 Video matte | Whoosh as the mask grows; sub drop when A takes over |
| 07 Text behind subject | Airy whoosh as the word passes behind the head; tiny tick on entry |
| 08 Multi-plane | Whoosh for the front word; tick for the tracked tag; low pulse for the back |
| 09 Variable-font pulse | Low sine swell with the weight; no hit on every frame |
| 10 3D extrude | Low thud on the landing; metallic tick on the edge |
| 11 Grain / texture | Paper rustle, marker scratch, soft brush |
| 12 Audio-reactive | Already has the beat; add a sub hit and a click on the kicks |

## Next build

1. **`sound/sfx/` starter pack** — generated CC0 whoosh, impact, riser, tick, sub-drop and paper rustle.
2. **`kt sfx`** — synthesize the starter pack with ffmpeg (no samples to license).
3. **`kt mix`** — place cues from JSON, duck the music under hits, normalise to −14 LUFS.
4. **20–30s sound + type demo** — 3–4 effects cut together with a designed track.

See [`cues.example.json`](cues.example.json) for the cue-sheet shape.
