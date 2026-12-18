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
 const edge=(a,b,label,cost=1)=>{
  const p=xy(a),q=xy(b),dx=q.x-p.x,dy=q.y-p.y,len=Math.max(1,Math.hypot(dx,dy));
  const bend=((a.legacyIndex*7+b.legacyIndex*11)%5-2)*3.2;
  const control={x:(p.x+q.x)/2-dy/len*bend,y:(p.y+q.y)/2+dx/len*bend};
  const geom={type:'quadratic',coordinateSpace:'board-svg',start:p,control,end:q},id='edge-'+a.id+'-'+b.id;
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
 const rivers={huanghe:[[1,8],[5,8],[9,9],[13,8],[17,9],[21,8],[24,9]],huai:[[7,19],[12,18],[17,18],[21,19],[24,18]]};
 const segDist=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);};
 const lineDist=(x,y,pts)=>{let d=Infinity;for(let i=1;i<pts.length;i++)d=Math.min(d,segDist([x,y],pts[i-1],pts[i]));return d;};
 const cells=[];
 for(let y=1;y<=rows;y++)for(let x=1;x<=columns;x++){
  let type='plains';
  if(lineDist(x,y,rivers.huanghe)<.48||lineDist(x,y,rivers.huai)<.48)type='river';
  else if((x<=6&&y>=13&&y<=18)||(x>=12&&x<=14&&y>=2&&y<=12)||(x>=18&&x<=23&&y<=4))type='mountain';
  else if((x>=2&&x<=5&&y>=5&&y<=10)||(x>=17&&x<=21&&y>=9&&y<=12)||(x>=8&&x<=11&&y>=18))type='forest';
  cells.push({id:'w190-terrain-'+x+'-'+y,x,y,type,animationTags:type==='river'?['water-flow']:type==='forest'?['foliage-sway']:[]});
 }
 const center=(x,y)=>({x:12+(x-.5)*49,y:12+(y-.5)*49});
 const path=pts=>pts.map((p,i)=>{const q=center(p[0],p[1]);return(i?'L ':'M ')+q.x.toFixed(1)+' '+q.y.toFixed(1);}).join(' ');
 const decor=[
  {id:'huanghe',kind:'river',label:'황하',labelX:610,labelY:382,d:'M 58 380 C 210 350 295 400 438 414 S 720 420 850 398 S 1040 386 1164 430'},
  {id:'huai',kind:'river-secondary',label:'회수',labelX:785,labelY:916,d:'M 330 920 C 475 870 620 890 760 884 S 1010 932 1160 900'},
  {id:'qinling',kind:'ridge',label:'진령산맥',d:'M 24 790 Q 130 760 250 810 Q 320 835 390 790'},
  {id:'taihang',kind:'ridge',label:'태항산맥',d:'M 600 90 Q 650 250 630 410 Q 620 530 680 650'},
  {id:'yanshan',kind:'ridge',label:'연산산맥',d:'M 830 100 Q 950 55 1120 110'},
  {id:'qinling-mass',kind:'mountain-mass',d:'M 18 670 Q 110 635 180 690 Q 260 660 350 720 L 390 835 Q 280 880 155 850 L 55 820 Z'},
  {id:'taihang-mass',kind:'mountain-mass',d:'M 565 70 Q 625 105 620 230 L 660 365 Q 690 490 655 615 L 590 560 Q 560 430 575 310 Z'},
  {id:'yanshan-mass',kind:'mountain-mass',d:'M 820 45 Q 960 18 1148 88 L 1115 215 Q 980 175 860 205 Z'},
  {id:'west-forest',kind:'forest-mass',d:'M 95 270 Q 175 230 250 285 Q 285 340 225 415 Q 145 445 82 385 Z'},
  {id:'east-forest',kind:'forest-mass',d:'M 855 470 Q 940 430 1030 500 Q 1075 570 1000 640 Q 900 650 840 575 Z'},
  {id:'south-forest',kind:'forest-mass',d:'M 385 800 Q 455 760 525 810 Q 560 860 505 900 L 405 890 Z'},
  {id:'label-guanzhong',kind:'label',label:'關中',x:165,y:585},
  {id:'label-jizhou',kind:'label',label:'冀州',x:850,y:310},
  {id:'label-yanzhou',kind:'label',label:'兗州',x:700,y:610},
  {id:'label-yuzhou',kind:'label',label:'豫州',x:610,y:755},
  {id:'label-xuzhou',kind:'label',label:'徐州',x:1030,y:735}
 ];
 return {id:'map-warlords-190-v1',schemaVersion:1,size:{columns,rows},nodes,edges,cities:cityData,
  terrain:{cellSize:1,columns,rows,cells},decor,
  starts:{SHU:liubei.legacyIndex,WEI:nodeById['city-c_chenliu'].legacyIndex,WU:jiangdong.legacyIndex},
  metadata:{period:'서기 190년 전후',region:'관중·하내·기주·연주·서주·남양·회수 북안'}};
})();
