/* ============================================================================
   관도대전 전용 월드맵 (서기 200년)
   군웅할거 지도의 원본 지형/노드 자산을 기반으로 별도 시나리오 데이터로 분리.
   ============================================================================
*/
const GUANDU_200_MAP = (() => {
  const source = WARLORDS_190_MAP;
  const nodes = source.nodes.map(node => ({ ...node }));
  const edges = source.edges.map(edge => ({
    ...edge,
    geometry: {
      ...edge.geometry,
      start:{...edge.geometry.start},
      control:{...edge.geometry.control},
      end:{...edge.geometry.end}
    }
  }));
  const terrainCells = source.terrain.cells.map(cell => {
    const x=cell.x, y=cell.y;
    // 황하 중류의 물길을 북방 전장의 핵심 지형으로 강조한다.
    const riverCenter = 8 + Math.round(Math.sin((x-5)/6)*1.4);
    const isHuanghe = x>=5 && x<=42 && Math.abs(y-riverCenter)<=1;
    const type = isHuanghe ? 'river' : cell.type;
    return {
      ...cell,
      type,
      animationTags:type==='river'?['water-flow']:(cell.animationTags||[]).slice()
    };
  });
  const decor = source.decor
    .filter(item => !['yangtze','huai','han-river','xiang-river','south-forest'].includes(item.id))
    .map(item => ({...item}));
  decor.push(
    {id:'guandu-battlefield-label',kind:'label',label:'官渡',x:760,y:555},
    {id:'baima-ferry-label',kind:'label',label:'白馬津',x:820,y:440},
    {id:'yanjin-ferry-label',kind:'label',label:'延津',x:745,y:425},
    {id:'wuchao-supply-label',kind:'label',label:'烏巢',x:900,y:520}
  );
  const nodeIndex = Object.create(null);
  nodes.forEach(node => { nodeIndex[node.id]=node.legacyIndex; });
  return {
    ...source,
    id:'map-guandu-200-v1',
    nodes, edges,
    terrain:{...source.terrain,cells:terrainCells},
    decor,
    starts:{
      SHU:nodeIndex['city-c_xuzhou'],
      WEI:nodeIndex['city-c_xuchang'],
      WU:nodeIndex['city-c_xiapi']
    },
    metadata:{
      period:'서기 200년',
      region:'황하 중류·관도 평야·기주 남부·연주·서주',
      strategicSites:['관도','백마진','연진','오소']
    }
  };
})();
