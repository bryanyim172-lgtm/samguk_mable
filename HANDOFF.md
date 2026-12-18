# 개발 인수인계 (HANDOFF)

## 현재 기준

- 프로젝트: 삼국지 천하쟁패
- 저장소: https://github.com/bryanyim172-lgtm/samguk_mable
- 안정 배포 주소: https://bryanyim172-lgtm.github.io/samguk_mable/
- 안정 브랜치: `main`
- 개발 브랜치: `ai/chatgpt-development`
- main 기준 게임 버전: **v60**
- main의 실행 진입점: `index.html`

## 이번 구조 전환 작업

- 기존 v60 HTML을 기준으로 소스 구조를 분리했다.
- CSS를 `src/styles.css`로 이동했다.
- 모바일 진단 스크립트를 `src/mobile-diagnostics.js`로 분리했다.
- 게임 스크립트를 실행 순서가 보존되는 4개 소스 조각으로 분리했다.
- 용량이 큰 삼국 군주 보행 스프라이트 데이터는 `src/assets/lord-walk-sprites.js`로 분리했다.
- `index.template.html`과 `scripts/build.mjs`를 추가해 모바일용 단일 `index.html`을 재생성한다.
- 기존 v10~v60 누적 릴리즈 노트를 `docs/CHANGELOG.md`로 옮겼다.
- ZIP과 로컬 TXT를 필수 GitHub 산출물에서 제외하는 정책으로 변경했다.
- GitHub Actions 자동 빌드 및 구문 검사 워크플로를 추가했다.

## 구조 전환 시 보존한 점

이번 1차 분리는 레거시 게임 코드의 공유 스코프와 선언 순서를 보존하기 위한 구조적 분리다. 게임 규칙을 새로 설계하거나 독립 ES module로 변환하지 않았다.

빌드 입력을 조립한 결과가 기존 main v60 `index.html`과 문자 단위로 일치하는 것을 확인했다. 따라서 이번 구조 변경 자체는 게임 실행 코드의 변경을 포함하지 않는다.

## 알려진 문제 및 미검증 항목

- 손권 스프라이트가 유비·조조보다 크게 보이고 어색하다는 v60 사용자 피드백은 미해결이다.
- 이번 구조 전환본은 모바일 브라우저에서 아직 실기 검증되지 않았다.
- 자동 구문 검사와 빌드 재현성은 모바일 화면/터치/애니메이션 검증을 대체하지 않는다.
- 실제 모바일 검증 전까지 main과 GitHub Pages의 v60 안정본은 변경하지 않는다.

## 다음 단계

1. 개발 브랜치의 GitHub Actions 검사 결과를 확인한다.
2. PR에서 소스 구조와 변경 파일을 검토한다.
3. 개발 브랜치의 빌드 산출물을 사용자가 모바일에서 실행할 수 있는 검증 방법을 제공한다.
4. 사용자의 실기 결과에 따라 문제가 있으면 개발 브랜치에서 수정한다.
5. 사용자가 정상 동작을 확인하고 승인한 뒤에만 main에 병합한다.

## 운영 원칙

- ChatGPT가 단독 개발 담당으로 작업한다.
- 변경 사항은 `ai/chatgpt-development` 브랜치에 푸시한다.
- 사용자가 모바일 실기 검증을 수행한다.
- 사용자 승인 전에는 main 병합 및 배포를 하지 않는다.
- 변경 이력은 `docs/CHANGELOG.md`, 진행 상태는 이 문서에서 관리한다.
- ZIP과 로컬 TXT는 요청이 있을 때만 백업용으로 생성한다.
