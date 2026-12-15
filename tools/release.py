#!/usr/bin/env python3
"""Release vorbereiten: python3 tools/release.py <versionCode> <versionName> "Neuerung 1" "Neuerung 2" ...
Schreibt docs/version.js, docs/sw.js (VERSION + FILES) und update.json (ohne APK-Größe;
die trägt der GitHub-Bau ein, sobald die APK fertig ist)."""
import hashlib, json, os, re, sys, datetime
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
docs = os.path.join(root, 'docs')
code, name, notes = int(sys.argv[1]), sys.argv[2], sys.argv[3:]
with open(os.path.join(docs, 'version.js'), 'w', encoding='utf-8') as f:
    f.write('/* wird von release.sh geschrieben */\nwindow.TZ_VER = { code: %d, name: "%s" };\n' % (code, name))
files = []
for r, _, fs in os.walk(docs):
    for x in fs:
        rel = os.path.relpath(os.path.join(r, x), docs).replace(os.sep, '/')
        if rel not in ('sw.js', '.nojekyll'): files.append(rel)
files.sort()
h = hashlib.sha256()
for rel in files:
    h.update(rel.encode()); h.update(open(os.path.join(docs, rel), 'rb').read())
sw = os.path.join(docs, 'sw.js'); s = open(sw, encoding='utf-8').read()
s = re.sub(r"const VERSION = '[^']*';", "const VERSION = '%d-%s';" % (code, h.hexdigest()[:10]), s)
s = re.sub(r"const FILES = \[.*?\];", 'const FILES = ' + json.dumps(files, ensure_ascii=False).replace('","', '", "') + ';', s, flags=re.S)
open(sw, 'w', encoding='utf-8').write(s)
up = os.path.join(root, 'update.json'); u = json.load(open(up, encoding='utf-8'))
u.update(versionCode=code, versionName=name, date=datetime.date.today().isoformat())
if notes: u['notes'] = notes
open(up, 'w', encoding='utf-8').write(json.dumps(u, ensure_ascii=False, indent=2) + '\n')
print('Version', code, name, '·', len(files), 'Dateien')
