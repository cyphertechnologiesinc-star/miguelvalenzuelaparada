#!/bin/sh
# Validación mínima del sitio estático antes de cualquier deploy (preview o producción).
# 1) todo .js compila; 2) todo HTML parsea y cada <img> trae alt, width y height; 3) sin enlaces a vercel.app;
# 4) sin `filter:` sobre imágenes grandes en el CSS (requisito del paso 05).
set -e
SRC="${1:-.}"
cd "$SRC"
fallos=0
for f in js/*.js; do [ -f "$f" ] && node --check "$f"; done
/usr/bin/python3 -I - <<'PY' || fallos=1
import glob, re, sys
from html.parser import HTMLParser
class P(HTMLParser):
    def __init__(s, f): super().__init__(); s.f=f; s.err=[]
    def handle_starttag(s, tag, attrs):
        a=dict(attrs)
        if tag=="img":
            for k in ("alt","width","height"):
                if k not in a: s.err.append(f"{s.f}: <img src={a.get('src')}> sin {k}")
bad=0
for f in glob.glob("**/*.html", recursive=True):
    t=open(f,encoding="utf-8").read()
    p=P(f); p.feed(t)
    for e in p.err: print(e); bad+=1
    if "vercel.app" in t: print(f"{f}: enlace a vercel.app"); bad+=1
for f in glob.glob("css/*.css"):
    t=open(f,encoding="utf-8").read()
    for m in re.finditer(r"filter\s*:\s*(grayscale|blur|contrast|brightness)", t):
        print(f"{f}: filter sobre imagen ({m.group(0)}) — hornear en el archivo"); bad+=1
sys.exit(1 if bad else 0)
PY
[ "$fallos" = 0 ] && echo "validar.sh: OK" || { echo "validar.sh: FALLOS"; exit 1; }
