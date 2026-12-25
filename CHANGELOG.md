# 변경 이력 (CHANGELOG)

## 2026-12-25 — 관리자 화면 수정 운영 배포, `main` 병합

- 사용자가 배포와 병합을 승인했다. `fix/admin-escape` 브랜치에서 `wrangler deploy`를 실행했다. 운영 버전 `8d07ff7b-22ba-4b26-9ad4-15cb3ba0ff68`이 트래픽 100%를 받는다. 되돌릴 때 쓸 이전 버전은 `d2eca741-90da-45f6-9ba2-9566a2af965e`이다.
- 확인: 배포 뒤 `/`와 로그인 전 `/admin`이 200, 로그인 전 `/admin/<id>`가 401, 설문 출처의 `/submit` 사전 요청이 200으로 응답했다. 전체 테스트 16개 통과. 로그인한 관리자 화면과 실제 응답은 열어 보지 않았다.
- 배포를 확인한 뒤 수정 커밋을 `main`에 빠른 전진 병합해 푸시한다. 설문 화면(`index.html`)은 바뀌지 않았다.
- 작업자: Claude Code / Opus 5.6

## 2026-12-25 — 관리자 화면에서 제출값을 글자로만 표시하도록 수정 (로컬 커밋, 배포 승인 대기)

- 로그인 없이 받는 `/submit`의 `total`과 `saju.raw`가 `/admin` 목록과 상세 화면에 그대로 들어갔다. 네 곳을 기존 `esc()`로 감쌌다. 출력할 때 처리하므로 이미 저장된 응답에도 적용된다. 설문 화면과 문항, 채점, 저장 방식은 바꾸지 않았다.
- 확인: 새 테스트가 수정 전에는 실패하고 수정 뒤에는 통과했다. 전체 16개 통과. 운영 응답은 열어 보지 않았다.
- 저장소가 공개라서 배포보다 먼저 푸시하지 않는다. 사용자가 승인하면 푸시와 `wrangler deploy`를 함께 한다. 그때까지 운영 Worker는 고치기 전 상태다.
- 관련 파일: `worker.js`, `test/admin-escape.spec.js`
- 작업자: Claude Code / Opus 5.6

## 2026-12-20 — 설문 디자인 운영 반영 확인

- Linux 기준 반영 커밋 `00bac46`의 GitHub Actions 일반 검사 `50509465927`이 성공했다. 분리 브랜치를 `main`에 빠른 전진 병합해 `origin/main`으로 푸시했다.
- GitHub Pages 기본 주소의 HTTP 200 응답에서 새 `--glass-control` 스타일을 다시 읽어 확인했다. 응답 수집 Worker는 변경하거나 재배포하지 않았다. 관련 파일: `RESULT.md`. 작업자: Codex / GPT-6. 원격 동기화 성공.

## 2026-12-20 — 설문 선택 조작부 유리 질감 정돈

- 사용자 지시에 따라 기존 HTML·JavaScript 구조를 유지하면서 공식 Liquid Glass 문서의 작은 조작부 원칙을 Astryx Chocolate 설문에 맞춰 적용했다. 예/아니오·이전·코드 복사 버튼만 반투명 면과 윗면 반사를 쓰고 본문 카드는 유지했다.
- 로컬 기능 테스트 15개와 시각·레이아웃 검사 360·390·430·768·1024·1440px 6개 통과. GitHub Actions의 Linux 기준 생성 작업 `50508831650` 성공: 기존 40장은 동일하고 새 1440px 8장만 추가했다. 관련 파일: `index.html`, `DESIGN.md`, `playwright.config.js`, `.github/workflows/test.yml`, `e2e/baselines/w1440/`, `RESULT.md`.
- 작업자: Codex / GPT-6. 원격 동기화와 운영 반영 결과는 후속 기록에 남긴다.

## 2026-12-04 — 커서 장식 제거 운영 반영 승인

- 사용자 “응 반영해” 승인에 따라 커서 장식 제거분의 커밋·main 병합·기존 경로 배포를 진행한다. 터치·스와이프·실데이터·접근 제한을 유지한다.
- 기존 브라우저 32개 화면 검증 완료. PR 검사와 배포 결과는 `C:/AI Projects/cursor-effects-deployment-2026-12-04.md`에 기록한다.
- 작업자: Codex. 이 기록 시점에는 운영 반영 진행 중이며 성공을 미리 주장하지 않는다.

## 2026-12-04 — 폰·태블릿 중심으로 커서 전용 장식 제거

