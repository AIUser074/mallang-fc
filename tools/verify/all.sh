#!/bin/bash
# 배포 전 전체 검증(약 70분, 2코어): bash tools/verify/all.sh 이름 [엔진파일]  → /home/claude/work/이름/ 에 결과. 끝난 조각은 건너뛰므로 끊겨도 다시 돌리면 이어짐
cd "$(dirname "$0")/../.." || exit 1
D=/home/claude/work/$1; mkdir -p $D/lg $D/cal; [ -f $D/eng.js ] || cp ${2:-js/career_match.js} $D/eng.js; E="--eng $D/eng.js"
sim(){ [ -s "$1" ] || { node tools/simnode.js "${@:2}" $E > "$1.tmp" 2>>$D/err && mv "$1.tmp" "$1"; }; }
for k in 0 1 2 3 4 5 6; do sim $D/lg/p$k.json tools/jobs/tacflat.js 240 --from $((k*240)) --raw; done
sim $D/stall.txt tools/jobs/stall.js 24
sim $D/weak.txt tools/verify/weak.js 384
sim $D/anom.txt tools/jobs/anom.js 120
cat js/avatar.js js/names.js js/world.js js/season.js js/club.js > $D/cal_gen.js; grep "^function pfHash" js/profile.js >> $D/cal_gen.js; cat js/aiadapt.js tools/verify/cal_body.js >> $D/cal_gen.js
for k in 0 1 2 3; do sim $D/cal/p$k.json $D/cal_gen.js 160 --from $((k*160)) --raw; done
touch $D/fin
