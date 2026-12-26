/* ============================================================================
   Scenario-independent WorldMap schema, validator, registry and legacy adapter.
   The four existing historical scenarios intentionally share the first map
   blueprint until their independent terrain/roads/nodes are authored.
   ============================================================================ */

function createLegacyWarlordsMapDefinition(tiles, cities, scenarioId) {
  if (!Array.isArray(tiles) || !Array.isArray(cities)) {
    throw new TypeError('Legacy map conversion requires tile and city arrays.');
  }

  const nodeIdForIndex = index => 'legacy-node-' + index;
  const legacyIndexToNodeId = {};
  const nodeIdToLegacyIndex = {};
  const nodes = tiles.map((tile, index) => {
    const coord = WARLORDS_MAP_DATA.trackCoords[index];
    if (!coord) throw new Error('Missing legacy coordinate for tile ' + index + '.');
    const id = nodeIdForIndex(index);
    legacyIndexToNodeId[index] = id;
    nodeIdToLegacyIndex[id] = index;
    return {
      id,
      legacyIndex: index,
      kind: tile.type === 'city' ? 'city' : tile.type === 'facility' ? 'facility' : 'road',
      name: tile.name || ('거점 ' + (index + 1)),
      x: coord.c,
      y: coord.r,
      tileType: tile.type,
      cityId: tile.cityId || null,
      facilityType: tile.subtype || null,
      eventOwner: tile.eventOwner ? { ...tile.eventOwner } : null,
      eventId: tile.eventId || null,
      zonePart: tile.zonePart || null
    };
  });

  const edges = [];
  Object.keys(WARLORDS_MAP_DATA.graphAdj).forEach(rawFrom => {
    const fromIndex = Number(rawFrom);
    (WARLORDS_MAP_DATA.graphAdj[rawFrom] || []).forEach(edge => {
      const toIndex = Number(edge.to);
      if (!legacyIndexToNodeId[fromIndex] || !legacyIndexToNodeId[toIndex]) return;
      edges.push({
        id: 'legacy-edge-' + fromIndex + '-' + toIndex,
        from: legacyIndexToNodeId[fromIndex],
        to: legacyIndexToNodeId[toIndex],
        kind: 'road',
        label: edge.label || '',
        bidirectional: true,
        movementCost: 1,
        geometry: edge.geometry ? {
          ...edge.geometry,
          start: edge.geometry.start ? { ...edge.geometry.start } : undefined,
          control: edge.geometry.control ? { ...edge.geometry.control } : undefined,
          end: edge.geometry.end ? { ...edge.geometry.end } : undefined,
          control1: edge.geometry.control1 ? { ...edge.geometry.control1 } : undefined,
          control2: edge.geometry.control2 ? { ...edge.geometry.control2 } : undefined,
          points: Array.isArray(edge.geometry.points) ? edge.geometry.points.map(point => ({ ...point })) : undefined
        } : { type: 'auto-curve' }
      });
    });
  });

  const columns = WARLORDS_MAP_DATA.grid.columns;
  const rows = WARLORDS_MAP_DATA.grid.rows;
  const terrainCells = WARLORDS_MAP_DATA.terrainCells.map(cell => ({
    ...cell,
    animationTags: Array.isArray(cell.animationTags) ? cell.animationTags.slice() : []
  }));

  const cityEntities = cities.map(city => ({
    id: city.id,
    nodeId: legacyIndexToNodeId[city.centerIdx],
    name: city.name,
    owner: city.owner || null,
    isCapital: Boolean(city.isCapital),
    level: Number(city.level) || 1
  }));

  const facilityEntities = tiles.filter(tile => tile.type === 'facility').map(tile => ({
    id: 'facility-' + tile.subtype + '-' + tile.id,
    nodeId: legacyIndexToNodeId[tile.id],
    type: tile.subtype,
    name: tile.name
  }));

  return {
    schemaVersion: 3,
    id: 'map-warlords-legacy-v1',
    scenarioId,
    size: { columns, rows },
    terrain: { cellSize: 1, columns, rows, cells: terrainCells },
    nodes,
    edges,
    cities: cityEntities,
    facilities: facilityEntities,
    decor: [],
    legacy: {
      indexToNodeId: legacyIndexToNodeId,
      nodeIdToIndex: nodeIdToLegacyIndex
    }
  };
}