- 사용자 지시: 마우스 커서 반응 효과는 불필요하며 폰·태블릿을 더 많이 사용함.
- EunhoFX 초기화에서 커서 추적 조명(light)·자석 이동(magnetic)의 해당 연결만 제거. 기본 버튼 상태·포커스, 터치/클릭·드래그, 숫자·선택·완료 효과 유지. 라이브러리 공통 API와 라이선스는 그대로.
- 기존 Astryx 테마·색·폰트·배치를 유지하고 HIG의 터치·키보드 피드백도 유지.
- 검증: 1440·1024·390px 초기/입력 화면과 일반 모션 PC에서 .fx-light 및 장식용 pointermove 등록 0, 페이지 오류·가로 넘침 0. 합성 로컬 화면에서 시작→동의 화면 전환 확인. 제출·채점 로직 미변경. 실제 신청 전송은 하지 않음.
- 관련 파일: `index.html`, `DESIGN.md`, `RESULT.md`.
- 동기화: 작업 브랜치에서 커밋·push 대상으로 준비. main 병합·운영 배포는 아직 하지 않음. 실제 동기화 결과는 C:/AI Projects/RESULT.md에 기록.
- 작업자: Codex

## 2026-12-01 — gemini-frontend-design 9차 글꼴 두 벌·보조 글자 13px

