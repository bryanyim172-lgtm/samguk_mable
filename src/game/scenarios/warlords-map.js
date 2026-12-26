window.__GAME_BOOT_PHASE = 'warlords-map-build';
const WARLORDS_MAP_ART_URL = 'https://github.com/user-attachments/assets/b6d20f40-2e30-4e2a-a48d-b2a454c2809a';
const WARLORDS_MAP_ART_DATA_URI = 'data:image/jpeg;base64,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';
/* v99: 성 위상별 가변 직사각형 성곽, 성 접근 이벤트 독점, 49px 균일 행군 구간. */
/* v82: 지역 지형 폴리곤과 하천 거리 기반의 자연 경계 지형 분류. */
/* v81 terrain atlas: 12 original pixel-art terrain tiles, 16x16 each. */
const WARLORDS_TERRAIN_ATLAS_DATA_URI = 'data:image/png;base64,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';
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

const WARLORDS_MAP_DATA = Object.freeze({
  id: 'map-warlords-legacy-v1',
  schemaVersion: 2,
  grid: Object.freeze({ rows: GRID_ROWS, columns: GRID_COLS }),
  trackCoords: TRACK_COORDS,
  graphAdj: GRAPH_ADJ,
  terrainCells: WARLORDS_TERRAIN_CELLS,
  terrainByCoord: WARLORDS_TERRAIN_BY_COORD
});

