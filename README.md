# 삼국지 천하쟁패

브라우저에서 실행하는 삼국지 보드 전략 게임.

## 실행

GitHub Pages는 저장소 루트의 `index.html`을 서비스합니다.

- 게임: https://bryanyim172-lgtm.github.io/samguk_mable/
- 저장소: https://github.com/bryanyim172-lgtm/samguk_mable

## 현재 기준

- 안정 기준 버전: **v60**
- 실행 진입점: `index.html`
- 개발 원본: `src/` 아래의 소스 파일
- HTML 빌드 템플릿: `index.template.html`
- 빌드 명령: `node scripts/build.mjs`
- 변경 이력: [docs/CHANGELOG.md](docs/CHANGELOG.md)
- 개발 구조: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)
- 현재 작업 인수인계: [HANDOFF.md](HANDOFF.md)

## 개발

기능별 원본 소스를 수정한 뒤 빌드 스크립트로 단일 HTML을 생성합니다. `index.html`은 모바일 브라우저에서 바로 실행할 수 있도록 유지합니다.

```bash
node scripts/build.mjs
node --check .build/game.js
node --check src/mobile-diagnostics.js
```

GitHub Actions는 빌드 재현성, JavaScript 구문, 생성된 `index.html`과 저장소에 커밋된 파일의 일치 여부를 검사합니다.

## 작업 원칙

- 개발은 `ai/chatgpt-development` 브랜치에서 진행합니다.
- `main`은 사용자가 실기 검증을 마치고 승인한 안정 버전만 유지합니다.
- 모바일 실기 검증 전에는 배포 완료로 간주하지 않습니다.
- ZIP과 로컬 TXT 릴리즈 노트는 필수 GitHub 산출물에서 제외합니다. 소스, 커밋, 태그, Markdown 변경 이력으로 관리합니다.
