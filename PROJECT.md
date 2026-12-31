# Lone Star Midnight

A local, interactive TV countdown for a Texas New Year’s Eve party. Celebrate **Houston’s midnight on January 1, 2027**: `2027-01-01T00:00:00-06:00` / `06:00 UTC`. New York’s midnight is an hour early. Live display uses `America/Chicago`; the computer clock must be correct.

Open `lone-star-midnight-2027.html` directly in Chrome with `assets/`, `scenes/`, `art-motion.js`, `show-schedule.js`, `soundtrack.js`, `lead-up.js` and `show-layout.css` beside it. No server or network connection is needed. Both welcome buttons enable audio. For a quick rehearsal, click **Stay in this window**, press **H**, then choose **Last 10 seconds**. This hides the controls and plays through the entire ending. **Replay finale** gives three extra seconds of lead-in. Press **H** and choose **Live Houston Time** to return to the real clock. Escape closes the controls.

Mishaal deliberately chose the existing celebratory Texas illustrations as New Year’s art with less “AI slop.” Preserve those exact files, colors, details, and full 16:9 framing. Do not switch to real-world photography without a new request. The show runs hands-free. Before 11:55 PM, a 15-second clock alternates with a 30-second feature.

From 11:55 to 11:59 PM, each of the eleven features opens with six seconds of clock. The five landmarks get 14 seconds each, the four illustrated milestones get 18 each, the two concerts share 20 and the closing prompt gets 12. The final minute keeps the two films, then the toast, the ten-second countdown and the midnight release.

`show-schedule.js` holds all copy, order and phase boundaries: days ahead (before 6 PM on December 31), evening (6–11 PM), last hour, final five minutes. The toast (“Here’s to 2027, Houston. Glasses up.”) belongs only at T−18 to T−10. Nothing earlier should ask people to raise a glass. `lead-up.js` draws the two non-artwork cards: midnights around the world and prompts for the room. `show-layout.css` holds their layout, the TV sizes for every card, and the toast, final-ten, midnight and welcome layouts. From 11 PM the midnights card leads with Houston’s countdown and lists the cities already in 2027; the corner timer steps aside for it.

Sizes for the TV use `--u`, 1% of the largest 16:9 frame that fits the window. A 4K set reports 1920 × 1080 at 200% scaling and 3840 × 2160 at 100%, and pixel limits made the artwork half as large on the second. Scenes take 80% of a 16:9 screen with the caption and timer underneath. The 2026 stories take 94%.

## Scene integration

`scenes/` draws the five landmarks, four milestones, both films and the Houston skyline behind the clock and midnight greeting. Each frame is built from code, including the sky, buildings, ground, performers and water. The scripts load in the order listed in the HTML so the show also works over `file://`. Keep the whole directory with the page.

`art-motion.js` connects the canvases to the existing player. The show supplies elapsed time, feature duration and the fraction of each clock shot played. There is no separate animation timer. Pause, replay and live mode therefore share the same camera and actor positions. The schedule, card layout, captions, toast, last ten seconds and sound remain under the player's control.

The supplied JPEGs and MP4s stay in `assets/`. They provide the original artwork in reduced motion and keep the native media controls available. The renderer never samples those images or video frames. Use **H** and choose a local file to show a replacement. The built-in prints are identified by their bundled paths and 2688 × 1512 dimensions, and the two films by their original paths. The temporary reversed movie and Starbase cutouts are no longer needed.

| Scene | Where to adjust it |
| --- | --- |
| Houston, Dallas, countdown and midnight | `downtown.js` lays out the blocks and extrudes the facades. `rivers.js` draws the banks, bridges, ferry and traffic. `stages.js` fits the skyline below the captions. |
| San Antonio, Austin, Midterms and World Cup | `river-walk.js`, `plaza.js`, `courthouse.js` and `stadium.js` place the landmarks and people. `park.js` supplies trees, lights and walking figures. |
| Space Center, Starbase and Texas to the Stars | `launch.js` and `spaceport.js` share rocket geometry. The Starbase booster settles onto the arms. The film follows the launch. Searchlights and sky bursts have separate transforms. |
| Artemis II | `globes.js` draws and projects the two spherical maps. `orbit.js` uses one flight path for the ribbon and the spacecraft's position and orientation. |
| Across the Lone Star State | `stages.js` moves the camera sideways along a continuous waterfront. Keep the focal length and camera distance fixed to preserve the entire frame. |

