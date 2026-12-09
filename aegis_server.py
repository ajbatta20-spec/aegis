#!/usr/bin/env python3
"""
AEGIS local helper.

AEGIS (the claude.ai artifact) can't fetch adsb.lol or aisstream.io directly from a
browser page — both refuse direct cross-origin requests. This script runs on your own
computer, relays those two feeds, and serves them at http://localhost:8787/api/... .
Open AEGIS through that address (not the claude.ai link) to see live aircraft and ships.

Setup (one time):
    pip3 install websockets

Run, from the folder that holds this script's index.html, data/ and tex/:
    python3 aegis_server.py
Then open:
    http://localhost:8787/

Aircraft need no key: this relays adsb.lol (with adsb.fi as a fallback) plus a worldwide
OpenSky snapshot refreshed every 15 minutes.

Ships default to Finland's open Digitraffic feed (Baltic / Nordic waters, no key needed).
For worldwide ship coverage, paste a free aisstream.io API key (sign up with GitHub at
https://aisstream.io, then API Keys -> create one) into AEGIS's "SHIP FEED" box in the
SEA tab and press SAVE — this script saves it to aegis_key.json next to itself and
switches the ship feed over automatically, no restart needed.
"""
import json
import threading
import time
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, parse_qs

try:
    import asyncio
    import websockets
    HAVE_WS = True
except ImportError:
    HAVE_WS = False

PORT = 8787
ROOT = Path(__file__).resolve().parent
KEY_FILE = ROOT / "aegis_key.json"
UA = "aegis-local-helper/1.0 (+https://github.com/ajbatta20-spec/aegis)"

# ---------------------------------------------------------------- shared HTTP fetch
def http_json(url, timeout=20):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8"))


# =============================================================== aircraft (adsb.lol + OpenSky)
def adsb(path):
    """adsb.lol, falling back to adsb.fi (same response shape) if it fails."""
    try:
        return http_json("https://api.adsb.lol" + path, 20)
    except Exception:
        return http_json("https://opendata.adsb.fi/api" + path, 20)


def ac_row(a, now_s, src):
    lat, lon = a.get("lat"), a.get("lon")
    if lat is None or lon is None:
        return None
    age = a.get("seen_pos")
    if age is None:
        age = a.get("seen") or 0
    if age > 90:
        return None
    ground = a.get("alt_baro") == "ground"
    alt_baro = a.get("alt_baro")
    alt = 0 if ground else (alt_baro if isinstance(alt_baro, (int, float)) else float(a.get("alt_geom") or 0))
    track = a.get("track")
    if track is None:
        track = a.get("true_heading", a.get("mag_heading", 0))
    vr = a.get("baro_rate")
    if vr is None:
        vr = a.get("geom_rate", 0)
    hexid = str(a.get("hex") or "")
    if hexid.startswith("~"):
        hexid = hexid[1:]
    return {
        "hex": hexid.lower(), "flight": str(a.get("flight") or "").strip(),
        "lat": float(lat), "lon": float(lon), "ts": now_s - age,
        "gs": float(a.get("gs") or 0), "track": float(track or 0), "alt": alt, "ground": ground,
        "vr": float(vr or 0), "squawk": a.get("squawk") or "", "emergency": a.get("emergency") or "none",
        "cat": a.get("category") or "", "flags": int(a.get("dbFlags") or 0),
        "t": a.get("t") or "", "r": a.get("r") or "", "desc": a.get("desc") or "",
        "own": a.get("ownOp") or "", "src": src,
    }


OSK_CAT = ['', '', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'B1', 'B2', 'B3', 'B4', '', 'B6', 'B7',
           'C1', 'C2', 'C3', 'C4', 'C5']


