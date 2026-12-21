
    /* ============================================================================
       1. 사운드 이펙트 (Web Audio API - 외부 URL 없음)
       ============================================================================ */
    const SoundFX = (() => {
      let ctx = null;
      function getCtx() {
        try {
          if (!ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) ctx = new AudioContext();
          }
          if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
        } catch (e) {}
        return ctx;
      }
      function playTone(freq, type, duration, vol = 0.08, delay = 0) {
        try {
          const c = getCtx();
          if (!c) return;
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, c.currentTime + delay);
          gain.gain.setValueAtTime(vol, c.currentTime + delay);
          gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + delay + duration);
          osc.connect(gain);
          gain.connect(c.destination);
          osc.start(c.currentTime + delay);
          osc.stop(c.currentTime + delay + duration);
        } catch (e) {}
      }
      return {
        click() { playTone(520, 'sine', 0.07, 0.06); },
        dice() {
          playTone(300, 'triangle', 0.06, 0.08, 0);
          playTone(420, 'triangle', 0.06, 0.08, 0.07);
          playTone(580, 'triangle', 0.09, 0.09, 0.14);
        },
        doubleDice() {
          playTone(523, 'triangle', 0.08, 0.09, 0);
          playTone(659, 'triangle', 0.08, 0.09, 0.07);
          playTone(784, 'triangle', 0.10, 0.10, 0.14);
          playTone(1046, 'triangle', 0.18, 0.11, 0.21);
        },
        fork() {
          playTone(480, 'triangle', 0.06, 0.07, 0);
          playTone(720, 'triangle', 0.09, 0.08, 0.06);
        },
        step() { playTone(380, 'sine', 0.04, 0.04); },
        coin() {
          playTone(880, 'sine', 0.08, 0.07, 0);
          playTone(1174, 'sine', 0.14, 0.07, 0.08);
        },
        battle() {
          playTone(160, 'sawtooth', 0.15, 0.09, 0);
          playTone(120, 'square', 0.2, 0.09, 0.12);
        },
        levelup() {
          playTone(587, 'triangle', 0.09, 0.09, 0);
          playTone(740, 'triangle', 0.09, 0.09, 0.09);
          playTone(880, 'triangle', 0.18, 0.1, 0.18);
        },
        win() {
          playTone(523, 'triangle', 0.12, 0.09, 0);
          playTone(659, 'triangle', 0.12, 0.09, 0.12);
          playTone(784, 'triangle', 0.15, 0.09, 0.24);
          playTone(1046, 'triangle', 0.3, 0.1, 0.38);
        },
        bad() {
          playTone(220, 'sawtooth', 0.18, 0.08, 0);
          playTone(165, 'sawtooth', 0.25, 0.08, 0.16);
        }
      };
    })();

    /* ============================================================================
       2. 핵심 상수 및 데이터베이스 (한지 전통 팔레트 + 커스텀 외부 에셋 URL 매핑 지원)
       ============================================================================ */
    const MAP_ASSET_URLS = {
      castleMajorCore: '',
      castleMinorCore: '',
      castleWall:      '',
      roadOuter:       '',
      roadInner:       '',
      barracks:        '',
      armory:          '',
      strategy:        '',
      tavern:          '',
      blackmarket:     '',
      fortune:         ''
    };

    const FACTION_HEX = {
      SHU: { main: '#166534', roof: '#14532d', light: '#dcfce7', flag: '#22c55e' },
      WEI: { main: '#1e40af', roof: '#1e3a8a', light: '#dbeafe', flag: '#3b82f6' },
      WU:  { main: '#991b1b', roof: '#7f1d1d', light: '#fee2e2', flag: '#ef4444' },
      DONGZHUO: { main:'#9a3412', roof:'#7c2d12', light:'#ffedd5', flag:'#ea580c' },
      YUANSHAO: { main:'#7e22ce', roof:'#581c87', light:'#f3e8ff', flag:'#a855f7' },
      YUANSHU: { main:'#a16207', roof:'#713f12', light:'#fef9c3', flag:'#eab308' },
      GONGSUN: { main:'#0f766e', roof:'#134e4a', light:'#ccfbf1', flag:'#14b8a6' },
      NEU: { main: '#786550', roof: '#574838', light: '#f0e5d1', flag: '#a8967c' }
    };

    function getCastleLevelDetailsHtml(city, hex, large) {
      const level = Math.max(1, Math.min(5, Number(city.level) || 1));
      const dark = '#2c1e12';
      const gold = '#d6a84f';
      // 성 등급이 오를수록 망루, 누각, 금장 장식이 단계적으로 추가됩니다.
      if (large) {
        return `
          ${level >= 2 ? `<rect x="3" y="6" width="4" height="3" fill="${dark}"/><rect x="4" y="5" width="2" height="2" fill="${hex.roof}"/><rect x="25" y="6" width="4" height="3" fill="${dark}"/><rect x="26" y="5" width="2" height="2" fill="${hex.roof}"/>` : ''}
          ${level >= 3 ? `<rect x="1" y="9" width="3" height="4" fill="${dark}"/><rect x="28" y="9" width="3" height="4" fill="${dark}"/><rect x="2" y="8" width="2" height="2" fill="${hex.main}"/><rect x="28" y="8" width="2" height="2" fill="${hex.main}"/>` : ''}
          ${level >= 4 ? `<rect x="12" y="1" width="8" height="3" fill="${dark}"/><rect x="13" y="1" width="6" height="2" fill="${hex.roof}"/><rect x="14" y="-1" width="4" height="2" fill="${hex.light}"/>` : ''}
          ${level >= 5 ? `<rect x="6" y="7" width="20" height="1" fill="${gold}"/><rect x="8" y="3" width="16" height="1" fill="${gold}"/><rect x="14" y="13" width="4" height="1" fill="${gold}"/>` : ''}
        `;
      }
      return `
        ${level >= 2 ? `<rect x="4" y="5" width="4" height="3" fill="${dark}"/><rect x="5" y="4" width="2" height="2" fill="${hex.roof}"/><rect x="20" y="5" width="4" height="3" fill="${dark}"/><rect x="21" y="4" width="2" height="2" fill="${hex.roof}"/>` : ''}
        ${level >= 3 ? `<rect x="11" y="3" width="6" height="3" fill="${dark}"/><rect x="12" y="2" width="4" height="2" fill="${hex.roof}"/>` : ''}
        ${level >= 4 ? `<rect x="10" y="1" width="8" height="1" fill="${gold}"/><rect x="6" y="8" width="16" height="1" fill="${gold}"/>` : ''}
        ${level >= 5 ? `<rect x="12" y="0" width="4" height="2" fill="${hex.light}"/><rect x="13" y="-2" width="2" height="2" fill="${gold}"/>` : ''}
      `;
    }

    function getFactionFlagMarkHtml(owner) {
      const marks = {
        SHU: '<path d="M19 1h2v1h-2z M18 2h4v1h-4z" fill="#fff4d6"/>',
        WEI: '<path d="M18 1h5v1h-5z M18 3h5v1h-5z" fill="#fff4d6"/>',
        WU: '<path d="M19 1h1v3h-1z M22 1h1v3h-1z" fill="#fff4d6"/>',
        DONGZHUO: '<path d="M20 1l2 1-2 2-2-2z" fill="#fff4d6"/>',
        YUANSHAO: '<path d="M18 1h5v1h-5z M20 1v3h1V1z" fill="#fff4d6"/>',
        YUANSHU: '<path d="M20 1l2 2-2 1-2-1z" fill="#fff4d6"/>',
        GONGSUN: '<path d="M18 1h1v3h-1z M21 1h1v3h-1z M24 1h1v3h-1z" fill="#fff4d6"/>',
        NEU: '<path d="M20 1h2v3h-2z" fill="#fff4d6"/>'
      };
      return marks[owner] || marks.NEU;
    }

    function getCastleTileArtworkHtml(city, tileOrZonePart, legacyWallPart) {
      const tile = tileOrZonePart && typeof tileOrZonePart === 'object' ? tileOrZonePart : null;
      const zonePart = tile ? tile.zonePart : tileOrZonePart;
      const wallPart = tile ? tile.wallPart : legacyWallPart;
      if (tile && state.worldMap && ['map-warlords-190-v1','map-guandu-200-v2'].includes(state.worldMap.id) &&
          city && Number(city.width) > 0 && Number(city.height) > 0) {
        const mapNodes = state.worldMap.nodes || [];
        const parts = mapNodes.filter(node => node.cityId === city.id &&
          (node.zonePart === 'core' || node.zonePart === 'wall'));
        const width = Number(city.width), height = Number(city.height);
        const layoutRows = {'1x1':0,'2x1':1,'2x2':2,'3x2':3,'3x3':4};
        const row = layoutRows[width + 'x' + height];
        const levelColumn = Math.max(0, Math.min(4, (Number(city.level) || 1) - 1));
        const rect = row === undefined ? null : WARLORDS_CASTLE_ATLAS_RECTS[row][levelColumn];
        const node = mapNodes.find(item => item.id === tile.mapNodeId);
        if (node && parts.length === width * height && rect) {
          const minX = Math.min(...parts.map(item => item.x));
          const minY = Math.min(...parts.map(item => item.y));
          const col = node.x - minX, rowIndex = node.y - minY;
          const [sx, sy, sw, sh] = rect;
          const sliceW = sw / width, sliceH = sh / height;
          const vx = sx + col * sliceW, vy = sy + rowIndex * sliceH;
          const centerX = minX + (width - 1) / 2;
          const centerY = minY + (height - 1) / 2;
          const flagNode = parts.reduce((best, candidate) => {
            const distance = Math.abs(candidate.x - centerX) + Math.abs(candidate.y - centerY);
            const bestDistance = Math.abs(best.x - centerX) + Math.abs(best.y - centerY);
            return distance < bestDistance ? candidate : best;
          }, parts[0]);
          const flagColor = (FACTION_HEX[city.owner || 'NEU'] || FACTION_HEX.NEU).flag;
          const flagMarkup = node.id === flagNode.id ? `
            <g class="castle-atlas-flag" aria-hidden="true">
              <path d="M24 3v15" stroke="#4a3827" stroke-width="1.8" stroke-linecap="square"/>
              <path d="M24 3.5h11.5l-2.2 4 2.2 4H24z" fill="${flagColor}" stroke="#493724" stroke-width=".8" class="castle-atlas-flag-cloth"/>
              <path d="M27 5.1l2.1 1.8L27 8.7z" fill="#fff2cf" opacity=".94" class="castle-atlas-flag-mark"/>
              <circle cx="24" cy="2.4" r="1.35" fill="#d9bd7d" stroke="#493724" stroke-width=".55"/>
            </g>` : '';
          return `<svg viewBox="0 0 49 49" class="absolute pointer-events-none" style="left:0;top:0;width:49px;height:49px;z-index:0" preserveAspectRatio="none" aria-hidden="true"><svg x="0" y="0" width="49" height="49" viewBox="${vx} ${vy} ${sliceW} ${sliceH}" preserveAspectRatio="none"><image href="${WARLORDS_CASTLE_ATLAS_URL}" xlink:href="${WARLORDS_CASTLE_ATLAS_URL}" x="0" y="0" width="${WARLORDS_ATLAS_SOURCE_SIZE.width}" height="${WARLORDS_ATLAS_SOURCE_SIZE.height}" preserveAspectRatio="none"/></svg>${flagMarkup}</svg>`;
        }
      }
      const ownerKey = city.owner || 'NEU';
      const hex = FACTION_HEX[ownerKey] || FACTION_HEX.NEU;
      const customUrl = zonePart === 'core'
        ? (city.span >= 3 ? MAP_ASSET_URLS.castleMajorCore : MAP_ASSET_URLS.castleMinorCore)
        : MAP_ASSET_URLS.castleWall;

      if (customUrl) {
        return `<img src="${customUrl}" alt="${city.name}" class="w-6 h-5 object-contain mx-auto pointer-events-none" onerror="this.style.display='none'">`;
      }

      const large = city.span >= 3;
      const level = Math.max(1, Math.min(5, Number(city.level) || 1));
      if (zonePart === 'core') {
        const flagMark = getFactionFlagMarkHtml(ownerKey);
        const levelDetails = getCastleLevelDetailsHtml(city, hex, large);
        if (large) {
          return `
            <svg viewBox="0 0 40 26" shape-rendering="crispEdges" class="w-[42px] h-[27px] mx-auto overflow-visible pointer-events-none castle-tile-3d" aria-hidden="true">
              <rect x="2" y="21" width="36" height="3" fill="#4b3828" opacity=".32"/>
              <rect x="3" y="15" width="34" height="7" fill="#302316"/>
              <rect x="4" y="16" width="32" height="5" fill="#b9a486"/>
              <path d="M4 16h32v2H4z" fill="#e8d9c1"/>
              <rect x="5" y="12" width="30" height="4" fill="#3b2b1c"/>
              <rect x="6" y="13" width="28" height="2" fill="#d8c6a8"/>
              <rect x="7" y="10" width="26" height="3" fill="${hex.roof}"/>
              <rect x="9" y="7" width="22" height="4" fill="#2c1e12"/>
              <rect x="10" y="8" width="20" height="2" fill="${hex.light}"/>
              <rect x="12" y="5" width="16" height="3" fill="${hex.main}"/>
              <rect x="13" y="4" width="14" height="1" fill="#f4e4c7"/>
              <rect x="14" y="2" width="12" height="2" fill="${hex.roof}"/>
              <rect x="15" y="1" width="10" height="1" fill="#2c1e12"/>
              <rect x="17" y="17" width="6" height="5" fill="#2c1e12"/>
              <rect x="18" y="18" width="4" height="4" fill="#6b4425"/>
              <rect x="5" y="13" width="2" height="2" fill="#fff0cf"/>
              <rect x="33" y="13" width="2" height="2" fill="#fff0cf"/>
              <path d="M8 10v-2h2v2M30 10V8h2v2" fill="#fff0cf"/>
              ${levelDetails}
              <rect x="18" y="0" width="2" height="5" fill="#2c1e12"/>
              <path d="M20 1h9v5h-9z" fill="${hex.flag}" stroke="#2c1e12" stroke-width=".6" class="flag-flutter"/>
              ${flagMark}
              <rect x="7" y="18" width="2" height="2" fill="#8a765d"/>
              <rect x="31" y="18" width="2" height="2" fill="#8a765d"/>
              <rect x="12" y="11" width="2" height="1" fill="#fff4d6"/>
              <rect x="26" y="11" width="2" height="1" fill="#fff4d6"/>
            </svg>`;
        }
        return `
          <svg viewBox="0 0 34 24" shape-rendering="crispEdges" class="w-[36px] h-[24px] mx-auto overflow-visible pointer-events-none castle-tile-3d" aria-hidden="true">
            <rect x="2" y="20" width="30" height="2" fill="#4b3828" opacity=".3"/>
            <rect x="4" y="13" width="26" height="8" fill="#302316"/>
            <rect x="5" y="14" width="24" height="6" fill="#c8b596"/>
            <rect x="6" y="12" width="22" height="3" fill="#3b2b1c"/>
            <rect x="7" y="13" width="20" height="1" fill="#f0e1c8"/>
            <rect x="7" y="9" width="20" height="4" fill="${hex.roof}"/>
            <rect x="9" y="7" width="16" height="3" fill="#2c1e12"/>
            <rect x="10" y="8" width="14" height="2" fill="${hex.light}"/>
            <rect x="12" y="5" width="10" height="3" fill="${hex.main}"/>
            <rect x="13" y="4" width="8" height="1" fill="#f4e4c7"/>
            <rect x="14" y="3" width="6" height="1" fill="${hex.roof}"/>
            <rect x="14" y="16" width="6" height="5" fill="#2c1e12"/>
            <rect x="15" y="17" width="4" height="4" fill="#704a2c"/>
            <rect x="5" y="15" width="2" height="2" fill="#fff0cf"/>
            <rect x="27" y="15" width="2" height="2" fill="#fff0cf"/>
            ${levelDetails}
            <rect x="15" y="1" width="2" height="5" fill="#2c1e12"/>
            <path d="M17 1h8v5h-8z" fill="${hex.flag}" stroke="#2c1e12" stroke-width=".6" class="flag-flutter"/>
            ${flagMark}
            <rect x="9" y="18" width="2" height="1" fill="#8a765d"/>
            <rect x="23" y="18" width="2" height="1" fill="#8a765d"/>
          </svg>`;
      }

      if (zonePart === 'wall' && wallPart) {
        const corner = wallPart.length > 5;
        const vertical = wallPart === 'west' || wallPart === 'east';
        const gate = wallPart === 'south';
        if (corner) {
          const left = wallPart.endsWith('west');
          const right = wallPart.endsWith('east');
          const x = left ? 3 : 21;
          return `<svg viewBox="0 0 32 18" shape-rendering="crispEdges" class="lod-svg-sub w-[32px] h-[17px] mx-auto pointer-events-none" aria-hidden="true">
            <rect x="${x-1}" y="4" width="11" height="13" fill="#38291d"/><rect x="${x}" y="5" width="9" height="10" fill="#c5b18f"/>
            <rect x="${x}" y="3" width="9" height="3" fill="${hex.main}"/><rect x="${x+1}" y="1" width="2" height="3" fill="#38291d"/><rect x="${x+6}" y="1" width="2" height="3" fill="#38291d"/>
            <rect x="${x+2}" y="2" width="2" height="2" fill="${hex.roof}"/><rect x="${x+7}" y="2" width="1" height="2" fill="${hex.roof}"/>
            <rect x="${left?x+3:x+2}" y="9" width="3" height="6" fill="#38291d"/><rect x="2" y="16" width="28" height="1" fill="#38291d" opacity=".45"/>
          </svg>`;
        }
        if (vertical) {
          const x = wallPart === 'west' ? 5 : 21;
          return `<svg viewBox="0 0 32 18" shape-rendering="crispEdges" class="lod-svg-sub w-[32px] h-[17px] mx-auto pointer-events-none" aria-hidden="true">
            <rect x="${x}" y="1" width="8" height="16" fill="#38291d"/><rect x="${x+1}" y="3" width="6" height="13" fill="#c5b18f"/>
            <rect x="${x}" y="2" width="8" height="3" fill="${hex.main}"/><rect x="${x+1}" y="0" width="2" height="3" fill="#38291d"/><rect x="${x+5}" y="0" width="2" height="3" fill="#38291d"/>
            <rect x="${x+2}" y="1" width="1" height="2" fill="${hex.roof}"/><rect x="${x+6}" y="1" width="1" height="2" fill="${hex.roof}"/>
            <rect x="${x+3}" y="8" width="2" height="4" fill="#8e795e"/>
          </svg>`;
        }
        return `<svg viewBox="0 0 32 18" shape-rendering="crispEdges" class="lod-svg-sub w-[32px] h-[17px] mx-auto pointer-events-none" aria-hidden="true">
          <rect x="1" y="7" width="30" height="10" fill="#38291d"/><rect x="2" y="9" width="28" height="7" fill="#c5b18f"/>
          <rect x="1" y="5" width="30" height="4" fill="${hex.main}"/>
          <path d="M2 5V2h4v3M10 5V1h4v4M18 5V1h4v4M26 5V2h4v3" fill="${hex.roof}" stroke="#38291d" stroke-width="1"/>
          ${gate?'<rect x="13" y="9" width="6" height="8" fill="#2c1e12"/><rect x="14" y="10" width="4" height="7" fill="#8b5a2b"/>':'<rect x="14" y="10" width="4" height="3" fill="#8e795e"/>'}
        </svg>`;
      }
      if (large) {
        return `<svg viewBox="0 0 32 18" shape-rendering="crispEdges" class="lod-svg-sub w-[34px] h-[18px] mx-auto pointer-events-none" aria-hidden="true">
          <rect x="1" y="15" width="30" height="2" fill="#38291d"/>
          <rect x="2" y="8" width="28" height="7" fill="#c9b697"/>
          <rect x="2" y="7" width="28" height="2" fill="${hex.main}"/>
          <rect x="3" y="5" width="5" height="4" fill="#38291d"/><rect x="4" y="6" width="3" height="2" fill="${hex.roof}"/>
          <rect x="13" y="5" width="6" height="4" fill="#38291d"/><rect x="14" y="6" width="4" height="2" fill="${hex.roof}"/>
          <rect x="24" y="5" width="5" height="4" fill="#38291d"/><rect x="25" y="6" width="3" height="2" fill="${hex.roof}"/>
          <rect x="14" y="11" width="4" height="6" fill="#38291d"/>
          <rect x="8" y="11" width="2" height="2" fill="#8e795e"/><rect x="22" y="11" width="2" height="2" fill="#8e795e"/>
        </svg>`;
      }

      return `<svg viewBox="0 0 32 18" shape-rendering="crispEdges" class="lod-svg-sub w-[32px] h-[17px] mx-auto pointer-events-none" aria-hidden="true">
        <rect x="2" y="15" width="28" height="2" fill="#38291d"/>
        <rect x="3" y="8" width="26" height="7" fill="#c5b18f"/>
        <rect x="3" y="7" width="26" height="2" fill="${hex.main}"/>
        <rect x="4" y="5" width="5" height="4" fill="#38291d"/><rect x="5" y="6" width="3" height="2" fill="${hex.roof}"/>
        <rect x="11" y="5" width="4" height="4" fill="#38291d"/><rect x="12" y="6" width="2" height="2" fill="${hex.roof}"/>
        <rect x="17" y="5" width="4" height="4" fill="#38291d"/><rect x="18" y="6" width="2" height="2" fill="${hex.roof}"/>
        <rect x="23" y="5" width="5" height="4" fill="#38291d"/><rect x="24" y="6" width="3" height="2" fill="${hex.roof}"/>
        <rect x="14" y="11" width="4" height="6" fill="#38291d"/>
      </svg>`;
    }

    function getFacilityArtworkHtml(tileOrSubtype) {
      const tile = tileOrSubtype && typeof tileOrSubtype === 'object' ? tileOrSubtype : null;
      const subtype = tile ? tile.subtype : tileOrSubtype;
      if (tile && state.worldMap && ['map-warlords-190-v1','map-guandu-200-v2'].includes(state.worldMap.id) &&
          tile.eventId && tile.facilityPart) {
        const mapNodes = state.worldMap.nodes || [];
        const members = state.tiles.filter(item => item.type === 'facility' && item.eventId === tile.eventId);
        const memberNodes = members.map(item => mapNodes.find(node => node.id === item.mapNodeId)).filter(Boolean);
        if (memberNodes.length === members.length && memberNodes.length) {
          const minX = Math.min(...memberNodes.map(node => node.x));
          const maxX = Math.max(...memberNodes.map(node => node.x));
          const minY = Math.min(...memberNodes.map(node => node.y));
          const maxY = Math.max(...memberNodes.map(node => node.y));
          const width = maxX - minX + 1, height = maxY - minY + 1;
          const isFullRectangle = memberNodes.length === width * height;
          const layoutRows = {'1x1':0,'2x1':1,'1x2':2,'3x1':3,'1x3':4};
          const atlasRow = layoutRows[width + 'x' + height];
          const columns = {armory:0,barracks:1,blackmarket:2,strategy:3,tavern:4,fortune:5};
          const column = columns[subtype];
          const node = mapNodes.find(item => item.id === tile.mapNodeId);
          const rect = atlasRow === undefined || column === undefined ? null : WARLORDS_FACILITY_ATLAS_RECTS[atlasRow][column];
          if (isFullRectangle && node && rect) {
            const [sx, sy, sw, sh] = rect;
            const col = node.x - minX, rowIndex = node.y - minY;
            const sliceW = sw / width, sliceH = sh / height;
            const vx = sx + col * sliceW, vy = sy + rowIndex * sliceH;
            return `<svg viewBox="${vx} ${vy} ${sliceW} ${sliceH}" class="absolute pointer-events-none" style="left:0;top:0;width:49px;height:49px;z-index:0" preserveAspectRatio="none" aria-hidden="true"><image href="${WARLORDS_FACILITY_ATLAS_URL}" xlink:href="${WARLORDS_FACILITY_ATLAS_URL}" x="0" y="0" width="${WARLORDS_ATLAS_SOURCE_SIZE.width}" height="${WARLORDS_ATLAS_SOURCE_SIZE.height}" preserveAspectRatio="none"/></svg>`;
          }
        }
      }
      const customUrl = MAP_ASSET_URLS[subtype];
      if (customUrl) {
        return `<img src="${customUrl}" alt="${subtype}" class="w-6 h-5 object-contain mx-auto pointer-events-none" onerror="this.style.display='none'">`;
      }
      if (subtype === 'barracks') {
        return `
          <svg viewBox="0 0 24 16" shape-rendering="crispEdges" class="w-[30px] h-[18px] mx-auto pointer-events-none" aria-hidden="true">
            <rect x="11" y="0" width="2" height="4" fill="#2c1e12"/>
            <rect x="13" y="0" width="5" height="2" fill="#dc2626"/>
            <rect x="8" y="4" width="8" height="3" fill="#fef3c7"/>
            <rect x="5" y="7" width="14" height="4" fill="#fde68a"/>
            <rect x="3" y="11" width="18" height="4" fill="#b91c1c"/>
            <rect x="10" y="10" width="4" height="5" fill="#2c1e12"/>
          </svg>
        `;
      }
      if (subtype === 'armory') {
        return `
          <svg viewBox="0 0 24 16" shape-rendering="crispEdges" class="w-[30px] h-[18px] mx-auto pointer-events-none" aria-hidden="true">
            <rect x="11" y="1" width="2" height="3" fill="#f97316"/>
            <rect x="10" y="3" width="4" height="3" fill="#fbbf24"/>
            <rect x="5" y="8" width="14" height="3" fill="#374151"/>
            <rect x="8" y="11" width="8" height="2" fill="#1f2937"/>
            <rect x="6" y="13" width="12" height="2" fill="#4b5563"/>
          </svg>
        `;
      }
      if (subtype === 'strategy') {
        return `
          <svg viewBox="0 0 24 16" shape-rendering="crispEdges" class="w-[30px] h-[18px] mx-auto pointer-events-none" aria-hidden="true">
            <rect x="4" y="3" width="16" height="2" fill="#1e3a8a"/>
            <rect x="6" y="5" width="12" height="9" fill="#eff6ff"/>
            <rect x="10" y="7" width="4" height="4" fill="#2563eb"/>
            <rect x="4" y="14" width="16" height="2" fill="#1e40af"/>
          </svg>
        `;
      }
      if (subtype === 'tavern') {
        return `
          <svg viewBox="0 0 24 16" shape-rendering="crispEdges" class="w-[30px] h-[18px] mx-auto pointer-events-none" aria-hidden="true">
            <rect x="3" y="4" width="18" height="3" fill="#92400e"/>
            <rect x="5" y="7" width="14" height="8" fill="#fffbeb"/>
            <rect x="6" y="8" width="3" height="3" fill="#dc2626"/>
            <rect x="15" y="8" width="3" height="3" fill="#dc2626"/>
            <rect x="10" y="10" width="4" height="5" fill="#78350f"/>
          </svg>
        `;
      }
      if (subtype === 'blackmarket') {
        return `
          <svg viewBox="0 0 24 16" shape-rendering="crispEdges" class="w-[30px] h-[18px] mx-auto pointer-events-none" aria-hidden="true">
            <rect x="9" y="2" width="6" height="2" fill="#6b21a8"/>
            <rect x="6" y="4" width="12" height="3" fill="#581c87"/>
            <rect x="3" y="7" width="18" height="8" fill="#3b0764"/>
            <rect x="8" y="9" width="8" height="5" fill="#f59e0b"/>
            <rect x="11" y="10" width="2" height="2" fill="#2c1e12"/>
          </svg>
        `;
      }
      return `
        <svg viewBox="0 0 24 16" shape-rendering="crispEdges" class="w-[30px] h-[18px] mx-auto pointer-events-none" aria-hidden="true">
          <rect x="9" y="2" width="6" height="6" fill="#ccfbf1"/>
          <rect x="10" y="3" width="2" height="2" fill="#0f766e"/>
          <rect x="12" y="5" width="2" height="2" fill="#0f766e"/>
          <rect x="8" y="9" width="8" height="6" fill="#115e59"/>
        </svg>
      `;
    }

    // 지형 타일 분류: 기존 159칸 이동 경로와 게임 규칙은 건드리지 않는 순수 시각 레이어.
    function getActiveTrackCoords() {
      if (state.worldMap && Array.isArray(state.worldMap.nodes)) return state.worldMap.nodes.map(node => ({ r:node.y, c:node.x }));
      return TRACK_COORDS;
    }
    function getActiveMapSize() {
      return state.worldMap && state.worldMap.size ? state.worldMap.size : { columns:GRID_COLS, rows:GRID_ROWS };
    }
    function getActiveBoardPixelSize() {
      const size=getActiveMapSize();
      return { width:24+size.columns*49-3, height:24+size.rows*49-3 };
    }
    function getTerrainTileInfo(idx) {
      const coord = getActiveTrackCoords()[idx];
      if (!coord) return { key: 'plains', icon: '🌾', label: '평야' };
      const cells = state.worldMap && state.worldMap.terrain ? state.worldMap.terrain.cells : null;
      const cell = Array.isArray(cells) ? cells.find(item => item.x === coord.c && item.y === coord.r) : WARLORDS_MAP_DATA.terrainByCoord[coord.r + ':' + coord.c];
      const type = cell ? cell.type : 'plains';
      const visual = {
        river: { key: 'river', icon: '🌊', label: '나루·도하' },
        coast: { key: 'coast', icon: '🏖️', label: '연안' },
        mountain: { key: 'mountain', icon: '⛰️', label: '산악' },
        forest: { key: 'forest', icon: '🌲', label: '삼림' },
        plains: { key: 'plains', icon: '🌾', label: '평야' }
      };
      return visual[type] || visual.plains;
    }

    // v33: TRACK_COORDS의 실제 상하좌우 인접 관계로 도로 연결 모양을 자동 판별한다.
    // 이동 그래프/갈림길 규칙은 변경하지 않고 지도 타일의 시각 표현에만 적용한다.
    function getRoadConnectivityArtworkHtml(idx) {
      const coords = getActiveTrackCoords();
      if (state.worldMap && ['map-warlords-190-v1','map-guandu-200-v2'].includes(state.worldMap.id)) return '';
      const here = coords[idx];
      if (!here) return '';
      const dirs = [
        { dr: -1, dc: 0, x: 16, y: 1 },
        { dr: 0, dc: 1, x: 31, y: 9 },
        { dr: 1, dc: 0, x: 16, y: 17 },
        { dr: 0, dc: -1, x: 1, y: 9 }
      ];
      const connected = dirs.map(d => coords.some((p, j) => j !== idx && p.r === here.r + d.dr && p.c === here.c + d.dc));
      const paths = connected.map((yes, i) => yes ? `<path d="M16 9 L${dirs[i].x} ${dirs[i].y}"/>` : '').join('');
      const count = connected.filter(Boolean).length;
      // 끝점·직선·코너·T자·십자 모두 같은 연결 규칙으로 자동 렌더링.
      return `<svg viewBox="0 0 32 18" class="road-connectivity-art w-[30px] h-[15px] mx-auto pointer-events-none" aria-hidden="true"><g fill="none" stroke="#79542f" stroke-width="9" stroke-linecap="square">${paths}</g><g fill="none" stroke="#d9b77e" stroke-width="6" stroke-linecap="square"><path d="M16 9 L16 9"/>${paths}</g><rect x="13" y="6" width="6" height="6" fill="#d9b77e" stroke="#79542f" stroke-width="1"/></svg>`;
    }

    function getRoadArtworkHtml(idx, forkFlag) {
      if (forkFlag) {
        return `
          <svg viewBox="0 0 32 18" class="w-[26px] h-[14px] mx-auto pointer-events-none" aria-hidden="true">
            <rect x="14.5" y="3" width="3" height="14" fill="#6b4423"/>
            <polygon points="5,5 16,5 16,9 5,9 3,7" fill="#9333ea" stroke="#4c1d95" stroke-width="0.7"/>
            <polygon points="16,8 27,8 29,10 27,12 16,12" fill="#d97706" stroke="#78350f" stroke-width="0.7"/>
          </svg>
        `;
      }
      return '';
    }

    const FACTIONS_META = {
      SHU: {
        id: 'SHU',
        name: '촉나라',
        short: '촉',
        lord: '유비',
        text: 'text-[#166534]',
        bg: 'bg-[#dcfce7]',
        subBg: 'bg-[#f0fdf4]',
        border: 'border-[#166534]',
        badge: 'bg-[#166534]'
      },
      WEI: {
        id: 'WEI',
        name: '위나라',
        short: '위',
        lord: '조조',
        text: 'text-[#1e40af]',
        bg: 'bg-[#dbeafe]',
        subBg: 'bg-[#eff6ff]',
        border: 'border-[#1e40af]',
        badge: 'bg-[#1e40af]'
      },
      WU: {
        id: 'WU',
        name: '오나라',
        short: '오',
        lord: '손권',
        text: 'text-[#991b1b]',
        bg: 'bg-[#fee2e2]',
        subBg: 'bg-[#fef2f2]',
        border: 'border-[#991b1b]',
        badge: 'bg-[#991b1b]'
      }
    };

    const NEUTRAL_FACTION_META = {
      DONGZHUO: { id:'DONGZHUO', name:'동탁군', short:'동', lord:'동탁', text:'text-[#7c2d12]', bg:'bg-[#ffedd5]', subBg:'bg-[#fff7ed]', border:'border-[#9a3412]', badge:'bg-[#9a3412]' },
      YUANSHAO: { id:'YUANSHAO', name:'원소군', short:'원', lord:'원소', text:'text-[#6b21a8]', bg:'bg-[#f3e8ff]', subBg:'bg-[#faf5ff]', border:'border-[#7e22ce]', badge:'bg-[#7e22ce]' },
      YUANSHU: { id:'YUANSHU', name:'원술군', short:'술', lord:'원술', text:'text-[#854d0e]', bg:'bg-[#fef9c3]', subBg:'bg-[#fefce8]', border:'border-[#a16207]', badge:'bg-[#a16207]' },
      GONGSUN: { id:'GONGSUN', name:'공손찬군', short:'공', lord:'공손찬', text:'text-[#0f766e]', bg:'bg-[#ccfbf1]', subBg:'bg-[#f0fdfa]', border:'border-[#0f766e]', badge:'bg-[#0f766e]' },
      TAOQIAN: { id:'TAOQIAN', name:'도겸군', short:'도', lord:'도겸', text:'text-[#9f1239]', bg:'bg-[#ffe4e6]', subBg:'bg-[#fff1f2]', border:'border-[#be123c]', badge:'bg-[#be123c]' },
      ZHANGYANG: { id:'ZHANGYANG', name:'장양군', short:'장', lord:'장양', text:'text-[#334155]', bg:'bg-[#e2e8f0]', subBg:'bg-[#f8fafc]', border:'border-[#475569]', badge:'bg-[#475569]' },
      LIUDAI: { id:'LIUDAI', name:'유대군', short:'유', lord:'유대', text:'text-[#1d4ed8]', bg:'bg-[#dbeafe]', subBg:'bg-[#eff6ff]', border:'border-[#2563eb]', badge:'bg-[#2563eb]' }
    };
    Object.assign(FACTIONS_META, NEUTRAL_FACTION_META);
    FACTIONS_META.YUANSHAO = { id:'YUANSHAO', name:'원소군', short:'원소', lord:'원소', text:'text-[#6b21a8]', bg:'bg-[#f3e8ff]', subBg:'bg-[#faf5ff]', border:'border-[#7e22ce]', badge:'bg-[#7e22ce]' };

    const SCENARIO_META = {
      warlords: {
        name:'군웅할거', period:'서기 190년 전후', desc:'관중에서 기주·연주·서주까지 이어지는 중원 북방 전장. 유비·조조·손권은 각각 평원·진류·하비를 본진으로 확보하며, 그 밖의 군주는 중립 수비 세력입니다.',
        owners:{ c_changan:'DONGZHUO', c_hongnong:'DONGZHUO', c_luoyang:'DONGZHUO', c_henei:'ZHANGYANG', c_shangdang:'ZHANGYANG', c_ye:'YUANSHAO', c_nanpi:'YUANSHAO', c_beiping:'GONGSUN', c_wancheng:'YUANSHU', c_xuzhou:'TAOQIAN', c_xiapi:'WU', c_puyang:'LIUDAI', c_chenliu:'WEI', c_pingyuan:'SHU' },
        neutrals:['DONGZHUO','YUANSHAO','YUANSHU','GONGSUN','TAOQIAN','ZHANGYANG','LIUDAI'],
        capitals:['c_changan','c_ye','c_wancheng','c_beiping','c_xuzhou','c_henei','c_puyang','c_chenliu','c_pingyuan','c_xiapi'], starts:WARLORDS_190_MAP.starts
      },
      guandu: {
        name:'관도대전', period:'서기 200년', desc:'황하를 사이에 둔 원소·조조의 독립 전장. 중앙 관문 정면로, 백마진·연진 도하 항구, 태항산 우회로와 오소·저각 보급소 전용 가도가 핵심입니다.',
        owners:{ c_xuchang:'WEI', c_chenliu:'WEI', c_puyang:'WEI', c_wancheng:'WEI', c_ye:'YUANSHAO', c_nanpi:'YUANSHAO', c_beiping:'YUANSHAO', c_pingyuan:'SHU', c_henei:'YUANSHAO', c_shangdang:'YUANSHAO', c_taiyuan:'YUANSHAO', c_xuzhou:'WU', c_xiapi:'WU' },
        neutrals:[], capitals:['c_xuchang','c_ye','c_pingyuan','c_xiapi'], starts:GUANDU_200_MAP.starts
      },
      redcliffs: {
        name:'적벽대전', period:'서기 208년', desc:'조조의 남하와 손권·유비 연합의 대치. 북부 위군, 형주 일대의 촉군, 강동의 오군이 강과 요충지를 두고 맞섭니다.',
        owners:{ c_xuchang:'WEI', c_luoyang:'WEI', c_changan:'WEI', c_ye:'WEI', c_beiping:'WEI', c_xuzhou:'WEI', c_wancheng:'WEI', c_hefei:'WEI', c_chengdu:'SHU', c_hanzhong:'SHU', c_yongan:'SHU', c_xiangyang:'SHU', c_jingzhou:'SHU', c_jiangling:'SHU', c_changsha:'SHU', c_jianye:'WU', c_shouchun:'WU', c_lujiang:'WU', c_chaisang:'WU', c_hanshui:'WU' },
        neutrals:[], capitals:['c_xuchang','c_jingzhou','c_jianye'], starts:{ SHU:95, WEI:104, WU:45 }
      },
      three: {
        name:'삼국정립', period:'서기 220~230년대', desc:'위·촉·오가 각자의 수도와 요충지를 장악한 삼국 정립기. 세 나라 중 하나를 선택해 천하통일에 도전합니다.',
        owners:{ c_xuchang:'WEI', c_luoyang:'WEI', c_changan:'WEI', c_ye:'WEI', c_beiping:'WEI', c_xuzhou:'WEI', c_wancheng:'WEI', c_hefei:'WEI', c_chengdu:'SHU', c_hanzhong:'SHU', c_yongan:'SHU', c_xiangyang:'SHU', c_jingzhou:'SHU', c_jiangling:'SHU', c_changsha:'SHU', c_jianye:'WU', c_shouchun:'WU', c_lujiang:'WU', c_chaisang:'WU', c_hanshui:'WU' },
        neutrals:[], capitals:['c_xuchang','c_chengdu','c_jianye'], starts:{ SHU:60, WEI:0, WU:30 }
      }
    };

    const NEUTRAL_FACTION_KEYS = Object.keys(NEUTRAL_FACTION_META);

    const GRADE_THRESHOLDS = [
      { grade: 1, minTotal: 0,      bonusPct: 0  },
      { grade: 2, minTotal: 10000,  bonusPct: 2  },
      { grade: 3, minTotal: 50000,  bonusPct: 4  },
      { grade: 4, minTotal: 120000, bonusPct: 7  },
      { grade: 5, minTotal: 250000, bonusPct: 10 }
    ];

    const WEAPON_CATALOG = [
      { id: 'w_iron',    name: '백련강검',   strBonus: 5,  cost: 1000, desc: '무력 +5 영구 상승' },
      { id: 'w_spear',   name: '장팔사모',   strBonus: 8,  cost: 1600, desc: '무력 +8 영구 상승' },
      { id: 'w_sword',   name: '의천보검',   strBonus: 10, cost: 2100, desc: '무력 +10 영구 상승' },
      { id: 'w_blade',   name: '청룡언월도', strBonus: 12, cost: 2600, desc: '무력 +12 영구 상승' },
      { id: 'w_halberd', name: '방천화극',   strBonus: 15, cost: 3400, desc: '무력 +15 영구 상승' }
    ];

    function getWeaponIconHtml(weaponId, sizeCls = 'w-5 h-5') {
      if (!weaponId) return '';
      const svgs = {
        w_iron: `<svg viewBox="0 0 24 24" class="${sizeCls} inline-block shrink-0 pointer-events-none" shape-rendering="crispEdges"><rect x="11" y="2" width="2" height="13" fill="#e2e8f0"/><rect x="11" y="2" width="1" height="13" fill="#ffffff"/><rect x="7" y="15" width="10" height="2" fill="#d97706"/><rect x="11" y="17" width="2" height="4" fill="#78350f"/><rect x="10" y="21" width="4" height="2" fill="#f59e0b"/></svg>`,
        w_spear: `<svg viewBox="0 0 24 24" class="${sizeCls} inline-block shrink-0 pointer-events-none" shape-rendering="crispEdges"><rect x="11" y="9" width="2" height="14" fill="#78350f"/><rect x="10" y="9" width="4" height="2" fill="#dc2626"/><path d="M 11 2 L 13 2 L 11 5 L 13 7 L 11 9 L 10 7 L 12 5 L 10 3 Z" fill="#f1f5f9"/></svg>`,
        w_sword: `<svg viewBox="0 0 24 24" class="${sizeCls} inline-block shrink-0 pointer-events-none" shape-rendering="crispEdges"><polygon points="12,1 14,4 14,15 10,15 10,4" fill="#38bdf8"/><rect x="11" y="3" width="2" height="12" fill="#e0f2fe"/><rect x="6" y="15" width="12" height="2.5" fill="#f59e0b"/><rect x="10.5" y="17.5" width="3" height="4" fill="#1e3a8a"/><circle cx="12" cy="22" r="1.5" fill="#fbbf24"/></svg>`,
        w_blade: `<svg viewBox="0 0 24 24" class="${sizeCls} inline-block shrink-0 pointer-events-none" shape-rendering="crispEdges"><rect x="11" y="10" width="2" height="13" fill="#92400e"/><path d="M 11 2 Q 19 3 17 10 L 11 10 Z" fill="#cbd5e1"/><path d="M 13 3 Q 17 4 16 9 L 13 9 Z" fill="#ffffff"/><rect x="9" y="10" width="4" height="2" fill="#dc2626"/><rect x="8" y="12" width="2" height="3" fill="#ef4444"/></svg>`,
        w_halberd: `<svg viewBox="0 0 24 24" class="${sizeCls} inline-block shrink-0 pointer-events-none" shape-rendering="crispEdges"><rect x="11" y="6" width="2" height="17" fill="#7f1d1d"/><polygon points="12,1 14,6 10,6" fill="#f8fafc"/><path d="M 5 5 Q 7 9 11 8 L 11 6 Q 8 6 5 5 Z" fill="#e2e8f0"/><path d="M 19 5 Q 17 9 13 8 L 13 6 Q 16 6 19 5 Z" fill="#e2e8f0"/><rect x="10" y="9" width="4" height="2" fill="#f59e0b"/></svg>`
      };
      return svgs[weaponId] || '';
    }

    const TREASURE_CATALOG = [
      { id: 't_redhare', name: '적토마',     icon: '🐎', cost: 4200, desc: '전역 유일(1개) · ON 시 주사위 이동 후 +1칸 추가 전진 선택 가능 (OFF 시 팝업 미표시)', toggleable: true },
      { id: 't_artwar',  name: '손자병법',   icon: '📘', cost: 4000, desc: '전역 유일(1개) · 보유 진영 군사 책략 위력 배율 +0.20배 영구 증폭', toggleable: false },
      { id: 't_seal',    name: '전국옥새',   icon: '👑', cost: 4500, desc: '전역 유일(1개) · 아군 성지 통과 세금 징수액 및 15일 결산 금화 수입 +30%', toggleable: false },
      { id: 't_taiping', name: '태평요술서', icon: '🔮', cost: 3800, desc: '전역 유일(1개) · 가도(길) 행군 시 길조 및 돌발 미니게임 발생 확률 대폭 상승', toggleable: false },
      { id: 't_huyan',   name: '호연부',     icon: '🛡️', cost: 5200, desc: '전역 유일(1개) · 적 연도 가도 정지 디버프 100% 무효화 및 역보급(+150냥)', toggleable: false }
    ];

    const REPLICA_TREASURE_CATALOG = [
      { id: 'r_redhare', name: '모조 적토마',     icon: '🐴', cost: 50000, baseId: 't_redhare', desc: '군주별 1개 한정 · ON 시 이동 후 55% 확률로 +1칸 추가 질주 기회 발생', toggleable: true },
      { id: 'r_artwar',  name: '손자병법 필사본', icon: '📄', cost: 50000, baseId: 't_artwar',  desc: '군주별 1개 한정 · 책략 시전 시 65% 확률로 책략 위력 +0.12배 발동', toggleable: false },
      { id: 'r_seal',    name: '옥새 모조품',     icon: '🏅', cost: 55000, baseId: 't_seal',    desc: '군주별 1개 한정 · 통과 세금 및 15일 결산 금화 수령 시 70% 확률로 +18% 보너스', toggleable: false },
      { id: 'r_taiping', name: '태평요술서 초본', icon: '📜', cost: 50000, baseId: 't_taiping', desc: '군주별 1개 한정 · 가도 도착 시 60% 확률로 돌발 이벤트·미니게임 확률 +6%', toggleable: false },
      { id: 'r_huyan',   name: '호연부 모조품',   icon: '🔰', cost: 60000, baseId: 't_huyan',   desc: '군주별 1개 한정 · 적 연도 가도 정지 디버프 발생 시 65% 확률로 상쇄', toggleable: false }
    ];

    function findTreasureHolderFaction(treasureId) {
      if (!state || !state.factions) return null;
      for (const k of ['SHU', 'WEI', 'WU']) {
        const f = state.factions[k];
        if (f && Array.isArray(f.treasures) && f.treasures.includes(treasureId)) {
          return k;
        }
      }
      return null;
    }

    function grantUniqueTreasure(factionKey, treasureId) {
      const f = state.factions && state.factions[factionKey];
      const tObj = TREASURE_CATALOG.find(t => t.id === treasureId);
      if (!f || !tObj) return { granted: false, holderKey: null, treasure: tObj };

      const currentHolder = findTreasureHolderFaction(treasureId);
      if (currentHolder && currentHolder !== factionKey) {
        return { granted: false, holderKey: currentHolder, treasure: tObj };
      }
      if (!f.treasures.includes(treasureId)) {
        f.treasures.push(treasureId);
      }
      return { granted: true, holderKey: factionKey, treasure: tObj };
    }

    const STRATAGEM_CATALOG = [
      { id: 'march_pick', name: '신속 행군',   cost: 1500, tag: '행군', desc: '주사위 대신 1~12칸 중 원하는 거리를 직접 지정하여 이동' },
      { id: 'march_twin', name: '천리마 질주', cost: 1700, tag: '행군', desc: '주사위 3개를 동시에 굴려 합산 거리(3~18칸)만큼 초고속 행군' },
      { id: 'compass',    name: '지리도',      cost: 1400, tag: '진로', desc: '보유 시 갈림길(🔀) 통과 때 무작위 대신 원하는 방향을 직접 선택' },
      { id: 'pass',       name: '특사 통행권', cost: 1200, tag: '면제', desc: '적 성지 도착 시 통행료 100% 면제 통과' },
      { id: 'fire',       name: '화공 계책',   cost: 1800, tag: '공성', desc: '총공격 시 자동 발동해 방어력 약화 및 공격력 증폭(지력 비례)' },
      { id: 'ambush',     name: '복병계',      cost: 1900, tag: '기습', desc: '적 성지 도착 시 시전하여 매복 기습으로 적 주둔 병력 30~50% 타격' },
      { id: 'plot',       name: '이간계',      cost: 2000, tag: '계략', desc: '적 성지 도착 시 시전하여 상대 주둔 병력 대폭 감소(지력 비례)' },
      { id: 'steal',      name: '금고 탈취',   cost: 1900, tag: '계략', desc: '적 성지 도착 시 시전하여 상대 군주 금화 약탈(지력 비례)' },
      { id: 'counter',    name: '간파의 진',   cost: 1500, tag: '방어', desc: '상대의 방해 계략(이간계·금고 탈취·연환계·미인계·복병계) 100% 무효화' },
      { id: 'reflect',    name: '반사경',      cost: 2400, tag: '반사', desc: '상대 방해 계략을 막고 아군 참모 지력을 더해 상대에게 반사' },
      { id: 'empty',      name: '공성계',      cost: 2200, tag: '수비', desc: '적의 총공격 방어 시 자동 발동해 성지 방어력 대폭 상승(지력 비례)' },
      { id: 'chain',      name: '연환계',      cost: 2300, tag: '계략', desc: '적 성지 도착 시 시전하여 성지 자원 대폭 손실 및 주둔 병력 피해' },
      { id: 'morale',     name: '사기 진작',   cost: 1600, tag: '보조', desc: '생존 장수 전원 체력 대폭 회복(+20~35) 및 전투 사기 버프 부여' },
      { id: 'beauty',     name: '미인계',      cost: 2800, tag: '계략', desc: '적 성지에서 상대 금화 약탈 및 참모 지력 비례 확률로 적 장수 1명 전향' }
    ];


    function createDefaultActiveToggles() {
      const toggles = { t_redhare: true, r_redhare: true };
      STRATAGEM_CATALOG.forEach(s => {
        toggles[s.id] = true;
      });
      return toggles;
    }

    function isItemToggleOn(itemId) {
      if (!state.activeToggles) {
        state.activeToggles = createDefaultActiveToggles();
      }
      if (state.activeToggles[itemId] === undefined) {
        state.activeToggles[itemId] = true;
      }
      return Boolean(state.activeToggles[itemId]);
    }

    function toggleItemActivation(itemId, returnTab) {
      if (!state.activeToggles) {
        state.activeToggles = createDefaultActiveToggles();
      }
      const nextState = !isItemToggleOn(itemId);
      state.activeToggles[itemId] = nextState;
      SoundFX.click();

      const tObj = TREASURE_CATALOG.find(t => t.id === itemId);
      const rObj = REPLICA_TREASURE_CATALOG.find(r => r.id === itemId);
      const sObj = STRATAGEM_CATALOG.find(s => s.id === itemId);
      const label = tObj ? `${tObj.icon} ${tObj.name}` : (rObj ? `${rObj.icon} ${rObj.name}` : (sObj ? sObj.name : itemId));
      addLog(`⚙️ <b>[활성화 설정]</b> <b>[${label}]</b> 사용 상태를 <b>${nextState ? 'ON (활성)' : 'OFF (비활성)'}</b>로 전환했습니다.`, nextState ? 'text-[#166534]' : 'text-[#6b5b4b]', state.playerFaction);

      renderAll();
      if (returnTab) {
        openManageModal(returnTab);
      }
    }

    function createInitialGenerals() {
      const baseList = [
        { id: 'g_liubei',     name: '유비',   faction: 'SHU', isLord: true,  str: 74, int: 85 },
        { id: 'g_guanyu',     name: '관우',   faction: 'SHU', isLord: false, str: 97, int: 78 },
        { id: 'g_zhangfei',   name: '장비',   faction: 'SHU', isLord: false, str: 98, int: 42 },
        { id: 'g_zhaoyun',    name: '조운',   faction: 'SHU', isLord: false, str: 96, int: 76 },
        { id: 'g_machao',     name: '마초',   faction: 'SHU', isLord: false, str: 95, int: 54 },
        { id: 'g_huangzhong', name: '황충',   faction: 'SHU', isLord: false, str: 92, int: 62 },

        { id: 'g_caocao',     name: '조조',   faction: 'WEI', isLord: true,  str: 80, int: 93 },
        { id: 'g_xiahoudun',  name: '하후돈', faction: 'WEI', isLord: false, str: 91, int: 64 },
        { id: 'g_zhangliao',  name: '장료',   faction: 'WEI', isLord: false, str: 94, int: 80 },
        { id: 'g_xuchu',      name: '허저',   faction: 'WEI', isLord: false, str: 96, int: 36 },
        { id: 'g_xuhuang',    name: '서황',   faction: 'WEI', isLord: false, str: 89, int: 68 },
        { id: 'g_guojia',     name: '곽가',   faction: 'WEI', isLord: false, str: 32, int: 97 },

        { id: 'g_sunquan',    name: '손권',   faction: 'WU',  isLord: true,  str: 76, int: 86 },
        { id: 'g_zhouyu',     name: '주유',   faction: 'WU',  isLord: false, str: 72, int: 96 },
        { id: 'g_ganning',    name: '감녕',   faction: 'WU',  isLord: false, str: 95, int: 63 },
        { id: 'g_lumeng',     name: '여몽',   faction: 'WU',  isLord: false, str: 88, int: 89 },
        { id: 'g_huanggai',   name: '황개',   faction: 'WU',  isLord: false, str: 86, int: 65 },
        { id: 'g_chengpu',    name: '정보',   faction: 'WU',  isLord: false, str: 84, int: 74 },

        { id: 'g_zhugeliang', name: '제갈량', faction: null, isLord: false, str: 38, int: 100 },
        { id: 'g_simayi',     name: '사마의', faction: null, isLord: false, str: 64, int: 98 },
        { id: 'g_pangtong',   name: '방통',   faction: null, isLord: false, str: 36, int: 97 },
        { id: 'g_jiaxu',      name: '가후',   faction: null, isLord: false, str: 48, int: 96 },
        { id: 'g_luxun',      name: '육손',   faction: null, isLord: false, str: 70, int: 95 },
        { id: 'g_dianwei',    name: '전위',   faction: null, isLord: false, str: 96, int: 35 },
        { id: 'g_taishici',   name: '태사자', faction: null, isLord: false, str: 94, int: 66 },
        { id: 'g_weiyan',     name: '위연',   faction: null, isLord: false, str: 92, int: 69 },
        { id: 'g_jiangwei',   name: '강유',   faction: null, isLord: false, str: 90, int: 91 },
        { id: 'g_zhanghe',    name: '장합',   faction: null, isLord: false, str: 90, int: 75 },
        { id: 'g_lvbu',       name: '여포',   faction: null, isLord: false, str: 100, int: 26, weapon: 'w_halberd' },
        { id: 'g_dongzhuo',   name: '동탁',   faction: null, isLord: true,  str: 78, int: 72 },
        { id: 'g_liru',       name: '이유',   faction: null, isLord: false, str: 28, int: 94 },
        { id: 'g_huaxiong',   name: '화웅',   faction: null, isLord: false, str: 93, int: 48 },
        { id: 'g_yuanshao',   name: '원소',   faction: null, isLord: true,  str: 72, int: 82 },
        { id: 'g_yanliang',   name: '안량',   faction: null, isLord: false, str: 96, int: 42 },
        { id: 'g_wenchou',    name: '문추',   faction: null, isLord: false, str: 95, int: 45 },
        { id: 'g_yuanshu',    name: '원술',   faction: null, isLord: true,  str: 62, int: 74 },
        { id: 'g_jiling',     name: '기령',   faction: null, isLord: false, str: 88, int: 58 },
        { id: 'g_yanxiang',   name: '염상',   faction: null, isLord: false, str: 36, int: 88 },
        { id: 'g_gongsunzan', name: '공손찬', faction: null, isLord: true,  str: 84, int: 76 },
        { id: 'g_gongsunyue', name: '공손월', faction: null, isLord: false, str: 78, int: 62 },
        { id: 'g_taoqian', name: '도겸', faction: null, isLord: true, str: 42, int: 78 },
        { id: 'g_mizhu', name: '미축', faction: null, isLord: false, str: 28, int: 84 },
        { id: 'g_caobao', name: '조표', faction: null, isLord: false, str: 72, int: 48 },
        { id: 'g_zhangyang', name: '장양', faction: null, isLord: true, str: 66, int: 60 },
        { id: 'g_yangchou', name: '양추', faction: null, isLord: false, str: 70, int: 55 },
        { id: 'g_xuehong', name: '설홍', faction: null, isLord: false, str: 58, int: 72 },
        { id: 'g_liudai', name: '유대', faction: null, isLord: true, str: 61, int: 68 },
        { id: 'g_qiaomao', name: '교모', faction: null, isLord: false, str: 44, int: 80 },
        { id: 'g_wanggong', name: '왕굉', faction: null, isLord: false, str: 64, int: 58 }
      ];

      return baseList.map(g => ({
        ...g,
        level: 1,
        exp: 0,
        maxHp: 100,
        hp: 100,
        duelWins: 0,
        duelLosses: 0,
        fame: 0,
        loyalty: 80,
        relationships: {},
        weapon: g.weapon || null
      }));
    }

    /* ============================================================================
       3. 160칸 복합 갈림길 트랙 좌표(인덱스 0~159) & 5대 내륙 연속 가도 + 22개 성지 + 10개 특수 시설
       ============================================================================ */
    // v73: 군웅할거 맵 원본은 scenarios/warlords-map.js에서 제공.

    function getAllNeighbors(tileIdx) {
      const worldMap = state.worldMap;
      if (worldMap && typeof worldMap.getNodeId === 'function' && typeof worldMap.getEdgesFrom === 'function') {
        const nodeId = worldMap.getNodeId(tileIdx);
        if (nodeId) {
          const idEdges = worldMap.getEdgesFrom(nodeId);
          if (idEdges.length) {
            return idEdges.map(edge => ({
              to: worldMap.getLegacyIndex(edge.to),
              label: edge.label || ''
            })).filter(edge => Number.isInteger(edge.to));
          }
        }
      }
      // 월드맵 모델이 아직 준비되지 않은 초기화 구간의 안전한 레거시 폴백.
      return GRAPH_ADJ[tileIdx] || [{ to: (tileIdx + 1) % 90, label: '전진' }];
    }

    function getWorldMapNodeId(tileIdx) {
      return state.worldMap && state.worldMap.getNodeId
        ? state.worldMap.getNodeId(tileIdx)
        : null;
    }

    function getWorldMapForwardEdges(tileIdx, previousTileIdx = null) {
      const worldMap = state.worldMap;
      if (!worldMap || !worldMap.getForwardEdges) return [];
      const nodeId = getWorldMapNodeId(tileIdx);
      const previousNodeId = previousTileIdx === null || previousTileIdx === undefined
        ? null
        : getWorldMapNodeId(previousTileIdx);
      if (!nodeId) return [];
      return worldMap.getForwardEdges(nodeId, previousNodeId);
    }

    function getForwardEdges(tileIdx, prevIdx = null) {
      // ID 그래프에서 후보를 가져오되, 마지막 역주행 방지는 숫자 인덱스
      // 어댑터에서도 한 번 더 적용해 모든 호출 경로에 동일한 규칙을 보장한다.
      const idEdges = getWorldMapForwardEdges(tileIdx, prevIdx);
      const all = idEdges.length
        ? idEdges.map(edge => ({
            to: state.worldMap.getLegacyIndex(edge.to),
            label: edge.label || ''
          })).filter(edge => Number.isInteger(edge.to))
        : getAllNeighbors(tileIdx);
      if (prevIdx === null || prevIdx === undefined || all.length <= 1) return all;
      const forward = all.filter(edge => edge.to !== prevIdx);
      // 막다른 길처럼 전진 후보가 전혀 없을 때만 되돌아가기를 허용한다.
      return forward.length ? forward : all;
    }

    function isForkTile(tileIdx) {
      return getAllNeighbors(tileIdx).length >= 3;
    }


    /* v26: 군주별 성향과 주변 타일 평가를 이용한 AI 갈림길 전략 */
    const AI_LORD_STYLES = {
      SHU: { name: '인재·균형형', aggression: 0.96, expansion: 1.08, defense: 1.08, economy: 1.05, reserveGold: 1300 },
      WEI: { name: '공세·확장형', aggression: 1.28, expansion: 1.22, defense: 0.88, economy: 0.92, reserveGold: 850 },
      WU:  { name: '수비·경제형', aggression: 0.82, expansion: 0.94, defense: 1.32, economy: 1.22, reserveGold: 1750 }
    };

    function getAILordStyle(factionKey) {
      return AI_LORD_STYLES[factionKey] || AI_LORD_STYLES.SHU;
    }

    function scoreAIDestination(factionKey, tileIdx) {
      const f = state.factions[factionKey];
      const tile = state.tiles[tileIdx];
      const style = getAILordStyle(factionKey);
      if (!f || !tile) return -100;

      if (tile.type === 'city' || tile.cityApproach) {
        const city = getCityByTile(tile);
        if (!city) return -10;
        if (!city.owner) {
          const canAfford = f.gold >= city.buyCost + style.reserveGold;
          if (!canAfford) return 2 + city.level * 0.4;
          const value = 22 + city.level * 4 + Math.min(8, city.gold / 1800);
          return value * style.expansion;
        }
        if (city.owner === factionKey) {
          const garrisonTarget = (city.isCapital ? 4800 : 2300) * style.defense;
          const garrisonNeed = Math.max(0, garrisonTarget - city.troops);
          const treasuryValue = Math.min(5, city.gold / 3000) * style.economy;
          return 5 + Math.min(12, garrisonNeed / 350) + treasuryValue;
        }
        const defenderPower = Math.max(500, city.troops * (1 + city.level * 0.12 + (city.isCapital ? 0.20 : 0)));
        const powerRatio = f.troops / defenderPower;
        const strategicValue = 18 + city.level * 3 + (city.isCapital ? 9 : 0);
        const riskFactor = powerRatio >= 1.35 ? 1.0 : powerRatio >= 0.95 ? 0.66 : 0.28;
        return strategicValue * style.aggression * riskFactor;
      }

      if (tile.type === 'facility') {
        const injured = state.generals.some(g => g.faction === factionKey && g.hp > 0 && g.hp < 75);
        const freeGenerals = state.generals.some(g => g.faction === null && g.hp > 0);
        switch (tile.subtype) {
          case 'barracks': return (f.troops < 6500 && f.gold >= 3000 ? 15 : 2) * style.defense;
          case 'strategy': return f.stratagems.length < 4 && f.gold >= 3000 ? 12 * style.economy : 1;
          case 'tavern': return (injured && f.gold >= 1500 ? 14 : (freeGenerals && f.gold >= 4500 ? 13 : 2)) * (factionKey === 'SHU' ? 1.18 : 1);
          case 'blackmarket': return f.gold >= 5500 && TREASURE_CATALOG.some(t => !f.treasures.includes(t.id)) ? 10 * style.economy : 1;
          case 'armory': return f.gold >= 3200 && state.generals.some(g => g.faction === factionKey && !g.weapon) ? 8 : 1;
          case 'fortune': return f.gold >= 2500 && f.troops < 9000 ? 8 * style.defense : 1;
          default: return 3;
        }
      }

      if (tile.type === 'road') {
        if (tile.roadOwner === factionKey) return 6;
        if (tile.roadOwner && tile.roadOwner !== factionKey) return -1.5;
      }
      return 0;
    }

    function chooseAIForkEdge(factionKey, edges) {
      if (!Array.isArray(edges) || edges.length <= 1) return edges && edges[0];
      const f = state.factions[factionKey];
      const style = getAILordStyle(factionKey);
      const ranked = edges.map(edge => {
        const immediate = scoreAIDestination(factionKey, edge.to);
        const nextEdges = getForwardEdges(edge.to, f ? f.pos : null);
        const lookAhead = nextEdges.length
          ? Math.max(...nextEdges.map(next => scoreAIDestination(factionKey, next.to)))
          : 0;
        const tieBreak = Math.random() * 0.8;
        return { edge, score: immediate + lookAhead * 0.32 + tieBreak };
      });
      ranked.sort((a, b) => b.score - a.score);
      const picked = ranked[0];
      const tile = state.tiles[picked.edge.to];
      const tileName = tile ? tile.name : `${picked.edge.to + 1}번 길`;
      addLog(`🧠 <b>[${FACTIONS_META[factionKey].lord}의 ${style.name} 전략]</b> 갈림길에서 <b>[${tileName}]</b> 방면을 우선 선택했습니다.`, 'text-[#7e22ce] font-bold', factionKey);
      return picked.edge;
    }

    function computeReachableMapBFS(startIdx, maxSteps, startPrevIdx = null) {
      const reachMap = new Map();
      let frontier = [{ pos: startIdx, prev: startPrevIdx }];
      const visitedStates = new Set([`${startIdx}:${startPrevIdx}`]);

      for (let step = 1; step <= maxSteps; step++) {
        const nextFrontier = [];
        frontier.forEach(node => {
          getForwardEdges(node.pos, node.prev).forEach(edge => {
            if (!reachMap.has(edge.to)) {
              reachMap.set(edge.to, step);
            }            const stateKey = `${edge.to}:${node.pos}`;
            if (!visitedStates.has(stateKey)) {
              visitedStates.add(stateKey);
              nextFrontier.push({ pos: edge.to, prev: node.pos });
            }
          });
        });
        frontier = nextFrontier;
      }
      return reachMap;
    }

    function recalcCityGrade(city) {
      if (!city) return;
      city.gold = Math.max(0, Math.round(city.gold));
      city.troops = Math.max(0, Math.round(city.troops));
      const total = city.gold + city.troops;
      let newGrade = 1;
      for (const item of GRADE_THRESHOLDS) {
        if (total >= item.minTotal) {
          newGrade = item.grade;
        }
      }
      city.level = newGrade;
    }

    function getCityGrowthInfo(city) {
      recalcCityGrade(city);
      const isMajor = (city.span >= 3);
      const baseRate = isMajor ? 4 : 2;
      const tierInfo = GRADE_THRESHOLDS.find(g => g.grade === city.level) || GRADE_THRESHOLDS[0];
      const nextTier = GRADE_THRESHOLDS.find(g => g.grade === city.level + 1) || null;
      const buildingBonus = (city.buildingId === 'b_granary') ? 3 : 0;
      const totalRate = baseRate + tierInfo.bonusPct + buildingBonus;
      return {
        isMajor,
        baseRate,
        gradeBonus: tierInfo.bonusPct,
        buildingBonus,
        totalRate,
        totalResources: city.gold + city.troops,
        nextThreshold: nextTier ? nextTier.minTotal : null
      };
    }

    function previewPassByTax(city, factionKey, resolveChance = false) {
      recalcCityGrade(city);
      const strat = getStrategistInfo(factionKey);
      const f = state.factions[factionKey];
      const hasSeal = Boolean(f && Array.isArray(f.treasures) && f.treasures.includes('t_seal'));
      const hasRepSeal = Boolean(f && Array.isArray(f.replicas) && f.replicas.includes('r_seal'));
      // 미리보기는 확률의 기대값을 사용해 화면을 열거나 갱신해도 수치가 흔들리지 않게 한다.
      // 실제 징수 시점에만 70% 판정을 한 번 수행한다.
      const replicaBonus = hasRepSeal ? (resolveChance ? (Math.random() < 0.70 ? 0.18 : 0) : 0.70 * 0.18) : 0;
      const sealMult = (hasSeal ? 1.3 : 1.0) + replicaBonus;

      const cityShare = Math.floor(city.gold * 0.05);
      const baseTax = 120 * city.level;
      const totalGain = Math.max(80, Math.round((cityShare + baseTax) * strat.mult * sealMult));
      return { cityShare, totalGain };
    }

    function createInitialWorld(scenarioId = 'three') {
      if (scenarioId === 'guandu') {
        const cities = GUANDU_200_MAP.cities.map(city => ({ ...city, owner:null, isCapital:false }));
        cities.forEach(recalcCityGrade);
        const tiles = GUANDU_200_MAP.nodes.map((node, index) => ({
          id:index, type:node.tileType || (node.cityId ? 'city' : (node.facilityType ? 'facility' : 'road')), name:node.name,
          cityId:node.cityId || null, cityApproach:Boolean(node.cityApproach), eventOwner:node.eventOwner ? {...node.eventOwner} : null,
          eventId:node.eventId || null, subtype:node.facilityType || null, facilityPart:node.facilityPart || null,
          zonePart:node.zonePart || (node.cityId ? 'core' : null), wallPart:node.wallPart || null, mapNodeId:node.id,
          strategicType:node.strategicType || null, strategicSiteId:node.strategicSiteId || null,
          pairedSiteId:node.pairedSiteId || null, side:node.side || null, routeType:node.routeType || null,
          routeId:node.routeId || null, routeIds:Array.isArray(node.routeIds)?node.routeIds.slice():[]
        }));
        return { tiles, cities };
      }
      if (scenarioId === 'warlords') {
        const cities = WARLORDS_190_MAP.cities.map(city => ({ ...city, owner:null, isCapital:false }));
        cities.forEach(recalcCityGrade);
        const tiles = WARLORDS_190_MAP.nodes.map((node, index) => ({
          id:index, type:node.tileType || (node.cityId ? 'city' : (node.facilityType ? 'facility' : 'road')), name:node.name,
          cityId:node.cityId || null, cityApproach:Boolean(node.cityApproach), eventOwner:node.eventOwner ? {...node.eventOwner} : null, eventId:node.eventId || null, subtype:node.facilityType || null, facilityPart:node.facilityPart || null, zonePart:node.zonePart || (node.cityId ? 'core' : null), wallPart:node.wallPart || null, mapNodeId:node.id
        }));
        return { tiles, cities };
      }
      const tiles = [];
      for (let i = 0; i < TRACK_COORDS.length; i++) {
        tiles.push({
          id: i,
          type: 'road',
          name: i >= 90 ? '내륙가도' : '가도',
          cityId: null,
          zonePart: null
        });
      }

      const cities = [
        { id: 'c_xuchang',   centerIdx: 0,  span: 3, name: '허창', owner: 'WEI', isCapital: true,  level: 2, gold: 3000, troops: 10000, buyCost: 0,    lastTaxDay: -30 },
        { id: 'c_luoyang',   centerIdx: 5,  span: 3, name: '낙양', owner: null,  isCapital: false, level: 1, gold: 2000, troops: 3500,  buyCost: 2400, lastTaxDay: -30 },
        { id: 'c_changan',   centerIdx: 10, span: 3, name: '장안', owner: null,  isCapital: false, level: 1, gold: 1800, troops: 3000,  buyCost: 2200, lastTaxDay: -30 },
        { id: 'c_ye',        centerIdx: 18, span: 3, name: '업',   owner: null,  isCapital: false, level: 1, gold: 1700, troops: 2800,  buyCost: 2100, lastTaxDay: -30 },
        { id: 'c_beiping',   centerIdx: 22, span: 2, name: '북평', owner: null,  isCapital: false, level: 1, gold: 1300, troops: 2000,  buyCost: 1700, lastTaxDay: -30 },
        { id: 'c_xuzhou',    centerIdx: 26, span: 2, name: '서주', owner: null,  isCapital: false, level: 1, gold: 1500, troops: 2400,  buyCost: 1900, lastTaxDay: -30 },

        { id: 'c_jianye',    centerIdx: 30, span: 3, name: '건업', owner: 'WU',  isCapital: true,  level: 2, gold: 3000, troops: 10000, buyCost: 0,    lastTaxDay: -30 },
        { id: 'c_shouchun',  centerIdx: 37, span: 2, name: '수춘', owner: null,  isCapital: false, level: 1, gold: 1600, troops: 2600,  buyCost: 2000, lastTaxDay: -30 },
        { id: 'c_lujiang',   centerIdx: 41, span: 2, name: '여강', owner: null,  isCapital: false, level: 1, gold: 1300, troops: 2000,  buyCost: 1700, lastTaxDay: -30 },
        { id: 'c_chaisang',  centerIdx: 45, span: 2, name: '시상', owner: null,  isCapital: false, level: 1, gold: 1400, troops: 2200,  buyCost: 1800, lastTaxDay: -30 },
        { id: 'c_changsha',  centerIdx: 49, span: 2, name: '장사', owner: null,  isCapital: false, level: 1, gold: 1400, troops: 2200,  buyCost: 1800, lastTaxDay: -30 },
        { id: 'c_jiangling', centerIdx: 53, span: 2, name: '강릉', owner: null,  isCapital: false, level: 1, gold: 1600, troops: 2500,  buyCost: 1950, lastTaxDay: -30 },

        { id: 'c_chengdu',   centerIdx: 60, span: 3, name: '성도', owner: 'SHU', isCapital: true,  level: 2, gold: 3000, troops: 10000, buyCost: 0,    lastTaxDay: -30 },
        { id: 'c_hanzhong',  centerIdx: 65, span: 2, name: '한중', owner: null,  isCapital: false, level: 1, gold: 1600, troops: 2600,  buyCost: 2000, lastTaxDay: -30 },
        { id: 'c_yongan',    centerIdx: 70, span: 2, name: '영안', owner: null,  isCapital: false, level: 1, gold: 1500, troops: 2400,  buyCost: 1900, lastTaxDay: -30 },
        { id: 'c_xiangyang', centerIdx: 75, span: 2, name: '양양', owner: null,  isCapital: false, level: 1, gold: 1700, troops: 2800,  buyCost: 2100, lastTaxDay: -30 },

        { id: 'c_jingzhou',  centerIdx: 95,  span: 2, name: '형주',   owner: null, isCapital: false, level: 1, gold: 2100, troops: 3400, buyCost: 2450, lastTaxDay: -30 },
        { id: 'c_wancheng',  centerIdx: 104, span: 2, name: '완성',   owner: null, isCapital: false, level: 1, gold: 1800, troops: 2900, buyCost: 2150, lastTaxDay: -30 },
        { id: 'c_hulao',     centerIdx: 114, span: 2, name: '호로관', owner: null, isCapital: false, level: 1, gold: 1900, troops: 3200, buyCost: 2300, lastTaxDay: -30 },
        { id: 'c_hanshui',   centerIdx: 126, span: 2, name: '한수',   owner: null, isCapital: false, level: 1, gold: 1600, troops: 2500, buyCost: 1900, lastTaxDay: -30 },
        { id: 'c_hefei',     centerIdx: 145, span: 2, name: '합비',   owner: null, isCapital: false, level: 1, gold: 1700, troops: 2700, buyCost: 2050, lastTaxDay: -30 },
        { id: 'c_jiange',    centerIdx: 154, span: 2, name: '검각',   owner: null, isCapital: false, level: 1, gold: 1850, troops: 3000, buyCost: 2200, lastTaxDay: -30 }
      ];

      cities.forEach(city => {
        recalcCityGrade(city);
        const coreIdx = city.centerIdx;
        tiles[coreIdx] = { id: coreIdx, type: 'city', name: city.name, cityId: city.id, zonePart: 'core' };

        if (city.span >= 2) {
          const nextIdx = city.centerIdx < 90 ? (city.centerIdx + 1) % 90 : city.centerIdx + 1;
          tiles[nextIdx] = { id: nextIdx, type: 'city', name: city.name, cityId: city.id, zonePart: 'next' };
        }
        if (city.span >= 3) {
          const prevIdx = (city.centerIdx + 89) % 90;
          tiles[prevIdx] = { id: prevIdx, type: 'city', name: city.name, cityId: city.id, zonePart: 'prev' };
        }
      });

      const facilities = [
        { idx: 14,  type: 'facility', subtype: 'barracks',    name: '병영' },
        { idx: 34,  type: 'facility', subtype: 'armory',      name: '무기점' },
        { idx: 44,  type: 'facility', subtype: 'barracks',    name: '병영' },
        { idx: 56,  type: 'facility', subtype: 'strategy',    name: '지략실' },
        { idx: 68,  type: 'facility', subtype: 'armory',      name: '무기점' },
        { idx: 82,  type: 'facility', subtype: 'tavern',      name: '객잔' },
        { idx: 92,  type: 'facility', subtype: 'strategy',    name: '지략실' },
        { idx: 100, type: 'facility', subtype: 'blackmarket', name: '암시장' },
        { idx: 136, type: 'facility', subtype: 'fortune',     name: '점술소' },
        { idx: 152, type: 'facility', subtype: 'tavern',      name: '객잔' }
      ];
      facilities.forEach(fac => {
        tiles[fac.idx] = { id: fac.idx, ...fac };
      });

      // v100: 상점형 특수 시설은 하나의 이벤트 구역을 2~3개 연속 타일로 확장한다.
      // 각 타일은 개별 노드 소유권을 가지되 동일 eventId를 공유해 같은 상점 이벤트를 연다.
      const shopFootprints = { armory:3, blackmarket:3, strategy:2, tavern:2, fortune:2 };
      facilities.filter(fac => shopFootprints[fac.subtype]).forEach(fac => {
        const eventId = 'facility-event:' + fac.subtype + ':' + fac.idx;
        const assignEventTile = (idx, isExtension) => {
          const tile = tiles[idx];
          tile.eventOwner = { type:'facility', id:'facility-' + fac.subtype + '-' + idx };
          tile.eventId = eventId;
          tile.facilityEventId = eventId;
          tile.facilityPart = isExtension ? 'extension' : 'core';
          if (isExtension) {
            tile.type = 'facility';
            tile.subtype = fac.subtype;
            tile.name = fac.name;
          }
        };
        assignEventTile(fac.idx, false);
        const targetCount = shopFootprints[fac.subtype];
        const queue = [fac.idx], visited = new Set(queue);
        let assigned = 1;
        while (queue.length && assigned < targetCount) {
          const current = queue.shift();
          for (const edge of (GRAPH_ADJ[current] || [])) {
            if (assigned >= targetCount) break;
            const next = edge.to;
            if (visited.has(next)) continue;
            visited.add(next);
            const candidate = tiles[next];
            if (!candidate || candidate.type !== 'road') continue;
            assignEventTile(next, true);
            assigned++;
            queue.push(next);
          }
        }
        if (assigned !== targetCount) {
          throw new Error('Unable to expand ' + fac.name + ' event area to ' + targetCount + ' tiles.');
        }
      });

      return { tiles, cities };
    }


    function buildRoadCorridors(tiles) {
      const corridors = [];
      const visitedKeys = new Set();
      tiles.forEach((tile, startIdx) => {
        if (tile.type !== 'city' && !tile.cityApproach) return;
        const startCityId = tile.cityId;
        getAllNeighbors(startIdx).forEach(edge => {
          const firstIdx = edge.to;
          const firstTile = tiles[firstIdx];
          if (!firstTile || firstTile.type !== 'road') return;
          const path = [firstIdx];
          let prev = startIdx;
          let curr = firstIdx;
          let endCityId = null;
          for (let guard = 0; guard < 40; guard++) {
            const nextEdges = getAllNeighbors(curr).filter(e => e.to !== prev);
            if (nextEdges.length !== 1) break;
            const nxtIdx = nextEdges[0].to;
            const nxtTile = tiles[nxtIdx];
            if (!nxtTile) break;
            if (nxtTile.type === 'road') {
              path.push(nxtIdx);
              prev = curr;
              curr = nxtIdx;
            } else if (nxtTile.type === 'city' || nxtTile.cityApproach) {
              endCityId = nxtTile.cityId;
              break;
            } else {
              break;
            }
          }
          if (endCityId && endCityId !== startCityId && path.length > 0) {
            const sortedPair = [startCityId, endCityId].sort().join('__');
            const key = `${sortedPair}:${path[0]}-${path[path.length - 1]}`;
            const revKey = `${sortedPair}:${path[path.length - 1]}-${path[0]}`;
            if (!visitedKeys.has(key) && !visitedKeys.has(revKey)) {
              visitedKeys.add(key);
              corridors.push({ cityA: startCityId, cityB: endCityId, roadIndices: path });
            }
          }
        });
      });
      return corridors;
    }

    function recalculateRoadCorridors(silent = false) {
      if (!Array.isArray(state.tiles) || !Array.isArray(state.cities)) return;
      if (!Array.isArray(state.roadCorridors) || state.roadCorridors.length === 0) {
        state.roadCorridors = buildRoadCorridors(state.tiles);
      }
      const prevOwners = new Map();
      state.tiles.forEach((t, i) => {
        if (t.type === 'road') {
          prevOwners.set(i, t.roadOwner || null);
          t.roadOwner = null;
          t.corridorCities = null;
        }
      });
      const cityMap = new Map(state.cities.map(c => [c.id, c]));
      const newlyClaimedLog = [];
      state.roadCorridors.forEach(corr => {
        const cA = cityMap.get(corr.cityA);
        const cB = cityMap.get(corr.cityB);
        if (cA && cB && cA.owner && cA.owner === cB.owner) {
          const owner = cA.owner;
          let wasUnowned = false;
          corr.roadIndices.forEach(rIdx => {
            const rt = state.tiles[rIdx];
            if (rt && rt.type === 'road') {
              if (prevOwners.get(rIdx) !== owner) wasUnowned = true;
              rt.roadOwner = owner;
              rt.corridorCities = [cA.name, cB.name];
            }
          });
          if (wasUnowned && !silent) {
            newlyClaimedLog.push({ owner, nameA: cA.name, nameB: cB.name, len: corr.roadIndices.length });
          }
        }
      });
      if (!silent && newlyClaimedLog.length > 0 && typeof addLog === 'function') {
        newlyClaimedLog.forEach(item => {
          const meta = FACTIONS_META[item.owner];
          if (meta) {
            addLog(`🛣️ <b>[연도(連道) 세력권 편입!]</b> ${meta.name}가 <b>[${item.nameA} ↔ ${item.nameB}]</b>을(를) 모두 장악해 연결 가도 ${item.len}칸이 영토로 편입되었습니다! (타 세력 통과 시 관문 통행세 징수)`, `${meta.text} font-bold`, item.owner);
          }
        });
      }
    }

    function calculateCorridorToll(tile) {
      if (!tile || tile.type !== 'road' || !tile.roadOwner) return 0;
      const scale = getWorldEconomyMetrics().growthScale;
      return Math.max(150, Math.round((280 * scale) / 50) * 50);
    }

    
    const CITY_BUILDING_CATALOG = [
      {
        id: 'b_granary',
        name: '둔전곡창',
        icon: '🌾',
        cost: 55000,
        minGrade: 3,
        effectTag: '성장 +3%',
        desc: '15일 정기 결산 성장률 +3% 추가 상승 (성지 발전 속도 강화)'
      },
      {
        id: 'b_citadel',
        name: '현무성루',
        icon: '🏯',
        cost: 65000,
        minGrade: 3,
        effectTag: '방어 +18%',
        desc: '적군 총공격(공성전) 방어율 +18% 상향 (성곽 수비 강화)'
      },
      {
        id: 'b_tollgate',
        name: '천하관문',
        icon: '🪙',
        cost: 60000,
        minGrade: 3,
        effectTag: '통행료 +35%',
        desc: '적군 진입 통행료 +35% 증액 (★5등급 5,000냥 기준 최대 6,750냥까지 증액 징수)'
      },
      {
        id: 'b_sanctuary',
        name: '의원행궁',
        icon: '🌿',
        cost: 50000,
        minGrade: 3,
        effectTag: '방문 치유',
        desc: '소유 군주가 해당 성지 본영 방문·도착 시 생존 장수 전원 체력 +18 회복'
      }
    ];

    function getCityBuildingObj(city) {
      if (!city || !city.buildingId) return null;
      return CITY_BUILDING_CATALOG.find(b => b.id === city.buildingId) || null;
    }

    function canBuildInCity(city, factionKey) {
      if (!city || !factionKey || city.owner !== factionKey) return false;
      recalcCityGrade(city);
      return city.level >= 3 && !city.buildingId;
    }

    function tryApplyCityVisitHeal(factionKey, tileIdx) {
      const tile = state.tiles[tileIdx];
      if (!tile || (tile.type !== 'city' && !tile.cityApproach) || (tile.zonePart !== 'core' && !tile.cityApproach)) return;
      const city = getCityByTile(tile);
      if (!city || city.owner !== factionKey || city.buildingId !== 'b_sanctuary') return;

      const f = state.factions[factionKey];
      const meta = FACTIONS_META[factionKey];
      if (!f || !meta) return;

      let healedCount = 0;
      state.generals.forEach(g => {
        if (g.faction === factionKey && g.hp > 0 && g.hp < g.maxHp) {
          g.hp = Math.min(g.maxHp, g.hp + 18);
          healedCount += 1;
        }
      });

      if (healedCount > 0) {
        SoundFX.win();
        spawnFloatingEffect(tileIdx, '의원행궁 치유 +18', 'troops');
        addLog(`🌿 <b>[의원행궁 방문 치유]</b> ${meta.name} 군주가 <b>[${city.name} · 의원행궁]</b>에 머무르며 부상 장수 ${healedCount}명 체력 +18 회복!`, 'text-[#166534] font-bold', factionKey);
      } else {
        addLog(`🌿 <b>[의원행궁 방문]</b> ${meta.name} 군주가 <b>[${city.name} · 의원행궁]</b>을 순찰했습니다. (장수 체력 양호)`, 'text-[#166534]', factionKey);
      }
    }

    function buildCitySpecialBuilding(cityId, buildingId, fromFriendlyModal = false) {
      const pKey = state.playerFaction;
      const pF = state.factions[pKey];
      const city = state.cities.find(c => c.id === cityId);
      const bObj = CITY_BUILDING_CATALOG.find(b => b.id === buildingId);
      if (!pF || !city || !bObj) return;

      recalcCityGrade(city);
      if (city.owner !== pKey || city.level < bObj.minGrade || city.buildingId || pF.gold < bObj.cost) return;

      pF.gold -= bObj.cost;
      city.buildingId = bObj.id;
      recalcCityGrade(city);

      SoundFX.win();
      spawnFloatingEffect(city.centerIdx, `${bObj.icon} ${bObj.name} 완공`, 'gold');
      addLog(`🏗️ <b>[전용 건물 완공!]</b> ${FACTIONS_META[pKey].name}가 <b>[${city.name} ★${city.level}]</b>에 <b>[${bObj.icon} ${bObj.name}]</b>(${bObj.effectTag})을(를) 건설했습니다!`, 'text-[#166534] font-bold', pKey);

      renderAll();
      if (fromFriendlyModal) {
        const curTile = state.tiles[pF.pos] || state.tiles[city.centerIdx];
        openFriendlyCityModal(city, curTile);
      } else {
        inspectTile(city.centerIdx);
      }
    }

    function getCityByTile(tile) {
      if (!tile || !tile.cityId) return null;
      return state.cities.find(c => c.id === tile.cityId) || null;
    }

    /* ============================================================================
       4. 게임 상태 (State Machine: START -> IDLE -> ROLLING -> MOVING -> MODAL -> TURN_ENDING)
       ============================================================================ */
    const state = {
      phase: 'START',
      playerFaction: 'SHU',
      scenarioId: 'three',
      turnOrder: ['SHU', 'WEI', 'WU'],
      turnIndex: 0,
      roundCompletedFactions: new Set(),
      day: 1,
      speedMultiplier: 2,
      cameraFollow: true,
      redHarePreview: false,
      consecutiveDoubles: 0,
      hasDoubleBonus: false,
      activeToggles: createDefaultActiveToggles(),
      factions: {},
      tiles: [],
      cities: [],
      roadCorridors: [],
      generals: [],
      logHistory: []
    };

    /* ============================================================================
       5. 카메라 팬 & 핀치 줌 컨트롤러
       ============================================================================ */
    const cam = {
      x: 0,
      y: 0,
      scale: 0.52,
      minScale: 0.24,
      maxScale: 1.45,
      isDragging: false,
      movedDist: 0,
      startX: 0,
      startY: 0,
      origX: 0,
      origY: 0,
      pinchDist: 0,
      pinchScale: 0.52
    };


    function getStepDelay(baseMs) {
      const mult = state.speedMultiplier || 1;
      return Math.max(40, Math.round(baseMs / mult));
    }

    function toggleGameSpeed() {
      SoundFX.click();
      state.speedMultiplier = (state.speedMultiplier >= 4) ? 2 : 4;
      const btn = document.getElementById('btn-speed-toggle');
      if (btn) {
        btn.innerText = `${state.speedMultiplier}x`;
        if (state.speedMultiplier === 4) {
          btn.classList.remove('bg-[#b45309]', 'hover:bg-[#92400e]');
          btn.classList.add('bg-[#166534]', 'hover:bg-[#14532d]');
        } else {
          btn.classList.remove('bg-[#166534]', 'hover:bg-[#14532d]');
          btn.classList.add('bg-[#b45309]', 'hover:bg-[#92400e]');
        }
      }
      addLog(`⏩ <b>[진행 배속]</b> 행군 및 연출 속도를 <b>${state.speedMultiplier}배속</b>으로 전환했습니다.`, 'text-[#78350f] font-bold', state.playerFaction);
    }

    function triggerBoardShake() {
      const vp = document.getElementById('map-viewport');
      if (!vp) return;
      vp.classList.remove('shake-impact');
      void vp.offsetWidth;
      vp.classList.add('shake-impact');
    }

    function spawnFloatingEffect(tileIdx, text, kind = 'gold') {
      const tileEl = document.getElementById(`tile-el-${tileIdx}`);
      if (!tileEl) return;
      const badge = document.createElement('div');
      const colorMap = {
        gold:   'bg-[#fef3c7] text-[#92400e] border border-[#c5a059]',
        troops: 'bg-[#dcfce7] text-[#166534] border border-[#166534]',
        damage: 'bg-[#fee2e2] text-[#991b1b] border border-[#991b1b]',
        purple: 'bg-[#f3e8ff] text-[#6b21a8] border border-[#9333ea]'
      };
      badge.className = `floating-fx-text ${colorMap[kind] || colorMap.gold}`;
      badge.innerText = text;
      tileEl.appendChild(badge);
      setTimeout(() => {
        if (badge.parentNode) badge.parentNode.removeChild(badge);
      }, 1500);
    }

    function renderMinimap() {
      const canvas = document.getElementById('minimap-canvas');
      if (!canvas || !state.tiles || state.tiles.length === 0) return;
      const ctx = canvas.getContext('2d');
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      const pad = 4;
      const mapSize = getActiveMapSize();
      const coords = getActiveTrackCoords();
      const cellW = (W - pad * 2) / mapSize.columns;
      const cellH = (H - pad * 2) / mapSize.rows;

      state.tiles.forEach((tile, idx) => {
        const coord = coords[idx];
        if (!coord) return;
        const x = pad + (coord.c - 1) * cellW;
        const y = pad + (coord.r - 1) * cellH;

        if (tile.type === 'city' || tile.cityApproach) {
          const city = getCityByTile(tile);
          if (city && city.owner === 'SHU') ctx.fillStyle = '#166534';
          else if (city && city.owner === 'WEI') ctx.fillStyle = '#1e40af';
          else if (city && city.owner === 'WU') ctx.fillStyle = '#991b1b';
          else if (city && city.owner && FACTION_HEX[city.owner]) ctx.fillStyle = FACTION_HEX[city.owner].main;
          else ctx.fillStyle = '#8c7353';
          ctx.fillRect(x - 0.5, y - 0.5, cellW + 1, cellH + 1);
        } else if (tile.type === 'facility') {
          ctx.fillStyle = '#d97706';
          ctx.fillRect(x, y, cellW, cellH);
        } else {
          ctx.fillStyle = idx >= 90 ? 'rgba(166, 124, 70, 0.45)' : 'rgba(191, 163, 122, 0.55)';
          ctx.fillRect(x + 0.4, y + 0.4, Math.max(1.5, cellW - 0.8), Math.max(1.5, cellH - 0.8));
        }
      });

      ['SHU', 'WEI', 'WU'].forEach(fKey => {
        const f = state.factions[fKey];
        if (!f || f.eliminated) return;
        const coord = coords[f.pos];
        if (!coord) return;
        const cx = pad + (coord.c - 0.5) * cellW;
        const cy = pad + (coord.r - 0.5) * cellH;

        ctx.beginPath();
        ctx.arc(cx, cy, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = FACTION_HEX[fKey].main;
        ctx.fill();
        ctx.lineWidth = 1.3;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
      });

      const vp = document.getElementById('map-viewport');
      if (vp) {
        const rect = vp.getBoundingClientRect();
        const { width:boardW, height:boardH } = getActiveBoardPixelSize();
        const viewX = Math.max(0, (-cam.x / cam.scale) / boardW * (W - pad * 2));
        const viewY = Math.max(0, (-cam.y / cam.scale) / boardH * (H - pad * 2));
        const viewW = Math.min(W - pad * 2, (rect.width / cam.scale) / boardW * (W - pad * 2));
        const viewH = Math.min(H - pad * 2, (rect.height / cam.scale) / boardH * (H - pad * 2));

        ctx.strokeStyle = 'rgba(153, 27, 27, 0.85)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(pad + viewX, pad + viewY, viewW, viewH);
      }
    }

    function setupMinimapInteraction() {
      const canvas = document.getElementById('minimap-canvas');
      if (!canvas || canvas.dataset.bound) return;
      canvas.dataset.bound = '1';

      const jumpToMinimapPoint = (clientX, clientY) => {
        const rect = canvas.getBoundingClientRect();
        const pad = 4;
        const relX = Math.max(0, Math.min(1, ((clientX - rect.left) * (canvas.width / rect.width) - pad) / (canvas.width - pad * 2)));
        const relY = Math.max(0, Math.min(1, ((clientY - rect.top) * (canvas.height / rect.height) - pad) / (canvas.height - pad * 2)));

        const vp = document.getElementById('map-viewport');
        if (!vp) return;
        const vpRect = vp.getBoundingClientRect();
        const { width:boardW, height:boardH } = getActiveBoardPixelSize();

        cam.x = vpRect.width / 2 - (relX * boardW) * cam.scale;
        cam.y = vpRect.height / 2 - (relY * boardH) * cam.scale;
        applyCameraTransform(true);
      };

      canvas.addEventListener('click', e => {
        e.stopPropagation();
        SoundFX.click();
        jumpToMinimapPoint(e.clientX, e.clientY);
      });
      canvas.addEventListener('touchstart', e => {
        e.stopPropagation();
        if (e.touches[0]) {
          SoundFX.click();
          jumpToMinimapPoint(e.touches[0].clientX, e.touches[0].clientY);
        }
      }, { passive: true });
    }

    function renderRouteGuideOverlay(isPlayerIdle, pF, reachMap) {
      const svg = document.getElementById('route-guide-svg');
      if (!svg) return;
      if (!isPlayerIdle || !pF || pF.eliminated || reachMap.size === 0) {
        svg.innerHTML = '';
        return;
      }

      const getSvgXY = (idx) => {
        const c = getActiveTrackCoords()[idx] || { r: 12, c: 12 };
        return {
          x: 12 + (c.c - 0.5) * 49,
          y: 12 + (c.r - 0.5) * 49
        };
      };

      let paths = '';
      const firstEdges = getForwardEdges(pF.pos, pF.prevPos);
      const startPt = getSvgXY(pF.pos);
      firstEdges.forEach(ed => {
        const endPt = getSvgXY(ed.to);
        paths += `<line x1="${startPt.x}" y1="${startPt.y}" x2="${endPt.x}" y2="${endPt.y}" stroke="#d97706" stroke-width="4" stroke-linecap="round" class="route-guide-line" opacity="0.85"/>`;
      });

      reachMap.forEach((step, idx) => {
        if (step <= 5 && isForkTile(idx)) {
          const fPt = getSvgXY(idx);
          getAllNeighbors(idx).forEach(ed => {
            if (reachMap.get(ed.to) === step + 1) {
              const tPt = getSvgXY(ed.to);
              paths += `<line x1="${fPt.x}" y1="${fPt.y}" x2="${tPt.x}" y2="${tPt.y}" stroke="#9333ea" stroke-width="3.5" stroke-linecap="round" class="route-guide-line" opacity="0.8"/>`;
            }
          });
        }
      });

      svg.innerHTML = paths;
    }

    let cameraFollowFrame = 0;
    let cameraFollowTargetX = 0;
    let cameraFollowTargetY = 0;
    let cameraFollowVelocityX = 0;
    let cameraFollowVelocityY = 0;
    let cameraFollowLastTime = 0;

    function animateCameraFollow() {
      if (cameraFollowFrame) return;
      cameraFollowLastTime = 0;
      const tick = (timestamp) => {
        const dt = cameraFollowLastTime
          ? Math.min(0.05, Math.max(0.001, (timestamp - cameraFollowLastTime) / 1000))
          : 1 / 60;
        cameraFollowLastTime = timestamp;

        // 시간 기반 스프링 추적으로 기기 주사율과 무관하게 가속·감속을 일정하게 유지한다.
        // 목표가 다음 타일로 바뀌어도 속도를 이어받아 급정거하거나 다시 출발하는 느낌을 줄인다.
        const stiffness = 115;
        const damping = 21;
        const dx = cameraFollowTargetX - cam.x;
        const dy = cameraFollowTargetY - cam.y;
        const ax = dx * stiffness - cameraFollowVelocityX * damping;
        const ay = dy * stiffness - cameraFollowVelocityY * damping;

        cameraFollowVelocityX += ax * dt;
        cameraFollowVelocityY += ay * dt;
        cam.x += cameraFollowVelocityX * dt;
        cam.y += cameraFollowVelocityY * dt;

        if (
          Math.abs(cameraFollowTargetX - cam.x) < 0.22 &&
          Math.abs(cameraFollowTargetY - cam.y) < 0.22 &&
          Math.abs(cameraFollowVelocityX) < 0.65 &&
          Math.abs(cameraFollowVelocityY) < 0.65
        ) {
          cam.x = cameraFollowTargetX;
          cam.y = cameraFollowTargetY;
          cameraFollowVelocityX = 0;
          cameraFollowVelocityY = 0;
          cameraFollowFrame = 0;
          cameraFollowLastTime = 0;
          applyCameraTransform(false, true);
          return;
        }

        // 미니맵은 매 프레임 다시 그리지 않고 추적 종료 시 한 번만 갱신한다.
        applyCameraTransform(false, false);
        cameraFollowFrame = requestAnimationFrame(tick);
      };
      cameraFollowFrame = requestAnimationFrame(tick);
    }

    function stopCameraFollowAnimation() {
      if (cameraFollowFrame) cancelAnimationFrame(cameraFollowFrame);
      cameraFollowFrame = 0;
      cameraFollowLastTime = 0;
      cameraFollowVelocityX = 0;
      cameraFollowVelocityY = 0;
    }

    function applyCameraTransform(smooth = false, updateMinimap = true) {
      const layer = document.getElementById('board-transform-layer');
      if (!layer) return;
      layer.style.transition = smooth ? 'transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)' : 'none';
      layer.style.transform = `translate3d(${cam.x}px, ${cam.y}px, 0) scale(${cam.scale})`;

      const grid = document.getElementById('board-grid');
      if (grid) {
        grid.style.setProperty('--map-inverse-scale', String(1 / Math.max(0.01, cam.scale)));
        if (cam.scale < 0.68) grid.classList.add('zoom-far');
        else grid.classList.remove('zoom-far');
      }
      if (updateMinimap) renderMinimap();
    }

    function zoomMap(delta) {
      SoundFX.click();
      const vp = document.getElementById('map-viewport');
      const rect = vp.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height / 2;

      const prevScale = cam.scale;
      const nextScale = Math.min(cam.maxScale, Math.max(cam.minScale, prevScale + delta));
      const ratio = nextScale / prevScale;

      cam.x = cx - (cx - cam.x) * ratio;
      cam.y = cy - (cy - cam.y) * ratio;
      cam.scale = nextScale;
      applyCameraTransform(true);
    }

    function fitBoardToViewport() {
      SoundFX.click();
      const vp = document.getElementById('map-viewport');
      if (!vp) return;
      const rect = vp.getBoundingClientRect();
      const { width:boardW, height:boardH } = getActiveBoardPixelSize();
      const fitScale = Math.max(cam.minScale, Math.min(rect.width / boardW, rect.height / boardH) * 0.94);

      cam.scale = fitScale;
      cam.x = (rect.width - boardW * fitScale) / 2;
      cam.y = (rect.height - boardH * fitScale) / 2;
      applyCameraTransform(true);
    }

    function centerCameraOnTile(tileIdx, smooth = true) {
      const vp = document.getElementById('map-viewport');
      if (!vp) return;
      const rect = vp.getBoundingClientRect();
      const coord = getActiveTrackCoords()[tileIdx] || { r: 12, c: 12 };
      const tileCenterX = 12 + (coord.c - 0.5) * 49;
      const tileCenterY = 12 + (coord.r - 0.5) * 49;

      const targetX = rect.width / 2 - tileCenterX * cam.scale;
      const targetY = rect.height / 2 - tileCenterY * cam.scale;
      if (smooth) {
        cameraFollowTargetX = targetX;
        cameraFollowTargetY = targetY;
        animateCameraFollow();
      } else {
        stopCameraFollowAnimation();
        cam.x = targetX;
        cam.y = targetY;
        applyCameraTransform(false);
      }
    }

    function centerCameraOnActive(force = false) {
      if (force) {
        SoundFX.click();
        const pF = state.factions[state.playerFaction];
        if (pF && !pF.eliminated) {
          centerCameraOnTile(pF.pos, true);
          return;
        }
      }
      if (!force && !state.cameraFollow) return;
      const activeKey = state.turnOrder[state.turnIndex];
      const f = state.factions[activeKey];
      if (f && !f.eliminated) {
        centerCameraOnTile(f.pos, true);
      }
    }

    function setupMapInteractions() {
      const vp = document.getElementById('map-viewport');
      if (!vp) return;

      vp.addEventListener('mousedown', e => {
        if (e.button !== 0) return;
        cam.isDragging = true;
        cam.movedDist = 0;
        cam.startX = e.clientX;
        cam.startY = e.clientY;
        cam.origX = cam.x;
        cam.origY = cam.y;
      });

      window.addEventListener('mousemove', e => {
        if (!cam.isDragging) return;
        const dx = e.clientX - cam.startX;
        const dy = e.clientY - cam.startY;
        cam.movedDist = Math.hypot(dx, dy);
        if (cam.movedDist >= 8) {
          cam.x = cam.origX + dx;
          cam.y = cam.origY + dy;
          applyCameraTransform(false);
        }
      });

      window.addEventListener('mouseup', () => {
        cam.isDragging = false;
      });

      vp.addEventListener('touchstart', e => {
        if (e.touches.length === 1) {
          cam.isDragging = true;
          cam.movedDist = 0;
          cam.startX = e.touches[0].clientX;
          cam.startY = e.touches[0].clientY;
          cam.origX = cam.x;
          cam.origY = cam.y;
        } else if (e.touches.length === 2) {
          cam.isDragging = false;
          cam.pinchDist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          cam.pinchScale = cam.scale;
        }
      }, { passive: false });

      vp.addEventListener('touchmove', e => {
        e.preventDefault();
        if (e.touches.length === 1 && cam.isDragging) {
          const dx = e.touches[0].clientX - cam.startX;
          const dy = e.touches[0].clientY - cam.startY;
          cam.movedDist = Math.hypot(dx, dy);
          if (cam.movedDist >= 8) {
            cam.x = cam.origX + dx;
            cam.y = cam.origY + dy;
            applyCameraTransform(false);
          }
        } else if (e.touches.length === 2 && cam.pinchDist > 0) {
          const dist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          const rect = vp.getBoundingClientRect();
          const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left;
          const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top;

          const prevScale = cam.scale;
          const nextScale = Math.min(cam.maxScale, Math.max(cam.minScale, cam.pinchScale * (dist / cam.pinchDist)));
          const ratio = nextScale / prevScale;

          cam.x = midX - (midX - cam.x) * ratio;
          cam.y = midY - (midY - cam.y) * ratio;
          cam.scale = nextScale;
          applyCameraTransform(false);
        }
      }, { passive: false });

      vp.addEventListener('touchend', () => {
        cam.isDragging = false;
        cam.pinchDist = 0;
      });
    }

    // v75: 도로는 WorldMap 간선에 저장된 명시적 기하 데이터를 그대로 렌더링한다.
    // 이동 그래프의 from/to 및 movementCost와 화면 경로는 독립적으로 유지된다.
    // v78: 배경 지형은 전략 거점/가도와 독립된 SVG 레이어로 렌더링한다.
    // 지형 데이터의 셀 경계를 부드럽게 혼합해 반복 타일 느낌을 줄인다.
    function buildWorldMapTerrainLayer() {
      const grid = document.getElementById('board-grid');
      if (!grid || !state.worldMap) return;
      const prior = document.getElementById('worldmap-terrain-layer');
      if (prior) prior.remove();
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.id = 'worldmap-terrain-layer';
      const boardSize = getActiveBoardPixelSize();
      svg.setAttribute('viewBox', '0 0 ' + boardSize.width + ' ' + boardSize.height);
      svg.setAttribute('width', '100%');
      svg.setAttribute('height', '100%');
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.setAttribute('class', 'worldmap-svg-layer worldmap-terrain-svg');
      svg.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;z-index:1;pointer-events:none;overflow:hidden;';
      svg.setAttribute('aria-hidden', 'true');
      const defs = document.createElementNS(ns, 'defs');
      svg.appendChild(defs);
      const layer = document.createElementNS(ns, 'g');
      const terrainCells = state.worldMap.terrain && Array.isArray(state.worldMap.terrain.cells) ? state.worldMap.terrain.cells : [];
      const artDataUri = state.worldMap.artDataUri || '';
      if (artDataUri) {
        const mapArt = document.createElementNS(ns, 'image');
        const artUrl = state.worldMap.artUrl || artDataUri;
        mapArt.setAttribute('href', artUrl);
        mapArt.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', artUrl);
        mapArt.setAttribute('data-worldmap-art-status', 'loading');
        mapArt.addEventListener('load', () => {
          mapArt.setAttribute('data-worldmap-art-status', 'loaded');
          updateWorldMapRenderDiagnostic();
        }, { once: true });
        mapArt.addEventListener('error', () => {
          if (artUrl !== artDataUri) {
            mapArt.setAttribute('href', artDataUri);
            mapArt.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', artDataUri);
            mapArt.setAttribute('data-worldmap-art-status', 'fallback');
          } else {
            mapArt.setAttribute('data-worldmap-art-status', 'error');
          }
          updateWorldMapRenderDiagnostic();
        }, { once: true });
        mapArt.setAttribute('x', '0');
        mapArt.setAttribute('y', '0');
        mapArt.setAttribute('width', String(boardSize.width));
        mapArt.setAttribute('height', String(boardSize.height));
        mapArt.setAttribute('preserveAspectRatio', 'none');
        mapArt.setAttribute('image-rendering', 'auto');
        mapArt.setAttribute('data-worldmap-art', 'true');
        layer.appendChild(mapArt);
      }
      // v90: 타일별 장식과 아틀라스 무늬를 제거하고, 지형 종류별 차분한 색면만 사용한다.
      // 같은 지형이 이어지는 곳은 동일한 색으로 맞닿아 하나의 넓은 지역처럼 보이게 한다.
      const terrainColors = {
        plains: '#c2bd8d',
        forest: '#74845f',
        mountain: '#77796b',
        hills: '#9b9876',
        river: '#6f9aa4',
        coast: '#b6b18c',
        wetland: '#879981',
        farmland: '#b9aa7c',
        plateau: '#b8a477',
        'dry-plateau': '#c0a06e',
        rocky: '#8f826b'
      };
      const hash = (x, y, salt = 0) => {
        const value = Math.sin(x * 127.1 + y * 311.7 + salt * 74.7) * 43758.5453;
        return value - Math.floor(value);
      };
      const gridPoint = (gx, gy) => ({
        x: 12 + gx * 49 + (gx > 0 && gx < (state.worldMap.terrain.columns || 24) ? (hash(gx, gy, 1) - .5) * 7 : 0),
        y: 12 + gy * 49 + (gy > 0 && gy < (state.worldMap.terrain.rows || 20) ? (hash(gx, gy, 2) - .5) * 7 : 0)
      });
      const edgeMid = (gx, gy, side) => {
        const a = gridPoint(gx, gy);
        const b = side === 'h' ? gridPoint(gx + 1, gy) : gridPoint(gx, gy + 1);
        const amount = (hash(gx, gy, side === 'h' ? 3 : 4) - .5) * 6;
        return side === 'h'
          ? { x:(a.x+b.x)/2, y:(a.y+b.y)/2+amount }
          : { x:(a.x+b.x)/2+amount, y:(a.y+b.y)/2 };
      };
      const polygonForCell = cell => {
        const x=cell.x-1,y=cell.y-1;
        const tl=gridPoint(x,y),tr=gridPoint(x+1,y),br=gridPoint(x+1,y+1),bl=gridPoint(x,y+1);
        const points=[tl,edgeMid(x,y,'h'),tr,edgeMid(x+1,y,'v'),br,edgeMid(x,y+1,'h'),bl,edgeMid(x,y,'v')];
        return points.map((p,i)=>(i?'L ':'M ')+p.x.toFixed(1)+' '+p.y.toFixed(1)).join(' ')+' Z';
      };
      if (!artDataUri) {
        terrainCells.forEach(cell => {
          const shape = document.createElementNS(ns, 'path');
          shape.setAttribute('d', polygonForCell(cell));
          shape.setAttribute('fill', terrainColors[cell.type] || terrainColors.plains);
          shape.setAttribute('data-terrain-base', cell.type || 'plains');
          shape.setAttribute('shape-rendering', 'crispEdges');
          layer.appendChild(shape);
        });
      }
      svg.appendChild(layer);
      const addPixelPath = (parent, d, fill, stroke, strokeWidth = 1) => {
        const path = document.createElementNS(ns, 'path');
        path.setAttribute('d', d);
        path.setAttribute('fill', fill);
        if (stroke) { path.setAttribute('stroke', stroke); path.setAttribute('stroke-width', String(strokeWidth)); path.setAttribute('stroke-linejoin', 'miter'); }
        path.setAttribute('shape-rendering', 'crispEdges');
        parent.appendChild(path);
      };
      (artDataUri ? [] : (state.worldMap.decor || [])).forEach(item => {
        if (item.kind === 'label') {
          const label=document.createElementNS(ns,'text');
          label.setAttribute('x',item.x);
          label.setAttribute('y',item.y);
          label.setAttribute('class','map-region-label');
          label.textContent=item.label || '';
          svg.appendChild(label);
          return;
        }
        const path=document.createElementNS(ns,'path');
        path.setAttribute('d',item.d);
        const className = item.kind==='river' ? 'map-river-main'
          : (item.kind==='river-secondary'||item.kind==='river-tributary') ? 'map-river-secondary'
          : item.kind==='mountain-mass' ? 'map-mountain-mass'
          : item.kind==='forest-mass' ? 'map-forest-mass'
          : item.kind==='loess-gully' ? 'map-loess-gully'
          : 'map-mountain-ridge';
        path.setAttribute('class',className);
        svg.appendChild(path);
        if (item.label && Number.isFinite(item.labelX) && Number.isFinite(item.labelY)) {
          const label=document.createElementNS(ns,'text');
          label.setAttribute('x',item.labelX);
          label.setAttribute('y',item.labelY);
          label.setAttribute('class','map-river-label');
          label.textContent=item.label;
          svg.appendChild(label);
        }
      });
      grid.insertBefore(svg, grid.firstChild);
    }

    // 모바일 실기에서 실제 지도 렌더링 경로를 확인할 수 있도록 최소 진단 배지를 표시한다.
    function updateWorldMapRenderDiagnostic() {
      const grid = document.getElementById('board-grid');
      const prior = document.getElementById('worldmap-render-diagnostic');
      if (prior) prior.remove();
      const terrainCells = state.worldMap && state.worldMap.terrain && Array.isArray(state.worldMap.terrain.cells)
        ? state.worldMap.terrain.cells : [];
      const terrainSvg = document.getElementById('worldmap-terrain-layer');
      const mountainCount = terrainCells.filter(cell => cell.type === 'mountain').length;
      // v100: 이미지 로딩 상태는 내부 진단에만 사용하고 화면 배지는 표시하지 않는다.
      // 이전 버전에서 남아 있을 수 있는 배지만 정리한다.
      const priorBadge = document.getElementById('worldmap-render-diagnostic');
      if (priorBadge) priorBadge.remove();
    }

    // v131: 구형 지형 타일 UI는 제거하고, 지형 데이터와 1×1 가도 아틀라스 렌더링은 유지한다.
    // 노드별 SVG 도형이나 선을 그리지 않고, atlas의 원본 픽셀 스프라이트만 사용한다.
    function buildWorldMapRoadNetwork() {
      const grid = document.getElementById('board-grid');
      const map = state.worldMap;
      if (!grid || !map) return;
      const previous = document.getElementById('worldmap-road-network');
      if (previous) previous.remove();

      const nodes = map.nodes || [];
      const nodeById = new Map(nodes.map(node => [node.id, node]));
      const neighbors = new Map(nodes.map(node => [node.id, []]));
      (map.edges || []).forEach(edge => {
        const from = nodeById.get(edge.from);
        const to = nodeById.get(edge.to);
        if (from && to) neighbors.get(from.id).push(to);
      });

      const directionBetween = (from, to) => {
        const dx = Number(to.x) - Number(from.x);
        const dy = Number(to.y) - Number(from.y);
        if (dx === 0 && dy < 0) return 'N';
        if (dx > 0 && dy === 0) return 'E';
        if (dx === 0 && dy > 0) return 'S';
        if (dx < 0 && dy === 0) return 'W';
        return null;
      };
      const directionOrder = ['N','E','S','W'];
      const spriteFor = (connections, node, material, cityDirection) => {
        const dirs = directionOrder.filter(dir => connections.has(dir));
        const count = dirs.length;
        const variant = Math.abs((Number(node.x) || 0) * 31 + (Number(node.y) || 0) * 17) % 3;
        if (material === 'marble' && cityDirection && count === 2 &&
            ((connections.has('E') && connections.has('W')) || (connections.has('N') && connections.has('S')))) {
          const rotation = ({E:0,S:90,W:180,N:270})[cityDirection];
          return {row:1,col:1,rotation};
        }
        if (count === 0) return {row:0,col:3,rotation:0};
        if (count === 1) {
          const rotation = ({N:0,E:90,S:180,W:270})[dirs[0]];
          return {row:2,col:3,rotation};
        }
        if (count === 2) {
          if (connections.has('E') && connections.has('W')) {
            return {row:0,col:variant,rotation:0};
          }
          if (connections.has('N') && connections.has('S')) {
            // 세로 직선은 상하가 모두 열린 전용 타일 3종만 순환한다.
            const verticalVariants = [{row:1,col:2},{row:1,col:3},{row:2,col:0}];
            return {...verticalVariants[variant],rotation:0};
          }
          // 원본 코너 타일의 기본 연결은 동쪽+남쪽(ES).
          // ES=0°, SW=90°, NW=180°, NE=270°.
          const rotation = connections.has('E') && connections.has('S') ? 0
            : connections.has('S') && connections.has('W') ? 90
            : connections.has('N') && connections.has('W') ? 180 : 270;
          return {row:1,col:0,rotation};
        }
        if (count === 3) {
          // 원본 T 타일은 북쪽이 막히고 동/서/남이 연결된다.
          const missing = directionOrder.find(dir => !connections.has(dir));
          const rotation = ({N:0,E:90,S:180,W:270})[missing];
          return {row:2,col:1,rotation};
        }
        return {row:2,col:2,rotation:0};
      };

      nodes.forEach(node => {
        if (!node || node.tileType !== 'road' || node.facilityType ||
            node.zonePart === 'core' || node.zonePart === 'wall') return;
        const tileIndex = Number.isInteger(node.legacyIndex)
          ? node.legacyIndex
          : (typeof map.getLegacyIndex === 'function' ? map.getLegacyIndex(node.id) : -1);
        if (!Number.isInteger(tileIndex) || tileIndex < 0) return;
        const tileEl = document.getElementById('tile-el-' + tileIndex);
        if (!tileEl) return;

        const connections = new Set();
        let cityDirection = null;
        (neighbors.get(node.id) || []).forEach(other => {
          const direction = directionBetween(node, other);
          if (!direction) return;
          connections.add(direction);
          if (other.tileType === 'city' && other.cityId) cityDirection = direction;
        });

        const material = node.cityApproach ? 'marble' : 'dirt';
        if (node.routeType) tileEl.dataset.routeType = node.routeType;
        if (node.strategicType) {
          tileEl.dataset.strategicType = node.strategicType;
          if (node.strategicSiteId) tileEl.dataset.strategicSiteId = node.strategicSiteId;
          // Issue #7 거점 원화를 기존 이동 노드 위에 1x1 오브젝트로 표시한다.
          // 관문/보급소/항구는 가도 진행 방향에 맞는 가로형 또는 세로형 원화를 고른다.
          const pointRow = node.strategicType === 'gate' ? 0
            : node.strategicType === 'supply-depot' ? 1
            : node.strategicType === 'port' ? 2 : -1;
          if (pointRow >= 0 && typeof GUANDU_STRATEGIC_POINT_ATLAS_URL !== 'undefined') {
            const horizontal = connections.has('E') && connections.has('W');
            // 세로 가도에는 가로형 원화(0), 가로 가도에는 세로형 원화(2)를 배치한다.
            const pointCol = horizontal ? 2 : 0;
            const atlas = GUANDU_STRATEGIC_POINT_ATLAS_SOURCE;
            tileEl.dataset.strategicArt = node.strategicType;
            // 성 렌더러와 동일한 중첩 SVG 구조로 원본 아틀라스 셀을 잘라낸다.
            // 바깥 SVG는 타일 표시 크기, 안쪽 SVG viewBox는 원본 픽셀 좌표를 담당한다.
            const pointSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            pointSvg.setAttribute('viewBox', '0 0 390 378');
            pointSvg.setAttribute('width', '62');
            pointSvg.setAttribute('height', '60');
            pointSvg.setAttribute('preserveAspectRatio', 'none');
            pointSvg.setAttribute('aria-hidden', 'true');
            pointSvg.classList.add('strategic-point-art');
            const pointCrop = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            pointCrop.setAttribute('x', '0');
            pointCrop.setAttribute('y', '0');
            pointCrop.setAttribute('width', '390');
            pointCrop.setAttribute('height', '378');
            pointCrop.setAttribute('viewBox', atlas.x[pointCol] + ' ' + atlas.y[pointRow] + ' ' + atlas.cellWidth + ' ' + atlas.cellHeight);
            pointCrop.setAttribute('preserveAspectRatio', 'none');
            const pointImage = document.createElementNS('http://www.w3.org/2000/svg', 'image');
            pointImage.setAttribute('href', GUANDU_STRATEGIC_POINT_ATLAS_URL);
            pointImage.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', GUANDU_STRATEGIC_POINT_ATLAS_URL);
            pointImage.setAttribute('x', '0');
            pointImage.setAttribute('y', '0');
            pointImage.setAttribute('width', atlas.width);
            pointImage.setAttribute('height', atlas.height);
            pointImage.setAttribute('preserveAspectRatio', 'none');
            pointCrop.appendChild(pointImage);
            pointSvg.appendChild(pointCrop);
            // 재렌더링 시 같은 타일에 SVG가 중복되지 않도록 기존 표시를 교체한다.
            const previousPointArt = tileEl.querySelector('.strategic-point-art');
            if (previousPointArt) previousPointArt.remove();
            tileEl.appendChild(pointSvg);
            // 강 남쪽 연진 항구는 강물이 북쪽을 향하도록 원화를 180도 회전한다.
            const pointRotation = node.strategicType === 'port' && node.side === 'south' ? 180 : 0;
            tileEl.style.setProperty('--strategic-point-rotation', pointRotation + 'deg');
          }
        }
        const sprite = spriteFor(connections, node, material, cityDirection);
        const x = WORLD_ROAD_ATLAS_LAYOUT.padding + sprite.col * (WORLD_ROAD_ATLAS_LAYOUT.tileSize + WORLD_ROAD_ATLAS_LAYOUT.gap);
        const y = WORLD_ROAD_ATLAS_LAYOUT.padding + sprite.row * (WORLD_ROAD_ATLAS_LAYOUT.tileSize + WORLD_ROAD_ATLAS_LAYOUT.gap);
        const atlasUrl = material === 'marble' ? WORLD_ROAD_MARBLE_ATLAS_URL : WORLD_ROAD_DIRT_ATLAS_URL;

        tileEl.dataset.roadSprite = material + '-' + sprite.row + '-' + sprite.col;
        tileEl.style.setProperty('--road-atlas-url', 'url("' + atlasUrl + '")');
        tileEl.style.setProperty('--road-sprite-x', (-x) + 'px');
        tileEl.style.setProperty('--road-sprite-y', (-y) + 'px');
        tileEl.style.setProperty('--road-sprite-rotation', sprite.rotation + 'deg');
        tileEl.style.zIndex = '5';
      });
    }
    /* ============================================================================
       6. 게임 초기화 및 UI 렌더링
       ============================================================================ */
    function buildBoardDOM() {
      const grid = document.getElementById('board-grid');
      if (!grid) return;
      // 시나리오 맵의 독립 데이터 모델을 구성한다. 기존 숫자 인덱스 기반 런타임은 어댑터로 호환한다.
      state.worldMap = loadWorldMapScenario(state.scenarioId || 'warlords', state.tiles, state.cities);
      const mapSize = getActiveMapSize();
      grid.style.gridTemplateColumns = 'repeat(' + mapSize.columns + ', 46px)';
      grid.style.gridTemplateRows = 'repeat(' + mapSize.rows + ', 46px)';
      grid.dataset.mapId = state.worldMap.id;
      const isWarlords190 = ['map-warlords-190-v1','map-guandu-200-v2'].includes(state.worldMap.id);
      const legacyDecor = document.getElementById('terrain-decor-svg');
      const centerPlaque = document.getElementById('board-center-plaque');
      const routeGuide = document.getElementById('route-guide-svg');
      if (legacyDecor) legacyDecor.style.display = isWarlords190 ? 'none' : '';
      if (centerPlaque) centerPlaque.style.display = isWarlords190 ? 'none' : '';
      if (routeGuide) {
        const boardSize = getActiveBoardPixelSize();
        routeGuide.setAttribute('viewBox', '0 0 ' + boardSize.width + ' ' + boardSize.height);
      }
      grid.querySelectorAll('.map-tile').forEach(el => el.remove());

      state.tiles.forEach((tile, idx) => {
        const coord = getActiveTrackCoords()[idx];
        if (!coord) return;
        const cell = document.createElement('div');
        cell.id = `tile-el-${idx}`;
        cell.style.gridRow = coord.r;
        cell.style.gridColumn = coord.c;
        cell.className = 'map-tile rounded-md border flex flex-col items-center justify-between p-0.5 text-center relative cursor-pointer transition-colors';
        cell.onclick = () => {
          if (cam.movedDist < 8) {
            SoundFX.click();
            inspectTile(idx);
          }
        };
        grid.appendChild(cell);
      });
      buildWorldMapTerrainLayer();
      buildWorldMapRoadNetwork();
      updateWorldMapRenderDiagnostic();
    }

