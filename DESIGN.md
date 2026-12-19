# 매칭 설문 디자인 시스템

## 2026-12-20 — 선택 조작부의 유리 질감

- 기존 HTML·JavaScript 구조와 Astryx Chocolate 팔레트를 유지한다. 공식 Liquid Glass UI는 React 19 구성요소여서 이 사이트에 이식하지 않고, 문서의 작은 조작부 중심 원칙을 CSS로 적용한다.
- 예/아니오 선택, 이전 버튼, 결과 코드 복사 버튼에만 반투명 면과 윗면 반사를 준다. 선택된 답과 기본 다음 버튼은 불투명한 Chocolate 강조색으로 남겨 상태와 대비를 분명히 한다. 문항 카드와 본문은 읽기 좋은 종이 면을 유지한다.
- 움직임은 새로 추가하지 않는다. 기존 44px 이상 터치, 포커스, 강제 색상, 밝고 어두운 테마를 유지한다.

## 현재 기준 — 2026-11-13

- 시각 기반은 Astryx Chocolate(`@astryxdesign/theme-chocolate` 0.7.16, MIT)이다. `vendor/astryx/theme-chocolate.css`를 로컬에 두고 `<html data-astryx-theme="chocolate">`로 켠다. 색·글자 크기·모서리·간격은 그 토큰을 쓴다.
- Chocolate를 고른 이유: 설문은 먹색·한지·놋빛에 가까운 따뜻한 편지다. Stone의 악센트는 차가운 잉크(`#25252a` / `#f0f0f9`)라서, 기존 화면은 로즈 베이지를 다시 하드코딩해야 했다. Chocolate 팔레트(`#8C5927`, `#B88859`, `#EDE4D4`, `#FFFCF7`, 어두운 면 `#141010`)가 그 온기를 테마 안에서 가진다.
- 제품에서 의미가 있는 색만 토큰에 대응한다. 경고·빠진 문항·탈락 뱃지는 `--color-text-error`. 맞음 안내는 `--color-text-success`. 본문 보조 글자는 라이트 카드 위에서 `--color-text-secondary`가 WCAG AA에 못 미쳐, 라이트에서는 본문색과 섞은 `--text-quiet`를 쓴다.
- Apple HIG는 토큰이 정하지 않는 것만 보조한다. 터치 44px(`--target-min`), `:focus-visible` 링, `color-scheme: light dark`, `prefers-reduced-motion`, 안전 영역.
- 한국어는 Astryx 글꼴(Albert Sans, Fraunces) 뒤에 Apple SD Gothic Neo, Pretendard, 맑은 고딕을 둔다. 글꼴 파일은 로컬이다. 문항 문구와 단일 열 흐름은 바꾸지 않는다.
- stageshow 일러스트는 넣지 않는다. 표지는 제품 홍보 히어로가 아니라 은호의 편지다.

## 2026-12-04 — 터치 중심 효과 기준

사용자는 폰·태블릿을 더 많이 사용하므로 커서 추적 조명·자석 이동·포인터 기울기 같은 장식을 사용하지 않는다. 효과는 터치/클릭·선택·처리 완료 상태에서 드러나게 한다. 기본 상태 색·키보드 포커스와 실제 조작용 드래그는 유지한다.
