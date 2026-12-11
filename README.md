# 말랑 FC

7대7 축구 커리어 게임 — 한 선수를 키우고 조종하는 커리어(뉴스타사커), 깊은 전술 엔진(FM), 직접 하는 경기(피파 커리어).

- `index.html` — 게임 (선수 만들기 → 허브 → 경기 → 결과)
- `sim.html` — 분석실 (배속 시뮬, 전술 보드, 히트맵·패스맵·슈팅맵, 경기 리포트)
- `js/career_match.js` — 경기 엔진 (`cmNew`, `cmStep`)
- `js/career_stats.js` — 경기 기록·선수 평점
- `js/career_ui.js` — 커리어 화면
- `tools/simnode.js` — Node로 대량 시뮬 (`node tools/simnode.js tools/jobs/basic.js 120`)
- 캐릭터 그리기·소리(`draw.js`, `cosmetics.js`, `audio.js` 등)는 꾹꾹 대기실에서 가져온 복사본

배포: `sh tools/bump.sh` → 커밋 → push (GitHub Pages, main / root)