In `studio.js`, a camera projects a point from the opening 1200 × 675 view at a specified inverse distance. A point on the ground gets its depth from its height relative to the horizon. For the roof of a building, use the depth of its foundation. Sample roads, bridges and shorelines in this same space before projection so vehicles and pedestrians stay on their routes. `sky.js` holds the firework designs.

Keep copy short enough to read from the couch. Use one headline and one sentence per subject, with no “Texas travel poster” eyebrows or rendering labels. Keep all four illustrated milestone subjects. The final ten seconds should build into a bombastic Houston celebration. Reduced motion keeps static artwork and clear numerals.

## Soundtrack rehearsal

The bundled rehearsal is **Triumphant Climax · Midnight Toast**. It starts at 11:55 PM Houston time. The last orchestral attack is at 5:00 in the recording. A quieter, original 40-second orchestral coda enters under that chord's natural decay and resolves at 12:00:40. Midnight changes the visuals while the same audio source keeps playing. The films stay muted and the fireworks, art interactions and digits are silent. The old recordings and percussion remain on disk but the player never loads them.

Press **H → Choose music** to audition a local replacement. The player recognizes these specific exports by their file contents. For any other recording, enter **Final hit** as minutes and seconds or decimal seconds (for example, `4:55.614` or `295.614`), then press **Apply**. Until then the replacement stays silent. **Preview start** jumps to three seconds before the first sample. The controls show the start time and full tail length. **Use fallback** restores the rehearsal mix. Selections and manual changes last until reload.

| Recording | Hit in file | Houston start (PM) | File time after midnight |
| --- | --- | --- | --- |
| Original Triumphant Climax | 4:55.614 | 11:55:04.386 | 4.642 s |
| Pitch preserved, 0.95× | 5:11.171 | 11:54:48.829 | 4.888 s |
| Pitch preserved, 0.98538× | 5:00.000 | 11:55:00.000 | 4.711 s |
| Midnight Toast rehearsal | 5:00.000 | 11:55:00.000 | 40.000 s |

The first three tails mostly contain reverberation. The 0.98538× recording drops about 20 dB in the first second and 39 dB by the second, measured in 100 ms windows. The rehearsal mix preserves the first five minutes of that WAV and adds a softer E-flat major ending made with Sound. The hit was measured from the final attack in the waveform and checked by ear. The slowed WAVs use offline Rubber Band R3 pitch preservation. The player runs each finished file at its native rate.

The start offset from 11:55 equals `300 − hitSeconds`. A positive offset starts later. At any point, the desired file position is `hitSeconds − secondsUntilMidnight`. The player decodes the recording in advance, schedules the first sample on the Web Audio clock, and uses the same position calculation for late arrivals, simulation, seeking, resume and return to live time. It uses the browser's output timestamps when available. Check the computer clock and rehearse with the actual TV and speakers, which may introduce their own delay.

`assets/triumphant-climax.js` packages a stereo 48 kHz Opus copy as base64 so the folder works in Chrome over `file://`. Keep it with `soundtrack.js`, which holds the measured file digests and cue times. For a replacement export, verify the final decoded audio again before assigning a preset. Full-resolution masters and work files stay local.

At 11:59:48 PM the champagne flutes touch once, then rebound. The animation and clink share the contact time in `show-schedule.js`. The 0.86-second tap in `assets/glass-clink.js` was generated with Sound, trimmed to the impact and mixed through the master volume control. Mute and Music off silence it. **Replay finale** starts one second before contact. **Last 10 seconds** skips the toast.

## Milestone source review — December 29, 2026