function createWarlords190MapDefinition(tiles, cities, scenarioId) {
  const source = WARLORDS_190_MAP;
  if (!Array.isArray(tiles) || tiles.length !== source.nodes.length) {
    throw new Error('Warlords 190 map tile count does not match its independent node graph.');
  }
  const indexToNodeId = {}, nodeIdToIndex = {};
  const nodes = source.nodes.map((node, index) => {
    indexToNodeId[index] = node.id;
    nodeIdToIndex[node.id] = index;
    return { ...node, legacyIndex:index };
  });
  const cityEntities = cities.map(city => ({
    id:city.id, nodeId:indexToNodeId[city.centerIdx], name:city.name,
    owner:city.owner || null, isCapital:Boolean(city.isCapital), level:Number(city.level)||1,
    width:Number(city.width)||null, height:Number(city.height)||null, span:Number(city.span)||null
  }));
  return {
    schemaVersion:1, id:source.id, scenarioId, size:{...source.size},
    terrain:{...source.terrain,cells:source.terrain.cells.map(cell=>({...cell,animationTags:(cell.animationTags||[]).slice()}))},
    nodes,
    edges:source.edges.map(edge=>({...edge,geometry:{...edge.geometry,start:{...edge.geometry.start},control:{...edge.geometry.control},end:{...edge.geometry.end}}})),
    cities:cityEntities, facilities:(source.facilities||[]).map(facility=>({...facility})), decor:source.decor.map(item=>({...item})),
    artDataUri:source.artDataUri || '', artUrl:source.artUrl || '',
    legacy:{indexToNodeId,nodeIdToIndex}
  };
}

function createGuandu200MapDefinition(tiles, cities, scenarioId) {
  const source = GUANDU_200_MAP;
  if (!Array.isArray(tiles) || tiles.length !== source.nodes.length) {
    throw new Error('Guandu 200 map tile count does not match its independent node graph.');
  }
  const indexToNodeId = {}, nodeIdToIndex = {};
  const nodes = source.nodes.map((node, index) => {
    indexToNodeId[index] = node.id;
    nodeIdToIndex[node.id] = index;
    return { ...node, legacyIndex:index };
  });
  const cityEntities = cities.map(city => ({
    id:city.id, nodeId:indexToNodeId[city.centerIdx], name:city.name,
    owner:city.owner || null, isCapital:Boolean(city.isCapital), level:Number(city.level)||1,
    width:Number(city.width)||null, height:Number(city.height)||null, span:Number(city.span)||null
  }));
  return {
    schemaVersion:1, id:source.id, scenarioId, size:{...source.size},
    terrain:{...source.terrain,cells:source.terrain.cells.map(cell=>({...cell,animationTags:(cell.animationTags||[]).slice()}))},
    nodes,
    edges:source.edges.map(edge=>({...edge,geometry:{...edge.geometry,start:{...edge.geometry.start},control:{...edge.geometry.control},end:{...edge.geometry.end}}})),
    cities:cityEntities, facilities:(source.facilities||[]).map(facility=>({...facility})),
    decor:source.decor.map(item=>({...item})), artDataUri:source.artDataUri||'', artUrl:source.artUrl||'',
    legacy:{indexToNodeId,nodeIdToIndex}
  };
}

const WORLD_MAP_SCENARIO_REGISTRY = {
  warlords: { mapId: 'map-warlords-190-v1', build: createWarlords190MapDefinition },
  guandu: { mapId: 'map-guandu-200-v2', build: createGuandu200MapDefinition },
  redcliffs: { mapId: 'map-warlords-legacy-v1', build: createLegacyWarlordsMapDefinition },
  three: { mapId: 'map-warlords-legacy-v1', build: createLegacyWarlordsMapDefinition }
};

