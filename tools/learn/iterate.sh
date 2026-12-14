#!/bin/sh
# re-fit the learned models against the engine until they stop moving: sh tools/learn/iterate.sh <rounds> [workdir]
# each round: play with the current coefficients, collect data, fit, write the new coefficients into js/career_match.js
R=${1:-3};W=${2:-/tmp/learn};mkdir -p $W
for i in $(seq 1 $R); do
  node tools/simnode.js tools/learn/passjob.js 150 2>/dev/null | tail -1 > $W/pass.json; node tools/simnode.js tools/learn/carryjob.js 100 2>/dev/null | tail -1 > $W/carry.json
  PW=$(grep -o 'CM_PASSW=\[[^]]*\]' js/career_match.js | sed 's/CM_PASSW=//'); CW=$(grep -o 'CM_CARRYW=\[[^]]*\]' js/career_match.js | sed 's/CM_CARRYW=//')
  echo "== round $i"; node tools/learn/fit.js pass $W/pass.json "$PW" > $W/pf.txt; P=$?; node tools/learn/fit.js carry $W/carry.json "$CW" > $W/cf.txt; C=$?
  grep -E '최대 오차|양성' $W/pf.txt $W/cf.txt
  NP=$(sed -n 's/^새 계수 //p' $W/pf.txt); NC=$(sed -n 's/^새 계수 //p' $W/cf.txt)
  sed -i "s/CM_PASSW=\[[^]]*\]/CM_PASSW=$NP/; s/CM_CARRYW=\[[^]]*\]/CM_CARRYW=$NC/" js/career_match.js
  if [ $P -eq 0 ] && [ $C -eq 0 ]; then echo "안정 (둘 다 3%p 안)"; break; fi
done
