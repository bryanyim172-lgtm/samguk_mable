## 공통 이미지 표시 규격
- 새 이미지 에셋을 추가하거나 표시 크기를 수정하기 전에 `docs/IMAGE_ASSET_STANDARDS.md`를 확인한다.
- 기본 오브젝트 이미지 프레임은 96×96dp(96 CSS px)이며 `.game-art-frame`을 사용한다. 원본 종횡비를 유지하고 원본 파일을 불필요하게 리사이즈하지 않는다.
- 다중 타일 footprint 에셋은 별도 크기 정의를 허용하되 원본 비율/해상도 보존 규칙은 동일하게 적용한다.

# 개발 가이드

## 이미지 아틀라스·스프라이트 시트 재발 방지 규칙 (필독)

- 원본 아틀라스 URL을 그대로 `img` 또는 SVG `image`에 넣고 화면 크기만 줄이는 방식은 금지한다. 이 방식은 시트 전체가 노출되는 문제를 재현할 수 있다.
- CSS `background-position`, SVG `viewBox`/중첩 SVG만으로 crop이 된다고 가정하지 않는다. 화면에서 실제 셀 하나만 표시되는지 검증 전에는 완료로 판단하지 않는다.
- 성공 사례: 원소 보행 스프라이트(v144). 4×4 원본 시트를 Canvas에서 16개 개별 PNG로 실제 분할하고, 다른 군주와 동일한 개별 `img` 출력 경로로 표시해 해결했다. 이전 CSS crop 방식은 실패했으므로 재사용하지 않는다.
- 새 아틀라스 작업은 위 성공 구현을 먼저 찾아 재사용한다. 가능하면 빌드 시점에 개별 이미지 파일로 분할해 저장소에 넣고, 브라우저에서는 개별 PNG만 출력한다. 런타임 Canvas 분할은 원본 호스트의 CORS를 확인하지 않고 사용하지 않는다.
- 구현 후 반드시 원본 전체 시트가 아니라 선택한 단일 셀만 나오는지 확인한다. 아틀라스 원본 URL과 개별 셀 URL을 구분하고, 네트워크 로드/이미지 크기/DOM 출력 결과를 검증한다.
- 거점 아틀라스 작업 실패 이력: v162~v166에서 SVG 기반 crop을 반복했으나 사용자 실기에서 이미지 미표시 또는 원본 전체 시트 노출. 이 방식 재시도 금지. 개별 PNG 분할 방식으로 전환한다.
- 이 규칙은 성, 특수 상점, 전략 거점, 군주/장수 스프라이트 등 모든 아틀라스에 공통 적용한다.



## 프로젝트 기준

- 저장소: https://github.com/bryanyim172-lgtm/samguk_mable
- 안정 브랜치: `main`
- 개발 브랜치: `ai/chatgpt-development`
- GitHub Pages: https://bryanyim172-lgtm.github.io/samguk_mable/
- 실행 진입점: `index.html`
- 안정 기준 버전: **v60**

## 소스 구조

```text
samguk_mable/
├── index.html                    # 모바일 실행용 단일 HTML, 빌드 산출물
├── index.template.html           # HTML 골격과 빌드 마커
├── src/
│   ├── styles.css                # 기존 인라인 CSS
│   ├── mobile-diagnostics.js     # 모바일 진단 패널
│   ├── assets/
│   │   └── lord-walk-sprites.js   # 용량이 큰 군주 보행 스프라이트 데이터
│   └── game/
│       ├── 00-foundation-and-map.js
│       ├── 10-gameplay-and-ui.js
│       ├── 20-character-assets.js
│       └── 30-character-tools.js
├── scripts/
│   └── build.mjs                  # 원본을 단일 HTML로 조립
├── docs/
│   ├── CHANGELOG.md               # 누적 변경 이력
│   └── DEVELOPMENT.md             # 소스 구조 및 빌드 규칙
├── .github/workflows/validate.yml # 자동 검사
├── README.md
└── HANDOFF.md
```

## 소스 조립 방식

현재 게임은 하나의 공유 실행 스코프에 의존하는 레거시 코드다. 이번 1차 구조화에서는 동작 변경 위험을 줄이기 위해 파일을 독립 ES module로 바꾸지 않았다. 기능 경계에서 순서가 보존되는 소스 조각으로 분리하고, 빌드 시 원래 순서대로 하나의 인라인 스크립트로 조립한다.

