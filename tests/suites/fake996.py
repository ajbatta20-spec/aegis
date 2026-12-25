# A pretend BCD996P2 on a pseudo serial port. Prints the port's name, then answers as Uniden's remote-command guide (v1.03) says.
# argv: state file (JSON the test rewrites), log file (every command received; "!" marks one that did not wait for its answer), "mute" = never answers
# It has a memory: two systems of the owner's (one conventional, one trunked), written to <state file>.mem after every command for the test to look at.
import os, sys, json, time, pty, tty, select
st, log, mode = sys.argv[1], open(sys.argv[2], 'w', buffering=1), sys.argv[3] if len(sys.argv) > 3 else ''
m, s = pty.openpty(); tty.setraw(s); print(os.ttyname(s), flush=True); buf = b''
M = dict(prog=False, vol=8, sql=3, keys=[], tuned='', n=100, slow=0,
  sys={'1': dict(t='CNV', name='AEGIS TOWN', f=['1', '2', '0', '2', '', '', '', '', '', '.', '0', '', '', '', '', '', 'NONE', '0', '0', '400'], g=['11']), '2': dict(t='P25S', name='NC VIPER', f=['2'] * 20, g=['21'])},
  grp={'11': dict(name='Mine', f=['1', '0', '', '', '', '0'], c=['111'])}, ch={'111': dict(name='MY CHANNEL', frq='01553400', mod='NFM', f=['0'] * 14)})
FR = lambda f: len(f) == 8 and f.isdigit() and any(a <= int(f) / 1e4 <= b for a, b in ((25, 512), (758, 824), (849, 869), (894, 960), (1240, 1300)))
MD = ('AUTO', 'AM', 'FM', 'NFM', 'WFM', 'FMB'); near = lambda L, i, d: L[L.index(i) + d] if 0 <= L.index(i) + d < len(L) else '-1'; new = lambda: str(M.__setitem__('n', M['n'] + 1) or M['n'])
def do(c, o):
    a = c.split(','); k = a[0]; P = a[1:]; S, G, C = M['sys'], M['grp'], M['ch']; own = lambda i, D: i in D
    if o.get('refuse') and k in o['refuse']: return 'ERR'
    if k == 'EPG': was, M['prog'] = M['prog'], False; return 'EPG,OK' if was else 'EPG,NG'
    if k in ('SIH', 'SIN', 'CSY', 'DSY', 'AGC', 'GIN', 'ACC', 'DCH', 'CIN'):
        if not M['prog']: return k + ',NG'
        if k == 'SIH': return 'SIH,' + (list(S) + ['-1'])[0]
        if k == 'CSY': i = new(); S[i] = dict(t=P[0], name='System', f=[''] * 20, g=[]); return 'CSY,' + i if len(P) == 2 else 'ERR'
        if k == 'DSY': return 'DSY,OK' if S.pop(P[0], None) else 'ERR'
        if k == 'SIN' and P[0] in S:
            x = S[P[0]]; L = list(S)
            if len(P) == 1: f = x['f']; return ','.join(['SIN', x['t'], x['name']] + f[0:4] + [''] * 5 + [near(L, P[0], -1), near(L, P[0], 1), (x['g'] + ['-1'])[0], (['-1'] + x['g'])[-1], '1', f[9], f[10], '', '', '', '', f[16], f[17], f[18], f[19], '0', ''])
            if len(P) != 22 or len(P[1]) > 16: return 'ERR'
            x['name'] = P[1] or x['name']; x['f'] = [n or w for n, w in zip(P[2:], x['f'])]; return 'SIN,OK'
        if k == 'AGC' and P[0] in S: i = new(); S[P[0]]['g'].append(i); G[i] = dict(name='Group', f=[''] * 6, c=[]); return 'AGC,' + i
        if k == 'GIN' and P[0] in G:
            x = G[P[0]]; sy = next(i for i in S if P[0] in S[i]['g'])
            if len(P) == 1: return ','.join(['GIN', 'C', x['name'], x['f'][0], x['f'][1], '-1', near(S[sy]['g'], P[0], 1), sy, (x['c'] + ['-1'])[0], (['-1'] + x['c'])[-1], '1', '', '', '', '0'])
            if len(P) != 8 or len(P[1]) > 16: return 'ERR'
            x['name'] = P[1]; x['f'] = P[2:]; return 'GIN,OK'
        if k == 'ACC' and P[0] in G: i = new(); G[P[0]]['c'].append(i); C[i] = dict(name='Channel', frq='', mod='AUTO', f=[''] * 14); return 'ACC,' + i
        if k == 'DCH' and P[0] in C:
            C.pop(P[0]); [g['c'].remove(P[0]) for g in G.values() if P[0] in g['c']]; return 'DCH,OK'
        if k == 'CIN' and P[0] in C:
            x = C[P[0]]; g = next(i for i in G if P[0] in G[i]['c']); f = x['f']
            if len(P) == 1: return ','.join(['CIN', x['name'], x['frq'], x['mod']] + f[0:7] + [near(G[g]['c'], P[0], -1), near(G[g]['c'], P[0], 1), '1', g] + f[7:14])
            if len(P) != 18 or len(P[1]) > 16 or (P[2] and not FR(P[2])) or (P[3] and P[3] not in MD): return 'ERR'
            x['name'] = P[1] or x['name']; x['frq'] = P[2] or x['frq']; x['mod'] = P[3] or x['mod']; x['f'] = [n or w for n, w in zip(P[4:], f)]; return 'CIN,OK'
        return 'ERR'
    if M['prog']: return k + ',NG'
    if k == 'PRG': M['prog'] = not o.get('menu'); return 'PRG,NG' if o.get('menu') else 'PRG,OK'
    if k == 'KEY': M['keys'].append(c[4:]); M['tuned'] = '' if P[0] == 'S' else M['tuned']; return 'KEY,OK' if len(P) == 2 and P[0] in 'HSL' and P[1] == 'P' else 'ERR'
    if k in ('VOL', 'SQL'):
        w = k.lower()
        if not P: return '%s,%d' % (k, M[w])
        if not P[0].isdigit() or int(P[0]) > (29 if k == 'VOL' else 19): return 'ERR'
        M[w] = int(P[0]); return k + ',OK'
    if k == 'QSH':
        if len(P) != 13 or not FR(P[0]) or P[2] not in MD: return 'ERR'
        M['tuned'] = P[0]; return 'QSH,OK'
    g = o.get('glg'); return {'MDL': 'MDL,BCD996P2', 'VER': 'VER,Version 1.07.03', 'PWR': 'PWR,%d,%s' % (o.get('rssi', 90), o.get('frq', '08536875')), 'GLG': 'GLG,' + ','.join(g) if g else 'GLG,,,,,,,,,,'}.get(c, 'ERR')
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
        a = do(c, o); time.sleep(o.get('slow', 0) if M['prog'] else 0)
        if len(sys.argv) < 5 or mode != 'mute':
            json.dump(M, open(st + '.mem.t', 'w')); os.replace(st + '.mem.t', st + '.mem')
        os.write(m, a.encode('latin1') + b'\r')
