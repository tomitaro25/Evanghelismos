#!/bin/bash
# Porneste aplicatia local si ruleaza toate testele, cate 4 deodata. Iesire 0 = totul bine. Cere node cu playwright si python3.
cd "$(dirname "$0")" || exit 1
mkdir -p out
python3 -m http.server 8148 -d .. >/dev/null 2>&1 & srv=$!
trap 'kill $srv' EXIT
sleep 1
ls [0-9][0-9]-*.js | xargs -P4 -I{} sh -c 'timeout 110 node {} > out/{}.log 2>&1; r=$?; echo "{} iesire $r, OK: $(grep -c ^OK out/{}.log)"; grep "^BUG\|^ESEC" out/{}.log | cut -c1-600; exit $r'
