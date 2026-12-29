# Lone Star Midnight

A local, interactive TV countdown for a Texas New Year’s Eve party. Celebrate **Houston’s midnight on January 1, 2027**: `2027-01-01T00:00:00-06:00` / `06:00 UTC`. New York’s midnight is an hour early. Live display uses `America/Chicago`; the computer clock must be correct.

Open `lone-star-midnight-2027.html` directly in Chrome with `assets/`, `art-motion.js`, `show-schedule.js`, `lead-up.js` and `show-layout.css` beside it. No server, account, remote font, CDN, or network connection is needed. Start the party to enable sound/fullscreen; window mode also unlocks audio. Press **H** for host controls, simulation, volume/mute, music, and local asset selection. **Replay finale** starts 13 seconds before midnight; **Live Houston Time** restores the real clock. Escape closes host/asset panels.

Mishaal deliberately chose the existing celebratory Texas illustrations as New Year’s art with less “AI slop.” Preserve those exact files, colors, details, and full 16:9 framing. Do not switch to real-world photography without a new request. The show runs hands-free. Before 11:55 PM, `PRE_SHOW` alternates a 15-second clock with a 30-second feature. The next four minutes use ten 6-second clocks and 18-second features. The final minute keeps the two films, then the toast, the ten-second countdown and the midnight release.

`show-schedule.js` holds all copy, order and phase boundaries: days ahead (before 6 PM on December 31), evening (6–11 PM), last hour, final five minutes. The toast (“Here’s to 2027, Houston. Glasses up.”) belongs only at T−18 to T−10. Nothing earlier should ask people to raise a glass. `lead-up.js` draws the two non-artwork cards: midnights around the world and prompts for the room. `show-layout.css` holds their layout plus the toast and final-ten layout.

`assets/video2-pullback.mp4` is made from the supplied `video2.mp4` (2.4–8.2 s, reversed, slowed to 10 s). The original pushes in and crops its lower edge; this one opens out. `assets/starbase-sky.png` and `assets/starbase-burst.png` are the upper-right Starbase burst lifted off its spotlight so only the spokes turn. Supplied originals are unchanged.

`art-motion.js` uses the original prints as fixed backgrounds and as sources for masked moving parts. The rocket, grass, water, barges, celestial bodies and firework wheels move independently. Drawn lighting, foam and exhaust fill in details that the flat prints cannot supply. The two original films retain their framing and gain timed flight trails and Houston fireworks. Reduced motion holds the artwork and film frames still. Keep copy short enough to read from the couch: one headline and one sentence, with no “Texas travel poster” eyebrows or rendering labels. Keep all four milestone subjects. The final ten seconds should build into a bombastic Houston celebration; reduced motion keeps static artwork and clear numerals.

The overture was performed with GarageBand Musical Typing using String Ensemble, Full Brass and Orchestral Kit at 120 BPM. Bars 1–13 repeat until the last 36 seconds. The final pass grows louder, with ten concert bass drum strokes starting at bar 14 and a cymbal at bar 19. The supplied orchestral recording takes over at midnight in `assets/houston-jubilee.m4a`, with the original `assets/midnight.ogg` as fallback. There is no added backing beat.

The editable `music-work/Overture.band` and 24-bit WAV exports stay local. Export the selected 19-bar range separately for strings with brass and for solo percussion. `assets/orchestra.js` packages the Opus audio as base64 so Chrome can decode it directly over `file://`. The score fades from 36.25 to 36.87 seconds. The percussion starts at 26 seconds in the project and runs for 12 seconds. Music can be disabled independently of effects. Master volume and mute affect both. Seeking, pausing or returning to Live cancels scheduled playback.

## Milestone source review — December 29, 2026

- **Artemis II:** the lunar flyby, four crew members, and distance record are supported by [NASA’s mission return release](https://www.nasa.gov/news-release/nasa-welcomes-record-setting-artemis-ii-moonfarers-back-to-earth/). Keep a short milestone, not the original paragraph.
- **World Cup:** seven Houston matches are supported by [FIFA’s Houston overview](https://collect.fifa.com/blog/fifa-world-cup-26-in-houston/); nine Dallas matches by the [Dallas Sports Commission schedule](https://www.dallassports.org/press/press-releases/dallas-final-match-schedule-for-the-fifa-world-cup-2026/). The card retains these counts and drops the fixture details.
- **Midterms:** the November 3 election and approximate 9.8 million turnout are supported by [TASB’s recap](https://www.tasb.org/advocacy/tasb-gr-updates/2026-midterm-election-recap). The original “record Harris County” participation claim was **not independently verified** and is omitted. “Divided leadership” is too vague for this card and is omitted; the election subject and artwork remain.
- **Starbase:** Flight 16’s recovery of both stages is supported by [SpaceX’s flight account](https://www.spacex.com/launches/starship-flight-16/Starship) and [AP’s double-catch report](https://apnews.com/article/40de4c4b968b6d17f1c874b0c1ea680d). Retain that achievement without extra technical claims.

These source links document editorial checks; the countdown never loads them.

## Model input and local verification

Astra **6.3** implemented `art-motion.js`. Opus **5.5** and Gemini **4 Neon** independently suggested full-art framing, captions off the pictures, centralized audio teardown, pause-aware media, and a stronger finale crescendo. Those suggestions informed this refinement.

`tests/countdown.cjs` uses **already installed** Playwright and system Chrome, directly over `file://` with networking disabled. Set `PLAYWRIGHT_MODULE` to an existing module path if it is not on Node’s module search path; run `node tests/countdown.cjs` and `node tests/show-schedule.cjs` (they can run in parallel). It writes screenshots, a recording of the orchestral countdown, and results to a temporary folder (`NYE_TEST_OUTPUT` can choose one). It never installs dependencies or a browser.

Commit, push, and GitHub Pages publication are authorized after testing. `index.html` directs the site root to the countdown; `.nojekyll` serves the project as static files. Keep the supplied media unchanged. Sonar’s secrets check passed, but code analysis was **skipped because the Vortex backend is unavailable**; no SonarScanner workflow/configuration exists in this project. This is not a clean Sonar analysis result.
