# Daily skincare Shorts – brief for each daily run

You are making ONE new animated YouTube Short and scheduling it through Buffer. Episode 001 (Chatterbox v2,
`out` is not in git: render it from `video/src/episodes/Ep001Toothpaste.tsx`) is the user-approved GOLD
STANDARD: "perfect". Match its look, voices, natural flow (no random stops mid-sentence), comic timing,
captions and sound exactly. Nothing below may be relaxed.

## 1. Pick the topic
- Read `topics.json`. Never repeat a topic already in `episodes`.
- Look up what people are currently asking about skincare (myths, mistakes, everyday tips) and pick one,
  or take the next from `ideas_not_yet_used`.
- Check every claim against NHS (nhs.uk) or dermatologist sources (BAD, AAD, Cleveland Clinic, PCDS).
  No cure claims. Problems that don't clear up -> "ask a pharmacist or GP" (on the end clipboard footer).

## 2. Write the script (35–60 s when voiced)
- New characters and jokes that suit the topic; objects / skin parts with big faces. 3–5 characters.
- Short lines, conversational, real comic timing. End with a "<TOPIC> RULES" clipboard: one line per rule,
  each rule its own script line so a tick or cross lands as it is spoken.
- `episodes/NNN-slug/script.json` (lines: id, char, text, gap) and `events.json` (sfx + visual cues;
  sfx: whoosh, whoosh_down, pop, pop_low, squirt, splat, ding, buzzer, crack, shrink).

## 3. Voices (Chatterbox – user-approved; never flite/espeak/system TTS, never plain Kokoro output)
`voice/cb_tts.py` (run with `voice/.cb-venv/bin/python`). Each character's timbre comes from a reference clip
in `voice/refs/<char>.wav`; Chatterbox does the acting. Per-character emotion/pace live in CAST
(`exaggeration` higher = more dramatic, `cfg` lower = faster/looser).
- Existing refs: spot (dry sarcastic male), toothpaste (loud overconfident male), cells (high panicky cute),
  patch (warm calm friendly British female). For a NEW character: make a ~8 s reference with Kokoro
  (`python3 voice/tts.py`, voices am_michael / am_puck / af_nova / bf_emma or close variants – the user
  disliked very deep/scary voices, squeaky chorus effects, af_heart and af_sky) and save it as refs/<char>.wav.
- NATURAL FLOW: write lines as whole phrases. cb_tts aligns every word and squeezes pauses that the model
  adds inside a phrase (max 0.06 s mid-phrase, 0.18 s after a comma, 0.32 s after a full stop). Never split
  one sentence across lines.
- Comic timing on purpose: `[pause]` / `[pause 0.6]` for a beat; `[laugh]` `[chuckle]` `[sigh]` `[gasp]`
  for real sounds (rendered with Chatterbox Turbo). Use them where a person naturally would – a few per episode.
- Every line must reach 100 % word match (printed per line); fix the wording or re-render if not.

## 4. Build
- MEMORY: Chatterbox uses ~8 GB. Never render or run a second Chatterbox/whisper process while voicing is running
  (the container gets killed). Voice everything first, then render one episode at a time.
- Episodes 003+ use the shared engine `video/src/kit/Stage.tsx` (camera push-in, eye-lines, blinks, lip sync,
  end clipboard) and characters in `src/characters/cast2.tsx`; copy one of Ep003–Ep007 as the template.
- New voice refs: `python3 voice/make_ref.py <char> <kokoro_voice> [speed]`.
```
./setup.sh                                   # first time in a fresh container
voice/.cb-venv/bin/python voice/cb_tts.py episodes/NNN-slug/script.json episodes/NNN-slug/voice
python3 pipeline/build_audio.py episodes/NNN-slug video/public   # mix.wav (-14 LUFS) + timeline.json
```
- Write `video/src/episodes/EpNNNSlug.tsx` using the kit (`src/kit`: Background, Face, Captions, Clipboard,
  util) plus new characters in `src/characters`. Register it in `src/Root.tsx`.
- Style rules: flat 2D, thick dark outlines, bright colours, soft shading; bathroom above / skin layers
  below; blinking, bobbing, squash & stretch, camera push-in on the speaker. Captions one word at a time,
  never over faces, clear of the bottom 20 % (y > 1536) and the right edge.
- Check stills (`npx remotion still ... --frame=N`) at key moments and fix overlaps before the full render.
- Render: `npx remotion render <CompId> ../out/final/<slug>.mp4 --codec=h264 --crf=18 --audio-codec=aac
  --audio-bitrate=192k --concurrency=4 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`
- Verify: 1080x1920, 30 fps, H.264 + AAC, 35–60 s, < 100 MB, about -14 LUFS (`ffmpeg -af ebur128`).

## 5. Quality gate (must pass before scheduling)
- Write `episodes/NNN-slug/post.json`: {"title", "description" (1–2 sentences, ends by pointing to a
  pharmacist or GP when relevant), "hashtags": [exactly 5, e.g. "#skincare"]}.
- Run `python3 pipeline/check_episode.py episodes/NNN-slug out/final/<file>.mp4`. It MUST print
  "N/N checks passed" with no FAIL. Fix and re-render until it does (re-voice single lines with
  `cb_tts.py ... <line indexes>`). Never edit the checker's limits to make an episode pass.
- Also confirm by looking at stills: captions never over a face, nothing in the bottom 20 % or at the right
  edge, every character has blinking eyes and a moving mouth, ticks/crosses land as each rule is spoken.
- If it still fails, do NOT schedule: save the post as a Buffer draft and explain in your final message.

## 6. Schedule on Buffer (YouTube Shorts only)
- LIMIT: Buffer's YouTube connection accepts only ONE scheduled post per calendar day. Check list_posts for
  tomorrow first; if that day is already taken, use the next free day instead of failing.
- Buffer: `get_account` -> organization "My organization"; `list_channels` -> the YouTube channel "fayzed.".
- Upload: `upload_asset` with `file` {name, size}, then `curl --fail-with-body -X PUT --data-binary @file <url>`.
- `create_post`: schedulingType automatic, mode customScheduled. dueAt = TOMORROW (the UK date after the run)
  at rotation_uk[number of episodes already in topics.json mod 6], with the correct Europe/London offset
  (+00:00 in winter, +01:00 in summer). It must be in the future.
- metadata.youtube: type short, title (short, punchy), categoryId "26", madeForKids false, privacy public.
- text: 1–2 sentence description, blank line, exactly 5 relevant hashtags written in full, no spaces.
  Check the returned annotations list all 5 as hashtags.
- NEVER use mode shareNow or shareNext and never publish immediately. Only customScheduled with a future dueAt.
  After create_post, confirm status is "scheduled" and dueAt is the intended slot; if not, move it to draft.

## 7. Record
Append the episode to `topics.json` (n, slug, topic, posted_for), remove the idea if used,
commit everything (except ignored files) and push to the default branch.
