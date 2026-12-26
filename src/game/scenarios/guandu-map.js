window.__GAME_BOOT_PHASE = 'guandu-map-build';
/* ============================================================================
   관도대전 전용 월드맵 (서기 200년)
   군웅할거 지도 그래프/지형을 재사용하지 않는 독립 전장.
   - 북부 원소 진영 / 남부 조조 진영
   - 중앙 관문 정면로, 백마진·연진 도하 항구, 태항 산악 우회로
   - 오소·저각 보급소 전용 접근로
   ============================================================================ */
const GUANDU_200_MAP = (() => {
  const columns = 47, rows = 39;
  const nodes = [], edges = [], nodeById = Object.create(null), nodeByCoord = Object.create(null);
  const edgePairs = new Set();
  const coordKey = (x,y) => x + ':' + y;
  const boardPoint = (x,y) => ({x:12 + (x - .5) * 49, y:12 + (y - .5) * 49});
  const addNode = node => {
    const key = coordKey(node.x,node.y);
    if (nodeByCoord[key]) throw new Error('Guandu map coordinate overlap at ' + key + '.');
    const value = {...node, legacyIndex:nodes.length};
    nodes.push(value); nodeById[value.id]=value; nodeByCoord[key]=value;
    return value;
  };
  const addRoadNode = (x,y,routeType='main',routeId='') => {
    const key=coordKey(x,y);
    if (nodeByCoord[key]) {
      const existing=nodeByCoord[key];
      if (existing.tileType==='road') {
        if (routeType==='mountain' || existing.routeType==='') existing.routeType=routeType;
        if (routeId && !(existing.routeIds||[]).includes(routeId)) existing.routeIds=[...(existing.routeIds||[]),routeId];
        return existing;
      }
      throw new Error('Guandu road intersects a castle at '+key+'.');
    }
    return addNode({
      id:'guandu-road-'+x+'-'+y, name:'가도', x,y, kind:'road', tileType:'road',
      cityId:null, routeType, routeId, routeIds:routeId?[routeId]:[]
    });
  };
  const addEdge = (from,to,routeType='main',movementCost=1,kind='road') => {
    const pair=[from.id,to.id].sort().join('|');
    if (edgePairs.has(pair)) return;
    edgePairs.add(pair);
    const p=boardPoint(from.x,from.y), q=boardPoint(to.x,to.y);
    const dx=q.x-p.x,dy=q.y-p.y,len=Math.max(1,Math.hypot(dx,dy));
    const bend=(((from.x*17+from.y*11+to.x*7+to.y*13)%5)-2)*1.2;
    const geometry={type:'quadratic',coordinateSpace:'board-svg',start:p,control:{x:(p.x+q.x)/2-(dy/len)*bend,y:(p.y+q.y)/2+(dx/len)*bend},end:q};
    const id='guandu-edge-'+pair.replace('|','--');
    edges.push({id,from:from.id,to:to.id,kind,label:routeType,bidirectional:true,movementCost,routeType,geometry});
    edges.push({id:id+'-reverse',from:to.id,to:from.id,kind,label:routeType+' 역방향',bidirectional:true,movementCost,routeType,geometry:{...geometry,start:q,control:{...geometry.control},end:p}});
  };
  const addPath = (waypoints,routeId,routeType='main',movementCost=1,edgeKind='road') => {
    let previous=null;
    waypoints.forEach((point,index) => {
      if (index===0) {
        previous=addRoadNode(point[0],point[1],routeType,routeId);
        return;
      }
      let x=previous.x,y=previous.y;
      const targetX=point[0],targetY=point[1];
      const segment=[];
      while(x!==targetX){x+=x<targetX?1:-1;segment.push([x,y]);}
      while(y!==targetY){y+=y<targetY?1:-1;segment.push([x,y]);}
      segment.forEach(([nx,ny])=>{
        const next=addRoadNode(nx,ny,routeType,routeId);
        addEdge(previous,next,routeType,movementCost,edgeKind);
        previous=next;
      });
    });
    return previous;
  };

  // 성곽은 가도와 분리된 독립 footprint로 배치한다.
  const citySpecs = [
    {id:'c_taiyuan',name:'태원',x:5,y:3,w:2,h:2,approach:[7,4],gold:1400,troops:3400,owner:'YUANSHAO'},
    {id:'c_shangdang',name:'상당',x:12,y:4,w:2,h:1,approach:[14,4],gold:1350,troops:3200,owner:'YUANSHAO'},
    {id:'c_henei',name:'하내',x:14,y:10,w:2,h:2,approach:[16,11],gold:1500,troops:3800,owner:'YUANSHAO'},
    {id:'c_ye',name:'업',x:23,y:4,w:3,h:3,approach:[26,6],gold:2600,troops:9200,owner:'YUANSHAO',capital:true},
    {id:'c_nanpi',name:'남피',x:35,y:3,w:2,h:1,approach:[37,4],gold:1600,troops:3900,owner:'YUANSHAO'},
    {id:'c_beiping',name:'북평',x:42,y:2,w:2,h:2,approach:[41,3],gold:1450,troops:3600,owner:'YUANSHAO'},
    {id:'c_pingyuan',name:'평원',x:34,y:9,w:2,h:2,approach:[33,10],gold:1550,troops:3900,owner:'SHU'},
    {id:'c_puyang',name:'복양',x:35,y:21,w:2,h:2,approach:[34,22],gold:1650,troops:4300,owner:'WEI'},
    {id:'c_chenliu',name:'진류',x:25,y:25,w:3,h:2,approach:[26,24],gold:2100,troops:6500,owner:'WEI'},
    {id:'c_xuchang',name:'허창',x:22,y:32,w:3,h:3,approach:[23,31],gold:2700,troops:9800,owner:'WEI',capital:true},
    {id:'c_wancheng',name:'완성',x:10,y:29,w:2,h:2,approach:[12,30],gold:1750,troops:4700,owner:'WEI'},
    {id:'c_xuzhou',name:'서주',x:39,y:28,w:3,h:2,approach:[38,29],gold:2050,troops:5600,owner:'WU'},
    {id:'c_xiapi',name:'하비',x:43,y:34,w:2,h:2,approach:[42,35],gold:1650,troops:4300,owner:'WU'}
  ];
  const cities=[];
  const approaches=Object.create(null);
  citySpecs.forEach(spec=>{
    const cells=[];
    for(let dy=0;dy<spec.h;dy++)for(let dx=0;dx<spec.w;dx++)cells.push({x:spec.x+dx,y:spec.y+dy});
    const cx=spec.x+(spec.w-1)/2,cy=spec.y+(spec.h-1)/2;
    cells.sort((a,b)=>Math.abs(a.x-cx)+Math.abs(a.y-cy)-Math.abs(b.x-cx)-Math.abs(b.y-cy)||a.y-b.y||a.x-b.x);
    let core=null,wallIndex=0;
    cells.forEach(cell=>{
      const isCore=cell===cells[0];
      let wallPart='center';
      if(!isCore){
        if(cell.x===spec.x&&cell.y===spec.y)wallPart='northwest';
        else if(cell.x===spec.x+spec.w-1&&cell.y===spec.y)wallPart='northeast';
        else if(cell.x===spec.x&&cell.y===spec.y+spec.h-1)wallPart='southwest';
        else if(cell.x===spec.x+spec.w-1&&cell.y===spec.y+spec.h-1)wallPart='southeast';
        else if(cell.y===spec.y)wallPart='north';
        else if(cell.y===spec.y+spec.h-1)wallPart='south';
        else if(cell.x===spec.x)wallPart='west';
        else wallPart='east';
      }
      const part=addNode({
        id:isCore?'city-core-'+spec.id:'city-wall-'+spec.id+'-'+(++wallIndex),
        name:isCore?spec.name:spec.name+' 성곽',x:cell.x,y:cell.y,kind:'city',tileType:'city',
        cityId:spec.id,zonePart:isCore?'core':'wall',wallPart:isCore?null:wallPart
      });
      if(isCore)core=part;
    });
    const approach=addRoadNode(spec.approach[0],spec.approach[1],'main','city-approach-'+spec.id);
    delete nodeById[approach.id];
    approach.id='city-'+spec.id;
    nodeById[approach.id]=approach;
    approach.name=spec.name+' 성 접근로';approach.cityApproach=true;approach.cityId=spec.id;
    approach.zonePart='approach';approach.eventOwner={type:'city',id:spec.id};approach.eventId='city:'+spec.id;
    approaches[spec.id]=approach;
    cities.push({
      id:spec.id,name:spec.name,centerIdx:core.legacyIndex,width:spec.w,height:spec.h,span:spec.w*spec.h,
      isCapital:Boolean(spec.capital),level:spec.capital?2:1,gold:spec.gold,troops:spec.troops,
      buyCost:spec.capital?0:Math.round(spec.gold*1.15),lastTaxDay:-30,owner:spec.owner
    });
  });

  // 북부 원소 진영과 남부 조조 진영을 잇는 중앙 정면로.
  // 황하 도하는 관도 북쪽의 지정 교량 칸에서만 이루어지며, 관문은 남안의 병목 지점에 놓인다.
  addPath([[7,4],[9,5],[11,6],[14,4]],'taiyuan-shangdang','main',1);
  addPath([[14,4],[15,7],[16,11]],'shangdang-henei','main',1);
  addPath([[16,11],[19,11],[21,13],[23,15],[24,17],[24,19],[24,20]],'henei-central-gate','main',1);
  addPath([[26,6],[28,9],[28,12],[26,14],[24,17]],'ye-central-gate','main',1);
  addPath([[24,20],[24,22],[26,24]],'gate-chenliu','main',1);
  addPath([[26,24],[29,23],[32,22],[34,22]],'chenliu-puyang','main',1);
  addPath([[26,24],[23,24],[23,31]],'chenliu-xuchang','main',1);
  addPath([[23,31],[18,32],[15,31],[12,30]],'xuchang-wancheng','main',1);
  addPath([[34,22],[34,24],[37,24],[38,27],[38,29]],'puyang-xuzhou','main',1);
  addPath([[38,29],[38,32],[41,32],[42,35]],'xuzhou-xiapi','main',1);

  // 기주·청주 북동부의 측면 연결. 중앙 관문을 대체하지 않는 보조 가도다.
  addPath([[26,6],[31,6],[34,7],[37,4]],'ye-nanpi','main',1);
  addPath([[37,4],[40,4],[41,3]],'nanpi-beiping','main',1);
  addPath([[26,6],[29,8],[33,10]],'ye-pingyuan','main',1);
  addPath([[33,10],[32,12],[31,14],[28,16],[24,17]],'pingyuan-central-gate','main',1);

  // 태항산맥 서측 산악 우회로. 중앙 관문을 건너뛰지만 길고 이동 부담이 크다.
  addPath([[16,11],[18,12],[18,15],[15,18],[12,21],[10,24],[12,27],[12,30]],'taihang-mountain-bypass','mountain',1.3);

  // 백마진·연진 도하 항구. 양쪽 항구는 한 쌍이며 소유권을 동기화하는 전략 거점이다.
  const baima=addRoadNode(18,16,'port','baima-port');baima.name='백마진';baima.strategicType='port';baima.strategicSiteId='baima';baima.pairedSiteId='yanjin';baima.side='north';
  const yanjin=addRoadNode(18,19,'port','yanjin-port');yanjin.name='연진';yanjin.strategicType='port';yanjin.strategicSiteId='yanjin';yanjin.pairedSiteId='baima';yanjin.side='south';
  addPath([[18,16],[18,19]],'baima-yanjin-ferry','port',1.2,'ferry');
  addPath([[16,11],[17,13],[18,16]],'henei-baima','port',1);
  addPath([[18,19],[16,21],[14,23],[12,25],[12,30]],'yanjin-dige-access','supply',1.05);

  // 보급소 전용 가도. 일반 도로와 분리된 목적지 노드에서만 습격 판정하도록 식별자를 보존한다.
  const wuchao=addRoadNode(33,13,'supply','wuchao-exclusive');wuchao.name='오소 보급소';wuchao.strategicType='supply-depot';wuchao.strategicSiteId='wuchao';wuchao.side='YUANSHAO';
  const dige=addRoadNode(12,25,'supply','dige-exclusive');dige.name='저각 보급소';dige.strategicType='supply-depot';dige.strategicSiteId='dige';dige.side='WEI';
  addPath([[18,16],[22,15],[26,14],[30,13],[33,13]],'baima-wuchao-exclusive','supply',1.05);
  addPath([[18,19],[16,21],[14,23],[12,25]],'yanjin-dige-exclusive','supply',1.05);
  // 오소는 원소 측 후방 평원과, 저각은 조조 측 서남 보급권과 이어진다.
  addPath([[33,13],[37,13],[40,9],[41,3]],'wuchao-beiping-link','supply',1.05);
  addPath([[12,25],[12,27],[12,30]],'dige-wancheng-link','supply',1.05);

  // 전장 및 전략 표식. 가도 자체는 기존 도로 타일을 유지하고 의미만 명시한다.
  const strategic = (x,y,fields) => {
    const node=nodeByCoord[coordKey(x,y)];
    if(!node)throw new Error('Missing Guandu strategic node at '+x+','+y+'.');
    Object.assign(node,fields);
    return node;
  };
  const gate=strategic(24,20,{name:'관도 관문',strategicType:'gate',strategicSiteId:'guandu-gate',side:'contested',requiresCapture:true});
  const battlefield=strategic(24,22,{name:'관도 전장',strategicType:'battlefield',strategicSiteId:'guandu-battlefield'});
  const bridge=strategic(24,17,{name:'황하 도하 교량',strategicType:'river-crossing',strategicSiteId:'guandu-bridge'});
  strategic(18,18,{name:'백마진·연진 나루 도하',strategicType:'river-crossing',strategicSiteId:'baima-yanjin-crossing'});
  const wuchaoNode=nodeByCoord[coordKey(33,13)];
  const digeNode=nodeByCoord[coordKey(12,25)];
  if(!wuchaoNode||!digeNode)throw new Error('Guandu supply depot nodes are missing.');

  // 군웅할거에서 검증된 방식으로 기존 가도 노드를 상점 시설로 전환한다.
  // 도로 그래프와 이동 간격은 그대로 유지하고, 시설은 2x1 아틀라스 프레임을 사용한다.
  const shopFacilityPlans=[
    {site:'guandu-armory-north',type:'armory',name:'무기점',cells:[[29,6],[30,6]]},
    {site:'guandu-barracks-north',type:'barracks',name:'병영',cells:[[31,8],[32,8]]},
    {site:'guandu-strategy-center',type:'strategy',name:'지략실',cells:[[28,24],[29,24]]},
    {site:'guandu-blackmarket-south',type:'blackmarket',name:'암시장',cells:[[23,26],[23,27]]},
    {site:'guandu-fortune-east',type:'fortune',name:'점술소',cells:[[38,4],[39,4]]}
  ];
  const reservedFacilityNodes=new Set();
  shopFacilityPlans.forEach(plan=>{
    const picked=plan.cells.map(([x,y])=>nodeByCoord[coordKey(x,y)]);
    if(picked.some(node=>!node||node.tileType!=='road'||node.eventOwner||node.strategicType||reservedFacilityNodes.has(node.id))){
      throw new Error('Invalid Guandu facility placement: '+plan.site);
    }
    const width=Math.max(...picked.map(node=>node.x))-Math.min(...picked.map(node=>node.x))+1;
    const height=Math.max(...picked.map(node=>node.y))-Math.min(...picked.map(node=>node.y))+1;
    if(!((width===2&&height===1)||(width===1&&height===2))){
      throw new Error('Guandu facility must occupy a contiguous 2x1 or 1x2 footprint: '+plan.site);
    }
    picked.forEach((node,index)=>{
      node.kind='facility';node.tileType='facility';node.facilityType=plan.type;node.name=plan.name;
      node.facilityPart=index===0?'core':'extension';node.eventId='facility-event:'+plan.site;
      node.eventOwner={type:'facility',id:'facility-'+node.id};
      reservedFacilityNodes.add(node.id);
    });
  });

 
 // 성곽 외벽에 실제로 접한 모든 가도는 해당 성 이벤트에 귀속한다.
  const castleRoadClaims=new Map();
  nodes.filter(node=>node.tileType==='city'&&(node.zonePart==='core'||node.zonePart==='wall')).forEach(part=>{
    nodes.forEach(road=>{
      if(road.tileType!=='road'||Math.abs(road.x-part.x)+Math.abs(road.y-part.y)!==1)return;
      if(!castleRoadClaims.has(road.id))castleRoadClaims.set(road.id,new Set());
      castleRoadClaims.get(road.id).add(part.cityId);
    });
  });
  for(const [roadId,cityIds] of castleRoadClaims){
    if(cityIds.size!==1)throw new Error('Guandu road touches multiple castle event zones: '+roadId+' ('+Array.from(cityIds).join(',')+').');
    const cityId=Array.from(cityIds)[0],road=nodeById[roadId];
    if(road.eventOwner&&road.eventOwner.type==='city'&&road.eventOwner.id!==cityId)throw new Error('Conflicting Guandu city event owner on '+roadId+'.');
    if(road.eventOwner&&road.eventOwner.type!=='city')throw new Error('Guandu castle road overlaps a strategic event on '+roadId+'.');
    road.cityApproach=true;road.cityId=cityId;road.zonePart='approach';
    road.eventOwner={type:'city',id:cityId};road.eventId='city:'+cityId;
    road.name=road.name+' · '+(citySpecs.find(city=>city.id===cityId)?.name||'성')+' 성 접근로';
  }

  // 지형은 관도 전역을 새로 생성한다. 황하는 북중부를 가로지르고 태항산맥은 서쪽 우회로를 감싼다.
  const terrainCells=[];
  const riverY=x=>17+Math.round(Math.sin((x-5)/7)*1.15);
  const inEllipse=(x,y,cx,cy,rx,ry)=>(((x-cx)/rx)**2+((y-cy)/ry)**2)<=1;
  for(let y=1;y<=rows;y++)for(let x=1;x<=columns;x++){
    const riverDist=Math.abs(y-riverY(x));
    let type='plains',region='central-plain';
    if(x<=14&&y<=12)region='bingzhou';
    else if(x>=22&&y<=13)region='jizhou';
    else if(x>=35&&y<=12)region='youzhou';
    else if(x<=18&&y>=13&&y<=28)region='taihang-west';
    else if(y>=27&&x<=22)region='yuzhou';
    else if(x>=31&&y>=20)region='xuzhou';
    else if(y>=19&&y<=27)region='yanzhou';
    if(riverDist<=0.55)type='river';
    else if(riverDist<=1.35)type='wetland';
    else if(inEllipse(x,y,10,18,5.5,8.5)||inEllipse(x,y,14,8,4.5,5.5)||inEllipse(x,y,40,7,5,4))type='mountain';
    else if(inEllipse(x,y,14,18,7,10)||inEllipse(x,y,36,10,7,5))type='hills';
    else if(inEllipse(x,y,7,7,5,4))type='rocky';
    else if(inEllipse(x,y,30,25,8,5)||inEllipse(x,y,38,30,7,5))type='farmland';
    else if(inEllipse(x,y,20,29,6,5))type='forest';
    else if(x>=42&&y>=25)type='coast';
    terrainCells.push({
      id:'guandu-terrain-'+x+'-'+y,x,y,type,region,
      animationTags:type==='river'?['water-flow']:type==='forest'?['foliage-sway']:type==='wetland'?['water-shimmer']:[]
    });
  }

  const pt=(x,y)=>boardPoint(x,y);
  const pathD=points=>points.map((p,i)=>{const q=pt(p[0],p[1]);return(i?'L ':'M ')+q.x.toFixed(1)+' '+q.y.toFixed(1);}).join(' ');
  const decor=[
    {id:'guandu-huanghe',kind:'river',label:'황하',labelX:620,labelY:510,d:pathD([[1,17],[7,18],[13,18],[18,17],[24,17],[30,18],[36,17],[42,16],[47,17]])},
    {id:'guandu-taihang-mass',kind:'mountain-mass',d:pathD([[5,10],[7,8],[10,9],[13,12],[14,16],[13,21],[11,25],[8,26],[6,22],[5,17]])+' Z'},
    {id:'guandu-yanshan-mass',kind:'mountain-mass',d:pathD([[36,3],[39,2],[43,3],[46,6],[44,9],[40,10],[37,8]])+' Z'},
    {id:'guandu-forest-west',kind:'forest-mass',d:pathD([[2,22],[5,21],[7,23],[8,27],[5,29],[2,27]])+' Z'},
    {id:'guandu-label-bingzhou',kind:'label',label:'并州',x:270,y:160},
    {id:'guandu-label-jizhou',kind:'label',label:'冀州',x:820,y:150},
    {id:'guandu-label-yanzhou',kind:'label',label:'兗州',x:700,y:970},
    {id:'guandu-label-xuzhou',kind:'label',label:'徐州',x:1030,y:1150},
    {id:'guandu-label-guandu',kind:'label',label:'官渡',x:610,y:760},
    {id:'guandu-label-wuchao',kind:'label',label:'烏巢',x:850,y:650}
  ];
  const indexOf=id=>nodeById[id].legacyIndex;
  const starts={
    SHU:indexOf('city-core-c_pingyuan'),
    WEI:indexOf('city-core-c_xuchang'),
    WU:indexOf('city-core-c_xiapi'),
    YUANSHAO:indexOf('city-core-c_ye')
  };
  const facilities=nodes.filter(node=>node.tileType==='facility'&&node.facilityType).map(node=>({id:'facility-'+node.id,nodeId:node.id,type:node.facilityType,name:node.name}));
  const strategicSites=[
    {id:'guandu-gate',type:'gate',name:'관도 관문',nodeId:gate.id,side:'contested'},
    {id:'baima',type:'port',name:'백마진',nodeId:baima.id,pairedSiteId:'yanjin',side:'north'},
    {id:'yanjin',type:'port',name:'연진',nodeId:yanjin.id,pairedSiteId:'baima',side:'south'},
    {id:'wuchao',type:'supply-depot',name:'오소',nodeId:wuchao.id,side:'YUANSHAO'},
    {id:'dige',type:'supply-depot',name:'저각',nodeId:dige.id,side:'WEI'},
    {id:'taihang-bypass',type:'mountain-route',name:'태항산 우회로',entryNodeId:'city-c_henei',exitNodeId:'city-c_wancheng',movementCost:1.3}
  ];
  return {
    id:'map-guandu-200-v2',schemaVersion:2,size:{columns,rows},nodes,edges,cities,
    terrain:{cellSize:1,columns,rows,cells:terrainCells},decor,facilities,
    artDataUri:'',artUrl:'https://raw.githubusercontent.com/bryanyim172-lgtm/samguk_mable/ai/chatgpt-development/src/assets/maps/guandu-background.png',starts,
    metadata:{
      period:'서기 200년',region:'황하 중류·관도 평야·기주 남부·연주·서주',
      strategicSites,strategicRoutes:[
        {id:'main',name:'중앙 관문 정면로',movementCost:1,controlPoint:'guandu-gate'},
        {id:'port',name:'백마진·연진 도하로',movementCost:1.2,pairedSites:['baima','yanjin']},
        {id:'mountain',name:'태항산 우회로',movementCost:1.3,turnHazard:true},
        {id:'supply',name:'보급소 전용 가도',movementCost:1.05,restrictedAccess:true}
      ],
      balanceNotes:'중앙 정면로는 최단·안정 경로지만 관문 통제가 필요하다. 항구는 강을 건너는 대안이며 양안 소유권을 동기화한다. 산악 우회는 더 길고 이동비용이 높으며 매 턴 위험 판정 대상이다. 보급소는 항구에서 분기되는 전용 가도로만 접근한다.'
    }
  };
})();
