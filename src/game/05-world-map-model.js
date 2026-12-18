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
        geometry: { type: 'auto-curve' }
      });
    });
  });

  const columns = WARLORDS_MAP_DATA.grid.columns;
  const rows = WARLORDS_MAP_DATA.grid.rows;
  const terrainCells = [];
  for (let y = 1; y <= rows; y++) {
    for (let x = 1; x <= columns; x++) {
      let type = 'plains';
      if ((y === 12 && x >= 8 && x <= 10) || (x === 12 && (y === 8 || y === 17))) type = 'river';
      else if ((x >= 21 && y >= 15) || (y >= 23 && x >= 15) || (x === 23 && y >= 8 && y <= 11)) type = 'coast';
      else if ((x <= 7 && y >= 2 && y <= 9) || (x >= 17 && y >= 2 && y <= 6) || (x <= 4 && y >= 19)) type = 'mountain';
      else if ((x >= 16 && y >= 14 && y <= 22) || (x <= 5 && y >= 14 && y <= 18) || (x >= 18 && y >= 7 && y <= 10)) type = 'forest';
      terrainCells.push({
        id: 'terrain-' + y + '-' + x,
        x,
        y,
        type,
        animationTags: type === 'river' ? ['water-flow'] : type === 'forest' ? ['foliage-sway'] : []
      });
    }
  }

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

const WORLD_MAP_SCENARIO_REGISTRY = {
  warlords: { mapId: 'map-warlords-legacy-v1', build: createLegacyWarlordsMapDefinition },
  guandu: { mapId: 'map-warlords-legacy-v1', build: createLegacyWarlordsMapDefinition },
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
  nodes.forEach((node, index) => {
    if (!node || typeof node.id !== 'string' || !node.id) errors.push('Node ' + index + ' has no valid id.');
    else if (nodeIds.has(node.id)) errors.push('Duplicate node id: ' + node.id);
    else nodeIds.add(node.id);
    if (!node || !Number.isFinite(node.x) || !Number.isFinite(node.y)) errors.push('Node ' + index + ' has invalid coordinates.');
    else if (node.x < 1 || node.y < 1 || node.x > size.columns || node.y > size.rows) errors.push('Node ' + index + ' is outside map bounds.');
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