- **Artemis II:** the lunar flyby, four crew members, and distance record are supported by [NASA’s mission return release](https://www.nasa.gov/news-release/nasa-welcomes-record-setting-artemis-ii-moonfarers-back-to-earth/). Keep a short milestone, not the original paragraph.
- **World Cup:** seven Houston matches are supported by [FIFA’s Houston overview](https://collect.fifa.com/blog/fifa-world-cup-26-in-houston/); nine Dallas matches by the [Dallas Sports Commission schedule](https://www.dallassports.org/press/press-releases/dallas-final-match-schedule-for-the-fifa-world-cup-2026/). The card retains these counts and drops the fixture details.
- **Midterms:** the November 3 election and approximate 9.8 million turnout are supported by [TASB’s recap](https://www.tasb.org/advocacy/tasb-gr-updates/2026-midterm-election-recap). The original “record Harris County” participation claim was **not independently verified** and is omitted. “Divided leadership” is too vague for this card and is omitted; the election subject and artwork remain.
- **Starbase:** Flight 16’s recovery of both stages is supported by [SpaceX’s flight account](https://www.spacex.com/launches/starship-flight-16/Starship) and [AP’s double-catch report](https://apnews.com/article/40de4c4b968b6d17f1c874b0c1ea680d). Retain that achievement without extra technical claims.

### Two Texas stages.

The two concerts share one card in each lead-up rotation. Its last lead-up appearance runs from 11:54:15 to 11:54:45 PM Houston time. During the five-minute countdown, it follows Dallas and precedes the midterms from 11:56:54 to 11:57:14 PM, with six seconds of clock on each side. Press **H** and choose **11:57:00 (Concerts)** to check it.

- **Houston** — The [Houston Symphony program](https://houstonsymphony.org/performance/a-r-rahman-with-the-houston-symphony/) lists A. R. Rahman at Jones Hall on July 24 and 25, 2026. [Performer Yamini Kalluri](https://www.yaminikalluri.com/biography.html) confirms the Houston collaboration. The [tour archive](https://arrcollectors.com/events?tour=the-symphonic-experience) marks both dates complete. The left image, `assets/rahman-jones-hall.jpg`, is the [public still](https://i.ytimg.com/vi/e2sPVagh0eo/oardefault.jpg) from [Global Mindset’s July 25 post](https://www.youtube.com/shorts/e2sPVagh0eo). The upload date alone does not establish which night is pictured.
- **Sugar Land** — [ATG Tickets](https://us.atgtickets.com/events/shreya-ghoshal/smart-financial-centre/) lists Shreya Ghoshal at Smart Financial Centre on September 18, 2026 at 8 pm. The right image, `assets/ghoshal-smart-financial-centre.jpg`, is the [public still](https://i.ytimg.com/vi/204HV8KdObY/oardefault.jpg) from [Shreya Tumi Shreyo’s September 18 post](https://www.youtube.com/shorts/204HV8KdObY), tagged with the venue. The card gives the artist, venue and date under each photo. The listing establishes the schedule, and the social post has not been independently authenticated.

The two JPEGs are stored locally and cropped by CSS. Source credits identify the accounts that posted the images. Original photographers and reuse rights are unconfirmed.

These source links document editorial checks; the countdown never loads them.

## Model input and local verification

Astra **6.3** implemented `art-motion.js`. Opus **5.5** and Gemini **4 Neon** independently suggested full-art framing, captions off the pictures, centralized audio teardown, pause-aware media, and a stronger finale crescendo. Those suggestions informed this refinement.

The tests use **already installed** Playwright and system Chrome, directly over `file://` with networking disabled. Set `PLAYWRIGHT_MODULE` to an existing module path if it is not on Node’s module search path. The tests never install dependencies or a browser.

- `node tests/scenes.cjs` checks opaque frame coverage, independent motion, depth separation, repeatable seeking, hull clearance, full-frame panorama, fallback media and skyline clearance through 4K.
- `node tests/show-schedule.cjs` checks the lead-up rotations, all eleven feature boundaries, host shortcuts and final-minute layout.
- `node tests/countdown.cjs` exercises offline playback, host controls, audio and the midnight transition. It writes screenshots, a recording across midnight and results to a temporary folder. Set `NYE_TEST_OUTPUT` to choose one.
- `node tests/soundtrack.cjs` checks the measured music cue, audible continuation, custom tracks, late joins and seeking.
- `node tests/toast.cjs` checks the flutes across 480 frames, the clink onset and level, pause, mute, late seeks and replay.
- `node tests/rehearsal.cjs` runs the full show from 11:54:52 through the end of the music in about six minutes. Only its isolated page's clock changes. It checks all transitions, one continuous music source, one tap at T−12, the digits, timing drift and the audible ending.

Commit, push, and GitHub Pages publication are authorized after testing. `index.html` directs the site root to the countdown; `.nojekyll` serves the project as static files. Keep the supplied media unchanged. Sonar’s secrets check passed, but code analysis was **skipped because the Vortex backend is unavailable**; no SonarScanner workflow/configuration exists in this project. This is not a clean Sonar analysis result.