- 게임 소스 조각의 파일명 숫자 접두어는 실행 순서다.
- 전역 함수/상수의 선언 순서를 임의로 바꾸지 않는다.
- `src/assets/lord-walk-sprites.js`는 큰 이미지 데이터만 보관하며, 빌드 시 기존 선언 위치에 삽입한다.
- 게임 코드를 수정할 때는 해당 기능 조각만 확인하고, 빌드 결과의 diff를 검토한다.
- 향후 실제 독립 모듈화는 의존 관계를 확인하며 별도 단계로 진행한다.

## 빌드 및 검사

Node.js 20 이상에서 실행한다.

```bash
node scripts/build.mjs
node --check .build/game.js
node --check src/mobile-diagnostics.js
git diff -- index.html
```

빌드는 `index.template.html`, `src/` 파일을 조립해 루트 `index.html`을 생성한다. `.build/game.js`는 구문 검사 전용 임시 파일이며 Git에 올리지 않는다.

GitHub Actions는 빌드 후 다음을 확인한다.
1. 조립된 게임 스크립트 구문 검사
2. 모바일 진단 스크립트 구문 검사
3. 빌드 결과와 커밋된 `index.html`의 일치 여부

## 개발 및 배포 절차

1. 최신 `main`과 개발 브랜치 상태를 확인한다.
2. `ai/chatgpt-development`에서 작업한다.
3. 소스 수정 후 빌드 및 자동 검사를 수행한다.
4. 변경 사항과 미검증 항목을 `HANDOFF.md`에 기록하고 PR을 만든다.
5. 사용자가 모바일 기기에서 실제 실행을 확인한다.
6. 문제가 있으면 개발 브랜치에서 수정하고 재검증한다.
7. 사용자의 명시적 승인 후에만 PR을 `main`에 병합한다.

`main`에는 사용자 실기 검증을 통과한 안정본만 둔다. AI는 사용자 승인 없이 병합하거나 배포하지 않는다.

## 변경 이력과 패키지 정책

- 누적 변경 이력은 `docs/CHANGELOG.md`에서 Markdown으로 관리한다.
- Git 커밋과 태그가 버전별 코드 이력을 보존한다.
- ZIP과 로컬 TXT는 일상적인 개발 산출물에서 제외한다. 사용자가 별도 백업을 요청할 때만 만든다.
- 모바일 실행은 계속 단일 `index.html`을 사용한다.

## 반드시 보존할 게임 동작

사용자가 명시적으로 요청하지 않는 한 다음을 변경하지 않는다.

- 기존 159개 전략 타일, 맵 좌표, 도시 위치, 도로 연결
- 이동 그래프, 주사위 이동, 갈림길 선택 및 이동 규칙
- 시나리오, 군주/장수 데이터, AI 판단과 턴 진행
- 전투, 일기토, 공성전, 통행료, 건물 및 밸런스
- 저장/불러오기 형식과 기존 세이브 호환성
- 기존 이미지 및 Base64 데이터
- 사용자가 정상이라고 확인한 애니메이션과 화면 동작

Base64 데이터가 포함된 파일에서 전역 문자열 치환을 하지 않는다. 코드 변경은 명확한 기능 범위에 한정한다.

## 검증 기록 원칙

코드 구문 검사, 빌드 재현성, GitHub Actions 결과, 실제 모바일 시각 검증을 구분해 기록한다. 실제 모바일 기기에서 직접 확인하지 않았다면 검증 완료라고 쓰지 않는다.

- 지도 확대 후 일반 아트가 흐려지면 원본 파일을 재압축하거나 무작정 CSS 크기를 키우지 말고, `#board-transform-layer`의 합성/래스터화 동작과 이미지가 포함된 타일의 stacking context를 먼저 확인한다.

- Issue #7 원본 거점 아틀라스는 패널별 경계 크기가 다르므로 공통 크롭 크기를 가정하지 말고 `scripts/split_guandu_strategic_atlas.py`의 개별 crop box를 검증한다. 원본 아틀라스의 알파 채널이 불투명하므로 배경색을 임의 제거하지 않는다.