class AirFeed:
    """Mirrors the frontend's deskAircraft()/deskWorld(): worldwide OpenSky snapshot
    (every 15 min) plus adsb.lol's military list (every 30s) and an on-demand area
    query around wherever the user is looking (cached 5s)."""

    def __init__(self):
        self.lock = threading.Lock()
        self.mil_t = 0.0
        self.mil_rows = []
        self.world_t = 0.0
        self.world_rows = []
        self.world_busy = False
        self.world_wait = 0.0
        self.area_cache = {}
        self.mil_err = None

    def refresh_mil(self):
        now = time.time()
        if now - self.mil_t < 30:
            return
        self.mil_t = now
        try:
            d = adsb("/v2/mil")
            ns = (d.get("now") or now * 1000) / 1000
            self.mil_rows = [r for r in (ac_row(a, ns, "mil") for a in d.get("ac") or []) if r]
            self.mil_err = None
        except Exception as e:
            self.mil_err = str(e)

    def refresh_world(self):
        now = time.time()
        if self.world_busy or now - self.world_t < self.world_wait:
            return
        self.world_busy = True
        self.world_t = now

        def run():
            try:
                d = http_json("https://opensky-network.org/api/states/all?extended=1", 90)
                now_s = time.time()
                rows = []
                for s in d.get("states") or []:
                    ts = s[3] if s[3] is not None else s[4]
                    if s[6] is None or s[5] is None or not ts or now_s - ts > 1200:
                        continue
                    ground = bool(s[8])
                    alt = 0 if ground else round(((s[7] if s[7] is not None else s[13]) or 0) * 3.28084)
                    cat = s[17] if len(s) > 17 else None
                    rows.append({
                        "hex": str(s[0] or "").lower(), "flight": str(s[1] or "").strip(),
                        "lat": float(s[6]), "lon": float(s[5]), "ts": ts,
                        "gs": (s[9] or 0) * 1.94384, "track": s[10] or 0, "alt": alt, "ground": ground,
                        "vr": (s[11] or 0) * 196.85, "squawk": s[14] or "", "emergency": "none",
                        "cat": OSK_CAT[cat] if isinstance(cat, int) and 0 <= cat < len(OSK_CAT) else "",
                        "flags": 0, "t": "", "r": "", "desc": "", "own": "", "src": "world",
                    })
                self.world_rows = rows
                self.world_wait = 15 * 60
            except Exception as e:
                self.world_wait = 3600 if "429" in str(e) else 300
            finally:
                self.world_busy = False

        threading.Thread(target=run, daemon=True).start()

    def area(self, la, lo):
        key = f"{round(la * 2) / 2},{round(lo * 2) / 2}"
        now = time.time()
        hit = self.area_cache.get(key)
        if hit and now - hit[0] < 5:
            return hit[1]
        try:
            d = adsb(f"/v2/lat/{la:.2f}/lon/{lo:.2f}/dist/250")
            ns = (d.get("now") or now * 1000) / 1000
            rows = [r for r in (ac_row(a, ns, "area") for a in d.get("ac") or []) if r]
            self.area_cache[key] = (now, rows)
            return rows
        except Exception:
            return hit[1] if hit else []

    def get(self, focus):
        with self.lock:
            self.refresh_mil()
            self.refresh_world()
            rows = {}
            for r in self.world_rows:
                rows[r["hex"]] = r
            for r in self.mil_rows:
                rows[r["hex"]] = r
            err = self.mil_err
            if focus:
                try:
                    la, lo = focus
                    for r in self.area(la, lo):
                        if r["hex"] not in rows or rows[r["hex"]]["ts"] < r["ts"]:
                            rows[r["hex"]] = r
                except Exception as e:
                    err = str(e)
            return {
                "ac": list(rows.values()), "remaining": None, "limit": None,
                "world": len(self.world_rows),
                "error": None if rows else (("ADSB.LOL: " + err.upper()) if err else None),
            }


# =============================================================== ships (aisstream.io + Digitraffic)
NAV_TXT = ['UNDER WAY USING ENGINE', 'AT ANCHOR', 'NOT UNDER COMMAND', 'RESTRICTED MANOEUVRABILITY',
           'CONSTRAINED BY DRAUGHT', 'MOORED', 'AGROUND', 'ENGAGED IN FISHING', 'UNDER WAY SAILING',
           'RESERVED', 'RESERVED', 'POWER-DRIVEN TOWING', 'POWER-DRIVEN PUSHING', 'RESERVED',
           'AIS-SART ACTIVE', 'NOT DEFINED']


