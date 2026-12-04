# __NAME__

**What it does:** _Describe the effect in one or two sentences._

**Timeline (seconds):**
- `0.0–…` …
- `…–…` …

**Files:**

| Path | What |
|---|---|
| `code/__NAME__.html` | canvas source |
| `preview/` | contact sheet / hero frames |
| `output/` | final clip |
| `out/` | rendered alpha `.mov` |

**Rebuild:**

```bash
npx kt render code/__NAME__.html out/__NAME__.mov
npx kt composite SOURCE out/__NAME__.mov output/__NAME__.mp4 --duration 5 --audio AUDIO
```

**Notes:**
- …
