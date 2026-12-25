# A pretend BCD996P2 on a pseudo serial port. Prints the port's name, then answers as Uniden's remote-command guide (v1.03) says.
# argv: state file (JSON the test rewrites), log file (every command received; "!" marks one that did not wait for its answer), "mute" = never answers
import os, sys, json, time, pty, tty, select
st, log, mode = sys.argv[1], open(sys.argv[2], 'w', buffering=1), sys.argv[3] if len(sys.argv) > 3 else ''
m, s = pty.openpty(); tty.setraw(s); print(os.ttyname(s), flush=True); buf = b''
while True:
    if os.getppid() == 1: break
    if not select.select([m], [], [], 1)[0]: continue
    try: buf += os.read(m, 256)
    except OSError: time.sleep(.05); continue
    while b'\r' in buf:
        c, buf = buf.split(b'\r', 1); c = c.decode('latin1')
        if mode == 'mute': log.write(c + '\n'); continue
        time.sleep(.02); early = select.select([m], [], [], 0)[0] or buf; log.write(('!' if early else '') + c + '\n')
        try: o = json.load(open(st))
        except Exception: o = {}
        g = o.get('glg'); a = {'MDL': 'MDL,BCD996P2', 'VER': 'VER,Version 1.07.03', 'PWR': 'PWR,%d,%s' % (o.get('rssi', 90), o.get('frq', '08536875')), 'GLG': 'GLG,' + ','.join(g) if g else 'GLG,,,,,,,,,,'}.get(c, 'ERR')
        os.write(m, a.encode('latin1') + b'\r')