def ais_type(t):
    try:
        t = int(t or 0)
    except Exception:
        t = 0
    if t == 30: return 'FISHING'
    if t in (31, 32): return 'TOWING'
    if t == 33: return 'DREDGING'
    if t == 34: return 'DIVING OPS'
    if t == 35: return 'MILITARY'
    if t == 36: return 'SAILING'
    if t == 37: return 'PLEASURE CRAFT'
    if 40 <= t < 50: return 'HIGH-SPEED CRAFT'
    if t == 50: return 'PILOT'
    if t == 51: return 'SEARCH & RESCUE'
    if t == 52: return 'TUG'
    if t == 53: return 'PORT TENDER'
    if t == 55: return 'LAW ENFORCEMENT'
    if t == 58: return 'MEDICAL'
    if 60 <= t < 70: return 'PASSENGER'
    if 70 <= t < 80: return 'CARGO'
    if 80 <= t < 90: return 'TANKER'
    return 'OTHER' if t else 'UNKNOWN'


def tier_for(nav_n, vt):
    if nav_n == 14:
        return 3
    if vt == 'MILITARY':
        return 2
    if vt in ('LAW ENFORCEMENT', 'SEARCH & RESCUE'):
        return 1
    return 0


class ShipFeed:
    """state: 'off' | 'connecting' | 'connected' | 'reconnecting' | 'failed'."""

    def __init__(self):
        self.lock = threading.Lock()
        self.ships = {}   # mmsi -> row dict
        self.meta = {}    # mmsi -> static data dict
        self.state = "off"
        self.error = None
        self.label = None
        self.key = self._load_key()
        self.ws_gen = 0
        self.last_prune = 0.0
        self.digitraffic_t = 0.0

    def _load_key(self):
        try:
            return json.loads(KEY_FILE.read_text()).get("key") or ""
        except Exception:
            return ""

    def set_key(self, key):
        key = (key or "").strip()
        with self.lock:
            self.key = key
            try:
                if key:
                    KEY_FILE.write_text(json.dumps({"key": key}))
                elif KEY_FILE.exists():
                    KEY_FILE.unlink()
            except Exception:
                pass
            self.ws_gen += 1  # tell any running connection to stop
        if key and HAVE_WS:
            threading.Thread(target=self._run_aisstream, args=(self.ws_gen,), daemon=True).start()

    def start(self):
        if self.key and HAVE_WS:
            threading.Thread(target=self._run_aisstream, args=(self.ws_gen,), daemon=True).start()
        else:
            threading.Thread(target=self._run_digitraffic, daemon=True).start()

    # ---- worldwide: aisstream.io websocket ----
    def _run_aisstream(self, my_gen):
        if not HAVE_WS:
            with self.lock:
                self.state = "failed"
                self.error = "WEBSOCKETS PACKAGE NOT INSTALLED — RUN: pip3 install websockets"
            return
        asyncio.run(self._aisstream_loop(my_gen))

    async def _aisstream_loop(self, my_gen):
        backoff = 5
        quick_fails = 0
        while my_gen == self.ws_gen:
            with self.lock:
                if my_gen != self.ws_gen:
                    return
                self.state = "connecting"
                self.error = None
                self.label = "AISSTREAM WORLDWIDE"
                key = self.key
            t0 = time.time()
            msgs = 0
            try:
                async with websockets.connect("wss://stream.aisstream.io/v0/stream", open_timeout=15) as ws:
                    sub = {
                        "APIKey": key,
                        "BoundingBoxes": [[[-90, -180], [90, 180]]],
                        "FilterMessageTypes": ["PositionReport", "StandardClassBPositionReport",
                                               "ExtendedClassBPositionReport", "ShipStaticData", "StaticDataReport"],
                    }
                    await ws.send(json.dumps(sub))
                    with self.lock:
                        self.state = "connected"
                    async for raw in ws:
                        if my_gen != self.ws_gen:
                            return
                        msgs += 1
                        try:
                            self._ingest_aisstream(json.loads(raw))
                        except Exception:
                            pass
                quick_fails = 0 if (time.time() - t0 > 15 or msgs) else quick_fails + 1
            except Exception as e:
                with self.lock:
                    self.error = str(e)[:160].upper()
                quick_fails = 0 if (time.time() - t0 > 15 or msgs) else quick_fails + 1
            if my_gen != self.ws_gen:
                return
            if quick_fails >= 3:
                with self.lock:
                    self.state = "failed"
                    self.error = "AISSTREAM CLOSED THE CONNECTION AT ONCE 3 TIMES: THE KEY IS PROBABLY WRONG"
                return
            with self.lock:
                self.state = "reconnecting"
            await asyncio.sleep(min(300, backoff))
            backoff = min(300, backoff * 2)

    def _ingest_aisstream(self, m):
        if m.get("error"):
            with self.lock:
                self.error = str(m["error"]).upper()
            return
        t = m.get("MessageType")
        body = (m.get("Message") or {}).get(t)
        md = m.get("MetaData") or {}
        if not body:
            return
        mmsi = body.get("UserID") or md.get("MMSI")
        if not mmsi:
            return
        mmsi = str(mmsi)
        now_s = time.time()
        with self.lock:
            meta = self.meta.setdefault(mmsi, {})
            name = str(md.get("ShipName") or "").strip()
            if name and not meta.get("name"):
                meta["name"] = name
            if t == "ShipStaticData":
                d, e = body.get("Dimension") or {}, body.get("Eta") or {}
                meta.update({
                    "name": str(body.get("Name") or meta.get("name") or "").strip(),
                    "call": str(body.get("CallSign") or "").strip(),
                    "dest": str(body.get("Destination") or "").strip(),
                    "type": body.get("Type"), "imo": body.get("ImoNumber") or None,
                    "len": ((d.get("A") or 0) + (d.get("B") or 0)) or None,
                    "beam": ((d.get("C") or 0) + (d.get("D") or 0)) or None,
                    "dr": body.get("MaximumStaticDraught") or None,
                    "eta": (f"{e.get('Month', 0):02d}-{e.get('Day', 0):02d} {e.get('Hour', 0):02d}:{e.get('Minute', 0):02d}Z"
                            if e.get("Month") and e.get("Day") and (e.get("Hour") or 0) < 24 and (e.get("Minute") or 0) < 60 else ""),
                })
            elif t == "StaticDataReport":
                a, b = body.get("ReportA") or {}, body.get("ReportB") or {}
                if a.get("Valid") and a.get("Name"):
                    meta["name"] = str(a["Name"]).strip()
                if b.get("Valid"):
                    meta["call"] = str(b.get("CallSign") or meta.get("call") or "").strip()
                    if b.get("ShipType"):
                        meta["type"] = b["ShipType"]
                    d = b.get("Dimension") or {}
                    length = (d.get("A") or 0) + (d.get("B") or 0)
                    if length:
                        meta["len"] = length
                        meta["beam"] = (d.get("C") or 0) + (d.get("D") or 0) or None
            else:
                lat, lon = body.get("Latitude"), body.get("Longitude")
                try:
                    lat, lon = float(lat), float(lon)
                except (TypeError, ValueError):
                    return
                if abs(lat) > 90 or abs(lon) > 180 or (lat == 0 and lon == 0):
                    return
                row = self.ships.get(mmsi)
                if not row:
                    row = {"mmsi": mmsi, "src": "aisstream", "cls": "A" if t == "PositionReport" else "B", "trail": []}
                    self.ships[mmsi] = row
                elif abs(row.get("lat", lat) - lat) + abs(row.get("lon", lon) - lon) > 0.005:
                    row["trail"].append([row["lat"], row["lon"]])
                    if len(row["trail"]) > 40:
                        row["trail"].pop(0)
                hdg = body.get("TrueHeading")
                hdg = float(hdg) if hdg is not None and hdg < 360 else None
                nav_n = body.get("NavigationalStatus")
                nav_n = nav_n if nav_n is not None else 15
                sog = body.get("Sog")
                cog = body.get("Cog")
                row.update({
                    "lat": lat, "lon": lon, "ts": now_s, "u": now_s,
                    "sog": float(sog) if sog is not None and sog < 102.3 else 0,
                    "cog": float(cog) if cog is not None and cog < 360 else (hdg or 0),
                    "hdg": hdg, "navN": nav_n, "nav": NAV_TXT[nav_n] if 0 <= nav_n < len(NAV_TXT) else "NOT DEFINED",
                })
            row = self.ships.get(mmsi)
            if row:
                self._apply_meta(row, mmsi)
                row["u"] = now_s

    def _apply_meta(self, row, mmsi):
        s = self.meta.get(mmsi, {})
        row["name"] = s.get("name") or row.get("name") or ""
        row["vt"] = ais_type(s.get("type"))
        row["call"] = s.get("call") or ""
        row["dest"] = s.get("dest") or ""
        row["eta"] = s.get("eta") or ""
        row["len"] = s.get("len")
        row["beam"] = s.get("beam")
        row["dr"] = s.get("dr")
        row["imo"] = s.get("imo")
        row["tier"] = tier_for(row.get("navN"), row["vt"])

    # ---- no key: Finland's open Digitraffic feed (Baltic / Nordic waters) ----
    def _run_digitraffic(self):
        with self.lock:
            self.state = "connecting"
            self.label = "FINTRAFFIC DIGITRAFFIC AIS (OPEN DATA)"
        vessels = {}
        while not self.key:
            now_s = time.time()
            try:
                locs = http_json("https://meri.digitraffic.fi/api/ais/v1/locations", 20)
                if now_s - self.digitraffic_t > 300:
                    self.digitraffic_t = now_s
                    try:
                        for v in http_json("https://meri.digitraffic.fi/api/ais/v1/vessels", 20) or []:
                            vessels[str(v.get("mmsi"))] = v
                    except Exception:
                        pass
                with self.lock:
                    for feat in locs.get("features") or []:
                        p = feat.get("properties") or {}
                        mmsi = str(p.get("mmsi"))
                        if not mmsi:
                            continue
                        lon, lat = (feat.get("geometry") or {}).get("coordinates", [None, None])
                        if lat is None or lon is None:
                            continue
                        v = vessels.get(mmsi, {})
                        vt = ais_type(v.get("shipType"))
                        nav_n = p.get("navStat")
                        nav_n = nav_n if nav_n is not None else 15
                        ts = (p.get("timestampExternal") or p.get("timestamp") or now_s * 1000) / 1000
                        row = self.ships.setdefault(mmsi, {"mmsi": mmsi, "src": "digitraffic", "cls": "A", "trail": []})
                        row.update({
                            "lat": lat, "lon": lon, "ts": ts, "u": now_s,
                            "sog": p.get("sog") or 0, "cog": p.get("cog") or 0,
                            "hdg": p.get("heading") if (p.get("heading") or 0) < 360 else None,
                            "navN": nav_n, "nav": NAV_TXT[nav_n] if 0 <= nav_n < len(NAV_TXT) else "NOT DEFINED",
                            "name": v.get("name") or "", "vt": vt, "call": v.get("callSign") or "",
                            "dest": v.get("destination") or "", "eta": v.get("eta") or "",
                            "len": None, "beam": None, "dr": v.get("draught"), "imo": v.get("imo"),
                            "tier": tier_for(nav_n, vt),
                        })
                    self.state = "connected"
                    self.error = None
            except Exception as e:
                with self.lock:
                    self.state = "reconnecting"
                    self.error = str(e)[:160].upper()
            time.sleep(10)

    def snapshot(self, since):
        now_s = time.time()
        with self.lock:
            if now_s - self.last_prune > 300:
                self.last_prune = now_s
                stale = [m for m, r in self.ships.items() if now_s - r.get("ts", 0) > 6 * 3600]
                for m in stale:
                    del self.ships[m]
            out = [r for r in self.ships.values() if r.get("u", 0) > since]
            return {
                "state": "connected" if self.state == "connected" else self.state,
                "error": self.error if self.state == "reconnecting" else None,
                "ships": out, "total": len(self.ships), "now": now_s,
                "label": self.label or ("AISSTREAM WORLDWIDE" if self.key else "FINTRAFFIC DIGITRAFFIC AIS (OPEN DATA)"),
            }

    def ping_info(self):
        if self.key:
            return "aisstream"
        return "digitraffic"