const WARLORDS_190_MAP = (() => {
 const columns=47,rows=39,nodes=[],nodeById=Object.create(null),nodeByCoord=Object.create(null);
 const coordKey=(x,y)=>x+':'+y;
 const addNode=n=>{const v={...n,x:n.x*2-1,y:n.y*2-1,legacyIndex:nodes.length};nodes.push(v);nodeById[v.id]=v;nodeByCoord[coordKey(v.x,v.y)]=v;return v;};
 const addWorldNode=n=>{
  const key=coordKey(n.x,n.y);
  if(nodeByCoord[key])throw new Error('Duplicate Warlords map coordinate: '+key);
  const v={...n,legacyIndex:nodes.length};
  nodes.push(v);nodeById[v.id]=v;nodeByCoord[key]=v;return v;
 };
 const cities=[
 ['c_changan','장안',4,12,1800,5200],['c_hongnong','홍농',7,11,1450,3600],['c_luoyang','낙양',10,10,2400,7200],
 ['c_henei','하내',12,7,1500,3800],['c_shangdang','상당',12,4,1350,3200],['c_taiyuan','태원',10,2.5,1400,3400],
 ['c_ye','업',16,6,2100,5600],['c_nanpi','남피',20,4,1600,3900],['c_beiping','북평',22,3,1450,3600],
 ['c_pingyuan','평원',19,8,1550,3900],['c_puyang','복양',15,9.5,1600,4200],['c_chenliu','진류',13,12,1900,5200],
 ['c_xuchang','허창',15,15,1850,4800],['c_wancheng','완성',9,17,1750,4700],['c_xuzhou','서주',21,13,2000,5600],['c_xiapi','하비',22,16,1650,4300],
 // 장거리 가도 중간에 새 성을 두어 이동 구간을 나눈다.
 ['c_jinzhong','진중',13,2,1250,3100],['c_dongping','동평',17,12,1300,3200],
 ['c_nanyang','남양',15,17,1350,3300],['c_yingchuan','영천',18,15,1350,3300]
 ];
 cities.forEach(([id,name,x,y])=>addNode({id:'city-'+id,name,x,y,kind:'city',tileType:'city',cityId:id}));
 const addedCitySpecs=[
  
    {id:'c_dongjun',name:'동군',x:27,y:18,gold:1350,troops:3300},
    {id:'c_xiaopei',name:'소패',x:39,y:19,gold:1300,troops:3300},
  {id:'c_runan',name:'여남',x:22,y:23,gold:1400,troops:3500},
 ];
 // 신규 성 노드는 기존 노드의 legacyIndex를 보존하기 위해 기존 성곽 생성이 끝난 뒤 추가한다.
 const addRoad=(id,name,x,y)=>addNode({id,name,x,y,kind:'road',tileType:'road',cityId:null});
 [
 ['r_tongguan','관중 동쪽 가도',5,12],['r_hangu','함곡관',8,10],['r_hulao','낙양 동쪽 가도',11,9],['r_henei_pass','하내 북쪽 가도',11,8],
 ['r_taihang_south','태항 남쪽 가도',12,5],['r_taiyuan_road','병주 산악 가도',11,3],['r_yetaihang','태항 관문',14,6],
 ['r_north_plain','기주 북로',18,5],['r_yan_gate','연산 남쪽 가도',21,3],['r_pingyuan_road','평원 동로',18,7],
 ['r_xuzhou_road','서주 북로',20,11],['r_xiapi_road','하비 남로',22,15],['r_puyang_road','복양 동로',17,9],
 ['r_chenliu_road','진류 서쪽 가도',14,11],['r_xuchang_road','허창 북로',14,14],['r_wancheng_road','완성 북로',11,14],
 ['r_huai_east','회수 북안 가도',18,18],['r_liubei_road','평원 야영로',18,8]
 ].forEach(a=>addRoad(...a));
 const liubei=addRoad('start-liubei','유비 진영',17,8),jiangdong=addRoad('start-jiangdong','강동 진출로',23,19);
 const xy=n=>({x:12+(n.x-.5)*49,y:12+(n.y-.5)*49}),edges=[];
 const edgeIdOccurrences=Object.create(null),edgePairs=new Set();
 const addUnitEdge=(from,to,label)=>{
  const pairKey=[from.id,to.id].sort().join('|');
  if(edgePairs.has(pairKey))return;
  edgePairs.add(pairKey);
  const directedKey=from.id+'-'+to.id,occurrence=(edgeIdOccurrences[directedKey]||0)+1;edgeIdOccurrences[directedKey]=occurrence;
  const id='edge-'+pairKey+(occurrence>1?'-'+occurrence:'');
  const p=xy(from),q=xy(to),control={x:(p.x+q.x)/2,y:(p.y+q.y)/2};
  const geometry={type:'quadratic',coordinateSpace:'board-svg',start:p,control,end:q};
  edges.push({id,from:from.id,to:to.id,kind:'road',label,bidirectional:true,movementCost:1,geometry});
  edges.push({id:id+'-reverse',from:to.id,to:from.id,kind:'road',label:label+' 역방향',bidirectional:true,movementCost:1,geometry:{type:'quadratic',coordinateSpace:'board-svg',start:q,control,end:p}});
 };
 const edge=(a,b,label)=>{
  let x=a.x,y=a.y,current=a;
  const route=[];
  while(x!==b.x){x+=x<b.x?1:-1;route.push([x,y]);}
  while(y!==b.y){y+=y<b.y?1:-1;route.push([x,y]);}
  route.forEach(([nx,ny])=>{
   let next=nodeByCoord[coordKey(nx,ny)];
   if(!next){next={id:'road-segment-'+nx+'-'+ny,name:label+' 중간 가도',x:nx,y:ny,kind:'road',tileType:'road',cityId:null,legacyIndex:nodes.length};nodes.push(next);nodeById[next.id]=next;nodeByCoord[coordKey(nx,ny)]=next;}
   addUnitEdge(current,next,label);current=next;
  });
 };
 const connect=(a,r,b,label,cost)=>{edge(nodeById[a],nodeById[r],label,cost);edge(nodeById[r],nodeById[b],label,cost);};
 connect('city-c_changan','r_tongguan','city-c_hongnong','관중 동쪽 대로',1.2);
 connect('city-c_hongnong','r_hangu','city-c_luoyang','함곡관 동서로',1.25);
 connect('city-c_luoyang','r_hulao','city-c_puyang','호로관 동쪽 길',1.25);
 connect('city-c_luoyang','r_henei_pass','city-c_henei','낙양 북동로',1.1);
 connect('city-c_henei','r_taihang_south','city-c_shangdang','태항산 남쪽 고갯길',1.4);
 connect('city-c_shangdang','r_taiyuan_road','city-c_taiyuan','병주 산악로',1.35);
 connect('city-c_henei','r_yetaihang','city-c_ye','기주 남쪽 대로',1.2);
 connect('city-c_ye','r_north_plain','city-c_nanpi','기주 북부 평야로',1);
 connect('city-c_nanpi','r_yan_gate','city-c_beiping','연산 남쪽 길',1.15);
 connect('city-c_ye','r_pingyuan_road','city-c_pingyuan','평원 서쪽 길',1);
 connect('city-c_pingyuan','r_xuzhou_road','city-c_xuzhou','청주 남하로',1.05);
 connect('city-c_xuzhou','r_xiapi_road','city-c_xiapi','서주 남쪽 길',1);
 connect('city-c_pingyuan','r_puyang_road','city-c_puyang','복양 북동로',1);
 // 복양-진류 연결은 동군 방향 가로도로의 중간 분기에서 구성한다.
 edge(nodeById['city-c_chenliu'],nodeById['r_xuchang_road'],'진류·허창 북쪽 관도');
 connect('city-c_chenliu','r_wancheng_road','city-c_wancheng','완성 북동로',1.1);
  // v191: 하비 남쪽 바다 방향으로 이어지던 회수 북안 우회 가도는 제거한다.
 connect('start-liubei','r_liubei_road','city-c_pingyuan','평원 야영로',1);

 // v97: 기존 간선 사이에 우회·횡단 연결을 추가해 도시권 교통망을 촘촘하게 만든다.
 [
  ['city-c_taiyuan','city-c_jinzhong','병주 동부 장거리 가도'],
  ['city-c_jinzhong','city-c_ye','병주·기주 연결로'],
  ['city-c_chenliu','city-c_dongping','진류·동평 동부 가도'],
  ['city-c_dongping','city-c_xuzhou','동평·서주 연결로'],
  ['city-c_wancheng','city-c_nanyang','완성·남양 동쪽 가도'],
  ['city-c_nanyang','city-c_xiapi','남양·하비 남동 가도'],
  ['city-c_xuchang','city-c_yingchuan','허창·영천 남동 가도'],
  ['city-c_yingchuan','city-c_xuzhou','영천·서주 남동 대로'],
 ].forEach(([a,b,label])=>edge(nodeById[a],nodeById[b],label,1));
  // v200: 동군 옆 세로 본도로를 복원하고, 오른쪽에 붙은 단일 타일은 제거한다.
  const removeRoadNode=(id)=>{
   const node=nodeById[id];if(!node)return;
   edges.splice(0,edges.length,...edges.filter(e=>e.from!==id&&e.to!==id));
   for(const pair of Array.from(edgePairs)){
    const [from,to]=pair.split('|');
    if(from===id||to===id)edgePairs.delete(pair);
   }
   const index=nodes.indexOf(node);if(index>=0)nodes.splice(index,1);
   delete nodeById[id];
   if(nodeByCoord[coordKey(node.x,node.y)]===node)delete nodeByCoord[coordKey(node.x,node.y)];
  };
  const ensureRoadNode=(x,y,label)=>{
   const key=coordKey(x,y);let node=nodeByCoord[key];
   if(!node){node={id:'road-segment-'+x+'-'+y,name:label,x,y,kind:'road',tileType:'road',cityId:null,legacyIndex:nodes.length};nodes.push(node);nodeById[node.id]=node;nodeByCoord[key]=node;}
   if(node.tileType!=='road')throw new Error('Corner route collision at '+key);
   return node;
  };
  // 기존 낙양-호로관-복양 메인가도 (27,17)에서 진류 방향으로 분기한다.
  // 복양-동군 사이에 별도의 수평 연결 가도를 만들지 않는다.
  ['road-segment-28-20','road-segment-28-21'].forEach(removeRoadNode);
  const chenliuMainRoad=nodeByCoord[coordKey(27,17)];
  if(!chenliuMainRoad||chenliuMainRoad.tileType!=='road')throw new Error('Missing existing main road junction at 27:17');
  const chenliuExistingRoad=nodeByCoord[coordKey(27,23)];
  if(!chenliuExistingRoad||chenliuExistingRoad.tileType!=='road')throw new Error('Missing shared Chenliu road junction at 27:23');
  edge(chenliuMainRoad,chenliuExistingRoad,'복양·진류 분기 가도');
  // 신풍과 함께 갈림길에 붙은 한 칸 가도를 제거하고 서쪽 연결로를 우회시킨다.
  removeRoadNode('road-segment-11-23');
  let xinfengBypassFrom=nodeById['road-segment-10-23'];
  for(const [x,y] of [[10,22],[11,22],[12,22],[12,23]]){
   const bypassTo=ensureRoadNode(x,y,'관중 남동 우회 가도');
   addUnitEdge(xinfengBypassFrom,bypassTo,'관중 남동 우회 가도');xinfengBypassFrom=bypassTo;
  }
  // 허창 북쪽 접근로는 시설에서 오른쪽으로 꺾어 성으로 진입하는 ㄴ자 경로로 바꾼다.
  removeRoadNode('road-segment-27-28');
  let xuchangCornerFrom=nodeById['r_xuchang_road'];
  for(const [x,y] of [[28,27],[28,28],[28,29]]){
   const cornerTo=ensureRoadNode(x,y,'허창 북쪽 ㄴ자 가도');
   addUnitEdge(xuchangCornerFrom,cornerTo,'허창 북쪽 ㄴ자 가도');xuchangCornerFrom=cornerTo;
  }
  addUnitEdge(nodeById['road-segment-28-29'],nodeById['city-c_xuchang'],'허창 성 진입 가도');
  // 갈림길에 짧게 매달린 1칸짜리 막다른 가도만 제거한다.
  let prunedSingleRoad=true;
  while(prunedSingleRoad){
   prunedSingleRoad=false;
   const adjacency=new Map();
   edges.forEach(e=>{if(!adjacency.has(e.from))adjacency.set(e.from,new Set());adjacency.get(e.from).add(e.to);});
   for(const node of nodes){
    if(!node.id.startsWith('road-segment-')||node.tileType!=='road')continue;
    const neighbors=Array.from(adjacency.get(node.id)||[]);
    if(neighbors.length!==1)continue;
    const neighbor=nodeById[neighbors[0]];
    if(!neighbor||neighbor.tileType!=='road'||(adjacency.get(neighbor.id)||new Set()).size<3)continue;
    removeRoadNode(node.id);
    prunedSingleRoad=true;break;
   }
  }
 // v99: 성의 위상에 따라 서로 다른 직사각형 footprint를 사용한다.
 const reservedCastleCells=new Set();
 // 고정 지도 성곽 배치: x,y는 각 성곽의 좌측 상단 좌표이며 실행 중 자동 탐색하지 않는다.
 // width,height는 실제 점유 칸 수다. 기존 화면 배치를 유지하도록 이전 자동 배치 결과를 명시값으로 고정했다.
 const castleLayouts={
  c_changan:{x:7,y:20,width:3,height:3},
  c_hongnong:{x:12,y:19,width:2,height:2},
  c_luoyang:{x:18,y:16,width:3,height:3},
  c_henei:{x:21,y:12,width:2,height:2},
  c_shangdang:{x:22,y:6,width:2,height:1},
  c_taiyuan:{x:19,y:2,width:2,height:2},
  c_ye:{x:30,y:12,width:3,height:2},
  c_nanpi:{x:37,y:8,width:2,height:1},
  c_beiping:{x:42,y:4,width:2,height:1},
  c_pingyuan:{x:37,y:16,width:2,height:2},
  c_puyang:{x:30,y:18,width:2,height:1},
  c_chenliu:{x:24,y:21,width:3,height:2},
  c_xuchang:{x:29,y:27,width:3,height:2},
  c_wancheng:{x:18,y:31,width:2,height:2},
  c_xuzhou:{x:38,y:24,width:3,height:2},
  c_xiapi:{x:41,y:32,width:2,height:1},
  c_jinzhong:{x:26,y:2,width:2,height:1},
  c_dongping:{x:32,y:22,width:2,height:1},
  c_nanyang:{x:28,y:34,width:2,height:1},
  c_yingchuan:{x:34,y:28,width:2,height:1},
  c_dongjun:{x:25,y:18,width:2,height:1},
  c_xiaopei:{x:37,y:19,width:2,height:1},
  c_runan:{x:21,y:22,width:2,height:1}
 };
 // 성 아틀라스에 실제로 존재하는 footprint만 허용한다.
 const supportedCastleFootprints=new Set(['1x1','2x1','2x2','3x2','3x3']);
 const unsupportedCities=[...cities.map(([id])=>id),...addedCitySpecs.map(spec=>spec.id)].filter(id=>{
  const layout=castleLayouts[id];
  return !layout || !supportedCastleFootprints.has(layout.width+'x'+layout.height);
 });
 if(unsupportedCities.length)throw new Error('Unsupported castle atlas footprint: '+unsupportedCities.join(', '));
 const createCityData=([id,name,x,y,gold,troops])=>{
  const approach=nodeById['city-'+id];
  approach.kind='road';approach.tileType='road';approach.cityApproach=true;approach.zonePart='approach';approach.name=name+' 성 소속 가도';
  approach.eventOwner={type:'city',id};approach.eventId='city:'+id;approach.cityId=id;

  const layout=castleLayouts[id];
  if(!layout)throw new Error('Missing fixed castle layout: '+id);
  const {width,height}=layout;
  const footprint={x:layout.x,y:layout.y};
  if(!Number.isInteger(footprint.x)||!Number.isInteger(footprint.y)||
     footprint.x<2||footprint.y<2||footprint.x+width-1>columns-1||footprint.y+height-1>rows-1){
   throw new Error('Fixed castle layout is out of bounds: '+id);
  }
  for(let dy=0;dy<height;dy++)for(let dx=0;dx<width;dx++){
   const key=coordKey(footprint.x+dx,footprint.y+dy);
   if(nodeByCoord[key])throw new Error('Fixed castle footprint overlaps map node: '+id+' at '+key);
   if(reservedCastleCells.has(key))throw new Error('Fixed castle footprint overlaps another castle buffer: '+id+' at '+key);
  }

  const cells=[];
  for(let dy=0;dy<height;dy++)for(let dx=0;dx<width;dx++)cells.push({x:footprint.x+dx,y:footprint.y+dy});
  // 성 이미지가 서로 맞닿지 않도록 성곽 바깥 1칸을 완충 공간으로 예약한다.
  for(let y=footprint.y-1;y<=footprint.y+height;y++)for(let x=footprint.x-1;x<=footprint.x+width;x++)reservedCastleCells.add(coordKey(x,y));
  const centerX=footprint.x+(width-1)/2,centerY=footprint.y+(height-1)/2;
  cells.sort((a,b)=>{
   const da=Math.abs(a.x-centerX)+Math.abs(a.y-centerY),db=Math.abs(b.x-centerX)+Math.abs(b.y-centerY);
   return da-db||(Math.abs(a.x-approach.x)+Math.abs(a.y-approach.y))-(Math.abs(b.x-approach.x)+Math.abs(b.y-approach.y))||a.y-b.y||a.x-b.x;
  });
  const coreCell=cells[0];
  const core={id:'city-core-'+id,name:name+' 본영',x:coreCell.x,y:coreCell.y,kind:'city',tileType:'city',cityId:id,zonePart:'core',legacyIndex:nodes.length};
  nodes.push(core);nodeById[core.id]=core;nodeByCoord[coordKey(core.x,core.y)]=core;
  let wallIndex=0;
  cells.filter(cell=>cell!==coreCell).forEach(cell=>{
   const left=footprint.x,right=footprint.x+width-1,top=footprint.y,bottom=footprint.y+height-1;
   let wallPart;
   if(height===1)wallPart=cell.x===left?'west':cell.x===right?'east':'north';
   else if(width===1)wallPart=cell.y===top?'north':'south';
   else if(cell.x===left&&cell.y===top)wallPart='northwest';
   else if(cell.x===right&&cell.y===top)wallPart='northeast';
   else if(cell.x===left&&cell.y===bottom)wallPart='southwest';
   else if(cell.x===right&&cell.y===bottom)wallPart='southeast';
   else if(cell.y===top)wallPart='north';
   else if(cell.y===bottom)wallPart='south';
   else if(cell.x===left)wallPart='west';
   else wallPart='east';
   const wall={id:'city-wall-'+id+'-'+(++wallIndex),name:name+' 성곽',x:cell.x,y:cell.y,kind:'city',tileType:'city',cityId:id,zonePart:'wall',wallPart,legacyIndex:nodes.length};
   nodes.push(wall);nodeById[wall.id]=wall;nodeByCoord[coordKey(wall.x,wall.y)]=wall;
  });
  return {id,name,centerIdx:core.legacyIndex,width,height,span:width*height,isCapital:id==='c_changan'||id==='c_luoyang',level:1,gold,troops,buyCost:Math.round(gold*1.15),lastTaxDay:-30};
 };
 const cityData=cities.map(createCityData);

 // 신규 성 노드/연결로/성곽은 기존 지도 노드와 기존 성곽의 legacyIndex를 모두 보존한 뒤 추가한다.
 const originalCityIds=new Set(cities.map(tuple=>tuple[0]));
 const addedCityTuples=addedCitySpecs.map(spec=>{
  const occupied=nodeByCoord[coordKey(spec.x,spec.y)];
  if(occupied&&occupied.tileType==='road'&&occupied.id.startsWith('road-segment-')){
   const oldId=occupied.id,newId='city-'+spec.id;delete nodeById[oldId];
   Object.assign(occupied,{id:newId,name:spec.name,kind:'city',tileType:'city',cityId:spec.id});nodeById[newId]=occupied;
   edges.forEach(e=>{if(e.from===oldId)e.from=newId;if(e.to===oldId)e.to=newId;});
   for(const pair of Array.from(edgePairs)){if(pair.includes(oldId)){edgePairs.delete(pair);edgePairs.add(pair.split('|').map(id=>id===oldId?newId:id).sort().join('|'));}}
  }else addWorldNode({id:'city-'+spec.id,name:spec.name,x:spec.x,y:spec.y,kind:'city',tileType:'city',cityId:spec.id});
  const tuple=[spec.id,spec.name,(spec.x+1)/2,(spec.y+1)/2,spec.gold,spec.troops];
  cities.push(tuple);
  return tuple;
 });
 // 동군은 아래 신규 성 연결 탐색에서 기존 연결망으로 자동 접속한다.
 // 기존 본도로 연결망을 먼저 식별한다. 신규 성은 단독 연결로 끝내지 않고
 // 장애물(기존 성곽/성 노드)을 피해 가장 가까운 기존 연결 가도까지 실제 경로를 만든다.
 const connectedNetworkIds=new Set();
 const networkQueue=Array.from(originalCityIds,id=>nodeById['city-'+id]).filter(Boolean);
 for(let i=0;i<networkQueue.length;i++){
  const current=networkQueue[i];
  if(connectedNetworkIds.has(current.id))continue;
  connectedNetworkIds.add(current.id);
  edges.forEach(e=>{
   if(e.from!==current.id)return;
   const next=nodeById[e.to];
   if(next&&!connectedNetworkIds.has(next.id))networkQueue.push(next);
  });
 }
 const addedCityRoadLinks=addedCitySpecs.map(spec=>({cityId:spec.id,label:spec.name+' 연결 가도'}));
 addedCityRoadLinks.forEach(({cityId,label})=>{
  const startNode=nodeById['city-'+cityId];
  const queue=[{x:startNode.x,y:startNode.y,path:[]}],visited=new Set([coordKey(startNode.x,startNode.y)]);
  let found=null;
  for(let qi=0;qi<queue.length&&!found;qi++){
   const item=queue[qi];
   if(item.path.length){
    const candidate=nodeByCoord[coordKey(item.x,item.y)];
    if(candidate&&candidate.tileType==='road'&&connectedNetworkIds.has(candidate.id)){found=item;break;}
   }
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const x=item.x+dx,y=item.y+dy,key=coordKey(x,y);
    if(x<1||x>columns||y<1||y>rows||visited.has(key))continue;
    const occupied=nodeByCoord[key];
    if(occupied&&occupied.tileType!=='road')continue;
    if(occupied&&occupied.tileType==='road'&&!connectedNetworkIds.has(occupied.id))continue;
    visited.add(key);queue.push({x,y,path:item.path.concat([{x,y}])});
   }
  }
  if(!found)throw new Error('No connected road route for added city: '+cityId);
  let current=startNode;
  found.path.forEach(({x,y})=>{
   const key=coordKey(x,y);
   let next=nodeByCoord[key];
   if(!next){
    next={id:'road-added-'+cityId+'-'+x+'-'+y,name:label,x,y,kind:'road',tileType:'road',cityId:null,legacyIndex:nodes.length};
    nodes.push(next);nodeById[next.id]=next;nodeByCoord[key]=next;
   }
   addUnitEdge(current,next,label);current=next;
  });
 });
 addedCityTuples.forEach(tuple=>cityData.push(createCityData(tuple)));

  // v216: 장안 성곽의 아래쪽 가도를 왼쪽·위쪽으로 우회시켜 홍농 방면 본도로에 재합류한다.
  // 성곽 외곽의 9개 타일만 장안 진입 이벤트로 지정하고, 연결용 모서리 타일은 일반 가도로 둔다.
  const connectCoordinatePath=(points,label)=>{
   let current=nodeByCoord[coordKey(points[0][0],points[0][1])];
   if(!current||current.tileType!=='road')throw new Error('Missing route start at '+coordKey(points[0][0],points[0][1]));
   for(let i=1;i<points.length;i++){
    const [x,y]=points[i],next=ensureRoadNode(x,y,label);
    addUnitEdge(current,next,label);current=next;
   }
   return current;
  };
  const changanLoopPath=[
   [7,23],[6,23],[6,22],[6,21],[6,20],[6,19],
   [7,19],[8,19],[9,19],[10,19],[10,20],[10,21],
   [11,21],[12,21],[13,21]
  ];
  connectCoordinatePath(changanLoopPath,'장안 성곽 서·북쪽 순환 가도');
  // 홍농의 기존 직결 연결은 제거하고, 13.21 → 10.21 → 10.22 경유로 구성한다.
  const removeUnitEdge=(a,b)=>{
   if(!a||!b)return;
   edges.splice(0,edges.length,...edges.filter(edge=>!((edge.from===a.id&&edge.to===b.id)||(edge.from===b.id&&edge.to===a.id))));
   edgePairs.delete([a.id,b.id].sort().join('|'));
  };
  const hongnongApproach=nodeByCoord[coordKey(13,21)];
  const hongnongSouthRoad=ensureRoadNode(10,22,'홍농 남쪽 연결 가도');
  const hongnongTurn=nodeByCoord[coordKey(10,21)];
  if(!hongnongApproach||!hongnongTurn)throw new Error('Missing Hongnong route waypoint at 13:21 or 10:21');
  removeUnitEdge(hongnongApproach,hongnongSouthRoad);
  addUnitEdge(hongnongTurn,hongnongSouthRoad,'홍농 남쪽 연결 가도');

  // v217: 홍농 아래쪽 11.22~13.22를 잇는 우회 가도 구간을 제거한다.
  [[11,22],[12,22],[12,23],[13,23],[13,22]].forEach(([x,y])=>{
   const node=nodeByCoord[coordKey(x,y)];
   if(node&&node.tileType==='road')removeRoadNode(node.id);
  });

  // v217: 업 남쪽 진입은 29.11 → 29.12 → 29.13 → 28.13 → 27.13으로 우회 연결한다.
  // 기존 27.13 → 27.12 → 27.11 → 28.11 → 29.11 구간은 제거한다.
  const yeNorthRoad=nodeByCoord[coordKey(29,11)];
  const yeWestRoad=nodeByCoord[coordKey(27,13)];
  if(!yeNorthRoad||!yeWestRoad)throw new Error('Missing Ye route endpoints at 29:11 or 27:13');
  ['road-segment-27-12','r_yetaihang','road-segment-28-11'].forEach(removeRoadNode);
  connectCoordinatePath([[29,11],[29,12],[29,13],[28,13],[27,13]],'업 남쪽 우회 가도');

 // 사용자가 지정한 불필요 가도 좌표를 그래프와 타일 데이터에서 함께 제거한다.
 const removeRoadAt=(x,y)=>{
  const node=nodeByCoord[coordKey(x,y)];
  if(!node||node.tileType!=='road')throw new Error('Expected removable road at '+x+':'+y);
  removeRoadNode(node.id);
 };
 removeRoadAt(29,18);
 removeRoadAt(35,35);
 // 사용되지 않는 고립 진출로는 이동망에서 제거한다.
 removeRoadNode('start-jiangdong');

 // v101: 독립 지도 그래프에 실제 상점·병영 노드를 배치한다.
 // 각 시설은 기존 가도 노드를 사용하므로 도로 연결과 이동 간격은 그대로 유지한다.
 // 동일 시설 구역의 2~3개 연속 타일은 같은 eventId를 공유하되, 각 노드의 소유권은 개별 등록한다.
 const shopFacilityPlans=[
  {site:'barracks-west',type:'barracks',name:'병영',count:2,anchor:'r_hangu'},
  {site:'barracks-north',type:'barracks',name:'병영',count:2,anchor:'r_north_plain'},
  {site:'armory-east',type:'armory',name:'무기점',count:3,anchor:'r_pingyuan_road',layoutNodeIds:['road-segment-36-13','r_pingyuan_road','road-segment-37-13']},
  {site:'armory-southeast',type:'armory',name:'무기점',count:3,anchor:'r_xuzhou_road',layoutNodeIds:['road-segment-40-21','r_xuzhou_road','road-segment-41-21']},
  {site:'strategy-south',type:'strategy',name:'지략실',count:2,anchor:'r_xuchang_road'},
  {site:'strategy-west',type:'strategy',name:'지략실',count:2,anchor:'r_wancheng_road'},
  {site:'tavern-central',type:'tavern',name:'객잔',count:2,anchor:'r_puyang_road'},
  {site:'tavern-east',type:'tavern',name:'객잔',count:2,anchor:'r_xiapi_road'},
  {site:'blackmarket-wancheng-nanyang',type:'blackmarket',name:'암시장',count:3,anchor:'road-segment-21-33',layoutNodeIds:['road-segment-20-33','road-segment-21-33','road-segment-22-33']},
  {site:'fortune-north',type:'fortune',name:'점술소',count:2,anchor:'road-segment-25-13',layoutNodeIds:['road-segment-25-13','road-segment-26-13']},
 ];
 const facilityAdjacency=new Map();
 edges.forEach(edge=>{
  if(!facilityAdjacency.has(edge.from))facilityAdjacency.set(edge.from,[]);
  facilityAdjacency.get(edge.from).push(edge.to);
 });
 const reservedFacilityNodes=new Set();
 shopFacilityPlans.forEach(plan=>{
  const anchor=nodeById[plan.anchor];
  if(!anchor||anchor.tileType!=='road'||anchor.eventOwner)throw new Error('Invalid shop facility anchor: '+plan.anchor);
  let picked=[];
  if(Array.isArray(plan.layoutNodeIds)){
   picked=plan.layoutNodeIds.map(nodeId=>nodeById[nodeId]);
   if(picked.length!==plan.count||picked.some(node=>!node||node.tileType!=='road'||node.eventOwner||reservedFacilityNodes.has(node.id))){
    throw new Error('Invalid explicit facility layout: '+plan.site);
   }
  }else{
   const queue=[anchor.id],visited=new Set(queue);
   while(queue.length&&picked.length<plan.count){
    const nodeId=queue.shift(),node=nodeById[nodeId];
    if(!node||node.tileType!=='road'||node.eventOwner||reservedFacilityNodes.has(nodeId))continue;
    picked.push(node);
    (facilityAdjacency.get(nodeId)||[]).forEach(nextId=>{if(!visited.has(nextId)){visited.add(nextId);queue.push(nextId);}});
   }
  }
  if(picked.length!==plan.count)throw new Error('Unable to place '+plan.name+' facility area '+plan.site+' ('+picked.length+'/'+plan.count+').');
  picked.forEach((node,index)=>{
   node.kind='facility';node.tileType='facility';node.facilityType=plan.type;node.name=plan.name;
   node.facilityPart=index===0?'core':'extension';node.eventId='facility-event:'+plan.site;
   reservedFacilityNodes.add(node.id);
  });
 });
 // 새로 추가한 상점 시설의 각 타일에 단일 이벤트 소유자를 등록한다.
 nodes.filter(node=>node.tileType==='facility'&&node.facilityType).forEach(node=>{
  if(node.eventOwner)throw new Error('Overlapping event owner on facility node: '+node.id);
  node.eventOwner={type:'facility',id:'facility-'+node.id};
  node.eventId=node.eventId||'facility:'+node.id;
 });


 // 이전 자동 지정된 성 진입 이벤트를 초기화한다. 시설 이벤트는 보존한다.
 const releaseCityEntrance=(x,y)=>{
  const road=nodeByCoord[coordKey(x,y)];
  if(!road||road.tileType!=='road')throw new Error('Expected city entrance road at '+x+':'+y);
  if(road.eventOwner&&road.eventOwner.type!=='city')throw new Error('Unexpected non-city event at entrance '+x+':'+y);
  delete road.eventOwner;delete road.eventId;delete road.cityApproach;delete road.zonePart;
  road.cityId=null;
 };
 [[31,10],[24,13],[18,33],[30,33],[37,14]].forEach(([x,y])=>releaseCityEntrance(x,y));
 nodes.forEach(road=>{
  if(road.tileType==='road'&&road.eventOwner?.type==='city'){
   delete road.eventOwner;delete road.eventId;delete road.cityApproach;delete road.zonePart;
   road.cityId=null;
  }
 });
 // 성 진입로는 기존에 연결된 인접 가도만 사용한다.
 // 부족한 수량을 채우기 위한 신규 도로/연결 경로는 절대 생성하지 않는다.
 const otherCastleParts=cityData.map(city=>({id:city.id,parts:nodes.filter(node=>node.cityId===city.id&&(node.zonePart==='core'||node.zonePart==='wall'))}));
 const isOtherCastleBuffer=(x,y,cityId)=>otherCastleParts.some(entry=>entry.id!==cityId&&entry.parts.some(part=>Math.max(Math.abs(part.x-x),Math.abs(part.y-y))<=1));
 // 실제 간선으로 연결된 도로망만 진입로 후보로 인정한다.
 const connectedGraphIds=new Set();
 const graphQueue=[nodes.find(node=>node.tileType==='road'&&edges.some(edge=>edge.from===node.id||edge.to===node.id))].filter(Boolean);
 for(let qi=0;qi<graphQueue.length;qi++){
  const current=graphQueue[qi];
  if(connectedGraphIds.has(current.id))continue;
  connectedGraphIds.add(current.id);
  edges.forEach(edge=>{
   if(edge.from!==current.id)return;
   const next=nodeById[edge.to];
   if(next&&!connectedGraphIds.has(next.id))graphQueue.push(next);
  });
 }
 const baseConnectedRoadIds=new Set(nodes.filter(node=>node.tileType==='road'&&connectedGraphIds.has(node.id)).map(node=>node.id));
 const castleEntrances=cityData.map(city=>{
  const parts=nodes.filter(node=>node.cityId===city.id&&(node.zonePart==='core'||node.zonePart==='wall'));
  if(parts.length!==city.span)throw new Error('Castle footprint mismatch for '+city.id+': '+parts.length+'/'+city.span);
  const occupied=new Set(parts.map(part=>coordKey(part.x,part.y)));
  const perimeterMap=new Map();
  parts.forEach(part=>{
   [[0,-1],[1,0],[0,1],[-1,0]].forEach(([dx,dy])=>{
    const x=part.x+dx,y=part.y+dy,key=coordKey(x,y);
    if(!occupied.has(key))perimeterMap.set(key,{x,y});
   });
  });
  const perimeter=Array.from(perimeterMap.values()).filter(cell=>{
   if(cell.x<1||cell.x>columns||cell.y<1||cell.y>rows)return false;
   if(isOtherCastleBuffer(cell.x,cell.y,city.id))return false;
   const road=nodeByCoord[coordKey(cell.x,cell.y)];
   return !!road&&road.tileType==='road'&&!road.facilityType&&!road.eventOwner&&baseConnectedRoadIds.has(road.id);
  });
  return {city,parts,targetCount:city.span,perimeter};
 });
 castleEntrances.sort((a,b)=>(a.perimeter.length-a.targetCount)-(b.perimeter.length-b.targetCount)||b.targetCount-a.targetCount||a.city.id.localeCompare(b.city.id));
 const claimedEntranceOwners=new Map();
 const entranceAssignments=castleEntrances.map(({city,parts,targetCount,perimeter})=>{
  const available=perimeter.filter(cell=>!claimedEntranceOwners.has(coordKey(cell.x,cell.y)));
  const assignedCount=Math.min(targetCount,available.length);
  const centerX=parts.reduce((sum,node)=>sum+node.x,0)/parts.length;
  const centerY=parts.reduce((sum,node)=>sum+node.y,0)/parts.length;
  const ranked=available.map(cell=>({cell,angle:Math.atan2(cell.y-centerY,cell.x-centerX),distance:Math.hypot(cell.x-centerX,cell.y-centerY)}));
  const selected=[];
  while(selected.length<assignedCount){
   const remaining=ranked.filter(item=>!selected.some(chosen=>coordKey(chosen.cell.x,chosen.cell.y)===coordKey(item.cell.x,item.cell.y)));
   remaining.sort((a,b)=>{
    const spread=item=>selected.length?Math.min(...selected.map(chosen=>{
     const delta=Math.abs(item.angle-chosen.angle);return Math.min(delta,Math.PI*2-delta);
    })):0;
    return spread(b)-spread(a)||a.distance-b.distance||a.cell.y-b.cell.y||a.cell.x-b.cell.x;
   });
   selected.push(remaining[0]);
  }
  selected.forEach(({cell})=>claimedEntranceOwners.set(coordKey(cell.x,cell.y),city.id));
  return {city,selected:selected.map(item=>item.cell),required:targetCount,assigned:assignedCount};
 });
 // v216: 사용자가 지정한 성 진입 좌표를 자동 선택 결과에 반영한다.
 // 장안은 순환로의 지정 9칸으로 확정하고, 낙양·하내는 기존 진입로에 지정 좌표를 추가한다.
 const explicitEntranceCoords={
  c_changan:[[7,23],[8,23],[9,23],[6,22],[6,21],[6,20],[7,19],[8,19],[9,19]],
  c_hongnong:[[11,21],[12,21],[13,21],[14,21]],
  c_luoyang:[[21,15],[21,19],[17,19]],
  c_henei:[[23,11],[23,14]],
  c_ye:[[29,11],[29,12],[29,13],[30,11],[31,11],[32,11]],
  c_taiyuan:[[21,4],[19,5]],
  c_pingyuan:[[37,15],[38,15],[39,16],[39,17]],
  c_wancheng:[[17,31],[17,32],[18,33],[19,33]],
  c_chenliu:[[27,23]],
  c_xuchang:[[28,29]],
  c_xuzhou:[[41,23]],
  c_xiapi:[[41,33],[42,33]],
  c_jinzhong:[[26,3],[27,3]],
  c_xiaopei:[[39,18]]
 };
 entranceAssignments.forEach(assignment=>{
  const coords=explicitEntranceCoords[assignment.city.id];
  if(!coords)return;
  const explicit=coords.map(([x,y])=>{
   const node=nodeByCoord[coordKey(x,y)];
   if(!node||node.tileType!=='road'||!baseConnectedRoadIds.has(node.id)||node.facilityType){
    throw new Error('Invalid explicit city entrance: '+assignment.city.id+' at '+coordKey(x,y));
   }
   return {x,y};
  });
  if(assignment.city.id==='c_changan'||assignment.city.id==='c_hongnong'||assignment.city.id==='c_ye'||assignment.city.id==='c_pingyuan'||assignment.city.id==='c_wancheng'){
   assignment.selected.forEach(cell=>{
    const key=coordKey(cell.x,cell.y);
    if(claimedEntranceOwners.get(key)===assignment.city.id)claimedEntranceOwners.delete(key);
   });
   assignment.selected=explicit;
  }else{
   const merged=new Map(assignment.selected.map(cell=>[coordKey(cell.x,cell.y),cell]));
   explicit.forEach(cell=>merged.set(coordKey(cell.x,cell.y),cell));
   assignment.selected=Array.from(merged.values());
  }
  assignment.selected.forEach(cell=>{
   const key=coordKey(cell.x,cell.y),owner=claimedEntranceOwners.get(key);
   if(owner&&owner!==assignment.city.id)throw new Error('Explicit city entrance already claimed: '+key+' by '+owner);
   claimedEntranceOwners.set(key,assignment.city.id);
  });
 });
 entranceAssignments.forEach(({city,selected})=>{
  selected.forEach(cell=>{
   const entrance=nodeByCoord[coordKey(cell.x,cell.y)];
   if(!entrance||entrance.tileType!=='road'||!baseConnectedRoadIds.has(entrance.id))throw new Error('Invalid existing city entrance road: '+city.id+' at '+coordKey(cell.x,cell.y));
   entrance.cityApproach=true;entrance.cityId=city.id;entrance.zonePart='approach';
   entrance.eventOwner={type:'city',id:city.id};entrance.eventId='city:'+city.id;
   entrance.name=city.name+' 성 진입로';
  });
 });
 const rivers={huanghe:[[1,8],[4,8],[7,9],[10,9],[13,8],[16,8],[19,9],[22,9],[24,10]],yangtze:[[1,17],[4,16],[7,16],[10,17],[13,17],[16,16],[19,17],[22,18],[24,18]],huai:[[7,19],[10,18],[13,18],[16,18],[20,19],[24,19]],wei:[[2,14],[4,13],[6,13],[8,12],[10,11]],han:[[8,19],[9,17],[11,16],[13,16],[15,17]],xiang:[[14,20],[15,18],[16,17],[17,16]]};
 const segDist=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);};
 const lineDist=(x,y,pts)=>{let d=Infinity;for(let i=1;i<pts.length;i++)d=Math.min(d,segDist([x,y],pts[i-1],pts[i]));return d;};
 const inPolygon=(px,py,points)=>{
  let inside=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
   const a=points[i],b=points[j];
   if(((a[1]>py)!==(b[1]>py))&&(px<(b[0]-a[0])*(py-a[1])/(b[1]-a[1])+a[0]))inside=!inside;
  }
  return inside;
 };
 const regions={
  qinling:[[1,13],[2,12],[4,13],[5,14],[7,15],[9,17],[8,19],[6,19],[4,17],[2,16],[1,15]],
  taihang:[[10,2],[11,1],[13,1],[14,3],[14,6],[13,8],[14,10],[13,12],[12,14],[11,12],[11,9],[10,6]],
  yanshan:[[17,1],[19,1],[22,2],[24,3],[24,5],[22,6],[20,5],[18,4]],
  loess:[[1,3],[3,2],[6,3],[8,5],[9,8],[8,10],[6,12],[3,12],[1,10]],
  westForest:[[2,6],[4,5],[6,6],[7,8],[6,10],[4,11],[2,10],[1,8]],
  eastForest:[[17,8],[19,7],[21,8],[22,10],[21,12],[19,13],[17,11]],
  southForest:[[8,17],[10,16],[12,17],[13,19],[11,20],[8,20],[7,18]],
  sichuanBasin:[[1,16],[3,15],[6,15],[8,16],[9,18],[7,20],[3,20],[1,18]],
  centralFarm:[[8,10],[11,9],[14,10],[17,11],[17,14],[14,16],[11,15],[8,14]],
  xuzhouFarm:[[18,12],[21,11],[23,13],[23,16],[20,17],[18,15]],
  huaiWetland:[[14,16],[17,15],[21,16],[23,18],[21,20],[16,19]],
  // 산맥 본체와 평야 사이의 완충 지형. 산기슭이 갑자기 평야로 끊기지 않도록 한다.
  qinlingFoothills:[[1,12],[3,11],[6,13],[8,16],[7,19],[4,20],[1,17]],
  taihangFoothills:[[9,3],[11,1],[15,2],[16,5],[15,8],[13,10],[11,8],[10,5]],
  yanshanFoothills:[[17,1],[20,1],[24,3],[24,6],[21,7],[18,5]],
  loessGullies:[[1,6],[3,5],[5,7],[6,9],[5,12],[3,13],[1,11]]
 };
 const cells=[];
 for(let y=1;y<=rows;y++)for(let x=1;x<=columns;x++){
  const sourceX=Math.ceil(x/2),sourceY=Math.ceil(y/2);
  const noiseX=Math.sin(sourceX*12.9898+sourceY*78.233)*.22;
  const noiseY=Math.cos(sourceX*39.3467+sourceY*11.135)*.22;
  const px=sourceX+noiseX,py=sourceY+noiseY;
  const riverDistance=Math.min(...Object.values(rivers).map(route=>lineDist(sourceX,sourceY,route)));
  let region='central-plains',type='plains';
  if(sourceY<=5&&sourceX>=17)region='youzhou';
  else if(sourceX>=15&&sourceY<=10)region='jizhou';
  else if(sourceX<=8&&sourceY>=10)region='guanzhong';
  else if(sourceX>=18&&sourceY>=11)region='xuzhou';
  else if(sourceY>=15)region='yuzhou-huai';
  else if(sourceX<=13&&sourceY<=7)region='bingzhou';
  if(riverDistance<.42){
   type='river';
  }else if(inPolygon(px,py,regions.qinling)||inPolygon(px,py,regions.taihang)||inPolygon(px,py,regions.yanshan)){
   type='mountain';
  }else if(inPolygon(px,py,regions.qinlingFoothills)||inPolygon(px,py,regions.taihangFoothills)||inPolygon(px,py,regions.yanshanFoothills)){
   type='hills';
  }else if(inPolygon(px,py,regions.loessGullies)){
   type='rocky';
  }else if(inPolygon(px,py,regions.huaiWetland)&&riverDistance<2.1){
   type='wetland';
  }else if((riverDistance<1.15&&sourceY>=15)||(sourceX>=22&&sourceY>=15)||(sourceX>=23&&sourceY>=12)){
   type='coast';
  }else if(inPolygon(px,py,regions.loess)){
   type='plateau';
  }else if(inPolygon(px,py,regions.westForest)||inPolygon(px,py,regions.eastForest)||inPolygon(px,py,regions.southForest)){
   type='forest';
  }else if(inPolygon(px,py,regions.sichuanBasin)){
   type='farmland';
  }else if(inPolygon(px,py,regions.centralFarm)||inPolygon(px,py,regions.xuzhouFarm)){
   type='farmland';
  }else if((riverDistance<1.05&&sourceY<15)||inPolygon(px,py,regions.qinling.map(([a,b])=>[a+(a<4?-.8:.8),b+(b<16?-.5:.5)]))){
   type='hills';
  }else if((sourceX<=2&&sourceY>=10)||(sourceX>=15&&sourceX<=17&&sourceY>=3&&sourceY<=7)){
   type='rocky';
  }else if((sourceX>=18&&sourceY>=17)||(sourceX<=4&&sourceY<=4)){
   type='dry-plateau';
  }
  cells.push({id:'w190-terrain-'+x+'-'+y,x,y,type,region,
   animationTags:type==='river'?['water-flow']:type==='forest'?['foliage-sway']:type==='wetland'?['water-shimmer']:[]});
 }
 const center=(x,y)=>({x:12+((x*2-1)-.5)*49,y:12+((y*2-1)-.5)*49});
 const path=pts=>pts.map((p,i)=>{const q=center(p[0],p[1]);return(i?'L ':'M ')+q.x.toFixed(1)+' '+q.y.toFixed(1);}).join(' ');
 const decor=[
  // 4차 시안의 지형 배치를 24×20 논리 좌표에 맞춘 절제된 픽셀형 지형 덩어리.
  {id:'qinling-mass',kind:'mountain-mass',d:path([[1,13],[2,12],[3,13],[4,13],[5,14],[6,15],[7,16],[9,17],[9,18],[8,19],[6,19],[5,18],[4,17],[3,16],[2,16],[1,15]])+' Z'},
  {id:'taihang-mass',kind:'mountain-mass',d:path([[10,2],[11,1],[12,1],[13,2],[14,3],[14,5],[13,7],[14,9],[13,11],[12,13],[11,12],[11,10],[10,8],[11,6],[10,4]])+' Z'},
  {id:'yanshan-mass',kind:'mountain-mass',d:path([[17,1],[19,1],[21,2],[23,2],[24,4],[23,5],[21,5],[19,4],[18,3]])+' Z'},
  {id:'loess-cut-1',kind:'loess-gully',d:path([[2,4],[4,5],[5,7],[4,9],[6,10],[7,11]])},
  {id:'loess-cut-2',kind:'loess-gully',d:path([[6,4],[7,6],[8,8],[7,10],[8,11]])},
  {id:'loess-cut-3',kind:'loess-gully',d:path([[2,9],[4,10],[5,11],[6,12]])},
  {id:'huanghe',kind:'river',label:'황하',labelX:650,labelY:390,d:'M 58 380 L 190 380 L 300 420 L 430 430 L 560 410 L 690 400 L 820 410 L 960 430 L 1080 435 L 1164 470'},
  {id:'yangtze',kind:'river',label:'장강',labelX:690,labelY:845,d:path(rivers.yangtze)},
  {id:'huai',kind:'river-secondary',label:'회수',labelX:900,labelY:930,d:path(rivers.huai)},
  {id:'wei-river',kind:'river-secondary',label:'위수',labelX:280,labelY:650,d:path(rivers.wei)},
  {id:'han-river',kind:'river-secondary',label:'한수',labelX:580,labelY:805,d:path(rivers.han)},
  {id:'xiang-river',kind:'river-secondary',label:'상강',labelX:820,labelY:900,d:path(rivers.xiang)},
  {id:'ji-river',kind:'river-secondary',label:'제수',labelX:930,labelY:480,d:path([[22,5],[21,6],[20,7],[18,8],[17,9]])},
  {id:'west-forest',kind:'forest-mass',d:path([[2,6],[3,5],[5,6],[6,7],[7,9],[6,10],[4,11],[2,10],[1,8]])+' Z'},
  {id:'east-forest',kind:'forest-mass',d:path([[17,8],[19,7],[21,8],[22,10],[21,12],[19,13],[17,11]])+' Z'},
  {id:'south-forest',kind:'forest-mass',d:path([[8,17],[10,16],[12,17],[13,19],[11,20],[8,20],[7,18]])+' Z'},
  {id:'label-guanzhong',kind:'label',label:'關中',x:190,y:590},
  {id:'label-jizhou',kind:'label',label:'冀州',x:850,y:330},
  {id:'label-yanzhou',kind:'label',label:'兗州',x:700,y:610},
  {id:'label-yuzhou',kind:'label',label:'豫州',x:610,y:755},
  {id:'label-xuzhou',kind:'label',label:'徐州',x:1030,y:735},
  {id:'label-bingzhou',kind:'label',label:'并州',x:510,y:180},
  {id:'label-youzhou',kind:'label',label:'幽州',x:1010,y:155},
  {id:'label-nanyang',kind:'label',label:'南陽',x:420,y:835}
 ];
 // 도로 노드 제거/재배치가 끝난 최종 배열 기준으로 노드와 도시 인덱스를 재정렬한다.
 // 중간 단계에서 저장한 legacyIndex는 노드 splice 이후 실제 배열 위치와 달라질 수 있다.
 nodes.forEach((node,index)=>{node.legacyIndex=index;});
 cityData.forEach(city=>{
  const core=nodeById['city-core-'+city.id];
  const centerIndex=nodes.indexOf(core);
  if(centerIndex<0)throw new Error('Missing final castle core node: '+city.id);
  city.centerIdx=centerIndex;
 });
 return {id:'map-warlords-190-v1',schemaVersion:1,size:{columns,rows},nodes,edges,cities:cityData,
  terrain:{cellSize:1,columns,rows,cells},decor,artDataUri:WARLORDS_MAP_ART_DATA_URI,artUrl:WARLORDS_MAP_ART_URL,
  starts:{SHU:nodeById['city-c_pingyuan'].legacyIndex,WEI:nodeById['city-c_chenliu'].legacyIndex,WU:nodeById['city-c_xiapi'].legacyIndex},
  facilities:nodes.filter(node=>node.facilityType).map(node=>({id:'facility-'+node.id,nodeId:node.id,type:node.facilityType,name:node.name})),
  metadata:{period:'서기 190년 전후',region:'관중·하내·기주·연주·서주·남양·회수 북안'}};
})();