function validateWorldMapDefinition(definition) {
  const errors = [];
  if (!definition || typeof definition !== 'object') {
    return { valid: false, errors: ['WorldMap definition must be an object.'] };
  }
  const size = definition.size || {};
  const terrain = definition.terrain || {};
  const nodes = Array.isArray(definition.nodes) ? definition.nodes : [];
  const edges = Array.isArray(definition.edges) ? definition.edges : [];
  const cities = Array.isArray(definition.cities) ? definition.cities : [];
  const facilities = Array.isArray(definition.facilities) ? definition.facilities : [];

  if (!definition.id || typeof definition.id !== 'string') errors.push('WorldMap id is required.');
  if (!definition.scenarioId || typeof definition.scenarioId !== 'string') errors.push('WorldMap scenarioId is required.');
  if (!Number.isInteger(definition.schemaVersion) || definition.schemaVersion < 1) errors.push('WorldMap schemaVersion must be a positive integer.');
  if (!Number.isInteger(size.columns) || size.columns < 1 || !Number.isInteger(size.rows) || size.rows < 1) {
    errors.push('WorldMap size must contain positive integer columns and rows.');
  }
  if (!Number.isFinite(terrain.cellSize) || terrain.cellSize <= 0) errors.push('Terrain cellSize must be positive.');
  if (terrain.columns !== size.columns || terrain.rows !== size.rows) errors.push('Terrain dimensions must match WorldMap size.');

  const nodeIds = new Set();
  const nodeCoords = new Set();
  nodes.forEach((node, index) => {
    if (!node || typeof node.id !== 'string' || !node.id) errors.push('Node ' + index + ' has no valid id.');
    else if (nodeIds.has(node.id)) errors.push('Duplicate node id: ' + node.id);
    else nodeIds.add(node.id);
    if (!node || !Number.isFinite(node.x) || !Number.isFinite(node.y)) errors.push('Node ' + index + ' has invalid coordinates.');
    else if (node.x < 1 || node.y < 1 || node.x > size.columns || node.y > size.rows) errors.push('Node ' + index + ' is outside map bounds.');
    else { const key = node.x + ':' + node.y; if (nodeCoords.has(key)) errors.push('Overlapping map nodes at coordinate: ' + key); nodeCoords.add(key); }
  });

  const edgeIds = new Set();
  edges.forEach((edge, index) => {
    if (!edge || typeof edge.id !== 'string' || !edge.id) errors.push('Edge ' + index + ' has no valid id.');
    else if (edgeIds.has(edge.id)) errors.push('Duplicate edge id: ' + edge.id);
    else edgeIds.add(edge.id);
    if (!edge || !nodeIds.has(edge.from) || !nodeIds.has(edge.to)) errors.push('Edge ' + index + ' references an unknown node.');
    if (edge && edge.from === edge.to) errors.push('Edge ' + index + ' cannot connect a node to itself.');
    if (!edge || !Number.isFinite(edge.movementCost) || edge.movementCost <= 0) errors.push('Edge ' + index + ' has invalid movementCost.');
    if (edge && typeof edge.bidirectional !== 'boolean') errors.push('Edge ' + index + ' must declare bidirectional.');
    if (edge && edge.geometry) {
      const geometry = edge.geometry;
      if (typeof geometry.type !== 'string' || !['auto-curve', 'straight', 'polyline', 'quadratic', 'cubic'].includes(geometry.type)) {
        errors.push('Edge ' + index + ' has an unsupported geometry type.');
      } else if (geometry.type === 'quadratic') {
        const points = [geometry.start, geometry.control, geometry.end];
        if (geometry.coordinateSpace !== 'board-svg' || points.some(point => !point || !Number.isFinite(point.x) || !Number.isFinite(point.y))) {
          errors.push('Edge ' + index + ' has invalid quadratic path coordinates.');
        } else {
          const maxX = 24 + size.columns * 49 - 3;
          const maxY = 24 + size.rows * 49 - 3;
          if (points.some(point => point.x < 0 || point.x > maxX || point.y < 0 || point.y > maxY)) {
            errors.push('Edge ' + index + ' has quadratic path coordinates outside board-svg bounds.');
          }
        }
      } else if (geometry.type === 'cubic') {
        const points = [geometry.start, geometry.control1, geometry.control2, geometry.end];
        if (geometry.coordinateSpace !== 'board-svg' || points.some(point => !point || !Number.isFinite(point.x) || !Number.isFinite(point.y))) {
          errors.push('Edge ' + index + ' has invalid cubic path coordinates.');
        }
      } else if (geometry.type === 'polyline') {
        if (!Array.isArray(geometry.points) || geometry.points.length < 2 || geometry.points.some(point => !point || !Number.isFinite(point.x) || !Number.isFinite(point.y))) {
          errors.push('Edge ' + index + ' has invalid polyline points.');
        }
      }
    }
  });

  const terrainIds = new Set();
  const terrainCoords = new Set();
  const cells = Array.isArray(terrain.cells) ? terrain.cells : [];
  cells.forEach((cell, index) => {
    if (!cell || typeof cell.id !== 'string' || !cell.id) errors.push('Terrain cell ' + index + ' has no valid id.');
    else if (terrainIds.has(cell.id)) errors.push('Duplicate terrain cell id: ' + cell.id);
    else terrainIds.add(cell.id);
    if (!cell || !Number.isInteger(cell.x) || !Number.isInteger(cell.y) || cell.x < 1 || cell.y < 1 || cell.x > size.columns || cell.y > size.rows) {
      errors.push('Terrain cell ' + index + ' has invalid coordinates.');
    } else {
      const coordKey = cell.x + ':' + cell.y;
      if (terrainCoords.has(coordKey)) errors.push('Duplicate terrain coordinate: ' + coordKey);
      terrainCoords.add(coordKey);
    }
    if (!cell || typeof cell.type !== 'string' || !cell.type) errors.push('Terrain cell ' + index + ' has no type.');
  });
  if (cells.length !== size.columns * size.rows) errors.push('Terrain grid cell count does not match map dimensions.');

  const cityIds = new Set();
  cities.forEach((city, index) => {
    if (!city || typeof city.id !== 'string' || !city.id) errors.push('City ' + index + ' has no valid id.');
    else if (cityIds.has(city.id)) errors.push('Duplicate city id: ' + city.id);
    else cityIds.add(city.id);
    if (!city || !nodeIds.has(city.nodeId)) errors.push('City ' + index + ' references an unknown node.');
  });

  const facilityIds = new Set();
  facilities.forEach((facility, index) => {
    if (!facility || typeof facility.id !== 'string' || !facility.id) errors.push('Facility ' + index + ' has no valid id.');
    else if (facilityIds.has(facility.id)) errors.push('Duplicate facility id: ' + facility.id);
    else facilityIds.add(facility.id);
    if (!facility || !nodeIds.has(facility.nodeId)) errors.push('Facility ' + index + ' references an unknown node.');
  });

  const eventNodeIds = new Set();
  nodes.forEach((node,index)=>{
    if(!node.eventOwner&&!node.eventId)return;
    if(!node.eventOwner||typeof node.eventOwner!=='object'||Array.isArray(node.eventOwner)||typeof node.eventOwner.type!=='string'||typeof node.eventOwner.id!=='string'||!node.eventId){
      errors.push('Node '+index+' must have exactly one scalar eventOwner and eventId.');
      return;
    }
    if(eventNodeIds.has(node.id))errors.push('Node '+node.id+' has multiple event registrations.');
    eventNodeIds.add(node.id);
    if(node.eventOwner.type==='city'){
      if(!cityIds.has(node.eventOwner.id)||node.cityId!==node.eventOwner.id||node.tileType!=='road'||!node.cityApproach)errors.push('Invalid city event ownership on node '+node.id+'.');
      if(node.eventId!=='city:'+node.eventOwner.id)errors.push('City eventId mismatch on node '+node.id+'.');
    }else if(node.eventOwner.type==='facility'){
      if(!facilityIds.has(node.eventOwner.id)||node.tileType!=='facility')errors.push('Invalid facility event ownership on node '+node.id+'.');
    }else errors.push('Unsupported event owner type on node '+node.id+'.');
  });

  // A castle must be one contiguous orthogonal footprint, not scattered city tiles.
  cities.forEach(city=>{
    const parts=nodes.filter(node=>node.cityId===city.id&&(node.zonePart==='core'||node.zonePart==='wall'));
    if(!parts.length)return;
    const byCoord=new Map(parts.map(node=>[node.x+':'+node.y,node]));
    const seen=new Set(),queue=[parts[0]];
    while(queue.length){
      const node=queue.shift(),key=node.x+':'+node.y;
      if(seen.has(key))continue;
      seen.add(key);
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const next=byCoord.get((node.x+dx)+':'+(node.y+dy));if(next&&!seen.has(next.x+':'+next.y))queue.push(next);});
    }
    if(seen.size!==parts.length)errors.push('Castle footprint is disconnected for city '+city.id+'.');
    if(!parts.some(node=>node.zonePart==='core'))errors.push('Castle footprint has no core for city '+city.id+'.');
  });

  if (definition.legacy) {
    const indexToNodeId = definition.legacy.indexToNodeId || {};
    const nodeIdToIndex = definition.legacy.nodeIdToIndex || {};
    Object.keys(indexToNodeId).forEach(index => {
      const nodeId = indexToNodeId[index];
      if (!nodeIds.has(nodeId) || nodeIdToIndex[nodeId] !== Number(index)) errors.push('Legacy index mapping is inconsistent at ' + index + '.');
    });
  }
  return { valid: errors.length === 0, errors };
}