air_feed = AirFeed()
ship_feed = ShipFeed()


# =============================================================== HTTP server
class Handler(BaseHTTPRequestHandler):
    server_version = "AegisHelper/1.0"

    def log_message(self, fmt, *args):
        pass  # keep the console quiet; errors still print via default error handling

    def _send_json(self, obj, code=200):
        body = json.dumps(obj).encode("utf-8")
        try:
            self.send_response(code)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass  # the browser dropped/replaced the request before we finished; nothing to do

    def _send_file(self, path):
        try:
            data = path.read_bytes()
        except OSError:
            self.send_response(404)
            self.end_headers()
            return
        ctype = {
            ".html": "text/html", ".js": "application/javascript", ".json": "application/json",
            ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".css": "text/css",
        }.get(path.suffix, "application/octet-stream")
        try:
            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def do_GET(self):
        parts = urlsplit(self.path)
        qs = parse_qs(parts.query)
        path = parts.path

        if path == "/api/ping":
            return self._send_json({"ok": True, "ais": ship_feed.ping_info()})

        if path == "/api/aircraft":
            focus = None
            if "focus" in qs:
                try:
                    la, lo = qs["focus"][0].split(",")
                    focus = (float(la), float(lo))
                except Exception:
                    focus = None
            return self._send_json(air_feed.get(focus))

        if path == "/api/ships":
            since = 0.0
            try:
                since = float(qs.get("since", ["0"])[0])
            except Exception:
                pass
            return self._send_json(ship_feed.snapshot(since))

        if path == "/api/focus":
            return self._send_json({})  # worldwide feed doesn't need per-view windowing

        if path.startswith("/api/"):
            return self._send_json({})  # everything else: graceful no-op, frontend already handles this client-side

        # static files (index.html, data/*, tex/*)
        rel = path.lstrip("/") or "index.html"
        fp = (ROOT / rel).resolve()
        if ROOT not in fp.parents and fp != ROOT:
            self.send_response(403)
            self.end_headers()
            return
        if fp.is_dir():
            fp = fp / "index.html"
        self._send_file(fp)

    def do_POST(self):
        parts = urlsplit(self.path)
        if parts.path == "/api/aiskey":
            length = int(self.headers.get("Content-Length") or 0)
            try:
                body = json.loads(self.rfile.read(length) or b"{}")
            except Exception:
                body = {}
            ship_feed.set_key(body.get("key", ""))
            return self._send_json({"ok": True, "ais": ship_feed.ping_info()})
        self.send_response(404)
        self.end_headers()


def main():
    if not (ROOT / "index.html").exists():
        print(f"WARNING: no index.html next to this script in {ROOT} — static file requests will 404.")
        print("Run this from the folder you cloned the aegis repo into.")
    if not HAVE_WS and ship_feed.key:
        print("A key is saved, but the 'websockets' package isn't installed — run: pip3 install websockets")
        print("Falling back to Digitraffic (Baltic/Nordic) until you do.")
    ship_feed.start()
    httpd = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    print(f"AEGIS helper running — open http://localhost:{PORT}/")
    print(f"Ships: {'aisstream.io worldwide' if ship_feed.key else 'Digitraffic (Baltic/Nordic, no key)'}" +
          ("" if HAVE_WS or not ship_feed.key else " [websockets not installed]"))
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
