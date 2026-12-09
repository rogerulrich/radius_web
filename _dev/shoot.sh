#!/bin/bash
# shoot.sh <page.html> <name> : Desktop 1440 + Handy 320/390 Screenshots + Extrakt der lokalen Seite
B="$HOME/.claude/skills/gstack/browse/dist/browse.exe"
cd /c/Users/roger.ulrich/source/repos/Roger/radius_web
p=$1; n=$2
"$B" useragent "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36" >/dev/null
for vp in 1440x900 320x700 390x844; do
  "$B" viewport $vp >/dev/null
  "$B" goto "http://localhost:8000/$p" >/dev/null
  "$B" wait --load >/dev/null 2>&1
  "$B" eval _dev/_scroll.js >/dev/null
  "$B" screenshot _dev/shots/$n-${vp%%x*}.png >/dev/null
  "$B" eval _dev/_extract.js --raw > _dev/shots/$n-${vp%%x*}.json
done
echo shot $n
