## v185 진행 사항
- v184 실기에서 `selectStartScenario`, `selectStartFaction`, `startGame` 모두 `Cannot access 'SCENARIO_META/FACTIONS_META' before initialization`로 실패한 것을 확인.
- 원인 대응: `00-foundation-and-map.js`의 두 메타데이터 선언을 `const`에서 호이스팅되는 `var`로 변경해 단일 클래식 스크립트 번들 내 TDZ를 제거. 객체 데이터와 게임 규칙은 수정하지 않음.
- v184에서 바꾼 직접 참조 경로는 유지하고, 동일한 window 별칭 우회만 반복하지 않음.
- v185 실기에서 시나리오/군주 선택, 시작 버튼 문구, 관도대전 진영 선택, 선택한 군주로 게임 시작을 확인해야 함.
- main 병합 금지.

## v184 진행 사항
- v182 실기 진단에서 모든 시나리오/군주 선택이 `알 수 없는 ID`로 거부되는 문제 확인.
- 선택 함수와 시작 함수의 메타데이터 접근을 `window.__GAME_*` 별칭 대신 같은 번들 스크립트의 `SCENARIO_META`, `FACTIONS_META` 직접 참조로 통일.
- 시나리오 설명/선택 표시/시작 버튼 라벨/게임 시작 로그도 동일한 메타데이터 원본 사용.
- 자동 빌드 및 모바일 실기에서 시나리오 선택, 군주 선택, 관도대전 진영 배정, 시작 후 화면을 확인해야 함.
- main 병합 금지.

## v183 진행 사항
- v182 실기 보고서에서 시나리오와 군주 선택 검증이 모두 메타데이터를 찾지 못하는 현상 확인.
- 소스 및 배포 HTML을 대조해 시작 선택 초기화에 `window.__window.__selectedStartFaction` 오타가 그대로 남아 있음을 확인.
- 해당 오타를 제거하고 선택 함수 진입 전에 `FACTIONS_META`, `SCENARIO_META`를 window 참조에 재연결. 선택 상태의 잔여 지역 변수 참조도 제거.
- v183 빌드 후 실기에서 시나리오 선택, 군주 선택, 관도대전 진영 배정 및 게임 시작까지 재검증 필요.
- main 병합 금지.

## v182 진행 사항
- v181 실기 로그와 개발 브랜치 코드를 대조해 `window.__window.__selectedStartFaction` 오타 및 지역 변수 잔존 참조를 확인.
- 선택 상태를 `window.__selectedStartFaction`으로 통일하고 `startGame()`의 메타데이터 조회도 window 공개 메타데이터를 사용하도록 수정.
- 시나리오/군주 선택 데이터와 기존 관도대전 2:2 배정 규칙은 유지. main 병합 금지.

## v181 진행 사항
- v180 실기 로그에서 `SCENARIO_META`, `FACTIONS_META`, `selectedStartFaction` TDZ 오류 확인.
- 시작 선택 로직을 명시적 window 상태 참조로 변경. 시나리오/군주 데이터와 게임 규칙은 변경하지 않음.
- 실기 확인 전 main 병합 금지.



## v180 · 첫 화면 진단 로그 (실기 검증 대기)
- v179에서 시나리오/군주 선택이 모두 작동하지 않는다는 사용자 피드백. 이번 버전은 선택 로직을 추가 변경하지 않고 진단 계측만 추가.
- 진단 패널은 첫 화면 상단에 자동 표시. 클릭 캡처/클릭 후 상태/전역 함수 유무와 호출 결과/bindStartButtons 진입 및 완료/버튼 DOM 바인딩 상태/JS 오류·Promise 오류·console.error를 기록한다.
- 실기에서 시나리오 버튼 1회, 군주 버튼 1회 눌러본 뒤 진단 패널의 '기록 복사' 결과를 수집한다. 보고서 확인 전 추가 선택 로직 변경 금지.
- main 병합 금지.
