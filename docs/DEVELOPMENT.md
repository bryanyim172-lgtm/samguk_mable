# 개발 구조 및 빌드 안내

## 1. 설계 목표

- 기능을 수정할 때 전체 HTML 대신 관련 소스 파일만 확인한다.
- 원본 소스를 기능별 파일로 관리한다.
- 모바일 실행 환경을 위해 배포 파일은 계속 단일 `index.html`로 생성한다.
- 빌드 결과는 기존 v60 실행본과 동작 코드가 동일하도록 보존한다.

## 2. 디렉터리 구조

```text
samguk_mable/
├── index.html
├── index.template.html
├── src/
│   ├── styles.css
│   ├── mobile-diagnostics.js
│   ├── assets/
│   │   └── lord-walk-sprites.js
│   └── game/
│       ├── 00-foundation-and-map.js
│       ├── 10-board-ui-and-turns.js
│       ├── 20-movement-and-events.js
│       ├── 30-city-diplomacy-and-battle.js
│       ├── 40-economy-and-save.js
│       ├── 50-character-assets.js
│       └── 60-character-tools.js
├── scripts/
│   └── build.mjs
├── docs/
│   ├── CHANGELOG.md
│   └── DEVELOPMENT.md
└── .github/workflows/validate.yml
```

## 3. 게임 소스 조립 규칙

현재 게임은 하나의 공유 실행 스코프와 선언 순서에 의존하는 레거시 코드다. 이번 1차 구조화에서는 위험한 전면 재작성 대신, 원래 코드의 연속 구간을 기능 경계에서 나눈 **순서 보존형 소스 조각**으로 관리한다.

- `src/game`의 숫자 접두어는 파일 조립 순서다.
- 게임 소스 파일은 빌드 시 숫자 접두어 순서대로 연결되어 기존 인라인 스크립트 하나가 된다.
- 각 파일 사이에 임의의 import/export, IIFE 또는 별도 스코프를 추가하지 않는다.
- 함수와 상수 선언의 순서를 바꾸지 않는다.
- `src/assets/lord-walk-sprites.js`는 크기가 큰 군주 보행 이미지 데이터다. 게임 스크립트 안의 빌드 마커 위치에 삽입된다.
- 게임 로직을 수정할 때는 해당 소스 조각만 집중해서 분석하되, 조립 후 전체 스크립트 구문 검사와 빌드 diff를 확인한다.

이 구조는 기능 단위 분석 비용을 줄이기 위한 1단계다. 이후 독립 ES module 전환은 의존 관계를 파악하고 별도 검증을 거쳐 점진적으로 진행한다.

## 4. 빌드

Node.js 20 이상에서 저장소 루트에서 실행한다.

```bash
node scripts/build.mjs
```

빌드 스크립트는 `index.template.html`, `src/styles.css`, 게임 소스 조각, 스프라이트 데이터, 모바일 진단 스크립트를 조립해 루트 `index.html`을 생성한다. 생성된 파일은 Android 모바일 브라우저에서 바로 실행할 수 있는 단일 HTML이다.

## 5. 검사

```bash
node --check .build/game.js
node --check src/mobile-diagnostics.js
git diff -- index.html
```

- `.build/game.js`는 빌드 스크립트가 생성하는 임시 구문 검사 파일이다.
- `.build/`는 `.gitignore`에 등록되어 저장소에 커밋하지 않는다.
- 마지막 diff에서 의도하지 않은 게임 로직, 맵 데이터, Base64 이미지 변경이 없는지 확인한다.

GitHub Actions도 같은 빌드와 구문 검사를 실행하고, 생성된 `index.html`이 커밋된 실행본과 일치하는지 검사한다.

## 6. 변경 이력 및 패키지 정책

- 누적 버전 이력은 `docs/CHANGELOG.md`에서 Markdown으로 관리한다.
- Git 커밋과 태그가 코드 변경 이력을 보존한다.
- ZIP과 로컬 TXT는 일상적인 GitHub 개발 산출물에서 제외한다. 별도 백업 요청이 있을 때만 생성한다.
- 별도 버전 HTML 보관본도 기본적으로 만들지 않는다. `index.html`과 Git 이력으로 관리한다.

## 7. 브랜치와 실기 검증

- ChatGPT 개발은 `ai/chatgpt-development` 브랜치에서 수행한다.
- `main`은 사용자가 모바일 실기 검증을 마친 안정 버전만 유지한다.
- 자동 빌드/구문 검사는 모바일 화면, 터치, 애니메이션 검증을 대체하지 않는다.
- 사용자의 명시적 승인 전에는 `main` 병합 및 배포를 하지 않는다.

## 8. 게임 동작 보존

명시적인 요청 없이 기존 159개 전략 타일, 좌표와 도로 연결, 이동 규칙, 시나리오, 군주/장수 데이터, AI, 전투, 경제, 저장 데이터 구조, 이미지 데이터 및 사용자가 확인한 애니메이션을 변경하지 않는다.
