# AEGIS // Global Intelligence Grid

A 3D globe intelligence dashboard: satellites, aircraft, vessels, launches, and
other live/near-live feeds.

Opened directly (e.g. this repo's GitHub Pages, or the claude.ai artifact),
satellites load from a snapshot and aircraft/ships stay off — browsers can't
fetch adsb.lol or aisstream.io directly (no CORS).

## Live aircraft and ships

Run the local helper once, then open AEGIS through it:

```
pip3 install websockets
python3 aegis_server.py
```

Then open **http://localhost:8787/** (not this repo's hosted page). Aircraft
need no key (adsb.lol/adsb.fi + an OpenSky worldwide snapshot). Ships default
to Finland's open Digitraffic feed (Baltic/Nordic waters, no key). For
worldwide ship coverage, sign up free at [aisstream.io](https://aisstream.io)
(GitHub sign-in) and paste the key into AEGIS's SHIP FEED box under the SEA
tab — the helper picks it up immediately, no restart needed.
