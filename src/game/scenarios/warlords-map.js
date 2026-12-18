/* ============================================================================
   군웅할거 레거시 맵 원본 데이터 (v73)
   좌표/이동망은 기존 v68 호환 맵에서 그대로 추출한 원본이며,
   게임 로직은 이 파일의 WARLORDS_MAP_DATA를 통해 접근한다.
   ============================================================================ */

    const GRID_ROWS = 24;
    const GRID_COLS = 23;

    const TRACK_COORDS = (() => {
      const coords = [];
      for (let c = 1; c <= GRID_COLS; c++) coords.push({ r: 1, c });
      for (let r = 2; r <= GRID_ROWS; r++) coords.push({ r, c: GRID_COLS });
      for (let c = GRID_COLS - 1; c >= 1; c--) coords.push({ r: GRID_ROWS, c });
      for (let r = GRID_ROWS - 1; r >= 2; r--) coords.push({ r, c: 1 });

      for (let c = 2; c <= 22; c++) {
        coords.push({ r: 12, c });
      }

      for (let r = 2; r <= 23; r++) {
        if (r === 12) continue;
        coords.push({ r, c: 12 });
      }

      for (let r = 2; r <= 6; r++) coords.push({ r, c: 6 });
      for (let c = 5; c >= 2; c--) coords.push({ r: 6, c });

      for (let r = 2; r <= 6; r++) coords.push({ r, c: 18 });
      for (let c = 19; c <= 22; c++) coords.push({ r: 6, c });

      for (let c = 2; c <= 6; c++) coords.push({ r: 18, c });
      for (let r = 19; r <= 23; r++) coords.push({ r, c: 6 });

      return coords;
    })();

    const GRAPH_ADJ = (() => {
      const adj = {};
      const addBiEdge = (u, v, labelUV, labelVU) => {
        if (!adj[u]) adj[u] = [];
        if (!adj[v]) adj[v] = [];
        if (!adj[u].some(e => e.to === v)) adj[u].push({ to: v, label: labelUV });
        if (!adj[v].some(e => e.to === u)) adj[v].push({ to: u, label: labelVU });
      };

      for (let i = 0; i < 90; i++) {
        const next = (i + 1) % 90;
        addBiEdge(i, next, '외곽 본도로 정방향', '외곽 본도로 역방향');
      }

      addBiEdge(79, 90, '동서 횡단로 진입 (형주 방면)', '서부 외곽 본도로 합류 (양양 방면)');
      for (let idx = 90; idx < 110; idx++) {
        addBiEdge(idx, idx + 1, '동서 횡단 가도 동진', '동서 횡단 가도 서진');
      }
      addBiEdge(110, 33, '동부 외곽 본도로 합류 (건업·무기점 방면)', '동서 횡단로 진입 (완성 방면)');

      addBiEdge(11, 111, '남북 종단로 남하 (호로관 방면)', '북부 외곽 본도로 합류 (장안 방면)');
      for (let idx = 111; idx < 120; idx++) {
        addBiEdge(idx, idx + 1, '남북 종단 가도 남하', '남북 종단 가도 북상');
      }
      addBiEdge(120, 100, '중앙 교차로(암시장) 진입', '남북 종단로 북상 (호로관 방면)');

      addBiEdge(100, 121, '남북 종단로 남하 (한수 방면)', '중앙 교차로(암시장) 진입');
      for (let idx = 121; idx < 131; idx++) {
        addBiEdge(idx, idx + 1, '남북 종단 가도 남하', '남북 종단 가도 북상');
      }
      addBiEdge(131, 56, '하단 외곽 본도로 합류 (지략실·강릉 방면)', '남북 종단로 북상 (한수 방면)');

      addBiEdge(5, 132, '서북 우회로 진입 (점술소 방면)', '북부 외곽 본도로 합류 (낙양 방면)');
      for (let idx = 132; idx < 140; idx++) {
        addBiEdge(idx, idx + 1, '서북 우회 가도 남서진', '서북 우회 가도 북동진');
      }
      addBiEdge(140, 85, '서부 외곽 본도로 합류 (허창·객잔 방면)', '서북 우회로 진입 (점술소 방면)');

      addBiEdge(17, 141, '강동 직통로 남하 (합비 방면)', '북부 외곽 본도로 합류 (업·장안 방면)');
      for (let idx = 141; idx < 149; idx++) {
        addBiEdge(idx, idx + 1, '강동 직통 가도 남동진', '강동 직통 가도 북서진');
      }
      addBiEdge(149, 27, '동부 외곽 본도로 합류 (서주·건업 방면)', '강동 직통로 진입 (합비 방면)');

      addBiEdge(73, 150, '남중 첩경 진입 (검각 방면)', '서부 외곽 본도로 합류 (영안·양양 방면)');
      for (let idx = 150; idx < 159; idx++) {
        addBiEdge(idx, idx + 1, '남중 첩경 가도 남동진', '남중 첩경 가도 북서진');
      }
      addBiEdge(159, 62, '하단 외곽 본도로 합류 (성도·한중 방면)', '남중 첩경 진입 (검각 방면)');

      return adj;
    })();

const WARLORDS_MAP_DATA = Object.freeze({
  id: 'map-warlords-legacy-v1',
  schemaVersion: 1,
  grid: Object.freeze({ rows: GRID_ROWS, columns: GRID_COLS }),
  trackCoords: TRACK_COORDS,
  graphAdj: GRAPH_ADJ
});
