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
│       ├── scenarios/\n│       │   └── warlords-map.js\n│       ├── 00-foundation-and-map.js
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

## 8. 게임 동작 보존 및 월드맵 전환 원칙

- v68 안정 버전의 이동·전투·AI·경제·장수·애니메이션 동작은 회귀 테스트 기준으로 보존한다.
- 월드맵 개편에서는 시나리오별 전략 거점 수, 좌표, 연결망, 도시 및 특수 시설 수가 달라질 수 있다. 기존 159/160개 구조를 영구 제약으로 취급하지 않는다.
- 단, 맵 구조 변경은 시나리오 데이터, 이동 그래프, 렌더러, 저장 데이터 마이그레이션을 함께 설계하고 단계적으로 적용한다.
- 기존 세이브 호환을 위해 레거시 숫자 타일 인덱스에서 새 맵의 안정 ID로 변환하는 마이그레이션 경로를 제공하기 전까지 기존 저장 형식을 임의로 깨뜨리지 않는다.
- 기존 게임 규칙은 월드맵 구조 변경과 분리한다. 명시적 기획 없이 전투·경제·외교·AI 밸런스를 함께 변경하지 않는다.

## 9. 독립 월드맵 아키텍처

- 설계와 단계별 전환 계획은 `docs/WORLD_MAP_ARCHITECTURE.md`에서 관리한다.
- 배경 지형 셀과 이동 가능한 전략 거점을 서로 다른 데이터로 관리한다.
- 시나리오별로 맵 크기, 배경 지형, 전략 거점, 도시, 특수 시설, 도로/이동 연결, 초기 세력 배치를 독립 정의한다.
- 이동은 배열 순서가 아니라 안정적인 거점 ID와 명시적인 연결 그래프를 기준으로 전환한다.
- 환경 애니메이션은 전략 타일과 분리된 렌더 레이어로 구현한다.
- 한 번에 전면 재작성하지 않고, 기존 v68 맵을 첫 번째 호환 맵으로 옮긴 뒤 새 시나리오 맵을 추가한다.


## 10. 시나리오 맵 로더와 스키마 검증 (v72)

- `src/game/05-world-map-model.js`는 순서 보존형 게임 스코프에서 범용 WorldMap 검증기/모델 생성기와 시나리오별 맵 레지스트리를 제공한다.
- `loadWorldMapScenario(scenarioId, tiles, cities)`가 시나리오 레지스트리를 통해 맵 정의를 생성하고 검증한 뒤 런타임 모델을 반환한다.
- 현재 `warlords`, `guandu`, `redcliffs`, `three`는 같은 `map-warlords-legacy-v1` 맵 데이터를 공유한다. 독립 맵이 이미 구현된 것으로 간주하지 않는다.
- 새 맵을 등록할 때는 고유 맵 ID와 팩토리를 추가하고, 노드/간선/지형/도시/시설 참조 검증을 통과시킨다.
- 렌더러와 게임 로직은 아직 기존 24×23 좌표 및 숫자형 위치 호환 계층을 사용한다.


## 10. 시나리오 맵 로더와 스키마 검증 (v72)

- `src/game/05-world-map-model.js`는 범용 WorldMap 검증기/모델 생성기와 시나리오별 맵 레지스트리를 제공한다.
- `loadWorldMapScenario(scenarioId, tiles, cities)`가 시나리오 레지스트리를 통해 맵 정의를 생성하고 검증한 뒤 런타임 모델을 반환한다.
- 현재 `warlords`, `guandu`, `redcliffs`, `three`는 같은 `map-warlords-legacy-v1` 맵 데이터를 공유한다. 독립 맵이 이미 구현된 것으로 간주하지 않는다.
- 새 맵을 등록할 때는 고유 맵 ID와 팩토리를 추가하고, 노드/간선/지형/도시/시설 참조 검증을 통과시킨다.
- 렌더러와 게임 로직은 아직 기존 24×23 좌표 및 숫자형 위치 호환 계층을 사용한다.


## 11. 군웅할거 맵 원본 데이터 (v73)

- 맵 좌표와 이동 그래프 원본은 `src/game/scenarios/warlords-map.js`에서 관리한다.
- `WARLORDS_MAP_DATA`를 맵 팩토리와 검증 코드의 기준 데이터로 사용한다.
- 기존 렌더러/게임 로직이 사용하는 숫자형 인덱스 상수는 호환 별칭으로 유지하며, 신규 시나리오 데이터는 이 레거시 별칭에 의존하지 않도록 별도 정의한다.
- 데이터 파일은 `00-foundation-and-map.js`보다 먼저 빌드되어야 한다.
