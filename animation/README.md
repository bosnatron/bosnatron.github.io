# BOSNATRON — Episode 01 player foundation

Prepared for `https://bosnatron.github.io/animation/`. This is a playable **animatic**, with a 3:41 camera timeline, synthetic female narration study, an original quiet sound bed, English subtitles, and replaceable artwork slots. It is not the completed character-animation film. The final appearances must follow the original team illustration, which was not supplied to this implementation.

## Run and review

From the repository root:

```sh
python3 animation/production/serve.py
```

Open `/animation/` through the configured local or Cloud preview. The preview server supports audio byte ranges, as required for reliable seeking; a basic `python -m http.server` does not. Use `--bind 0.0.0.0` only when a Cloud preview needs that binding. No production build, runtime package installation, external fonts, trackers or API keys are needed. GitHub Pages serves the same static files with range support. Keep the trailing slash in the route.

Controls: play/pause, replay, progress, volume/mute, fullscreen, English captions and reduced motion. Space/K toggles playback, arrows seek five seconds, C toggles captions, M mutes and F requests fullscreen when focus is outside another interactive control. Scene buttons seek without unexpectedly starting paused audio. A missing audio file offers an explicitly silent preview.

The soundtrack is the playback clock. Camera, environmental movement and captions derive from its current time; no independent animation timer can drift during buffering or seeking. Silent preview uses one monotonic clock instead. Native fullscreen remains subject to browser support.

## Final artwork handoff

Edit **`data/artwork.json`**; leave unavailable `src` values `null`.

- **Scene illustrations:** nine slots, keyed `arrival`, `astra`, `dot`, `codex`, `ferrari`, `monday`, `upstairs`, `edin`, `outro`. Supply 1920 × 1080 or larger 16:9 WebP/PNG/JPEG files under `assets/art/`. Set each slot's relative `src`, for example `assets/art/astra.webp`. Scene art receives a gentle camera move; reduced motion disables it. Missing files retain the layout stage.
- **Transparent character layers:** the five named slots accept PNG/WebP with transparency. Their world coordinates and sizes are explicit. The current renderer applies gentle breathing movement; blinking, mouth shapes, gestures and character-specific acting need the final sprite layers or animation assets. Do not treat empty chairs/nameplates as approved character designs.
- **Campus background:** optional 3200 × 1800 illustration matching the layout coordinates. Astra is left, Dot is the smaller centre office, Codex is right. Monday occupies the first upper floor; HR is above her. The front lot spans all three offices, the two drives pass beside headquarters, and three trucks sit in the shallower rear court. The helicopter has its own area.
- Keep important faces out of the top-left label area and bottom caption area. The original team illustration remains the likeness authority. Recheck artwork replacements at 390 px and fullscreen sizes.

The layout-only SVG is generated in `stage.js`; camera keys are in `timeline.js`. Full-scene artwork overlays that layout. To retain world-space character layers, use the campus background and character slots rather than a full-scene illustration. Full-scene images are placeholders for final animated layers, not a claim of completed character acting.

## Narration and timing

`production/original-brief.txt` preserves the supplied brief. `data/episode.json` preserves every narration word and the nine supplied scene boundaries. Its measured sentence cues drive both displayed captions and `assets/subtitles.en.vtt`. The MP3s are actual rendered audio, not browser-dependent speech synthesis.

`assets/episode-mix.mp3` includes the narration and original understated synthesized music/spot effects. `assets/monday-narration.mp3` is the clean voice study. Voice: Kokoro `bf_emma`, English female; not an imitation of a named performer. `production/narration-timing.json` records the measured scene durations and synthesis speeds. This is a reviewable voice study, not a claim of final directed performance or final sound design.

For a final recording, preserve the 221-second master and update sentence timings/VTT from that recording. Do not replace the audio while retaining unrelated caption times.

Rebuild the current study with Python 3.12, `kokoro-onnx==0.6.0`, `soundfile` and FFmpeg:

```sh
python production/build_audio.py --models /path/to/models --cache /path/to/scratch
```

Use the `model-files-v1.1` assets from [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.1):

| File | SHA-256 |
| --- | --- |
| `kokoro-v1.0.int8.onnx` | `ae315a79b623f244700e4afb9246c46a26066782e049ba174bf3ba433970ee9c` |
| `voices-v1.0.bin` | `bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d` |

Models, voices, generation cache and Python environments are **not** committed or downloaded by the website. Kokoro-ONNX is MIT licensed; the model is [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), Apache-2.0. The site ships rendered output only. Script supplied by BOSNATRON. Layout, UI and synthesized score prepared for this episode.

## Verification and integration

```sh
cd animation
npm ci
npm test
# With the root HTTP server still running:
npm run test:browser
```

The browser checks use installed Chromium at `/usr/bin/chromium`; set `BOSNATRON_CHROMIUM` and `BOSNATRON_TEST_URL` when necessary. Screenshots are written to ignored `tests/output/`.

Verified on 7 December 2026: all four timeline checks and twelve Chromium browser checks passed, including seeking the actual audio, pause, replay, fullscreen, mobile layout, missing audio and missing artwork. The decoded soundtrack is 221 seconds; its measured peak is below clipping. Desktop and mobile screenshots were inspected. These checks cover this player foundation; final artwork, directed voice performance and final-device visual review remain production work.

Existing `linux.html` is preserved byte for byte. The homepage changes only to add a small Animation Studios link and its style. The work is staged on a separate branch for review; merging to the GitHub Pages publishing branch is a separate publication step while final artwork is pending.
