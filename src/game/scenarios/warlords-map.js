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
        if (!adj[u].some(e => e.to === v)) adj[u].push({ to: v, label: labelUV, geometry: { type: 'auto-curve' } });
        if (!adj[v].some(e => e.to === u)) adj[v].push({ to: u, label: labelVU, geometry: { type: 'auto-curve' } });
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

/* v75: 도로 화면 경로를 이동 그래프와 분리한 독립 기하 데이터로 확정한다.
   좌표계는 월드맵 SVG viewBox(1150x1200)이며 v74 렌더링과 동일한 곡선을 보존한다. */
Object.keys(GRAPH_ADJ).forEach(rawFrom => {
  const from = Number(rawFrom);
  (GRAPH_ADJ[rawFrom] || []).forEach(edge => {
    const low = Math.min(from, edge.to), high = Math.max(from, edge.to);
    const a = TRACK_COORDS[low], b = TRACK_COORDS[high];
    if (!a || !b) return;
    const x1 = 12 + (a.c - 1) * 49 + 23;
    const y1 = 12 + (a.r - 1) * 49 + 29;
    const x2 = 12 + (b.c - 1) * 49 + 23;
    const y2 = 12 + (b.r - 1) * 49 + 29;
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.max(1, Math.hypot(dx, dy));
    const bendSeed = ((low * 17 + high * 11) % 9) - 4;
    const bend = (bendSeed === 0 ? 3 : bendSeed) * 2.2;
    const cx = (x1 + x2) / 2 - (dy / len) * bend;
    const cy = (y1 + y2) / 2 + (dx / len) * bend;
    edge.geometry = {
      type: 'quadratic',
      coordinateSpace: 'board-svg',
      start: { x: x1, y: y1 },
      control: { x: cx, y: cy },
      end: { x: x2, y: y2 }
    };
  });
});

const WARLORDS_TERRAIN_CELLS = (() => {
  const cells = [];
  for (let y = 1; y <= GRID_ROWS; y++) {
    for (let x = 1; x <= GRID_COLS; x++) {
      let type = 'plains';
      if ((y === 12 && x >= 8 && x <= 10) || (x === 12 && (y === 8 || y === 17))) type = 'river';
      else if ((x >= 21 && y >= 15) || (y >= 23 && x >= 15) || (x === 23 && y >= 8 && y <= 11)) type = 'coast';
      else if ((x <= 7 && y >= 2 && y <= 9) || (x >= 17 && y >= 2 && y <= 6) || (x <= 4 && y >= 19)) type = 'mountain';
      else if ((x >= 16 && y >= 14 && y <= 22) || (x <= 5 && y >= 14 && y <= 18) || (x >= 18 && y >= 7 && y <= 10)) type = 'forest';
      cells.push({
        id: 'terrain-' + y + '-' + x,
        x,
        y,
        type,
        animationTags: type === 'river' ? ['water-flow'] : type === 'forest' ? ['foliage-sway'] : []
      });
    }
  }
  return cells;
})();

const WARLORDS_TERRAIN_BY_COORD = Object.create(null);
WARLORDS_TERRAIN_CELLS.forEach(cell => {
  WARLORDS_TERRAIN_BY_COORD[cell.y + ':' + cell.x] = cell;
});

/* v76: 지형과 도로의 교차를 분석해 강 횡단 구간에 교량 인프라 데이터를 부여한다.
   SVG 좌표는 v75 도로 geometry와 동일한 board-svg 좌표계를 사용한다. */
Object.keys(GRAPH_ADJ).forEach(rawFrom => {
  const from = Number(rawFrom);
  (GRAPH_ADJ[rawFrom] || []).forEach(edge => {
    const geometry = edge.geometry;
    if (!geometry || geometry.type !== 'quadratic') return;
    const { start, control, end } = geometry;
    const crossings = [];
    let active = null;
    for (let step = 0; step <= 100; step++) {
      const t = step / 100, u = 1 - t;
      const x = u * u * start.x + 2 * u * t * control.x + t * t * end.x;
      const y = u * u * start.y + 2 * u * t * control.y + t * t * end.y;
      const col = Math.round((x - 35) / 49) + 1;
      const row = Math.round((y - 41) / 49) + 1;
      const cell = WARLORDS_TERRAIN_BY_COORD[row + ':' + col];
      const insideCell = Math.abs(x - (35 + (col - 1) * 49)) <= 24.5 &&
        Math.abs(y - (41 + (row - 1) * 49)) <= 24.5;
      if (cell && cell.type === 'river' && insideCell) {
        if (!active) active = { samples: [], cells: new Set() };
        active.samples.push({ x, y, t });
        active.cells.add(cell.id);
      } else if (active) {
        crossings.push(active);
        active = null;
      }
    }
    if (active) crossings.push(active);
    edge.infrastructure = crossings.map(crossing => {
      const mid = crossing.samples[Math.floor(crossing.samples.length / 2)];
      const t = mid.t, u = 1 - t;
      const dx = 2 * u * (control.x - start.x) + 2 * t * (end.x - control.x);
      const dy = 2 * u * (control.y - start.y) + 2 * t * (end.y - control.y);
      return {
        type: 'bridge',
        terrainType: 'river',
        x: mid.x,
        y: mid.y,
        angle: Math.atan2(dy, dx) * 180 / Math.PI,
        terrainCellIds: Array.from(crossing.cells)
      };
    });
  });
});


const WARLORDS_MAP_DATA = Object.freeze({
  id: 'map-warlords-legacy-v1',
  schemaVersion: 2,
  grid: Object.freeze({ rows: GRID_ROWS, columns: GRID_COLS }),
  trackCoords: TRACK_COORDS,
  graphAdj: GRAPH_ADJ,
  terrainCells: WARLORDS_TERRAIN_CELLS,
  terrainByCoord: WARLORDS_TERRAIN_BY_COORD
});
