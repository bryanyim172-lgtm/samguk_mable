// Issue #7 · 1×1 도로 스프라이트 아틀라스
// GitHub 첨부 원본을 CSS 배경 이미지로 사용한다. 단일 HTML 오프라인 패키징은 후속 단계에서 빌드 시 인라인 처리한다.
const WORLD_ROAD_DIRT_ATLAS_URL = 'https://github.com/user-attachments/assets/b82fbfe5-85d8-4463-b5ac-f8e6de3f7b2c';
const WORLD_ROAD_MARBLE_ATLAS_URL = 'https://github.com/user-attachments/assets/baac9b3a-cf76-469a-b5ad-586c2d8eafca';
const WORLD_ROAD_ATLAS_LAYOUT = Object.freeze({ tileSize:64, padding:4, gap:4, columns:4, rows:3 });