- 무엇: google-gemini/demolab `gemini-frontend-design` 규칙(Apache-2.0). 글꼴을 Pretendard(본문)와 Fraunces(제목) 두 벌로 줄였다(Albert Sans·JetBrains Mono 제거, 결과 코드 칸은 본문 글꼴 + 고정폭 숫자). `--duration-medium` 300ms → 240ms. 리커트 양끝 말·안내 글 등 보조 글자 12px → 13px(`--text-supporting-size`, 2xs·xs·sm 13px).
- 왜: 은호당님 지시(12-01, "제미나이 스킬을 바탕으로 모두 과감하게 적용해도 돼"). 문항·계산·저장·전송과 색은 그대로.
- 커밋: `4a865f0`(글꼴), `bf64f4a`(보조 글자 13px), 기준 그림 `8b7aa48`…`450721b`(8회), `fca3358`·`4e31729`·`56cde9a`·`7875869`(각 CI run 결과물). PR #5 → `6037ab1`(12-01 20:01 KST 병합). CI 통과 run 46632049423·46632057962.
- 배포: GitHub Pages(pages-build-deployment run 46632402373 성공). 공개 `index.html` 해시가 저장소와 같고, 표지 1440·390과 동의 화면 390을 공개 주소에서 확인했다. 응답 수집 워커(`worker.js`)는 바꾸지 않아 다시 배포하지 않았다.
- 관련 파일: `index.html`, `e2e/baselines/`
- 작업자: Grok Bot (백업: `C:\Users\phlog\ai-audit\backups\20261201-1825-round9b\`)

## 2026-11-30 — 주요 화면 Playwright 시각 회귀

- 무엇: 표지·동의·기본 정보·긴 예/아니오·리커트·긴 선택지·칩·결과 화면을 360·390·430·768·1024 너비에서 찍어 기준 그림과 비교한다. GitHub Actions `playwright` 잡이 `npm run test:visual`을 실행한다. 라이트 테마와 `prefers-reduced-motion`으로 고정하고, 가로 넘침·겹침·어절이 갈라지는 줄바꿈도 같이 본다. 360·390 표지에서 `BFI-10`이 붙임표 뒤에서 갈라지고 `외`가 줄 앞에 떨어져, 척도 이름과 `Wei 외 2007`·`Diener 외 1985`만 한 줄로 붙였다.
- 왜: eunho-fx와 한국어 줄바꿈·하단 단추 정렬 이후 화면이 좁은 폰과 태블릿에서 어긋나도 테스트가 잡지 못했다.
- 관련 파일: `index.html`, `e2e/screens.spec.js`, `e2e/baselines/`, `playwright.config.js`, `package.json`, `package-lock.json`, `.github/workflows/test.yml`, `README.md`, `.gitignore`
- 작업자: Cursor Cloud Agent
- 남은 일: 배포하지 않음. 기준 그림은 Linux Chromium 기준이다.

## 2026-11-30 — 기록 보충: 11-28 하단 단추 줄 정렬 커밋

- 무엇: 11-28 20:19 커밋 `0eabd5b`가 기록 없이 들어가 있었다. 넓은 화면에서 하단 바 안쪽 폭이 본문보다 양옆 20px 넓었고, 380px 이하에서는 여백이 4px 어긋나 있어 폭과 좌우 여백만 본문에 맞췄다(pritamux/gridlines 정렬 점검, MIT © Pritam Paul). 색·구조 그대로. 이미 push·배포됨.
- 관련 파일: `index.html`
- 작업자: Grok Bot (은호당님 승인 '1부터 12까지 전부', 주간 점검 11-30 적용. 백업: `C:\Users\phlog\ai-audit\backups\20261130-1035-weekly\`)

## 2026-11-25 — libraries.dev 효과 적용 (eunho-fx)

- 무엇: 은호당님 지시("libraries.dev 효과 컴포넌트 중 어울리는 것을 내 AI 페이지 전부에 적용"). libraries.dev 라이브러리(border-beam·thinking-orbs·liquid-gooey·metal-fx·img-fx)는 React 18 전용이라, 같은 효과를 React 없이 쓰는 공용 파일 eunho-fx 1.0(CSS+JS, gzip 약 10KB, thinking-orbs 엔진 MIT 포함)을 붙였다.
- 이 페이지에 쓴 것: 첫 제목·마지막 닉네임 금빛, '시작하기'·'동의합니다' 단추 둘레 빛, 문항에 답하면 그 카드 밑줄 빛, 결과의 사주 궁합 기둥이 현상되듯 드러나고 빛 한 바퀴, 주 단추 자석. 기존 페이지 넘김 애니메이션은 그대로 둠.
- 관련 파일: `index.html`, `CHANGELOG.md`
- 남은 일: 커밋·푸시·`wrangler deploy`는 은호당님 승인 후.
- 지킨 것: 계산·저장·전송 로직과 글자(문구)는 바꾸지 않았다. `prefers-reduced-motion`이면 움직임이 모두 멈추고, 자석·커서 빛은 마우스가 있는 큰 화면에서만 켜진다. 화면 밖·숨은 탭에서는 멈춘다.
- 작업자: Grok Bot (백업: `C:\Users\phlog\ai-audit\backups\20261125-2045\`)

## 2026-11-21 — 저장소 점검

- 무엇: 머지 뒤 저장소를 점검했다. 쓰이지 않는 Pretendard Light를 뺐다. 입력칸이 없는 문항의 잘못된 `for`를 뺐다. 관리자 화면의 포커스 링과 44px 높이를 보강했다. 채점 함수에 최소 테스트를 더했다. README에서 없는 `sw.js` 설명을 고쳤다.
- 왜: 동작·주소·저장 형식은 유지한 채, 확인된 접근성·용량·문서 어긋남만 고치기 위해.
- 관련 파일: `index.html`, `worker.js`, `test/score.spec.js`, `vitest.config.js`, `README.md`, `fonts/Pretendard-Light.subset.woff2`(삭제), `CHANGELOG.md`
- 작업자: Cursor Cloud Agent (Grok Bot 구록이 경유)
- 남은 일·확인 필요: 워커 화면 수정은 저장소에만 있다. Cloudflare에 반영하려면 사람이 `설치안내.md`대로 워커를 다시 넣어야 한다. 이번 점검에서는 배포하지 않음.

## 2026-11-13 — astryx 테마 이식으로 UX/UI 정비

- 무엇을 바꿨는지 / 사용자 지시: "astryx와 stageshow를 활용해 웹에 배포된 사이트 UXUI 손보기", 테마만 이식하고 HIG는 보조 기준. React로 다시 쓰지 않고 `index.html`의 스타일만 Astryx Chocolate 0.7.16 토큰(색, 글꼴, 크기, 모서리, 간격)으로 바꿨다. 라이트·다크는 `color-scheme`과 테마의 `light-dark()`를 따른다. 한국어 폴백은 Apple SD Gothic Neo / Pretendard. stageshow 일러스트는 마케팅 히어로가 없어 넣지 않았다. 문항·채점·URL·Worker·KV 설정은 그대로다.
- 왜: 설문 분위기가 따뜻한 먹색·한지·놋빛이라 Chocolate가 Stone보다 맞다. Stone 0.7.16 악센트는 차가운 잉크색이라 기존 화면이 로즈 베이지를 다시 박아 두고 다크만 강제했다. 테마 토큰으로 바꾸면 라이트(한지)와 다크(먹)가 한 팔레트에서 나오고, 포커스·44px·reduced-motion은 토큰이 비운 자리만 HIG로 메운다.
- 관련 파일: `index.html`, `vendor/astryx/theme-chocolate.css`, `vendor/astryx/fonts.css`, `vendor/astryx/LICENSE`, `fonts/albert-sans-latin-wght-normal.woff2`, `fonts/fraunces-latin-full-normal.woff2`, `fonts/jetbrains-mono-latin-400-normal.woff2`, `fonts/LICENSE-*.txt`, `manifest.webmanifest`, `DESIGN.md`, `CHANGELOG.md`. 제거: `astryx-stone-0.7.16.css`, `ASTRYX-LICENSE-0.7.16.txt`
- 작업자: Cursor Cloud Agent (Grok Bot 구록이 경유)
- 남은 일·확인 필요: 배포는 하지 않음. GitHub Pages는 이 PR을 머지해야 바뀐다. `@scope`가 없는 2024년 이전 브라우저는 `astryx-base` 폴백 토큰만 쓴다. 실기기 360px·VoiceOver는 헤드리스 스크린샷으로만 확인했다. 라이트 보조 글자는 테마 `--color-text-secondary`가 카드 위에서 AA 미달이라 `--text-quiet`로 보정했다.

## 2026-11-16 — Astryx Stone 설문 화면 정돈

- 무엇: Astryx Stone 0.7.16(MIT)을 로컬 CSS로 연결하고 입력·문항·결과 면, 본문 대비, 포커스와 좁은 화면 여백을 보강했다. 기존 로즈 베이지 정체성·설문·점수·Worker 흐름은 유지했다.
- 왜: 설문 동작을 바꾸지 않고 시각 토큰과 포커스 상태를 일관되게 하기 위해.
- 관련 파일: `index.html`, `astryx-stone-0.7.16.css`, `ASTRYX-LICENSE-0.7.16.txt`, `DESIGN.md`
- 작업자: Cue AI assistant
- 남은 일·확인 필요: 합성 입력으로 렌더링·포커스·좁은 화면 확인 후 로컬 커밋. 푸시·배포는 하지 않음.

## 2026-11-02 — AGENTS.md 새로 만듦

- 무엇: 에이전트가 먼저 읽을 짧은 `AGENTS.md`(목적·구성·주의)를 만듦. 내용은 README·CHANGELOG에서 확인한 것만.
- 관련 파일: `AGENTS.md`(새로)
- 작업자: Grok Bot (은호당님 승인 'A와 C부터', 점검 Page 자동 적용 항목)

## 2026-11-02

- **워커 개발 도구·테스트·CI 추가.** `package.json`과 lockfile로 wrangler·vitest를 고정. `worker.js`의 관리자 인증(Bearer·`?key=`·세션 쿠키)과 `/submit` 레이트 리밋(IP당 1분 60회)을 로컬에서 검사. GitHub Actions가 push·pull request에서 `npm test`를 실행하며 시크릿은 필요 없음. 설문·워커 동작은 변경 없음.

## 2026-10-27

- **설문 화면을 Apple 디자인 가이드라인(HIG) 기준으로 다듬음.** `index.html`의 스타일만 교체. 먹색·한지색·놋빛·주사홍·쪽빛 팔레트 값은 그대로 두고, 묶음 카드·알약 버튼·44px 터치 영역·유리 재질 아래 막대·시스템 글꼴 우선으로 바꿈. 문항·채점·JS·워커는 변경 없음. 경고·뱃지 글자에만 주사홍을 밝게 한 톤(`#D98A80`)을 추가.

## 2026-10-07

- **설치안내.md 중복 구간 제거** (75fc9f9). 문서 앞부분(제목·도입·1~2단계)과 뒷부분(3~7단계·Supabase)이 각각 두 번씩 들어가 191줄로 부풀려져 있었음. 헤더 인증 설명이 포함된 완전한 복사본 하나만 남기고 99줄로 정리.

## 2026-10-06

- **관리자 인증에 `Authorization: Bearer` 헤더 지원** (5314d43). 기존에는 `?key=` 쿼리 파라미터로만 인증해서 관리자 키가 브라우저 히스토리·프록시 로그에 남을 수 있었음. 이제 `Authorization: Bearer <ADMIN_KEY>` 헤더를 우선 확인하고, `?key=`는 하위 호환용으로 유지. 기존 북마크·PWA 매니페스트는 그대로 동작.
- **`/submit` 레이트 리밋 추가** (5314d43). 제한이 없어 스팸·봇이 아무 데이터나 밀어넣을 수 있었음. IP당 1분 60회 초과 시 `429 + Retry-After: 60` 반환. KV(`DB`)에 2분 TTL 카운터 사용. 정상 설문 속도에는 영향 없음.
- **설치안내.md에 헤더 인증 사용법 추가** (aa4aa54). 6단계에 curl 예시와 함께 문서화.
- **루트 README.md 추가** (9516d66). 저장소 첫 화면용 프로젝트 설명.
