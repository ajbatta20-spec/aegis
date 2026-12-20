# AEGIS test gate

Every change to `index.html` must pass this before it goes live.

```bash
./run_all.sh          # every suite (about 40 minutes)
./run_all.sh quick    # the quick check, about 5 minutes: start-up and console errors, speed and the newest suites
./run_all.sh 29 30    # just those suites
```

It builds a test copy of the app for each suite, serves it on `127.0.0.1:8765`, and drives it in headless
Chromium. Every feed a suite checks is mocked with synthetic data, so results never depend on the live internet.
A few older suites do not block their unmocked side requests; in the cloud sessions these are refused by the
network proxy (you will see `agent-proxy` notes). New suites should block everything with `ctx.route`.
Exit code 0 means every suite passed; logs and screenshots land in `.work/out/`.

| What | Where |
|---|---|
| One builder for every test page | `build.py` (adds `window.__G` test hooks inside the app's module) |
| Which page and hooks each suite uses | `suites.json` |
| The suites (`runN.js`) and their hooks (`tN.js`) | `suites/` |
| Sample tiles and images the mocks serve | `fixtures/` |

Needs Node, Python 3 and Playwright with Chromium. `three@0.160.0` and `satellite.js@7.2.0` are fetched from npm
into `.work/deps` on the first run.

Rules for test data: synthetic only. Never a real home address, phone number, email or anyone's personal data.

Notable suites: `run29` breaks map layers on purpose and checks the rest keep drawing; `run30` covers the Mac
lock, safe mode, the start-up error screen and the link guard; `run31` covers the NC DOT road cameras: three feed
formats, county lookup, the real YOLOX detector on `fixtures/dog.jpg` (from the YOLOX repository, Apache-2.0), blank and
missing pictures, the county dashboard, live counting and Nova's camera questions;
`run32` covers the shared Nova with The People of Aegis; `run33` the readable control panel (no text under 13 px, every
switch described, ESSENTIALS / EVERYTHING, KEYS, WHAT'S NEW cards, no overlap at the bottom); `run34` the road cameras in
other states (Caltrans, WSDOT, OHGO and the 511 platform's v2 and v1 formats, a refused key, counties per state, the
STATES card, loading by view, Nova and the Claude tool); `run35` LEAST-WATCHED PLACES (states and counties from mocked
Overpass answers, areas from the county outlines, a border county left out, Nova, the map and the card);
`run36` SEA TEMPERATURE (both NOAA formats, the land mask, colours, the pointer readout, the hurricane card, falling back,
no retry loop); `run37` the search hand-off to The People of Aegis (only the name, a queue, the home-folder guard, Nova,
the Local card, not from the globe's search box), the fixes from the final review, the 10-mile landing height and the PEOPLE OF AEGIS button;
`run38` Nova switching things on and off and opening tabs by name or nickname (not left to Claude), and Claude's switch tool;
`run39` Nova's vocabulary (many ways to say a command, ON/OFF buttons such as Duke Energy outages, asking when unsure and
remembering, words you teach her), closing that really closes, the app_control tool, and the hands-free listener's soundalikes,
taught spellings and its no-dropped-audio queue;
`run40` camera cards that say why a picture is missing, the fly-to height (30 miles, a setting, by voice), NC DOT incidents
along a planned drive, flirting and the salty-language switch, and camera search by what a vehicle carries (never by dents,
damage, plates or stickers);
`run41` Nova's follow-ups and undo, several commands at once, "only show", saved views, searching the whole app (sections and
Settings cards), asking Claude which control was meant (only the request and control names go), the WHAT I MISSED list, and
listening for a reply after she asks a question;
`run42` the ocean depth at your location (or the middle of the map), buoys by their readings (wind, gusts, waves, water and air
temperature, near you), and storms that could reach you wherever you are (hurricane cones and tracks, radar cells, warnings);
`run43` units in questions (imperial / standard / metric), the ocean depth by the view, NOAA weatherView GFS layers, the
satellite viewer (GOES sectors, loops and past frames; Landsat / Sentinel-2 / VIIRS / Terrascope pictures of the view, latest clear
picture and time-lapse; Vantor open data; save to the Mac), hourly surface observations, deep-sea live and the data load;
`run44` shipwrecks you can see from above: NOAA chart wrecks in the view (above water, drying, awash or shallow; one per wreck
across charts), famous wrecks worldwide, looking close on the satellite photos, dive videos, and Nova's routing (not road wrecks);
`run45` the ten upgrades: quiet failures counted by part, the timer scheduler (hidden = paused / slowed, staggered starts), the
network layer (shared requests, saved copies, last good copy, adsb.fi backup, pausing failing sites), GDACS for USGS, HEALTH & SPEED,
the self-check, data age on cards, sources on tool answers, Nova's router and "which do you mean", replay and what changed, the
detector's own thread, the star catalogue file and AEGIS's own week;
`run46` the whole app end to end: every tab, every switch on and off, every map layer at once, every spoken layer name, every
Claude tool and everyday Nova phrasings without a code error; the source verifier; NWS county warnings; buoy reading times;
river gauges region by region;
`run47` sanctions labels by what each OpenSanctions listing is, radar ground clutter left out of "the biggest storm", the buoy
`run48` predictions: traffic versus normal from the camera counts (and the next-hour forecast scored), storm arrival odds and window from each cell's wobble, how unusual today is, power-outage risk, the flight-delay outlook (TAF, METAR, FAA), scanner trends (no house numbers kept), the scorecard, Nova's phrases and Claude's tools for all of it, and the Predictions panel.
count, card pictures that fail, land and coastline, tagged animals near the shore, and Nova explaining the marks on the map;
`runperf` times 2,000 aircraft. The whole gate takes about 40 minutes.

## Before every run: pre-flight

`run_all.sh` first runs `preflight.py`: it looks for comments that swallow code, names used but never defined (ESLint, installed
once into `.work/lint`), element ids the code asks for that nothing creates, duplicate ids, switches the code clicks that the page
lacks, duplicate Claude tool names, tool hints naming no tool, and Nova parts her router never asks. Any of these stops the run.

## Live check (needs the internet)

`node tests/live/live_check.js` runs the real app against the real feeds, the way it runs on the Mac (the desktop helper is
stood in for by this computer's curl, in a sandbox folder), and compares what AEGIS shows with what each source says:
earthquakes, space weather, hurricanes, NWS warnings, buoys station by station, surface observations, units, weather and ocean
depth. About 3 minutes. It is not part of the gate. Inside the app, Admin › Health & Speed › VERIFY EVERY SOURCE checks all 44
sources from the Mac itself, once a day by itself.

