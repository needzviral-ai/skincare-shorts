# Daily skincare Shorts – brief for each daily run

You are making ONE new animated YouTube Short and scheduling it through Buffer. Episode 001 is the approved
reference: match its look, voices, pacing, captions and sound (`video/src/episodes/Ep001Toothpaste.tsx`).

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

## 3. Voices (Kokoro-82M, user-approved – do NOT use flite/espeak/system TTS)
Cast lives in `voice/tts.py` CAST. Approved voices and their roles:
- Deep-ish dry sarcastic male: am_michael speed 0.90 pitch -2.5 (formant shifted)
- Loud overconfident male: am_puck speed 1.14 pitch +0.5 gain +2
- High, panicky, cute: af_nova speed 1.20 pitch +2 (formant preserved, no chorus)
- Warm calm friendly female: bf_emma (en-gb) speed 0.97
The user disliked: very deep / scary voices, squeaky chorus effects, af_heart, af_sky+chorus.
New characters: add a CAST entry reusing these settings (or close variants). Keep voices distinct.

## 4. Build
```
./setup.sh                                   # first time in a fresh container
cd voice && python3 tts.py ../episodes/NNN-slug/script.json ../episodes/NNN-slug/voice
cd .. && python3 pipeline/build_audio.py episodes/NNN-slug video/public   # mix.wav (-14 LUFS) + timeline.json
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

## 5. Schedule on Buffer (YouTube Shorts only)
- Buffer: `get_account` -> organization "My organization"; `list_channels` -> the YouTube channel "fayzed.".
- Upload: `upload_asset` with `file` {name, size}, then `curl --fail-with-body -X PUT --data-binary @file <url>`.
- `create_post`: schedulingType automatic, mode customScheduled, dueAt = next rotation slot (Europe/London
  offset!) – slot index = number of episodes so far mod 6 in `rotation_uk`, on the day after the previous post.
- metadata.youtube: type short, title (short, punchy), categoryId "26", madeForKids false, privacy public.
- text: 1–2 sentence description, blank line, exactly 5 relevant hashtags written in full, no spaces.
  Check the returned annotations list all 5 as hashtags.

## 6. Record
Append the episode to `topics.json` (n, slug, topic, posted_for), remove the idea if used,
commit everything (except ignored files) and push to the default branch.