function createWorldMapModel(definition) {
  const validation = validateWorldMapDefinition(definition);
  if (!validation.valid) {
    throw new Error('Invalid WorldMap ' + (definition && definition.id ? definition.id : '(unknown)') + ': ' + validation.errors.join(' '));
  }

  const nodeById = {};
  const edgesByFrom = {};
  const legacyIndexToNodeId = definition.legacy ? definition.legacy.indexToNodeId : {};
  const nodeIdToLegacyIndex = definition.legacy ? definition.legacy.nodeIdToIndex : {};
  definition.nodes.forEach(node => { nodeById[node.id] = node; });
  definition.edges.forEach(edge => {
    if (!edgesByFrom[edge.from]) edgesByFrom[edge.from] = [];
    edgesByFrom[edge.from].push(edge);
  });

  return {
    ...definition,
    getNodeId(index) { return legacyIndexToNodeId[index] || null; },
    getLegacyIndex(nodeId) {
      const index = nodeIdToLegacyIndex[nodeId];
      return Number.isInteger(index) ? index : null;
    },
    getNode(nodeId) { return nodeById[nodeId] || null; },
    getEdgesFrom(nodeId) { return (edgesByFrom[nodeId] || []).slice(); },
    getForwardEdges(nodeId, previousNodeId) {
      const all = this.getEdgesFrom(nodeId);
      if (!previousNodeId || all.length <= 1) return all;
      const forward = all.filter(edge => edge.to !== previousNodeId);
      return forward.length ? forward : all;
    }
  };
}

function loadWorldMapScenario(scenarioId, tiles, cities) {
  const entry = WORLD_MAP_SCENARIO_REGISTRY[scenarioId];
  if (!entry) throw new Error('No WorldMap registered for scenario: ' + scenarioId);
  const definition = entry.build(tiles, cities, scenarioId);
  if (definition.id !== entry.mapId) throw new Error('Scenario map registry id mismatch: ' + scenarioId);
  return createWorldMapModel(definition);
}
