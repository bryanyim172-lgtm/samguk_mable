/* ============================================================================
   Scenario-independent WorldMap data model.
   This adapter mirrors the v68 legacy map without changing gameplay behavior.
   ============================================================================ */
function createWorldMapModel(tiles, cities, scenarioId = 'warlords') {
  if (!Array.isArray(tiles) || !Array.isArray(cities)) {
    throw new TypeError('WorldMap requires tile and city arrays.');
  }

  const nodeIdForIndex = index => `legacy-node-${index}`;
  const nodeById = {};
  const legacyIndexToNodeId = {};
  const nodeIdToLegacyIndex = {};

  const nodes = tiles.map((tile, index) => {
    const coord = TRACK_COORDS[index];
    if (!coord) throw new Error(`Missing legacy coordinate for tile ${index}.`);
    const id = nodeIdForIndex(index);
    legacyIndexToNodeId[index] = id;
    nodeIdToLegacyIndex[id] = index;
    const node = {
      id,
      legacyIndex: index,
      kind: tile.type === 'city' ? 'city' : tile.type === 'facility' ? 'facility' : 'road',
      name: tile.name || `거점 ${index + 1}`,
      x: coord.c,
      y: coord.r,
      tileType: tile.type,
      cityId: tile.cityId || null,
      facilityType: tile.subtype || null,
      zonePart: tile.zonePart || null
    };
    nodeById[id] = node;
    return node;
  });

  const edges = [];
  Object.keys(GRAPH_ADJ).forEach(rawFrom => {
    const fromIndex = Number(rawFrom);
    (GRAPH_ADJ[rawFrom] || []).forEach(edge => {
      const toIndex = Number(edge.to);
      if (!legacyIndexToNodeId[fromIndex] || !legacyIndexToNodeId[toIndex]) return;
      edges.push({
        id: `legacy-edge-${fromIndex}-${toIndex}`,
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

  const terrainCells = [];
  const columns = 23;
  const rows = 24;
  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= columns; c++) {
      let type = 'plains';
      if ((r === 12 && c >= 8 && c <= 10) || (c === 12 && (r === 8 || r === 17))) type = 'river';
      else if ((c >= 21 && r >= 15) || (r >= 23 && c >= 15) || (c === 23 && r >= 8 && r <= 11)) type = 'coast';
      else if ((c <= 7 && r >= 2 && r <= 9) || (c >= 17 && r >= 2 && r <= 6) || (c <= 4 && r >= 19)) type = 'mountain';
      else if ((c >= 16 && r >= 14 && r <= 22) || (c <= 5 && r >= 14 && r <= 18) || (c >= 18 && r >= 7 && r <= 10)) type = 'forest';
      terrainCells.push({ id: `terrain-${r}-${c}`, x: c, y: r, type, animationTags: type === 'river' ? ['water-flow'] : type === 'forest' ? ['foliage-sway'] : [] });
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

  const facilityEntities = tiles
    .filter(tile => tile.type === 'facility')
    .map(tile => ({
      id: `facility-${tile.subtype}-${tile.id}`,
      nodeId: legacyIndexToNodeId[tile.id],
      type: tile.subtype,
      name: tile.name
    }));

  const edgesByFrom = {};
  edges.forEach(edge => {
    if (!edgesByFrom[edge.from]) edgesByFrom[edge.from] = [];
    edgesByFrom[edge.from].push(edge);
  });

  const worldMap = {
    schemaVersion: 2,
    id: `map-${scenarioId}-legacy-v68`,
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
    },
    // Public ID-based graph API. Legacy numeric positions are isolated in the adapter.
    getNodeId(index) {
      return legacyIndexToNodeId[index] || null;
    },
    getLegacyIndex(nodeId) {
      const index = nodeIdToLegacyIndex[nodeId];
      return Number.isInteger(index) ? index : null;
    },
    getNode(nodeId) {
      return nodeById[nodeId] || null;
    },
    getEdgesFrom(nodeId) {
      return (edgesByFrom[nodeId] || []).slice();
    },
    getForwardEdges(nodeId, previousNodeId = null) {
      const all = this.getEdgesFrom(nodeId);
      if (!previousNodeId || all.length <= 1) return all;
      const forward = all.filter(edge => edge.to !== previousNodeId);
      return forward.length ? forward : all;
    }
  };

  const nodeIds = new Set(nodes.map(node => node.id));
  if (nodeIds.size !== nodes.length) throw new Error('WorldMap node IDs must be unique.');
  if (edges.some(edge => !nodeIds.has(edge.from) || !nodeIds.has(edge.to))) {
    throw new Error('WorldMap edge references an unknown node.');
  }
  if (terrainCells.length !== columns * rows) throw new Error('WorldMap terrain grid is incomplete.');
  if (cityEntities.some(city => !city.nodeId || !nodeById[city.nodeId])) {
    throw new Error('WorldMap city references an unknown node.');
  }
  return worldMap;
}
