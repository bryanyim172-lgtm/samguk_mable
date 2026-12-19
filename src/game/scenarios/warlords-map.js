const WARLORDS_MAP_ART_DATA_URI = 'data:image/png;base64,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';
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
 const columns=24,rows=20,nodes=[],nodeById=Object.create(null);
 const addNode=n=>{const v={...n,legacyIndex:nodes.length};nodes.push(v);nodeById[v.id]=v;return v;};
 const cities=[
 ['c_changan','장안',4,12,1800,5200],['c_hongnong','홍농',7,11,1450,3600],['c_luoyang','낙양',10,10,2400,7200],
 ['c_henei','하내',12,7,1500,3800],['c_shangdang','상당',12,4,1350,3200],['c_taiyuan','태원',10,2,1400,3400],
 ['c_ye','업',16,6,2100,5600],['c_nanpi','남피',19,4,1600,3900],['c_beiping','북평',22,3,1450,3600],
 ['c_pingyuan','평원',19,8,1550,3900],['c_puyang','복양',15,10,1600,4200],['c_chenliu','진류',13,12,1900,5200],
 ['c_xuchang','허창',14,15,1850,4800],['c_wancheng','완성',9,17,1750,4700],['c_xuzhou','서주',21,13,2000,5600],['c_xiapi','하비',22,16,1650,4300]
 ];
 cities.forEach(([id,name,x,y])=>addNode({id:'city-'+id,name,x,y,kind:'city',tileType:'city',cityId:id}));
 const addRoad=(id,name,x,y)=>addNode({id,name,x,y,kind:'road',tileType:'road',cityId:null});
 [
 ['r_tongguan','동관',5,12],['r_hangu','함곡관',8,10],['r_hulao','호로관',11,9],['r_henei_pass','하내 나루',11,8],
 ['r_taihang_south','태항 남로',12,5],['r_taiyuan_road','병주 산길',11,3],['r_yetaihang','태항 관문',14,6],
 ['r_north_plain','기주 북로',18,5],['r_yan_gate','연산 관문',21,3],['r_pingyuan_road','평원 동로',18,7],
 ['r_xuzhou_road','서주 북로',20,11],['r_xiapi_road','하비 남로',22,15],['r_puyang_road','복양 동로',17,9],
 ['r_chenliu_road','진류 서쪽 가도',14,11],['r_xuchang_road','허창 북로',14,14],['r_wancheng_road','완성 북로',11,14],
 ['r_wancheng_south','남양 남로',9,19],['r_huai_east','회수 북안로',18,18],['r_liubei_road','평원 야영로',18,8]
 ].forEach(a=>addRoad(...a));
 const liubei=addRoad('start-liubei','유비 진영',17,8),jiangdong=addRoad('start-jiangdong','강동 진출로',23,19);
 const xy=n=>({x:12+(n.x-.5)*49,y:12+(n.y-.5)*49}),edges=[];
 const edgeIdOccurrences=Object.create(null);
 const edge=(a,b,label,cost=1)=>{
  const p=xy(a),q=xy(b),dx=q.x-p.x,dy=q.y-p.y,len=Math.max(1,Math.hypot(dx,dy));
  const bend=((a.legacyIndex*7+b.legacyIndex*11)%5-2)*3.2;
  const control={x:(p.x+q.x)/2-dy/len*bend,y:(p.y+q.y)/2+dx/len*bend};
  const geom={type:'quadratic',coordinateSpace:'board-svg',start:p,control,end:q};
  const pairKey=a.id+'-'+b.id,occurrence=(edgeIdOccurrences[pairKey]||0)+1;
  edgeIdOccurrences[pairKey]=occurrence;
  const id='edge-'+pairKey+(occurrence>1?'-'+occurrence:'');
  edges.push({id,from:a.id,to:b.id,kind:'road',label,bidirectional:true,movementCost:cost,geometry:geom});
  edges.push({id:id+'-reverse',from:b.id,to:a.id,kind:'road',label:label+' 역방향',bidirectional:true,movementCost:cost,geometry:{type:'quadratic',coordinateSpace:'board-svg',start:q,control,end:p}});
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
 connect('city-c_puyang','r_chenliu_road','city-c_chenliu','연주 동서로',1);
 connect('city-c_chenliu','r_xuchang_road','city-c_xuchang','허창 북쪽 관도',1);
 connect('city-c_chenliu','r_wancheng_road','city-c_wancheng','완성 북동로',1.1);
 connect('city-c_wancheng','r_wancheng_south','city-c_xuchang','남양 남쪽 길',1.2);
 connect('city-c_xuzhou','r_huai_east','start-jiangdong','회수 북안 동쪽 진출로',1.25);
 connect('city-c_wancheng','r_huai_east','start-jiangdong','회수 북안 서쪽 진출로',1.3);
 connect('start-liubei','r_liubei_road','city-c_pingyuan','평원 야영로',1);
 const cityData=cities.map(([id,name,x,y,gold,troops])=>({id,name,centerIdx:nodeById['city-'+id].legacyIndex,span:1,isCapital:false,level:1,gold,troops,buyCost:Math.round(gold*1.15),lastTaxDay:-30}));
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
  const noiseX=Math.sin(x*12.9898+y*78.233)*.22;
  const noiseY=Math.cos(x*39.3467+y*11.135)*.22;
  const px=x+noiseX,py=y+noiseY;
  const riverDistance=Math.min(...Object.values(rivers).map(route=>lineDist(x,y,route)));
  let region='central-plains',type='plains';
  if(y<=5&&x>=17)region='youzhou';
  else if(x>=15&&y<=10)region='jizhou';
  else if(x<=8&&y>=10)region='guanzhong';
  else if(x>=18&&y>=11)region='xuzhou';
  else if(y>=15)region='yuzhou-huai';
  else if(x<=13&&y<=7)region='bingzhou';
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
  }else if((riverDistance<1.15&&y>=15)||(x>=22&&y>=15)||(x>=23&&y>=12)){
   type='coast';
  }else if(inPolygon(px,py,regions.loess)){
   type='plateau';
  }else if(inPolygon(px,py,regions.westForest)||inPolygon(px,py,regions.eastForest)||inPolygon(px,py,regions.southForest)){
   type='forest';
  }else if(inPolygon(px,py,regions.sichuanBasin)){
   type='farmland';
  }else if(inPolygon(px,py,regions.centralFarm)||inPolygon(px,py,regions.xuzhouFarm)){
   type='farmland';
  }else if((riverDistance<1.05&&y<15)||inPolygon(px,py,regions.qinling.map(([a,b])=>[a+(a<4?-.8:.8),b+(b<16?-.5:.5)]))){
   type='hills';
  }else if((x<=2&&y>=10)||(x>=15&&x<=17&&y>=3&&y<=7)){
   type='rocky';
  }else if((x>=18&&y>=17)||(x<=4&&y<=4)){
   type='dry-plateau';
  }
  cells.push({id:'w190-terrain-'+x+'-'+y,x,y,type,region,
   animationTags:type==='river'?['water-flow']:type==='forest'?['foliage-sway']:type==='wetland'?['water-shimmer']:[]});
 }
 const center=(x,y)=>({x:12+(x-.5)*49,y:12+(y-.5)*49});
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
 ];;
 return {id:'map-warlords-190-v1',schemaVersion:1,size:{columns,rows},nodes,edges,cities:cityData,
  terrain:{cellSize:1,columns,rows,cells},decor,artDataUri:WARLORDS_MAP_ART_DATA_URI,
  starts:{SHU:liubei.legacyIndex,WEI:nodeById['city-c_chenliu'].legacyIndex,WU:jiangdong.legacyIndex},
  metadata:{period:'서기 190년 전후',region:'관중·하내·기주·연주·서주·남양·회수 북안'}};
})();
