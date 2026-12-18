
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

    function getCastleTileArtworkHtml(city, zonePart) {
      const ownerKey = city.owner || 'NEU';
      const hex = FACTION_HEX[ownerKey] || FACTION_HEX.NEU;
      const customUrl = zonePart === 'core'
        ? (city.span === 3 ? MAP_ASSET_URLS.castleMajorCore : MAP_ASSET_URLS.castleMinorCore)
        : MAP_ASSET_URLS.castleWall;

      if (customUrl) {
        return `<img src="${customUrl}" alt="${city.name}" class="w-6 h-5 object-contain mx-auto pointer-events-none" onerror="this.style.display='none'">`;
      }

      const large = city.span === 3;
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

    function getFacilityArtworkHtml(subtype) {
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
    function getTerrainTileInfo(idx) {
      const coord = TRACK_COORDS[idx];
      if (!coord) return { key: 'plains', icon: '🌾', label: '평야' };
      const { r, c } = coord;
      // 강 도하 지점은 기존 중앙 가도에 배치해 이동 경로를 그대로 유지한다.
      if ((r === 12 && c >= 8 && c <= 10) || (c === 12 && (r === 8 || r === 17)))
        return { key: 'river', icon: '🌊', label: '나루·도하' };
      if ((c >= 21 && r >= 15) || (r >= 23 && c >= 15) || (c === 23 && r >= 8 && r <= 11))
        return { key: 'coast', icon: '🏖️', label: '연안' };
      if ((c <= 7 && r >= 2 && r <= 9) || (c >= 17 && r >= 2 && r <= 6) || (c <= 4 && r >= 19))
        return { key: 'mountain', icon: '⛰️', label: '산악' };
      if ((c >= 16 && r >= 14 && r <= 22) || (c <= 5 && r >= 14 && r <= 18) || (c >= 18 && r >= 7 && r <= 10))
        return { key: 'forest', icon: '🌲', label: '삼림' };
      return { key: 'plains', icon: '🌾', label: '평야' };
    }

    // v33: TRACK_COORDS의 실제 상하좌우 인접 관계로 도로 연결 모양을 자동 판별한다.
    // 이동 그래프/갈림길 규칙은 변경하지 않고 지도 타일의 시각 표현에만 적용한다.
    function getRoadConnectivityArtworkHtml(idx) {
      const here = TRACK_COORDS[idx];
      if (!here) return '';
      const dirs = [
        { dr: -1, dc: 0, x: 16, y: 1 },
        { dr: 0, dc: 1, x: 31, y: 9 },
        { dr: 1, dc: 0, x: 16, y: 17 },
        { dr: 0, dc: -1, x: 1, y: 9 }
      ];
      const connected = dirs.map(d => TRACK_COORDS.some((p, j) => j !== idx && p.r === here.r + d.dr && p.c === here.c + d.dc));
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
      GONGSUN: { id:'GONGSUN', name:'공손찬군', short:'공', lord:'공손찬', text:'text-[#0f766e]', bg:'bg-[#ccfbf1]', subBg:'bg-[#f0fdfa]', border:'border-[#0f766e]', badge:'bg-[#0f766e]' }
    };
    Object.assign(FACTIONS_META, NEUTRAL_FACTION_META);

    const SCENARIO_META = {
      warlords: {
        name:'군웅할거', period:'서기 190년 전후', desc:'동탁·원소·원술·공손찬이 각자의 성을 지키는 군웅할거. 중립 군주는 이동하거나 확장하지 않고 수비와 일기토만 수행합니다.',
        owners:{ c_xuchang:'WEI', c_chengdu:'SHU', c_jianye:'WU', c_luoyang:'DONGZHUO', c_changan:'DONGZHUO', c_ye:'YUANSHAO', c_beiping:'GONGSUN', c_shouchun:'YUANSHU' },
        neutrals:['DONGZHUO','YUANSHAO','YUANSHU','GONGSUN'], capitals:['c_xuchang','c_chengdu','c_jianye','c_luoyang','c_ye','c_shouchun','c_beiping'], starts:{ SHU:60, WEI:0, WU:30 }
      },
      guandu: {
        name:'관도대전', period:'서기 200년', desc:'관도에서 조조와 원소가 천하의 주도권을 놓고 대치합니다. 원소군은 업·북평·서주를 지키는 수비 세력입니다.',
        owners:{ c_xuchang:'WEI', c_wancheng:'WEI', c_ye:'YUANSHAO', c_beiping:'YUANSHAO', c_xuzhou:'YUANSHAO', c_chengdu:'SHU', c_yongan:'SHU', c_jianye:'WU', c_changan:null, c_luoyang:null, c_shouchun:null },
        neutrals:['YUANSHAO'], capitals:['c_xuchang','c_ye','c_yongan','c_jianye'], starts:{ SHU:70, WEI:0, WU:30 }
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
        { id: 'g_gongsunyue', name: '공손월', faction: null, isLord: false, str: 78, int: 62 }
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
        if (!adj[u].some(e => e.to === v)) adj[u].push({ to: v, label: labelUV });
        if (!adj[v].some(e => e.to === u)) adj[v].push({ to: u, label: labelVU });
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

    function getAllNeighbors(tileIdx) {
      return GRAPH_ADJ[tileIdx] || [{ to: (tileIdx + 1) % 90, label: '전진' }];
    }

    function getForwardEdges(tileIdx, prevIdx = null) {
      const all = getAllNeighbors(tileIdx);
      if (prevIdx === null || prevIdx === undefined || all.length <= 1) {
        return all;
      }
      const filtered = all.filter(e => e.to !== prevIdx);
      return filtered.length > 0 ? filtered : all;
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

      if (tile.type === 'city') {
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
      const isMajor = (city.span === 3);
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

    function createInitialWorld() {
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
        if (city.span === 3) {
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

      return { tiles, cities };
    }


    function buildRoadCorridors(tiles) {
      const corridors = [];
      const visitedKeys = new Set();
      tiles.forEach((tile, startIdx) => {
        if (tile.type !== 'city') return;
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
            } else if (nxtTile.type === 'city') {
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
      if (!tile || tile.type !== 'city' || tile.zonePart !== 'core') return;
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
      if (!tile || tile.type !== 'city') return null;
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
      speedMultiplier: 1,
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
      state.speedMultiplier = (state.speedMultiplier === 2) ? 1 : 2;
      const btn = document.getElementById('btn-speed-toggle');
      if (btn) {
        btn.innerText = `${state.speedMultiplier}x`;
        if (state.speedMultiplier === 2) {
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
      const cellW = (W - pad * 2) / GRID_COLS;
      const cellH = (H - pad * 2) / GRID_ROWS;

      state.tiles.forEach((tile, idx) => {
        const coord = TRACK_COORDS[idx];
        if (!coord) return;
        const x = pad + (coord.c - 1) * cellW;
        const y = pad + (coord.r - 1) * cellH;

        if (tile.type === 'city') {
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
        const coord = TRACK_COORDS[f.pos];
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
        const boardW = 12 * 2 + 23 * 46 + 22 * 3;
        const boardH = 12 * 2 + 24 * 46 + 23 * 3;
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
        const boardW = 12 * 2 + 23 * 46 + 22 * 3;
        const boardH = 12 * 2 + 24 * 46 + 23 * 3;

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
        const c = TRACK_COORDS[idx] || { r: 12, c: 12 };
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

    function applyCameraTransform(smooth = false) {
      const layer = document.getElementById('board-transform-layer');
      if (!layer) return;
      layer.style.transition = smooth ? 'transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)' : 'none';
      layer.style.transform = `translate3d(${cam.x}px, ${cam.y}px, 0) scale(${cam.scale})`;

      const grid = document.getElementById('board-grid');
      if (grid) {
        if (cam.scale < 0.68) {
          grid.classList.add('zoom-far');
        } else {
          grid.classList.remove('zoom-far');
        }
      }
      renderMinimap();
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
      const boardW = 12 * 2 + 23 * 46 + 22 * 3;
      const boardH = 12 * 2 + 24 * 46 + 23 * 3;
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
      const coord = TRACK_COORDS[tileIdx] || { r: 12, c: 12 };
      const tileCenterX = 12 + (coord.c - 0.5) * 49;
      const tileCenterY = 12 + (coord.r - 0.5) * 49;

      cam.x = rect.width / 2 - tileCenterX * cam.scale;
      cam.y = rect.height / 2 - tileCenterY * cam.scale;
      applyCameraTransform(smooth);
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

    // v55: 행군 애니메이션은 실제 타일 DOM 좌표를 직접 사용한다.
    // 두 칸 번호를 정규화해 호출 방향과 무관하게 같은 베지어 곡선을 반환한다.
    function getWorldRoadCurveGeometry(indexA, indexB) {
      const low = Math.min(indexA, indexB), high = Math.max(indexA, indexB);
      const a = TRACK_COORDS[low], b = TRACK_COORDS[high];
      if (!a || !b) return null;
      const x1 = 12 + (a.c - 1) * 49 + 23;
      const y1 = 12 + (a.r - 1) * 49 + 29;
      const x2 = 12 + (b.c - 1) * 49 + 23;
      const y2 = 12 + (b.r - 1) * 49 + 29;
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.max(1, Math.hypot(dx, dy));
      const bend = ((low * 17 + high * 11) % 9) - 4;
      // 가로·세로 간선은 정확히 직선으로 유지해 축 방향 행군의 좌우/상하 흔들림 제거.
      // 대각선 간선에만 완만한 곡률을 허용한다.
      const axisAligned = Math.abs(dx) < 0.01 || Math.abs(dy) < 0.01;
      const cx = axisAligned ? (x1 + x2) / 2 : (x1 + x2) / 2 - (dy / len) * bend * 1.8;
      const cy = axisAligned ? (y1 + y2) / 2 : (y1 + y2) / 2 + (dx / len) * bend * 1.8;
      return { low, high, x1, y1, cx, cy, x2, y2 };
    }

    /* v45: 기존 GRAPH_ADJ와 TRACK_COORDS를 읽어 시각 전용의 곡선형 도로망을 만든다.
       이동 규칙과 간선 데이터는 수정하지 않고, 각 전략 구역의 중심을 부드러운 곡선으로 연결한다. */
    function buildWorldMapRoadNetwork() {
      const grid = document.getElementById('board-grid');
      if (!grid) return;
      const prior = document.getElementById('worldmap-road-network');
      if (prior) prior.remove();
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.id = 'worldmap-road-network';
      svg.setAttribute('viewBox', '0 0 1150 1200');
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.setAttribute('aria-hidden', 'true');
      const groups = ['road-shadow','road-earth','road-center','road-wear'].map(cls => {
        const g = document.createElementNS(ns, 'g'); g.setAttribute('class', cls); svg.appendChild(g); return g;
      });
      const seen = new Set();
      Object.keys(GRAPH_ADJ).map(Number).sort((a,b)=>a-b).forEach(from => {
        (GRAPH_ADJ[from] || []).forEach(edge => {
          const to = edge.to;
          const key = from < to ? `${from}-${to}` : `${to}-${from}`;
          if (seen.has(key)) return;
          seen.add(key);
          const curve = getWorldRoadCurveGeometry(from, to);
          if (!curve) return;
          const { x1, y1, cx, cy, x2, y2 } = curve;
          const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
          groups.forEach(g => { const p=document.createElementNS(ns,'path'); p.setAttribute('d',d); p.setAttribute('data-edge-key', key); g.appendChild(p); });
        });
      });
      grid.appendChild(svg);
    }

    /* ============================================================================
       6. 게임 초기화 및 UI 렌더링
       ============================================================================ */
    function buildBoardDOM() {
      const grid = document.getElementById('board-grid');
      if (!grid) return;
      grid.querySelectorAll('.map-tile').forEach(el => el.remove());

      state.tiles.forEach((tile, idx) => {
        const coord = TRACK_COORDS[idx];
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
      buildWorldMapRoadNetwork();
    }

    function openStartModal() {
      SoundFX.click();
      cleanupActiveMiniGame();
      document.getElementById('gameover-modal').classList.add('hidden');
      closeModal();
      refreshStartContinueBanner();
      const startModal = document.getElementById('start-modal');
      if (startModal) {
        startModal.classList.remove('hidden');
        startModal.style.display = 'flex';
      }
    }

    function openRulesModal() {
      SoundFX.click();
      openModal(
        '📜 삼국지 천하쟁패 병법서 (규칙)',
        '역사 시나리오 4종 · 159칸 복합 갈림길 맵 · 5종 돌발 미니게임',
        `
          <div class="space-y-2.5 text-[11px] leading-relaxed text-[#3a2e23]">
            <div class="p-2.5 rounded-xl bg-[#fef3c7]/80 border border-[#c5a059]">
              <div class="font-royal font-black text-[#92400e] mb-1">🎮 가도 돌발 미니게임 5종 (천하 발전도 비례 동적 상금!)</div>
              <ul class="list-disc pl-4 space-y-0.5">
                <li><b>가도 행군 이벤트</b>: 가도 도착 시(기본 14%, 태평요술서 24%) 돌발 이벤트 또는 <b>5종 미니게임</b>이 등장합니다.</li>
                <li><b>5종 미니게임</b>: ① 장수 3판 2선승 가위바위보 ② 군량 보급로 사다리타기 ③ 황실 비단 제비뽑기 ④ 천하 만물상 행운의 룰렛 ⑤ 바둑돌 알까기</li>
                <li><b>클리어 보상</b>: 천하 성지 발전 규모에 연동되어 초반 약 <b>1,200~1,500</b>에서 후반 최대 <b>8,000</b>까지 동적으로 커지는 금화·정예병 상금을 획득합니다.</li>
              </ul>
            </div>
            <div class="p-2.5 rounded-xl bg-[#faf5ff] border border-[#9333ea]/50">
              <div class="font-royal font-black text-[#6b21a8] mb-1">🔀 159칸 복합 갈림길 맵 & 지리도</div>
              <ul class="list-disc pl-4 space-y-0.5">
                <li><b>5대 내륙 연속 가도</b>: 외곽 90칸 순환로와 5개 내륙 지름길 가도가 빈틈없이 연결됩니다.</li>
                <li><b>6곳의 랜덤 분기점(🔀)</b>: 무작위(50:50)로 진로가 결정되며, <b>지리도</b> 보유 시 직접 선택 가능합니다.</li>
              </ul>
            </div>
            <div class="p-2.5 rounded-xl bg-[#f6efe2] border border-[#cbb99b]">
              <div class="font-royal font-black text-[#2d2218] mb-1">🎲 2주사위 · 더블(Double) 연속 행군</div>
              <ul class="list-disc pl-4 space-y-0.5">
                <li><b>더블 보너스</b>: 주사위 2개가 같은 눈이 나오면 거점 행동 후 <b>1회 추가 이동</b>이 주어집니다(3연속 더블 시 강행군 피로 페널티).</li>
              </ul>
            </div>
            <div class="p-2.5 rounded-xl bg-[#f6efe2] border border-[#cbb99b]">
              <div class="font-royal font-black text-[#2d2218] mb-1">🏰 영지 22성 · 10대 시설 · 일기토</div>
              <ul class="list-disc pl-4 space-y-0.5">
                <li><b>특수 시설 10곳</b>: 병영·무기점·지략실·객잔 각 2곳 + 암시장(기보 밀거래) + 점술소(점괘·영구 특훈).</li>
                <li><b>통과 징수 & 일기토</b>: 아군 성 본영 통과 시 30일 주기 세금 징수, 일기토 승리 시 상대 병력 18~28% 투항(상한선이 성지 발전도에 따라 초반 ~450명에서 후반 최대 3,500명까지 확장).</li>
              </ul>
            </div>
          </div>
        `,
        [
          { label: '확인', cls: 'imperial-seal-btn font-bold', action: () => closeModal() }
        ]
      );
    }

    function createNeutralFactionState(key, city) {
      return { id:key, gold:5200, troops:7600, pos:city ? city.centerIdx : 0, prevPos:null, facing:'right', walkFrame:0, isWalking:false,
        lossStreak:0, illDays:0, moraleBuff:false, lordAbilityUsedDay:-999, lordAttackBuff:0, lordDefenseBuff:0,
        eliminated:false, stratagems:[], weapons:[], treasures:[], replicas:[], isNeutralLord:true };
    }

    function applyScenarioSetup(scenarioId) {
      const scenario = SCENARIO_META[scenarioId] || SCENARIO_META.three;
      state.scenarioId = scenarioId;
      const mapLabel = document.getElementById('scenario-map-label');
      if (mapLabel) mapLabel.textContent = `${scenario.name} · ${scenario.period}`;
      state.cities.forEach(city => {
        city.owner = Object.prototype.hasOwnProperty.call(scenario.owners, city.id) ? scenario.owners[city.id] : null;
        city.isCapital = Array.isArray(scenario.capitals) && scenario.capitals.includes(city.id);
        city.buildingId = null;
        city.lastTaxDay = -30;
        if (city.owner && NEUTRAL_FACTION_META[city.owner]) {
          city.gold = Math.max(city.gold, 2600);
          city.troops = Math.max(city.troops, 6200);
        } else if (city.owner) {
          city.gold = Math.max(city.gold, 2300);
          city.troops = Math.max(city.troops, 6800);
        } else {
          city.gold = Math.max(1200, Math.round(city.gold * 0.8));
          city.troops = Math.max(1400, Math.round(city.troops * 0.8));
        }
        recalcCityGrade(city);
      });

      // 시나리오에 등장하는 중립 군주만 생성하며, 턴 순서에는 넣지 않아 독자 행동을 하지 않습니다.
      scenario.neutrals.forEach(key => {
        const city = state.cities.find(c => c.owner === key);
        state.factions[key] = createNeutralFactionState(key, city);
      });

      const neutralRoster = {
        DONGZHUO: ['g_dongzhuo','g_lvbu','g_liru','g_huaxiong'],
        YUANSHAO: ['g_yuanshao','g_yanliang','g_wenchou'],
        YUANSHU: ['g_yuanshu','g_jiling','g_yanxiang'],
        GONGSUN: ['g_gongsunzan','g_gongsunyue','g_zhaoyun']
      };
      state.generals.forEach(g => {
        if (Object.values(neutralRoster).some(ids => ids.includes(g.id))) g.faction = null;
      });
      scenario.neutrals.forEach(key => {
        (neutralRoster[key] || []).forEach(id => {
          const gen = state.generals.find(g => g.id === id);
          if (gen) { gen.faction = key; gen.loyalty = 88; }
        });
      });

      ['SHU','WEI','WU'].forEach(key => {
        const f = state.factions[key];
        if (f && scenario.starts[key] !== undefined) f.pos = scenario.starts[key];
      });
      recalculateRoadCorridors(true);
    }

    function startGame(chosenFaction) {
      if (!chosenFaction || !FACTIONS_META[chosenFaction]) return;

      // v42: close any shared popup before entering the playable board.
      closeModal();
      const diagnosticsPanel = document.getElementById('mobile-diagnostics');
      const diagnosticsToggle = document.getElementById('mobile-diagnostics-toggle');
      if (diagnosticsPanel) diagnosticsPanel.classList.remove('open');
      if (diagnosticsToggle) diagnosticsToggle.setAttribute('aria-expanded', 'false');
      const modalBackdrop = document.getElementById('modal-backdrop');
      if (modalBackdrop) modalBackdrop.classList.add('hidden');

      const startModal = document.getElementById('start-modal');
      if (startModal) {
        startModal.classList.add('hidden');
        startModal.style.display = 'none';
      }

      cleanupActiveMiniGame();

      try {
        SoundFX.win();
      } catch (e) {}

      state.playerFaction = chosenFaction;
      state.turnOrder = [chosenFaction, ...['SHU', 'WEI', 'WU'].filter(f => f !== chosenFaction)];
      state.turnIndex = 0;
      state.roundCompletedFactions = new Set();
      state.day = 1;
      state.phase = 'IDLE';
      state.redHarePreview = false;
      state.consecutiveDoubles = 0;
      state.hasDoubleBonus = false;
      state.activeToggles = createDefaultActiveToggles();
      state.logHistory = [];

      const world = createInitialWorld();
      state.tiles = world.tiles;
      state.cities = world.cities;
      state.roadCorridors = buildRoadCorridors(state.tiles);
      recalculateRoadCorridors(true);
      state.generals = createInitialGenerals();

      state.factions = {
        SHU: { id: 'SHU', gold: 10000, troops: 10000, pos: 60, prevPos: null, facing: 'right', walkFrame: 0, isWalking: false, lossStreak: 0, illDays: 0, moraleBuff: false, lordAbilityUsedDay: -999, lordAttackBuff: 0, lordDefenseBuff: 0, eliminated: false, stratagems: [], weapons: [], treasures: [], replicas: [] },
        WEI: { id: 'WEI', gold: 10000, troops: 10000, pos: 0, prevPos: null, facing: 'right', walkFrame: 0, isWalking: false, lossStreak: 0, illDays: 0, moraleBuff: false, lordAbilityUsedDay: -999, lordAttackBuff: 0, lordDefenseBuff: 0, eliminated: false, stratagems: [], weapons: [], treasures: [], replicas: [] },
        WU:  { id: 'WU',  gold: 10000, troops: 10000, pos: 30, prevPos: null, facing: 'left', walkFrame: 0, isWalking: false, lossStreak: 0, illDays: 0, moraleBuff: false, lordAbilityUsedDay: -999, lordAttackBuff: 0, lordDefenseBuff: 0, eliminated: false, stratagems: [], weapons: [], treasures: [], replicas: [] }
      };
      applyScenarioSetup(window.selectedScenarioId || 'warlords');

      const logBox = document.getElementById('battle-log-box');
      if (logBox) logBox.innerHTML = '';

      buildBoardDOM();
      renderAll();

      setTimeout(() => {
        centerCameraOnTile(state.factions[chosenFaction].pos, false);
      }, 50);

      const meta = FACTIONS_META[chosenFaction];
      const scenarioMeta = SCENARIO_META[state.scenarioId] || SCENARIO_META.three;
      addLog(`🗺️ <b>[${scenarioMeta.name} · ${scenarioMeta.period}]</b> 역사 시나리오 전장을 엽니다.`, 'text-[#92400e] font-bold');      addLog(`🚩 <b>${meta.name} (${meta.lord})</b> 진영으로 ${scenarioMeta.name} 천하쟁패를 시작합니다!`, `${meta.text} font-bold`, chosenFaction);
      updateCenterStatus(`${meta.name} (${meta.lord}) 차례`, '주사위 2개를 굴려 행군하십시오. 🔀 갈림길에서는 무작위(50:50)로 진로가 결정됩니다.');
      autoSaveGame();
    }

    window.startGame = startGame;
    window.initGame = startGame;

    function formatManUnit(val) {
      const num = Math.max(0, Number(val) || 0);
      if (num >= 10000) {
        return `${(num / 10000).toFixed(1)}만`;
      }
      return num.toLocaleString();
    }

    function renderAll() {
      const daysLeft = 15 - ((state.day - 1) % 15);
      document.getElementById('header-day-badge').innerText = `제 ${state.day} 일 · 결산 D-${daysLeft}`;

      ['SHU', 'WEI', 'WU'].forEach(fKey => {
        const f = state.factions[fKey];
        if (!f) return;
        const card = document.getElementById(`sum-card-${fKey}`);
        const illEl = document.getElementById(`sum-ill-${fKey}`);
        const cityCount = state.cities.filter(c => c.owner === fKey).length;
        const gens = state.generals.filter(g => g.faction === fKey && g.hp > 0).length;

        document.getElementById(`sum-cities-${fKey}`).innerText = cityCount;
        document.getElementById(`sum-gens-${fKey}`).innerText = gens;
        document.getElementById(`sum-gold-${fKey}`).innerText = f.eliminated ? '-' : formatManUnit(f.gold);
        document.getElementById(`sum-troops-${fKey}`).innerText = f.eliminated ? '멸망' : formatManUnit(f.troops);

        if (f.eliminated) {
          card.classList.add('opacity-45');
          illEl.innerText = '멸망';
          illEl.classList.remove('hidden');
        } else if (f.illDays > 0) {
          card.classList.remove('opacity-45');
          illEl.innerText = `🤒 와병 ${f.illDays}일`;
          illEl.classList.remove('hidden');
        } else {
          card.classList.remove('opacity-45');
          illEl.classList.add('hidden');
        }
      });

      const totalCities = state.cities.length || 22;
      const shuCnt = state.cities.filter(c => c.owner === 'SHU').length;
      const weiCnt = state.cities.filter(c => c.owner === 'WEI').length;
      const wuCnt = state.cities.filter(c => c.owner === 'WU').length;
      const neuCnt = Math.max(0, totalCities - shuCnt - weiCnt - wuCnt);

      document.getElementById('dom-bar-SHU').style.width = `${(shuCnt / totalCities) * 100}%`;
      document.getElementById('dom-bar-WEI').style.width = `${(weiCnt / totalCities) * 100}%`;
      document.getElementById('dom-bar-WU').style.width = `${(wuCnt / totalCities) * 100}%`;
      document.getElementById('dom-bar-NEU').style.width = `${(neuCnt / totalCities) * 100}%`;
      document.getElementById('dom-label-summary').innerText = `촉${shuCnt} · 위${weiCnt} · 오${wuCnt} · 중립${neuCnt}`;

      const pF = state.factions[state.playerFaction];
      if (!pF) return;
      const pStrat = getStrategistInfo(state.playerFaction);
      document.getElementById('hud-gold').innerText = pF.gold.toLocaleString();
      document.getElementById('hud-troops').innerText = pF.troops.toLocaleString();
      document.getElementById('hud-strategist').innerText = `군사: ${pStrat.name}(${pStrat.mult.toFixed(2)}배)`;
      document.getElementById('hud-bag-badge').innerText = `책략 ${pF.stratagems.length} · 무기 ${pF.weapons.length} · 보물 ${pF.treasures.length}`;

      const origIcons = pF.treasures.map(tid => {
        const t = TREASURE_CATALOG.find(item => item.id === tid);
        if (!t) return '';
        if (t.id === 't_redhare' && !isItemToggleOn('t_redhare')) {
          return `<span class="opacity-40" title="적토마 (OFF)">${t.icon}</span>`;
        }
        return t.icon;
      }).join('');
      const repListHud = Array.isArray(pF.replicas) ? pF.replicas : [];
      const repIcons = repListHud.map(rid => {
        const r = REPLICA_TREASURE_CATALOG.find(item => item.id === rid);
        if (!r) return '';
        if (r.id === 'r_redhare' && !isItemToggleOn('r_redhare')) {
          return `<span class="opacity-40" title="모조 적토마 (OFF)">${r.icon}</span>`;
        }
        return `<span title="${r.name}">${r.icon}</span>`;
      }).join('');
      const treasureIcons = origIcons + repIcons;
      document.getElementById('hud-treasures').innerHTML = treasureIcons;

      const isPlayerIdle = (state.phase === 'IDLE' && state.turnOrder[state.turnIndex] === state.playerFaction);
      const marchStratIds = pF.stratagems.filter(id => (id === 'march_pick' || id === 'march_twin') && isItemToggleOn(id));
      const marchBtn = document.getElementById('btn-march-strat');
      if (marchStratIds.length > 0) {
        marchBtn.classList.remove('hidden');
        marchBtn.disabled = !isPlayerIdle;
        document.getElementById('hud-march-count').innerText = `${marchStratIds.length}개 활성`;
        if (isPlayerIdle) marchBtn.classList.remove('opacity-45', 'cursor-not-allowed');
        else marchBtn.classList.add('opacity-45', 'cursor-not-allowed');
      } else {
        marchBtn.classList.add('hidden');
      }

      const lordAbilityBtn = document.getElementById('btn-lord-ability');
      const lordAbilityState = document.getElementById('hud-lord-ability-state');
      if (lordAbilityBtn && lordAbilityState) {
        const lordReady = canUseLordAbility(state.playerFaction);
        lordAbilityState.innerText = getLordAbilityCooldownText(state.playerFaction);
        lordAbilityBtn.disabled = !isPlayerIdle || !lordReady;
        lordAbilityBtn.classList.toggle('opacity-45', !isPlayerIdle || !lordReady);
        lordAbilityBtn.classList.toggle('cursor-not-allowed', !isPlayerIdle || !lordReady);
      }

      const rollBtn = document.getElementById('btn-roll');
      rollBtn.disabled = !isPlayerIdle;
      if (isPlayerIdle) {
        rollBtn.classList.remove('opacity-45', 'cursor-not-allowed');
        rollBtn.innerHTML = state.consecutiveDoubles > 0
          ? `<span>🎲 더블 보너스 굴리기 (${state.consecutiveDoubles}연속)</span>`
          : `<span>🎲 주사위 2개 굴리기</span>`;
      } else {
        rollBtn.classList.add('opacity-45', 'cursor-not-allowed');
        rollBtn.innerHTML = `<span>🎲 주사위 2개 굴리기</span>`;
      }

      let reachMap = new Map();
      const isRedHareChoice = (state.phase === 'MODAL' && state.redHarePreview);
      if (isPlayerIdle && !pF.eliminated) {
        const hasRedHare = shouldOfferRedHareBonus(state.playerFaction);
        const maxReach = hasRedHare ? 13 : 12;
        reachMap = computeReachableMapBFS(pF.pos, maxReach, pF.prevPos);
      }

      const redHareNextSet = new Set(getForwardEdges(pF.pos, pF.prevPos).map(e => e.to));
      renderRouteGuideOverlay(isPlayerIdle, pF, reachMap);

      state.tiles.forEach((tile, idx) => {
        const el = document.getElementById(`tile-el-${idx}`);
        if (!el) return;

        const forkFlag = isForkTile(idx);
        const forkTagHtml = forkFlag ? `<span class="text-[7px] font-black text-[#7e22ce] leading-none">🔀</span>` : '';

        const rOwner = (tile.type === 'road' && tile.roadOwner) ? tile.roadOwner : null;
        let borderCls = rOwner ? `tile-corridor-${rOwner}` : (idx >= 90 ? 'border tile-road-inner' : 'border tile-road-outer');
        const terrainInfo = tile.type === 'road' ? getTerrainTileInfo(idx) : null;
        let topLabel = `<span class="lod-detail text-[7px] text-[#8c7353] font-bold leading-none">${idx + 1}${forkFlag ? '🔀' : ''}</span>`;
        let midLabel = forkFlag
          ? `${getRoadArtworkHtml(idx, true)}<span class="font-royal text-[7px] font-black text-[#6b21a8] leading-none">갈림길</span>`
          : `${getRoadConnectivityArtworkHtml(idx)}<span class="lod-detail text-[8px] text-[#9e835c] leading-none">${terrainInfo ? `${terrainInfo.icon} ${terrainInfo.label}` : (idx >= 90 ? '산길' : '가도')}</span>`;
        let botLabel = '';

        if (tile.type === 'city') {
          const city = getCityByTile(tile);
          recalcCityGrade(city);
          const isCore = (tile.zonePart === 'core');
          const subTag = tile.zonePart === 'prev' ? '성문 앞' : (tile.zonePart === 'next' ? '성문 뒤' : '본영');
          const castleSvg = getCastleTileArtworkHtml(city, tile.zonePart);

          if (city.owner) {
            const m = FACTIONS_META[city.owner];
            borderCls = isCore
              ? `border-2 ${m.border} ${m.bg} castle-tile-3d`
              : `border ${m.border}/75 ${m.subBg} castle-tile-3d`;
            topLabel = isCore
              ? `<span class="text-[7px] font-black ${m.text} leading-none">${m.short}★${city.level}${forkTagHtml}</span>`
              : `<span class="lod-detail text-[7px] font-bold ${m.text} leading-none">${subTag}${forkTagHtml}</span>`;
          } else {
            borderCls = isCore
              ? 'border-2 border-[#786550] bg-[#f2e7d3] castle-tile-3d'
              : 'border border-[#a8967c] bg-[#f8f1e4] castle-tile-3d';
            topLabel = isCore
              ? `<span class="text-[7px] font-bold text-[#5c4d3c] leading-none">중립★${city.level}${forkTagHtml}</span>`
              : `<span class="lod-detail text-[7px] text-[#786550] leading-none">${subTag}${forkTagHtml}</span>`;
          }

          midLabel = isCore
            ? `${castleSvg}<span class="lod-core-name font-royal text-[8.5px] font-black text-[#2d2218] leading-none truncate w-full">${city.name}</span>`
            : `${castleSvg}<span class="lod-sub-name text-[7.5px] font-bold text-[#3a2e23] leading-none truncate w-full">${city.name}</span>`;

          botLabel = isCore
            ? `<span class="lod-detail text-[7px] font-extrabold text-[#b8862d] leading-none">${Math.round(city.troops / 100) / 10}k</span>`
            : '';
        } else if (tile.type === 'facility') {
          const facSvg = getFacilityArtworkHtml(tile.subtype);
          if (tile.subtype === 'blackmarket') {
            borderCls = 'border-2 border-[#581c87] bg-[#f3e8ff] castle-tile-3d';
            topLabel = `<span class="lod-detail text-[7px] font-black text-[#6b21a8] leading-none">밀거래${forkTagHtml}</span>`;
            midLabel = `${facSvg}<span class="lod-fac-name font-royal text-[8.5px] font-black text-[#581c87] leading-none">${tile.name}</span>`;
          } else if (tile.subtype === 'fortune') {
            borderCls = 'border-2 border-[#0f766e] bg-[#ccfbf1] castle-tile-3d';
            topLabel = `<span class="lod-detail text-[7px] font-black text-[#0f766e] leading-none">점괘${forkTagHtml}</span>`;
            midLabel = `${facSvg}<span class="lod-fac-name font-royal text-[8.5px] font-black text-[#115e59] leading-none">${tile.name}</span>`;
          } else {
            borderCls = 'border-2 border-[#c5a059] bg-[#fef3c7] castle-tile-3d';
            const tagTxt = tile.subtype === 'barracks' ? '모병' : tile.subtype === 'armory' ? '병기' : tile.subtype === 'strategy' ? '비책' : '등용';
            topLabel = `<span class="lod-detail text-[7px] font-bold text-[#92400e] leading-none">${tagTxt}${forkTagHtml}</span>`;
            midLabel = `${facSvg}<span class="lod-fac-name font-royal text-[8.5px] font-black text-[#78350f] leading-none">${tile.name}</span>`;
          }
        } else if (forkFlag) {
          borderCls = 'tile-fork-border shadow-xs';
        }

        const reachStep = reachMap.get(idx);
        let reachCls = '';
        let reachBadge = '';
        if (isRedHareChoice && idx === pF.pos) {
          reachCls = 'tile-redhare-curr';
          reachBadge = `<span class="absolute -top-2 -left-1 px-1 rounded bg-[#d97706] text-white text-[7px] font-black leading-tight shadow z-20">현재</span>`;
        } else if (isRedHareChoice && redHareNextSet.has(idx)) {
          reachCls = 'tile-redhare-next';
          reachBadge = `<span class="absolute -top-2 -right-1 px-1 rounded bg-[#166534] text-white text-[7px] font-black leading-tight shadow z-20">🐎+1칸</span>`;
        } else if (reachStep !== undefined) {
          if (reachStep <= 6) {
            reachCls = 'tile-reach-glow';
            reachBadge = `<span class="absolute -top-1 -right-1 px-1 rounded bg-[#d97706] text-white text-[7px] font-black leading-tight shadow-2xs z-10">+${reachStep}</span>`;
          } else if (reachStep <= 12) {
            reachCls = 'tile-reach-far';
            reachBadge = `<span class="absolute -top-1 -right-1 px-1 rounded bg-[#92400e]/90 text-[#fff7e6] text-[7px] font-bold leading-tight shadow-2xs z-10">+${reachStep}</span>`;
          } else {
            reachCls = 'tile-reach-extra';
            reachBadge = `<span class="absolute -top-1 -right-1 px-1 rounded bg-[#166534] text-white text-[7px] font-black leading-tight shadow-2xs z-10">🐎+13</span>`;
          }
        }

        // v57: 캐릭터는 HTML 타일 내부에 생성하지 않고 전용 Canvas에서만 렌더링한다.

        const terrainTileClass = terrainInfo ? `terrain-${terrainInfo.key}` : '';
        if (terrainInfo && !forkFlag) {
          topLabel = `<span class="text-[7px] text-[#5c4d3c] font-black leading-none">${idx + 1} ${terrainInfo.icon}</span>`;
        }
        const worldRoadClass = tile.type === 'road' ? 'worldmap-road-cell' : '';
        el.className = `map-tile rounded-md border flex flex-col items-center justify-between p-0.5 text-center relative cursor-pointer transition-colors ${borderCls} ${terrainTileClass} ${worldRoadClass} ${reachCls}`;
        // v36: 도시 외곽 장식은 별도 오버레이로 그리지 않는다.
        // 지형의 질감은 terrain-* 배경 타일에 통합해 도로 위 장식 겹침을 방지한다.
        el.innerHTML = `
          ${reachBadge}
          ${topLabel}
          ${midLabel}
          ${botLabel}
        `;
      });
      renderMinimap();
      renderCharacterCanvas();
      // 모바일 브라우저의 첫 레이아웃/타일 배치가 끝난 뒤 앵커를 한 번 더 측정한다.
      requestAnimationFrame(() => renderCharacterCanvas());
    }

    function updateCenterStatus(title, sub, diceDisplay = null, isDouble = false) {
      const activeKey = state.turnOrder[state.turnIndex];
      const meta = FACTIONS_META[activeKey];
      const badge = document.getElementById('center-turn-badge');
      badge.innerText = `${meta.name} (${meta.lord}) 차례`;
      badge.className = `px-3 py-0.5 rounded-full bg-[#f6efe2] border border-[#c5a059] ${meta.text} text-[11px] font-black tracking-wide mb-1.5`;

      document.getElementById('center-status-title').innerText = title;
      document.getElementById('center-status-sub').innerText = sub;

      const diceBox = document.getElementById('center-dice-box');
      const diceText = document.getElementById('center-dice-text');
      const doubleBadge = document.getElementById('center-double-badge');
      if (diceDisplay !== null) {
        diceText.innerText = typeof diceDisplay === 'string' ? diceDisplay : `🎲 ${diceDisplay}`;
        if (isDouble) {
          doubleBadge.classList.remove('hidden');
          diceBox.classList.add('border-[#991b1b]', 'bg-[#fef2f2]');
        } else {
          doubleBadge.classList.add('hidden');
          diceBox.classList.remove('border-[#991b1b]', 'bg-[#fef2f2]');
        }
        diceBox.classList.remove('hidden');
      } else {
        diceBox.classList.add('hidden');
        doubleBadge.classList.add('hidden');
      }
    }

    function addLog(htmlMsg, colorCls = 'text-[#2d2218]', factionTag = null) {
      let dotHtml = '';
      if (factionTag === 'SHU') {
        dotHtml = '<span class="inline-block w-1.5 h-1.5 rounded-full bg-[#166534] mr-1 align-middle"></span>';
      } else if (factionTag === 'WEI') {
        dotHtml = '<span class="inline-block w-1.5 h-1.5 rounded-full bg-[#1e40af] mr-1 align-middle"></span>';
      } else if (factionTag === 'WU') {
        dotHtml = '<span class="inline-block w-1.5 h-1.5 rounded-full bg-[#991b1b] mr-1 align-middle"></span>';
      }

      const entryHtml = `${dotHtml}<span class="text-[#8c7a64] font-semibold">[${state.day}일]</span> ${htmlMsg}`;
      state.logHistory.push({ html: entryHtml, cls: colorCls });
      if (state.logHistory.length > 40) {
        state.logHistory.shift();
      }

      const box = document.getElementById('battle-log-box');
      const div = document.createElement('div');
      div.className = colorCls;
      div.innerHTML = entryHtml;
      box.appendChild(div);
      box.scrollTop = box.scrollHeight;
    }

    function openChronicleModal() {
      SoundFX.click();
      const listHtml = state.logHistory.length > 0
        ? [...state.logHistory].reverse().map(item => `
            <div class="p-2 rounded-lg bg-[#fffdf8] border border-[#cbb99b] text-[11px] leading-relaxed ${item.cls}">
              ${item.html}
            </div>
          `).join('')
        : '<div class="text-center text-[#786550] py-6">아직 기록된 전황이 없습니다.</div>';

      openModal(
        '📜 천하쟁패 전황 연대기',
        `최근 기록 ${state.logHistory.length}건 (최신순 표시)`,
        `<div class="space-y-1.5">${listHtml}</div>`,
        [
          {
            label: '닫기',
            cls: 'bg-[#e7dcc4] hover:bg-[#d8c9ab] text-[#2d2218] border border-[#c5a059] font-bold',
            action: () => closeModal()
          }
        ]
      );
    }

    /* ============================================================================
       7. 핵심 계산 · 장수 공훈/레벨업 · 연패 구제 · 상태 검증 엔진
       ============================================================================ */
    function getWeaponBonus(weaponId) {
      if (!weaponId) return 0;
      const w = WEAPON_CATALOG.find(item => item.id === weaponId);
      return w ? w.strBonus : 0;
    }

    function getWeaponName(weaponId) {
      if (!weaponId) return '없음';
      const w = WEAPON_CATALOG.find(item => item.id === weaponId);
      return w ? w.name : '없음';
    }

    // v26: 장수 고유 전투 특성. 기존 능력치와 무기 체계를 유지하면서 소폭의 개성을 부여합니다.
    function getGeneralCombatTrait(gen) {
      if (!gen) return { name: '일반', bonus: 0, desc: '특화 없음' };
      const traits = {
        g_guanyu: ['무신의 위압', 4, '강력한 일기토 특화'],
        g_zhangfei: ['맹장 돌격', 4, '공격적인 근접전 특화'],
        g_zhaoyun: ['용맹한 수호', 3, '안정적인 결투 능력'],
        g_machao: ['서량 철기', 3, '기동전과 돌파 특화'],
        g_huangzhong: ['백발의 명궁', 3, '노련한 전투 감각'],
        g_zhangliao: ['위나라 선봉', 4, '공격과 방어의 균형'],
        g_xuchu: ['호위 맹장', 4, '무력 중심의 결투 특화'],
        g_xiahoudun: ['불굴의 맹장', 3, '공격적인 결투 특화'],
        g_ganning: ['금범 수군', 3, '기습적인 전투 특화'],
        g_huanggai: ['노장의 투혼', 3, '수비전과 역습 특화'],
        g_dianwei: ['고대의 악래', 4, '압도적인 근접전 특화'],
        g_lvbu: ['천하무쌍', 5, '최상급 일기토 특화'],
        g_zhouyu: ['화공 지휘', 2, '지략을 활용한 전투'],
        g_lumeng: ['전략적 통솔', 2, '전술적 대응'],
        g_jiangwei: ['문무겸비', 2, '균형 잡힌 전투 능력']
      };
      const t = traits[gen.id];
      if (t) return { name: t[0], bonus: t[1], desc: t[2] };
      const int = Number(gen.int) || 0;
      if (int >= 95) return { name: '책략가', bonus: 2, desc: '높은 지력으로 전투 흐름을 읽음' };
      if (int >= 85) return { name: '전술가', bonus: 1, desc: '전술적 판단에 강점' };
      return { name: '용장', bonus: 0, desc: '기본 전투 능력' };
    }

    // v26: 군주 고유 능력. 15일마다 한 번 사용할 수 있으며, 전투 버프는 다음 공성전에서 소모됩니다.
    const LORD_ABILITY_CATALOG = {
      SHU: { name: '인의의 격려', icon: '🌿', title: '유비 · 인덕', desc: '아군 생존 장수 전원의 체력을 10 회복하고 충성도를 10 올립니다.', effect: 'heal_loyalty' },
      WEI: { name: '간웅의 군령', icon: '🐉', title: '조조 · 간웅', desc: '다음 공성전에서 공격력이 20% 상승합니다.', effect: 'attack_buff' },
      WU:  { name: '강동 수성', icon: '🛡️', title: '손권 · 강동의 지배자', desc: '다음 방어 공성전에서 방어력이 20% 상승합니다.', effect: 'defense_buff' }
    };

    function getLordAbilityInfo(factionKey) {
      return LORD_ABILITY_CATALOG[factionKey] || LORD_ABILITY_CATALOG.SHU;
    }

    function canUseLordAbility(factionKey) {
      const f = state.factions && state.factions[factionKey];
      if (!f || f.eliminated) return false;
      const usedDay = Number.isFinite(Number(f.lordAbilityUsedDay)) ? Number(f.lordAbilityUsedDay) : -999;
      return state.day - usedDay >= 15;
    }

    function getLordAbilityCooldownText(factionKey) {
      const f = state.factions && state.factions[factionKey];
      if (!f) return '사용 불가';
      if (canUseLordAbility(factionKey)) return '준비 완료';
      const usedDay = Number.isFinite(Number(f.lordAbilityUsedDay)) ? Number(f.lordAbilityUsedDay) : -999;
      return `재사용 D-${Math.max(0, 15 - (state.day - usedDay))}`;
    }

    function activateLordAbility(factionKey, isAI = false) {
      const f = state.factions && state.factions[factionKey];
      if (!f || !canUseLordAbility(factionKey)) return false;
      const ability = getLordAbilityInfo(factionKey);
      f.lordAbilityUsedDay = state.day;

      if (ability.effect === 'heal_loyalty') {
        let healed = 0;
        let loyaltyRaised = 0;
        state.generals.forEach(gen => {
          if (gen.faction !== factionKey || gen.hp <= 0) return;
          const before = gen.hp;
          gen.hp = Math.min(gen.maxHp, gen.hp + 10);
          healed += gen.hp - before;
          if (!gen.isLord) {
            const old = Math.max(0, Math.min(100, Number(gen.loyalty ?? 80)));
            const next = Math.min(100, old + 10);
            loyaltyRaised += next - old;
            gen.loyalty = next;
          }
        });
        addLog(`🌿 <b>[${ability.name}]</b> ${FACTIONS_META[factionKey].name}의 생존 장수들이 체력 ${healed} 회복, 충성도 총 +${loyaltyRaised} 상승했습니다.`, 'text-[#166534] font-bold', factionKey);
      } else if (ability.effect === 'attack_buff') {
        f.lordAttackBuff = Math.max(Number(f.lordAttackBuff) || 0, 0.20);
        addLog(`🐉 <b>[${ability.name}]</b> ${FACTIONS_META[factionKey].name}의 다음 공성전 공격력이 20% 상승합니다!`, 'text-[#1e40af] font-bold', factionKey);
      } else if (ability.effect === 'defense_buff') {
        f.lordDefenseBuff = Math.max(Number(f.lordDefenseBuff) || 0, 0.20);
        addLog(`🛡️ <b>[${ability.name}]</b> ${FACTIONS_META[factionKey].name}의 다음 방어 공성전 방어력이 20% 상승합니다!`, 'text-[#991b1b] font-bold', factionKey);
      }
      if (!isAI) {
        SoundFX.win();
        renderAll();
        closeModal();
      }
      return true;
    }

    function openLordAbilityModal() {
      const pKey = state.playerFaction;
      const pF = state.factions[pKey];
      if (!pF || state.phase !== 'IDLE' || state.turnOrder[state.turnIndex] !== pKey) return;
      const ability = getLordAbilityInfo(pKey);
      const ready = canUseLordAbility(pKey);
      const body = `
        <div class="p-3 rounded-xl bg-[#fef3c7] border border-[#c5a059]/60 space-y-2">
          <div class="text-center text-3xl">${ability.icon}</div>
          <div class="text-center font-royal font-black text-lg text-[#78350f]">${ability.title}</div>
          <div class="text-center text-sm font-black text-[#92400e]">${ability.name}</div>
          <p class="text-xs text-center text-[#5c4d3c] leading-relaxed">${ability.desc}</p>
          <div class="text-center text-[11px] font-bold ${ready ? 'text-[#166534]' : 'text-[#991b1b]'}">${getLordAbilityCooldownText(pKey)} · 15일마다 사용 가능</div>
        </div>
        <p class="text-[10px] text-[#786550] mt-2 text-center">군주 고유 책략은 턴을 소비하지 않습니다. 전투 강화 효과는 다음 해당 공성전에서 적용됩니다.</p>
      `;
      openModal('군주 고유 책략', '군주의 통솔력으로 세력 전체에 특별한 명령을 내립니다.', body, [
        { label: '닫기', cls: 'bg-[#e7dcc4] text-[#3a2e23] font-bold', action: () => closeModal() },
        { label: '책략 발동', cls: 'imperial-seal-btn font-bold', disabled: !ready, action: () => activateLordAbility(pKey, false) }
      ]);
    }

    function tryActivateAILordAbility(factionKey) {
      if (factionKey === state.playerFaction || !canUseLordAbility(factionKey)) return;
      // AI는 상황에 맞춰 자동 발동합니다. 공격·수비 버프는 다음 해당 공성전까지 보존됩니다.
      if (factionKey === 'SHU') {
        const injured = state.generals.filter(g => g.faction === factionKey && g.hp > 0 && (g.hp < g.maxHp || (!g.isLord && Number(g.loyalty ?? 80) < 95))).length;
        if (injured >= 2) activateLordAbility(factionKey, true);
      } else if (factionKey === 'WEI') {
        const enemyCities = state.cities.filter(c => c.owner && c.owner !== factionKey).length;
        if (enemyCities > 0) activateLordAbility(factionKey, true);
      } else if (factionKey === 'WU') {
        const ownedCities = state.cities.filter(c => c.owner === factionKey);
        if (ownedCities.length > 0) activateLordAbility(factionKey, true);
      }
    }

    function getFactionBattleDoctrine(factionKey) {
      // 군주별 고유 전투 교리: 전투력에 최대 5% 내외의 보정만 적용합니다.
      const doctrine = {
        SHU: { name: '인의와 협공', attack: 1.02, defense: 1.03 },
        WEI: { name: '정예 공세', attack: 1.05, defense: 1.00 },
        WU:  { name: '강동 수성', attack: 0.99, defense: 1.05 }
      };
      return doctrine[factionKey] || { name: '기본 전술', attack: 1, defense: 1 };
    }

    function getEffectiveStrength(gen) {
      const wBonus = getWeaponBonus(gen.weapon);
      const hpFactor = 0.75 + (gen.hp / Math.max(1, gen.maxHp)) * 0.25;
      const traitBonus = getGeneralCombatTrait(gen).bonus;
      // 지력 90 이상은 전투 흐름 판단에 소폭 유리, 낮은 지력은 불이익을 주지 않습니다.
      const tacticalBonus = (Number(gen.int) >= 90) ? 2 : 0;
      const bondBonus = getGeneralBondBonus(gen);
      return Math.max(1, Math.round((gen.str + wBonus + traitBonus + tacticalBonus + bondBonus) * hpFactor));
    }

    function getStrategistInfo(factionKey) {
      const alive = state.generals.filter(g => g.faction === factionKey && g.hp > 0);
      const f = state.factions[factionKey];
      const artOfWarBonus = ((f && f.treasures.includes('t_artwar')) ? 0.20 : 0) + ((f && Array.isArray(f.replicas) && f.replicas.includes('r_artwar') && Math.random() < 0.65) ? 0.12 : 0);

      if (alive.length === 0) {
        return { gen: null, name: '없음', int: 50, mult: 1.0 + artOfWarBonus };
      }
      let best = alive[0];
      for (const g of alive) {
        if (g.int > best.int) best = g;
      }
      const mult = Math.max(1.0, 1.0 + (best.int - 50) * 0.01) + artOfWarBonus;
      return { gen: best, name: best.name, int: best.int, mult };
    }

    function grantGeneralExp(gen, expGain) {
      if (!gen || gen.hp <= 0 || !gen.faction) return;
      gen.exp += expGain;
      let leveled = false;
      while (gen.exp >= gen.level * 100 && gen.level < 10) {
        gen.exp -= gen.level * 100;
        gen.level += 1;
        leveled = true;
        if (gen.str >= gen.int) {
          gen.str += 2;
          gen.int += 1;
        } else {
          gen.int += 2;
          gen.str += 1;
        }
        gen.maxHp += 5;
        gen.hp = Math.min(gen.maxHp, gen.hp + 15);
      }
      if (leveled) {
        SoundFX.levelup();
        const fName = FACTIONS_META[gen.faction]?.name || '';
        addLog(`⭐ <b>[장수 승급!]</b> ${fName} <b>${gen.name}</b> 장수가 <b>Lv.${gen.level}</b>로 승급! (무력 ${gen.str} · 지력 ${gen.int} · 최대체력 ${gen.maxHp})`, 'text-[#b8862d] font-bold', gen.faction);
      }
    }

    function recordBattleOutcome(factionKey, didWin) {
      const f = state.factions[factionKey];
      if (!f || f.eliminated) return;
      if (didWin) {
        f.lossStreak = 0;
      } else {
        f.lossStreak = (f.lossStreak || 0) + 1;
        if (f.lossStreak >= 2) {
          const reliefGold = 800 + Math.min(1200, (f.lossStreak - 2) * 400);
          f.gold += reliefGold;
          const meta = FACTIONS_META[factionKey];
          addLog(`🕊️ <b>[연패 구제 수당]</b> ${f.lossStreak}연패를 겪은 ${meta.name}에 백성과 후방 호족의 위문 군자금 <b>+${reliefGold.toLocaleString()}냥</b>이 지원되었습니다!`, 'text-[#1e40af] font-bold', factionKey);
        }
      }
    }

    function calculateToll(city) {
      recalcCityGrade(city);
      const grade = Math.max(1, Math.min(5, Number(city.level) || 1));
      // 기본 성 등급(★1~★5) 통행료: 최소 100냥 ~ 최대 5,000냥
      const gradeTollMap = {
        1: 100,
        2: 600,
        3: 1500,
        4: 3000,
        5: 5000
      };
      const baseToll = Math.max(100, Math.min(5000, gradeTollMap[grade] !== undefined ? gradeTollMap[grade] : 100));
      // 천하관문 건설 시 최대 통행료(5,000냥) 포함 등급 통행료에 +35% 증액 적용 (★5 기준 6,750냥)
      if (city.buildingId === 'b_tollgate') {
        return Math.round(baseToll * 1.35);
      }
      return baseToll;
    }

    // v26: 장수 관계·충성도 시스템. 관계 점수는 -100(숙적)~100(의형제급)입니다.
    const GENERAL_RELATION_PRESETS = {
      'g_guanyu|g_zhangfei': 92,
      'g_guanyu|g_zhaoyun': 48,
      'g_zhangfei|g_zhaoyun': 42,
      'g_caocao|g_guojia': 88,
      'g_zhouyu|g_lumeng': 82,
      'g_ganning|g_huanggai': 38,
      'g_guanyu|g_zhangliao': -82,
      'g_zhangfei|g_lvbu': -88,
      'g_zhaoyun|g_xuchu': -48,
      'g_caocao|g_lvbu': -72
    };

    function getGeneralRelationship(a, b) {
      if (!a || !b || a.id === b.id) return 0;
      const direct = a.relationships && a.relationships[b.id];
      const reverse = b.relationships && b.relationships[a.id];
      if (Number.isFinite(Number(direct))) return Math.max(-100, Math.min(100, Number(direct)));
      if (Number.isFinite(Number(reverse))) return Math.max(-100, Math.min(100, Number(reverse)));
      const key = [a.id, b.id].sort().join('|');
      return GENERAL_RELATION_PRESETS[key] || 0;
    }

    function changeGeneralRelationship(a, b, delta) {
      if (!a || !b || a.id === b.id) return;
      if (!a.relationships || typeof a.relationships !== 'object') a.relationships = {};
      if (!b.relationships || typeof b.relationships !== 'object') b.relationships = {};
      const next = Math.max(-100, Math.min(100, getGeneralRelationship(a, b) + delta));
      a.relationships[b.id] = next;
      b.relationships[a.id] = next;
    }

    function getGeneralRelationshipLabel(score) {
      if (score >= 80) return '의형제급';
      if (score >= 50) return '절친';
      if (score >= 20) return '우호';
      if (score <= -80) return '숙적';
      if (score <= -50) return '철천지원수';
      if (score <= -20) return '불화';
      return '보통';
    }

    function processGeneralLoyalty() {
      ['SHU', 'WEI', 'WU'].forEach(fKey => {
        const faction = state.factions[fKey];
        if (!faction || faction.eliminated) return;
        const members = state.generals.filter(g => g.faction === fKey && g.hp > 0 && !g.isLord);
        members.forEach(gen => {
          const old = Math.max(0, Math.min(100, Number(gen.loyalty ?? 80)));
          const change = (faction.gold < 2500 || faction.troops < 2500) ? -2 : 1;
          gen.loyalty = Math.max(0, Math.min(100, old + change));
          if (gen.loyalty <= 12 && (faction.gold < 1500 || faction.troops < 1500) && Math.random() < 0.06) {
            const target = ['SHU', 'WEI', 'WU'].filter(k => k !== fKey && state.factions[k] && !state.factions[k].eliminated)
              .sort((a, b) => (state.factions[b].gold + state.factions[b].troops) - (state.factions[a].gold + state.factions[a].troops))[0];
            if (target) {
              gen.faction = target;
              gen.loyalty = 45;
              addLog(`💔 <b>[장수 이탈]</b> 충성도가 바닥난 <b>${gen.name}</b>이(가) ${FACTIONS_META[fKey].name}을 떠나 ${FACTIONS_META[target].name}에 귀순했습니다!`, 'text-[#991b1b] font-bold', target);
            }
          }
        });
      });
    }

    function getGeneralBondBonus(gen) {
      if (!gen || !gen.faction) return 0;
      const allies = state.generals.filter(other => other.id !== gen.id && other.faction === gen.faction && other.hp > 0);
      const bestBond = allies.reduce((best, other) => Math.max(best, getGeneralRelationship(gen, other)), 0);
      return bestBond >= 80 ? 2 : bestBond >= 50 ? 1 : 0;
    }

    function calculateWinRate(myGen, enemyGen, factionKey) {
      const f = state.factions[factionKey];
      const buff = f && f.moraleBuff ? 6 : 0;
      const rivalry = getGeneralRelationship(myGen, enemyGen) <= -70 ? 3 : 0;
      const myEff = getEffectiveStrength(myGen) + buff + rivalry;
      const enEff = getEffectiveStrength(enemyGen);
      const diff = myEff - enEff;

      if (diff >= 1) {
        return Math.min(99, 95 + Math.floor(diff / 4));
      } else if (diff === 0) {
        return 50;
      } else {
        return Math.max(5, 45 + diff * 3);
      }
    }

    function getZonePartLabel(tile) {
      if (!tile || !tile.zonePart) return '본영';
      if (tile.zonePart === 'prev') return '성문 앞';
      if (tile.zonePart === 'next') return '성문 뒤';
      return '본영';
    }

    function tryPayCityToll(payerKey, city) {
      const payerF = state.factions[payerKey];
      const toll = calculateToll(city);
      if (!payerF || payerF.gold < toll) {
        return false;
      }
      payerF.gold -= toll;
      city.gold += toll;
      recalcCityGrade(city);
      return true;
    }

    /* 천하 성지 전체 발전도(초기 총합 약 91,150 기준)에 따른 유기적 스케일링 지수 계산 */
    function getWorldEconomyMetrics() {
      const initialBaseline = 91150;
      let totalCityResources = 0;
      let ownedCityCount = 0;
      let totalCityLevel = 0;

      if (Array.isArray(state.cities) && state.cities.length > 0) {
        state.cities.forEach(c => {
          totalCityResources += (c.gold || 0) + (c.troops || 0);
          totalCityLevel += (c.level || 1);
          if (c.owner) ownedCityCount += 1;
        });
      } else {
        totalCityResources = initialBaseline;
        totalCityLevel = 25;
        ownedCityCount = 3;
      }

      const rawRatio = totalCityResources / initialBaseline;
      const growthScale = Math.max(0.85, Math.min(4.8, rawRatio));

      // 미니게임 기본 상금: 초반(scale ~1.0) 약 1,200~1,500 -> 중반 2,500~4,000 -> 후반 최대 8,000
      const baseMiniPrize = Math.min(8000, Math.max(1200, Math.round((1350 * growthScale) / 100) * 100));
      const midMiniPrize = Math.max(600, Math.round((baseMiniPrize * 0.55) / 100) * 100);
      const bothMiniPrize = Math.max(800, Math.round((baseMiniPrize * 0.65) / 100) * 100);
      const consolationPrize = Math.max(200, Math.round((baseMiniPrize * 0.15) / 50) * 50);

      // 일기토 투항 최대 상한선: 초반(scale ~1.0) 약 450명 -> 중반 1,200~2,000명 -> 후반 최대 3,500명
      const duelSurrenderCap = Math.min(3500, Math.max(400, Math.round((450 * growthScale) / 50) * 50));
      // 소규모 잔여 병력 전원 투항 기준치 (초반 400명 -> 후반 최대 1,500명)
      const smallPoolThreshold = Math.min(1500, Math.max(400, Math.round((400 * growthScale) / 50) * 50));

      return {
        totalCityResources,
        ownedCityCount,
        totalCityLevel,
        growthScale,
        baseMiniPrize,
        midMiniPrize,
        bothMiniPrize,
        consolationPrize,
        duelSurrenderCap,
        smallPoolThreshold
      };
    }

    function calculateDuelSurrenderAmount(poolTroops) {
      if (poolTroops <= 0) return 0;
      const { duelSurrenderCap } = getWorldEconomyMetrics();
      // 병력 규모에 관계없이 동일한 확률 규칙으로 투항 최대 병력 산출 후 Math.min(성 주둔 병사, 확률 산출 투항 병력) 적용
      const roll = Math.random();
      let probMaxSurrender = 0;
      if (roll < 0.20) {
        // 20% 확률: 대거 투항 (최대 상한선 전액)
        probMaxSurrender = duelSurrenderCap;
      } else if (roll < 0.65) {
        // 45% 확률: 중규모 투항 (최대 상한선의 45% ~ 75%)
        const midRate = 0.45 + Math.random() * 0.30;
        probMaxSurrender = Math.max(150, Math.round(duelSurrenderCap * midRate));
      } else {
        // 35% 확률: 소규모 투항 (최대 상한선의 20% ~ 45%)
        const lowRate = 0.20 + Math.random() * 0.25;
        probMaxSurrender = Math.max(100, Math.round(duelSurrenderCap * lowRate));
      }
      return Math.max(1, Math.min(poolTroops, probMaxSurrender));
    }

    function previewDuelSurrenderMax(poolTroops) {
      if (poolTroops <= 0) return 0;
      const { duelSurrenderCap } = getWorldEconomyMetrics();
      return Math.min(poolTroops, duelSurrenderCap);
    }

    function transferDuelTroops(arrivingKey, city, arrivingWon) {
      const arrivingF = state.factions[arrivingKey];
      if (!arrivingF || !city) return 0;

      if (arrivingWon) {
        const actualTransfer = calculateDuelSurrenderAmount(city.troops);
        city.troops -= actualTransfer;
        arrivingF.troops += actualTransfer;
        recalcCityGrade(city);
        return actualTransfer;
      } else {
        const actualTransfer = calculateDuelSurrenderAmount(arrivingF.troops);
        arrivingF.troops -= actualTransfer;
        city.troops += actualTransfer;
        recalcCityGrade(city);
        return actualTransfer;
      }
    }

    function tryCollectPassByTax(factionKey, tileIdx) {
      const tile = state.tiles[tileIdx];
      if (!tile || tile.type !== 'city' || tile.zonePart !== 'core') return;

      const city = getCityByTile(tile);
      if (!city || city.owner !== factionKey) return;

      if (state.day - city.lastTaxDay < 30) return;

      const f = state.factions[factionKey];
      const meta = FACTIONS_META[factionKey];
      const taxInfo = previewPassByTax(city, factionKey, true);

      city.lastTaxDay = state.day;
      f.gold += taxInfo.totalGain;

      SoundFX.coin();
      spawnFloatingEffect(tileIdx, `+${taxInfo.totalGain.toLocaleString()}냥`, 'gold');
      addLog(`🪙 <b>[통과 징수]</b> ${meta.name} 군주가 아군 <b>[${city.name} ★${city.level}]</b> 본영을 지나며 세금 <b>+${taxInfo.totalGain.toLocaleString()}냥</b>을 징수했습니다! (성지 금고 보존 · 30일 주기)`, 'text-[#b8862d] font-bold', factionKey);
    }

    function inspectTile(idx) {
      const tile = state.tiles[idx];
      if (!tile) return;
      const edges = getAllNeighbors(idx);
      const forkDesc = edges.length >= 3
        ? `🔀 양방향 갈림길 (${edges.map(e => e.label).join(' / ')})`
        : '';

      if (tile.type === 'road') {
        addLog(`📍 [${idx + 1}번 ${tile.name}] ${forkDesc || '중원을 잇는 행군로입니다. 도착 시 돌발 이벤트 및 미니게임이 발생할 수 있습니다.'}`, 'text-[#6b5b4b]');
        return;
      }
      if (tile.type === 'facility') {
        addLog(`📍 [${tile.name}] 특수 시설입니다. ${forkDesc}`, 'text-[#b8862d] font-bold');
        return;
      }

      const city = getCityByTile(tile);
      if (!city) return;

      const info = getCityGrowthInfo(city);
      const toll = calculateToll(city);
      const taxPreview = previewPassByTax(city, city.owner || state.playerFaction);
      const ownerMeta = city.owner ? FACTIONS_META[city.owner] : null;
      const ownerBadge = ownerMeta
        ? `<span class="px-2 py-0.5 rounded ${ownerMeta.badge} text-white font-black text-[11px]">${ownerMeta.name} (${ownerMeta.lord})</span>`
        : `<span class="px-2 py-0.5 rounded bg-[#786550] text-white font-bold text-[11px]">중립 (무주지)</span>`;

      const scaleLabel = city.span === 3
        ? `<span class="text-[#b8862d] font-black">큰 성 · 거대 도시 (3칸 구역 · 기본 성장률 4%)</span>`
        : `<span class="text-[#3a2e23] font-bold">작은 성 · 일반 성지 (2칸 구역 · 기본 성장률 2%)</span>`;

      const nextUpgradeText = info.nextThreshold
        ? `${info.totalResources.toLocaleString()} / ${info.nextThreshold.toLocaleString()} (★${city.level + 1} 승급까지 ${(info.nextThreshold - info.totalResources).toLocaleString()} 남음)`
        : `${info.totalResources.toLocaleString()} (최고 ★5등급 달성)`;

      const daysSinceTax = state.day - city.lastTaxDay;
      const taxCooldownText = daysSinceTax >= 30
        ? `<span class="text-[#166534] font-black">징수 가능 (약 +${taxPreview.totalGain.toLocaleString()}냥 · 성 금고 보존)</span>`
        : `<span class="text-[#786550] font-bold">${30 - daysSinceTax}일 후 징수 가능 (약 +${taxPreview.totalGain.toLocaleString()}냥)</span>`;

      openModal(
        `성지 정보 · ${city.name} (★${city.level})`,
        `${getZonePartLabel(tile)} · ${city.isCapital ? '진영 본진' : '전략 거점'} ${forkDesc ? '· 🔀 갈림길' : ''}`,
        `
          <div class="space-y-2.5">
            <div class="p-3 rounded-xl bg-[#f6efe2] border border-[#cbb99b] space-y-2">
              <div class="flex justify-between items-center">
                <span class="text-[#6b5b4b]">소유 세력</span>
                ${ownerBadge}
              </div>
              <div class="flex justify-between items-center">
                <span class="text-[#6b5b4b]">성지 규모</span>
                ${scaleLabel}
              </div>
              <div class="flex justify-between items-center">
                <span class="text-[#6b5b4b]">현재 등급</span>
                <b class="text-[#b8862d] text-sm">★${city.level}등급</b>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-[#6b5b4b]">적용 성장률</span>
                <b class="text-[#166534] text-sm">15일당 +${info.totalRate}% <span class="text-[11px] font-normal text-[#5c4d3c]">(기본 ${info.baseRate}% + 등급 ${info.gradeBonus}%)</span></b>
              </div>
            </div>

            <div class="p-3 rounded-xl bg-[#fffdf8] border border-[#cbb99b] space-y-1.5">
              <div class="flex justify-between">
                <span class="text-[#6b5b4b]">주둔 병사</span>
                <b class="text-[#166534]">${city.troops.toLocaleString()}명</b>
              </div>
              <div class="flex justify-between">
                <span class="text-[#6b5b4b]">성지 금고</span>
                <b class="text-[#b8862d]">${city.gold.toLocaleString()}냥</b>
              </div>
              <div class="flex justify-between">
                <span class="text-[#6b5b4b]">본영 통과 징수 (30일 주기)</span>
                <div>${taxCooldownText}</div>
              </div>
              <div class="flex justify-between border-t border-[#e5d8bf] pt-1.5 mt-1.5">
                <span class="text-[#6b5b4b]">적군 진입 시 통행료</span>
                <b class="text-[#991b1b]">${toll.toLocaleString()}냥</b>
              </div>
            </div>

            ${forkDesc ? `<div class="p-2.5 rounded-xl bg-[#faf5ff] border border-[#9333ea]/40 text-[11px] text-[#6b21a8] font-bold">${forkDesc}</div>` : ''}

            <div class="p-2.5 rounded-xl bg-[#fef3c7]/70 border border-[#c5a059]/40 text-[11px] text-[#78350f]">
              <div class="font-bold mb-0.5">누적 자원(금화+병사) 승급 현황</div>
              <div>${nextUpgradeText}</div>
            </div>
          </div>
        ` + (() => {
          const curB = getCityBuildingObj(city);
          const pF = state.factions[state.playerFaction];
          if (curB) {
            return `
              <div class="p-3 rounded-xl bg-[#fef3c7]/80 border border-[#c5a059] space-y-1 mt-2.5">
                <div class="flex items-center justify-between">
                  <span class="font-royal font-black text-xs text-[#78350f]">${curB.icon} 전용 건물: ${curB.name}</span>
                  <span class="px-2 py-0.5 rounded bg-[#166534] text-white text-[9px] font-black">${curB.effectTag}</span>
                </div>
                <p class="text-[10px] text-[#4a3f35]">${curB.desc}</p>
              </div>
            `;
          }
          if (city.owner === state.playerFaction && city.level >= 3 && pF) {
            const rows = CITY_BUILDING_CATALOG.map(b => {
              const ok = pF.gold >= b.cost;
              return `
                <div class="p-2 rounded-lg bg-white border border-[#c5a059]/70 flex items-center justify-between gap-2">
                  <div class="min-w-0">
                    <div class="text-[11px] font-black text-[#2d2218]">${b.icon} ${b.name} <span class="text-[10px] text-[#166534]">(${b.effectTag})</span></div>
                    <div class="text-[10px] text-[#5c4d3c] truncate">${b.desc}</div>
                  </div>
                  <button type="button" onclick="buildCitySpecialBuilding('${city.id}', '${b.id}', false)" ${ok ? '' : 'disabled'} class="px-2 py-1 rounded text-[10px] font-black shrink-0 ${ok ? 'imperial-seal-btn' : 'bg-[#e2d8c3] text-[#9c8c74] cursor-not-allowed'}">
                    ${b.cost.toLocaleString()}냥
                  </button>
                </div>
              `;
            }).join('');
            return `
              <div class="p-2.5 rounded-xl bg-[#fef3c7]/70 border border-[#c5a059] space-y-1.5 mt-2.5">
                <div class="text-[11px] font-royal font-black text-[#92400e]">🏗️ 성지 전용 건물 건설 (★3 해금)</div>
                ${rows}
              </div>
            `;
          }
          return `
            <div class="p-2.5 rounded-xl bg-[#f6efe2] border border-[#cbb99b] text-[10px] text-[#6b5b4b] mt-2.5">
              🔒 전용 건물: ★3등급 달성 시 아군 영지에서 1개 건설 가능 (${city.level >= 3 ? '★3 해금됨' : `현재 ★${city.level}등급`})
            </div>
          `;
        })(),
        [
          {
            label: '닫기',
            cls: 'bg-[#e7dcc4] hover:bg-[#d8c9ab] text-[#2d2218] border border-[#c5a059] font-bold',
            action: () => closeModal()
          }
        ]
      );
    }

    /* ============================================================================
       8. 턴 진행, 행군 책략, 2주사위 더블 굴리기 및 갈림길 분기 이동 애니메이션
       ============================================================================ */
    function openMarchStratagemModal() {
      if (state.phase !== 'IDLE' || state.turnOrder[state.turnIndex] !== state.playerFaction) return;
      SoundFX.click();
      const pF = state.factions[state.playerFaction];
      const hasPick = pF.stratagems.includes('march_pick') && isItemToggleOn('march_pick');
      const hasTwin = pF.stratagems.includes('march_twin') && isItemToggleOn('march_twin');

      let html = '<div class="space-y-3">';
      if (hasPick) {
        html += `
          <div class="p-3 rounded-xl bg-[#eff6ff] border border-[#1e40af]/40 space-y-2">
            <div class="font-royal font-black text-sm text-[#1e40af]">⚡ 신속 행군 (1~12칸 거리 지정)</div>
            <p class="text-[11px] text-[#3a2e23]">원하는 이동 칸수를 선택하면 주사위 대신 해당 거리만큼 정확히 이동합니다.</p>
            <div class="grid grid-cols-6 gap-1.5 pt-1">
              ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => `
                <button type="button" onclick="executeMarchStratagem('march_pick', ${n})" class="py-2 rounded-lg bg-[#1e40af] hover:bg-[#1e3a8a] text-white font-black text-xs active:scale-95">${n}칸</button>
              `).join('')}
            </div>
          </div>
        `;
      }
      if (hasTwin) {
        html += `
          <div class="p-3 rounded-xl bg-[#f0fdf4] border border-[#166534]/40 flex items-center justify-between gap-2">
            <div>
              <div class="font-royal font-black text-sm text-[#166534]">🐎 천리마 질주 (주사위 3개 합산)</div>
              <p class="text-[11px] text-[#3a2e23] mt-0.5">주사위 3개를 굴려 합산 거리(3~18칸)만큼 초고속 돌파합니다.</p>
            </div>
            <button type="button" onclick="executeMarchStratagem('march_twin', 0)" class="px-3.5 py-2.5 rounded-xl bg-[#166534] hover:bg-[#14532d] text-white font-black text-xs shrink-0 active:scale-95">발동</button>
          </div>
        `;
      }
      html += '</div>';

      openModal('행군 책략 발동', '주사위 굴리기 대신 보유 중인 행군 책략을 사용합니다.', html, [
        { label: '취소', cls: 'bg-[#e7dcc4] hover:bg-[#d8c9ab] text-[#2d2218] border border-[#c5a059] font-bold', action: () => closeModal() }
      ]);
    }

    function executeMarchStratagem(stratId, chosenSteps) {
      const pKey = state.playerFaction;
      const pF = state.factions[pKey];
      const idx = pF.stratagems.indexOf(stratId);
      if (idx === -1) return;
      pF.stratagems.splice(idx, 1);
      closeModal();

      state.hasDoubleBonus = false;
      state.phase = 'ROLLING';
      renderAll();
      SoundFX.dice();

      if (stratId === 'march_pick') {
        addLog(`⚡ <b>[신속 행군]</b> 책략을 발동하여 정확히 <b>${chosenSteps}칸</b> 전진합니다!`, 'text-[#1e40af] font-bold', pKey);
        updateCenterStatus(`${FACTIONS_META[pKey].name} 신속 행군`, `${chosenSteps}칸 지정 이동!`, `⚡ ${chosenSteps}칸`, false);
        setTimeout(() => moveTokenStepByStep(pKey, chosenSteps, false), 350);
      } else {
        const d1 = Math.floor(Math.random() * 6) + 1;
        const d2 = Math.floor(Math.random() * 6) + 1;
        const d3 = Math.floor(Math.random() * 6) + 1;
        const total = d1 + d2 + d3;
        addLog(`🐎 <b>[천리마 질주]</b> 주사위 3개(${d1}+${d2}+${d3}) 합산 <b>${total}칸</b> 초고속 행군!`, 'text-[#166534] font-bold', pKey);
        updateCenterStatus(`${FACTIONS_META[pKey].name} 천리마 질주`, `${d1} + ${d2} + ${d3} = ${total}칸 이동!`, `🎲 ${d1}+${d2}+${d3}`, false);
        setTimeout(() => moveTokenStepByStep(pKey, total, false), 350);
      }
    }

    function onRollDiceClick() {
      if (state.phase !== 'IDLE') return;
      const activeKey = state.turnOrder[state.turnIndex];
      if (activeKey !== state.playerFaction) return;      executeRollAndMove(activeKey);
    }

    function executeRollAndMove(factionKey) {
      state.phase = 'ROLLING';
      renderAll();

      const f = state.factions[factionKey];
      const meta = FACTIONS_META[factionKey];
      const d1 = Math.floor(Math.random() * 6) + 1;
      const d2 = Math.floor(Math.random() * 6) + 1;
      const total = d1 + d2;
      const isDouble = (d1 === d2);

      if (isDouble) {
        state.consecutiveDoubles += 1;

        if (state.consecutiveDoubles >= 3) {
          state.consecutiveDoubles = 0;
          state.hasDoubleBonus = false;
          SoundFX.bad();

          const fatigueLoss = f.troops > 0 ? Math.min(f.troops, Math.max(200, Math.round(f.troops * 0.05))) : 0;
          if (fatigueLoss > 0) {
            f.troops -= fatigueLoss;
          }

          updateCenterStatus(
            `${meta.name} (${meta.lord}) 3연속 더블 · 강행군 과로!`,
            `주사위 [${d1} + ${d2} = ${total}] · 3연속 더블로 추가 이동이 취소되고 강행군 피로가 발생했습니다.`,
            `🎲 ${d1} + ${d2}`,
            false
          );
          addLog(
            `⚠️ ${meta.name} (${meta.lord}) 주사위 <b>[${d1} + ${d2} = ${total}]</b> <b>3연속 더블!</b> 강행군 과로로 추가 이동 취소${fatigueLoss > 0 ? ` 및 병력 <b>-${fatigueLoss.toLocaleString()}명</b> 피로 이탈` : ''}!`,
            'text-[#991b1b] font-bold',
            factionKey
          );
          renderAll();

          setTimeout(() => {
            const hasRedHare = shouldOfferRedHareBonus(factionKey);
            moveTokenStepByStep(factionKey, total, hasRedHare);
          }, 460);
          return;
        }

        state.hasDoubleBonus = true;
        SoundFX.doubleDice();
        updateCenterStatus(
          `${meta.name} (${meta.lord}) 더블! (${state.consecutiveDoubles}연속)`,
          `주사위 [${d1} + ${d2} = ${total}] 같은 눈! 거점 행동 후 주사위를 한 번 더 굴립니다!`,
          `🎲 ${d1} + ${d2}`,
          true
        );
        addLog(
          `🎲 ${meta.name} (${meta.lord}) 주사위 <b>[${d1} + ${d2} = ${total}]</b> 🔥 <b>더블(${state.consecutiveDoubles}연속)!</b> 추가 행동권 획득!`,
          `${meta.text} font-bold`,
          factionKey
        );
      } else {
        state.consecutiveDoubles = 0;
        state.hasDoubleBonus = false;
        SoundFX.dice();
        updateCenterStatus(
          `${meta.name} (${meta.lord}) 행군`,
          `주사위 [${d1} + ${d2} = ${total}] 총 ${total}칸 전진합니다!`,
          `🎲 ${d1} + ${d2}`,
          false
        );
        addLog(
          `🎲 ${meta.name} (${meta.lord}) 주사위 <b>[${d1} + ${d2} = ${total}]</b>!`,
          `${meta.text} font-bold`,
          factionKey
        );
      }

      setTimeout(() => {
        const hasRedHare = shouldOfferRedHareBonus(factionKey);
        moveTokenStepByStep(factionKey, total, hasRedHare);
      }, 420);
    }

    // v57: 정지/이동을 하나의 Canvas 좌표계로 통합한 캐릭터 렌더러.
    let activeRoadMarch = null;
    let characterCanvas = null;
    const characterSpriteCache = {};

    function getCharacterSprite(factionKey, frameIndex = 0) {
      const faction = state.factions[factionKey];
      const facing = faction && faction.facing === 'left' ? 'left' : 'right';
      const frame = frameIndex % 8;
      const cacheKey = `${factionKey}_${facing}_${frame}`;
      if (characterSpriteCache[cacheKey]) return characterSpriteCache[cacheKey];
      if (faction) faction.walkFrame = frame;
      const holder = document.createElement('div');
      holder.innerHTML = getBoardCharacterTokenHtml(factionKey);
      const src = holder.querySelector('img')?.getAttribute('src');
      if (!src) return null;
      const img = new Image();
      // 이미지가 첫 렌더링 시점에 아직 로딩 중이어도, 로딩 완료 후 즉시
      // 정지 캐릭터를 다시 그린다. 첫 이동을 기다릴 필요가 없다.
      img.onload = () => {
        if (characterSpriteCache[cacheKey] === img) {
          requestAnimationFrame(() => renderCharacterCanvas());
        }
      };
      img.onerror = () => {
        delete characterSpriteCache[cacheKey];
      };
      characterSpriteCache[cacheKey] = img;
      img.src = src;
      return img;
    }

    function ensureCharacterCanvas() {
      const grid = document.getElementById('board-grid');
      if (!grid) return null;
      if (!characterCanvas || !characterCanvas.isConnected || characterCanvas.parentElement !== grid) {
        characterCanvas = document.createElement('canvas');
        characterCanvas.id = 'worldmap-character-canvas';
        characterCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:30;pointer-events:none;';
        grid.appendChild(characterCanvas);
      }
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      const width = grid.clientWidth || grid.offsetWidth;
      const height = grid.clientHeight || grid.offsetHeight;
      const pixelWidth = Math.max(1, Math.round(width * dpr));
      const pixelHeight = Math.max(1, Math.round(height * dpr));
      if (characterCanvas.width !== pixelWidth || characterCanvas.height !== pixelHeight) {
        characterCanvas.width = pixelWidth;
        characterCanvas.height = pixelHeight;
      }
      const ctx = characterCanvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      return { grid, canvas: characterCanvas, ctx, dpr, width, height };
    }

    function getCharacterAnchor(grid, tileIndex) {
      const tile = document.getElementById(`tile-el-${tileIndex}`);
      if (!tile) return null;
      const gr = grid.getBoundingClientRect();
      const tr = tile.getBoundingClientRect();
      const sx = gr.width / Math.max(1, grid.clientWidth || grid.offsetWidth);
      const sy = gr.height / Math.max(1, grid.clientHeight || grid.offsetHeight);
      return {
        x: (tr.left + tr.width / 2 - gr.left) / (sx || 1),
        y: (tr.top + tr.height / 2 + 6 * (sy || 1) - gr.top) / (sy || 1)
      };
    }

    function drawCharacterAt(ctx, factionKey, x, y, frame = 0) {
      const img = getCharacterSprite(factionKey, frame);
      if (!img || !img.complete || !img.naturalWidth) return;
      const faction = state.factions[factionKey];
      const flip = faction && faction.facing === 'left' && CUSTOM_3D_PIXEL_ASSETS[factionKey];
      // 기본 손권 스프라이트는 원본 64px 캔버스 안에서 실제 인물 실루엣이
      // 좌우로 더 좁게 차지한다. 기존 균일 확대만으로는 폭이 충분히 보정되지
      // 않아 발바닥 Y는 유지하고 가로 폭만 확장한다. 사용자 지정 이미지는 제외.
      const isDefaultSunQuan = factionKey === 'WU' && !CUSTOM_3D_PIXEL_ASSETS.WU;
      const drawWidth = isDefaultSunQuan ? 56 : 40;
      const drawHeight = isDefaultSunQuan ? 47.2 : 40;
      const left = x - drawWidth / 2;
      const top = y - drawHeight;
      ctx.save();
      // 모든 스프라이트는 원본 알파를 그대로 유지한다. 손권은 원본 팔레트가
      // 다른 군주보다 밝고 채도가 낮아 배경에 묻히므로 색상 대비와 윤곽 그림자만 보강.
      ctx.globalAlpha = 1;
      if (factionKey === 'WU' && !CUSTOM_3D_PIXEL_ASSETS.WU) {
        ctx.filter = 'saturate(1.32) contrast(1.22)';
        ctx.shadowColor = 'rgba(34, 18, 12, 0.82)';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 1;
        ctx.shadowOffsetY = 1;
      }
      if (flip) {
        ctx.translate(x, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(img, -drawWidth / 2, top, drawWidth, drawHeight);
      } else {
        ctx.drawImage(img, left, top, drawWidth, drawHeight);
      }
      ctx.restore();
    }

    function renderCharacterCanvas() {
      const layer = ensureCharacterCanvas();
      if (!layer) return;
      const { grid, ctx, width, height } = layer;
      ctx.clearRect(0, 0, width, height);
      ['SHU', 'WEI', 'WU'].forEach(key => {
        const faction = state.factions[key];
        if (!faction || faction.eliminated) return;
        if (activeRoadMarch && activeRoadMarch.factionKey === key) return;
        const anchor = getCharacterAnchor(grid, faction.pos);
        if (anchor) drawCharacterAt(ctx, key, anchor.x, anchor.y, 0);
      });
      if (activeRoadMarch) {
        const m = activeRoadMarch;
        const t = Math.max(0, Math.min(1, m.progress));
        const q = 1 - t;
        const x = q*q*m.a.x + 2*q*t*m.c.x + t*t*m.b.x;
        const y = q*q*m.a.y + 2*q*t*m.c.y + t*t*m.b.y;
        drawCharacterAt(ctx, m.factionKey, x, y, m.frame);
      }
    }

    function animateFactionAlongRoad(factionKey, fromIndex, toIndex, done) {
      const grid = document.getElementById('board-grid');
      if (!grid || !document.getElementById(`tile-el-${fromIndex}`) || !document.getElementById(`tile-el-${toIndex}`)) { done(); return; }
      const a = getCharacterAnchor(grid, fromIndex);
      const b = getCharacterAnchor(grid, toIndex);
      if (!a || !b) { done(); return; }
      const dx = b.x - a.x, dy = b.y - a.y;
      const axisAligned = Math.abs(dx) < 1 || Math.abs(dy) < 1;
      const seed = ((Math.min(fromIndex,toIndex)*17 + Math.max(fromIndex,toIndex)*11)%7)-3;
      const len = Math.max(1, Math.hypot(dx,dy));
      const bend = axisAligned ? 0 : seed * 1.4;
      const c = { x:(a.x+b.x)/2-(dy/len)*bend, y:(a.y+b.y)/2+(dx/len)*bend };
      const started = performance.now();
      const duration = Math.max(340, Math.min(500, getStepDelay(390)));
      activeRoadMarch = { factionKey, fromIndex, toIndex, a, b, c, progress:0, frame:0, started, duration };
      renderAll();
      let lastFrame = started;
      function tick(now) {
        if (!activeRoadMarch || activeRoadMarch.factionKey !== factionKey) { done(); return; }
        const m = activeRoadMarch;
        m.progress = Math.min(1, (now - m.started) / m.duration);
        if (now - lastFrame >= 105) { m.frame = (m.frame + 1) % 8; lastFrame = now; }
        renderCharacterCanvas();
        if (m.progress < 1) requestAnimationFrame(tick);
        else {
          activeRoadMarch = null;
          renderAll();
          done();
        }
      }
      requestAnimationFrame(tick);
    }

    function moveTokenStepByStep(factionKey, steps, offerRedHareBonus = false) {
      state.phase = 'MOVING';
      const f = state.factions[factionKey];
      const meta = FACTIONS_META[factionKey];
      let remaining = steps;

      function advanceOneStep(chosenEdge = null) {
        const edges = getForwardEdges(f.pos, f.prevPos);
        let picked = chosenEdge;

        if (!picked) {
          if (edges.length > 1) {
            if (factionKey === state.playerFaction && f.stratagems.includes('compass') && isItemToggleOn('compass')) {
              state.phase = 'MODAL';
              renderAll();
              if (state.cameraFollow) centerCameraOnTile(f.pos, true);
              const currTile = state.tiles[f.pos];
              const forkName = currTile ? currTile.name : `${f.pos + 1}번 갈림길`;
              const numBadges = ['①', '②', '③', '④'];

              openModal(
                `🧭 지리도 · 갈림길 진로 선택`,
                `[${forkName}] 양방향 갈림길에 도달했습니다. (남은 이동 ${remaining}칸)`,
                `
                  <div class="p-3 rounded-xl bg-[#faf5ff] border border-[#9333ea]/50 text-[#581c87] text-xs font-medium">
                    보유 중인 <b>[지리도]</b> 책략이 활성화(ON)되어 있어 원하는 진로를 직접 선택할 수 있습니다.
                  </div>
                `,
                [
                  ...edges.map((ed, i) => ({
                    label: `${numBadges[i] || '▶'} ${ed.label} (지리도 소모)`,
                    cls: i === 0 ? 'bg-[#6b21a8] hover:bg-[#581c87] text-white font-black' : 'bg-[#1e40af] hover:bg-[#1e3a8a] text-white font-black',
                    action: () => {
                      const cIdx = f.stratagems.indexOf('compass');
                      if (cIdx !== -1) f.stratagems.splice(cIdx, 1);
                      closeModal();
                      state.phase = 'MOVING';
                      addLog(`🧭 <b>[지리도 발동]</b> ${meta.name}가 [${forkName}]에서 <b>[${ed.label}]</b> 방향을 직접 선택했습니다!`, 'text-[#7e22ce] font-bold', factionKey);
                      advanceOneStep(ed);
                    }
                  })),
                  {
                    label: '🎲 무작위 방향 결정 (지리도 보존)',
                    cls: 'bg-[#e7dcc4] hover:bg-[#d8c9ab] text-[#2d2218] border border-[#c5a059] font-bold',
                    action: () => {
                      closeModal();
                      state.phase = 'MOVING';
                      const rndEdge = edges[Math.floor(Math.random() * edges.length)];
                      advanceOneStep(rndEdge);
                    }
                  }
                ]
              );
              return;
            }

            const forkTile = state.tiles[f.pos];
            const forkTitle = forkTile ? forkTile.name : `${f.pos + 1}번 갈림길`;
            if (factionKey === state.playerFaction) {
              picked = edges[Math.floor(Math.random() * edges.length)];
              updateCenterStatus(`🔀 ${forkTitle} 갈림길 분기!`, `${meta.name} 진로 무작위 결정 → [${picked.label}]`);
              addLog(`🔀 <b>[${forkTitle} 갈림길]</b> ${meta.name} 행군 방향 무작위 결정 → <b>[${picked.label}]</b>!`, 'text-[#7e22ce] font-bold', factionKey);
            } else {
              picked = chooseAIForkEdge(factionKey, edges);
              updateCenterStatus(`🧠 ${forkTitle} 전략적 진로 선택`, `${meta.name} 군주 성향에 따라 [${picked.label}] 방향으로 진군합니다.`);
            }
            SoundFX.fork();
          } else {
            picked = edges[0];
          }
        }

        const fromCoord = TRACK_COORDS[f.pos];
        const toCoord = TRACK_COORDS[picked.to];
        if (fromCoord && toCoord) {
          if (toCoord.c < fromCoord.c) f.facing = 'left';
          else if (toCoord.c > fromCoord.c) f.facing = 'right';
        }
        f.isWalking = true;
        f.walkFrame = ((f.walkFrame || 0) + 1) % 8;
        const stepFrom = f.pos;
        SoundFX.step();
        renderAll();
        animateFactionAlongRoad(factionKey, stepFrom, picked.to, () => {
          f.prevPos = stepFrom;
          f.pos = picked.to;
          tryCollectPassByTax(factionKey, f.pos);
          if (state.cameraFollow) centerCameraOnTile(f.pos, true);
          remaining--;
          renderAll();
          if (remaining <= 0) {
            f.isWalking = false;
            f.walkFrame = 0;
            renderAll();
            if (offerRedHareBonus) {
              openRedHareBonusModal(factionKey);
            } else {
              setTimeout(() => handleTileArrival(factionKey, f.pos), getStepDelay(240));
            }
          } else {
            setTimeout(() => advanceOneStep(null), getStepDelay(80));
          }
        });
      }

      advanceOneStep(null);
    }

    function shouldOfferRedHareBonus(factionKey) {
      if (factionKey !== state.playerFaction) return false;
      const f = state.factions[factionKey];
      if (!f) return false;
      if (Array.isArray(f.treasures) && f.treasures.includes('t_redhare') && isItemToggleOn('t_redhare')) {
        return true;
      }
      if (Array.isArray(f.replicas) && f.replicas.includes('r_redhare') && isItemToggleOn('r_redhare')) {
        return Math.random() < 0.55;
      }
      return false;
    }

    function openRedHareBonusModal(factionKey) {
      state.phase = 'MODAL';
      state.redHarePreview = true;
      const f = state.factions[factionKey];
      const currIdx = f.pos;
      const nextEdges = getForwardEdges(currIdx, f.prevPos);
      const currTile = state.tiles[currIdx];

      const describeTileBrief = (t) => {
        if (!t) return '';
        if (t.type === 'city') {
          const c = getCityByTile(t);
          const ownerTag = c.owner ? `${FACTIONS_META[c.owner].short}나라` : '중립';
          return `${t.name} ★${c.level} (${ownerTag} · ${getZonePartLabel(t)})`;
        }
        if (t.type === 'facility') return `${t.name} (특수 시설)`;
        return `${t.id + 1}번 ${t.name} (행군로)`;
      };

      const nextDesc = nextEdges.length > 1
        ? `🔀 갈림길 분기 (${nextEdges.map(e => describeTileBrief(state.tiles[e.to])).join(' 또는 ')})`
        : describeTileBrief(state.tiles[nextEdges[0].to]);

      renderAll();

      const vp = document.getElementById('map-viewport');
      if (vp) {
        const rect = vp.getBoundingClientRect();
        const c1 = TRACK_COORDS[currIdx] || { r: 12, c: 12 };
        const c2 = TRACK_COORDS[nextEdges[0].to] || { r: 12, c: 12 };
        const midX = 12 + ((c1.c + c2.c) / 2 - 0.5) * 49;
        const midY = 12 + ((c1.r + c2.r) / 2 - 0.5) * 49;

        cam.scale = Math.max(0.76, cam.scale);
        cam.x = rect.width / 2 - midX * cam.scale;
        cam.y = rect.height * 0.28 - midY * cam.scale;
        applyCameraTransform(true);
      }

      openModal(
        '🐎 명마 적토마 · 추가 질주 선택',
        '상단 지도에서 현재 위치(황금)와 +1칸 위치(초록)를 비교하십시오.',
        `
          <div class="grid grid-cols-2 gap-2 text-[11px]">
            <div class="p-2.5 rounded-xl bg-[#fef3c7]/85 border border-[#d97706] text-[#78350f]">
              <div class="font-black text-[10px] text-[#b45309] mb-0.5">📍 현재 정지 위치</div>
              <div class="font-bold text-[#2d2218] leading-snug">${describeTileBrief(currTile)}</div>
            </div>
            <div class="p-2.5 rounded-xl bg-[#f0fdf4] border border-[#166534] text-[#14532d]">
              <div class="font-black text-[10px] text-[#166534] mb-0.5">🐎 +1칸 전진 위치</div>
              <div class="font-bold text-[#2d2218] leading-snug">${nextDesc}</div>
            </div>
          </div>
        `,
        [
          {
            label: '현재 위치에 정지',
            cls: 'bg-[#e7dcc4] hover:bg-[#d8c9ab] text-[#2d2218] border border-[#c5a059] font-bold',
            action: () => {
              state.redHarePreview = false;
              closeModal();
              handleTileArrival(factionKey, f.pos);
            }
          },
          {
            label: '🐎 +1칸 추가 전진',
            cls: 'imperial-seal-btn font-black',
            action: () => {
              state.redHarePreview = false;
              closeModal();
              moveTokenStepByStep(factionKey, 1, false);
            }
          }
        ],
        { bottomDock: true }
      );
    }

    function endTurn() {
      cleanupActiveMiniGame();
      closeModal();
      state.phase = 'TURN_ENDING';

      if (checkVictoryOrElimination()) return;

      const currentKey = state.turnOrder[state.turnIndex];
      const currentF = state.factions[currentKey];
      const currentMeta = FACTIONS_META[currentKey];

      if (state.hasDoubleBonus && currentF && !currentF.eliminated && currentF.illDays <= 0) {
        state.hasDoubleBonus = false;
        state.phase = 'IDLE';
        renderAll();
        centerCameraOnActive(false);

        if (currentKey === state.playerFaction) {
          autoSaveGame();
          updateCenterStatus(
            `${currentMeta.name} (${currentMeta.lord}) 더블 보너스 턴!`,
            `더블 효과로 주사위를 한 번 더 굴리십시오! (${state.consecutiveDoubles}연속 더블 중)`
          );
        } else {
          updateCenterStatus(
            `${currentMeta.name} (${currentMeta.lord}) 더블 추가 행동`,
            '더블 효과로 적군 군주가 주사위를 한 번 더 굴립니다...'
          );
          setTimeout(() => {
            if (state.phase === 'IDLE' && state.turnOrder[state.turnIndex] === currentKey) {
              executeRollAndMove(currentKey);
            }
          }, 850);
        }
        return;
      }

      state.hasDoubleBonus = false;
      state.consecutiveDoubles = 0;

      const finishedKey = state.turnOrder[state.turnIndex];
      state.roundCompletedFactions.add(finishedKey);

      const aliveFactions = state.turnOrder.filter(k => state.factions[k] && !state.factions[k].eliminated);
      const isRoundComplete = aliveFactions.length > 0 && aliveFactions.every(k => state.roundCompletedFactions.has(k));

      if (isRoundComplete) {
        state.roundCompletedFactions.clear();
        state.day += 1;
        processDailyGeneralRecovery();
        if ((state.day - 1) % 15 === 0) {
          process15DaySettlement();
        }
      }

      for (let i = 1; i <= state.turnOrder.length; i++) {
        const candIdx = (state.turnIndex + i) % state.turnOrder.length;
        const candKey = state.turnOrder[candIdx];
        const cand = state.factions[candKey];
        if (cand && !cand.eliminated) {
          state.turnIndex = candIdx;
          break;
        }
      }

      const activeKey = state.turnOrder[state.turnIndex];
      const activeF = state.factions[activeKey];
      const meta = FACTIONS_META[activeKey];

      renderAll();
      centerCameraOnActive(false);

      if (activeF.illDays > 0) {
        activeF.illDays -= 1;
        addLog(`🤒 <b>[군주 와병]</b> ${meta.name} (${meta.lord})가 병환으로 요양 중입니다. (남은 휴양 ${activeF.illDays}일 · 턴 스킵)`, 'text-[#991b1b] font-bold', activeKey);
        updateCenterStatus(`${meta.name} (${meta.lord}) 요양 중`, `와병으로 인해 행동 불능 상태입니다. (남은 휴양 ${activeF.illDays}일)`);
        setTimeout(() => endTurn(), 1100);
        return;
      }

      if (activeKey !== state.playerFaction) tryActivateAILordAbility(activeKey);
      state.phase = 'IDLE';
      renderAll();

      if (activeKey === state.playerFaction) {
        autoSaveGame();
        updateCenterStatus(`${meta.name} (${meta.lord}) 차례`, '주사위 2개를 굴리거나 보유 책략을 활용하십시오.');
      } else {
        updateCenterStatus(`${meta.name} (${meta.lord}) 작전 중`, '적군 군주가 행군 경로를 살피고 있습니다...');
        setTimeout(() => {
          if (state.phase === 'IDLE' && state.turnOrder[state.turnIndex] === activeKey) {
            executeRollAndMove(activeKey);
          }
        }, 850);
      }
    }

    function processDailyGeneralRecovery() {
      let playerRecoveredNames = [];
      state.generals.forEach(gen => {
        if (!gen.faction || gen.hp <= 0 || gen.hp >= gen.maxHp) return;
        const f = state.factions[gen.faction];
        if (!f || f.eliminated) return;

        const healAmt = 1 + Math.floor(Math.random() * 2);
        const beforeHp = gen.hp;
        gen.hp = Math.min(gen.maxHp, gen.hp + healAmt);
        const actualHeal = gen.hp - beforeHp;

        if (gen.faction === state.playerFaction && actualHeal > 0) {
          playerRecoveredNames.push(`${gen.name}(+${actualHeal})`);
        }
      });

      if (playerRecoveredNames.length > 0) {
        addLog(`🌿 <b>[일일 요양]</b> 행군 중 휴식으로 아군 부상 장수 체력 회복: ${playerRecoveredNames.join(', ')}`, 'text-[#166534]', state.playerFaction);
      }
    }

    function process15DaySettlement() {
      SoundFX.coin();
      addLog(`📜 <b>[${state.day - 1}일차 정기 결산]</b> 성지 규모·등급 성장률에 따라 병력과 금화가 증식하고 군주에게 배당금이 지급됩니다!`, 'text-[#b8862d] font-bold');

      const dividendByFaction = Object.keys(state.factions).reduce((acc, key) => { acc[key] = 0; return acc; }, { SHU: 0, WEI: 0, WU: 0 });

      state.cities.forEach(city => {
        if (!city.owner) return;
        const info = getCityGrowthInfo(city);
        const rate = info.totalRate / 100;
        const ownerF = state.factions[city.owner];
        if (!ownerF || ownerF.eliminated) return;
        const sealMult = (ownerF.treasures.includes('t_seal') ? 1.3 : 1.0) + ((Array.isArray(ownerF.replicas) && ownerF.replicas.includes('r_seal') && Math.random() < 0.70) ? 0.18 : 0);

        const addTroops = Math.max(150, Math.round(city.troops * rate));
        const addGold = Math.max(150, Math.round((city.gold * rate + 250 * city.level) * sealMult));
        city.troops += addTroops;
        city.gold += addGold;
        recalcCityGrade(city);

        const dividend = Math.round(200 * city.level * sealMult);
        ownerF.gold += dividend;
        if (dividendByFaction[city.owner] === undefined) dividendByFaction[city.owner] = 0;
        dividendByFaction[city.owner] += dividend;
      });

      ['SHU', 'WEI', 'WU'].forEach(fKey => {
        const f = state.factions[fKey];
        if (f && !f.eliminated && dividendByFaction[fKey] > 0) {
          addLog(`💰 <b>[결산 배당]</b> ${FACTIONS_META[fKey].name} 군주가 영지 결산 배당금 <b>+${dividendByFaction[fKey].toLocaleString()}냥</b>을 수령했습니다.`, 'text-[#b8862d]', fKey);
        }
      });
      processGeneralLoyalty();
    }

    function checkVictoryOrElimination() {
      ['SHU', 'WEI', 'WU'].forEach(fKey => {
        const f = state.factions[fKey];
        if (!f || f.eliminated) return;
        const aliveGens = state.generals.filter(g => g.faction === fKey && g.hp > 0);
        if (aliveGens.length === 0) {
          f.eliminated = true;
          state.roundCompletedFactions.delete(fKey);
          state.cities.forEach(c => {
            if (c.owner === fKey) c.owner = null;
          });
          addLog(`💀 <b>[세력 멸망]</b> ${FACTIONS_META[fKey].name}의 모든 장수가 이탈하여 멸망했습니다!`, 'text-[#991b1b] font-bold', fKey);
        }
      });

      const pF = state.factions[state.playerFaction];
      if (pF && pF.eliminated) {
        showGameOver(false, '휘하 장수를 모두 잃어 패배하였습니다. 다시 도전하여 천하를 통일하십시오.');
        return true;
      }

      const aliveFactions = ['SHU', 'WEI', 'WU'].filter(k => state.factions[k] && !state.factions[k].eliminated);
      if (aliveFactions.length === 1 && aliveFactions[0] === state.playerFaction) {
        showGameOver(true, `${state.day}일 만에 위·촉·오 삼국을 평정하고 천하통일의 대업을 달성했습니다!`);
        return true;
      }

      const playerCityCount = state.cities.filter(c => c.owner === state.playerFaction).length;
      if (playerCityCount === state.cities.length) {
        showGameOver(true, `${state.day}일 만에 중원의 모든 ${state.cities.length}개 성지를 석권하여 천하를 통일했습니다!`);
        return true;
      }

      return false;
    }

    function showGameOver(isWin, desc) {
      state.phase = 'GAMEOVER';
      if (isWin) SoundFX.win(); else SoundFX.bad();
      document.getElementById('gameover-badge').innerText = isWin ? '천하통일 대업 달성' : '패배 · 영웅의 최후';
      document.getElementById('gameover-title').innerText = isWin ? '천하를 통일하였습니다!' : '패배하였습니다';
      document.getElementById('gameover-desc').innerText = desc;
      document.getElementById('gameover-modal').classList.remove('hidden');
    }

    /* ============================================================================
       9. 타일 도착 이벤트 분기 (가도 14%/24% 돌발 이벤트 + 5종 미니게임 / 성지 / 특수시설)
       ============================================================================ */
    function handleTileArrival(factionKey, tileIdx) {
      const tile = state.tiles[tileIdx];
      const f = state.factions[factionKey];
      const meta = FACTIONS_META[factionKey];
      const isPlayer = (factionKey === state.playerFaction);

      if (tile.type === 'road') {
        if (tile.roadOwner === factionKey) {
          const supplyGold = Math.max(150, Math.round(220 * getWorldEconomyMetrics().growthScale));
          f.gold += supplyGold;
          spawnFloatingEffect(tileIdx, `연도 보급 +${supplyGold.toLocaleString()}냥`, 'gold');
          addLog(`🚩 <b>[아군 연도 보급]</b> ${meta.name} 영토 회랑(${tileIdx + 1}번)에서 현지 군량 보급 <b>+${supplyGold.toLocaleString()}냥</b>을 지원받았습니다!`, `${meta.text} font-bold`, factionKey);
        } else if (tile.roadOwner && tile.roadOwner !== factionKey) {
          const ownerMeta = FACTIONS_META[tile.roadOwner];
          const hasOrigHuyan = Array.isArray(f.treasures) && f.treasures.includes('t_huyan');
          const hasRepHuyan = Array.isArray(f.replicas) && f.replicas.includes('r_huyan');

          if (hasOrigHuyan) {
            const wardBonus = Math.max(120, Math.round(150 * getWorldEconomyMetrics().growthScale));
            f.gold += wardBonus;
            spawnFloatingEffect(tileIdx, `호연부 상쇄 +${wardBonus.toLocaleString()}냥`, 'gold');
            addLog(`🛡️ <b>[호연부 발동]</b> ${meta.name}가 <b>[호연부]</b>로 ${ownerMeta.name} 영토 가도(${tileIdx + 1}번) 디버프를 완전 상쇄하고 역보급 <b>+${wardBonus.toLocaleString()}냥</b>을 얻었습니다!`, `${meta.text} font-bold`, factionKey);
          } else if (Math.random() < 0.45) {
            if (hasRepHuyan && Math.random() < 0.65) {
              spawnFloatingEffect(tileIdx, '모조 호연부 상쇄', 'gold');
              addLog(`🔰 <b>[호연부 모조품 상쇄]</b> ${meta.name}가 <b>[호연부 모조품]</b>으로 ${ownerMeta.name} 영토 가도(${tileIdx + 1}번) 디버프를 상쇄했습니다!`, `${meta.text} font-bold`, factionKey);
            } else {
              const harassLoss = f.troops > 200 ? Math.min(f.troops - 100, Math.max(60, Math.round(f.troops * 0.025))) : 0;
              if (harassLoss > 0) {
                f.troops -= harassLoss;
                spawnFloatingEffect(tileIdx, `영토 견제 -${harassLoss.toLocaleString()}명`, 'damage');
                addLog(`⚠️ <b>[적 세력권 정지 디버프]</b> ${ownerMeta.name} 영토 가도(${tileIdx + 1}번)에 멈춰 서다 견제로 병사 <b>-${harassLoss.toLocaleString()}명</b>이 이탈했습니다!`, 'text-[#991b1b] font-bold', factionKey);
              }
            }
          }
        }
        const hasRepTaiping = Array.isArray(f.replicas) && f.replicas.includes('r_taiping') && (Math.random() < 0.60);
        const eventChance = (f.treasures.includes('t_taiping') ? 0.24 : 0.14) + (hasRepTaiping ? 0.06 : 0);
        if (Math.random() < eventChance) {
          if (Math.random() < 0.60) {
            triggerRoadMiniGame(factionKey, tileIdx);
          } else {
            triggerRoadRandomEvent(factionKey, tileIdx);
          }
        } else {
          updateCenterStatus(`${meta.name} 행군 이상 무`, `${tileIdx + 1}번 ${tile.name}를 무사히 통과했습니다.`);
          if (isPlayer) {
            setTimeout(() => endTurn(), getStepDelay(450));
          } else {
            setTimeout(() => endTurn(), getStepDelay(650));
          }
        }
        return;
      }

      if (tile.type === 'facility') {
        if (isPlayer) {
          openFacilityModal(tile);
        } else {
          handleAIFacility(factionKey, tile);
        }
        return;
      }

      if (tile.type === 'city') {
        const city = getCityByTile(tile);
        if (city && city.owner === factionKey) {
          tryApplyCityVisitHeal(factionKey, tileIdx);
        }
        if (!city.owner) {
          if (isPlayer) {
            openNeutralCityModal(city, tile);
          } else {
            handleAINeutralCity(factionKey, city);
          }
        } else if (city.owner === factionKey) {
          if (isPlayer) {
            openFriendlyCityModal(city, tile);
          } else {
            handleAIFriendlyCity(factionKey, city);
          }
        } else {
          if (isPlayer) {
            openEnemyCityModal(city, tile);
          } else {
            handleAIEnemyCity(factionKey, city);
          }
        }
      }
    }

    /* ----------------------------------------------------------------------------
       9-0. 가도 돌발 미니게임 5종 엔진 (가위바위보 · 사다리타기 · 제비뽑기 · 룰렛 · 알까기)
       ---------------------------------------------------------------------------- */
    let activeMiniGame = null;

    function cleanupActiveMiniGame() {
      if (activeMiniGame && activeMiniGame.rafId) {
        cancelAnimationFrame(activeMiniGame.rafId);
      }
      activeMiniGame = null;
    }

    function triggerRoadMiniGame(factionKey, tileIdx) {
      const f = state.factions[factionKey];
      const meta = FACTIONS_META[factionKey];
      const isPlayer = (factionKey === state.playerFaction);
      const games = ['rps', 'ladder', 'lottery', 'roulette', 'alkkagi'];
      const gameType = games[Math.floor(Math.random() * games.length)];

      const econ = getWorldEconomyMetrics();
      const prizeAmt = econ.baseMiniPrize;
      const failAmt = econ.consolationPrize;

      if (!isPlayer) {
        const aiSuccess = Math.random() < 0.55;
        const gameNames = {
          rps: '장수 가위바위보',
          ladder: '군량 사다리타기',
          lottery: '황실 제비뽑기',
          roulette: '만물상 룰렛',
          alkkagi: '바둑돌 알까기'
        };
        if (aiSuccess) {
          const giveGold = Math.random() < 0.5;
          if (giveGold) f.gold += prizeAmt; else f.troops += prizeAmt;
          addLog(
            `🎮 <b>[가도 미니게임 · ${gameNames[gameType]}]</b> ${meta.name}가 미션을 클리어하여 ${giveGold ? `금화 <b>+${prizeAmt.toLocaleString()}냥</b>` : `정예병 <b>+${prizeAmt.toLocaleString()}명</b>`}을 획득했습니다!`,
            `${meta.text} font-bold`,
            factionKey
          );
        } else {
          f.gold += failAmt;
          addLog(`🎮 <b>[가도 미니게임 · ${gameNames[gameType]}]</b> ${meta.name}가 아쉽게 미션에 실패해 위로금 +${failAmt.toLocaleString()}냥을 받았습니다.`, 'text-[#6b5b4b]', factionKey);
        }
        renderAll();
        setTimeout(() => endTurn(), 800);
        return;
      }

      state.phase = 'MODAL';
      cleanupActiveMiniGame();
      SoundFX.win();

      if (gameType === 'rps') openMiniGameRPS(tileIdx);
      else if (gameType === 'ladder') openMiniGameLadder(tileIdx);
      else if (gameType === 'lottery') openMiniGameLottery(tileIdx);
      else if (gameType === 'roulette') openMiniGameRoulette(tileIdx);
      else openMiniGameAlkkagi(tileIdx);
    }

    function openMiniGameRewardSelectModal(gameTitle, summaryText, prizeAmount = null) {
      if (prizeAmount === null) {
        prizeAmount = getWorldEconomyMetrics().baseMiniPrize;
      }
      cleanupActiveMiniGame();
      SoundFX.win();
      const pKey = state.playerFaction;
      const pF = state.factions[pKey];
      const endLabel = state.hasDoubleBonus ? '수령 (더블 보너스 턴)' : '수령 (턴 종료)';

      openModal(
        `🎉 ${gameTitle} 미션 성공!`,
        `상금 ${prizeAmount.toLocaleString()} 규모 보상 선택`,
        `
          <div class="space-y-3">
            <div class="p-3 rounded-xl bg-[#f0fdf4] border border-[#166534]/50 text-[#14532d] font-bold text-center leading-relaxed">
              ${summaryText}
            </div>
            <div class="text-[11px] text-center text-[#5c4d3c] font-bold">원하시는 상금 보상을 선택하십시오!</div>
            <div class="grid grid-cols-2 gap-2.5">
              <button type="button" onclick="claimMiniGameChoice('gold', ${prizeAmount}, '${gameTitle}')" class="p-3.5 rounded-xl bg-[#fef3c7] hover:bg-[#fde68a] border-2 border-[#c5a059] text-center space-y-1 active:scale-95 shadow-sm">
                <div class="text-xl">💰</div>
                <div class="font-royal font-black text-sm text-[#92400e]">금화 +${prizeAmount.toLocaleString()}냥</div>
                <div class="text-[10px] text-[#78350f]">군자금 즉시 지급</div>
              </button>
              <button type="button" onclick="claimMiniGameChoice('troops', ${prizeAmount}, '${gameTitle}')" class="p-3.5 rounded-xl bg-[#f0fdf4] hover:bg-[#dcfce7] border-2 border-[#166534] text-center space-y-1 active:scale-95 shadow-sm">
                <div class="text-xl">⚔️</div>
                <div class="font-royal font-black text-sm text-[#166534]">정예병 +${prizeAmount.toLocaleString()}명</div>
                <div class="text-[10px] text-[#14532d]">본대 병력 즉시 합류</div>
              </button>
            </div>
          </div>
        `,
        [
          {
            label: `${endLabel} · 금화 우선 수령`,
            cls: 'bg-[#e7dcc4] hover:bg-[#d8c9ab] text-[#2d2218] border border-[#c5a059] font-bold',
            action: () => claimMiniGameChoice('gold', prizeAmount, gameTitle)
          }
        ]
      );
    }

    function claimMiniGameChoice(kind, amount, gameTitle) {
      const pKey = state.playerFaction;
      const pF = state.factions[pKey];
      SoundFX.coin();
      if (kind === 'gold') {
        pF.gold += amount;
        addLog(`🏆 <b>[${gameTitle} 클리어]</b> 미션 상금으로 <b>금화 +${amount.toLocaleString()}냥</b>을 수령했습니다!`, 'text-[#b8862d] font-bold', pKey);
      } else {
        pF.troops += amount;
        addLog(`🏆 <b>[${gameTitle} 클리어]</b> 미션 상금으로 <b>정예병 +${amount.toLocaleString()}명</b>을 수령했습니다!`, 'text-[#166534] font-bold', pKey);
      }
      renderAll();
      endTurn();
    }

    function finishMiniGameFail(gameTitle, failDesc, consolationGold = null) {
      if (consolationGold === null) {
        consolationGold = getWorldEconomyMetrics().consolationPrize;
      }
      cleanupActiveMiniGame();
      SoundFX.bad();
      const pKey = state.playerFaction;
      const pF = state.factions[pKey];
      pF.gold += consolationGold;
      addLog(`🎮 <b>[${gameTitle} 아까운 실패]</b> ${failDesc} (노잣돈 위로금 +${consolationGold.toLocaleString()}냥 수령)`, 'text-[#6b5b4b]', pKey);
      renderAll();
      openModal(
        `🎮 ${gameTitle} 종료`,
        '다음 기회에 다시 도전하십시오!',
        `
          <div class="p-3.5 rounded-xl bg-[#fef2f2] border border-[#991b1b]/40 text-[#7f1d1d] leading-relaxed font-medium text-center">
            ${failDesc}<br>
            <span class="inline-block mt-2 px-2.5 py-1 rounded bg-[#fef3c7] border border-[#c5a059] text-[#92400e] font-black text-xs">위로금 +${consolationGold.toLocaleString()}냥 지급</span>
          </div>
        `,
        [{ label: state.hasDoubleBonus ? '확인 (더블 보너스 턴)' : '확인 (턴 종료)', cls: 'imperial-seal-btn font-bold', action: () => endTurn() }]
      );
    }

    /* --- 미니게임 1: 장수 3판 2선승 가위바위보 --- */
    function openMiniGameRPS(tileIdx) {
      activeMiniGame = { type: 'rps', myWins: 0, cpuWins: 0, round: 1 };
      renderMiniGameRPS(tileIdx, '호걸이 주먹을 불끈 쥐며 승부를 청합니다! 먼저 2승을 거두십시오.');
    }

    function renderMiniGameRPS(tileIdx, statusMsg) {
      const mg = activeMiniGame;
      openModal(
        '✊✌️✋ 돌발 미니게임 · 장수 가위바위보',
        `${tileIdx + 1}번 가도 · 3판 2선승제 (천하 발전도 비례 상금 ${getWorldEconomyMetrics().baseMiniPrize.toLocaleString()}!)`,
        `
          <div class="space-y-3">
            <div class="grid grid-cols-3 items-center p-3 rounded-xl bg-[#f6efe2] border border-[#cbb99b] text-center">
              <div>
                <div class="text-[10px] text-[#166534] font-black">아군 군주</div>
                <div class="font-royal text-xl font-black text-[#166534]">${mg.myWins} 승</div>
              </div>
              <div class="font-royal font-black text-xs text-[#b8862d]">제 ${mg.round} 판<br>(2선승)</div>
              <div>
                <div class="text-[10px] text-[#991b1b] font-black">중원 호걸</div>
                <div class="font-royal text-xl font-black text-[#991b1b]">${mg.cpuWins} 승</div>
              </div>
            </div>
            <div class="p-2.5 rounded-xl bg-[#fffdf8] border border-[#c5a059] text-center text-xs font-bold text-[#2d2218]">
              ${statusMsg}
            </div>
            <div class="grid grid-cols-3 gap-2">
              <button type="button" onclick="playMiniGameRPSTurn('rock', ${tileIdx})" class="py-3.5 rounded-xl bg-[#fffdf8] hover:bg-[#fef3c7] border-2 border-[#c5a059] flex flex-col items-center gap-1 active:scale-95 shadow-xs">
                <span class="text-2xl">✊</span>
                <span class="font-royal font-black text-xs text-[#2d2218]">바위</span>
              </button>
              <button type="button" onclick="playMiniGameRPSTurn('scissors', ${tileIdx})" class="py-3.5 rounded-xl bg-[#fffdf8] hover:bg-[#fef3c7] border-2 border-[#c5a059] flex flex-col items-center gap-1 active:scale-95 shadow-xs">
                <span class="text-2xl">✌️</span>
                <span class="font-royal font-black text-xs text-[#2d2218]">가위</span>
              </button>
              <button type="button" onclick="playMiniGameRPSTurn('paper', ${tileIdx})" class="py-3.5 rounded-xl bg-[#fffdf8] hover:bg-[#fef3c7] border-2 border-[#c5a059] flex flex-col items-center gap-1 active:scale-95 shadow-xs">
                <span class="text-2xl">✋</span>
                <span class="font-royal font-black text-xs text-[#2d2218]">보</span>
              </button>
            </div>
          </div>
        `,
        []
      );
    }

    function playMiniGameRPSTurn(myPick, tileIdx) {
      if (!activeMiniGame || activeMiniGame.type !== 'rps') return;
      const choices = ['rock', 'scissors', 'paper'];
      const labels = { rock: '✊ 바위', scissors: '✌️ 가위', paper: '✋ 보' };
      const cpuPick = choices[Math.floor(Math.random() * 3)];

      if (myPick === cpuPick) {
        SoundFX.click();
        renderMiniGameRPS(tileIdx, `아군 ${labels[myPick]} vs 호걸 ${labels[cpuPick]} → 무승부! 다시 내십시오.`);
        return;
      }

      const win = (myPick === 'rock' && cpuPick === 'scissors') ||
                  (myPick === 'scissors' && cpuPick === 'paper') ||
                  (myPick === 'paper' && cpuPick === 'rock');

      if (win) {
        activeMiniGame.myWins += 1;
        SoundFX.coin();
      } else {
        activeMiniGame.cpuWins += 1;
        SoundFX.battle();
      }
      activeMiniGame.round += 1;

      if (activeMiniGame.myWins >= 2) {
        openMiniGameRewardSelectModal(
          '장수 가위바위보',
          `아군 ${labels[myPick]} vs 호걸 ${labels[cpuPick]}! 최종 ${activeMiniGame.myWins}:${activeMiniGame.cpuWins}으로 호걸을 꺾었습니다!`
        );
      } else if (activeMiniGame.cpuWins >= 2) {
        finishMiniGameFail(
          '장수 가위바위보',
          `아군 ${labels[myPick]} vs 호걸 ${labels[cpuPick]}! 최종 ${activeMiniGame.myWins}:${activeMiniGame.cpuWins}으로 아쉽게 패배했습니다.`
        );
      } else {
        renderMiniGameRPS(
          tileIdx,
          `아군 ${labels[myPick]} vs 호걸 ${labels[cpuPick]} → ${win ? '🎉 승리!' : '💥 패배!'} 다음 승부를 선택하십시오.`
        );
      }
    }

    /* --- 미니게임 2: 군량 보급로 사다리타기 --- */
    function openMiniGameLadder(tileIdx) {
      const econ = getWorldEconomyMetrics();
      const prizes = [
        { type: 'gold',   amount: econ.baseMiniPrize,    label: `💰 금화 ${econ.baseMiniPrize.toLocaleString()}` },
        { type: 'troops', amount: econ.baseMiniPrize,    label: `⚔️ 병사 ${econ.baseMiniPrize.toLocaleString()}` },
        { type: 'heal',   amount: econ.midMiniPrize,     label: `🌿 완치+${econ.midMiniPrize.toLocaleString()}` },
        { type: 'fail',   amount: econ.consolationPrize, label: `🍂 위로금 ${econ.consolationPrize.toLocaleString()}` }
      ];
      for (let i = prizes.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [prizes[i], prizes[j]] = [prizes[j], prizes[i]];
      }
      const rungs = [];
      for (let row = 0; row < 6; row++) {
        const col = Math.floor(Math.random() * 3);
        rungs.push({ row, col });
      }

      activeMiniGame = { type: 'ladder', prizes, rungs, running: false };

      openModal(
        '🪜 돌발 미니게임 · 군량 보급로 사다리타기',
        `${tileIdx + 1}번 가도 · 4개 출발로 중 하나를 선택하십시오!`,
        `
          <div class="space-y-2.5">
            <div class="grid grid-cols-4 gap-1.5">
              ${[0, 1, 2, 3].map(c => `
                <button type="button" onclick="startLadderRun(${c})" class="ladder-start-btn py-2 rounded-xl imperial-seal-btn font-royal font-black text-xs active:scale-95">
                  🚩 ${c + 1}번 길
                </button>
              `).join('')}
            </div>
            <div class="p-2 rounded-xl bg-[#fffdf8] border border-[#cbb99b] flex justify-center">
              <canvas id="ladder-canvas" width="340" height="200" class="w-full max-w-[340px] h-[200px] rounded-lg bg-[#fcf8ef]"></canvas>            </div>
            <div class="grid grid-cols-4 gap-1 text-center text-[10px] font-black">
              ${prizes.map(p => `<div class="p-1.5 rounded-lg bg-[#f6efe2] border border-[#c5a059]/70 text-[#2d2218] truncate">${p.label}</div>`).join('')}
            </div>
          </div>
        `,
        []
      );

      setTimeout(() => drawLadderBoard(null, -1), 40);
    }

    function drawLadderBoard(pathPoints, progressIdx) {
      const canvas = document.getElementById('ladder-canvas');
      if (!canvas || !activeMiniGame || activeMiniGame.type !== 'ladder') return;
      const ctx = canvas.getContext('2d');
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      const colsX = [46, 128, 212, 294];
      const topY = 16;
      const botY = H - 16;
      const stepH = (botY - topY) / 7;

      ctx.strokeStyle = '#9c8463';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      colsX.forEach(x => {
        ctx.beginPath();
        ctx.moveTo(x, topY);
        ctx.lineTo(x, botY);
        ctx.stroke();
      });

      ctx.strokeStyle = '#c5a059';
      ctx.lineWidth = 3.5;
      activeMiniGame.rungs.forEach(r => {
        const y = topY + (r.row + 1) * stepH;
        ctx.beginPath();
        ctx.moveTo(colsX[r.col], y);
        ctx.lineTo(colsX[r.col + 1], y);
        ctx.stroke();
      });

      if (pathPoints && pathPoints.length > 0 && progressIdx >= 0) {
        const limit = Math.min(progressIdx, pathPoints.length - 1);
        ctx.strokeStyle = '#b91c1c';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(pathPoints[0].x, pathPoints[0].y);
        for (let i = 1; i <= limit; i++) {
          ctx.lineTo(pathPoints[i].x, pathPoints[i].y);
        }
        ctx.stroke();

        const head = pathPoints[limit];
        ctx.fillStyle = '#991b1b';
        ctx.beginPath();
        ctx.arc(head.x, head.y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fffdf8';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    function startLadderRun(startCol) {
      if (!activeMiniGame || activeMiniGame.type !== 'ladder' || activeMiniGame.running) return;
      activeMiniGame.running = true;
      document.querySelectorAll('.ladder-start-btn').forEach(b => b.disabled = true);
      SoundFX.dice();

      const colsX = [46, 128, 212, 294];
      const topY = 16;
      const botY = 184;
      const stepH = (botY - topY) / 7;

      let currCol = startCol;
      const pts = [{ x: colsX[currCol], y: topY }];

      for (let row = 0; row < 6; row++) {
        const y = topY + (row + 1) * stepH;
        pts.push({ x: colsX[currCol], y });
        const rung = activeMiniGame.rungs.find(r => r.row === row && (r.col === currCol || r.col === currCol - 1));
        if (rung) {
          currCol = (rung.col === currCol) ? currCol + 1 : currCol - 1;
          pts.push({ x: colsX[currCol], y });
        }
      }
      pts.push({ x: colsX[currCol], y: botY });

      let idx = 0;
      const timer = setInterval(() => {
        drawLadderBoard(pts, idx);
        SoundFX.step();
        idx++;
        if (idx >= pts.length) {
          clearInterval(timer);
          const reward = activeMiniGame.prizes[currCol];
          setTimeout(() => {
            const pKey = state.playerFaction;
            const pF = state.factions[pKey];
            if (reward.type === 'gold') {
              pF.gold += reward.amount;
              SoundFX.win();
              addLog(`🪜 <b>[군량 사다리타기 대성공]</b> ${startCol + 1}번 길에서 <b>금화 +${reward.amount.toLocaleString()}냥</b> 보급품에 당첨되었습니다!`, 'text-[#b8862d] font-bold', pKey);
              renderAll();
              openModal('🎉 사다리타기 대성공!', `${startCol + 1}번 보급로 도착 결과`, `<div class="p-4 rounded-xl bg-[#fef3c7] border border-[#c5a059] text-center font-black text-sm text-[#92400e]">💰 금화 +${reward.amount.toLocaleString()}냥을 획득했습니다!</div>`, [
                { label: state.hasDoubleBonus ? '확인 (더블 보너스 턴)' : '확인 (턴 종료)', cls: 'imperial-seal-btn font-bold', action: () => endTurn() }
              ]);
            } else if (reward.type === 'troops') {
              pF.troops += reward.amount;
              SoundFX.win();
              addLog(`🪜 <b>[군량 사다리타기 대성공]</b> ${startCol + 1}번 길에서 <b>정예병 +${reward.amount.toLocaleString()}명</b> 지원군과 합류했습니다!`, 'text-[#166534] font-bold', pKey);
              renderAll();
              openModal('🎉 사다리타기 대성공!', `${startCol + 1}번 보급로 도착 결과`, `<div class="p-4 rounded-xl bg-[#f0fdf4] border border-[#166534] text-center font-black text-sm text-[#166534]">⚔️ 정예병 +${reward.amount.toLocaleString()}명이 합류했습니다!</div>`, [
                { label: state.hasDoubleBonus ? '확인 (더블 보너스 턴)' : '확인 (턴 종료)', cls: 'imperial-seal-btn font-bold', action: () => endTurn() }
              ]);
            } else if (reward.type === 'heal') {
              pF.gold += reward.amount;
              state.generals.forEach(g => { if (g.faction === pKey && g.hp > 0) g.hp = g.maxHp; });
              SoundFX.win();
              addLog(`🪜 <b>[군량 사다리타기 길조]</b> 아군 장수 전원 체력 완치 및 군자금 <b>+${reward.amount.toLocaleString()}냥</b>을 획득했습니다!`, 'text-[#166534] font-bold', pKey);
              renderAll();
              openModal('🌿 사다리타기 길조!', `${startCol + 1}번 보급로 도착 결과`, `<div class="p-4 rounded-xl bg-[#f0fdf4] border border-[#166534] text-center font-black text-sm text-[#14532d]">🌿 생존 장수 전원 체력 완치 + 금화 ${reward.amount.toLocaleString()}냥 획득!</div>`, [
                { label: state.hasDoubleBonus ? '확인 (더블 보너스 턴)' : '확인 (턴 종료)', cls: 'imperial-seal-btn font-bold', action: () => endTurn() }
              ]);
            } else {
              finishMiniGameFail('군량 사다리타기', `${startCol + 1}번 길 끝에서 빈 수레를 만났습니다.`, reward.amount);
            }
          }, 350);
        }
      }, 130);
    }

    /* --- 미니게임 3: 황실 비단 제비뽑기 (5개 중 2번 기회) --- */
    function openMiniGameLottery(tileIdx) {
      const lots = ['win', 'win', 'miss', 'miss', 'miss'];
      for (let i = lots.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [lots[i], lots[j]] = [lots[j], lots[i]];
      }
      activeMiniGame = {
        type: 'lottery',
        lots,
        opened: [false, false, false, false, false],
        triesLeft: 2
      };
      renderMiniGameLottery(tileIdx, `5개의 비단 주머니 중 2개에 [대박 상금 ${getWorldEconomyMetrics().baseMiniPrize.toLocaleString()}]이 들어 있습니다!`);
    }

    function renderMiniGameLottery(tileIdx, msg) {
      const mg = activeMiniGame;
      const cardsHtml = mg.lots.map((val, i) => {
        const isOpen = mg.opened[i];
        if (isOpen) {
          const isWin = (val === 'win');
          return `
            <div class="p-3 rounded-xl border-2 ${isWin ? 'bg-[#fef3c7] border-[#c5a059]' : 'bg-[#f3ece0] border-[#cbb99b] opacity-70'} text-center space-y-1">
              <div class="text-xl">${isWin ? '👑' : '💨'}</div>
              <div class="font-black text-[11px] ${isWin ? 'text-[#92400e]' : 'text-[#786550]'}">${isWin ? '대박 당첨!' : '다음 기회에'}</div>
            </div>
          `;
        }
        return `
          <button type="button" onclick="pickLotteryLot(${i}, ${tileIdx})" class="p-3 rounded-xl bg-[#fffdf8] hover:bg-[#fef3c7] border-2 border-[#c5a059] text-center space-y-1 active:scale-95 shadow-xs">
            <div class="text-xl">🧧</div>
            <div class="font-royal font-black text-xs text-[#991b1b]">제비 ${i + 1}</div>
          </button>
        `;
      }).join('');

      openModal(
        '🧧 돌발 미니게임 · 황실 비단 제비뽑기',
        `${tileIdx + 1}번 가도 · 남은 뽑기 기회 ${mg.triesLeft}회`,
        `
          <div class="space-y-3">
            <div class="p-2.5 rounded-xl bg-[#f6efe2] border border-[#cbb99b] text-center font-bold text-[#2d2218]">
              ${msg}
            </div>
            <div class="grid grid-cols-5 gap-1.5">${cardsHtml}</div>
          </div>
        `,
        []
      );
    }

    function pickLotteryLot(idx, tileIdx) {
      if (!activeMiniGame || activeMiniGame.type !== 'lottery' || activeMiniGame.opened[idx]) return;
      activeMiniGame.opened[idx] = true;
      activeMiniGame.triesLeft -= 1;

      if (activeMiniGame.lots[idx] === 'win') {
        const prizeAmt = getWorldEconomyMetrics().baseMiniPrize;
        openMiniGameRewardSelectModal(
          '황실 비단 제비뽑기',
          `🧧 ${idx + 1}번 비단 주머니에서 [황실 대박 상금 ${prizeAmt.toLocaleString()}] 제비를 뽑았습니다!`,
          prizeAmt
        );
        return;
      }

      SoundFX.click();
      if (activeMiniGame.triesLeft <= 0) {
        finishMiniGameFail('황실 비단 제비뽑기', '2번의 뽑기 기회를 모두 사용했으나 대박 제비를 찾지 못했습니다.');
      } else {
        renderMiniGameLottery(tileIdx, `💨 ${idx + 1}번 주머니는 꽝입니다! 마지막 1번의 기회가 남았습니다!`);
      }
    }

    /* --- 미니게임 4: 천하 만물상 행운의 룰렛 --- */
    function openMiniGameRoulette(tileIdx) {
      const econ = getWorldEconomyMetrics();
      const slices = [
        { label: `금화 ${econ.baseMiniPrize.toLocaleString()}`,    color: '#f59e0b', type: 'gold',   val: econ.baseMiniPrize },
        { label: `병사 ${econ.baseMiniPrize.toLocaleString()}`,    color: '#16a34a', type: 'troops', val: econ.baseMiniPrize },
        { label: `금·병 ${econ.bothMiniPrize.toLocaleString()}`,   color: '#2563eb', type: 'both',   val: econ.bothMiniPrize },
        { label: `금화 ${econ.midMiniPrize.toLocaleString()}`,     color: '#d97706', type: 'gold',   val: econ.midMiniPrize },
        { label: `병사 ${econ.midMiniPrize.toLocaleString()}`,     color: '#15803d', type: 'troops', val: econ.midMiniPrize },
        { label: `위로금 ${econ.consolationPrize.toLocaleString()}`, color: '#9ca3af', type: 'fail',   val: econ.consolationPrize }
      ];
      activeMiniGame = { type: 'roulette', slices, angle: 0, spinning: false };

      openModal(
        '🎡 돌발 미니게임 · 천하 만물상 행운의 룰렛',
        `${tileIdx + 1}번 가도 · 원판을 돌려 최대 ${econ.baseMiniPrize.toLocaleString()} 상금을 노리십시오!`,
        `
          <div class="space-y-3 text-center">
            <div class="relative inline-flex items-center justify-center">
              <div class="absolute -top-2 z-10 text-xl text-[#991b1b] font-black drop-shadow">▼</div>
              <canvas id="roulette-canvas" width="230" height="230" class="rounded-full border-4 border-[#c5a059] shadow-md bg-[#fffdf8]"></canvas>
            </div>
            <div>
              <button type="button" id="btn-spin-roulette" onclick="spinMiniGameRoulette()" class="w-full py-3 rounded-xl imperial-seal-btn font-royal font-black text-sm active:scale-95">
                🎡 행운의 원판 돌리기!
              </button>
            </div>
          </div>
        `,
        []
      );

      setTimeout(() => drawRouletteWheel(0), 40);
    }

    function drawRouletteWheel(rotAngle) {
      const canvas = document.getElementById('roulette-canvas');
      if (!canvas || !activeMiniGame || activeMiniGame.type !== 'roulette') return;
      const ctx = canvas.getContext('2d');
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const r = cx - 4;
      const slices = activeMiniGame.slices;
      const arc = (Math.PI * 2) / slices.length;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      slices.forEach((sl, i) => {
        const start = rotAngle + i * arc;
        const end = start + arc;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, start, end);
        ctx.closePath();
        ctx.fillStyle = sl.color;
        ctx.fill();
        ctx.strokeStyle = '#fffdf8';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(start + arc / 2);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px "Noto Sans KR", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(sl.label, r - 12, 4);
        ctx.restore();
      });

      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.fillStyle = '#2d2218';
      ctx.fill();
      ctx.strokeStyle = '#f3d08a';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    function spinMiniGameRoulette() {
      if (!activeMiniGame || activeMiniGame.type !== 'roulette' || activeMiniGame.spinning) return;
      activeMiniGame.spinning = true;
      const btn = document.getElementById('btn-spin-roulette');
      if (btn) btn.disabled = true;
      SoundFX.dice();

      const totalRot = Math.PI * 10 + Math.random() * Math.PI * 4;
      const duration = 2400;
      const startTime = performance.now();

      function tick(now) {
        if (!activeMiniGame || activeMiniGame.type !== 'roulette') return;
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        const ease = 1 - Math.pow(1 - t, 3);
        const currAngle = totalRot * ease;
        drawRouletteWheel(currAngle);

        if (t < 1) {
          activeMiniGame.rafId = requestAnimationFrame(tick);
        } else {
          const slices = activeMiniGame.slices;
          const arc = (Math.PI * 2) / slices.length;
          const pointerAngle = (Math.PI * 1.5 - (currAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          const winIdx = Math.floor(pointerAngle / arc) % slices.length;
          const won = slices[winIdx];

          setTimeout(() => {
            const pKey = state.playerFaction;
            const pF = state.factions[pKey];
            if (won.type === 'fail') {
              finishMiniGameFail('천하 만물상 룰렛', `룰렛 바늘이 [${won.label}] 칸에 멈췄습니다.`, won.val);
              return;
            }
            SoundFX.win();
            let desc = '';
            if (won.type === 'gold') {
              pF.gold += won.val;
              desc = `💰 금화 +${won.val.toLocaleString()}냥 당첨!`;
            } else if (won.type === 'troops') {
              pF.troops += won.val;
              desc = `⚔️ 정예병 +${won.val.toLocaleString()}명 당첨!`;
            } else if (won.type === 'both') {
              pF.gold += won.val;
              pF.troops += won.val;
              desc = `🎊 금화 +${won.val.toLocaleString()}냥 & 정예병 +${won.val.toLocaleString()}명 동시 당첨!`;
            }
            addLog(`🎡 <b>[행운의 룰렛 당첨!]</b> ${desc}`, 'text-[#b8862d] font-bold', pKey);
            renderAll();
            openModal('🎉 행운의 룰렛 당첨!', `[${won.label}] 칸 당첨 결과`, `<div class="p-4 rounded-xl bg-[#fef3c7] border border-[#c5a059] text-center font-black text-sm text-[#92400e]">${desc}</div>`, [
              { label: state.hasDoubleBonus ? '확인 (더블 보너스 턴)' : '확인 (턴 종료)', cls: 'imperial-seal-btn font-bold', action: () => endTurn() }
            ]);
          }, 300);
        }
      }
      activeMiniGame.rafId = requestAnimationFrame(tick);
    }

    /* --- 미니게임 5: 모바일 터치/드래그 바둑돌 알까기 --- */
    function openMiniGameAlkkagi(tileIdx) {
      activeMiniGame = {
        type: 'alkkagi',
        shotsLeft: 3,
        knockedOut: 0,
        dragging: false,
        dragX: 0,
        dragY: 0,
        stones: [
          { id: 'player', x: 160, y: 175, vx: 0, vy: 0, r: 15, isPlayer: true, alive: true },
          { id: 'e1',     x: 112, y: 68,  vx: 0, vy: 0, r: 15, isPlayer: false, alive: true },
          { id: 'e2',     x: 208, y: 68,  vx: 0, vy: 0, r: 15, isPlayer: false, alive: true }
        ]
      };

      openModal(
        '⚫⚪ 돌발 미니게임 · 장수 바둑돌 알까기',
        `${tileIdx + 1}번 가도 · 3발 안에 적 돌 2개를 모두 판 밖으로 밀어내십시오!`,
        `
          <div class="space-y-2">
            <div class="flex justify-between items-center px-2.5 py-1.5 rounded-lg bg-[#f6efe2] border border-[#cbb99b] text-[11px] font-bold">
              <span>남은 발사 기회: <b id="alk-shots" class="text-[#991b1b]">3</b>발</span>
              <span>격파한 적 돌: <b id="alk-score" class="text-[#166534]">0 / 2</b>개</span>
            </div>
            <div class="flex justify-center">
              <canvas id="alkkagi-canvas" width="320" height="220" class="w-full max-w-[320px] h-[220px] rounded-xl border-2 border-[#8c6239] bg-[#deb887] touch-none cursor-pointer shadow-inner"></canvas>
            </div>
            <div class="text-[10px] text-center text-[#5c4d3c] font-medium">
              ※ 아래쪽 <b>붉은 아군 돌</b>을 터치해 뒤로 당겼다가 놓으면 반대 방향으로 발사됩니다!
            </div>
          </div>
        `,
        []
      );

      setTimeout(() => initAlkkagiCanvas(), 40);
    }

    function initAlkkagiCanvas() {
      const canvas = document.getElementById('alkkagi-canvas');
      if (!canvas || !activeMiniGame || activeMiniGame.type !== 'alkkagi') return;
      const ctx = canvas.getContext('2d');

      function getCanvasPos(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        return {
          x: (clientX - rect.left) * (canvas.width / rect.width),
          y: (clientY - rect.top) * (canvas.height / rect.height)
        };
      }

      function isAnyMoving() {
        return activeMiniGame.stones.some(s => s.alive && (Math.abs(s.vx) > 0.08 || Math.abs(s.vy) > 0.08));
      }

      function onDown(clientX, clientY) {
        if (!activeMiniGame || activeMiniGame.type !== 'alkkagi') return;
        if (activeMiniGame.shotsLeft <= 0 || isAnyMoving()) return;
        const pStone = activeMiniGame.stones[0];
        if (!pStone.alive) {
          pStone.alive = true;
          pStone.x = 160;
          pStone.y = 175;
          pStone.vx = 0;
          pStone.vy = 0;
        }
        const pos = getCanvasPos(clientX, clientY);
        if (Math.hypot(pos.x - pStone.x, pos.y - pStone.y) <= 34) {
          activeMiniGame.dragging = true;
          activeMiniGame.dragX = pos.x;
          activeMiniGame.dragY = pos.y;
        }
      }

      function onMove(clientX, clientY) {
        if (!activeMiniGame || !activeMiniGame.dragging) return;
        const pos = getCanvasPos(clientX, clientY);
        activeMiniGame.dragX = pos.x;
        activeMiniGame.dragY = pos.y;
      }

      function onUp() {
        if (!activeMiniGame || !activeMiniGame.dragging) return;
        activeMiniGame.dragging = false;
        const pStone = activeMiniGame.stones[0];
        const dx = pStone.x - activeMiniGame.dragX;
        const dy = pStone.y - activeMiniGame.dragY;
        const pull = Math.hypot(dx, dy);
        if (pull >= 10) {
          const power = Math.min(18, pull * 0.19);
          const ang = Math.atan2(dy, dx);
          pStone.vx = Math.cos(ang) * power;
          pStone.vy = Math.sin(ang) * power;
          activeMiniGame.shotsLeft -= 1;
          const shotEl = document.getElementById('alk-shots');
          if (shotEl) shotEl.innerText = activeMiniGame.shotsLeft;
          SoundFX.dice();
        }
      }

      canvas.addEventListener('mousedown', e => onDown(e.clientX, e.clientY));
      window.addEventListener('mousemove', e => onMove(e.clientX, e.clientY));
      window.addEventListener('mouseup', onUp);

      canvas.addEventListener('touchstart', e => {
        e.preventDefault();
        if (e.touches[0]) onDown(e.touches[0].clientX, e.touches[0].clientY);
      }, { passive: false });
      canvas.addEventListener('touchmove', e => {
        e.preventDefault();
        if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
      }, { passive: false });
      canvas.addEventListener('touchend', e => {
        e.preventDefault();
        onUp();
      }, { passive: false });

      let settledChecked = true;

      function loop() {
        if (!activeMiniGame || activeMiniGame.type !== 'alkkagi') return;
        const W = canvas.width;
        const H = canvas.height;
        const stones = activeMiniGame.stones;

        let moving = false;
        stones.forEach(s => {
          if (!s.alive) return;
          s.x += s.vx;
          s.y += s.vy;
          s.vx *= 0.965;
          s.vy *= 0.965;
          if (Math.abs(s.vx) < 0.08) s.vx = 0;
          if (Math.abs(s.vy) < 0.08) s.vy = 0;
          if (s.vx !== 0 || s.vy !== 0) {
            moving = true;
            settledChecked = false;
          }

          if (s.x < 8 || s.x > W - 8 || s.y < 8 || s.y > H - 8) {
            s.alive = false;
            s.vx = 0;
            s.vy = 0;
            if (!s.isPlayer) {
              activeMiniGame.knockedOut += 1;
              SoundFX.battle();
              const scEl = document.getElementById('alk-score');
              if (scEl) scEl.innerText = `${activeMiniGame.knockedOut} / 2`;
            }
          }
        });

        for (let i = 0; i < stones.length; i++) {
          for (let j = i + 1; j < stones.length; j++) {
            const a = stones[i];
            const b = stones[j];
            if (!a.alive || !b.alive) continue;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy);
            const minDist = a.r + b.r;
            if (dist > 0 && dist < minDist) {
              const nx = dx / dist;
              const ny = dy / dist;
              const overlap = (minDist - dist) / 2;
              a.x -= nx * overlap;
              a.y -= ny * overlap;
              b.x += nx * overlap;
              b.y += ny * overlap;

              const dvx = b.vx - a.vx;
              const dvy = b.vy - a.vy;
              const dot = dvx * nx + dvy * ny;
              if (dot < 0) {
                const imp = dot * 0.92;
                a.vx += imp * nx;
                a.vy += imp * ny;
                b.vx -= imp * nx;
                b.vy -= imp * ny;
                SoundFX.step();
              }
            }
          }
        }

        if (activeMiniGame.knockedOut >= 2) {
          openMiniGameRewardSelectModal(
            '장수 바둑돌 알까기',
            '⚫⚪ 적군 바둑돌 2개를 모두 판 밖으로 격파해 승리를 거두었습니다!'
          );
          return;
        }

        if (!moving && !settledChecked) {
          settledChecked = true;
          const pStone = stones[0];
          if (!pStone.alive && activeMiniGame.shotsLeft > 0) {
            pStone.alive = true;
            pStone.x = 160;
            pStone.y = 175;
          }
          if (activeMiniGame.shotsLeft <= 0 && activeMiniGame.knockedOut < 2) {
            finishMiniGameFail(
              '장수 바둑돌 알까기',
              `3발의 기회를 모두 사용했으나 적 돌 ${activeMiniGame.knockedOut}개만 격파했습니다.`
            );
            return;
          }
        }

        ctx.clearRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(92, 61, 30, 0.35)';
        ctx.lineWidth = 1;
        for (let gx = 32; gx < W; gx += 32) {
          ctx.beginPath(); ctx.moveTo(gx, 12); ctx.lineTo(gx, H - 12); ctx.stroke();
        }
        for (let gy = 32; gy < H; gy += 32) {
          ctx.beginPath(); ctx.moveTo(12, gy); ctx.lineTo(W - 12, gy); ctx.stroke();
        }

        const pStone = stones[0];
        if (activeMiniGame.dragging && pStone.alive) {
          const dx = pStone.x - activeMiniGame.dragX;
          const dy = pStone.y - activeMiniGame.dragY;
          ctx.strokeStyle = '#b91c1c';
          ctx.lineWidth = 3;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(pStone.x, pStone.y);
          ctx.lineTo(pStone.x + dx * 1.4, pStone.y + dy * 1.4);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        stones.forEach(s => {
          if (!s.alive) return;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fillStyle = s.isPlayer ? '#991b1b' : '#1f2937';
          ctx.fill();
          ctx.strokeStyle = s.isPlayer ? '#fcd34d' : '#e5e7eb';
          ctx.lineWidth = 2.5;
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 10px "Noto Serif KR", serif';
          ctx.textAlign = 'center';
          ctx.fillText(s.isPlayer ? '我' : '敵', s.x, s.y + 3.5);
        });

        activeMiniGame.rafId = requestAnimationFrame(loop);
      }

      activeMiniGame.rafId = requestAnimationFrame(loop);
    }

    /* ----------------------------------------------------------------------------
       9-1. 가도(길) 일반 돌발 이벤트
       ---------------------------------------------------------------------------- */
    function triggerRoadRandomEvent(factionKey, tileIdx) {
      const f = state.factions[factionKey];
      const meta = FACTIONS_META[factionKey];
      const isPlayer = (factionKey === state.playerFaction);
      const hasTaiping = f.treasures.includes('t_taiping');

      const scale = getWorldEconomyMetrics().growthScale;
      const scaleVal = (base) => Math.max(100, Math.round((base * scale) / 50) * 50);

      const events = [
        {
          id: 'envoy_escort',
          title: '황실 사신단 호송 보답!',
          good: true,
          run: () => {
            const goldGain = scaleVal(900 + Math.floor(Math.random() * 501));
            const troopGain = scaleVal(700 + Math.floor(Math.random() * 401));
            f.gold += goldGain;
            f.troops += troopGain;
            return `도적에게 포위된 황실 사신단을 구출해 호송한 보답으로 금화 <b>+${goldGain.toLocaleString()}냥</b>과 호위병 <b>+${troopGain.toLocaleString()}명</b>을 하사받았습니다!`;
          }
        },
        {
          id: 'volunteers',
          title: '의용병 합류!',
          good: true,
          run: () => {
            const gain = scaleVal(1100 + Math.floor(Math.random() * 501));
            f.troops += gain;
            return `천하통일의 대의에 감동한 의용병 <b>+${gain.toLocaleString()}명</b>이 본대에 합류했습니다!`;
          }
        },
        {
          id: 'bandits_join',
          title: '산적 무리 귀순!',
          good: true,
          run: () => {
            const gain = scaleVal(1000 + Math.floor(Math.random() * 501));
            f.troops += gain;
            return `거점을 잃고 방황하던 산적 무리 <b>+${gain.toLocaleString()}명</b>이 투항하여 정예병으로 편입되었습니다!`;
          }
        },
        {
          id: 'treasure',
          title: '고대 보물 상자 발견!',
          good: true,
          run: () => {
            const gain = scaleVal(1100 + Math.floor(Math.random() * 601));
            f.gold += gain;
            return `옛 왕조의 비밀 석실에서 금화 <b>+${gain.toLocaleString()}냥</b>을 발견했습니다!`;
          }
        },
        {
          id: 'legendary_treasure',
          title: '천하 유일 보물 발견!',
          good: true,
          run: () => {
            const available = TREASURE_CATALOG.filter(t => !findTreasureHolderFaction(t.id));
            if (available.length > 0) {
              const pick = available[Math.floor(Math.random() * available.length)];
              const res = grantUniqueTreasure(factionKey, pick.id);
              if (res.granted) {
                return `행군 중 기이한 인연으로 <b>전역 유일 보물 [${pick.icon} ${pick.name}]</b>을(를) 획득했습니다! (${pick.desc})`;
              }
            }
            const altGold = scaleVal(2400);
            f.gold += altGold;
            return `천하의 유일 보물들이 이미 각지 주인을 찾았으나, 대신 행운의 황금 <b>+${altGold.toLocaleString()}냥</b>을 획득했습니다!`;
          }
        },
        {
          id: 'sage_gift',
          title: '은둔 선인의 선물!',
          good: true,
          run: () => {
            if (Math.random() < 0.5) {
              const w = WEAPON_CATALOG[Math.floor(Math.random() * WEAPON_CATALOG.length)];
              f.weapons.push(w.id);
              return `산중의 기인(선인)을 만나 명품 무기 <b>[${w.name}]</b>을(를) 하사받았습니다!`;
            } else {
              const s = STRATAGEM_CATALOG[Math.floor(Math.random() * STRATAGEM_CATALOG.length)];
              f.stratagems.push(s.id);
              return `산중의 기인(선인)에게 비전 병법서 <b>[${s.name}]</b> 책략을 전수받았습니다!`;
            }
          }
        },
        {
          id: 'loot_weapon',
          title: '옛 격전지 유실 무기 습득!',
          good: true,
          run: () => {
            const w = WEAPON_CATALOG[Math.floor(Math.random() * 3)];
            f.weapons.push(w.id);
            return `수풀 속에서 빛나는 <b>[${w.name}]</b>을(를) 주워 무기고에 보관했습니다!`;
          }
        },
        {
          id: 'warhorse',
          title: '천리마 포획!',
          good: true,
          run: () => {
            state.generals.forEach(g => {
              if (g.faction === factionKey && g.hp > 0) g.hp = Math.min(g.maxHp, g.hp + 15);
            });
            return `준마를 얻어 군주와 장수들의 사기가 치솟았습니다! (생존 장수 전원 체력 +15 회복)`;
          }
        },
        {
          id: 'plague',
          title: '행군 중 전염병(역병) 발생!',
          good: false,
          run: () => {
            const loss = Math.min(f.troops, 200 + Math.floor(Math.random() * 301));
            f.troops -= loss;
            return `습한 늪지대를 지나다 역병이 돌아 병사 <b>-${loss.toLocaleString()}명</b>을 잃었습니다.`;
          }
        },
        {
          id: 'thief',
          title: '야간 도적 침입!',
          good: false,
          run: () => {
            const loss = Math.min(f.gold, 200 + Math.floor(Math.random() * 301));
            f.gold -= loss;
            return `야영 중 도적이 군자금 수레를 털어 금화 <b>-${loss.toLocaleString()}냥</b>을 도난당했습니다.`;
          }
        },
        {
          id: 'illness',
          title: '군주 와병 (행동 불능)!',
          good: false,
          run: () => {
            const days = 3 + Math.floor(Math.random() * 3);
            f.illDays = days;
            state.hasDoubleBonus = false;
            state.consecutiveDoubles = 0;
            return `과로와 풍토병으로 <b>${meta.lord}</b> 군주가 쓰러졌습니다! <b>${days}일간</b> 요양하며 턴이 자동 스킵됩니다.`;
          }
        }
      ];

      let ev = events[Math.floor(Math.random() * events.length)];
      if (hasTaiping && !ev.good) {
        ev = events[Math.floor(Math.random() * 8)];
      }
      const msg = ev.run();

      if (ev.good) SoundFX.win(); else SoundFX.bad();
      addLog(`✨ <b>[가도 돌발 · ${ev.title}]</b> ${meta.name}: ${msg}`, ev.good ? 'text-[#166534] font-bold' : 'text-[#991b1b] font-bold', factionKey);
      renderAll();

      if (isPlayer) {
        state.phase = 'MODAL';
        const sealBanner = ev.good
          ? `<div class="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#fef3c7] border border-[#c5a059] text-[#92400e] text-[11px] font-black mb-2">
               <span>✨ 길조 · 천운의 징조</span>
               <span class="px-1.5 py-0.5 rounded bg-[#c5a059] text-white text-[9px] font-royal">길(吉)</span>
             </div>`
          : `<div class="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#fee2e2] border border-[#991b1b] text-[#991b1b] text-[11px] font-black mb-2">
               <span>⚠️ 재난 · 행군 중 변고</span>
               <span class="px-1.5 py-0.5 rounded bg-[#991b1b] text-white text-[9px] font-royal">흉(凶)</span>
             </div>`;

        openModal(
          `돌발 이벤트 · ${ev.title}`,
          `${tileIdx + 1}번 가도 행군 중 기이한 일이 발생했습니다!`,
          `
            ${sealBanner}
            <div class="p-3.5 rounded-xl ${ev.good ? 'bg-[#f0fdf4] border border-[#166534]/50 text-[#14532d]' : 'bg-[#fef2f2] border border-[#991b1b]/50 text-[#7f1d1d]'} leading-relaxed font-medium">${msg}</div>
          `,
          [{ label: state.hasDoubleBonus ? '확인 (더블 보너스 턴 진행)' : '확인 (턴 종료)', cls: 'imperial-seal-btn font-bold', action: () => endTurn() }]
        );
      } else {
        setTimeout(() => endTurn(), 800);
      }
    }

    /* ----------------------------------------------------------------------------
       9-2. 빈 성지 도착
       ---------------------------------------------------------------------------- */
    function openNeutralCityModal(city, tile) {
      state.phase = 'MODAL';
      const pF = state.factions[state.playerFaction];
      const info = getCityGrowthInfo(city);
      const canBuy = pF.gold >= city.buyCost;
      const zoneLabel = getZonePartLabel(tile);
      const endLabel = state.hasDoubleBonus ? '지나가기 (더블 보너스 턴)' : '지나가기 (턴 종료)';

      openModal(
        `무주지 · ${city.name} (★${city.level})`,
        `${zoneLabel} (${city.span}칸 구역) · 주인 없는 전략 요충지입니다.`,
        `
          <div class="p-3 rounded-xl bg-[#f6efe2] border border-[#cbb99b] space-y-1.5">
            <div class="flex justify-between"><span class="text-[#6b5b4b]">성지 규모 / 성장률</span><b class="text-[#166534]">${city.span === 3 ? '큰 성(3칸)' : '작은 성(2칸)'} · +${info.totalRate}%</b></div>
            <div class="flex justify-between"><span class="text-[#6b5b4b]">주둔 수비 병사</span><b class="text-[#166534]">${city.troops.toLocaleString()}명</b></div>
            <div class="flex justify-between"><span class="text-[#6b5b4b]">성지 보유 금고</span><b class="text-[#b8862d]">${city.gold.toLocaleString()}냥</b></div>
            <div class="flex justify-between"><span class="text-[#6b5b4b]">점령 개척 비용</span><b class="text-[#991b1b]">${city.buyCost.toLocaleString()}냥</b></div>
          </div>
          <p class="text-[#5c4d3c]">점령 시 성지의 주둔 병력과 금고, 15일 결산 수익 및 30일 통과 징수 권한을 확보합니다.</p>
        `,
        [
          {
            label: endLabel,
            cls: 'bg-[#e7dcc4] hover:bg-[#d8c9ab] text-[#2d2218] border border-[#c5a059] font-bold',
            action: () => endTurn()
          },
          {
            label: canBuy ? `점령하기 (${city.buyCost.toLocaleString()}냥)` : '금화 부족',
            cls: canBuy ? 'bg-[#166534] hover:bg-[#14532d] text-white font-black' : 'bg-[#ede5d5] text-[#9c8c74] cursor-not-allowed',
            disabled: !canBuy,
            action: () => {
              pF.gold -= city.buyCost;
              city.owner = state.playerFaction;
              city.buildingId = null;
              recalcCityGrade(city);
              recalculateRoadCorridors(false);
              SoundFX.win();
              addLog(`🚩 ${FACTIONS_META[state.playerFaction].name}가 <b>[${city.name} ★${city.level}]</b>을(를) 점령했습니다! (성지 금고 ${city.gold.toLocaleString()}냥 승계 · 병력 및 금화 배치)`, 'text-[#166534] font-bold', state.playerFaction);
              renderAll();
              openFriendlyCityModal(city, tile);
            }
          }
        ]
      );
    }

    /* ----------------------------------------------------------------------------
       9-3. 아군 성지 도착 (병사 & 금화 슬라이더 분배)
       ---------------------------------------------------------------------------- */
    function openFriendlyCityModal(city, tile) {
      state.phase = 'MODAL';
      const pF = state.factions[state.playerFaction];
      const totalTroops = pF.troops + city.troops;
      const totalGold = pF.gold + city.gold;
      const zoneLabel = getZonePartLabel(tile);

      openModal(
        `아군 영지 · ${city.name} (★${city.level})`,
        `${zoneLabel} (${city.span}칸 구역) · 군주와 성지 자원을 재배분합니다.`,
        `
          <div class="space-y-3">
            <div class="p-3 rounded-xl bg-[#f6efe2] border border-[#cbb99b] space-y-2">
              <div class="flex justify-between items-center">
                <span class="font-bold text-[#166534]">병사 분배 (총 ${totalTroops.toLocaleString()}명)</span>
                <span class="text-[11px] text-[#5c4d3c]">성지 주둔: <b id="lbl-city-troops" class="text-[#166534]">${city.troops.toLocaleString()}</b>명</span>
              </div>
              <input id="slider-city-troops" type="range" min="0" max="${totalTroops}" step="100" value="${city.troops}" class="w-full" oninput="updateSliderPreview(${totalTroops}, ${totalGold}, ${city.span})">
              <div class="flex justify-between text-[11px] text-[#4a3f35]">
                <span>군주 본대: <b id="lbl-lord-troops" class="text-[#2d2218]">${pF.troops.toLocaleString()}</b>명</span>
                <span>성지 수비: <b id="lbl-city-troops-sub" class="text-[#166534]">${city.troops.toLocaleString()}</b>명</span>
              </div>
            </div>

            <div class="p-3 rounded-xl bg-[#f6efe2] border border-[#cbb99b] space-y-2">
              <div class="flex justify-between items-center">
                <span class="font-bold text-[#b8862d]">금화 분배 (총 ${totalGold.toLocaleString()}냥)</span>
                <span class="text-[11px] text-[#5c4d3c]">성지 금고: <b id="lbl-city-gold" class="text-[#b8862d]">${city.gold.toLocaleString()}</b>냥</span>
              </div>
              <input id="slider-city-gold" type="range" min="0" max="${totalGold}" step="100" value="${city.gold}" class="w-full" oninput="updateSliderPreview(${totalTroops}, ${totalGold}, ${city.span})">
              <div class="flex justify-between text-[11px] text-[#4a3f35]">
                <span>군주 군고: <b id="lbl-lord-gold" class="text-[#2d2218]">${pF.gold.toLocaleString()}</b>냥</span>
                <span>성지 금고: <b id="lbl-city-gold-sub" class="text-[#b8862d]">${city.gold.toLocaleString()}</b>냥</span>
              </div>
            </div>

            <div id="slider-grade-preview" class="p-2.5 rounded-xl bg-[#f0fdf4] border border-[#166534]/40 text-center text-[11px] text-[#14532d] font-bold">
              예상 성지 등급: ★${city.level}등급 · 15일 성장률 +${getCityGrowthInfo(city).totalRate}%
            </div>
          </div>
        ` + (() => {
          const curB = getCityBuildingObj(city);
          if (curB) {
            return `
              <div class="p-3 rounded-xl bg-[#fef3c7]/80 border border-[#c5a059] space-y-1 mt-3">
                <div class="flex items-center justify-between">
                  <span class="font-royal font-black text-xs text-[#78350f]">${curB.icon} 완공된 전용 건물: ${curB.name}</span>
                  <span class="px-2 py-0.5 rounded bg-[#166534] text-white text-[9px] font-black">${curB.effectTag}</span>
                </div>
                <p class="text-[11px] text-[#4a3f35]">${curB.desc}</p>
              </div>
            `;
          }
          if (city.level < 3) {
            return `
              <div class="p-3 rounded-xl bg-[#f6efe2] border border-[#cbb99b] text-[11px] text-[#6b5b4b] mt-3">
                🔒 <b>전용 건물 건설 잠금 (★3등급 달성 시 해금)</b> · 현재 ★${city.level}등급입니다. 성지 금화+병사를 늘려 ★3등급에 도달하면 전용 건물을 지을 수 있습니다.
              </div>
            `;
          }
          const cards = CITY_BUILDING_CATALOG.map(b => {
            const ok = pF.gold >= b.cost;
            return `
              <div class="p-2.5 rounded-xl bg-[#fffdf8] border border-[#c5a059] flex items-center justify-between gap-2">
                <div class="min-w-0">
                  <div class="font-royal font-black text-xs text-[#2d2218]">${b.icon} ${b.name} <span class="text-[10px] font-sans text-[#166534] font-black">[${b.effectTag}]</span></div>
                  <p class="text-[10px] text-[#5c4d3c] mt-0.5 leading-snug">${b.desc}</p>
                </div>
                <button type="button" onclick="buildCitySpecialBuilding('${city.id}', '${b.id}', true)" ${ok ? '' : 'disabled'} class="px-2.5 py-1.5 rounded-lg text-[11px] font-black shrink-0 ${ok ? 'imperial-seal-btn' : 'bg-[#e2d8c3] text-[#9c8c74] cursor-not-allowed'}">
                  ${b.cost.toLocaleString()}냥
                </button>
              </div>
            `;
          }).join('');
          return `
            <div class="p-3 rounded-xl bg-[#fef3c7]/60 border border-[#c5a059] space-y-2 mt-3">
              <div class="flex items-center justify-between">
                <span class="font-royal font-black text-xs text-[#92400e]">🏗️ 성지 전용 건물 건설 (★3 해금 · 성지당 1개)</span>
                <span class="text-[10px] font-bold text-[#166534]">★${city.level} 해금됨</span>
              </div>
              <div class="space-y-1.5">${cards}</div>
            </div>
          `;
        })(),
        [
          {
            label: state.hasDoubleBonus ? '분배 확정 (더블 보너스 턴)' : '분배 확정 (턴 종료)',
            cls: 'bg-[#166534] hover:bg-[#14532d] text-white font-black',
            action: () => {
              const newCityTroops = parseInt(document.getElementById('slider-city-troops').value, 10);
              const newCityGold = parseInt(document.getElementById('slider-city-gold').value, 10);
              city.troops = newCityTroops;
              pF.troops = totalTroops - newCityTroops;
              city.gold = newCityGold;
              pF.gold = totalGold - newCityGold;
              recalcCityGrade(city);
              SoundFX.coin();
              addLog(`🏰 [${city.name} ★${city.level}] 재배분 완료 (성지 병사 ${city.troops.toLocaleString()}명 · 성지 금고 ${city.gold.toLocaleString()}냥)`, 'text-[#166534] font-bold', state.playerFaction);
              endTurn();
            }
          }
        ]
      );
    }

    function updateSliderPreview(totalTroops, totalGold, span) {
      const cTroops = parseInt(document.getElementById('slider-city-troops').value, 10);
      const cGold = parseInt(document.getElementById('slider-city-gold').value, 10);
      const lTroops = totalTroops - cTroops;
      const lGold = totalGold - cGold;

      document.getElementById('lbl-city-troops').innerText = cTroops.toLocaleString();
      document.getElementById('lbl-city-troops-sub').innerText = cTroops.toLocaleString();
      document.getElementById('lbl-lord-troops').innerText = lTroops.toLocaleString();

      document.getElementById('lbl-city-gold').innerText = cGold.toLocaleString();
      document.getElementById('lbl-city-gold-sub').innerText = cGold.toLocaleString();
      document.getElementById('lbl-lord-gold').innerText = lGold.toLocaleString();
      document.getElementById('modal-gold-amount').innerText = `${lGold.toLocaleString()}냥`;

      const sum = cTroops + cGold;
      let grade = 1;
      let bonus = 0;
      for (const t of GRADE_THRESHOLDS) {
        if (sum >= t.minTotal) {
          grade = t.grade;
          bonus = t.bonusPct;
        }
      }
      const rate = (span === 3 ? 4 : 2) + bonus;
      const previewEl = document.getElementById('slider-grade-preview');
      if (previewEl) {
        previewEl.innerText = `예상 성지 등급: ★${grade}등급 (합계 ${sum.toLocaleString()}) · 15일 성장률 +${rate}%`;
      }
    }

    /* ----------------------------------------------------------------------------
       9-4. 적군 성지 도착
       ---------------------------------------------------------------------------- */
    function openEnemyCityModal(city, tile) {
      state.phase = 'MODAL';
      const pKey = state.playerFaction;
      const defKey = city.owner;
      const pF = state.factions[pKey];
      const defMeta = FACTIONS_META[defKey];
      const toll = calculateToll(city);
      const strat = getStrategistInfo(pKey);
      const zoneLabel = getZonePartLabel(tile);

      const canPayToll = pF.gold >= toll;
      const canBattle = pF.troops > 0;
      const hasPass = pF.stratagems.includes('pass') && isItemToggleOn('pass');

      if (!canBattle && !canPayToll && !hasPass) {
        triggerBetrayal(pKey, defKey, city);
        return;
      }

      const activePlotIds = ['ambush', 'plot', 'steal', 'chain', 'beauty', 'morale'].filter(id => pF.stratagems.includes(id) && isItemToggleOn(id));
      let plotHtml = '';
      if (activePlotIds.length > 0) {
        const btns = activePlotIds.map(id => {          const item = STRATAGEM_CATALOG.find(s => s.id === id);
          return `<button type="button" onclick="usePreemptiveStratagem('${city.id}', '${id}')" class="px-2.5 py-1.5 rounded-lg bg-[#dbeafe] hover:bg-[#bfdbfe] border border-[#1e40af]/50 text-[#1e3a8a] text-[11px] font-bold">📜 ${item.name} 시전</button>`;
        }).join('');
        plotHtml = `
          <div class="p-2.5 rounded-xl bg-[#eff6ff] border border-[#1e40af]/30 space-y-1.5">
            <div class="text-[11px] text-[#1e40af] font-bold">선제 계략 시전 (군사 ${strat.name} · 위력 ${strat.mult.toFixed(2)}배)</div>
            <div class="flex flex-wrap gap-1.5">${btns}</div>
          </div>
        `;
      }

      const passHtml = hasPass ? `
        <button type="button" onclick="useDiplomacyPass('${city.id}')" class="w-full py-2 rounded-xl bg-[#eff6ff] hover:bg-[#dbeafe] border border-[#1e40af] text-[#1e40af] font-black text-xs">
          🎟️ 특사 통행권 사용 (통행료 ${toll.toLocaleString()}냥 100% 면제)
        </button>
      ` : '';

      const defBonusPct = city.level * 12 + (city.isCapital ? 20 : 0) + ((city.buildingId === 'b_citadel') ? 18 : 0);

      openModal(
        `적군 성지 · ${city.name} (★${city.level})`,
        `${defMeta.name} (${defMeta.lord})의 ${zoneLabel} (${city.span}칸 구역) 진입`,
        `
          <div class="space-y-2.5">
            <div class="p-3 rounded-xl bg-[#f6efe2] border border-[#cbb99b] space-y-1">
              <div class="flex justify-between"><span class="text-[#6b5b4b]">성지 주둔 병력</span><b class="text-[#991b1b]">${city.troops.toLocaleString()}명 (방어 +${defBonusPct}%)</b></div>
              <div class="flex justify-between"><span class="text-[#6b5b4b]">요구 통행료</span><b class="text-[#b8862d]">${toll.toLocaleString()}냥</b></div>
              <div class="flex justify-between"><span class="text-[#6b5b4b]">아군 본대 병력</span><b class="text-[#166534]">${pF.troops.toLocaleString()}명</b></div>
            </div>
            ${plotHtml}
            ${passHtml}
            ${!canBattle ? `<div class="text-[11px] text-[#991b1b] font-bold">※ 보유 병사가 0명이어서 일기토 및 총공격이 불가합니다.</div>` : ''}
          </div>
        `,
        [
          {
            label: canPayToll ? `통행료 지불 (${toll.toLocaleString()}냥)` : `통행료 부족 (${toll.toLocaleString()}냥)`,
            cls: canPayToll ? 'bg-[#e7dcc4] hover:bg-[#d8c9ab] text-[#2d2218] border border-[#c5a059] font-bold' : 'bg-[#ede5d5] text-[#9c8c74] cursor-not-allowed',
            disabled: !canPayToll,
            action: () => {
              if (!tryPayCityToll(pKey, city)) return;
              SoundFX.coin();
              addLog(`💰 ${FACTIONS_META[pKey].name}가 [${city.name}] 성지에 통행료 ${toll.toLocaleString()}냥을 납부했습니다. (성지 금고 귀속)`, 'text-[#3a2e23]', pKey);
              endTurn();
            }
          },
          {
            label: '⚔️ 일기토 신청',
            cls: canBattle ? 'bg-[#1e40af] hover:bg-[#1e3a8a] text-white font-black' : 'bg-[#ede5d5] text-[#9c8c74] cursor-not-allowed',
            disabled: !canBattle,
            action: () => openPlayerDuelSelectModal(city)
          },
          {
            label: '🔥 총공격 (공성)',
            cls: canBattle ? 'imperial-seal-btn font-black' : 'bg-[#ede5d5] text-[#9c8c74] cursor-not-allowed',
            disabled: !canBattle,
            action: () => executeSiege(pKey, city)
          }
        ]
      );
    }

    function triggerBetrayal(victimKey, captorKey, city) {
      const candidates = state.generals.filter(g => g.faction === victimKey && !g.isLord && g.hp > 0);
      const targetList = candidates.length > 0 ? candidates : state.generals.filter(g => g.faction === victimKey && g.hp > 0);

      SoundFX.bad();
      if (targetList.length > 0) {
        const traitor = targetList[Math.floor(Math.random() * targetList.length)];
        traitor.faction = captorKey;
        const vName = FACTIONS_META[victimKey].name;
        const cName = FACTIONS_META[captorKey].name;
        addLog(`💔 <b>[배신 발생!]</b> 병사 0명·금화 부족으로 진퇴양난에 빠진 ${vName}의 <b>[${traitor.name}]</b> 장수가 배신하여 ${cName}로 투항했습니다!`, 'text-[#991b1b] font-bold', victimKey);

        if (victimKey === state.playerFaction) {
          openModal(
            '진퇴양난 · 장수 배신!',
            `[${city.name}] 성역에서 병사도 없고 통행료도 낼 수 없어 휘하 장수가 적에게 투항했습니다.`,
            `<div class="p-3 rounded-xl bg-[#fef2f2] border border-[#991b1b]/50 text-[#7f1d1d] font-medium"><b>${traitor.name}</b> 장수가 ${cName} 진영으로 배신하여 넘어갔습니다.</div>`,
            [{ label: '확인', cls: 'imperial-seal-btn font-bold', action: () => endTurn() }]
          );
          return;
        }
      }
      endTurn();
    }

    function useDiplomacyPass(cityId) {
      const city = state.cities.find(c => c.id === cityId);
      const pF = state.factions[state.playerFaction];
      const idx = pF.stratagems.indexOf('pass');
      if (idx !== -1) pF.stratagems.splice(idx, 1);
      SoundFX.coin();
      addLog(`🎟️ <b>[특사 통행권]</b>을 제시하여 [${city.name}] 통행료를 면제받고 통과했습니다!`, 'text-[#1e40af] font-bold', state.playerFaction);
      endTurn();
    }

    /* ----------------------------------------------------------------------------
       9-5. 책략 시전 및 간파의 진 / 반사경 처리
       ---------------------------------------------------------------------------- */
    function usePreemptiveStratagem(cityId, stratId) {
      const city = state.cities.find(c => c.id === cityId);
      const pKey = state.playerFaction;
      const defKey = city.owner;
      const pF = state.factions[pKey];
      const idx = pF.stratagems.indexOf(stratId);
      if (idx === -1) return;
      pF.stratagems.splice(idx, 1);

      resolveStratagemExecution(pKey, defKey, stratId, city);
      renderAll();
      openEnemyCityModal(city, state.tiles[pF.pos]);
    }

    function resolveStratagemExecution(attKey, defKey, stratId, city) {
      const attF = state.factions[attKey];
      const defF = state.factions[defKey];
      const attMeta = FACTIONS_META[attKey];
      const defMeta = FACTIONS_META[defKey];
      const attStrat = getStrategistInfo(attKey);
      const defStrat = getStrategistInfo(defKey);
      const item = STRATAGEM_CATALOG.find(s => s.id === stratId);

      if (stratId === 'morale') {
        const healAmt = Math.round(20 * attStrat.mult);
        state.generals.forEach(g => {
          if (g.faction === attKey && g.hp > 0) g.hp = Math.min(g.maxHp, g.hp + healAmt);
        });
        attF.moraleBuff = true;
        if (attStrat.gen) grantGeneralExp(attStrat.gen, 30);
        SoundFX.win();
        addLog(`🎺 <b>[사기 진작]</b> ${attMeta.name} 생존 장수 전원 체력 +${healAmt} 회복 및 전투 사기 버프 발동!`, 'text-[#166534] font-bold', attKey);
        return;
      }

      const canDefReflect = (defKey !== state.playerFaction) || isItemToggleOn('reflect');
      const reflectIdx = canDefReflect ? defF.stratagems.indexOf('reflect') : -1;
      if (reflectIdx !== -1) {
        defF.stratagems.splice(reflectIdx, 1);
        if (defStrat.gen) grantGeneralExp(defStrat.gen, 45);
        SoundFX.battle();
        addLog(`🪞 <b>[반사경 발동!]</b> ${defMeta.name} 군사 ${defStrat.name}가 [${item.name}]을(를) 역으로 반사했습니다!`, 'text-[#b8862d] font-bold', defKey);
        applyDebuffStratagem(defKey, attKey, stratId, null, defStrat.mult);
        return;
      }

      const canDefCounter = (defKey !== state.playerFaction) || isItemToggleOn('counter');
      const counterIdx = canDefCounter ? defF.stratagems.indexOf('counter') : -1;
      if (counterIdx !== -1) {
        defF.stratagems.splice(counterIdx, 1);
        if (defStrat.gen) grantGeneralExp(defStrat.gen, 35);
        SoundFX.click();
        addLog(`🛡️ <b>[간파의 진 발동!]</b> ${defMeta.name}가 ${attMeta.name}의 [${item.name}]을(를) 완벽히 무효화했습니다!`, 'text-[#1e40af] font-bold', defKey);
        return;
      }

      if (attStrat.gen) grantGeneralExp(attStrat.gen, 40);
      SoundFX.battle();
      addLog(`📜 <b>[${item.name} 성공!]</b> ${attMeta.name} 군사 ${attStrat.name}(${attStrat.mult.toFixed(2)}배)의 계략이 적중했습니다!`, 'text-[#1e40af] font-bold', attKey);
      applyDebuffStratagem(attKey, defKey, stratId, city, attStrat.mult);
    }

    function applyDebuffStratagem(winnerKey, loserKey, stratId, city, mult) {
      const winF = state.factions[winnerKey];
      const loseF = state.factions[loserKey];
      const winMeta = FACTIONS_META[winnerKey];
      const loseMeta = FACTIONS_META[loserKey];

      if (stratId === 'ambush') {
        const rate = Math.min(0.55, 0.30 * mult);
        if (city && city.troops > 0) {
          const dmg = Math.max(150, Math.round(city.troops * rate));
          city.troops = Math.max(0, city.troops - dmg);
          recalcCityGrade(city);
          addLog(`🏹 복병계 매복 기습으로 [${city.name}] 성지 수비병 ${dmg.toLocaleString()}명을 섬멸했습니다!`, 'text-[#b8862d] font-bold', winnerKey);
        } else {
          const dmg = Math.max(150, Math.round(loseF.troops * rate));
          loseF.troops = Math.max(0, loseF.troops - dmg);
          addLog(`🏹 복병계 매복 기습으로 ${loseMeta.name} 본대 병력 ${dmg.toLocaleString()}명에 타격을 입혔습니다!`, 'text-[#b8862d] font-bold', winnerKey);
        }
      } else if (stratId === 'plot') {
        const rate = Math.min(0.65, 0.25 * mult);
        if (city && city.troops > 0) {
          const dmg = Math.round(city.troops * rate);
          city.troops = Math.max(0, city.troops - dmg);
          recalcCityGrade(city);
          addLog(`🔥 이간계로 [${city.name}] 주둔 병력 ${dmg.toLocaleString()}명이 붕괴했습니다!`, 'text-[#b8862d] font-bold', winnerKey);
        } else {
          const dmg = Math.round(loseF.troops * rate);
          loseF.troops = Math.max(0, loseF.troops - dmg);
          addLog(`🔥 이간계로 ${loseMeta.name} 본대 병력 ${dmg.toLocaleString()}명이 와해되었습니다!`, 'text-[#b8862d] font-bold', winnerKey);
        }
      } else if (stratId === 'steal') {
        const rate = Math.min(0.55, 0.22 * mult);
        const stolen = Math.min(loseF.gold, Math.max(800, Math.round(loseF.gold * rate)));
        loseF.gold -= stolen;
        winF.gold += stolen;
        addLog(`💰 금고 탈취로 ${loseMeta.name}에서 금화 ${stolen.toLocaleString()}냥을 약탈했습니다!`, 'text-[#b8862d] font-bold', winnerKey);
      } else if (stratId === 'chain') {
        const targetTroops = city ? city.troops : loseF.troops;
        const dmg = Math.round(targetTroops * Math.min(0.55, 0.25 * mult));
        if (city) {
          city.troops = Math.max(0, city.troops - dmg);
          city.gold = Math.max(0, Math.round(city.gold * 0.75));
          recalcCityGrade(city);
          addLog(`⛓️ 연환계 화염으로 [${city.name}] 병력 ${dmg.toLocaleString()}명 및 금고 피해를 입혔습니다! (현재 ★${city.level})`, 'text-[#b8862d] font-bold', winnerKey);
        } else {
          loseF.troops = Math.max(0, loseF.troops - dmg);
          addLog(`⛓️ 연환계 화염으로 병력 ${dmg.toLocaleString()}명 피해를 입혔습니다!`, 'text-[#b8862d] font-bold', winnerKey);
        }
      } else if (stratId === 'beauty') {
        const stolen = Math.min(loseF.gold, Math.round(1200 * mult));
        loseF.gold -= stolen;
        winF.gold += stolen;
        addLog(`💃 미인계로 ${loseMeta.name} 금화 ${stolen.toLocaleString()}냥을 빼앗았습니다!`, 'text-[#b8862d] font-bold', winnerKey);

        const charmChance = Math.min(0.85, 0.35 * mult);
        const enemySubGens = state.generals.filter(g => g.faction === loserKey && !g.isLord && g.hp > 0);
        if (enemySubGens.length > 0 && Math.random() < charmChance) {
          const defected = enemySubGens[Math.floor(Math.random() * enemySubGens.length)];
          defected.faction = winnerKey;
          addLog(`💘 <b>[장수 전향!]</b> ${loseMeta.name}의 <b>[${defected.name}]</b> 장수가 회유에 넘어가 ${winMeta.name}에 합류했습니다!`, 'text-[#991b1b] font-bold', winnerKey);
        }
      }
    }

    /* ----------------------------------------------------------------------------
       9-6. 일기토 시스템
       ---------------------------------------------------------------------------- */
    function pickBestDuelist(factionKey) {
      const subs = state.generals.filter(g => g.faction === factionKey && !g.isLord && g.hp > 0);
      if (subs.length === 0) return null;
      return subs.reduce((best, cur) => getEffectiveStrength(cur) > getEffectiveStrength(best) ? cur : best, subs[0]);
    }

    function openPlayerDuelSelectModal(city) {
      const defKey = city.owner;
      const defGen = pickBestDuelist(defKey);
      const mySubs = state.generals.filter(g => g.faction === state.playerFaction && !g.isLord && g.hp > 0);

      if (!defGen || mySubs.length === 0) {
        addLog('⚠️ 일기토에 출진할 수 있는 휘하 장수가 없습니다.', 'text-[#991b1b] font-bold');
        openEnemyCityModal(city, state.tiles[state.factions[state.playerFaction].pos]);
        return;
      }

      const maxCapturable = previewDuelSurrenderMax(city.troops);
      const capHint = `확률 투항 최대 ${maxCapturable.toLocaleString()}명 (잔여 병력 한도 내)`;
      const defEff = getEffectiveStrength(defGen);

      const listHtml = mySubs.map(g => {
        const eff = getEffectiveStrength(g);
        const rate = calculateWinRate(g, defGen, state.playerFaction);
        return `
          <button type="button" onclick="resolveDuel('${city.id}', '${g.id}', '${defGen.id}')" class="w-full p-2.5 rounded-xl bg-[#fffdf8] hover:bg-[#f5ebd6] border border-[#c5a059] flex items-center justify-between text-left transition-all shadow-2xs">
            <div>
              <div class="font-black text-sm text-[#2d2218]">${g.name} <span class="text-[10px] text-[#1e40af] font-bold">Lv.${g.level}</span> <span class="text-[11px] font-bold text-[#b8862d]">(${getWeaponName(g.weapon)})</span></div>
              <div class="text-[11px] text-[#5c4d3c]">무력 ${g.str} (유효 <b class="text-[#166534]">${eff}</b>) · 체력 ${g.hp}/${g.maxHp}</div>
              <div class="text-[10px] text-[#92400e]">특성: ${getGeneralCombatTrait(g).name} · 명성 ${Number(g.fame)||0} · 전적 ${Number(g.duelWins)||0}승 ${Number(g.duelLosses)||0}패</div>
            </div>
            <div class="text-right">
              <span class="text-[10px] text-[#6b5b4b] block">예상 승률</span>
              <span class="text-sm font-black ${rate >= 90 ? 'text-[#166534]' : rate >= 50 ? 'text-[#b8862d]' : 'text-[#991b1b]'}">${rate}%</span>
            </div>
          </button>
        `;
      }).join('');

      openModal(
        `일기토 출진 장수 선택 · ${city.name}`,
        `성지 주둔 ${city.troops.toLocaleString()}명 (승리 시 ${capHint})`,
        `
          <div class="space-y-3">
            <div class="p-3 rounded-xl bg-[#fef2f2] border border-[#991b1b]/45">
              <div class="text-[10px] text-[#991b1b] font-black">적군 방어 대표 장수</div>
              <div class="flex justify-between items-center mt-1">
                <span class="font-royal text-sm font-black text-[#2d2218]">${defGen.name} Lv.${defGen.level} (${FACTIONS_META[defKey].name})</span>
                <span class="text-xs text-[#991b1b] font-black">유효무력 ${defEff} · 체력 ${defGen.hp}/${defGen.maxHp}</span>
              </div>
              <div class="text-[11px] text-[#5c4d3c] mt-0.5">기본무력 ${defGen.str} · 지력 ${defGen.int} · 무기: ${getWeaponName(defGen.weapon)}</div>
            </div>
            <div class="space-y-1.5">${listHtml}</div>
          </div>
        `,
        [
          {
            label: '일기토 취소 (돌아가기)',
            cls: 'bg-[#e7dcc4] hover:bg-[#d8c9ab] text-[#2d2218] border border-[#c5a059] font-bold',
            action: () => openEnemyCityModal(city, state.tiles[state.factions[state.playerFaction].pos])
          }
        ]
      );
    }

    function openPlayerDefenseDuelModal(aiKey, aiGen, city) {
      state.phase = 'MODAL';
      const aiMeta = FACTIONS_META[aiKey];
      const aiF = state.factions[aiKey];
      const aiEff = getEffectiveStrength(aiGen);
      const mySubs = state.generals.filter(g => g.faction === state.playerFaction && !g.isLord && g.hp > 0);
      const maxCaptureFromAI = previewDuelSurrenderMax(aiF.troops);
      const aiCapHint = `확률 투항 최대 ${maxCaptureFromAI.toLocaleString()}명 (잔여 병력 한도 내)`;

      const listHtml = mySubs.length > 0 ? mySubs.map(g => {
        const eff = getEffectiveStrength(g);
        const rate = calculateWinRate(g, aiGen, state.playerFaction);
        return `
          <button type="button" onclick="resolveDefenseDuel('${aiKey}', '${city.id}', '${g.id}', '${aiGen.id}')" class="w-full p-2.5 rounded-xl bg-[#fffdf8] hover:bg-[#f5ebd6] border border-[#c5a059] flex items-center justify-between text-left transition-all shadow-2xs">
            <div>
              <div class="font-black text-sm text-[#2d2218]">${g.name} <span class="text-[10px] text-[#1e40af] font-bold">Lv.${g.level}</span> <span class="text-[11px] font-bold text-[#b8862d]">(${getWeaponName(g.weapon)})</span></div>
              <div class="text-[11px] text-[#5c4d3c]">무력 ${g.str} (유효 <b class="text-[#166534]">${eff}</b>) · 체력 ${g.hp}/${g.maxHp}</div>
              <div class="text-[10px] text-[#92400e]">특성: ${getGeneralCombatTrait(g).name} · 명성 ${Number(g.fame)||0} · 전적 ${Number(g.duelWins)||0}승 ${Number(g.duelLosses)||0}패</div>
            </div>
            <div class="text-right">
              <span class="text-[10px] text-[#6b5b4b] block">방어 승률</span>
              <span class="text-sm font-black ${rate >= 90 ? 'text-[#166534]' : rate >= 50 ? 'text-[#b8862d]' : 'text-[#991b1b]'}">${rate}%</span>
            </div>
          </button>
        `;
      }).join('') : '<div class="text-[#6b5b4b] text-center py-2">출진 가능한 휘하 장수가 없습니다.</div>';

      openModal(
        `방어전 · ${aiMeta.name}의 일기토 도전!`,
        `[${city.name}] 성역 진입 (적 본대 ${aiF.troops.toLocaleString()}명 · 승리 시 ${aiCapHint})`,
        `
          <div class="space-y-3">
            <div class="p-3 rounded-xl bg-[#fef2f2] border border-[#991b1b]/45">
              <div class="text-[10px] text-[#991b1b] font-black">도전자 장수 정보</div>
              <div class="flex justify-between items-center mt-1">
                <span class="font-royal text-sm font-black text-[#2d2218]">${aiGen.name} Lv.${aiGen.level} (${aiMeta.name})</span>
                <span class="text-xs text-[#991b1b] font-black">유효무력 ${aiEff} · 체력 ${aiGen.hp}/${aiGen.maxHp}</span>
              </div>
              <div class="text-[11px] text-[#5c4d3c] mt-0.5">기본무력 ${aiGen.str} · 지력 ${aiGen.int} · 무기: ${getWeaponName(aiGen.weapon)}</div>
            </div>
            <div class="space-y-1.5">${listHtml}</div>
          </div>
        `,
        [
          {
            label: '일기토 포기 (통행료 면제)',
            cls: 'bg-[#e7dcc4] hover:bg-[#d8c9ab] text-[#2d2218] border border-[#c5a059] font-bold',
            action: () => {
              addLog(`🏳️ ${FACTIONS_META[state.playerFaction].name}가 일기토를 포기하고 ${aiMeta.name}의 통행료를 면제해주었습니다.`, 'text-[#5c4d3c]');
              endTurn();
            }
          }
        ]
      );
    }

    function applyDuelHpLoss(gen, isWinner) {
      const loss = isWinner ? (4 + Math.floor(Math.random() * 6)) : (10 + Math.floor(Math.random() * 6));
      gen.hp = Math.max(0, gen.hp - Math.min(15, loss));
      if (gen.hp === 0) {
        addLog(`☠️ <b>[장수 전사]</b> ${gen.name} 장수가 일기토 부상으로 사망했습니다!`, 'text-[#991b1b] font-bold');
        gen.faction = null;
      }
    }


    // 외부 웹 이미지 URL 매핑 테이블 (수집 완료된 29명 전체 장수 초상화 적용)
    const GENERAL_WEB_IMAGES = {
      g_guanyu:     'https://search.pstatic.net/sunny/?src=https%3A%2F%2Fi.namu.wiki%2Fi%2F4TurfuALLvNKeu5e4Gh5UgnnsyGTQ15yPsPXbjJxmpIfTDGQty_n_PxW696msx1Xbm366RKbOPFgH80OcFEzqg.webp&type=a340',
      g_liubei:     'https://search.pstatic.net/sunny/?src=https%3A%2F%2Fi1.ruliweb.com%2Fimg%2F20%2F04%2F05%2F1714877f441501e47.jpeg&type=a340',
      g_zhangfei:   'https://search.pstatic.net/sunny/?src=https%3A%2F%2Fi.namu.wiki%2Fi%2FtLh30-wSvQXGCLE5s-U1yntCYWUrI3EivUmcgXS5JU4wVc5g81aDalbE4vvJCGEEYJAKLGqABb6pcTln-F9dAw.webp&type=a340',
      g_zhaoyun:    'https://search.pstatic.net/common/?src=http%3A%2F%2Fblogfiles.naver.net%2Fdata35%2F2008%2F9%2F18%2F259%2F%25C1%25B6%25BF%25EE_%25BB%25EF%25B1%25B9%25C1%25F611_%25B1%25E4%25C0%25CC%25B9%25CC%25C1%25F6_%25BF%25F8%25BA%25BB_journeylark.jpg&type=a340',
      g_machao:     'https://search.pstatic.net/common/?src=http%3A%2F%2Fcafefiles.naver.net%2F20160203_259%2Fkreulzer_1454504228456WLvXz_PNG%2F%25B8%25B6%25C3%25CA%25B3%25EB%25C4%25C6.png&type=a340',
      g_huangzhong: 'https://search.pstatic.net/common/?src=http%3A%2F%2Fblogfiles.naver.net%2FMjAyNDAxMDlfMTE1%2FMDAxNzA0NzUzNzkyOTg1.w4o38YVW9neK4PUxx-TAx8KV7o7xA4XXCoEwffHwkGog.5294U2mtH-WQDbUso8bZF59B1j4ijFVPqWWg7FcGgt8g.JPEG.machoboy%2F%25B4%25D9%25BF%25EE%25B7%25CE%25B5%25E5%25C6%25C4%25C0%25CF%25A3%25DF20240109%25A3%25DF074205.jpg&type=a340',
      g_caocao:     'https://search.pstatic.net/common/?src=http%3A%2F%2Fblogfiles.naver.net%2F20141230_19%2Fmomo8_1419914789272FkHc9_PNG%2F%25C2%25F7%25C0%25CC%25C8%25AB_%25BB%25EF%25B1%25B9%25C1%25F6_1.PNG&type=a340',
      g_xiahoudun:  'https://search.pstatic.net/sunny/?src=https%3A%2F%2Fi.namu.wiki%2Fi%2F_L4ioFWsE6zLhNffNhRlVtMi3OoBFEwSp8xLqCwJIdLRSgFcaGNHbUCid6YTKGVIhanhjwR7DbHfyF90jhZY1Q.webp&type=a340',
      g_zhangliao:  'https://search.pstatic.net/sunny/?src=https%3A%2F%2Fi.namu.wiki%2Fi%2Fswpre-yiHndavjbYODEBsPEPu0jZdH8Bis3EELPBVP64NL_p-leYJ9Oq7mtQTBQyCoI5C9Cp1qtFI1GcCMAO0w.webp&type=a340',
      g_xuchu:      'https://search.pstatic.net/common/?src=http%3A%2F%2Fcafefiles.naver.net%2F20160218_199%2Fkreulzer_1455795969333EoLYi_PNG%2F%25C7%25E3%25C0%25FA.png&type=a340',
      g_xuhuang:    'https://search.pstatic.net/common/?src=http%3A%2F%2Fblogfiles.naver.net%2FMjAyMzA3MjJfMjM5%2FMDAxNjg5OTY5MDQ2ODkz.NwNSgL2J3dSm3rKDF_i7Mq2JkODCz1ETTZLYF8THhMwg.UvmsZaJ0hQOUr-cuBefYVpP6T1WSAAPguQ_nzRKRlHYg.PNG.kwac1981%2F%25BC%25AD%25C8%25B2.PNG&type=a340',
      g_guojia:     'https://search.pstatic.net/sunny/?src=https%3A%2F%2Fi.namu.wiki%2Fi%2FeH5pdaGH6cmwycGLM9n3ARWVRr5N79kbRKpjaQA8xxU56N-0WS9Z90hMAlciNenHDfSoKi3uIjXoifyc29MmGw.webp&type=a340',
      g_sunquan:    'https://search.pstatic.net/common/?src=http%3A%2F%2Fimgnews.naver.net%2Fimage%2F356%2F2019%2F08%2F30%2F0000035444_004_20190830115440268.jpg&type=a340',
      g_zhouyu:     'https://search.pstatic.net/common/?src=http%3A%2F%2Fcafefiles.naver.net%2F20160318_133%2Funtil2013_1458292228584fJSWv_PNG%2Fjoo1.png&type=a340',
      g_ganning:    'https://search.pstatic.net/sunny/?src=https%3A%2F%2Fi.namu.wiki%2Fi%2FrQVJQ6BtcHAyVPVVgXwPacxtFarpVNoVGEwshuh5gDvv9YQ44Ftq_Vy4_0gbZ94NiDlTM45RIQnX-7WsBf3syA.webp&type=a340',
      g_lumeng:     'https://search.pstatic.net/sunny/?src=https%3A%2F%2Fi.namu.wiki%2Fi%2FC5cFYXONfe5pa88G30gRP3dcUXtcXTUmOaqbXL-8sV0t4VEI2x-ERO5zzxX5M29LqBr76BC6SvX_NgOPi_1J9g.webp&type=a340',
      g_huanggai:   'https://search.pstatic.net/sunny/?src=https%3A%2F%2Fi.namu.wiki%2Fi%2FoMIDCLJ1pFULVFDSO2XclR8t82HrHVKKrTVfMLZ5NBrmFpGz94wJWdRQPVS8ubCVYjNUrvnZyZoEriv-ivQVOA.webp&type=a340',
      g_chengpu:    'https://search.pstatic.net/common/?src=http%3A%2F%2Fblogfiles.naver.net%2FMjAyMzAzMTBfODcg%2FMDAxNjc4NDI5OTQwMTUz.JkGLTJUggkOrE39ODZiZJn6dVcbrF9GzzRqr9hZnyjkg.2f4ClVyF4d_ggGhPB5MXS96gL-2_FuaD5JO1hbGesDog.JPEG.kind070611%2F%25BB%25EF%25B1%25B9%25C1%25F643.jpg&type=a340',
      g_zhugeliang: 'https://search.pstatic.net/sunny/?src=https%3A%2F%2Fi.namu.wiki%2Fi%2FlaAcfqdO_1pPDKKVi4UiXCnQ_ONM23QUm-QwGRZ3FBuwtKTmFwLg0vwgQWIJ88hPLY4yT_Tt3uSNv-M-htRsHw.webp&type=a340',
      g_simayi:     'https://search.pstatic.net/sunny/?src=https%3A%2F%2Fi.namu.wiki%2Fi%2Fl4RQDZ6oTSi0Uim6-68cgLMVLsx0Oa4Tt2KMbVqH3lKJBLN2CcknncH6y9Oz4U528il_Kk-5e_QIh4Kt30WNJg.webp&type=a340',
      g_pangtong:   'https://search.pstatic.net/sunny/?src=https%3A%2F%2Fi.namu.wiki%2Fi%2F37JFL29BylVx1OsuhtrlIuUer-EP3IlQh3QBSFjRwTuQrTx3SG3HLiCboY_CjMgeRiNBICAs2V6ZxbwtdZobGA.webp&type=a340',
      g_jiaxu:      'https://search.pstatic.net/sunny/?src=https%3A%2F%2Fi.namu.wiki%2Fi%2Fccrv9v1zY2MJfuXqKP6mxbQD5Cs7lLLc26C9NKui9e4gcPwo-BWS7mOd9zBp7wui4SFJ0bcKLVCqqnVwevd4xA.webp&type=a340',
      g_luxun:      'https://search.pstatic.net/common/?src=http%3A%2F%2Fcafefiles.naver.net%2FMjAxOTA3MTFfMjQ0%2FMDAxNTYyODIxMDg3OTM0.MdieAdU7JPS2JrhWhsfa4CMoMzmb4EeJyWXu75zz0MEg.SYULxXFka5u-Y6Xid1Yd_gMabos_9W3PRXP_bgIyTmEg.JPEG%2F001.jpg&type=a340',
      g_dianwei:    'https://search.pstatic.net/sunny/?src=https%3A%2F%2Fi.namu.wiki%2Fi%2F7T_PvUE_K5pAQ_HWfwuqsyej4g9Nr7IXulIHyPl0CTQ58Cgajd0qzTBDvYpRM7dQvf2QBjT5GxHK6b96IU4vJA.webp&type=a340',
      g_taishici:   'https://search.pstatic.net/common/?src=http%3A%2F%2Fcafefiles.naver.net%2FMjAyMDAxMjBfMTA5%2FMDAxNTc5NDU0NjIwNDI3.BkI4tCxuzUtKgWh_evxuH_3WLhIoi7cfAeHWnnChmB8g.aujcLnQS0yJmGSJC8vdMCx2sBKIr3SyTO6mmuLIQTLog.PNG%2F%25C5%25C2%25BB%25E7%25C0%25DA_%25BF%25F8%25BA%25BB_s14-1.png&type=a340',
      g_weiyan:     'https://search.pstatic.net/sunny/?src=https%3A%2F%2Fi.namu.wiki%2Fi%2FBBoLFOXijPJ4yfApQlYwKNdW7FCGvBff3NFlegM63Egyp9fyi3GABzqk7KG0Q-sXnQg_AF-4sGjR_6q_RskQvw.webp&type=a340',
      g_jiangwei:   'https://search.pstatic.net/common/?src=http%3A%2F%2Fblogfiles.naver.net%2F20141027_17%2Froyed_141437129988447uMy_PNG%2F%25B0%25AD%25C0%25AF2.PNG&type=a340',
      g_zhanghe:    'https://search.pstatic.net/sunny/?src=https%3A%2F%2Fi.namu.wiki%2Fi%2FqYwEICzJq8FwVcK5ls1Kse0ySED6j-yVQeKPXJKYTWGkUDk_ZRhcRMi1o6V5lidLTxPo_HBDR_rg8hVlKFvQmw.webp&type=a340',
      g_lvbu:       'https://search.pstatic.net/common/?src=http%3A%2F%2Fcafefiles.naver.net%2FMjAxOTA5MTNfMjY1%2FMDAxNTY4MzMzMjEzNTIy.SUuh23YaUoFSp-iH4yEQLBac2jyfYMYSM1bz8Aun6qgg.bpGGJW7O6VKZwZwIPCodZ5sZNouQCupHxoW0u44KI6Eg.JPEG%2F13.jpg&type=a340'
    };

    const GENERAL_PIXEL_SPECS = {
      g_liubei:     { skin: '#fed7aa', hair: '#1e293b', armor: '#166534', trim: '#fbbf24', head: 'crown_gold',   beard: 'imperial', eyes: 'gentle' },
      g_guanyu:     { skin: '#dc2626', hair: '#0f172a', armor: '#15803d', trim: '#f59e0b', head: 'hood_green',   beard: 'long',     eyes: 'fierce' },
      g_zhangfei:   { skin: '#a16207', hair: '#090d16', armor: '#14532d', trim: '#ef4444', head: 'helm_black',   beard: 'wild',     eyes: 'wide' },
      g_zhaoyun:    { skin: '#ffedd5', hair: '#1e293b', armor: '#f8fafc', trim: '#16a34a', head: 'helm_silver',  beard: 'none',     eyes: 'sharp' },
      g_machao:     { skin: '#fed7aa', hair: '#1e293b', armor: '#166534', trim: '#e2e8f0', head: 'helm_plume',   beard: 'short',    eyes: 'sharp' },
      g_huangzhong: { skin: '#fdba74', hair: '#f1f5f9', armor: '#166534', trim: '#f59e0b', head: 'band_gold',    beard: 'white_long', eyes: 'fierce' },

      g_caocao:     { skin: '#fed7aa', hair: '#1e293b', armor: '#1e3a8a', trim: '#fbbf24', head: 'crown_wei',    beard: 'imperial', eyes: 'sharp' },
      g_xiahoudun:  { skin: '#fdba74', hair: '#1e293b', armor: '#1e40af', trim: '#94a3b8', head: 'band_red',     beard: 'short',    eyes: 'eyepatch' },
      g_zhangliao:  { skin: '#fed7aa', hair: '#1e293b', armor: '#1d4ed8', trim: '#f59e0b', head: 'helm_plume',   beard: 'goatee',   eyes: 'sharp' },
      g_xuchu:      { skin: '#eab308', hair: '#1e293b', armor: '#1e3a8a', trim: '#cbd5e1', head: 'band_black',   beard: 'wild',     eyes: 'wide' },
      g_xuhuang:    { skin: '#fdba74', hair: '#1e293b', armor: '#1e40af', trim: '#f8fafc', head: 'hood_white',   beard: 'short',    eyes: 'gentle' },
      g_guojia:     { skin: '#ffedd5', hair: '#1e293b', armor: '#2563eb', trim: '#fef08a', head: 'scholar_wei',  beard: 'none',     eyes: 'gentle' },

      g_sunquan:    { skin: '#fed7aa', hair: '#7c2d12', armor: '#991b1b', trim: '#fbbf24', head: 'crown_wu',     beard: 'imperial', eyes: 'sharp' },
      g_zhouyu:     { skin: '#ffedd5', hair: '#1e293b', armor: '#b91c1c', trim: '#fde68a', head: 'band_gold',    beard: 'none',     eyes: 'sharp' },
      g_ganning:    { skin: '#fdba74', hair: '#1e293b', armor: '#991b1b', trim: '#f59e0b', head: 'band_red',     beard: 'none',     eyes: 'fierce' },
      g_lumeng:     { skin: '#fed7aa', hair: '#1e293b', armor: '#7f1d1d', trim: '#e2e8f0', head: 'scholar_wu',   beard: 'goatee',   eyes: 'gentle' },
      g_huanggai:   { skin: '#fdba74', hair: '#e2e8f0', armor: '#991b1b', trim: '#94a3b8', head: 'helm_silver',  beard: 'white_long', eyes: 'fierce' },
      g_chengpu:    { skin: '#fed7aa', hair: '#94a3b8', armor: '#7f1d1d', trim: '#f59e0b', head: 'helm_black',   beard: 'short',    eyes: 'gentle' },

      g_zhugeliang: { skin: '#ffedd5', hair: '#1e293b', armor: '#f8fafc', trim: '#0f172a', head: 'liangguan',    beard: 'goatee',   eyes: 'gentle', fan: true },
      g_simayi:     { skin: '#fed7aa', hair: '#1e293b', armor: '#312e81', trim: '#c084fc', head: 'scholar_wei',  beard: 'goatee',   eyes: 'sharp' },
      g_pangtong:   { skin: '#fdba74', hair: '#1e293b', armor: '#78350f', trim: '#fde68a', head: 'hood_black',   beard: 'short',    eyes: 'fierce' },
      g_jiaxu:      { skin: '#fed7aa', hair: '#334155', armor: '#1e293b', trim: '#94a3b8', head: 'hood_black',   beard: 'goatee',   eyes: 'sharp' },
      g_luxun:      { skin: '#ffedd5', hair: '#1e293b', armor: '#991b1b', trim: '#fef08a', head: 'scholar_wu',   beard: 'none',     eyes: 'gentle' },
      g_dianwei:    { skin: '#d97706', hair: '#0f172a', armor: '#1e3a8a', trim: '#ef4444', head: 'band_black',   beard: 'wild',     eyes: 'wide' },
      g_taishici:   { skin: '#fed7aa', hair: '#1e293b', armor: '#991b1b', trim: '#f59e0b', head: 'helm_plume',   beard: 'short',    eyes: 'sharp' },
      g_weiyan:     { skin: '#fdba74', hair: '#1e293b', armor: '#14532d', trim: '#dc2626', head: 'helm_black',   beard: 'short',    eyes: 'fierce' },
      g_jiangwei:   { skin: '#ffedd5', hair: '#1e293b', armor: '#15803d', trim: '#e2e8f0', head: 'helm_silver',  beard: 'none',     eyes: 'sharp' },
      g_zhanghe:    { skin: '#fed7aa', hair: '#1e293b', armor: '#1d4ed8', trim: '#fde68a', head: 'helm_plume',   beard: 'goatee',   eyes: 'gentle' },
      g_lvbu:       { skin: '#fed7aa', hair: '#0f172a', armor: '#7f1d1d', trim: '#fbbf24', head: 'helm_plume',   beard: 'none',     eyes: 'fierce' }
    };

    function getGeneralPortraitSvg(gen) {
      if (!gen) return '';
      const spec = GENERAL_PIXEL_SPECS[gen.id] || {
        skin: '#fed7aa', hair: '#1e293b', armor: '#78350f', trim: '#fbbf24', head: 'helm_silver', beard: 'short', eyes: 'sharp'
      };
      const bgHex = gen.faction === 'SHU' ? '#dcfce7' : gen.faction === 'WEI' ? '#dbeafe' : gen.faction === 'WU' ? '#fee2e2' : '#fef3c7';
      const borderHex = gen.faction === 'SHU' ? '#166534' : gen.faction === 'WEI' ? '#1e40af' : gen.faction === 'WU' ? '#991b1b' : '#c5a059';

      let headSvg = '';
      if (spec.head === 'crown_gold' || spec.head === 'crown_wei' || spec.head === 'crown_wu') {
        const crownCol = spec.head === 'crown_wei' ? '#1e3a8a' : spec.head === 'crown_wu' ? '#991b1b' : '#78350f';
        headSvg = `
          <rect x="11" y="5" width="14" height="5" fill="${crownCol}"/>
          <rect x="9" y="4" width="18" height="2" fill="#fbbf24"/>
          <rect x="16" y="2" width="4" height="3" fill="#f59e0b"/>
          <rect x="17" y="5" width="2" height="2" fill="#ef4444"/>
        `;
      } else if (spec.head === 'liangguan') {
        headSvg = `
          <rect x="12" y="2" width="12" height="8" fill="#1e293b"/>
          <rect x="13" y="3" width="10" height="2" fill="#f8fafc"/>
          <rect x="13" y="6" width="10" height="1.5" fill="#94a3b8"/>
        `;
      } else if (spec.head === 'hood_green' || spec.head === 'hood_white' || spec.head === 'hood_black') {
        const hCol = spec.head === 'hood_green' ? '#15803d' : spec.head === 'hood_white' ? '#f1f5f9' : '#1e293b';
        headSvg = `
          <rect x="10" y="5" width="16" height="6" rx="1" fill="${hCol}"/>
          <rect x="10" y="9" width="2" height="9" fill="${hCol}"/>
          <rect x="24" y="9" width="2" height="9" fill="${hCol}"/>
          <rect x="16" y="6" width="4" height="2" fill="#fbbf24"/>
        `;
      } else if (spec.head === 'scholar_wei' || spec.head === 'scholar_wu') {
        const sCol = spec.head === 'scholar_wei' ? '#1e3a8a' : '#7f1d1d';
        headSvg = `
          <rect x="11" y="4" width="14" height="6" fill="${sCol}"/>
          <rect x="8" y="6" width="3" height="2" fill="${sCol}"/>
          <rect x="25" y="6" width="3" height="2" fill="${sCol}"/>
          <rect x="16" y="5" width="4" height="2" fill="#fde68a"/>
        `;
      } else if (spec.head === 'helm_silver' || spec.head === 'helm_plume' || spec.head === 'helm_black') {
        const mCol = spec.head === 'helm_black' ? '#1e293b' : '#cbd5e1';
        const plume = spec.head === 'helm_plume' ? `<polygon points="18,0 14,4 22,4" fill="#ef4444"/><rect x="17" y="0" width="2" height="5" fill="#fbbf24"/>` : `<rect x="17" y="2" width="2" height="3" fill="#ef4444"/>`;
        headSvg = `
          ${plume}
          <polygon points="10,9 18,4 26,9" fill="${mCol}"/>
          <rect x="10" y="8" width="16" height="2.5" fill="#f59e0b"/>
          <rect x="10" y="10" width="2" height="7" fill="${mCol}"/>
          <rect x="24" y="10" width="2" height="7" fill="${mCol}"/>
        `;
      } else {
        const bCol = spec.head === 'band_red' ? '#dc2626' : spec.head === 'band_gold' ? '#d97706' : '#1e293b';
        headSvg = `
          <rect x="11" y="5" width="14" height="4" fill="${spec.hair}"/>
          <rect x="11" y="8" width="14" height="2.5" fill="${bCol}"/>
          <rect x="24" y="9" width="3" height="4" fill="${bCol}"/>
        `;
      }

      let eyesSvg = `
        <rect x="13" y="12" width="3" height="1.5" fill="#0f172a"/>
        <rect x="20" y="12" width="3" height="1.5" fill="#0f172a"/>
        <rect x="14" y="13.5" width="2" height="2" fill="#0f172a"/>
        <rect x="20" y="13.5" width="2" height="2" fill="#0f172a"/>
      `;
      if (spec.eyes === 'eyepatch') {
        eyesSvg = `
          <line x1="11" y1="10" x2="25" y2="16" stroke="#0f172a" stroke-width="1.2"/>
          <rect x="13" y="12" width="4" height="3.5" fill="#0f172a"/>
          <rect x="20" y="13" width="2" height="2" fill="#0f172a"/>
        `;
      } else if (spec.eyes === 'fierce' || spec.eyes === 'sharp') {
        eyesSvg = `
          <polygon points="12,11 16,12.5 12,13" fill="#0f172a"/>
          <polygon points="24,11 20,12.5 24,13" fill="#0f172a"/>
          <rect x="14" y="13" width="2" height="2" fill="#0f172a"/>
          <rect x="20" y="13" width="2" height="2" fill="#0f172a"/>
        `;
      }

      let beardSvg = '';
      if (spec.beard === 'long') {
        beardSvg = `<path d="M 13 18 L 23 18 L 21 31 L 18 34 L 15 31 Z" fill="#0f172a"/>`;
      } else if (spec.beard === 'white_long') {
        beardSvg = `<path d="M 13 18 L 23 18 L 21 30 L 18 33 L 15 30 Z" fill="#f1f5f9"/>`;
      } else if (spec.beard === 'wild') {
        beardSvg = `<path d="M 11 16 L 25 16 L 26 24 L 18 27 L 10 24 Z" fill="#0f172a"/>`;
      } else if (spec.beard === 'imperial') {
        beardSvg = `
          <rect x="14" y="17" width="8" height="1.5" fill="#1e293b"/>
          <path d="M 16 19 L 20 19 L 19 25 L 17 25 Z" fill="#1e293b"/>
        `;
      } else if (spec.beard === 'goatee' || spec.beard === 'short') {
        beardSvg = `<path d="M 15 18 L 21 18 L 19 23 L 17 23 Z" fill="#1e293b"/>`;
      }

      const fanSvg = spec.fan
        ? `<ellipse cx="28" cy="25" rx="4.5" ry="6" fill="#ffffff" stroke="#94a3b8" stroke-width="1"/><line x1="28" y1="25" x2="25" y2="34" stroke="#78350f" stroke-width="1.5"/>`
        : '';

      const weaponBadgeHtml = gen.weapon
        ? `<span class="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#fffdf8] border border-[#c5a059] shadow flex items-center justify-center">${getWeaponIconHtml(gen.weapon, 'w-3.5 h-3.5')}</span>`
        : '';

      const fallbackSvgHtml = `
        <svg viewBox="0 0 36 36" style="background-color:${bgHex}; border-color:${borderHex}; ${GENERAL_WEB_IMAGES[gen.id] ? 'display:none;' : ''}" class="w-12 h-12 rounded-xl border-2 shadow-sm pointer-events-none" shape-rendering="crispEdges" role="img" aria-label="${gen.name}">
          <rect x="6" y="21" width="24" height="14" rx="2" fill="${spec.armor}"/>
          <polygon points="13,21 18,28 23,21" fill="${spec.trim}"/>
          <rect x="6" y="21" width="4" height="5" fill="${spec.trim}"/>
          <rect x="26" y="21" width="4" height="5" fill="${spec.trim}"/>
          <rect x="12" y="9" width="12" height="11" fill="${spec.skin}"/>
          ${eyesSvg}
          ${beardSvg}
          ${headSvg}
          ${fanSvg}
        </svg>
      `;

      if (GENERAL_WEB_IMAGES[gen.id]) {
        return `
          <div class="relative w-12 h-12 mx-auto shrink-0">
            <img src="${GENERAL_WEB_IMAGES[gen.id]}" alt="${gen.name}" referrerpolicy="no-referrer" style="border-color:${borderHex};" class="w-12 h-12 rounded-xl border-2 bg-[#f6efe2] object-cover object-top shadow-sm pointer-events-none" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='block';">
            ${fallbackSvgHtml}
            ${weaponBadgeHtml}
          </div>
        `;
      }

      return `
        <div class="relative w-12 h-12 mx-auto shrink-0">
          ${fallbackSvgHtml}
          ${weaponBadgeHtml}
        </div>
      `;
    }

    function captureDuelSnapshot(gen) {
      return {
        hp: gen.hp,
        maxHp: gen.maxHp,
        exp: gen.exp,
        level: gen.level,
        reqExp: gen.level * 100
      };
    }

    function playDuelClimaxSequence(attGen, defGen, onComplete) {
      state.phase = 'MODAL';
      const attMeta = FACTIONS_META[attGen.faction] || FACTIONS_META.SHU;
      const defMeta = FACTIONS_META[defGen.faction] || FACTIONS_META.WEI;
      const wName = getWeaponName(attGen.weapon);
      const weaponPhrase = wName !== '없음' ? `<b>[${wName}]</b>을(를) 휘두르며` : '기합과 함께';

      const attHpPct = Math.max(0, Math.min(100, Math.round((attGen.hp / attGen.maxHp) * 100)));
      const defHpPct = Math.max(0, Math.min(100, Math.round((defGen.hp / defGen.maxHp) * 100)));
      const attReqExp = attGen.level * 100;
      const defReqExp = defGen.level * 100;
      const attExpPct = Math.max(0, Math.min(100, Math.round((attGen.exp / attReqExp) * 100)));
      const defExpPct = Math.max(0, Math.min(100, Math.round((defGen.exp / defReqExp) * 100)));

      const bouts = [
        `⚡ <b>[초반 격돌]</b> ${attGen.name}이(가) ${weaponPhrase} 전광석화처럼 돌진합니다!`,
        `🔥 <b>[중반 공방]</b> ${defGen.name}이(가) 칼날을 받아내며 맹렬히 반격합니다!`,
        `💥 <b>[종반 승부수]</b> 두 무장의 필살 일격이 허공에서 정면으로 충돌합니다!`
      ];

      let step = 0;
      const renderClash = () => {
        openModal(
          `⚔️ 일기토 격전 · ${attGen.name} vs ${defGen.name}`,
          `${attMeta.name} vs ${defMeta.name} · 생사를 건 3합 승부`,
          `
            <div class="duel-battlefield battle-step-${step}">
              <div class="duel-step-ribbon">${step === 0 ? '⚔ FIRST CLASH · 선봉 격돌' : step === 1 ? '🔥 COUNTER ATTACK · 반격 공방' : '💥 FINAL IMPACT · 최후의 격돌'}</div>
              <div class="space-y-3">
              <div class="grid grid-cols-11 items-center gap-1.5">
                <div class="col-span-5 p-2 rounded-xl border-2 ${attMeta.border} ${attMeta.subBg} text-center space-y-1">
                  <div class="${step === 0 ? 'duel-lunge-left' : step === 2 ? 'duel-impact' : ''}">${getGeneralPortraitSvg(attGen)}</div>
                  <div class="font-royal font-black text-xs text-[#2d2218]">${attGen.name} <span class="text-[9px] text-[#b8862d]">Lv.${attGen.level}</span></div>
                  <div class="text-[10px] font-bold ${attMeta.text}">유효무력 ${getEffectiveStrength(attGen)}</div>
                  <div class="space-y-0.5 text-left pt-0.5">
                    <div class="flex justify-between text-[9px] text-[#5c4d3c] font-bold">
                      <span>체력</span><span>${attGen.hp}/${attGen.maxHp}</span>
                    </div>
                    <div class="w-full h-1.5 rounded-full bg-[#e4d7be] overflow-hidden">
                      <div style="width:${attHpPct}%" class="h-full ${attHpPct > 40 ? 'bg-[#166534]' : 'bg-[#991b1b]'}"></div>
                    </div>
                    <div class="flex justify-between text-[9px] text-[#1e40af] font-bold pt-0.5">
                      <span>경험치</span><span>${attGen.exp}/${attReqExp}</span>
                    </div>
                    <div class="w-full h-1.5 rounded-full bg-[#dbeafe] overflow-hidden">
                      <div style="width:${attExpPct}%" class="h-full bg-[#2563eb]"></div>
                    </div>
                  </div>
                </div>
                <div class="col-span-1 text-center font-royal font-black text-sm text-[#991b1b]"><span class="duel-impact-core ${step === 2 ? 'duel-flash' : ''}">⚔</span></div>
                <div class="col-span-5 p-2 rounded-xl border-2 ${defMeta.border} ${defMeta.subBg} text-center space-y-1">
                  <div class="${step === 1 ? 'duel-lunge-right' : step === 2 ? 'duel-impact' : ''}">${getGeneralPortraitSvg(defGen)}</div>
                  <div class="font-royal font-black text-xs text-[#2d2218]">${defGen.name} <span class="text-[9px] text-[#b8862d]">Lv.${defGen.level}</span></div>
                  <div class="text-[10px] font-bold ${defMeta.text}">유효무력 ${getEffectiveStrength(defGen)}</div>
                  <div class="space-y-0.5 text-left pt-0.5">
                    <div class="flex justify-between text-[9px] text-[#5c4d3c] font-bold">
                      <span>체력</span><span>${defGen.hp}/${defGen.maxHp}</span>
                    </div>
                    <div class="w-full h-1.5 rounded-full bg-[#e4d7be] overflow-hidden">
                      <div style="width:${defHpPct}%" class="h-full ${defHpPct > 40 ? 'bg-[#166534]' : 'bg-[#991b1b]'}"></div>
                    </div>
                    <div class="flex justify-between text-[9px] text-[#1e40af] font-bold pt-0.5">
                      <span>경험치</span><span>${defGen.exp}/${defReqExp}</span>
                    </div>
                    <div class="w-full h-1.5 rounded-full bg-[#dbeafe] overflow-hidden">
                      <div style="width:${defExpPct}%" class="h-full bg-[#2563eb]"></div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="p-3 rounded-xl bg-[#2d2218] text-[#fce7b2] text-xs font-medium text-center leading-relaxed border border-[#c5a059] ${step === 2 ? 'duel-impact' : ''}">
                <div class="text-[9px] tracking-[.18em] text-[#d6b56f] font-black mb-1">${step === 0 ? 'FIRST CLASH' : step === 1 ? 'COUNTER ATTACK' : 'FINAL IMPACT'}</div>
                ${bouts[step]}
              </div>
              </div>
            </div>
          `,
          []
        );
      };

      SoundFX.battle();
      renderClash();

      const interval = setInterval(() => {
        step++;
        if (step < bouts.length) {
          SoundFX.step();
          renderClash();
        } else {
          clearInterval(interval);
          setTimeout(() => {
            triggerBoardShake();
            onComplete();
          }, getStepDelay(380));
        }
      }, getStepDelay(420));
    }

    function renderDuelVersusCard(leftGen, leftFactionKey, rightGen, rightFactionKey, leftWon, troopDeltaText, leftBefore, rightBefore, leftExpGain, rightExpGain) {
      const lMeta = FACTIONS_META[leftFactionKey];
      const rMeta = FACTIONS_META[rightFactionKey];

      const buildSide = (side, gen, meta, won, before) => {
        const b = before || captureDuelSnapshot(gen);
        const startHpPct = Math.max(0, Math.min(100, Math.round((b.hp / b.maxHp) * 100)));
        const startExpPct = Math.max(0, Math.min(100, Math.round((b.exp / b.reqExp) * 100)));
        const hpLoss = Math.max(0, b.hp - gen.hp);
        const expGain = side === 'left' ? (leftExpGain || 0) : (rightExpGain || 0);
        const leveledUp = gen.level > b.level;

        return `
          <div class="col-span-5 p-2.5 rounded-xl border-2 ${won ? 'border-[#166534] bg-[#f0fdf4]' : 'border-[#991b1b]/60 bg-[#fef2f2]/80'} text-center space-y-1">
            <span class="inline-block px-1.5 py-0.5 rounded text-[9px] font-black text-white ${won ? 'bg-[#166534]' : 'bg-[#786550]'}">${won ? '승리' : '패배'} · ${meta.short}</span>
            ${getGeneralPortraitSvg(gen)}
            <div class="font-royal font-black text-sm text-[#2d2218]">${gen.name}</div>
            <div class="text-[10px] text-[#4a3f35] font-bold">
              <span id="duel-${side}-lvl">Lv.${b.level}</span> · 유효무력 <b>${getEffectiveStrength(gen)}</b>
              ${leveledUp ? `<span id="duel-${side}-lvlup" class="hidden ml-1 px-1 py-0.2 rounded bg-[#f59e0b] text-white text-[8px] font-black animate-bounce">UP!</span>` : ''}
            </div>

            <div class="space-y-1 text-left pt-0.5">
              <div>
                <div class="flex justify-between items-center text-[9px] font-bold">
                  <span class="text-[#5c4d3c]">체력 <span id="duel-${side}-hp-txt">${b.hp}/${b.maxHp}</span></span>
                  ${hpLoss > 0 ? `<span class="text-[#991b1b] font-black">-${hpLoss}</span>` : ''}
                </div>
                <div class="w-full h-2 rounded-full bg-[#e4d7be] overflow-hidden border border-[#cbb99b]/60">
                  <div id="duel-${side}-hp-bar" style="width:${startHpPct}%; transition: width 0.75s cubic-bezier(0.22, 1, 0.36, 1);" class="h-full ${startHpPct > 40 ? 'bg-[#166534]' : 'bg-[#991b1b]'}"></div>
                </div>
              </div>

              <div>
                <div class="flex justify-between items-center text-[9px] font-bold">
                  <span class="text-[#1e40af]">경험치 <span id="duel-${side}-exp-txt">${b.exp}/${b.reqExp}</span></span>
                  ${expGain > 0 ? `<span class="text-[#166534] font-black">+${expGain}</span>` : ''}
                </div>
                <div class="w-full h-2 rounded-full bg-[#dbeafe] overflow-hidden border border-[#93c5fd]/70">
                  <div id="duel-${side}-exp-bar" style="width:${startExpPct}%; transition: width 0.8s cubic-bezier(0.22, 1, 0.36, 1);" class="h-full bg-gradient-to-r from-[#2563eb] to-[#38bdf8]"></div>
                </div>
              </div>
            </div>
          </div>
        `;
      };

      return `
        <div class="space-y-2.5">
          <div class="grid grid-cols-11 items-center gap-1.5">
            ${buildSide('left', leftGen, lMeta, leftWon, leftBefore)}
            <div class="col-span-1 text-center font-royal font-black text-xs text-[#c5a059]">VS</div>
            ${buildSide('right', rightGen, rMeta, !leftWon, rightBefore)}
          </div>

          <div class="p-2.5 rounded-xl ${leftWon ? 'bg-[#f0fdf4] border border-[#166534]/50 text-[#14532d]' : 'bg-[#fef2f2] border border-[#991b1b]/50 text-[#7f1d1d]'} text-center font-bold text-xs">
            ${troopDeltaText}
          </div>
        </div>
      `;
    }

    function animateDuelResultBars(leftGen, leftBefore, rightGen, rightBefore) {
      setTimeout(() => {
        const animateSide = (side, gen, before) => {
          if (!gen || !before) return;
          const hpBar = document.getElementById(`duel-${side}-hp-bar`);
          const hpTxt = document.getElementById(`duel-${side}-hp-txt`);
          const expBar = document.getElementById(`duel-${side}-exp-bar`);
          const expTxt = document.getElementById(`duel-${side}-exp-txt`);
          const lvlEl = document.getElementById(`duel-${side}-lvl`);
          const lvlUpBadge = document.getElementById(`duel-${side}-lvlup`);

          const endHpPct = Math.max(0, Math.min(100, Math.round((gen.hp / gen.maxHp) * 100)));
          if (hpBar) {
            hpBar.style.width = `${endHpPct}%`;
            hpBar.className = `h-full ${endHpPct > 40 ? 'bg-[#166534]' : 'bg-[#991b1b]'}`;
          }
          if (hpTxt) {
            hpTxt.innerText = `${gen.hp}/${gen.maxHp}`;
          }

          const endReqExp = gen.level * 100;
          const endExpPct = Math.max(0, Math.min(100, Math.round((gen.exp / endReqExp) * 100)));

          if (gen.level > before.level && expBar) {
            expBar.style.width = '100%';
            expBar.className = 'h-full bg-gradient-to-r from-[#f59e0b] to-[#fde047]';
            setTimeout(() => {
              if (lvlEl) lvlEl.innerText = `Lv.${gen.level}`;
              if (lvlUpBadge) lvlUpBadge.classList.remove('hidden');
              if (expTxt) expTxt.innerText = `${gen.exp}/${endReqExp}`;
              expBar.style.transition = 'none';
              expBar.style.width = '0%';
              void expBar.offsetWidth;
              expBar.style.transition = 'width 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
              expBar.className = 'h-full bg-gradient-to-r from-[#2563eb] to-[#38bdf8]';
              expBar.style.width = `${endExpPct}%`;
            }, 620);
          } else {
            if (expBar) expBar.style.width = `${endExpPct}%`;
            if (expTxt) expTxt.innerText = `${gen.exp}/${endReqExp}`;
          }
        };

        animateSide('left', leftGen, leftBefore);
        animateSide('right', rightGen, rightBefore);
      }, 180);
    }

    function resolveDuel(cityId, attGenId, defGenId) {
      const city = state.cities.find(c => c.id === cityId);
      const attGen = state.generals.find(g => g.id === attGenId);
      const defGen = state.generals.find(g => g.id === defGenId);
      const attKey = attGen.faction;
      const defKey = city.owner;

      if (attKey === state.playerFaction || defKey === state.playerFaction) {
        playDuelClimaxSequence(attGen, defGen, () => executeDuelOutcome(cityId, attGenId, defGenId));
      } else {
        executeDuelOutcome(cityId, attGenId, defGenId);
      }
    }

    function executeDuelOutcome(cityId, attGenId, defGenId) {
      const city = state.cities.find(c => c.id === cityId);
      const attGen = state.generals.find(g => g.id === attGenId);
      const defGen = state.generals.find(g => g.id === defGenId);
      const attKey = attGen.faction;
      const defKey = city.owner;
      const attF = state.factions[attKey];

      const attBefore = captureDuelSnapshot(attGen);
      const defBefore = captureDuelSnapshot(defGen);

      const winRate = calculateWinRate(attGen, defGen, attKey);
      attF.moraleBuff = false;
      const attWins = (Math.random() * 100) < winRate;

      SoundFX.battle();
      if (attWins) {
        attGen.duelWins = (Number(attGen.duelWins) || 0) + 1;
        attGen.fame = (Number(attGen.fame) || 0) + 10;
        defGen.duelLosses = (Number(defGen.duelLosses) || 0) + 1;
        defGen.fame = Math.max(0, (Number(defGen.fame) || 0) - 2);
        attGen.loyalty = Math.min(100, (Number(attGen.loyalty ?? 80)) + 2);
        defGen.loyalty = Math.max(0, (Number(defGen.loyalty ?? 80)) - 1);
        changeGeneralRelationship(attGen, defGen, -4);
        const captured = transferDuelTroops(attKey, city, true);
        applyDuelHpLoss(attGen, true);
        applyDuelHpLoss(defGen, false);
        grantGeneralExp(attGen, 60);
        grantGeneralExp(defGen, 20);
        recordBattleOutcome(attKey, true);
        recordBattleOutcome(defKey, false);
        spawnFloatingEffect(attF.pos, `+${captured.toLocaleString()}명 투항`, 'troops');
        addLog(`⚔️ <b>[일기토 승리!]</b> ${attGen.name}이(가) ${defGen.name}을(를) 제압하고 [${city.name}] 성지 병사 ${captured.toLocaleString()}명을 본대로 투항시켰습니다!`, 'text-[#166534] font-bold', attKey);

        if (attKey === state.playerFaction) {
          state.phase = 'MODAL';
          renderAll();
          openModal(
            `일기토 승리 · ${city.name}`,
            `${attGen.name} 장수가 적장 ${defGen.name}을(를) 격파했습니다!`,
            renderDuelVersusCard(attGen, attKey, defGen, defKey, true, `[${city.name}] 성지 주둔 병사 +${captured.toLocaleString()}명 아군 본대 투항!`, attBefore, defBefore, 60, 20),
            [{ label: state.hasDoubleBonus ? '승전 확인 (더블 보너스 턴)' : '승전 확인 (턴 종료)', cls: 'bg-[#166534] hover:bg-[#14532d] text-white font-black', action: () => endTurn() }]
          );
          animateDuelResultBars(attGen, attBefore, defGen, defBefore);
          return;
        }
      } else {
        attGen.duelLosses = (Number(attGen.duelLosses) || 0) + 1;
        attGen.fame = Math.max(0, (Number(attGen.fame) || 0) - 2);
        defGen.duelWins = (Number(defGen.duelWins) || 0) + 1;
        defGen.fame = (Number(defGen.fame) || 0) + 10;
        attGen.loyalty = Math.max(0, (Number(attGen.loyalty ?? 80)) - 1);
        defGen.loyalty = Math.min(100, (Number(defGen.loyalty ?? 80)) + 2);
        changeGeneralRelationship(attGen, defGen, -4);
        const lost = transferDuelTroops(attKey, city, false);
        applyDuelHpLoss(attGen, false);
        applyDuelHpLoss(defGen, true);
        grantGeneralExp(defGen, 60);
        grantGeneralExp(attGen, 20);
        recordBattleOutcome(attKey, false);
        recordBattleOutcome(defKey, true);
        addLog(`⚔️ <b>[일기토 패배]</b> ${attGen.name}이(가) ${defGen.name}에게 패해 본대 병사 ${lost.toLocaleString()}명이 [${city.name}] 성지 병사로 편입되었습니다.`, 'text-[#991b1b] font-bold', attKey);

        if (attKey === state.playerFaction) {
          state.phase = 'MODAL';
          renderAll();
          openModal(
            `일기토 패배 · ${city.name}`,
            `${attGen.name} 장수가 적장 ${defGen.name}에게 패배했습니다.`,
            renderDuelVersusCard(attGen, attKey, defGen, defKey, false, `아군 본대 병사 -${lost.toLocaleString()}명 이탈 → [${city.name}] 성지 편입`, attBefore, defBefore, 20, 60),
            [{ label: state.hasDoubleBonus ? '확인 (더블 보너스 턴)' : '확인 (턴 종료)', cls: 'imperial-seal-btn font-bold', action: () => endTurn() }]
          );
          animateDuelResultBars(attGen, attBefore, defGen, defBefore);
          return;
        }
      }
      endTurn();
    }

    function resolveDefenseDuel(aiKey, cityId, playerGenId, aiGenId) {
      const city = state.cities.find(c => c.id === cityId);
      const aiGen = state.generals.find(g => g.id === aiGenId);
      const pGen = state.generals.find(g => g.id === playerGenId);
      const pKey = state.playerFaction;
      const pF = state.factions[pKey];

      playDuelClimaxSequence(aiGen, pGen, () => {
        const pBefore = captureDuelSnapshot(pGen);
        const aiBefore = captureDuelSnapshot(aiGen);

        const pWinRate = calculateWinRate(pGen, aiGen, pKey);
        pF.moraleBuff = false;
        const pWins = (Math.random() * 100) < pWinRate;

        SoundFX.battle();
        if (pWins) {
          pGen.duelWins = (Number(pGen.duelWins) || 0) + 1;
          pGen.fame = (Number(pGen.fame) || 0) + 10;
          aiGen.duelLosses = (Number(aiGen.duelLosses) || 0) + 1;
          aiGen.fame = Math.max(0, (Number(aiGen.fame) || 0) - 2);
          pGen.loyalty = Math.min(100, (Number(pGen.loyalty ?? 80)) + 2);
          aiGen.loyalty = Math.max(0, (Number(aiGen.loyalty ?? 80)) - 1);
          changeGeneralRelationship(pGen, aiGen, -4);
          const captured = transferDuelTroops(aiKey, city, false);
          applyDuelHpLoss(pGen, true);
          applyDuelHpLoss(aiGen, false);
          grantGeneralExp(pGen, 60);
          grantGeneralExp(aiGen, 20);
          recordBattleOutcome(pKey, true);
          recordBattleOutcome(aiKey, false);
          addLog(`🛡️ <b>[방어 일기토 승리!]</b> ${pGen.name}이(가) ${aiGen.name}을(를) 격퇴해 적 본대 병사 ${captured.toLocaleString()}명이 [${city.name}] 성지 병사로 합류했습니다!`, 'text-[#166534] font-bold', pKey);

          state.phase = 'MODAL';
          renderAll();
          openModal(
            `방어 일기토 승리 · ${city.name}`,
            `${pGen.name} 장수가 적장 ${aiGen.name}의 도전을 격퇴했습니다!`,
            renderDuelVersusCard(pGen, pKey, aiGen, aiKey, true, `적 본대 병사 +${captured.toLocaleString()}명 → [${city.name}] 성지 수비대 합류!`, pBefore, aiBefore, 60, 20),
            [{ label: '승전 확인', cls: 'bg-[#166534] hover:bg-[#14532d] text-white font-black', action: () => endTurn() }]
          );
          animateDuelResultBars(pGen, pBefore, aiGen, aiBefore);
          return;
        } else {
          pGen.duelLosses = (Number(pGen.duelLosses) || 0) + 1;
          pGen.fame = Math.max(0, (Number(pGen.fame) || 0) - 2);
          aiGen.duelWins = (Number(aiGen.duelWins) || 0) + 1;
          aiGen.fame = (Number(aiGen.fame) || 0) + 10;
          pGen.loyalty = Math.max(0, (Number(pGen.loyalty ?? 80)) - 1);
          aiGen.loyalty = Math.min(100, (Number(aiGen.loyalty ?? 80)) + 2);
          changeGeneralRelationship(pGen, aiGen, -4);
          const lost = transferDuelTroops(aiKey, city, true);
          applyDuelHpLoss(pGen, false);
          applyDuelHpLoss(aiGen, true);
          grantGeneralExp(aiGen, 60);
          grantGeneralExp(pGen, 20);
          recordBattleOutcome(pKey, false);
          recordBattleOutcome(aiKey, true);
          addLog(`🛡️ <b>[방어 일기토 패배]</b> ${pGen.name}이(가) ${aiGen.name}에게 패해 [${city.name}] 성지 병사 ${lost.toLocaleString()}명이 적군 본대로 투항했습니다.`, 'text-[#991b1b] font-bold', pKey);

          state.phase = 'MODAL';
          renderAll();
          openModal(
            `방어 일기토 패배 · ${city.name}`,
            `${pGen.name} 장수가 적장 ${aiGen.name}에게 패배했습니다.`,
            renderDuelVersusCard(pGen, pKey, aiGen, aiKey, false, `[${city.name}] 성지 병사 -${lost.toLocaleString()}명 이탈 → 적 본대 투항`, pBefore, aiBefore, 20, 60),
            [{ label: '확인', cls: 'imperial-seal-btn font-bold', action: () => endTurn() }]
          );
          animateDuelResultBars(pGen, pBefore, aiGen, aiBefore);
          return;
        }
      });
    }

    /* ----------------------------------------------------------------------------
       9-7. 총공격 (공성전) 시스템
       ---------------------------------------------------------------------------- */
    function resolveNeutralLordConquest(defKey, attKey) {
      if (!NEUTRAL_FACTION_META[defKey]) return;
      const remainingCities = state.cities.filter(c => c.owner === defKey).length;
      if (remainingCities > 0) {
        addLog(`🛡️ <b>[중립 군주 수성]</b> ${FACTIONS_META[defKey].name}은(는) 아직 ${remainingCities}개 성을 보유하고 있어 항복하지 않았습니다.`, 'text-[#0f766e] font-bold', attKey);
        return;
      }
      const neutral = state.factions[defKey];
      if (neutral) neutral.eliminated = true;
      const surrendered = state.generals.filter(g => g.faction === defKey && g.hp > 0);
      surrendered.forEach(g => { g.faction = attKey; g.loyalty = Math.max(55, Number(g.loyalty) || 0); });
      addLog(`🏳️ <b>[중립 군주 멸망]</b> ${FACTIONS_META[defKey].lord}의 모든 성이 함락되어 세력이 멸망했습니다. 생존 장수 ${surrendered.length}명이 ${FACTIONS_META[attKey].name}에 투항했습니다!`, 'text-[#166534] font-bold', attKey);
    }

    function executeSiege(attKey, city) {
      const defKey = city.owner;
      const attF = state.factions[attKey];
      const attMeta = FACTIONS_META[attKey];
      const defMeta = FACTIONS_META[defKey];
      const attStrat = getStrategistInfo(attKey);
      const defStrat = getStrategistInfo(defKey);
      const involvesPlayer = (attKey === state.playerFaction || defKey === state.playerFaction);
      const attDoctrine = getFactionBattleDoctrine(attKey);
      const defDoctrine = getFactionBattleDoctrine(defKey);
      const attCommander = pickBestDuelist(attKey);
      const defCommander = pickBestDuelist(defKey);
      const attCommandBonus = attCommander ? Math.min(0.08, getEffectiveStrength(attCommander) * 0.0008) : 0;
      const defCommandBonus = defCommander ? Math.min(0.08, getEffectiveStrength(defCommander) * 0.0008) : 0;

      const lordAttackBuff = Math.max(0, Math.min(0.30, Number(attF.lordAttackBuff) || 0));
      let attMult = (attF.moraleBuff ? 1.15 : 1.0) * attDoctrine.attack * (1 + attCommandBonus + lordAttackBuff);
      attF.moraleBuff = false;
      if (lordAttackBuff > 0) {
        attF.lordAttackBuff = 0;
        addLog(`🐉 <b>[군주 고유 책략]</b> ${attMeta.name}의 공격 강화가 공성전에 적용되었습니다!`, 'text-[#1e40af] font-bold', attKey);
      }

      const canAttFire = (attKey !== state.playerFaction) || isItemToggleOn('fire');
      const fireIdx = canAttFire ? attF.stratagems.indexOf('fire') : -1;
      if (fireIdx !== -1) {
        attF.stratagems.splice(fireIdx, 1);
        attMult += 0.30 * attStrat.mult;
        addLog(`🔥 <b>[화공 계책 발동]</b> ${attMeta.name}의 화공으로 공성 공격력이 대폭 상승했습니다!`, 'text-[#b8862d] font-bold', attKey);
      }

      const citadelBonus = (city.buildingId === 'b_citadel') ? 0.18 : 0;
      const defF = state.factions[defKey];
      const lordDefenseBuff = Math.max(0, Math.min(0.30, Number(defF.lordDefenseBuff) || 0));      let defMult = (1.0 + city.level * 0.12 + (city.isCapital ? 0.20 : 0) + citadelBonus) * defDoctrine.defense * (1 + defCommandBonus + lordDefenseBuff);
      if (lordDefenseBuff > 0) {
        defF.lordDefenseBuff = 0;
        addLog(`🛡️ <b>[군주 고유 책략]</b> ${defMeta.name}의 수성 강화가 공성 방어에 적용되었습니다!`, 'text-[#991b1b] font-bold', defKey);
      }
      const canDefEmpty = (defKey !== state.playerFaction) || isItemToggleOn('empty');
      const emptyIdx = canDefEmpty ? defF.stratagems.indexOf('empty') : -1;
      if (emptyIdx !== -1) {
        defF.stratagems.splice(emptyIdx, 1);
        defMult += 0.45 * defStrat.mult;
        addLog(`🏯 <b>[공성계 발동!]</b> ${defMeta.name} 군사 ${defStrat.name}의 빈 성 계책으로 성지 방어력이 급상승했습니다!`, 'text-[#1e40af] font-bold', defKey);
      }

      const attPower = attF.troops * attMult;
      const defPower = Math.max(100, city.troops) * defMult;

      SoundFX.battle();
      triggerBoardShake();
      if (attPower > defPower) {
        const powerRatio = defPower / Math.max(1, attPower);
        // 승리해도 수비군이 전멸하지 않도록 전력 격차에 비례한 피해를 적용합니다.
        const defLossRate = Math.min(0.92, 0.62 + Math.random() * 0.10 + Math.min(0.20, Math.max(0, (attPower / Math.max(1, defPower) - 1) * 0.08)));
        const defLoss = city.troops > 0 ? Math.max(1, Math.round(city.troops * defLossRate)) : 0;

        const winLossRatio = 0.28 + Math.min(0.18, powerRatio * 0.18);
        const rawAttLoss = Math.round(defLoss * winLossRatio);
        const attLoss = attF.troops > 100
          ? Math.min(attF.troops - 100, Math.max(50, rawAttLoss))
          : Math.min(attF.troops, rawAttLoss);
        attF.troops = Math.max(100, attF.troops - attLoss);

        const garrisonAssign = Math.min(1500, Math.floor(attF.troops * 0.3));
        attF.troops -= garrisonAssign;
        city.owner = attKey;
        city.buildingId = null;
        city.troops = Math.max(300, garrisonAssign);
        resolveNeutralLordConquest(defKey, attKey);
        recalcCityGrade(city);
        recalculateRoadCorridors(false);

        state.generals.forEach(g => {
          if (g.faction === attKey && g.hp > 0) grantGeneralExp(g, 35);
        });

        recordBattleOutcome(attKey, true);
        recordBattleOutcome(defKey, false);

        addLog(`🏰 <b>[공성 승리!]</b> ${attMeta.name}가 [${city.name} ★${city.level}]을(를) 점령! (적 수비 ${Math.round(defLossRate * 100)}% 손실 -${defLoss.toLocaleString()}명 / 아군 비례 손실 -${attLoss.toLocaleString()}명 · 성지 금고 ${city.gold.toLocaleString()}냥 승계)`, 'text-[#166534] font-bold', attKey);

        if (involvesPlayer) {
          const isPlayerWin = (attKey === state.playerFaction);
          state.phase = 'MODAL';
          renderAll();
          openModal(
            isPlayerWin ? `공성 함락 성공 · ${city.name}` : `성지 함락 패배 · ${city.name}`,
            `${attMeta.name} 총공격 결과 · ${city.name} 영토 귀속`,
            `
              <div class="space-y-2.5">
                <div class="grid grid-cols-2 gap-2">
                  <div class="p-3 rounded-xl bg-[#f0fdf4] border border-[#166534]/50 text-center siege-win-reveal">
                    <div class="text-[10px] font-black text-[#166534]">공격군 (${attMeta.name})</div>
                    <div class="font-royal font-black text-sm text-[#2d2218] mt-0.5">공성 승리 · 점령</div>
                    <div class="text-[11px] text-[#991b1b] font-bold mt-1">비례 손실 -${attLoss.toLocaleString()}명</div>
                  </div>
                  <div class="p-3 rounded-xl bg-[#fef2f2] border border-[#991b1b]/50 text-center siege-loss-reveal">
                    <div class="text-[10px] font-black text-[#991b1b]">수비군 (${defMeta.name})</div>
                    <div class="font-royal font-black text-sm text-[#2d2218] mt-0.5">수비 패퇴 (${Math.round(defLossRate * 100)}% 손실)</div>
                    <div class="text-[11px] text-[#991b1b] font-bold mt-1">수비 손실 -${defLoss.toLocaleString()}명</div>
                  </div>
                </div>
                <div class="p-2.5 rounded-xl bg-[#f6efe2] border border-[#cbb99b] text-center text-[11px] font-bold text-[#3a2e23]">
                  현재 [${city.name} ★${city.level}] 주둔 ${city.troops.toLocaleString()}명 · 성지 금고 <span class="text-[#b8862d]">${city.gold.toLocaleString()}냥</span> 그대로 승계
                </div>
              </div>
            `,
            isPlayerWin
              ? [
                  {
                    label: state.hasDoubleBonus ? '현재 배치 유지 (더블 보너스 턴)' : '현재 배치 유지 (턴 종료)',
                    cls: 'bg-[#e7dcc4] hover:bg-[#d8c9ab] text-[#2d2218] border border-[#c5a059] font-bold',
                    action: () => endTurn()
                  },
                  {
                    label: '🏰 금화 · 병사 배치하기',
                    cls: 'bg-[#166534] hover:bg-[#14532d] text-white font-black',
                    action: () => openFriendlyCityModal(city, state.tiles[attF.pos])
                  }
                ]
              : [{ label: '확인', cls: 'imperial-seal-btn font-bold', action: () => endTurn() }]
          );
          return;
        }
      } else {
        const powerRatio = attPower / Math.max(1, defPower);
        // 패전군은 큰 피해를 입지만, 다음 턴 재기를 위한 병력은 일부 보존합니다.
        const attLossRate = Math.min(0.68, 0.38 + Math.random() * 0.12 + Math.min(0.18, Math.max(0, (defPower / Math.max(1, attPower) - 1) * 0.08)));
        const attLoss = attF.troops > 0 ? Math.min(attF.troops, Math.max(100, Math.round(attF.troops * attLossRate))) : 0;

        const winLossRatio = 0.18 + Math.min(0.12, powerRatio * 0.12);
        const rawDefLoss = Math.round(attLoss * winLossRatio);
        const defLoss = city.troops > 50
          ? Math.min(city.troops - 50, Math.max(30, rawDefLoss))
          : Math.min(city.troops, rawDefLoss);

        attF.troops = Math.max(0, attF.troops - attLoss);
        city.troops = Math.max(50, city.troops - defLoss);
        recalcCityGrade(city);

        state.generals.forEach(g => {
          if (g.faction === defKey && g.hp > 0) grantGeneralExp(g, 30);
        });

        recordBattleOutcome(attKey, false);
        recordBattleOutcome(defKey, true);

        addLog(`💥 <b>[공성 패배]</b> ${attMeta.name}가 [${city.name}] 공략에 실패! (공격군 ${Math.round(attLossRate * 100)}% 손실 -${attLoss.toLocaleString()}명 / 수비군 비례 손실 -${defLoss.toLocaleString()}명)`, 'text-[#991b1b] font-bold', attKey);

        if (involvesPlayer) {
          const isPlayerDefWin = (defKey === state.playerFaction);
          state.phase = 'MODAL';
          renderAll();
          openModal(
            isPlayerDefWin ? `성지 수성 성공 · ${city.name}` : `공성 작전 실패 · ${city.name}`,
            `${attMeta.name} 공성전 결과 · ${defMeta.name} 방어 성공`,
            `
              <div class="space-y-2.5">
                <div class="grid grid-cols-2 gap-2">
                  <div class="p-3 rounded-xl bg-[#fef2f2] border border-[#991b1b]/50 text-center siege-loss-reveal">
                    <div class="text-[10px] font-black text-[#991b1b]">공격군 (${attMeta.name})</div>
                    <div class="font-royal font-black text-sm text-[#2d2218] mt-0.5">공성 패퇴 (${Math.round(attLossRate * 100)}% 손실)</div>
                    <div class="text-[11px] text-[#991b1b] font-bold mt-1">병력 손실 -${attLoss.toLocaleString()}명</div>
                  </div>
                  <div class="p-3 rounded-xl bg-[#f0fdf4] border border-[#166534]/50 text-center siege-win-reveal">
                    <div class="text-[10px] font-black text-[#166534]">수비군 (${defMeta.name})</div>
                    <div class="font-royal font-black text-sm text-[#2d2218] mt-0.5">방어 성공</div>
                    <div class="text-[11px] text-[#b8862d] font-bold mt-1">비례 손실 -${defLoss.toLocaleString()}명</div>
                  </div>
                </div>
                <div class="p-2.5 rounded-xl bg-[#f6efe2] border border-[#cbb99b] text-center text-[11px] font-bold text-[#3a2e23]">
                  [${city.name} ★${city.level}] 잔여 수비 병력 ${city.troops.toLocaleString()}명 · 금고 ${city.gold.toLocaleString()}냥
                </div>
              </div>
            `,
            [{ label: !isPlayerDefWin && state.hasDoubleBonus ? '확인 (더블 보너스 턴)' : '확인', cls: isPlayerDefWin ? 'bg-[#166534] text-white font-black' : 'imperial-seal-btn font-bold', action: () => endTurn() }]
          );
          return;
        }
      }
      endTurn();
    }

    /* ============================================================================
       10. 특수 시설 10곳
       ============================================================================ */
    function openFacilityModal(tile) {
      state.phase = 'MODAL';
      const pKey = state.playerFaction;
      const pF = state.factions[pKey];
      const strat = getStrategistInfo(pKey);
      const exitLabel = state.hasDoubleBonus ? '나가기 (더블 보너스 턴)' : '나가기 (턴 종료)';

      if (tile.subtype === 'barracks') {
        const packs = [
          { troops: 1000, cost: 800 },
          { troops: 3000, cost: 2200 },
          { troops: 5000, cost: 3500 }
        ];
        const html = packs.map(pk => {
          const ok = pF.gold >= pk.cost;
          return `
            <div class="p-3 rounded-xl bg-[#f6efe2] border border-[#cbb99b] flex items-center justify-between">
              <div>
                <div class="font-black text-sm text-[#166534]">정예 병사 +${pk.troops.toLocaleString()}명 모집</div>
                <div class="text-[11px] text-[#5c4d3c]">군주 본대 병력에 즉시 합류합니다.</div>
              </div>
              <button type="button" onclick="buyTroops(${pk.troops}, ${pk.cost})" ${ok ? '' : 'disabled'} class="px-3 py-2 rounded-lg text-xs font-black ${ok ? 'bg-[#166534] hover:bg-[#14532d] text-white' : 'bg-[#e2d8c3] text-[#9c8c74] cursor-not-allowed'}">
                ${pk.cost.toLocaleString()}냥
              </button>
            </div>
          `;
        }).join('');

        openModal('병영 · 신병 모집', '군자금을 들여 정예 병력을 확충합니다.', `<div class="space-y-2">${html}</div>`, [
          { label: exitLabel, cls: 'bg-[#e7dcc4] hover:bg-[#d8c9ab] text-[#2d2218] border border-[#c5a059] font-bold', action: () => endTurn() }
        ]);
      } else if (tile.subtype === 'armory') {
        const html = WEAPON_CATALOG.map(w => {
          const ok = pF.gold >= w.cost;
          return `
            <div class="p-3 rounded-xl bg-[#f6efe2] border border-[#cbb99b] flex items-center justify-between gap-2">
              <div class="flex items-center gap-2.5 min-w-0">
                <div class="w-10 h-10 rounded-xl bg-[#fffdf8] border border-[#c5a059] flex items-center justify-center shrink-0 shadow-2xs">
                  ${getWeaponIconHtml(w.id, 'w-6 h-6')}
                </div>
                <div class="min-w-0">
                  <div class="font-black text-sm text-[#b8862d]">${w.name} <span class="text-[11px] text-[#3a2e23]">(${w.desc})</span></div>
                  <div class="text-[11px] text-[#5c4d3c] truncate">구매 시 무기고에 보관되며 장수에게 장착 가능</div>
                </div>
              </div>
              <button type="button" onclick="buyWeapon('${w.id}')" ${ok ? '' : 'disabled'} class="px-3 py-2 rounded-lg text-xs font-black shrink-0 ml-2 ${ok ? 'bg-[#b45309] hover:bg-[#92400e] text-white' : 'bg-[#e2d8c3] text-[#9c8c74] cursor-not-allowed'}">
                ${w.cost.toLocaleString()}냥
              </button>
            </div>
          `;
        }).join('');

        openModal('무기점 · 명품 병기 구매', '구매한 무기는 무기고에 저장되어 언제든 장착·교체할 수 있습니다.', `<div class="space-y-2">${html}</div>`, [
          { label: exitLabel, cls: 'bg-[#e7dcc4] hover:bg-[#d8c9ab] text-[#2d2218] border border-[#c5a059] font-bold', action: () => endTurn() }
        ]);
      } else if (tile.subtype === 'strategy') {
        const html = STRATAGEM_CATALOG.map(s => {
          const ok = pF.gold >= s.cost;
          const cnt = pF.stratagems.filter(id => id === s.id).length;
          return `
            <div class="p-2.5 rounded-xl bg-[#f6efe2] border border-[#cbb99b] flex items-center justify-between gap-2">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="font-black text-sm text-[#1e40af]">${s.name}</span>
                  <span class="px-1.5 py-0.5 rounded bg-[#fef3c7] border border-[#c5a059]/40 text-[10px] text-[#92400e] font-bold">${s.tag}</span>
                  ${cnt > 0 ? `<span class="text-[10px] text-[#166534] font-black">보유 ${cnt}</span>` : ''}
                </div>
                <p class="text-[11px] text-[#5c4d3c] mt-0.5 leading-snug">${s.desc}</p>
              </div>
              <button type="button" onclick="buyStratagem('${s.id}')" ${ok ? '' : 'disabled'} class="px-3 py-2 rounded-lg text-xs font-black shrink-0 ${ok ? 'bg-[#1e40af] hover:bg-[#1e3a8a] text-white' : 'bg-[#e2d8c3] text-[#9c8c74] cursor-not-allowed'}">
                ${s.cost.toLocaleString()}냥
              </button>
            </div>
          `;
        }).join('');

        openModal(
          '지략실 · 14대 비책 상점',
          `아군 군사 ${strat.name}(지력 ${strat.int}) 기준 책략 위력 ${strat.mult.toFixed(2)}배 적용`,
          `<div class="space-y-2">${html}</div>`,
          [{ label: exitLabel, cls: 'bg-[#e7dcc4] hover:bg-[#d8c9ab] text-[#2d2218] border border-[#c5a059] font-bold', action: () => endTurn() }]
        );
      } else if (tile.subtype === 'tavern') {
        const injured = state.generals.filter(g => g.faction === pKey && g.hp > 0 && g.hp < g.maxHp);
        const freePool = state.generals.filter(g => g.faction === null && g.hp > 0);
        const canHeal = injured.length > 0 && pF.gold >= 800;

        const freeHtml = freePool.length > 0 ? freePool.map(fg => {
          const cost = 2500 + Math.max(0, (Math.max(fg.str, fg.int) - 85) * 80);
          const ok = pF.gold >= cost;
          return `
            <div class="p-2.5 rounded-xl bg-[#fffdf8] border border-[#cbb99b] flex items-center justify-between gap-2">
              <div class="flex items-center gap-2.5 min-w-0">
                <div class="shrink-0">${getGeneralPortraitSvg(fg)}</div>
                <div class="min-w-0">
                  <div class="font-royal font-black text-sm text-[#2d2218]">${fg.name}</div>
                  <div class="text-[11px] text-[#5c4d3c]">무력 <b class="text-[#991b1b]">${fg.str}</b> · 지력 <b class="text-[#1e40af]">${fg.int}</b> · 체력 ${fg.hp}/${fg.maxHp}</div>
                </div>
              </div>
              <button type="button" onclick="recruitFreeGeneral('${fg.id}', ${cost})" ${ok ? '' : 'disabled'} class="px-3 py-1.5 rounded-lg text-xs font-black shrink-0 ${ok ? 'imperial-seal-btn' : 'bg-[#e2d8c3] text-[#9c8c74] cursor-not-allowed'}">
                등용 (${cost.toLocaleString()}냥)
              </button>
            </div>
          `;
        }).join('') : '<div class="text-[#6b5b4b] text-center py-2">현재 등용 가능한 재야 명장이 모두 합류했습니다.</div>';

        openModal(
          '객잔 · 휴양 및 명장 등용',
          '부상당한 장수를 치료하거나 천하의 재야 인재를 등용합니다.',
          `
            <div class="space-y-3">
              <div class="p-3 rounded-xl bg-[#f0fdf4] border border-[#166534]/40 flex items-center justify-between">
                <div>
                  <div class="font-black text-sm text-[#166534]">부상 장수 전원 치료</div>
                  <div class="text-[11px] text-[#3a2e23]">부상 중인 아군 장수(${injured.length}명) 최대 체력 완치</div>
                </div>
                <button type="button" onclick="healAllGenerals()" ${canHeal ? '' : 'disabled'} class="px-3 py-2 rounded-lg text-xs font-black ${canHeal ? 'bg-[#166534] hover:bg-[#14532d] text-white' : 'bg-[#e2d8c3] text-[#9c8c74] cursor-not-allowed'}">
                  800냥
                </button>
              </div>
              <div class="font-black text-[#b8862d] text-xs">전역 유일 재야 명장 목록</div>
              <div class="space-y-1.5">${freeHtml}</div>
            </div>
          `,
          [{ label: exitLabel, cls: 'bg-[#e7dcc4] hover:bg-[#d8c9ab] text-[#2d2218] border border-[#c5a059] font-bold', action: () => endTurn() }]
        );
      } else if (tile.subtype === 'blackmarket') {
        const treasureHtml = REPLICA_TREASURE_CATALOG.map(rep => {
          const alreadyOwned = Array.isArray(pF.replicas) && pF.replicas.includes(rep.id);
          const ok = !alreadyOwned && pF.gold >= rep.cost;
          const origHolder = findTreasureHolderFaction(rep.baseId);
          const holderBadge = origHolder ? ` · 원본:${FACTIONS_META[origHolder].short}` : ' · 원본미출현';
          return `
            <div class="p-2.5 rounded-xl bg-[#faf5ff] border border-[#9333ea]/40 flex items-center justify-between gap-2">
              <div class="min-w-0">
                <div class="font-royal font-black text-sm text-[#581c87]">${rep.icon} ${rep.name} <span class="text-[10px] font-sans text-[#6b21a8]">(${alreadyOwned ? '구매완료 · 1개한정' : '군주별1개한정'}${holderBadge})</span></div>
                <p class="text-[11px] text-[#4a3f35] mt-0.5 leading-snug">${rep.desc}</p>
              </div>
              <button type="button" onclick="buyReplicaFromBlackMarket('${rep.id}')" ${ok ? '' : 'disabled'} class="px-3 py-2 rounded-lg text-xs font-black shrink-0 ${alreadyOwned ? 'bg-[#cbb99b] text-[#5c4d3c] cursor-not-allowed' : ok ? 'bg-[#6b21a8] hover:bg-[#581c87] text-white' : 'bg-[#e2d8c3] text-[#9c8c74] cursor-not-allowed'}">
                ${alreadyOwned ? '보유중' : `${rep.cost.toLocaleString()}냥`}
              </button>
            </div>
          `;
        }).join('');

        const rareWeapons = WEAPON_CATALOG.filter(w => w.strBonus >= 10).map(w => {
          const ok = pF.gold >= w.cost;
          return `
            <div class="p-2.5 rounded-xl bg-[#fffdf8] border border-[#cbb99b] flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <div class="w-7 h-7 rounded-lg bg-[#fef3c7] border border-[#c5a059]/60 flex items-center justify-center shrink-0">
                  ${getWeaponIconHtml(w.id, 'w-4 h-4')}
                </div>
                <div class="font-black text-xs text-[#b8862d]">${w.name} <span class="text-[#5c4d3c] font-normal">(${w.desc})</span></div>
              </div>
              <button type="button" onclick="buyWeapon('${w.id}')" ${ok ? '' : 'disabled'} class="px-2.5 py-1.5 rounded-lg text-xs font-black ${ok ? 'bg-[#b45309] text-white' : 'bg-[#e2d8c3] text-[#9c8c74] cursor-not-allowed'}">
                ${w.cost.toLocaleString()}냥
              </button>
            </div>
          `;
        }).join('');

        openModal(
          '🏴‍☠️ 중원 암시장 · 기보 & 희귀 병기',
          '중앙 교차로의 비밀 암시장에서 천하 4대 기보와 희귀 명기를 밀거래합니다.',
          `
            <div class="space-y-2.5">
              <div class="text-[11px] font-black text-[#6b21a8]">천하 4대 기보 밀거래</div>
              <div class="space-y-1.5">${treasureHtml}</div>
              <div class="text-[11px] font-black text-[#b8862d] pt-1">희귀 명품 병기</div>
              <div class="space-y-1.5">${rareWeapons}</div>
            </div>
          `,
          [{ label: exitLabel, cls: 'bg-[#e7dcc4] hover:bg-[#d8c9ab] text-[#2d2218] border border-[#c5a059] font-bold', action: () => endTurn() }]
        );
      } else if (tile.subtype === 'fortune') {
        const canDivination = pF.gold >= 1000;
        const canTrain = pF.gold >= 1800;
        const canCure = pF.illDays > 0 && pF.gold >= 900;

        openModal(
          '🔮 서북 점술소 · 천기 누설 & 특훈',
          '산중의 도사가 천기를 읽어 운명을 점치고 장수를 단련시킵니다.',
          `
            <div class="space-y-2.5">
              <div class="p-3 rounded-xl bg-[#f0fdfa] border border-[#0f766e]/40 flex items-center justify-between gap-2">
                <div>
                  <div class="font-black text-sm text-[#115e59]">🎲 길흉 천기 점괘 (1회)</div>
                  <div class="text-[11px] text-[#3a2e23] mt-0.5">대길 시 금화 +2,800냥 또는 병사 +2,200명, 소길 시 책략 1종 획득!</div>
                </div>
                <button type="button" onclick="useFortuneDivination()" ${canDivination ? '' : 'disabled'} class="px-3 py-2 rounded-lg text-xs font-black shrink-0 ${canDivination ? 'bg-[#0f766e] hover:bg-[#115e59] text-white' : 'bg-[#e2d8c3] text-[#9c8c74] cursor-not-allowed'}">
                  1,000냥
                </button>
              </div>

              <div class="p-3 rounded-xl bg-[#fef3c7]/70 border border-[#c5a059] flex items-center justify-between gap-2">
                <div>
                  <div class="font-black text-sm text-[#92400e]">⚡ 장수 비전 특훈 (영구 강화)</div>
                  <div class="text-[11px] text-[#3a2e23] mt-0.5">아군 무작위 장수 1명의 무력 +3, 지력 +3 영구 상승 및 체력 회복</div>
                </div>
                <button type="button" onclick="useFortuneTraining()" ${canTrain ? '' : 'disabled'} class="px-3 py-2 rounded-lg text-xs font-black shrink-0 ${canTrain ? 'bg-[#b45309] hover:bg-[#92400e] text-white' : 'bg-[#e2d8c3] text-[#9c8c74] cursor-not-allowed'}">
                  1,800냥
                </button>
              </div>

              <div class="p-3 rounded-xl bg-[#fffdf8] border border-[#cbb99b] flex items-center justify-between gap-2">
                <div>
                  <div class="font-black text-sm text-[#991b1b]">💊 신비의 영약 처방</div>
                  <div class="text-[11px] text-[#3a2e23] mt-0.5">군주 와병 상태 즉시 완치 (현재 와병 ${pF.illDays}일)</div>
                </div>
                <button type="button" onclick="useFortuneCure()" ${canCure ? '' : 'disabled'} class="px-3 py-2 rounded-lg text-xs font-black shrink-0 ${canCure ? 'imperial-seal-btn' : 'bg-[#e2d8c3] text-[#9c8c74] cursor-not-allowed'}">
                  900냥
                </button>
              </div>
            </div>
          `,
          [{ label: exitLabel, cls: 'bg-[#e7dcc4] hover:bg-[#d8c9ab] text-[#2d2218] border border-[#c5a059] font-bold', action: () => endTurn() }]
        );
      }
    }

    function buyReplicaFromBlackMarket(replicaId) {
      const pF = state.factions[state.playerFaction];
      const rep = REPLICA_TREASURE_CATALOG.find(item => item.id === replicaId);
      if (!Array.isArray(pF.replicas)) pF.replicas = [];
      if (!rep || pF.replicas.includes(rep.id) || pF.gold < rep.cost) return;
      pF.gold -= rep.cost;
      pF.replicas.push(rep.id);
      SoundFX.win();
      addLog(`🏴‍☠️ 암시장에서 레플리카 <b>[${rep.icon} ${rep.name}]</b>을(를) <b>${rep.cost.toLocaleString()}냥</b>에 구매했습니다! (군주별 1개 한정)`, 'text-[#6b21a8] font-bold', state.playerFaction);
      renderAll();
      openFacilityModal(state.tiles[pF.pos]);
    }

    function useFortuneDivination() {
      const pF = state.factions[state.playerFaction];
      if (pF.gold < 1000) return;
      pF.gold -= 1000;
      const roll = Math.random();
      SoundFX.win();
      if (roll < 0.4) {
        pF.gold += 2800;
        addLog(`🔮 <b>[점술소 · 황금 대길!]</b> 천기의 괘가 열려 군자금 <b>+2,800냥</b>을 얻었습니다!`, 'text-[#0f766e] font-bold', state.playerFaction);
      } else if (roll < 0.75) {
        pF.troops += 2200;
        addLog(`🔮 <b>[점술소 · 강병 대길!]</b> 길조의 징표로 정예 병사 <b>+2,200명</b>이 합류했습니다!`, 'text-[#0f766e] font-bold', state.playerFaction);
      } else {
        const s = STRATAGEM_CATALOG[Math.floor(Math.random() * STRATAGEM_CATALOG.length)];
        pF.stratagems.push(s.id);
        addLog(`🔮 <b>[점술소 · 지략 계시!]</b> 도사의 비전 두루마리 <b>[${s.name}]</b> 책략을 얻었습니다!`, 'text-[#0f766e] font-bold', state.playerFaction);
      }
      renderAll();
      openFacilityModal(state.tiles[pF.pos]);
    }

    function useFortuneTraining() {
      const pF = state.factions[state.playerFaction];
      const alive = state.generals.filter(g => g.faction === state.playerFaction && g.hp > 0);
      if (pF.gold < 1800 || alive.length === 0) return;
      pF.gold -= 1800;
      const target = alive[Math.floor(Math.random() * alive.length)];
      target.str += 3;
      target.int += 3;
      target.hp = Math.min(target.maxHp, target.hp + 20);
      SoundFX.levelup();
      addLog(`⚡ <b>[점술소 특훈]</b> <b>${target.name}</b> 장수가 비전 수련을 마쳐 무력 +3, 지력 +3 영구 상승했습니다!`, 'text-[#b8862d] font-bold', state.playerFaction);
      renderAll();
      openFacilityModal(state.tiles[pF.pos]);
    }

    function useFortuneCure() {
      const pF = state.factions[state.playerFaction];
      if (pF.illDays <= 0 || pF.gold < 900) return;
      pF.gold -= 900;
      pF.illDays = 0;
      SoundFX.win();
      addLog(`💊 <b>[점술소 영약]</b> 신비의 처방으로 군주의 병환이 즉시 완치되었습니다!`, 'text-[#166534] font-bold', state.playerFaction);
      renderAll();
      openFacilityModal(state.tiles[pF.pos]);
    }

    function buyTroops(troops, cost) {
      const pF = state.factions[state.playerFaction];
      if (pF.gold < cost) return;
      pF.gold -= cost;
      pF.troops += troops;
      SoundFX.coin();
      addLog(`⚔️ 병영에서 정예 병사 +${troops.toLocaleString()}명을 모집했습니다.`, 'text-[#166534] font-bold', state.playerFaction);
      renderAll();
      openFacilityModal(state.tiles[pF.pos]);
    }

    function buyWeapon(weaponId) {
      const pF = state.factions[state.playerFaction];
      const w = WEAPON_CATALOG.find(item => item.id === weaponId);
      if (!w || pF.gold < w.cost) return;
      pF.gold -= w.cost;
      pF.weapons.push(w.id);
      SoundFX.coin();
      addLog(`🗡️ <b>[${w.name}]</b>을(를) 구매해 무기고에 보관했습니다.`, 'text-[#b8862d] font-bold', state.playerFaction);
      renderAll();
      openFacilityModal(state.tiles[pF.pos]);
    }

    function buyStratagem(stratId) {
      const pF = state.factions[state.playerFaction];
      const s = STRATAGEM_CATALOG.find(item => item.id === stratId);
      if (!s || pF.gold < s.cost) return;
      pF.gold -= s.cost;
      pF.stratagems.push(s.id);
      SoundFX.coin();
      addLog(`📜 지략실에서 <b>[${s.name}]</b> 비책을 입수했습니다.`, 'text-[#1e40af] font-bold', state.playerFaction);
      renderAll();
      openFacilityModal(state.tiles[pF.pos]);
    }

    function healAllGenerals() {
      const pF = state.factions[state.playerFaction];
      if (pF.gold < 800) return;
      pF.gold -= 800;
      state.generals.forEach(g => {
        if (g.faction === state.playerFaction && g.hp > 0) g.hp = g.maxHp;
      });
      SoundFX.coin();
      addLog(`🍺 객잔에서 휴양하여 아군 장수 전원의 체력을 완치했습니다!`, 'text-[#166534] font-bold', state.playerFaction);
      renderAll();
      openFacilityModal(state.tiles[pF.pos]);
    }

    function recruitFreeGeneral(genId, cost) {
      const pF = state.factions[state.playerFaction];
      const gen = state.generals.find(g => g.id === genId && g.faction === null);
      if (!gen || pF.gold < cost) return;
      pF.gold -= cost;
      gen.faction = state.playerFaction;
      SoundFX.win();
      addLog(`🎉 천하의 명장 <b>[${gen.name}]</b>을(를) 휘하로 등용했습니다!`, 'text-[#b8862d] font-bold', state.playerFaction);
      renderAll();
      openFacilityModal(state.tiles[pF.pos]);
    }

    /* ============================================================================
       11. [장수 · 영지 · 보물] 통합 관리 모달
       ============================================================================ */
    function renderTogglePillButton(itemId, returnTab) {
      const isOn = isItemToggleOn(itemId);
      return `
        <button type="button" onclick="toggleItemActivation('${itemId}', '${returnTab}')" class="px-2.5 py-1 rounded-full text-[10px] font-black border transition-all active:scale-95 flex items-center gap-1 ${isOn ? 'bg-[#166534] text-white border-[#14532d] shadow-2xs' : 'bg-[#e5dcc9] text-[#6b5b4b] border-[#b5a48b]'}">
          <span class="w-2 h-2 rounded-full ${isOn ? 'bg-[#86efac]' : 'bg-[#9ca3af]'}"></span>
          <span>${isOn ? 'ON' : 'OFF'}</span>
        </button>
      `;
    }

    function openManageModal(tab = 'generals') {
      SoundFX.click();
      const pKey = state.playerFaction;
      const pF = state.factions[pKey];
      const canSwapWeapon = (state.phase === 'IDLE' && state.turnOrder[state.turnIndex] === pKey);

      const tabBar = `
        <div class="grid grid-cols-4 gap-1 mb-3">
          <button type="button" onclick="openManageModal('generals')" class="py-1.5 rounded-lg text-[11px] font-black border ${tab === 'generals' ? 'bg-[#b45309] text-white border-[#92400e]' : 'bg-[#efe4cf] text-[#4a3f35] border-[#cbb99b]'}">장수·무기</button>
          <button type="button" onclick="openManageModal('stratagems')" class="py-1.5 rounded-lg text-[11px] font-black border ${tab === 'stratagems' ? 'bg-[#1e40af] text-white border-[#1e3a8a]' : 'bg-[#efe4cf] text-[#4a3f35] border-[#cbb99b]'}">책략 (${pF.stratagems.length})</button>
          <button type="button" onclick="openManageModal('treasures')" class="py-1.5 rounded-lg text-[11px] font-black border ${tab === 'treasures' ? 'bg-[#991b1b] text-white border-[#7f1d1d]' : 'bg-[#efe4cf] text-[#4a3f35] border-[#cbb99b]'}">보물 (${pF.treasures.length})</button>
          <button type="button" onclick="openManageModal('cities')" class="py-1.5 rounded-lg text-[11px] font-black border ${tab === 'cities' ? 'bg-[#166534] text-white border-[#14532d]' : 'bg-[#efe4cf] text-[#4a3f35] border-[#cbb99b]'}">영지</button>
        </div>
      `;

      let contentHtml = '';
      if (tab === 'generals') {
        const myGens = state.generals.filter(g => g.faction === pKey && g.hp > 0);
        const strat = getStrategistInfo(pKey);

        const invHtml = pF.weapons.length > 0
          ? pF.weapons.map(wid => `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#fef3c7] border border-[#c5a059]/50 text-[#92400e] text-[10px] font-bold">${getWeaponIconHtml(wid, 'w-3.5 h-3.5')} ${getWeaponName(wid)} (+${getWeaponBonus(wid)})</span>`).join(' ')
          : '<span class="text-[#786550] text-[11px]">보관 중인 여분 무기가 없습니다.</span>';

        const gensHtml = myGens.map(g => {
          const eff = getEffectiveStrength(g);
          const isStrat = strat.gen && strat.gen.id === g.id;
          const nextExp = g.level * 100;
          let weaponCtrl = '';
          if (canSwapWeapon) {
            if (g.weapon) {
              weaponCtrl = `<button type="button" onclick="unequipWeapon('${g.id}')" class="px-2 py-1 rounded bg-[#fee2e2] hover:bg-[#fecaca] text-[#991b1b] border border-[#991b1b]/40 text-[10px] font-bold">해제</button>`;
            }
            if (pF.weapons.length > 0) {
              const uniqueW = [...new Set(pF.weapons)];
              weaponCtrl += uniqueW.map(wid => `<button type="button" onclick="equipWeapon('${g.id}', '${wid}')" class="px-2 py-1 rounded bg-[#b45309] hover:bg-[#92400e] text-white text-[10px] font-black ml-1">${getWeaponName(wid)} 장착</button>`).join('');
            }
          }

          return `
            <div class="p-2.5 rounded-xl bg-[#fffdf8] border ${isStrat ? 'border-[#1e40af] ring-1 ring-[#1e40af]/20' : 'border-[#cbb99b]'} flex items-start gap-2.5 shadow-2xs">
              <div class="shrink-0">${getGeneralPortraitSvg(g)}</div>
              <div class="flex-1 min-w-0 space-y-1">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-1.5">
                  <span class="font-royal font-black text-sm text-[#2d2218]">${g.name}</span>
                  <span class="px-1.5 py-0.5 rounded bg-[#f6efe2] border border-[#c5a059] text-[#b8862d] text-[9px] font-black">Lv.${g.level}</span>
                  ${g.isLord ? '<span class="px-1.5 py-0.5 rounded bg-[#fef3c7] border border-[#c5a059]/50 text-[#92400e] text-[9px] font-black">군주</span>' : ''}
                  ${isStrat ? '<span class="px-1.5 py-0.5 rounded bg-[#dbeafe] border border-[#1e40af]/40 text-[#1e40af] text-[9px] font-black">군사</span>' : ''}
                </div>
                <span class="text-[11px] font-black ${g.hp > 50 ? 'text-[#166534]' : 'text-[#991b1b]'}">체력 ${g.hp}/${g.maxHp}</span>
              </div>
              <div class="text-[11px] text-[#4a3f35] flex flex-wrap gap-x-3">
                <span>충성도 <b class="${Number(g.loyalty ?? 80) >= 60 ? 'text-[#166534]' : Number(g.loyalty ?? 80) >= 30 ? 'text-[#b45309]' : 'text-[#991b1b]'}">${Number(g.loyalty ?? 80)}</b>/100</span>
                <span>무력 <b>${g.str}</b> (유효 <b class="text-[#166534]">${eff}</b>)</span>
                <span>지력 <b class="text-[#1e40af]">${g.int}</b></span>
                <span class="inline-flex items-center gap-1">무기 ${g.weapon ? getWeaponIconHtml(g.weapon, 'w-3.5 h-3.5') : ''}<b class="text-[#b8862d]">${getWeaponName(g.weapon)}</b></span>
                <span class="text-[#786550]">공훈 ${g.exp}/${nextExp}</span>
              </div>
              <div class="text-[10px] text-[#786550]">관계: ${(() => { const best = state.generals.filter(o => o.id !== g.id && o.faction === pKey && o.hp > 0).map(o => ({g:o, score:getGeneralRelationship(g,o)})).sort((a,b)=>b.score-a.score)[0]; return best ? `${best.g.name} · ${getGeneralRelationshipLabel(best.score)} (${best.score > 0 ? '+' : ''}${best.score})` : '아직 특별한 인연 없음'; })()}</div>
              <div class="h-1.5 rounded-full bg-[#e7dcc4] overflow-hidden"><div class="h-full rounded-full ${Number(g.loyalty ?? 80) >= 60 ? 'bg-[#15803d]' : Number(g.loyalty ?? 80) >= 30 ? 'bg-[#d97706]' : 'bg-[#b91c1c]'}" style="width:${Math.max(0,Math.min(100,Number(g.loyalty ?? 80)))}%"></div></div>
              ${weaponCtrl ? `<div class="pt-1 flex flex-wrap gap-1">${weaponCtrl}</div>` : ''}
              </div>
            </div>
          `;
        }).join('');

        contentHtml = `
          <div class="p-2.5 rounded-xl bg-[#f6efe2] border border-[#cbb99b] mb-2.5">
            <div class="text-[11px] font-bold text-[#3a2e23] mb-1">무기고 보관함 ${canSwapWeapon ? '(내 턴 장착·교체 가능)' : '(내 턴 대기 시 교체 가능)'}</div>
            <div class="flex flex-wrap gap-1">${invHtml}</div>
          </div>
          <div class="space-y-2">${gensHtml}</div>
        `;
      } else if (tab === 'stratagems') {
        if (pF.stratagems.length === 0) {
          contentHtml = '<div class="text-[#6b5b4b] text-center py-6">보유 중인 책략이 없습니다. 지략실에서 구매할 수 있습니다.</div>';
        } else {
          const uniqueIds = [...new Set(pF.stratagems)];
          contentHtml = `
            <div class="p-2 rounded-lg bg-[#eff6ff] border border-[#1e40af]/30 text-[10px] text-[#1e3a8a] font-bold mb-2">
              ※ OFF로 전환한 책략은 조건이 충족되어도 자동 발동되거나 선택 팝업이 뜨지 않습니다.
            </div>
            <div class="space-y-2">
          ` + uniqueIds.map(sid => {
            const s = STRATAGEM_CATALOG.find(item => item.id === sid);
            const cnt = pF.stratagems.filter(id => id === sid).length;
            const isOn = isItemToggleOn(sid);
            return `
              <div class="p-3 rounded-xl border transition-opacity ${isOn ? 'bg-[#fffdf8] border-[#cbb99b]' : 'bg-[#f3ece0] border-[#cbb99b]/70 opacity-75'}">
                <div class="flex justify-between items-center gap-2">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <span class="font-black text-sm ${isOn ? 'text-[#1e40af]' : 'text-[#6b5b4b]'} truncate">${s.name}</span>
                    <span class="px-2 py-0.5 rounded bg-[#dbeafe] text-[#1e40af] text-[10px] font-black shrink-0">보유 ${cnt}개</span>
                  </div>
                  ${renderTogglePillButton(sid, 'stratagems')}
                </div>
                <p class="text-[11px] text-[#5c4d3c] mt-1">${s.desc}</p>
              </div>
            `;
          }).join('') + `</div>`;
        }
      } else if (tab === 'treasures') {
        const repList = Array.isArray(pF.replicas) ? pF.replicas : [];
        const repSummaryHtml = repList.length > 0
          ? `<div class="p-2.5 rounded-xl bg-[#faf5ff] border border-[#9333ea]/40 mt-3 space-y-1.5">
               <div class="text-[11px] font-black text-[#581c87]">보유 중인 레플리카 (${repList.length}개 · 군주별 각 1개 한정)</div>
               <div class="space-y-1.5">` +
               [...new Set(repList)].map(rid => {
                 const rObj = REPLICA_TREASURE_CATALOG.find(item => item.id === rid);
                 const rToggle = (rObj && rObj.toggleable)
                   ? renderTogglePillButton(rObj.id, 'treasures')
                   : `<span class="px-2 py-0.5 rounded bg-[#f3e8ff] border border-[#9333ea]/30 text-[9px] font-black text-[#6b21a8]">확률 발동</span>`;
                 return `
                   <div class="p-2 rounded-lg bg-white border border-[#9333ea]/30 flex items-center justify-between gap-2">
                     <div class="min-w-0">
                       <div class="text-[11px] font-black text-[#581c87] truncate">${rObj ? `${rObj.icon} ${rObj.name}` : rid}</div>
                       <div class="text-[10px] text-[#5c4d3c] truncate">${rObj ? rObj.desc : ''}</div>
                     </div>
                     <div class="shrink-0">${rToggle}</div>
                   </div>
                 `;
               }).join('') +
             `</div></div>`
          : '';

        contentHtml = `<div class="space-y-2">` + TREASURE_CATALOG.map(t => {
          const owned = pF.treasures.includes(t.id);
          const holder = findTreasureHolderFaction(t.id);
          const isOn = isItemToggleOn(t.id);
          let statusBadge = '';
          if (owned && t.toggleable) {
            statusBadge = renderTogglePillButton(t.id, 'treasures');
          } else if (owned) {
            statusBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-black bg-[#991b1b] text-white">내 보유(유일)</span>`;
          } else if (holder) {
            statusBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-black bg-[#786550] text-white">${FACTIONS_META[holder].name} 보유</span>`;
          } else {
            statusBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-black bg-[#cbb99b] text-[#5c4d3c]">미출현(이벤트)</span>`;
          }

          return `
            <div class="p-3 rounded-xl border ${owned ? (isOn ? 'bg-[#fef3c7] border-[#c5a059]' : 'bg-[#f3ece0] border-[#cbb99b] opacity-80') : 'bg-[#f6efe2]/70 border-[#cbb99b] opacity-65'}">
              <div class="flex justify-between items-center gap-2">
                <div class="flex items-center gap-1.5">
                  <span class="font-royal font-black text-sm text-[#2d2218]">${t.icon} ${t.name}</span>
                  ${owned && t.toggleable ? `<span class="px-1.5 py-0.5 rounded bg-[#991b1b] text-white text-[9px] font-black">내 보유</span>` : ''}
                </div>
                ${statusBadge}
              </div>
              <p class="text-[11px] text-[#4a3f35] mt-1">${t.desc}</p>
            </div>
          `;
        }).join('') + `</div>` + repSummaryHtml;
      } else {
        const myCities = state.cities.filter(c => c.owner === pKey);
        if (myCities.length === 0) {
          contentHtml = '<div class="text-[#6b5b4b] text-center py-6">현재 점령한 성지가 없습니다.</div>';
        } else {
          contentHtml = `<div class="space-y-2">` + myCities.map(c => {
            const info = getCityGrowthInfo(c);
            const taxInfo = previewPassByTax(c, pKey);
            const daysSinceTax = state.day - c.lastTaxDay;
            const taxStatus = daysSinceTax >= 30
              ? `징수 가능 (+${taxInfo.totalGain.toLocaleString()}냥 · 성 금고 보존)`
              : `${30 - daysSinceTax}일 후 징수 가능 (+${taxInfo.totalGain.toLocaleString()}냥)`;
            return `
              <div class="p-3 rounded-xl bg-[#fffdf8] border border-[#cbb99b] flex justify-between items-center">
                <div>
                  <div class="font-royal font-black text-sm text-[#2d2218]">${c.name} <span class="text-[#b8862d]">★${c.level}</span> <span class="text-[10px] font-sans text-[#6b5b4b]">(${c.span}칸)</span> ${c.isCapital ? '<span class="text-[10px] font-sans text-[#166534] font-bold">[본진]</span>' : ''}</div>
                  <div class="text-[11px] text-[#5c4d3c] mt-0.5">주둔 ${c.troops.toLocaleString()}명 · 금고 ${c.gold.toLocaleString()}냥 · <span class="text-[#166534] font-black">성장률 ${info.totalRate}%</span>${getCityBuildingObj(c) ? ` · <span class="text-[#92400e] font-black">${getCityBuildingObj(c).icon} ${getCityBuildingObj(c).name}</span>` : (c.level >= 3 ? ' · <span class="text-[#1e40af] font-bold">건물건설가능</span>' : '')}</div>
                  <div class="text-[10px] text-[#b8862d] font-bold mt-0.5">30일 통과 징수: ${taxStatus}</div>
                </div>
                <div class="text-right text-[11px] text-[#991b1b] font-black shrink-0 ml-2">
                  통행료<br>${calculateToll(c).toLocaleString()}냥
                </div>
              </div>
            `;
          }).join('') + `</div>`;
        }
      }

      openModal('장수 · 책략 · 보물 · 영지', `${FACTIONS_META[pKey].name} 전력 및 천하 기보 현황`, tabBar + contentHtml, [
        { label: '닫기', cls: 'bg-[#e7dcc4] hover:bg-[#d8c9ab] text-[#2d2218] border border-[#c5a059] font-bold', action: () => closeModal() }
      ]);
    }

    function equipWeapon(genId, weaponId) {
      const pF = state.factions[state.playerFaction];
      const gen = state.generals.find(g => g.id === genId && g.faction === state.playerFaction);
      const wIdx = pF.weapons.indexOf(weaponId);
      if (!gen || wIdx === -1) return;

      pF.weapons.splice(wIdx, 1);
      if (gen.weapon) {
        pF.weapons.push(gen.weapon);
      }
      gen.weapon = weaponId;
      SoundFX.click();
      addLog(`🗡️ <b>${gen.name}</b> 장수가 <b>[${getWeaponName(weaponId)}]</b>을(를) 장착했습니다.`, 'text-[#b8862d] font-bold', state.playerFaction);
      renderAll();
      openManageModal('generals');
    }

    function unequipWeapon(genId) {
      const pF = state.factions[state.playerFaction];
      const gen = state.generals.find(g => g.id === genId && g.faction === state.playerFaction);
      if (!gen || !gen.weapon) return;

      pF.weapons.push(gen.weapon);
      gen.weapon = null;
      SoundFX.click();
      renderAll();
      openManageModal('generals');
    }

    /* ============================================================================
       12. 군주 성향형 AI 의사결정 엔진 · v26
       ============================================================================ */
    function handleAINeutralCity(aiKey, city) {
      const f = state.factions[aiKey];
      const meta = FACTIONS_META[aiKey];
      const aiStyle = getAILordStyle(aiKey);
      if (f.gold >= city.buyCost + aiStyle.reserveGold) {
        f.gold -= city.buyCost;
        city.owner = aiKey;
        recalcCityGrade(city);
        recalculateRoadCorridors(false);
        addLog(`🚩 <b>${meta.name}</b>가 중립 성지 <b>[${city.name} ★${city.level}]</b>을(를) 점령했습니다!`, `${meta.text} font-bold`, aiKey);
      } else {
        addLog(`${meta.name} 부대가 [${city.name}]을(를) 지나쳤습니다.`, 'text-[#6b5b4b]', aiKey);
      }
      setTimeout(() => endTurn(), getStepDelay(650));
    }

    function handleAIFriendlyCity(aiKey, city) {
      const f = state.factions[aiKey];
      const meta = FACTIONS_META[aiKey];
      const minGarrison = city.isCapital ? 4500 : 2200;

      if (f.troops < 3500 && city.troops > minGarrison) {
        const take = Math.min(city.troops - minGarrison, 4000 - f.troops);
        if (take > 0) {
          city.troops -= take;
          f.troops += take;
          addLog(`🏰 ${meta.name}가 [${city.name}]에서 병력 ${take.toLocaleString()}명을 본대로 징발했습니다.`, 'text-[#3a2e23]', aiKey);
        }
      } else if (f.troops > 6500 && city.troops < minGarrison) {
        const give = Math.min(f.troops - 5000, minGarrison - city.troops);
        if (give > 0) {
          f.troops -= give;
          city.troops += give;
          addLog(`🏰 ${meta.name}가 [${city.name}]에 수비병 ${give.toLocaleString()}명을 배치했습니다.`, 'text-[#3a2e23]', aiKey);
        }
      }

      if (city.gold > 1500) {
        const collect = city.gold - 1000;
        city.gold -= collect;
        f.gold += collect;
      }
      recalcCityGrade(city);
      setTimeout(() => endTurn(), getStepDelay(650));
    }

    function handleAIEnemyCity(aiKey, city) {
      const aiF = state.factions[aiKey];
      const defKey = city.owner;
      const aiMeta = FACTIONS_META[aiKey];
      const toll = calculateToll(city);

      const plotCandidates = ['beauty', 'chain', 'ambush', 'plot', 'steal'];
      for (const pid of plotCandidates) {
        const idx = aiF.stratagems.indexOf(pid);
        if (idx !== -1) {
          aiF.stratagems.splice(idx, 1);
          resolveStratagemExecution(aiKey, defKey, pid, city);
          break;
        }
      }

      const canPayToll = aiF.gold >= toll;
      const canBattle = aiF.troops > 0;
      const hasPass = aiF.stratagems.includes('pass');

      if (!canBattle && !canPayToll && !hasPass) {
        triggerBetrayal(aiKey, defKey, city);
        return;
      }

      const hasFire = aiF.stratagems.includes('fire');
      const aiStrat = getStrategistInfo(aiKey);
      const attMult = hasFire ? (1 + 0.30 * aiStrat.mult) : 1.0;
      const defMult = 1.0 + city.level * 0.12 + (city.isCapital ? 0.20 : 0);
      const siegeRatio = (aiF.troops * attMult) / Math.max(100, city.troops * defMult);
      const aiStyle = getAILordStyle(aiKey);
      const siegeThreshold = 1.35 / aiStyle.aggression;

      if (canBattle && aiF.troops > 2000 && (siegeRatio >= siegeThreshold || (city.isCapital && siegeRatio >= siegeThreshold * 0.85))) {
        executeSiege(aiKey, city);
        return;
      }

      const aiDuelist = pickBestDuelist(aiKey);
      const defDuelist = pickBestDuelist(defKey);
      if (canBattle && aiDuelist && defDuelist) {
        const winRate = calculateWinRate(aiDuelist, defDuelist, aiKey);
        if (winRate >= 65 && (city.troops >= 200 || !canPayToll)) {
          if (defKey === state.playerFaction) {
            openPlayerDefenseDuelModal(aiKey, aiDuelist, city);
            return;
          } else {
            resolveDuel(city.id, aiDuelist.id, defDuelist.id);
            return;
          }
        }
      }

      const passIdx = aiF.stratagems.indexOf('pass');
      if (passIdx !== -1 && (toll >= 600 || !canPayToll)) {
        aiF.stratagems.splice(passIdx, 1);
        addLog(`🎟️ ${aiMeta.name}가 특사 통행권을 사용해 [${city.name}] 통행료를 면제받았습니다.`, 'text-[#1e40af] font-bold', aiKey);
        setTimeout(() => endTurn(), getStepDelay(650));
        return;
      }

      if (tryPayCityToll(aiKey, city)) {
        addLog(`💰 ${aiMeta.name}가 [${city.name}] 성지에 통행료 ${toll.toLocaleString()}냥을 납부했습니다. (성지 금고 귀속)`, 'text-[#3a2e23]', aiKey);
        setTimeout(() => endTurn(), getStepDelay(650));
        return;
      }

      if (canBattle) {
        if (aiDuelist && defDuelist) {
          addLog(`⚠️ ${aiMeta.name}가 통행료(${toll.toLocaleString()}냥)가 부족해 일기토로 돌파를 시도합니다!`, 'text-[#b8862d] font-bold', aiKey);
          if (defKey === state.playerFaction) {
            openPlayerDefenseDuelModal(aiKey, aiDuelist, city);
          } else {
            resolveDuel(city.id, aiDuelist.id, defDuelist.id);
          }
        } else {
          addLog(`⚠️ ${aiMeta.name}가 통행료(${toll.toLocaleString()}냥)가 부족해 총공격을 감행합니다!`, 'text-[#b8862d] font-bold', aiKey);
          executeSiege(aiKey, city);
        }
      } else {
        triggerBetrayal(aiKey, defKey, city);
      }
    }

    function handleAIFacility(aiKey, tile) {
      const f = state.factions[aiKey];
      const meta = FACTIONS_META[aiKey];

      if (tile.subtype === 'barracks') {
        if (f.troops < 6000 && f.gold >= 3000) {
          f.gold -= 2200;
          f.troops += 3000;
          addLog(`⚔️ ${meta.name}가 병영에서 병사 3,000명을 모병했습니다.`, 'text-[#3a2e23]', aiKey);
        }
      } else if (tile.subtype === 'armory') {
        if (f.gold >= 3200) {
          const duelist = pickBestDuelist(aiKey);
          if (duelist && !duelist.weapon) {
            f.gold -= 1600;
            duelist.weapon = 'w_spear';
            addLog(`🗡️ ${meta.name}의 ${duelist.name} 장수가 무기점에서 [장팔사모]를 장착했습니다.`, 'text-[#3a2e23]', aiKey);
          }
        }
      } else if (tile.subtype === 'strategy') {
        if (f.gold >= 3000 && f.stratagems.length < 4) {
          const pool = ['fire', 'ambush', 'plot', 'reflect', 'empty', 'pass'];
          const pickId = pool[Math.floor(Math.random() * pool.length)];
          const s = STRATAGEM_CATALOG.find(item => item.id === pickId);
          if (s && f.gold >= s.cost + 1000) {
            f.gold -= s.cost;
            f.stratagems.push(s.id);
            addLog(`📜 ${meta.name}가 지략실에서 [${s.name}] 책략을 입수했습니다.`, 'text-[#3a2e23]', aiKey);
          }
        }
      } else if (tile.subtype === 'tavern') {
        const injured = state.generals.filter(g => g.faction === aiKey && g.hp > 0 && g.hp < 75);
        if (injured.length > 0 && f.gold >= 1500) {
          f.gold -= 800;
          injured.forEach(g => g.hp = g.maxHp);
          addLog(`🍺 ${meta.name}가 객잔에서 부상 장수들을 치료했습니다.`, 'text-[#3a2e23]', aiKey);
        }
        const freePool = state.generals.filter(g => g.faction === null && g.hp > 0);
        if (freePool.length > 0 && f.gold >= 4500) {
          const pick = freePool[Math.floor(Math.random() * freePool.length)];
          f.gold -= 2800;
          pick.faction = aiKey;
          addLog(`🎉 ${meta.name}가 객잔에서 재야 명장 <b>[${pick.name}]</b>을(를) 등용했습니다!`, `${meta.text} font-bold`, aiKey);
        }
      } else if (tile.subtype === 'blackmarket') {
        const unowned = TREASURE_CATALOG.filter(t => !f.treasures.includes(t.id));
        if (unowned.length > 0 && f.gold >= 5500) {
          const pick = unowned[Math.floor(Math.random() * unowned.length)];
          f.gold -= pick.cost;
          f.treasures.push(pick.id);
          addLog(`🏴‍☠️ ${meta.name}가 암시장에서 천하 기보 <b>[${pick.icon} ${pick.name}]</b>을(를) 밀거래로 확보했습니다!`, `${meta.text} font-bold`, aiKey);
        }
      } else if (tile.subtype === 'fortune') {
        if (f.gold >= 2500) {
          f.gold -= 1000;
          f.troops += 2000;
          addLog(`🔮 ${meta.name}가 점술소에서 길흉 점괘를 받아 병사 +2,000명을 확보했습니다.`, 'text-[#3a2e23]', aiKey);
        }
      }
      setTimeout(() => endTurn(), getStepDelay(650));
    }

    /* ============================================================================
       13. 범용 모달 헬퍼
       ============================================================================ */
    function openModal(title, subtitle, bodyHtml, buttons, options = {}) {
      const pF = state.factions[state.playerFaction];
      const backdrop = document.getElementById('modal-backdrop');
      document.getElementById('modal-title').innerText = title;
      document.getElementById('modal-subtitle').innerText = subtitle;
      document.getElementById('modal-gold-amount').innerText = `${pF ? pF.gold.toLocaleString() : 0}냥`;
      document.getElementById('modal-body').innerHTML = bodyHtml;

      if (options.bottomDock) {
        backdrop.classList.remove('items-center', 'bg-[#2d2218]/65', 'p-3');
        backdrop.classList.add('items-end', 'bg-transparent', 'px-2.5', 'pb-3', 'pointer-events-none');
        document.getElementById('modal-card').classList.add('pointer-events-auto', 'shadow-2xl');
      } else {
        backdrop.classList.remove('items-end', 'bg-transparent', 'px-2.5', 'pb-3', 'pointer-events-none');
        backdrop.classList.add('items-center', 'bg-[#2d2218]/65', 'p-3');
        document.getElementById('modal-card').classList.remove('pointer-events-auto');
      }

      const footer = document.getElementById('modal-footer');
      footer.innerHTML = '';
      buttons.forEach(btn => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `px-3.5 py-2 rounded-xl text-xs transition-transform active:scale-95 ${btn.cls}`;
        b.innerText = btn.label;
        if (btn.disabled) {
          b.disabled = true;
        } else {
          b.onclick = () => {
            SoundFX.click();
            btn.action();
          };
        }
        footer.appendChild(b);
      });

      backdrop.classList.remove('hidden');
    }

    function closeModal() {
      cleanupActiveMiniGame();
      state.redHarePreview = false;
      const backdrop = document.getElementById('modal-backdrop');
      backdrop.classList.add('hidden');
      backdrop.classList.remove('items-end', 'bg-transparent', 'px-2.5', 'pb-3', 'pointer-events-none');
      backdrop.classList.add('items-center', 'bg-[#2d2218]/65', 'p-3');
      document.getElementById('modal-card').classList.remove('pointer-events-auto');
    }

    /* ============================================================================
       14. 저장 및 불러오기 (localStorage 'samgukji_cheonha_saves_v1' 기반 · v22 호환)
       ============================================================================ */
    const SAVE_STORAGE_KEY = 'samgukji_cheonha_saves_v1';
    const SAVE_SLOT_KEYS = ['auto', 'slot1', 'slot2', 'slot3'];

    function readAllSaves() {
      try {
        const raw = localStorage.getItem(SAVE_STORAGE_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return (parsed && typeof parsed === 'object') ? parsed : {};
      } catch (e) {
        return {};
      }
    }

    function writeAllSaves(savesObj) {
      try {
        localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(savesObj));
        return true;
      } catch (e) {
        return false;
      }
    }

    function formatSaveTime(ts) {
      try {
        const d = new Date(ts);        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        const hh = String(d.getHours()).padStart(2, '0');
        const min = String(d.getMinutes()).padStart(2, '0');
        return `${mm}/${dd} ${hh}:${min}`;
      } catch (e) {
        return '';
      }
    }

    function getLatestSaveSlot() {
      const all = readAllSaves();
      let latest = null;
      SAVE_SLOT_KEYS.forEach(key => {
        const item = all[key];
        if (item && item.savedAt && item.playerFaction && item.factions) {
          if (!latest || item.savedAt > latest.data.savedAt) {
            latest = { slotKey: key, data: item };
          }
        }
      });
      return latest;
    }

    function refreshStartContinueBanner() {
      const box = document.getElementById('start-continue-box');
      const infoEl = document.getElementById('start-continue-info');
      if (!box || !infoEl) return;

      const latest = getLatestSaveSlot();
      if (latest && latest.data) {
        const d = latest.data;
        const pKey = String(d.playerFaction).toUpperCase();
        const meta = FACTIONS_META[pKey] || FACTIONS_META.SHU;
        const cityCnt = Array.isArray(d.cities) ? d.cities.filter(c => c.owner === pKey).length : 0;
        infoEl.innerText = `제${d.day || 1}일 · ${meta.name}(${meta.lord}) · 성 ${cityCnt}개`;
        box.classList.remove('hidden');
      } else {
        box.classList.add('hidden');
      }
    }

    function saveGameToSlot(slotKey, silent = false) {
      if (!state.factions || !state.factions[state.playerFaction]) return false;
      const meta = FACTIONS_META[state.playerFaction];

      const payload = {
        savedAt: Date.now(),
        day: state.day,
        playerFaction: state.playerFaction,
        scenarioId: state.scenarioId || 'three',
        turnOrder: [...state.turnOrder],
        turnIndex: state.turnIndex,
        roundCompletedFactions: Array.from(state.roundCompletedFactions || []),
        cameraFollow: Boolean(state.cameraFollow),
        consecutiveDoubles: state.consecutiveDoubles || 0,
        hasDoubleBonus: Boolean(state.hasDoubleBonus),
        activeToggles: JSON.parse(JSON.stringify(state.activeToggles || createDefaultActiveToggles())),
        factions: JSON.parse(JSON.stringify(state.factions)),
        tiles: JSON.parse(JSON.stringify(state.tiles)),
        cities: JSON.parse(JSON.stringify(state.cities)),
        generals: JSON.parse(JSON.stringify(state.generals)),
        logHistory: JSON.parse(JSON.stringify(state.logHistory.slice(-40)))
      };

      const all = readAllSaves();
      all[slotKey] = payload;
      const ok = writeAllSaves(all);

      if (ok) {
        refreshStartContinueBanner();
        if (!silent) {
          SoundFX.coin();
          const label = slotKey === 'auto' ? '자동 저장' : `수동 슬롯 ${slotKey.replace('slot', '')}`;
          addLog(`💾 <b>[${label} 완료]</b> 제 ${state.day} 일 · ${meta.name} (${meta.lord}) 전황이 저장되었습니다.`, 'text-[#166534] font-bold', state.playerFaction);
        }
        return true;
      } else {
        if (!silent) {
          SoundFX.bad();
          addLog('⚠️ 브라우저 저장소 접근 제한으로 저장하지 못했습니다.', 'text-[#991b1b] font-bold');
        }
        return false;
      }
    }

    function autoSaveGame() {
      saveGameToSlot('auto', true);
    }

    function isValidSavePayload(saved) {
      if (!saved || typeof saved !== 'object') return false;
      const validFactions = ['SHU', 'WEI', 'WU'];
      const playerKey = String(saved.playerFaction || '').toUpperCase();
      if (!validFactions.includes(playerKey)) return false;
      if (!saved.factions || typeof saved.factions !== 'object') return false;
      if (!Array.isArray(saved.cities) || !Array.isArray(saved.tiles) || !Array.isArray(saved.generals)) return false;
      if (saved.cities.length === 0 || saved.tiles.length === 0) return false;
      if (!saved.cities.every(c => c && typeof c.id === 'string')) return false;
      if (!saved.tiles.every(t => t && Number.isInteger(Number(t.id)))) return false;
      if (!saved.generals.every(g => g && typeof g.id === 'string')) return false;
      for (const key of validFactions) {
        const faction = saved.factions[key];
        if (!faction || typeof faction !== 'object') return false;
        if (faction.pos !== undefined && (!Number.isFinite(Number(faction.pos)) || Number(faction.pos) < 0 || Number(faction.pos) >= TRACK_COORDS.length)) return false;
        for (const field of ['gold', 'troops']) {
          if (faction[field] !== undefined && (!Number.isFinite(Number(faction[field])) || Number(faction[field]) < 0)) return false;
        }
      }
      if (saved.day !== undefined && (!Number.isFinite(Number(saved.day)) || Number(saved.day) < 1)) return false;
      if (saved.turnIndex !== undefined && (!Number.isInteger(Number(saved.turnIndex)) || Number(saved.turnIndex) < 0 || Number(saved.turnIndex) > 2)) return false;
      if (saved.turnOrder !== undefined) {
        if (!Array.isArray(saved.turnOrder) || saved.turnOrder.length !== 3 || new Set(saved.turnOrder.map(k => String(k).toUpperCase())).size !== 3 || !saved.turnOrder.every(k => validFactions.includes(String(k).toUpperCase()))) return false;
      }
      return true;
    }

    function loadGameFromSlot(slotKey) {
      const all = readAllSaves();
      const saved = all[slotKey];
      if (!isValidSavePayload(saved)) {
        SoundFX.bad();
        addLog('⚠️ 저장 데이터가 손상되었거나 형식이 올바르지 않아 불러오기를 취소했습니다. 다른 저장 슬롯을 선택해 주세요.', 'text-[#991b1b] font-bold');
        return;
      }

      const startModal = document.getElementById('start-modal');
      if (startModal) {
        startModal.classList.add('hidden');
        startModal.style.display = 'none';
      }
      document.getElementById('gameover-modal').classList.add('hidden');
      closeModal();

      const pKey = String(saved.playerFaction).toUpperCase();
      state.playerFaction = FACTIONS_META[pKey] ? pKey : 'SHU';
      state.scenarioId = SCENARIO_META[saved.scenarioId] ? saved.scenarioId : 'three';
      window.selectedScenarioId = state.scenarioId;
      state.turnOrder = Array.isArray(saved.turnOrder) && saved.turnOrder.length === 3
        ? saved.turnOrder.map(k => String(k).toUpperCase())
        : [state.playerFaction, ...['SHU', 'WEI', 'WU'].filter(f => f !== state.playerFaction)];
      state.turnIndex = typeof saved.turnIndex === 'number' ? saved.turnIndex : 0;
      state.roundCompletedFactions = new Set(Array.isArray(saved.roundCompletedFactions) ? saved.roundCompletedFactions.map(k => String(k).toUpperCase()) : []);
      state.day = saved.day || 1;
      state.cameraFollow = saved.cameraFollow !== undefined ? Boolean(saved.cameraFollow) : true;
      state.consecutiveDoubles = typeof saved.consecutiveDoubles === 'number' ? saved.consecutiveDoubles : 0;
      state.hasDoubleBonus = Boolean(saved.hasDoubleBonus);
      state.activeToggles = { ...createDefaultActiveToggles(), ...(saved.activeToggles && typeof saved.activeToggles === 'object' ? saved.activeToggles : {}) };
      state.phase = 'IDLE';
      state.redHarePreview = false;

      const rawFactions = JSON.parse(JSON.stringify(saved.factions));
      state.factions = {};
      ['SHU', 'WEI', 'WU'].forEach(k => {
        const src = rawFactions[k] || {};
        state.factions[k] = {
          id: k,
          gold: src.gold ?? 10000,
          troops: src.troops ?? 10000,
          pos: src.pos ?? (k === 'SHU' ? 60 : k === 'WEI' ? 0 : 30),
          prevPos: src.prevPos !== undefined ? src.prevPos : null,
          lossStreak: src.lossStreak ?? 0,
          illDays: src.illDays ?? 0,
          moraleBuff: Boolean(src.moraleBuff),
          lordAbilityUsedDay: Number.isFinite(Number(src.lordAbilityUsedDay)) ? Number(src.lordAbilityUsedDay) : -999,
          lordAttackBuff: Math.max(0, Math.min(0.30, Number(src.lordAttackBuff) || 0)),
          lordDefenseBuff: Math.max(0, Math.min(0.30, Number(src.lordDefenseBuff) || 0)),
          eliminated: Boolean(src.eliminated),
          stratagems: Array.isArray(src.stratagems) ? src.stratagems : [],
          weapons: Array.isArray(src.weapons) ? src.weapons : [],
          treasures: Array.isArray(src.treasures) ? src.treasures : [],
          replicas: Array.isArray(src.replicas) ? src.replicas : []
        };
      });
      NEUTRAL_FACTION_KEYS.forEach(k => {
        if (!rawFactions[k]) return;
        state.factions[k] = { ...createNeutralFactionState(k, null), ...rawFactions[k], id:k, isNeutralLord:true };
      });

      const baseWorld = createInitialWorld();
      if (saved.tiles.length < TRACK_COORDS.length) {
        state.tiles = baseWorld.tiles;
        const savedCityMap = new Map(saved.cities.map(c => [c.id, c]));
        state.cities = baseWorld.cities.map(bc => {
          const sc = savedCityMap.get(bc.id);
          return sc ? { ...bc, ...sc, owner: sc.owner ? String(sc.owner).toUpperCase() : null } : bc;
        });
        ['SHU', 'WEI', 'WU'].forEach(k => {
          if (state.factions[k].pos >= TRACK_COORDS.length) {
            state.factions[k].pos = k === 'SHU' ? 60 : k === 'WEI' ? 0 : 30;
            state.factions[k].prevPos = null;
          }
        });
      } else {
        state.tiles = JSON.parse(JSON.stringify(saved.tiles));
        state.cities = JSON.parse(JSON.stringify(saved.cities)).map(c => ({
          ...c,
          owner: c.owner ? String(c.owner).toUpperCase() : null
        }));
      }

      state.generals = JSON.parse(JSON.stringify(saved.generals)).map(g => ({
        ...g,
        faction: g.faction ? String(g.faction).toUpperCase() : null,
        duelWins: Math.max(0, Number(g.duelWins) || 0),
        duelLosses: Math.max(0, Number(g.duelLosses) || 0),
        fame: Math.max(0, Number(g.fame) || 0),
        loyalty: Math.max(0, Math.min(100, Number(g.loyalty ?? 80))),
        relationships: g.relationships && typeof g.relationships === 'object' ? g.relationships : {}
      }));
      state.logHistory = Array.isArray(saved.logHistory) ? JSON.parse(JSON.stringify(saved.logHistory)) : [];

      state.cities.forEach(c => recalcCityGrade(c));
      const loadedScenario = SCENARIO_META[state.scenarioId] || SCENARIO_META.three;
      const mapLabel = document.getElementById('scenario-map-label');
      if (mapLabel) mapLabel.textContent = `${loadedScenario.name} · ${loadedScenario.period}`;

      const logBox = document.getElementById('battle-log-box');
      if (logBox) {
        logBox.innerHTML = '';
        state.logHistory.forEach(item => {
          const div = document.createElement('div');
          div.className = item.cls || 'text-[#2d2218]';
          div.innerHTML = item.html;
          logBox.appendChild(div);
        });
        logBox.scrollTop = logBox.scrollHeight;
      }

      buildBoardDOM();
      renderAll();

      const playerF = state.factions[state.playerFaction];
      setTimeout(() => {
        if (playerF && !playerF.eliminated) {
          centerCameraOnTile(playerF.pos, false);
        }
      }, 50);

      const activeKey = state.turnOrder[state.turnIndex];
      const activeMeta = FACTIONS_META[activeKey] || FACTIONS_META[state.playerFaction];
      const label = slotKey === 'auto' ? '자동 저장' : `수동 슬롯 ${slotKey.replace('slot', '')}`;

      SoundFX.win();
      addLog(`📂 <b>[${label} 불러오기]</b> 제 ${state.day} 일 · ${FACTIONS_META[state.playerFaction].name} 전황을 이어서 진행합니다!`, 'text-[#1e40af] font-bold', state.playerFaction);

      if (activeKey === state.playerFaction) {
        updateCenterStatus(`${activeMeta.name} (${activeMeta.lord}) 차례`, '주사위 2개를 굴리거나 보유 책략을 활용하십시오.');
      } else {
        updateCenterStatus(`${activeMeta.name} (${activeMeta.lord}) 작전 중`, '적군 군주가 행군 경로를 살피고 있습니다...');
        setTimeout(() => {
          if (state.phase === 'IDLE' && state.turnOrder[state.turnIndex] === activeKey) {
            executeRollAndMove(activeKey);
          }
        }, 850);
      }
    }

    function continueLatestSave() {
      const latest = getLatestSaveSlot();
      if (latest) {
        loadGameFromSlot(latest.slotKey);
      }
    }

    function deleteSaveSlot(slotKey) {
      const all = readAllSaves();
      delete all[slotKey];
      writeAllSaves(all);
      SoundFX.click();
      refreshStartContinueBanner();
      openSaveLoadModal();
    }

    function exportVersionedHtmlFile() {
      try {
        const now = new Date();
        const yy = String(now.getFullYear()).slice(-2);
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        const dateKey = `${yy}${mm}${dd}`;
        const verStorageKey = `samgukji_html_ver_${dateKey}`;
        const nextVer = (parseInt(localStorage.getItem(verStorageKey) || '0', 10) || 0) + 1;
        localStorage.setItem(verStorageKey, String(nextVer));

        const fileName = `삼국지 천하쟁패 ${dateKey} v${nextVer}.html`;
        const docHtml = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
        const blob = new Blob([docHtml], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);

        SoundFX.coin();
        addLog(`📥 <b>[파일 이력 저장]</b> <b>${fileName}</b> 파일로 다운로드되었습니다.`, 'text-[#166534] font-bold', state.playerFaction);
      } catch (e) {
        SoundFX.bad();
      }
    }

    function openSaveLoadModal() {
      SoundFX.click();
      const isGameActive = Boolean(state.factions && state.factions[state.playerFaction] && state.phase !== 'START');
      const canManualSave = isGameActive && (state.phase === 'IDLE' || state.phase === 'MODAL');
      const all = readAllSaves();

      const slots = [
        { key: 'auto',  title: '자동 저장 슬롯', isAuto: true },
        { key: 'slot1', title: '수동 저장 슬롯 1', isAuto: false },
        { key: 'slot2', title: '수동 저장 슬롯 2', isAuto: false },
        { key: 'slot3', title: '수동 저장 슬롯 3', isAuto: false }
      ];

      const listHtml = slots.map(slot => {
        const saved = all[slot.key];
        let bodyInfo = '<div class="text-[11px] text-[#786550] mt-1">저장된 전황 기록이 없습니다.</div>';

        if (saved && saved.playerFaction && saved.factions) {
          const pKey = String(saved.playerFaction).toUpperCase();
          const m = FACTIONS_META[pKey] || FACTIONS_META.SHU;
          const pf = saved.factions[pKey] || {};
          const cityCnt = Array.isArray(saved.cities) ? saved.cities.filter(c => c.owner === pKey).length : 0;

          bodyInfo = `
            <div class="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px]">
              <span class="font-black ${m.text}">${m.name} (${m.lord})</span>
              <span class="font-bold text-[#2d2218]">제 ${saved.day || 1} 일</span>
              <span class="text-[#5c4d3c]">영지 <b>${cityCnt}</b>성</span>
              <span class="text-[#b8862d]">금 ${(pf.gold || 0).toLocaleString()}</span>
              <span class="text-[#166534]">병 ${(pf.troops || 0).toLocaleString()}</span>
            </div>
            <div class="text-[10px] text-[#8c7a64] mt-0.5">저장 시각: ${formatSaveTime(saved.savedAt)}</div>
          `;
        }

        const saveActionHtml = !slot.isAuto
          ? `<button type="button" onclick="if(saveGameToSlot('${slot.key}', false)) openSaveLoadModal();" ${canManualSave ? '' : 'disabled'} class="px-2.5 py-1.5 rounded-lg text-[11px] font-black ${canManualSave ? 'bg-[#166534] hover:bg-[#14532d] text-white' : 'bg-[#e2d8c3] text-[#9c8c74] cursor-not-allowed'}">저장</button>`
          : `<span class="px-2 py-1 rounded bg-[#fef3c7] border border-[#c5a059]/50 text-[#92400e] text-[10px] font-bold">매 턴 자동</span>`;

        const loadActionHtml = (saved && saved.playerFaction)
          ? `<button type="button" onclick="loadGameFromSlot('${slot.key}')" class="px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-[#1e40af] hover:bg-[#1e3a8a] text-white">불러오기</button>`
          : '';

        const deleteActionHtml = (saved && saved.playerFaction)
          ? `<button type="button" onclick="deleteSaveSlot('${slot.key}')" class="px-2.5 py-1.5 rounded-lg text-[10px] font-bold bg-[#fee2e2] hover:bg-[#fecaca] text-[#991b1b] border border-[#991b1b]/40">삭제</button>`
          : '';

        return `
          <div class="p-3 rounded-xl bg-[#fffdf8] border ${slot.isAuto ? 'border-[#c5a059]' : 'border-[#cbb99b]'} shadow-2xs">
            <div class="flex items-center justify-between gap-2">
              <span class="font-royal font-black text-xs text-[#2d2218]">${slot.isAuto ? '🔄 ' : '📜 '}${slot.title}</span>
              <div class="flex items-center gap-1 shrink-0">
                ${saveActionHtml}
                ${loadActionHtml}
                ${deleteActionHtml}
              </div>
            </div>
            ${bodyInfo}
          </div>
        `;
      }).join('');

      const noticeHtml = !isGameActive
        ? '<div class="text-[11px] text-[#786550] bg-[#f6efe2] p-2 rounded-lg border border-[#cbb99b]">※ 새 게임을 시작한 뒤 수동 슬롯에 현재 전황을 저장할 수 있습니다.</div>'
        : (!canManualSave ? '<div class="text-[11px] text-[#991b1b] bg-[#fef2f2] p-2 rounded-lg border border-[#991b1b]/40">※ 이동 애니메이션 중에는 저장할 수 없으며, 턴 대기 중에 저장할 수 있습니다.</div>' : '');

      openModal(
        '💾 천하 전황 저장 · 불러오기',
        '매 플레이어 턴마다 자동 저장되며, 수동 슬롯 3개 및 HTML 이력 파일 백업을 지원합니다.',
        `<div id="diagnostics-dock"></div><div class="space-y-2">${noticeHtml}${listHtml}</div>`,
        [
          {
            label: '📥 HTML 이력 파일 저장',
            cls: 'bg-[#fef3c7] hover:bg-[#fde68a] text-[#92400e] border border-[#c5a059] font-black',
            action: () => exportVersionedHtmlFile()
          },
          {
            label: '닫기',
            cls: 'bg-[#e7dcc4] hover:bg-[#d8c9ab] text-[#2d2218] border border-[#c5a059] font-bold',
            action: () => closeModal()
          }
        ]
      );
      const diagnosticsDock = document.getElementById('diagnostics-dock');
      const diagnosticsToggle = document.getElementById('mobile-diagnostics-toggle');
      const diagnosticsPanel = document.getElementById('mobile-diagnostics');
      if (diagnosticsDock && diagnosticsToggle && diagnosticsPanel) {
        diagnosticsPanel.classList.remove('open');
        diagnosticsToggle.setAttribute('aria-expanded', 'false');
        diagnosticsToggle.textContent = '🛠 진단';
        // v44: 강제 표시하고 저장/불러오기 모달 본문 최상단에 고정 배치
        diagnosticsToggle.style.setProperty('display', 'inline-flex', 'important');
        diagnosticsToggle.style.setProperty('visibility', 'visible', 'important');
        diagnosticsToggle.style.setProperty('position', 'static', 'important');
        diagnosticsToggle.style.setProperty('width', 'fit-content', 'important');
        diagnosticsToggle.style.setProperty('z-index', '2', 'important');
        diagnosticsPanel.style.setProperty('position', 'static', 'important');
        diagnosticsPanel.style.setProperty('width', '100%', 'important');
        diagnosticsDock.style.setProperty('display', 'flex', 'important');
        diagnosticsDock.style.setProperty('visibility', 'visible', 'important');
        // 이전 부모의 표시 상태에 영향을 받지 않도록 버튼과 패널을 직접 이동
        diagnosticsDock.replaceChildren(diagnosticsToggle, diagnosticsPanel);
        diagnosticsDock.insertAdjacentHTML('afterbegin',
          '<div class="text-[11px] font-black text-[#6b4f2a]">🛠 모바일 실행 진단</div>');
      }
    }

    /* ============================================================================
       15. 2단계 군주 선택 & 초기화 바인딩
       ============================================================================ */
    let selectedStartFaction = 'SHU';
    window.selectedScenarioId = 'warlords';

    function selectStartScenario(scenarioId) {
      if (!SCENARIO_META[scenarioId]) return;
      window.selectedScenarioId = scenarioId;
      SoundFX.click();
      document.querySelectorAll('.scenario-pick-btn').forEach(btn => {
        btn.classList.remove('border-[#c5a059]','bg-[#fff7ed]','ring-2','ring-[#c5a059]/40');
        btn.classList.add('border-[#cbb99b]','bg-[#f6efe2]');
      });
      const chosen = document.getElementById(`scenario-${scenarioId}`);
      if (chosen) {
        chosen.classList.remove('border-[#cbb99b]','bg-[#f6efe2]');
        chosen.classList.add('border-[#c5a059]','bg-[#fff7ed]','ring-2','ring-[#c5a059]/40');
      }
      const desc = document.getElementById('scenario-description');
      if (desc) desc.innerHTML = `<b>${SCENARIO_META[scenarioId].name} · ${SCENARIO_META[scenarioId].period}</b><br>${SCENARIO_META[scenarioId].desc}`;
    }
    window.selectStartScenario = selectStartScenario;

    function selectStartFaction(faction) {
      if (!FACTIONS_META[faction]) return;
      selectedStartFaction = faction;
      SoundFX.click();

      const styles = {
        SHU: { border: 'border-[#166534]', ring: 'ring-[#166534]/35', dimBorder: 'border-[#166534]/45' },
        WEI: { border: 'border-[#1e40af]', ring: 'ring-[#1e40af]/35', dimBorder: 'border-[#1e40af]/45' },
        WU:  { border: 'border-[#991b1b]', ring: 'ring-[#991b1b]/35', dimBorder: 'border-[#991b1b]/45' }
      };

      ['SHU', 'WEI', 'WU'].forEach(key => {
        const btn = document.getElementById(`btn-pick-${key}`);
        if (!btn) return;
        const st = styles[key];
        btn.classList.remove('border-[#166534]', 'border-[#1e40af]', 'border-[#991b1b]', 'border-[#166534]/45', 'border-[#1e40af]/45', 'border-[#991b1b]/45', 'ring-2', 'ring-[#166534]/35', 'ring-[#1e40af]/35', 'ring-[#991b1b]/35', 'opacity-80');
        if (key === faction) {
          btn.classList.add(st.border, 'ring-2', st.ring);
        } else {
          btn.classList.add(st.dimBorder, 'opacity-80');
        }
      });

      const confirmBtn = document.getElementById('btn-confirm-start');
      if (confirmBtn) {
        const m = FACTIONS_META[faction];
        confirmBtn.innerText = `⚔️ ${m.name} (${m.lord})로 천하쟁패 시작하기`;
      }
    }

    function confirmStartSelectedFaction() {
      startGame(selectedStartFaction || 'SHU');
    }

    window.selectStartFaction = selectStartFaction;
    window.confirmStartSelectedFaction = confirmStartSelectedFaction;

    (function ensureStartFlowSafe() {
      const origStart = window.startGame;
      window.startGame = function(chosenFaction) {
        try {
          const sm = document.getElementById('start-modal');
          if (sm) {
            sm.classList.add('hidden');
            sm.style.setProperty('display', 'none', 'important');
          }
          if (typeof origStart === 'function') {
            origStart(chosenFaction);
          }
        } catch (err) {
          console.error('startGame fallback:', err);
          const sm = document.getElementById('start-modal');
          if (sm) {
            sm.classList.add('hidden');
            sm.style.setProperty('display', 'none', 'important');
          }
        }
      };
    })();


    function bindStartButtons() {
      selectStartScenario(window.selectedScenarioId || 'warlords');
      selectStartFaction(selectedStartFaction);
      refreshStartContinueBanner();
      setupMinimapInteraction();
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        bindStartButtons();
        setupMapInteractions();
      });
    } else {
      bindStartButtons();
      setupMapInteractions();
    }

    /* ============================================================================
       16. 보드 행군 픽셀아트 무장 캐릭터 & 사용자 이미지 -> 3D 픽셀아트 변환·적용기
       ============================================================================ */
    const CUSTOM_3D_PIXEL_ASSETS = (() => {
      try {
        const raw = localStorage.getItem('samgukji_custom_3d_pixel_assets_v1');
        const parsed = raw ? JSON.parse(raw) : {};
        return Object.assign({ SHU: '', WEI: '', WU: '' }, parsed || {});
      } catch (e) {
        return { SHU: '', WEI: '', WU: '' };
      }
    })();

    function saveCustom3DPixelAssets() {
      try {
        localStorage.setItem('samgukji_custom_3d_pixel_assets_v1', JSON.stringify(CUSTOM_3D_PIXEL_ASSETS));
      } catch (e) {}
    }




    const WU_SUNQUAN_WALK_SPRITES = {
      right: ["data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAATn0lEQVR42u2aeXRddbXHP/t3zr03uRmaNHPSDE0zdEjnFjow1g5IGWQShKqICBaFBaKI8hQcEIQHoiLy4IEg+lBkKA9EKLYy2NJSOtA2bUlSaKYmaZI2QzPce885+/1xbtN26VpP0kF8j99ad911s3Lv2cP3t/d3D/Dx+fh8fD4+H5+Pz//bI8frQeUFmWoZwYhgWYJtDJZlCFgGkQNiKJ6neApRx8H1wHU9XPXwPKW2ufOoy2sfD+XLCjLUMoJtGWzLDBkhaFvYliFgWRgBV32FY66L5xlQDywBzyB4x0S242IAyxhM3AAI7B+MUNP097158sTRGgrYoCDGRVwFXMAcE9nMsfV8plYUZvneN77nbWPxwIXjuXNRmdY+8y0FWHbVZO1941Zddv1CPSe9n5Wb3peUcBDbMgg6dFPL8jL0X8YAZQWZahnjKx5HAEbw1GX+fW/KI1u6uOcnT+K0Pq7RhDBd2+soHT2S32zeS2TTveo6MVBFxI8bcowi1jExQFl+phoRjBGsA/feGAxCNGJx12fm6szRuTz4113yxv3/ycMvb8ON9dDuJPL5806k5q8reHVTvfio8YPjwUD5LxADjBFE/DtvGYNlfPe9U9Mklbm5+vL2VlZu2ikA7R293H/T2aRPmsz1877ND6dOIufUPADerG6QwzPJ0b8Cx8QAEve+xKG7vqZ5SJHvL8gnARjfP0rfw3Dxg5uk7ek5unX5n5mXnUN9xwDnXv40AM99Zrp297ZDIMTmzij3vlF/1GFwTHA1tjBbfdj7KNhQ2/x3nzOhIFVTgyFuvaiSrbWtPPbuPq4dOYqeaZl846EVMr+qSDv6Bok6iusqrkBdc4d8pA1Qnp+pAeOTGxGwxJBgCUm2RQDDzPJs9uzZx5fOGMEdL3fy7Lpd/6sME0fnqc8PPGqb2z+6BijLy1QjELSsoegqKEZhY9Oev3lWVUmRhgIB1tfulJPHl2tGahLhcAI7WzsZGQzgAa9s2iaHGlePMgqOsgEy1BZDou0bYH1DqwDcPq5C6yMx1nW0s7Fnv1Tk5Wh6ajIJwSBJQRuxDDVNe8hMS+HU8UVEYy7bGvZQVpCD4NDSO4A7EGV78252HGUEHNU0KAoiEBBf+QemTNKXT5+liiGaYtjYs18ActNT2Le/n7SkBErz0jixPIfFM0oZGIjw7FvV1O/pZs64Al5Zt42xJXmUZiWxrXkP8wozOGVssZbnZ+pHDgFlORkqRgiIsG13u7y9aI5aQcNgJMriFe/QufL7WKf+m4wdlaf56SkEAhaNHfsJ2YakxARKctJQVWp3d7Cvp5/01CRyUpPZ09NHajjEqxurZcGECn21ukbK8jK0ruXoFEZHFU7leZlqC1yRk4/nuiwuSmPyH1fT9rPPkXnt4zKhaJQGLSEQDDC+MIuUpBBbd7XT0tnNjqbdMml0oSYFg3T2DRAOBtj0vp/2JpYU6WAkRm1Ly0e3GizLyVBVxXFhzd595LvCWXXvM21kOqseeg2AcNCms2+A0tRkapo7EAyu5xKw/Zs4sL+Xze1dhylZkZujqAA+6i88cbLuc13qm1s4Gig4YgOU5WaoIAiKKtTu6ZRaOrmpdIw29Q+wOxrj3M69AhCyDZYojR1dFGWmkZIU5NnV7wrAS0sX6KIrliCWUfFcPDEIhl0v/pHSW58cUnRT/W4yU5Kpa+mUsrwMRYS63cPPCvaRKe+nPT/4GXa0tstJpaP0VE0gISnElLwcvIjDhr2dAHQPxBidlUbzvj5efXe7nFhRqjPHFGs0FiMnKw2xbVAXNQYRCzyX4jPmE1swXxGPwOwvSV1ru5TkxCmxCIhfezDM9GgfmefBiKAoO1raZU5ZofZFHRICcOuWakanpzE2EBr6zpb6RgkFirVgZDLhUImurXl/SOBVNS06ITqInZqFFRtA3RiKghVALMBzAbj1zEp9vbbXT2EivhFQ/3+PZxrUeMpT9XDVf/jqukaZIwk8uKuBcdkj2bmvixEBO057c7UsL0ffqauXhvZegoEAC6dU6GnjxyjANUsvoWvLVqadsZQTzvsm/X2diLFBFFEHMRYAu3qV1+LU2rKMDwIjGGMoL/jw6dEetvdFQOG91k7pu+tC/e//2KbLGaQxEmFEWjIpoSCLC/L8LhBQ3dwqU4rzFWBH826h+eDv7V/+c5VgkPQxY3j+m+cQcqPMWnI3CSbAqqd/iKUurhMFoLnbf59QnKuKcqBlgoIRQ1lBpqL8w3FhWAioa/Wjb01rh5xVWKw3P7CRoonpPPTopbzU1ExGaiK9jkNeIMSvGxplaqmveCTqwzi64b/UfeuXCjCvqlKTCorB89iw5h26x57J5b9Zx46mVja8/wGbX3sDCSSwYf12APYNOkweM0qNJRgxiJEhFqYA4qPimF6BstxMrW3xLVyZEOCeu85i7rJV8pkrnmBBeRHGEqpbOhgR9AFmWdZQ1xfgncd+x8033oez4naNRAYY7NuHIpy44BNMnHsKP7zr38lJChPreZ+pc2ZCpJ/ZX71HTpo4Wi1j4uzFrzYFECTeQxREFf0Q9GaYCPCVP7EgV8elpBD89E9lTmG+7vFi9Doua95vJvbUbXiRKJNL8zXquEwcna/bW/bIpJIMrTp5DhecUEnPznb6ensIhRIhlIB6Dmx+jhknTCY6OIC34y+IZSOBEK/c8RV1XQ8RwTL+S/FhLxL3fJzafRgEHBGRqMjJUEUI2TZGPCwMxsDpY7MZU9/P0vfqZPa4Yn1re73MHF2o6z5oFIBvnD1P7/jWZQxUv4udmkqotBzFPSiOKmJZvic9F3Fj1Ly5hmue/CsDkRhRx8X1PPDAVcXzPDxVVNUPyB7UNu+RY26Ag2wtQy3je6Crf5BrvCCFRfn8fLCbhKAhGnN5u7ZRxhbm6o7G1sOe+eerTtWZs08gedJEBD+rDL0by5fQM3j9A3ziuruIxlxijovjKajiqeI4HqoenoKHR23jP14xHhUqrPFX1HW5oTSXpAH4/NYt8qlZ41QRgpaQO3Kcuh6kG0e/OreEHa0d/GDlLpn/0OuyzPF0YXISoTGlvvKegxdKZtz8azhr+mjuvvlKTrv0FiQjbSjbC+Ad8sED1PPZ6HEvhsrzstQy0NUXoX9ggJ5ITOaOK9JV2xsk1vFLvfSC+5g1uYAbf7ZSJiakanYoxMzUBOaU57HFtHPLnz8QgO4Hr9Hk6dNRk8i8T9/IyWW53P7KRgE4deoYjcY8HE/xXH9U5nkengeO5+F6Lp4qdU0frl9wZFS4IFuNCpYFAcuiICOEZdKwDSpicerEMRrIXCqfzMnRX21q4+KcYs1M9pgyIoUv3ruQd5+poXVVPw9XVerTsQ5W7LW5+qQvc3FlHm/sbJHKfktb7j9T8776koiC5ynqeaj6Kc/VgzFAVahr2vOhHTpsJliWn+VTYQssY/n5OE5LD+Ri13U5rSRT97oelggvtDfSHuyjqSDA5Tf9gW0DvZy4MJvEUAIPXzmd87/9M6le+xwPbG7gjiUL9OGWJkkbX8oZyakasAM+vNWP/l4c/+ppfGp4nKmwEYMVp6DG8tOSiCDGoCJEXY/zx6eQNmAR9pRbLqrkrR8u4Knte+V7L7wrwbRUZs0exfVPbaB4xgg+f++bACz53Fdofv0xrv3mtQDc+YPfsbAgn1ff2TE0G1FPh6K+oqBQOwzvD9sA5aOyVQwY4099LDFYxhoiJqjH2h310tzaw+TJ6Thhh08/vEYmf/sVWZiXp7+ee4IGGyLcdMcqgiq0aDfl+ckAXD+zgsozrqb6108A0BYLc/K52YfMHOK+jmcABWqb2oYdy2S4dz9gW/izv/is3xgsiVdJqriesrbOz/szMzK0JDmRvMREJiYmU1Vi0dNjUdfWx0ttbfyxvV1uHlOs194ymy/cs4buni6y+i1e7DzY8DiparTGPH9/IOZ4OK6L4/mpr6ahddgGGBYCrHjf3wj+fN+2sC0haBlCtk9VnXj5elFxoS7OzaG/P8LYYIhBz+GZbV08v7OVFfu6sOLl8tiMNLq6ellevUtunFHCpKyMv33mgcJH4lBAQJWygqxhN0nt4XhfUGzxI3/AMgQtQ8D4LNAyhr9UvydLSov0y1VV6oVsrl6/Sa4aXaKtjsuFZ+dQelIprY0tdPdCzeb3aV6eoS827yXy+wgA96zZTVJCwtAzH5gyQZ+zFMeL+GzvUPiKUHcErXIZzv0P2DYh2xAK2CQFA9i2RULA4vk11QLwxMwZGvWU1W2dNMYG2e85LCpM5tKrZpNRkEvy1ItAguBFcfp7CFeecZgc3q5f6I5nn2X811bEf2+SfnbdZjllcplGYu7BK+B6OJ53fK+AiUPfMr4BkhNDvLJ+h7gf7GPZlKn63JRpOuDEWLu3mzpngOVtrXL7JeOZeVoB2TPOI2nShUSjUYIFMyRYOEcOKH9maYG+fv5cHWx9WOdPuo3dL/by+4smKcDm3ggvXz5erXisOYD+eEfs+A9GjAjGMoRDAZ5fs1WWzZqhXyzPRY1QHxnkr93dRLwoleEwAJ37+5hz5XcwqSNZcMHVnLToc1QV5mn78/fphu9eogCDgzFWNu/H1K/HSYBntrfRHt0PwLSTkyi++AbEyBDVPVAIH6kJPvS3xxblaMC2CYcCPP71WWz9ZR2LvzuLJ77zAnsjSTS5DqWBAN2OS2aWzbWrtspLv/iOBlNTmf/ZbwjA+n+7WCd/ajG4McRxsOZefZgcy2+crW19Hp99cO3Q38elJWp+aTED0RixmEvU9SvCqONQ09B2fK5A+ahstcTf2li7fZckG8F2PFY/t56kWAphcTkhKZHUgEUgGcZMTQWgpnb3kPJ/WjJHp5y9yFfeCvhUMn7uWnKyAiy85y05VPllVy7QL82piBNNRTVOh1XjSDhOV+AA27Utw2lTKnXb5g+YuLSCve8OMu9r45m9MAsbOGVJOaefXcSZ96+Ob4F08vUL5ivAJ3+zWhAXY2zaNq7j0dt+CsDkwnw9pSiRqtxsPa2oQAG+c3qFTios1A9a9hJwND570IOpEMHTIxsT2v94+svyByAiGARblIU/WSNrvzdCA8RwIn1sXbmPgGWzbvt7XPboVpmQNkJR5ffPr6Cut1cuKynS3+5qkLt/9ARXzBtD/nW/EoBFRYV6z9enU3XdMrmsvFzDnoeTkaHNXf1sbmySGxobAZhbVaqe+ouU6nF8EWDiRPwA/445DtPL8nV/9yBNGmP1H5pxjDL/W1O47NGtMj09TbMsG6NCXW+vnJGXq7/d1SCzJ1bqI+/UkR1XfunYMbq7d4DskUG/uRIOU5UYZlrGSB7d2CRPXjZLAc6fNc4fkEm85jhku/S4GODQAsRx/K5MUijEj1+oZsa5xUi3cv5tc1jxWh2zMjI1yVj0Oy5berrlnPxcfbmlVSaOKdZwwCYzLQ2AaydUaFlCmLefW8qb1QP8Yu44xYmRKMK01DAXlBbrZ367RqaOSNdn12wXY1mI+GxQ49DX45UGa3e3iwKup7geRGMe6inLazskNWyY+9WxPPXUeu548l1G2DaDjsPb3V1yfdVoLUzzC50tO+tlxYZqeWvrNrnjlBl60siRvNDZgarLBXe8IIvPqyITIaQe7X1RRnh+gPzLY+dzy7SJqoDj+o0P7wAjPML1uQ8VA1BFRfDUQ7GIOT4ptRPD1DftYemTG2V+bq6K5xEbYXFWdon2RmPMSEvmC+VjdEckQkVGGiMQLjxnFFvW9vDCj6+jI5LJvNFZmlxi8dnvT6NrXz+DbZ2EXtgLuyDtvEfkzvGTNCIOjqv+ArUXX6BubJXjYgC/7vCLD8VfgFpT2yjfn16hAz09zLn1L3LKyAy1XeXl9j3yzcUTdG5hMgRCPLK8BRBmZYVZPC6N9OQQTnM/q2rbOCutiKLxl8ntp1fo+d99jTe2HVTo3gtmDiH8k18axc03vCRVZYV6oApUPfIF6mFZr7IwRwO2RTgU5O0d/pbXVWeeqBHHpat3gOffqj7sd9f8aJGmJFqs3NrPezV7uPSUNB76Uy933jie7rSTOevq20lPCjMyJYnEYJC2rn30DDhs/aBeZmZlaUyVTR3+LKK8KFdrG1r/+UtSY4tyNSFgEwzYvL1jlyyaOU7deIHSNxhFFd6paZDKgnx9r3m3fO3MSv3axeMIJaZw032bEFFu/9Zi8s768WEyVBYVaGpCAl19/dQ2H74RMrYoVx1V6hrb/vkGKCvIGmqKBG2DbVtD9Xo0GsOL7wxEIy7hUID1O/11F3fjN3RwfwKupBAJFpF1wiVDMsybOFbzM5IQPJr3DtLe30f2iDCDMZfu/QPEXAfXVeqajp4Bht0Vrmtul7KCLPUsPyJbrocxflI5kCnAYXtTi0wZna+VBbn6XnOrWFPvFoA/PvRtTZJuKorytaZht4wfla/7+gfxPI/XqmvkUPqdmZ6KZVvEXPcoJL5jMRcoyFZj/EapN0SW/O5YXVObLJhUpgJ0Dbq8XfOBVBTlaU2DD+/ywlytbWyVyrwczUlLxN+GgLTkEMWZKfTs7+fxN7bIpPIiHYzGqKlv+Wivyg73jCvIVWMMagxp4RCeE0PV7zjHolG6nBioHFX4/1NPWWGOlhXmaNmonMMwPaEk9+9ivLIoV4+FHP9Ua5aNylG/vynY8RnDUO//QHvMUxzXpabx2Hj+IwWn8lE5eqDMVfV3AWob/49A/qN6/gdIvuzAs7LquAAAAABJRU5ErkJggg==", "data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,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"],
      left:  ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAPDElEQVR42u2baXiV1bXHf3u/7zkn8wSZyDyQnIzkMAVUitcBZHS4QiuKILQOfbTaW71oba9XWnutQ6lDSx2wUuehKrd6raIoKlgGQYYkDEEyEkhCQgIZzvC+qx9ODJdHe780icHLep58OHnPeffa/7322mv919pwRs7IGTkjZ+SM/L8VNRSDFGYkiNM0MLXG6dCYpgESfGaLjT9g4/NbBGwbyxIq65rVUAGgB3sAd1q8KBSmoTEMhcPUOA1NqNMkPMTAaZoYWuMwdf933GkJ8q0BICiCaWhCHMEJOx0mx054eXvLAdXjt9lYWac2721UflvQOgjWtwYABSil0Co4sbXbDqiX7riA0WGaNTeNk08ralT3x7+Se6bnS5LDgVaq33K+HRagQCmwbJv3Pz+oml5cIude+xRT3VGUleTz6b3TJGzKT9VHTcK5RQlsr25STlPjMA0KM5OkID1RTmsARIJmHeoyAajYVs11Jbnc8moFvVaAhtomAN7ZuU8daA8wJS9btlUfUqZhoBUoPWT+cHDk6SvLJLDpTmlYOV8AHKZDnvWUyQ/zsuTzFRcKwKNzxsvuO2dLy2NXyOSsuP4VH5M7SoqzkgfdCoZUohymLB+dJzEhhoyNdX3txMYnRgqAZ3SKFGcmSWF6orjTBgeEIbGv4owkiQx18OmeelX5u/mSlBdPiGnwwENrGZs5gsON3Rz0Cfes2d6vz6ScVOkVG8u2sWxBgKq6I+q0A6AgLUGU4v8Mbp5bUiZTpuaTvugldV5uojhx0h4I4BUhIMHJCwoRm6r6gQ2SBhWAoowkqag9rACmT/RIjNNgX8sxokNcOEw43u3lb1XV/TpMiI+RLS3HFEBZapJY2CilAUFQ2AiWLexpHDgQBu0UmOYZLSXpyQDcPn+69Hp7SYgKpTA5FsSis9tHSkwkN8yaIrMnjpGCtFSJShkFwKLUZMn02dwSm8TVsaPYWX9ERThNDKUGfMUGDYD4iAgqaloB2La/gaSoCHY3HmVHzRFaO7opSUvANBU7aprZ09hCYmw4Zp82qxua1BvNzcoVZtBu+HlkjEc+PdCgEKGqcWC3wKABsLflBLvq61Vxeop0dPuobW7HEmF3TZ2Kjwpj76GjHGjuQMRm3ndKyUqMxRuwmJCbLQDVK5bIVZu2q3JXOO8ca+Pa7BzZWX/k9AgK5p8z4ZQjqzQz4x8eYbPHl8iFniK5aFyhTB9bKADjczKk5o4ZcnlustyV55bHz/EIwJysLJnizhneMcHYrBQpTU8RgB23X3aKsjX3LhBry9Nib39O7O3Py43luVKUnirzzvbIjPFF4slKF4Ap7ixZFH0yIFpVXCQAhSlJAlBekCvDdgtER0Sws65RAYzMSsW/dZU0/fF2sT97VtIunIFSAtighDuvnUPuqFgajx7n7a0VSinNhWPypbPXx+qONgXgSU6QkNAQVo0ZIy6tKE1LEisQGL4+IDHSxc9mBVcsyeNB25r40mKwreChazqx/T0oXxcxI6NY87ddauOeajXZnS1JMS6Od3vZURME8OqUVDFMzZVbPlNaWWyvb1K22GzdXzP8fIE7PVHc6UEiY5Yns99E/Vv+JPbWP0pxarrkJSfIxeWF4n31J+Jdv1Ls7c8IQEHqqFNMelxO0GfclZ8nnpR4Kc9MFoDvpqXJ3KQUeb60WLr33i/DxgLcfcmKVsHXtfRY/c9sXweinbR0tlPT2s6ehjaWf9jJv939OFjCOQU5UtVwSHU9/SPxvftrAfAGLDzZKbKmvoGLXVGEOpycX5AtL9XXq1d/cQndEZpbZqzEMyJWvnEA3GmJohRordFaU5qTIijF1NIcsY9Viuvsm5Tt7aLu01WkxcXw/IurWf7gb3j4vtvA8hHi0DQ+ep0sW7mWFx59FYDdtQ0qxOXg8+5uFeMy+XB/rQoLc3L5uAKZ/9u3KS1PISVUs/1ou/rmLUCBQqMAo4/O0kpj2TZFySXBQZxh0N1LUdpIxkyYiOz4M0oCiOnivZ37VWR4DNNyRzJv0RwASjLSxOu3mezOlGiHwYarLhLDNOgJWPQg/Pi1nbxfc3iYOEGlvuS9+j4qtNY4HA6qeizl3/iEKKsXUwmvr1wGO17ri+1tEAvvq3dJW3MLecV5EBEHwK7aerWtuk5prbhmZ6U6fryHNzZVKJ9t0WsLXkNoi4vAnfLPk6fmAFA+CAqQIAgCtggBK+gHVE8XEhmNiIBtoQ0zmNpI0Hy2fLyVcx5662tN2RXiAqD1i6P43ntAnBfcqiaNThevJVgyMEmRGhgnmCRaKxymgaFVkOZ2mERGOHls6QWklozDUb6Y3g2PYzoMlGEiovE3HyJk5rKv6HC+J08EhdNp4tCarqp6bkhNode0Wfh5lSpKS5KK+sMDovuAnacFmcliao2hg1tAKzAMjaE1psPgo+37FUD9Y7fJol+tYl1tm1pw7hj57eJCtjxdw62bdjEpKZqWXj9vNjWr6eXFYts2tm3jD1h8tCP4+9KsVNl5sGHA9B7QgKI4K0W0EaTAjT5f4DQ1G3Z/oeYlJMorzUfUzWW58kRFLY8su4alv3xcvfQvEyU9cQTRkT5C4zWb17cSaTqYuX6zOm9cgXj9AQIBG8u2sAKC3wqw+2Dj8ASgKGuUaHXSAkxDs2VPrZrtipI3vZ0KIMw0pOqDZ8iYskB98rNp0vhhK9MWF9Ht7OXmX2zC7w0ABilK8/vaWjW+IFNsS7D7qDFbhIoBBGBAQ2HLlr4/G79l0evzcWV8nEzOTjyZEH3yMldd+1MARhgBRs9ycPEd75I0ZSzPPDmXFT8/h8suSKPN9nN9UrZsrapRtm1j9TlXy7IHNII1B/Jle2qbVEFGsgQswdRQMFIzc5Ybb0MzVEHtxpflu9ctoygimo+BN2s6yUyMYOUd5RhZd5yyqmt/MlUcjgAzjyfK3N99qgozR0llzaHTgxR1pyeJ0oqqmqb+97vjY+UeTzRbjCjW7u/g4evzOfvWd4OOLSFazo9OIi8unPUtbdR1trOxtWNIEp5BYYT21B1WVTVN6ofu0eKJj5RPfjBRQpwm/7mzB783wGfVtcp7xMXGWWcJwOzYkfy16RAbG1spjApnQWKQG3z2urNkXMKI06s05s4IZm7njU6XMTnxbG85ru7/4ACfN7aoLX+5jQfXVSqAyh1NvLKnBYCjfuHOsVk89PNSrl2YS2iYpjA6TOacm0R+aOTpZQF9ETH3LRzNJ3VBUvSY0iyfmCHbfvMB/soVArD4xgJuvX00AIsXZDNlYS4HdwnvvPIFqe4wVi2ayLLnqvj3a8p4wF0oMzNST4/KUH5agiw7K43qqi46/BZbupvZXNuh4kOccldWPgfjTvDghoNqRW62dCkh94rvMOfqa1AOA32sis49nxB2PJZf/v4t7t1WrdpfWiSPL9/M/l4vkUqzorp6eLPCe+ubVf6suXgucnPMJbSf8APw1NVjeK21lisvzQbg7CWpzFyYxveWr1bhueeqed+/DUZ6CJvwfY5FaM4fOwJPQow0tPQQmuYg1wihx2fziGfs6VMovWfRLPnTkgkyfkT0V5R+ZkGB/Dg/yPBOys+Vs4vyBWDtyw9L19535JlFHnnhmrMFoO3lhfLYmDFyfd5oebJsYAEYlFPg4zuvlAfnTJI7V7+l/rz1CBPDvurI5i6czVE7SG66TM3F7kguKS+TC+f/SIXnT1eJk2azeksDAF4xaez24QkNZ+uxDlaUnQZWsGbJNAHY9+PyfmVLczLlnJICmZieLB1735N1y6bLe0vPkiXZ2V+Z0HklOfIfiy6VgugoATjyyiJ5YqxHNswbL0+MmygfzCqTwoiwYcAHfA0/6DA0Fz8VDHLe3HSi/1lCbDRKKbICIbzx4ovMGB/J9r94mZ2TQIcdkMqubkx/gIjIUNbtOqDW7TpAWWyQ94uIjaYr0EtbayiGw6KiFp5cOoGzHlo/vABQKCw7uDA3jBop7rw43pjgkbv/pxOtFSKKuBAni+56UnXtfkzGHv1vQmPiaPtDF0aDpv54D3E+i7LoaDGU6qsOg9IOyiYmc6Kxk2NHewhLNTl0omv4+QCtNS5nENfbbz6fX2/Yx9TvzcdlOrAkWBBJiwkJkkmOeP76VBMv/dd+/nVpMdNK4vABKVERmFoT53QQb5pMiRspq1/4mOLpGRxu9jMiIpRx42K5fNVWNawAKMwcJYZxss9Pq17W7z+idMJkDA23pts4DAcGQednm+FExgkzb8rnvrs3MvvyXErSIumybLa2t6tuv4WBTYihWV95GL/3OF3dNqUz43li7b7hdwoE6XGF03Sw4YapsvajA9x4YakEfD5CQhy83GSB5aerjy9Eh9HcLrhcERQmRrP6D5UsnZvEEZ+fKfkpYigw0Zgodu07inaFEYfFQ6/v4PHNA5MZ6oE1f4XDMNiw+4ByjOhlb9MJrrk4gzffepuSzh5ausElNiloCuJiJXC8jS96uuntDBAI9ZGTMYLkmFCiwkO4oTiMj9ralK0V4aaioqVLoYWiKxJ5+rNDqjgrRQbGZw0kJZaTKi5T42xr5byEDO6pqFKt21+XkZ5L/+E489Iz5JaZqRyoO8Hho71s6rDo9gW4rDyOru5ebllT2f/b+SWx8vKu9gHVeUBPAcu2+Wxvg8oIN2XuJeFMmTlWjJAwACbnZYrXH2BbH6F5ftFoeb9iv1q6OJcepZg9Yxxh4Q66O+poqj3Ott0t/OCFylMmO9CTH5RkqCgzWWwRqmpP0taXTS6W6kMdIAF8tmZPw0lOr3Xd/dLTsJnmljZe29RMQ/MxVn9YP2TV30EdqDwvWzq7etFKUIYJGmy/RWXDqQ7MnZwgIDgMBy5D0RUQqhoPnb49sl+SIv9UnWEA3vGNWUBBRrCVxdAas69SpLUOlhH7aommYRIW5iTU5cS2BSWCP2Dh8wfw+QN09foIWDYByzplO51WW+DL3MDQBg5DoXWwd14rhWFoTMPovz5j97XFBiwby7Lx+vwELJs9dYPbGTak+6wgI7G/cKJQ9FVIERGkj/evrDk8pDqZQ+oc5MsKso3SGulrgrbFxhaoqh36PsAhu5xTkJ4gWqvgJQgVLKdrQ6F0MIPsv0b2bQUgOHkV7CLpC5kNrTH7/mcoPWT3hM7I/5K/A/TUdytoDonVAAAAAElFTkSuQmCC", "data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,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"]
    };

    const WEI_CAOCAO_WALK_SPRITES = {
      right: ["data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAPzElEQVR42u2aeXRc1X3Hv7/73ptVGmkWzUgz2mckWYsl2ZLlTTYUGzBeitnshCwEaAgpSUhIQwrZ3DRpCgQSEpqGJSFuQkLD7tCEQkLigA0G41W2ZcuSrF0jzYw0o9Fs791780cO5/ScnpOtliu1+vx/z/3d3/n9vt/fve8BiyyyyCKLLLLIhaIgz3LCpCkZq1nNqQrLEZEOkK4pTGeMzV6zrka9kPHQhdzMoiqjr9+31dPbN0Z//fHrEWq/k44/dStMmsD4YASDQ5PY+tW96VTGyL9QMV3QbK9qKA599Ltn44fOdNMTPIneA1+n3/7oGazevA4FHmDvT/bJVMYwX8iY2IXcTEjkzo6Nor4yiHv2DJNITOHGhw7g6KtvojBYg/Vra9Bc7aaLlvqps7GE/k8koL3OT758U2p5sCg3NZPK+KxpOnnuDI6NJbHvl/tx9YYqNLQvw0dumsLdDxfSwze2sszMjM71rLGm2qm3VBcVLugWOHh6VH7y+q10+xUKuroiEDrH1HgEtz7ZjyOHh3Dfrh2InhiBz14G4V4GU+GbODI8C0NIqSkMNQHXn7yX22GmaCIr560ItteUEOd8w8hk4hcCghJpnSAlchwwKQAxghSQ1X53k6ZqA1LITNfAuJzLmP6iBLjyrBRLpv/kwOrKi5XxSOJRR57lJ6OR+M89BW5SVY3yTCapKAwqY2QxW2TG4BRPJqAqiuQk5GwyHvY48+v1nJE8OxqW8yYBfy61pT51MDydCJX4NZvFRhaLmZz5VghFw5nBYalJiaWhUqhMgSBACAEhCT2DYRGdiXOrCfk5XZd9YxN8wYlg0O+jM8PhmNVkUgVAFouZihw25FmtaClz4IZNK6mprhpd/WFksznUlBRQfCZHlR4zgqUeFnB7tN6xcCqRykwBeGfhzQFEUJhi2rymg5545VfkisXRVF0OPRbHTKoADNNw2BS0LwnQq293YyZjIBxPwj5GVJBnQp/OYVVNVFNcbo3Euyr9HheNRmLnrR2UuTx7VUkxBcuCs+fGhzUuiTYub6LW2go5OzuLA6d6cHpwkHpGhqBZ7DQeSUhVU+hITx/KvF70j4QhSUXOEOgfH6Y8uxWOPPsnuOBHZlLphaEBVSXFVBMoT6sKqf2Tk1Rb7IemMUghZTKVoelUBtOzaZwePAtGBJdFxSxUZNJpuAs9CLjdyBgGwtEIfE4XTg/16xW+IvtAeJJjIVDh85FC7Pml1TV6S7DBAMCbqkO8vrKam5jGAXCVGB998ivcOPQUN068yPmRZ/joM/dyG7NwT4GTA+AbK328pMhrbOtcb6gKRReMBggJCng9O0/0985CAptWtMHtsCOVkfA7nZiaTaN7uB/M6QFZ8gA9BckYiuvqMXPoCXz7sefwsZu24sjzP5ftX/43OVnkAcAsAF8YLVDm9SqxROLXqxsb1/zm0HHqbGrA+PQMxqOTMCCQTCUx9dLDsHpdcK38IKwmDcMHfgyTMADGACggJpEcHJAbP/3gzQdPnf22EIIDcC4IG2SMoKlKKJZIyepAqXyt6zi4MLCsJoilVVXoaGjCh//hIWgkENm/G1ZFYOmmWyE1GyQIJHUIyaT/yjukqiomhVhOIVoY/Q8ANQE/1VeWkdNmzbTXNeoy/Da//8q1PLnnQW5RTXxDayvnx1/k4tjzPF9VeGx4kDMiXuNycv3gkzx99AWuqqphM2m5TatalI7G0Hmv2DmtAFVhUBmR3WbenUinJR8bhMtuB1ltYIoCu9UOaeQgFRVTR/fAVVquOPLz0bX3R2CKAgEFreWlSOcMLgH51omzckEl4NTgsFQIaok7/6s9g/2SKwwdzVU4tf9lpLJZKIoKsuRBAiBhwDj2Ao/sewIKcUCzwKIxPPWFm8lsVg2TOjcjy5wmoDVYod17Xc3UZ6+q6lVVppiXXoWIosFXUQGLScVENILEoddBQgekBDEGQIIbHHo6jVw8BqddASOCFHJOLkNzaoPEFL7t/n255754uemdb16HQE0ZPr7rF3juUDcyOQNJQ8f0+AQczQySAHAdRk5Hx/u+AGe+HcPjozj11ENy27oVrth0YuG9ALcE3xUtlmmtbtdD/hb+H5/fyHt/fAPv372TqwpxjRGPvfBNbnTt4cbhn/LmqiBPvPwQz7z6fb7v63cZFs2U2bJm+ZzZ9ZzeBcJTMSytrqOA20OnBk5f5HeX0t5TOp7dF0Nxfgrf+/K12La+BrXvvQdseBAensYzB/tQXh7AbV9/AsZ0BIbZfGNW148PjkcWXgU0VNSz5uomBiBlUS3GthW3GB3BTdzETLwq0MSDrjI+8tMP8Xvf38ZVReF21cbrK4N8U/tKvqK2wWCMZVcsqS1uqwvNWQXMrQsMnP5597nu1Psv/pTpfRd/CrnsNOqr63Bl5w0o95WhLzaKnZ8/gGu3tkIhBZ/48E6cOteLwfAkuCAoAPUOjzydzuaw4FqgoaKJGkMrHl9avkaZzcax7+TL1FixGq1LOJKzYQhdJ8acOD7Qg/UhH/JNaRw6G4UpY2AgGoXdYqPYbJJaKjv95ybOhit8vkOR+PkXQpqLg0sAjBR0D5xItQQ7tZ6Ro3T5yqul2+rCJc2TWLPWgaLCWTz35Fl67dQ4njgQxku7OrD1K2+g98RhOMtrwIhhaWilPNN/VAS8TgtjkKeHhs+7FZ53G7RZCpSpZPg/c1m5pqNug3a8dz/ee/EnpK0wipt2Zmj5jh/C/R2fbK5twnQ8h+FYEolMCo//MoOpmSReefhO1JTWIpudwo2rVfmw7rnsZP+AmFevwu+yuqGNiKmUTueunUiEvxaOhktryppZaWENbFYrHel5GwUOOy0tW4nNq6fxN/ftQeOSBtT5gzJnZGjHOoGWJVVY+eF/RTydAQEgRYUQHBc11cq9XT2y3FPYem4iemLOxvX/yWKr2aT8+vCbh69YvqOuufKvwKTKCIRkbgb9E6cwkRhFR+0OCRJ01ZYg/u5RF5pCIcwmc/TYrkZo5ZuQF1wDvetnICnx9quvofOOB/Dy3Zdj0z+9BL8vhMHxs28BsM87F9jYtqr4taPvJK9f/7ElrvwAA2dMCA6oDH3jJ2hosg/NoRVkMdvo8zdkpOuSryBYFkQ8nsI3PupG/eX34xufvhO5w8+BhIQkBa1rV0NlhE99dwwAsGVpgISUmTm9sv+lC3/1zlt9H9p0O+McxKBAQCAndRzufQ1D0XNw2FzkK/Qhhyx23P0MZbnA7Ewcu66RYNY8RHgGn/3cbWCqCqkoEELi9Wf/HTdvrMXHt2WgMA1VHkW2Bkv9czqu/7kLruhoI5vVoqxeUpjuHmygay6eoUeeNWQ0OYlMbhZDkV4KeEIIFVeDQ+LTVyWx/jM/gcXqxxVBG06GI+gKTwMANlV68eKLj2HwjTfwre88i28c6v69NzNVQgoES70PWjT1M8f6hsW80QBNJSiQtK7BiZqQhtloWsbSMRqbGoTVbEdL9SpYVBt0PoW/vQq4+K4XYLG4oSkkb75qFV2+64cosHuRzs3glYFpWFq2A0RoKS2BWVORNQy4HUWYToQNh9X8Wc4F5lUL7Nl/UNrMmjh0UoWZEnjydQ2JxBSCvgYsq1kmHWYzbrg0Kbd1ZHDZnXuQZ/GgyOGF4BwfeHAvSourkExFUe6vxvsuaYeNFeD+D66XB/uHUOwJorMuiFu2tVJVaUhhjFyKyjDvNCCZyYjbHtlNMHSMTAyhtrweAVcZtrcN0eZVEez456fplm+/gsJ8F4oKfJKRAoPrSCSjyOUM1FY045o2P06M5PD4HauhWVLkdBRBZRKXBJ3yvWsdsJvddOjM0Lk8m8U07xLw9G8PSAnKMiMrXI5iqHYNG5u6cc/Th+WND7yIfGuJ9LvKZKm7QmZzWUzExzGTjlCorBHNoSbctcWHs3E77r7CBXuegdsfOYKyokq48wuxpMpC6+/YI5+9t402L9tsOtA1kLh0xRJl3rnA5mVN3+W5FOx2O9bURLH7jQje7BmiElel9DsDcOX7MBoZpZFIP2UzCbQFOxAsDSLgtSHGTfK2TSYsb/Nj2xd/g4byFqwM5cGeZ0c2l0A8o6N+5yP4wdcq6Huf+wDb+865mcva65R54QLvcnVnm7Jn/8nEW9/cbm6//SkqK6qW5W4v5ThwsGc/OtsuhsviwZducOAL349AMSlwO9wYGD6NH+xqRui6R1DkKEWx24sCRyFKXFZ89aYSlO/8F1zfshZdsTROjhyRQhLGX7gVnR/5kTgzFjf9r7vAu6RyOXFRS1Vnd8R5gAGirKhaIWJ07MxLeP6uLagM5CFDZnzp8VGopnyZ1rOUnYnhqftWY9NHfwBnYSm8jiJsaPTB4TLh1WNJWOwMFs2EbEEeCoQOY0iQxZQvG9/zKCp8DrairpzePj0o50UCXnrruNywvPHILfftls21ofbxyNBBZ34xVZQtxdX3vgSdG/TOox/Ejx/YAC4ZDZ88Cq+/EMu2fwuTOqG1vgE1xTasXmZBrd+M35wxoGhmCGkgq+syOpUgTWHQVCsygsvjAzEsqbLMv+vw8toQpTMGcdJcJfmhkcn4NOseeZsK8rxIzkag8xwAIkUhjPzsTpRuuwef3LwedrOG7plCkCB87lqGl7vdeM8GByq33wtF0WQ2l4OUEmZTvrxrSyjz5KFwQffAqJh3CWiqrKB0TsAQgoSQ19htJbtj8QmtzFVBQkgY4Og6dwDewgBiM6N4/6WX4rqOAkxNRdG+rJhcpXVgKoPVomLkbJ9svPEx2rrqIhmeSuCtUyeEVZXC53UXcM6NvrHw/P4sVuYNUGmRX1EZO9heuz4DwFAV1SgqLDHqykNGkdOrl3jKDJMCQ1XI0BQyHHar8djdW4zxV/6Rm1TFqCquNrZ3XmZcuXadASAbDBS7K0p8b5pVNV1d4q2tLPbSvKqA/0ppkZ+EECAixhhZTKTFueQwm63gPCcHJoaliSl9umH4zQpZPN4K5NkcMHiWTU0PHxiPzbRVesuVlrolxJDGwFiEH+vtltvXXaTMpLLy5YNvGOXeovyBifP3g8R5fREanhx9V6E5gNlQoFJ67C6kMknoAIpdbsvQxIQAgJwAyrQMkdCZiQCfyylcjgJlaHg4mZgNqMfOdKOjqUHZ4luDgYlJORKJSpOq/b0hpZi3FfDfpixCtiXYxEwmM82mEjI6E7MQpBiN/v4np+oSL/WNTUgACAVKiAsBQ8h6t8NzrNBqhtVmx7nxSdkzcEYWezwPCCnuGo1E5YJJgN/tZd4CV4YYSBeEqcSEfSQSzf1hHSliJQW+TErPYiQSFnl5tjuHxse/NS+fxP4YEoK6BnqMYKBEE0ICRE4A4T+4RgKTqSkMjY5li1xup6EbAossssgii/xxbGYz/b89vMWk0mIJ/AX8Dp8J2CZb4HPOAAAAAElFTkSuQmCC", "data:image/png;base64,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"],
      left:  ["data:image/png;base64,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", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAATdklEQVR42u1b93tc1bVd+9wyVVOkkWZGGkmjLlm2LCy54A4BbAMGQ4z5gAAvkAp5CYRH9YP3gIBDCS/wkeCQQgkYDATTEhIMmGJsyw3ZcpElq7eRRtKMNDOacu+55/3gR/4AirBfWD/dn+79zvrW3mvvffYFvsE3+Abf4Bt8g39Z0Ff14kuXlZPFpJhffq81ykFkCEEQgiwmWeiGoJTGRa5dSQBAQ7XPncwYeP/AgJhuAuSv6sUCAs9sPRp+8OJS6fIrVsIdcOP49iasumcH697xC/HoPU+SzWy3AcCNz+0bWTQzkPd1KOArI0AiYqoiUyKRgapwaMkMdfam0LnjQbyx8Y9020udor6qGgAwt8obAATOrA/Q+8394pQlYGGNl8yqDFlimEho1sJsq7rm/HpyzZ6D3X/ahO//YRc6vr0I6x4/hBnBUuoZGgAA1AUtGheEU1oBcyvz7JfOK4i4s010vCeCB15vFe/et4oeeLoaRVt0/OddjXiMFDRt/RDc0NDa3SYum+ciAFhxeiAzRlmQZZMRi+kpSYVzd+uQOKUI0LiYunXTAQMQzBACukGQFIHwyAiyyYbI4BRWLa/CnXe8CpkIv7y4ArLVJABAMjjm5ENwSorigF8aCA+fegpo7ggbM4N5ZkZEZkWicCT2shnGBe/2Pive7QXdkLwYStqDuVXZSEDCw+/0CE9O1pUAYFOVlxV5yPj4cP+0u8CXHninlRdIEongvvbBw4yRBIAREYQQYARIEoOuGzCEEA0Vvl+dUA9uF4JwoHPIOGUJqC7y27sHR8O+XK/sc7mRyWQoEk/B4bKTSgSDc2Q4h6YbiCTiUJgsorGIAQA5bvON3BBNo+OTTwd92bNb+0b4KUNASX4eMwwxS5EtTapsYnVlRaRpGTrUNUALZ5XDMDiSaQ2ftvXAarPB53bCJDMRjadhtygAgGgsblgUFe8179fL8j22jsGwOCUIIOBAltlcwolMC2rqWK7bRkUeE0IRjdJ6BvkuC5IZYNexAZQX+xBwmWCVIbrCSWTSGUqkMwCAgbGoiCZiiE5GeSKVnijx53o7BodPbhfI92TT4Oh4oKG61tx05BCNxSbIaZXQNphC33AcFQEPjg0mcLC9E2c0VsPQMhiZIMQTSQwMj0BWFRzu7gYAxJNJXHbWMggu2OYPPnRyY/pSwecmgIgQ9OeuiE9N7dINAUVSkdJ1tLT3kNPpREtnLwZHR1Hq96OtL4y0rqE/FMJUJg2b2YyKgnyxvP5EJWg12UnoAseGQrCoZsmT7Y0Tkb1raESctAQoskx9w+FtBZ58qIpKQ+OjSGXsmNLSGOrqAJNNEELDvvajkBlBNwTKA6WodDmoKNcpMpoOQSciMJnWMTAWBZMkLJ09G6l0mo1heipD9q/eDn9uBfQPj0yumLvA1HTsiFjgs+HdrkGSWT6mkjF0PXcn/HVzAMEBAQgmY6y7E1UX/hzH+zl2k0QzyysFFyfcruV4G7JsWfBkuTExEUP3UN+mAm8eATh5Q8AQQuoa6BfxxBQevnkd1Z63Cv+zcTNu+smVJ7yF6wAxwOAgIuw/0glms2OO3w+HxYwsm5Xy3BYBAKUep4ikOH1y4FNwIVBWkP8DbhgntwsIUOZ4KCQtOq16dV552TtMkuim6y8HDAOfNXYakxBceDVyPLk4uP33OFSaj8Alt8NsVsAMhqriIAFAnssuVCYEQcKKeQ30UfOn3R63s/ikVgAJEdF0zQmD++b84D6j/6NnGREBjEEIwo/v2Yj3d7ZgPBZFx3tPgo1Hce36xzCzrAIOmxkKkzA0PgYA2HG0H4aWQVVRCSZjCWG3WMZO+uQ0u6KYJMY2nzWvzjq/0Jd2ORy6duhvXGKMl+YX8MqCAr6kMsCtFgt3Ztm4vuvPPL1/C59bOYOXFQa5Iks8s+clntnzEl+Qa9dz7G5dkRU9Oytbm85zfG6iGRHm1ZZfzjnn+wZHkJiaIk3nSDW9iMYcFV2hEHZ0DKGv9QjqXRaQywcy26BKQHhsFAN/ugtP3PsYnrj3MXy8fTONxydoRnEZFNng1UUFdNIT8Glbt9jZ0sYtqqIxxrCoaoaAMECqgueefRjLZlZDlhQ4s514742NgJ4GtAysFgsgBNpDEyjxeVDi84CRCkWSEEsmjKnU1D8URTp15gGMEbghjBduu0Q2yYAAgyTL+PvzG0DEgP4mQDGfcAYSYEymNDeEkhhAaXUAAJDqaYNBBgbDIcYNvtgsw9ZYFZzSuSGaj/eKk1IBn4FzLgBhWK0y9FQcXDegCwnM0AFhQGhpCAjAMJBqO4RobEJAcFTOa4TiD5LiD5L7vBtAYCKlabjpooucF9SVjjcfH5iUJYnqSovopFaAIQTWfuv0qslJrWv+utsoPy+feof64clyY9vzG6DIEkhwgBgSaQ2cJKS1DHJW34IfndcgAODm7yzFZYvyqaxuhji27zByXAEqKT5f/u4jbxyYUVJQd0oMRFRFiY9uf8FkTkXIMFnIvfgqVJdUoOnVR8Cg4eCWNzDnrqcgETD81nUwW2xo238AAPD4q+149ziDzWYTJGS09uzXzYo0Ul1SVLz/WKc4qRXwGRprK28+snffo9c+9CL95u5/R2THC1hwxX8j1LwHQ13HsfS+LZAlQtfma9HbHcLdzwwjlPi/oor7YFVjgA60Dx40aooD2apsSu0/dvwrL4S+FAXMrakgRuTe39Y51FhZI9lMEhlMQVtfP/pHhrB68RL8Y9cufPr0OiQndVx6TzNUs4qe/k4AQHlRLSwWK6KTEdHW16LVBkusAoTD3V89AV+K33icTna4ozesGVzOcbopqXHsPdJKsalJFNiz8NijD2GmfRDlBQ6cf9t2DIwNYTgyAM3QoBkaRiMhzKlYCF+OH6psYkk9/gFAvaMTkZPfBmuDRdLIeHxiWd0S09bmD2giHkd3aAACAmamYOu2rWhcsgRHn7sa25uiGJ4II+APIugLCrvJdMIGM2m83bQZlYV18LqC1HGo9V0m84cArD/pFZDnclJXaOi2dWeWKeNJJ0KjIQIJNFRX4MjRQ1iz6nx0D4exqsqDNRveQpGvDEF/ADlOFxbNyqFiv42cqgansxi60GjHwY/onIUXkc3pWOiy2V4ZiYyMntR1ACMSRbm5s/a2SRBpjSanJnDD+Wfi5p9chxlVNfjusjz8xzllUO12yBIhz5TC7Ss4Nt7oJZ7qFTzVK7Yd7ERhrp2sEqGmciYGhgfIrDmYnlKaZZL2ntRN0aySIlYbLJRVSdIf/belOgB+0fwlPN/p4fuf+hG3S2b+1HWLeUNZGb9qeT13mFWuSMRlSeLnLq3m5y6t5omW3/KPH13HLz3rHL72W5dxk6zwOeXL9XVLfqwvPW2VxiCN1JWeRieVCyyoLiPdEEhpGusaGu2TmSNv/doy3PlcE0mMYUrXUF6QD0V14axK4NmPuhHTdIBzFPvKwQRDLDkOAAhPjKD777fBbVfxs/V/xfGYBU3Ne8TpM86G11VIHQPHjOaubdrsigaHYXCjuWO/8bUnQVWRIBkCrX0jobJApXMgPCzu2LSHGDF8vOEsDMdjOPuqq3DO6gfxu/e6kNFPjL8KC8pRU1IlnFaZRqNRAMBotACLr9yEwdEedD1/NaLROBpvAKWMhNAyadSXnU5Wi1U53LszVuwvmgPg6NeeA6xmE/vkcHv4j99b7MpRU8xlzyFd10g3dPzqpWHMrMhDx4d/Q/vQEH4+ayYuyC/A/RcvwVv3rMS9V0kUS6bEuvk5Yt38HNEwoxZFviBsphwUX/EsciuK8Nadq7D76PsUjg9C19Io99ZQQ8kZik31H1SIhRfPWmD+WkPA67L3tT9xh9f1nTvpxovPo9c/asbx4V6oskpPfW8m0pqCyrIs3P7bI5ib68NjzZ9CF4ACgT1vP4d87TBuebIVAJBjV9EZ0jAyNor2wS6MjPVBkQhgCjxmH6qK6kRxbjUBECQJDI4N8h1H/irm1dV63t+7Mz7tBKxd2mi7+4plkfaWDnb2yjMw65oHISk2tA+2U5kvDx1Dw0KWiRy2XEQmwpAYMPnO4zB5A4Aw8PHbb+LOLQew5RerAQCX3roNLpsXF5ypY+MrI9h9ZIdQVRtMioMm4iHUlyzBrOA8KExCdXASR7psQhMZMRQ9oIejvZc77PbXth88IKYlB6w5fRYxwf1jHT107toV1HOoTXSPDsKTlUcQAgOj4/j+4np43Rqe3hFHTmEtekJHofoKACEAEBatPB8H7ngGpatPKKDnH7di+TXvQI+4UOAJgBsGVGaFSVJEli2X0jyKWHoM88vSaG51iAdud2Cwu5dMSjH749ueTe/t3/lLAHdPSw54bWeLMAzeseyhvxgt23YaEgC/3YaJWAQgJnw5BfC6OFXNKENaB65c7oOuC+x6cQtSkQggySBDx2s/vQCTyQQmkwmsf7IJHz2xEG/tNbDQH4PMGJKZSThtbpgVE472HEBvqAuH+ly483oQT49g4zu6seAnm1K/ff3VYUdW9n3T6gKvfHJQXLasrmb+L547WuTOYiPxKXAiVBZU478uycMVj3yA35dm4f2HF2LDFg1nLzgTKx96Azcf6cK5s8tgyrLhW79+DVlWNwBg46a3setAH/62YRX27W4DESDJKnRDJ489DxIkHO7dAa/bB9nIxju77Xj6zSdoeX29J5PRDU3Xpn2x4p+4cH4VLa8tlolIe+W2lbrdpPDT8gq5SZb0ns3X8sWzz+Sbbr+Yz62ex4P+ag6AA8Q97nz9xDN4YW6QSyBOTOL9L1/PJSbrHmexLkkmvbZoHg94KrkiK/yRq9fx9hd/yImgV+TP1gFE51XNtjdUzKJpt8H/L/hC3eB5jRXEDQOyytYvLwsACkM8rYmgzYZQwg4jo2GgtwMtXfUoyHWjrLgUXpcTyXQKAiAzswAAovFx2Mwq0hmOwkt+A7fDD6tihmHNpf6xThTllCKp5eKdtggaZzNIpMJhdokFFeeYU0asW/BE7tfSDRZ7XZTKZOpXzM5/9qqL6tjq9a/jjJIanJabQ8lEkm558RPs+9Na/O7NUTzyg5nY2jwOm8WJQH4BppJpuBwOuBwO2K1Z4uK5eXT6jAB2tg7CYnETA1GW1QXN0AUTjBxWN1o6WpAt5SImcqFKFrJYssDTBteN5APD0dD0h0AkFvcnIomm8xf46YwbN6PKU4QFgQB6UsCHY4PQuAGuG+DJXuwfSOOOy1y4dC4wFU8j3+OH3+OF3+OFy+6iXV1mzJvhw1v3rkZ0cgDJzBTMqgkOq4tG48NQFRO8zkLxyzf/LrR0Bk6bBzKpBMbYF7lH/dwEFHocv370x0s71TwXm3X9a+R05CHfX0LDGYVeOtyEmqIyzCqtweKfvog/rJ+Pl7f2A8mEeH6vATAJVhYB5wDngNPuxC0X5eL5T0ioXOC6s2sRS4YRjY/BolhgMTlEe1+LyHbkocxfjyO9ezEeHQIDwW52mgyhU01hDU1rCOha5jGnnnK+srOXKWoWcuweOOwejKQ5dQ23w6yYkGUxIzqZRKNfFnWlJrrvLwn63Y212LIrArvZglu/LWHZTIbdHRYc6COsmS3o8Q8y+NmaYiyvDuCZ93dDIhNysnIpgxQMnSPX6QWRgtbB/egItVBBdpASmcgGQxjGWGxs+nqBWSV5NQ9cs7T53LveYGbFTOlMDLXFDdB1TpPpMWRZVWiahq5QLxhB9L/6Q7zweiu2tlnp/rU2mF3ZuP/lJABgYiol4qkM3XmpE/4cCxRmYGw4ismUwIV3v46gd47IiAw6Bw5ice254DoHJCYymEpFJwbyONdTHUOfb4D6uQmYXeajgZHYLc/ftOieC+//xJBVixyPj5LXXYjR6CA11tSLgMdBe462i75wP0lE4vCfr8HEcIQeekMT1650U2gwDAA4d0UF7HleRIbCSGiqqFn3MLhhwKLKeOGmlbRmw1s8O8s5yYSyLZaOrakvWQYBIUbj3dnCEEkIw+ga7pxeAj5DeUGePBCOHD5rTkOZDoF39+5DbbAUJT4/GCOKTk6KruEoekK9yLKb8elT1yA+FkFxdTnSOLElFRsfQ+Xax4UQgCG4MJuchjAMkmWTMJDheQ7r2TpnOwkSxibCf26sOefCgXBrjq5rmZ6Rri80Ov/CBFTke+XOUHi0qqjcVlmQR4YQiCTiIEkFcdD4xKTQhIHjfZ3itMrGzL5jexRGwhCArEonNkUd1iwym60ildYwHA2JoDf3imh8aqMhGNksSjkJFgHJgkgCYwwE8gA02jvS84XvDb60ORsB0aAvYMkymaTyogCiU3EaDE2AC433hQfbS/O9sywmSSgygywzUhgadrT0bwcADi6V+opgVhVEU1OChGbVucYHwmNfeY3/pRFQ4suVdIGL+oZHX6gKFMPrdtBEUseR7mOZYm+umxE0WSIhSRJUWXIc6RoaOquhQQIAs6qwo31DNJXOQJVVo7W3/ZA/O7txaHz8KyfgS+sFukJhLjP8pbzAa9KM5Ozthw5xImEYhkgLAQ0EwQ0go+tIZrRkVXGQhqMTGI5O4Fj/oDCrsuFx2g1DaADgwTQsSH2pCvgMpf48AgSIGIMQAgQhSQxtfaF/HqiiII8ESP7n54lICGFwbkDXuRAQxsDo+LT/PPEvif8FrefkBwlYv0sAAAAASUVORK5CYII=", "data:image/png;base64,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", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAATdElEQVR42u1b6X8c1ZU991VV74uk3qRudWu1FsuSF3k3BoztsNg/IGxh2BxIwB6TAAMEMgxJhmAgmQwJ2QATJpgAAbOTsHiIscHGeJUXWZJtSdZiSa3uVqvVUmvp7qpXbz4o32a+xNjYnh/nD7hd9/S959467xXwNb7G1/gaX+NrfI3TgVuWVuQYCBkjo6xZZqpZJtVulFSzQdIsClN9TkPK5zSkLpldRP/vkr/ugjLGGI0/cnFAi39wl5bd/1Nt17rzNb/TqmX3/5j/9uZa7cU187UX18zXLAqLLpkeOCMkyKcrsESMJCZJmSyHYpYpM5ZG84kMOnf+Au8++wwe+2AAvlwNADCrwhfYeqhPnAkC2OkIunSGn1Lj2cD8EhstX1INc8CPQ5/uwk/ePITBjibc9HQ7XA4HdUd60B3pgckg8zNVqaes7GaUeWzfv7g8YTRL7FhnEk+9fwSfPLaUfvv6XEzxFuO+Bxrx8sftCIkBXPr4XpgUJr6zyE0AUDu1ROhOH4gkbcPr+0Z3t/e4z7kWEIKya5/fI4QuBCCI60BGF4j290LOZjASHcdNl5Tiznv3Q4YBD1xWjHwnCQDIUTSqCqgiPJgQPclRaeaUfDrQFhHnFAGHOmLZmpDHJMuMzIpER7rjYQNTXB/3bqCcXmBNz6WodVfgmvNDaImO4bmtJ0TAm7MKAGQ59ZqyOSo+b+4VABCOn4MtAAA1RT4yKLLEuVbT2BndLTOSiREJAQghwAiQGEHlQgAQM8ryVwOALrBB1yEOdfSLc04DSgrcJJEEWWbOrvBgNODNJ09ODumaTrFkEj6fh6CpQtM46QBGxycwND4mHCYrIoP9OgD4fc4nsirfHBscfqy4wL3k6IkIP+sJCLhyqW9wSJT6fRIgyhgzHZYgs2nlRWCk05GufiydW00jI+PIqqrYcbidPK5cuJ0OKAxiKJWGQZkcQoIIsi7E5v0Naonf7TwejqlnvwhOUnc4kUyVaCB5dkUR83vtLOQyYF/rsKivKCDKTCbZ1J2kBdOniWCeEXZF0LH+cZKJMJrOAACGxjJiaCxJDqtV7ugfSJX6veaOcOxsF0ECAHddWYVhf9sxNjI+BscIoUu1IqOqlMlacDw1joZjbVheX42RsWHq5nahqmnR1RchphjQH4sBAPoScbr6wsWCFRXTWzu2M13/6qTgSxFQXuh/uCcWW5/VALvVBlUX2HagER6XG8nUCIZSKRQV5ONAex+MZgP6ox00nEqJHLtVVIX8VFZXJia3xqmkcZ1a+vphMpqosqwqxTmcPQMD/KzVgJDPI/XG4mPVwRK5Ox6j/DwXZJLF8PgIDSSGIBjAGGGm34m93XEIAMX+InidTpQUuKFpmuB8Mr/xcZWiIylIskBBnltsa2iYyMu1O7ujMf2cXIXPJZx0C8SGhmIrFixkm/ftFS6ZUXtvN4KefBpODeHg03ejauGFALIgSYHQNXTs24+K29ahKww0thpQVVZOnE++DDUfb0OO04lcS44YTvVgXM18nAv72U1AOquZ++Nx6LrQN6+7g8qWL6WHH38Ojz+0GmASwDUIEKBzEDNgOKMh1+ZAcUEAuRYjzEYj/F4HACDfYcaEDuxsbASHQGmB/xqdfzWrwElrACPEJUk2VBcXPvvJz+6811VVRQKTGx+IQEJgAqDg3BuETjIGPn8Gqf4BeFbcDcWgwCiZUFTgmyQgJxcAx2cHD2NBXQ32NDcdy3e7pnX2R/SztgIgwFVNGzcbFUPFLT8WA7s3EgkOkhRwMuDnz/4ZG97+REikI7LnFTBdRWDFXZhaUgGbxQib0YjOaBQA8EXzYehcRXFBocikNSFJLPecsIgMsvz20tk1jpumBFWf16OpLZu4STHwovwCXpSfz69eVMMtFgu3Wi2c732Vq3tf4/VTqnhJsJgrssR522bO2zbzeW4bz7PncEVWNI/TrVYU+qk86D+7OZg5pYjm1ZRLy+bUmMyyrJoUWVP3beR898v8yuoQVySJE8BPNB7kJQ4L582buHb4A754Wi23W+2864VH+JMrF/InVy7k+vG/cUWWtRmllaovLy9TWxr8yqbTSf/QgbZuIUtMVyRJ5UKoZV43YLRCWHPw6sb1WDKtCgaDCaG6GVLr9lcgeBaCq3Da7MhmM9jRHUeh04ZCpw1iIAqJEU1oWZFnMz53uKNHB4DpZaffLP1SfsCOxlZx2YLp4ELQK7evgEQCAoDCNHz40jqQZAARccE5BAAQQZZkEJPgHgvDP60QAJAZS0LlHB29J0hiuNZqNARmTgl+i+sgANmzehESQuggqKHaCmQ1DVxVIUgBYwCEDsFVEBGIAWMdzeiNxwHOUTuzCpuO9mLT0V44Lr4HDICqg/34umXupuevvXz1khljIV/1EAG9Z7UjxHUd1y6Zk2fKy0nXXfF9BDxeDCSTMEoG7Nr4M5BEELoGkiQk40PQiSGtZRG48THcd+N5k0vV5ocgGR1o2bNbbG5R8V9bI8iVibY1HpTrqyqL9x09dnY7QisWzaSPdhwcS2zdoFhEmgmjCbVX3Q+Lw4W9b/0HiKfR8sEm1P3ojzAyCUPb/h2DAz3YtrUZAPCDP8WRl2OHLEkio+o4emKfGvS4X/C73XfuajkizuoKAIAPdhwQMytKX0n0Da666NH1IhaOU9sHT6J+1eOiZesWamrrwKpn3gdjDOG/3I6dn+3DQy8lof+df4tJwsTEOHSdo3ewXdRXVpfpuoic7uRPqSc4u2qKreFoW6y+ssaQZzHS0EQG/YkEwgNRLK2fgy+OHMTwth/jpT9twePvRDCYiCCTmdS3JdNXCFmREBuLYNfhraK2pMokAL2xo+WMHJacFPzOvH8hovS0ogptelklZyRxgyTzS+rruNfp4J0v3863rruSVxTXcEYyB8AJxAnEJUhayFmqXbN4lbZsxuUqI9ZYW1rzlSxCp8wWLymsfCLSspdlVBXHT3RBlmQsnFKB799zD1bcfBuENobVzx1BJD6Ai+rPQ4HHBZEdBgAks0bs2Lcb2w9vQf2UxZRvK6kCkw7Vlk6fAQFxuPPQaauEU7Zx7WzZxevKZ6Er1gtJklBTEsK7Wzfhw482Ye+z/4TtDXG09RxDeSAIh82E8TQTNVPcqJniRq5RxqLZc1Dg8WLrwfdo1tRFzGsrqz7ccaiXkSzVldbTWU8AgL+E7AoxIWNpzTQ8+qNHUFQ2Fb//8+vCwGzie3/YDo8zX5S6rGJpSR7W3+uiS6rSuKQqjRORKBZVO2h6kYtkRUFfvBtm2U4X117tPd53bKK5Y3/f/Knn2eZWLTp73w8qC/05N184NWszKFq5r4TbjCb+5o+u5wC0dTddqtmMZv7NefVckSXOiDgR8fJCDy8v9PDR/b/X+t/9nnbD4uV82ZxlnBHTKoOz+CUzr9VWXfSAduuy+9Xrl9+RNcnmgQXV50un8rlPSbDqkJ8ghGFLY+f9xXk5rHswQonPH6DZ334eQgiaF/LQliNdaI/EUBqcKqpD08jvKcBomkPAhJ8+/T553Sbc960issvjeG/HcdKEgNVmRyY7AafJTYwrVBOcZ/54/5sPz61e0FToDrQG3AXoi4fP7BisKy4kEKDp+jMjGcdtkYFW9uCyGeQNurDmjvPgXLQOQtehQaDt/V/B5zGjr7sbd/58D1w5uZO2eDyM9u5uxIbC2ProBeiNG3DXH5ugcRUehw955gJUBGvBIAlJZhjJDPF3Pn8udf70BZ6tB3eIM6oBRkWirr6BX19/fv1tRpIkQNCHDXGMRMrR17QLuq7hIn8QMghTVtwL14K7hKekVKy/bxr6IhH0RSIoD+SjrLAMVoMdyx/ZhvKQDyaDDQ5LHkbSo+ASR2tvIxjpNKsyTmZmkm6+8B7nnsN7ui6YPped0QqoLw/dc8d5U3/xzxs2UWVhNbWF22EiDRvunIkXd0Yx0qegbTiBO6+ah7W33oQZ19wHu92GN9Y/iIB5snyvemA/JDAMjQ7hYMseZKGhtKAGCpOh6ZqIJPqoJjRHWCQbZteEKD4EXLl4WCh8Qlv56GujAsJ9xjQgPjK2/bf33so2btuHck8Qx6MnyGR24tWd3ZhTWIjjY6qYU+7GU//5EzJajLh71Urcen6NqLj6B/DneKmpNYEb59vxWYuK62cZEOV2cJUQcBVjeCyBPJsLIEJr7yG4nF5oWSO+e60FueY0nnpX1iymiQ2RofimM9YCRBDZ1IT45MFv40ikB2AkbGYrnl+9FBv3HsXxcC/VlBcRIECSBCEZhCkYorduWU5rn3wDa598A/aK6fj1Kkm8sl/FnRcUIjk0gOFUAh6HX8SHYnCYcuBzFcJoNCA2moRTGcAv/0Ti44aNcYfNft8Z1YBFU8tC8+7+mTqYSCKS6EehJ0T3XObHE385gICrHBIxPPraFhz528fQ0xNgjBHJBtz+xnYI6BDQMXXlvQinnfTC99x46YtBXLLwItHadwiKYqJ8dxGyWhYuRz4aWj/FD68mJJPAh4dfUdPaeOizQ3u1Mzr/L6orl5ZOrzBVBVybZSZpv/vOcj6zLMjNiomvveo2bpJlnu/yc8aIf3NGKW/+zb38g/uu44wxrjAjV5iROyw5nBHjisR4/ydPaUfX38BzHVY+o3QxX1J7NV9YtUKrDs3Tin2V/Mq5C/iF1TdpVsmUuaBu3pfWsC8dYH5ViWQ2KmzrodbYs7cvtT/8532Uyk7gh7euQcDtwh2P/wTXzqvHx43dyGaHwSTCWDaLuvJaJMfGAADhSC+C+QHEk4MiNTFCs6dVYHxoEKHAPKRGOJw2D7iuIpbsF8d6D6O+/AJktXE0dW17o6Ko6sYDbQf1M9YC5zq+9BRwO+3WaGxg5LV/u8J0868+giQruP+6G+jhXz6CscEYXnznPVw+3Y/uERMGhqNYd/MilPty0JeUMac4D0UuO7jsRmI4hdTEMEkwojcWwUBqAr5cM6aFjAgP6rAaHDAb7WQ22NERPUg5tgIYYanqHWxfmlazG85IC1QF/cybH0p/vncX6QBTZBk9zQ3IzXWAJAlEDBcu+yZWlBvwws5hpLNpEYl34otfXkkPPt+DXOfkJljpI+zuBDTBMZhMinhiALJJUF+sB1fPqEU4nSM8jhLKqjoYE8g1hsUEJHy6vxl1VfPE4NBxoya4aOluEl9ZCxT5vJRRNRlZAYs5jwDg1quuRFdfH7hiAQhIhnsxvbhI9A2PAULHzFCQPLlFWHz/e/jN2jJ0hXvRFe7FkGrG3ZdZYDPb4c7JpWnllXRBuRdWox3vHGrEN2aaEfT1w+U0w2iwiqqQGYsrrZhVdR6Gk0n0DnQ/T+IrroCg18MIhGhiaNhszjOp2WGqK60kWQJaToTF4MiA3LrjE/7Wxvfxr7/5Fb590VKkuRHJ0THR1h8hRUrgo59fBQBY83gDrO4SrFxYAJscxx8/SiGrJeEyq8gz63jhswbx7JqVeP+AAk01Y+WcNPUlc0RjB6CqE3rnQKOxubtRfKUiGB4YPNo3MHCswO0KJVPRjCfHg5HxCeHNdYiV8+swraScVyxaCpPBAJMs4Yo5DiTSaQxnMuTO8SCWkFByw3qU3LAeT91XiUvrOD7ckcD4hAqfx4EnVpdgzcU5oixgFroA/+7TfxXfWggsqDHAaRPiQKsGrnGxef/r2skmf1IVUJCXR9FEou0bc+aFZEnC3/btS7tz7cXheCJWVliC9p5O1AVLMaU4QA3tXXDn5WFf80H8Ye0KPP3pKBYGdezplsDVCVQHJp/7s0Nt2PL7K+GwGZEeBwwWEwYTSXHx/W9rBa6cQ06rY6EkMdOW/UcSbz90OXt1p5vUCYbBkQF1TO2x7W3dfdKXCf5hT/DvNz4/2dvaemtNsJCuWLjI+NedO8J1JRWiKN9NTrMFDa1NpEkQFsWExtYmEBFZ7YpwKGYcDGfploUAkQ1gkydm7+4aR8VNLyDPasHul1ej5vrfYSyjwuNwUUPbiZqZZcUky0p6bmXZ+ZuP8u2ZcUGpiQSiI01XGAymL3WH4KQ1QCIMe3K9htqSYslqZLT7SAcW1FaR0DhaTsTQFTkuyv3l4mhv+4kpAZ+457KaYoNkgGKQQUzoq3/339p4NjsGAGZZNnOQ4vXks0i0n7wuP5jQ4LDahCY0oTBuFmAwKQZq6uhsWDH/5oodzX+9LZqMvXbGXGFvrssVScQGScBcV1aCgMtHWZ2QHElDF1yYjObmrD66dkrAt9dqNgjFah5/6s094mhfTKss8j1dWx54eCKd0QFA4zrpAsaJ9OhLIFxmMTBy2OzIZAQ6ejq14gK/YExChjRRESqedTy6y+DJ9ajRZOzMH4wQKO7Lc9vrSkul4319MBot2SPdremygN/V3hsWVcF8MhlkGBTGDLIsPm/q+F8lWxn0EdcBQNg6w/FYZbBMJgI6ersnfB6XlxHLdPSfni9KvvQq7HfnBaKJgWxz5wm9wO3iyeGkKPL5rmvvDQsAONoTEQeP9wrOhZ7Oqv9nEsd6okIIHYnh0Q+rikqgQxMGSUZWqFFAaKcr+VOCgrzJ6zwSY12VoeCERBQrKfAqJ/VvMBqdP3VaZn5NXZqIUiGvTy7y5p9WK/yUBS/0uJjESDAiEBE6+v/xy86l+R6JC8EESECQICK9Oxo9d84Hz0X8D2hisnTCjc1xAAAAAElFTkSuQmCC", "data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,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"]
    };

    const SHU_LIUBEI_WALK_SPRITES = {
      right: ["data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAATz0lEQVR42u1aZ3ic1ZV+z/2+6U0zozajMiojWZbkKncby4UEA2sTIHZCSUggIcQLgVRCQjaJCYSEhF2ypG4ooZeExcAS08FgkI2Fq4wljfqozUgaSdPnK2d/2Dxhdx+yCxhsWL/P8/2b55b3vuecOe+9wEmcxEmcxEmcxEmcQCCnxXyQAEWWhGI4+kmCFEmSFItRVgwSKZesbyzauBHSx2rnzc3Nss1i6Kr2+3Juu10tsEiqGr5DvXD5DDX67PfVg49dq2ZD96gPf61Jacw3plfM928GQO9nTnGinLos6N+3v7Q9VVNcUl7iddGM8hIkc8BQy5O4dEM1wp0hDLS0QE2M4mD7ON133dnya/tGbnm/ezghCAgEAiaTyXR6lb+ACrwOqih2UbHHAVk20eTwJM2YXUmjo2NoPnUhrv3nR7BuQxNee60NRkmgvv79hcGJEENUUmI0W8n1XYfJTIlMjsYm4zQxlYHVKCgajaPEqiBQ6yfNX0IvxmTc8Ifnsbw0H1v3hCF0k/A4DYUOq1GOp5QoAP7IxLskYUKWKEXAtCxJiiRINVktqkMyagC0QGGBZpCF+uS3l6vDf71SM5tl7ZTPrdZWXrRGvfcrS1UBqM9dszwT+esl2csWlaRmV9kK3zX7x5MEg0S/0RkbJEFpIaRS1nWDquvEDJy3oBxr6r34yl17+Oq1AQTLrKhbOoMq6udhZO8ufvDhfbjp5TDP8DuKcmZZDYUmkkdPX/9IlTwAtKS01AIgbnM4lPzyUnX2/DmaREIDoMmSpFqMRtVtt6pOq1l12iyq22ZWDZJQS/O9istiTpsMUqrE4yl9LzmNjjcBS0pLzS3h8NiC01YahCSLXU8+DyJQoNAHs1FGvtPMFpMJ0ck4VE2Fz+tEeVEBVE3FeCyFjsEI281GvNHdqwkSShnrBX1A5qNAADU1Ncl79+6JLt14ul1VFOze+jy5LU6YTTIsJhn5LivKvC725Nmh6cDg6AQGJ6Zhs5rgtltQ5StA/8gkDvQOoNTjwXgioR/sC8cA9gPQPogqcMwIq2usaD6w/8220y44yyRkQTv+8jQsRhMVulzscBjhtFhIZ8J4Ik1TyRy8Hif5CvNoZnkxJuIZ5HKMGVV+8rhsNBaL08wqP6anUiBJMue7bM/E4snwiaAAAiBIohZ/pX+u3WlHNptFKpmGr6xEzysugJrK0WvbtguTZIDf7SaXw8I2swFlBW7ke92UymYxMZnEob5BLnC5YTcTcjkV8ZwCl8MGkwyqC/gxPBbHVGIaHQOj3BEe0QCYjs7Px4sAajq1ybnnhTf6PnXZOSajbJJVTWVBEm/9t0c4l1M4r8C1Tc3lZicnU4FAYRHlWY1IZRUEfF42yjIApuGxadYACAKIBB3o7kWVz4+SQg92HuxApb8QRR4HNB3oG4kgo6hcW5yP7W2dKR3s/t9C4YMigIoqijZFBkbv2HTFJiEkGQ/e8gCBkcwvzf/HSF/kQQDC6/VaxsfHR0sKi412g0xOmwkFLismk1l228yoqfAhmcwiMjlNY7EED49P0lAsBiZA1XQUOJwgIVBRlI9ERkVHfy9qykrQOxLhRCajuW22plgyefC4EEBE8RXrl8veEg8e/e1jOjbCAQB4GHxUlkKW5aeh68sDhT5ZEJPTboXXaYbP4+Lu4XFEJqYwEU9RIp1li6TR7lu/wf6ZtTDYHBQfjWJwYAC79oVw5W1PYDqdYZkIsiTTsvoaloj17Yc6n8kq6pnHgwABILn4E8slSZb0Azv37IhPxE99+5x+v79mcmpqr6TqUrHXK4rdNkQnE2R32AGNub23nyoCPhTYLXgj1Icd39qAGeecAyIwmI4GBYN1HaNv7oek6jw1EEHDD24jTdN5eV2NHlOyWltXv+XDboZIGMW181YvkVUV2P38Tr22snb9239QX18vDw8Pt1pdDokB0nWdhAAF/G7EJqfQNTRIixorsSBYDp2ZZ5SXoGrlakA2gclAIEFgDWAGCULxrPnIn9tErooS0nRmBrils5s9Jjt92FWAjtZ3KZqL2pFCZTwZ3x4biUlNTU3e8NjAj6Ph8a/PXbWMM9Mp7dDrrWqhy2nId7llo0zIZDX4vHaksxqGJ6cwPD7BEjFSbU+gL5ag+uWfZZ0IdrsD2x/4KWrLfCBdBXSdoGRw3Z+e5S233qUZCTl/fkH1eCLROZVMuj5MBXBTU5MUTUdvCh8Kdw32DT43FZkiIQnKbyiO1S+adeXS9SsgyYxDr7fC7/c3TUwnAALLBsEuhxm7Onqxs70DZqMRq2fPhMpMylSUysw6pvc+hLbfXIX45DROv/AHKFx0Hr7/i9uhSyYEzryKtcgQ67qumy2GTthy2alkcuLDUsCRk1/W0Nz6atu2z39nkzBaTZxKJZFO5SBI4oloElpGp3gszvteac0EZgZqPSbPRGtra7y6qFiWZUGR6Wnc80+XYu3aZbAt3ISFNZW8v2eAplruhSpkFJ/yOUxNJ/it4m6WBGI77yYjdFiXXQwC9GxOUWfW17sOHTqU+1ANEZvHceW+3R1PbrzsNGEwuoh0C8lCxkB7GC8/1sIvPPCs/vqzLd3dh/vr3Hnu0p6DPePpdCsREWs6Azohp+SwqL6cn/3VLRy6/0dIpDJQdJ0hCRhlgeG//goAZBICdqsVPS89AFk2QJEcUDUN8xsbiQThkMXC7yZbHxMFpGPJ6zZecabk9JbAIJux99Wd+n03P5I53Bq6LlIxagdgTydSjcHS0vB4RUUGAA4dwkBxoFwKT4yzkGU9lVXYBhWzZtbB7yvmnKJAkgDoDFbSMFqPJPSltRXkslngtRERM6BlUFdejKyuoLa2rAqtrer/deHysYp9a57FAGjIZRPoPtyldx0euF7NqdcnJhIaXvobUVNTU8aieFyespj7ymfUOqcmYtA0TUlkUiLPapEttVWQhkcReuVVTKZSJJMENlhBWgYkAO3Ao5qq5ABdJQGNiSSSJcbuv/wWeUvOhUM2HhdPkI1GE2eyOda0nNbWevjAxCUTPzlqTrw9z3B3T3dbZDw6FphV5zI7bSIyEE4W+2zlA9Fo2pvnYnP9Z9Gw+WYEqsspmc3i/DnVEEoaIALrAFiBbDBCMpmYAIAYZDKDtDhY0Vg3m99Vg3esFECp6ZQW6UtKOx5/qr25uXlx5Mej+n/9c0AjK9atcU8mEqRms9AVVT/4ys5pZi4cHk4QwJ7uETnly/NIAAv7pi0wyhK+vToIYg2sM4gIkE1QWcbQ5BjWnPst6CQ4p2kU2nozK2CltrZ2vKWlhd9N9j42trZR2uOr8s9wueSKgzt7Iv+tC6OmVUtSkizR6PCoiIQjumyg2+NjU5e/fZCqgO+s3oHRB5l1YSADDEaJPjOvnG/55mfJWtMAhoCuqmjccCUSio5tv7iKha5gT1sPHn/5DTy6+814TtU8x8sYJSFo3zuQSkKW9pKgLiGJvqKyovVHw0+81TIbjdJtAHIbzlqs3PqlOepfvtesXro2qBkk0uqLHVrkT9dq6Z33avf//GotUJSvZZ//taY8d4taku9W46/crgpByebmY6boD8b7e4cPJCi2fPmibFlFmSokocoSqVYJausfz9E6HrpIBaAVux2aLAltQW1AnVVZrt3+T5dps4Pl6tKGOsVpNCmLGmrmnIie4P8Yv6kJ8tB4wZqR/vFHq+trZIvDBI016nyjEws+ORt5LgO+vdxNW56e5L5DESqyanzH95bi5tteR/uIAW2d/ZhIJSALiWdXV0JTdX1fb4/CzPYT8maovr7AJpvkvZJR9MhmaXDvPimm5njr4k/Mk6vmeKmg3EyHWtrQdOpcBIOF+OGGID3UlkVRgRElQR+/fqCfXPmFtG6pn3YcaIfFacFX1wfZaTOlWjtDyCkqM7/3mD/WMUPNzc1SJNHX1N8dXZ+MJa9q75ww1cyZRdlcBuUzPFBzCjxeCzNppOk6RkIKCUnmmUELXDbG9du6YLWY8eV6I3V4sjw91sCX3fIKfnZ6MTRdQ3gkCodjJnJq/551weBpT4VCI8FgsDgUCh13Aqi5uVnas393NJtTzfNWNZIsM+Xl29lokMGCKZvSMJlWwcQkWKahrjTaWg9g3pp5sJhMGBlL44pVVbCqKfzrKxM8Es0glc1iIAZ09cZhNclYXFfGP7tvuwZgzbZQCE1NKGxtDWnHWwFkMst/fumll86Yt2aW5C/Lo/wiC5ScBk1jMEsYCSdQVGqC2WxBKs7oPTiB9v0HISSBGdVOms6k8fVlpYhnMrixZRxqPEc/PaOEn26x4Ud3PY+njHVIZ1XYHVYIQZKusw4Ara3v7ybomCTBQCBgHhwMT57zuVXCZAdd3OikBzoSmMwxxqJp5HksYKhQsoxwRwyH93QjL8+F4fAgPrF+Ib5/ZjHZzWb8cX8MkYyCM6rdWNvQyL65m6i/s51rT9mIIocJtdXVeO1Au3ZqZaVzWyiU/UCy9HscI3HmeauMkpTFt5Y56XetOiLJLGmssttthiwD3e3jeOO5A0fcQiIWBDz+u7NRIudoywsJpLJZGK1GfHdBHmpWXgC7fzEbHE6YLF7kFIUEiHHEDdOr/d6LQ4Pj95wwBBBR+qubV8tjeg42owVD4woyiSzlFzt4nldB56SEe3//Ijz5BYiOjpI9z4ZvXDCbB9mMpAySdeDLdTaUV8yAb8ml0FQN+RVzcOlZzfyV88+leZ++nBfWuvHzLzShsqaI/WffKXQdBgZ41axZJYPpdDT0HhVxLHIAA6wPjSv8g2Yf3bB/jAq9MqjYgsvn2OnuNxL84J0voqi4BIPhPqz9fDMbdA3bI4zr1lhgs1iQX1CBoiWXgZUsnnpiGz510RUI73gQBSV+ErIJ6Z5XYCxfSnsP9PPWra+TQQgWshiWVM21wUHSy21dAGA4bjkAAC1cUZv9/UXzxZAGumf/EK5aWIr7W4b5/icOwSAsAFRcdW4FVs/0w+50oGDWP5DJUwVJzwFkwDevvZHvemgrza4swyVnrcWFm78MoasgXQNBR2owBO/KL0JjcHWpD3UN5fzAL79AZ3/hN5A0QktX5+MTseQ577YPOGZlcPeuLs2x+RQqzU7T1fO9uLt9kneEJjE1NolinwPhcJg2f+dJsKKABKDLJoT6wujvCeFTF3yNdV2HJCT+zLpVtHj5AoB1MEmAdKRdMGSyyKk6ljTUIZPJoSMUxiN3PsrMROmcgtqi/DNSbnvB/u7RyHFRQF6e6aZARfkVd2+uk/aHpvHLlwaxd1cXKqqDMNot6OvoRSY1jYUzg2S32pFMZ3k6mULP0DCySg4OVx7sDjsy6SxqCp30xN03Qhcy0vEsrrnmZ/xMWwheh5sUVeVkKo6GYAl6RhJckZ+Htr5++vTyBu3Fw/2Nb3YPdr6bhR+zN0LVpQ5TqCe6yVtXIUZiWfx52yEqLS2DyWUBAbDZ7EgmkhgYiVDf8AgPjY1jYmoKAODyeuApKIDVaoYsSTjc1UeyqkKJj+HSa27CCwe7wJqO8cQ0TSYSSGSyGBiN6QVuF+vMmJgY41cP94kys/0nw4lE6ng1QwQgsnBxwD3HY+M7n+ukssoqWBwWMDPUVA7DI6NIT8ZICMHOvDykMxlU1AVhNhqxplwCg9EWVjGQyFFvVy90JY1MTkOxx8mrFs7FeWeuhqYp+PMzO/je/3hRDRS5Hx6ITq4kQNN0Dr4XH+CYEhAMwjg0YpueOaeaWnfsh8FooBmzZlEymUZv+5sQTAiWlmAkOYVcVqOvrqvHY11pLq9w0TdW+uCQk9jyzCRK8nWszDNzb/84btx6mG770ZWonxnghhVrIROgM+O+P/xev+SHt2aY4fpbNTq+3SCHQsgKXWkXCil5TsstSk6xdB48OGY0GLm+rAz1gXIWJHg6Fud0Os2J9LT+L2d5ccNpLvx2V5h/vSfO15xVhbEksGxBKf3kkTbactn5WL16GRqXryEBkE4yscb49IUXCYvJbGo6ksj5/cj2WEMSgjp1nauOji9JkhRrqiw3T6Uz6BgayVWW5C3RJDna1xftAWC459pVaAwWQZUl2rKtB1evq8E3b3iS66oa6YvnbcCyT54GNZdETiWUz1qNbDrHgsBZTdM0TbMDUN/rYj8IP0A7uvm3ZKlJAneouqZ3DA7HmNnVHY4d7OuLRux2w+UA9C9e/yq3dowgNzWNm04PoECoGIoyFs2dzQtWLAMkE6694Vb4a0/hlQ21vHp2HUtEXF3m++X72fyH4QgBAHm9Xvv4+PgoAMdRq5zfmruqJD84FJluUxRFMBE9umUtLALYus/Cm85cifnNTeSsWsvlBYWo8HkhmLF9/5usMquLgsGiXaFQHCf461A6qjTpHQgXQlC22l+ilHnyFQAqARlJUO6JX12rbD7vbLW62KfOrQ6qEkhd2VinnrFwlgog1eTzWd8yVvMdjtoTwRF6h17h756QzsxRqyR5TTYLTNNSe1bV5qnag8JoPH9CVTWj3+2RhydjtLCuGkUeKwySBLNsFhOads7cYPCpvaFQdyyRMBQ6nesj09PP4KOGoqIim1EScQCRpqYmw1uO8caNkJqbIUtCSvry3Mq8yoB6elODury+Rj1tXoMCIOu2mTJfWrci21xXnc13OS4+EXPA+8YPAfFwoKCwc3Cyt6qoUHZaDDAbDajwuXlv1wi6B0dQN3uWtfXIpSjjYwgCIAlCqsbvz80s9SufnF+vFNmsOVmIrN1iuhv/D0BzXK48IShFoBSOvAdO/J3k+vEl4m2V5SQ+LMZP4uOK/wTJxQuwGp3tngAAAABJRU5ErkJggg==", "data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAUqklEQVR42u1beXSc1XX/3fets89oVs1otFmWZVnyoo1FtgUYs4TFcYoJAbpAKQ2EhiSQQkJjQpPDadI03ThJCg1bCoFgIBQIKYvBuARjW8byJsuSbVkerSNppJFm/b73vf4BznHbtMexZXBa7jnvn5m33Pnd+37vvnvfAJ/IJ/KJfCKfyCfy/1boDNKDAFBHxzGdOgAAs7OzVJ3LEQDU79tn3gcIfND+bxmBgCw+aDmJWM6uUB5A4cOWt2ly8k8/21E514aTP+5f77Ape4Mu77yQ20X7B0cp4pPw2gPrYCOd/r07jVXnROFoXINH7vi8NxxDz4MME03LUNHZCWMu1mcfp+V9bsdnq6LR2mjALzFZYvNiYTo8Mkud27rJu6Sd5LG9MKeTNNv7Ks3OZqkyEpBiTtWPTOn5c6XExwmAmM0UHl1Q6kdpyIFo0AafS0XI58O9j3eRWZhCSdhDhw6mMDCVQ/tlTegfnIDbqTIJ8P8ub4Fj+1f4nE5pYGwamXwRmqagaHCosgxGDMmdb6Gqvg7J5DRu++Em8fYvtmDj3efhYDKDKl39ajzonrA4X2hYxuGxqeK//q4QHiNCGsAMEWZUSTKJYDKCqSsyd9vtZn1FhckY8Tfubuebv93BGSPz03dcYa796qXmHZcvMhljxqM3thcHXvr9wt0XVOYBmKfiyR/pMVgPqJMuLfXM7eewlquukKRQOY29u5nSw2m8snEH7U2kxLu9o7igIUZNcQfmLQrAXV4t1tz7AkYTKTz9lfNwzfc3C3BzuMDFXlWRZZ9bT45OzF77uxIHkNdr35uZzZcxRpJpcAVETJFkFAyDBCC+t3YR9o/NUNyhoGG+FwuaF4jIkrMosXOL+LcXt+AbLw2grjz4Zz6uPbLpyJEiTjEu+DgCIRaNh68aHRp/7OIbPiNv/OkvyCgUQAIUcHmErimQCKSpslBkCbqmQZNlRAIeyIwobxjYf3hY2HU7Ovt6OSMyl1tx/yYcyf9OeEC8OtI8PJB86/zPXaaa4GzTv7yCskCQVIUJVZbhd9lR4tIo4HMJm6ZCcGDX4WEYFseCiigtiAcxNTOLjdt7RNTnEQeGRsWBodGCZVnuk/EEOsE+4iTnZQAY6kFIQdantB0Ny1urI9VxkonolX95AXG3B4okw67L8Lkc0FQZqXSO7Loqgl4HFswrQzZXwNbdfSgUC1RbFkUs4hHjU1k6MjhilQbD2NFzSOwZGLAImFi6rKmys7PTPFGdT5cHECqgsaNsPBQPK7rDJlxeN8rqKi2Hy628/PSLyI9OkVPXURXxwWlzwqGrsOsqysJ+8ntdODw0KYYnUyhyC25VQsDtwMBoiqayeeG12+F1a3RwaFw0VpVjaGJaeOya4MISL7+74wEuxJ0nCsDcxgEdkEMHQ18bHx7/2oJ4vbxk3TLYNZtgsoSJ4aT4+YMbipFo+HEyrEYhRGvQ7WNcyLAsAUmSUTAsOnR0DLsPDiM1lSZFYYKYjN1HhzC/Kg5mmSgWTRqcncRM1ob9/QkKe73YsqeHzmusFRPpjCURFnMBBoB/5AD4DwXXF7n1pQt/v0MKBstJZhKYIPHI/Q+ZlmnJC+vrQ+l02plPJQ/6HW4wiYl4yEvjUzMoGgXUREPw+twYG59C0e/GdDZDiWRa+Dwu2trdA7fDjpDXi8mZLBRVBUA4PDqBrFHAu92HKGfkmSGwoqysTE0kErmPcgsQAOhO23TLqiY9WFYCu9OPp77/E3Nx6+JV7//q/XfRARmbIHS7PmUWTb02FodDA4V9HmiqDI/LjmKRY3BiGqZp0XQmiz39A/DbVfGjz51Dy5cvg5XL4pW3topbfraTZEVDwOvCkdEx+F0uVMciIupxo7PvkNAVbUnfyMi+jxoAApDrWNtBmi7j9ac3ZqJtsWhiS6JwrI+kSX8ZjVbemeg/xCpDEQp6dUylC4gFPMgUi5icyeDo+CTmRSOkMBkHhwYx8cYPhORyESCDwCAkCYIY0j1dyOez0FQV4au+CS4sQYC48pw2vLy10zA5d38YJZ72yxABwMKFlXG7x0lGUcIbG94yqhfWtyTiieKve62rl3iR/5lmUwgAFEnCdKaISIkDA2MTOHR0GH6nDdd2tGJZVUzs6+/Ha9+6DpK7hASpAAEWCUBYYFYRnvn1iC5phb9pObbcdRUACEmSMDoxKaJ+n3SixmVzZHnW3d2/vaq+DoOHjopQIBTs27v3MAA0NzdLJaHQGvZ8z+yyFcv1VCoFIiYEhBBC0GQmj4WVpfhU+1KESjzoGxrH9gNHAEaiflEdYBmwuAFwDiY4ABMCADECFwJWZkpUNDUKVZGhKfLI9kP9hl2z8RP9AadKgoxJbBgCBCJbz7ZdYBKx4tmFInyQ9Vcd/9qV2dWybPU5Dsu0aMcb7winy9kLiBohwFw2VeiagkyuiERyGlnDwGR6FmGfF++tvx5SVQv0hRdB1yX4S3x49C/+GCsuaAeZBcA0QQywhEahq78hAAgGmJXh8AJIrOd05wNYY2OjD0Dm0hsv811y04WeVdetVhpWNpPitAGbkFMPq5lA0HNB2yVnu2VJkoQhLIlJb4aD4SZLiLwqy6LILSRGU9h+oB99R4dhmRbmRSLwO+2wrDz07AgKXU/h8JP3iZnkuLjxWz8WtRfeJLZ09UFwAwfHsph34Q3i62vOFYwgfB775oxlTfYcGcie1kCooqJCP3p0IHnlzWt0u65BYiR6dg8JJksk64xsLgJBglUEBg4OQ2Yqurd1vt+0rKm9s7MTRJSsCpXaXXZZ2p8YxMgvvofMTA6116xHe0O9GJmYwNYXvgdFAJIvQFLVajDGhMkt1JSV0tRUGon3nkXJ4k8JRdWQ56YoFA1zYWVlnd3fP9TZicMAKk+EBE/O/LKUbLn4rNynb7mioNqUGQAIBoNOEI1KipTTFLXIiIqVdQsKjLG8vyzSeowrmpubFcbYjM/lMRqr4ibvepL/7LMr+Tc7Grix8znTZdfM85c0mLPv/dgsdv6UGzue4LlUggMwiYh/+fbP84GfrOe8awP36qoJwFzV2mSUuLSx4zjp9KbEBLe8KlPp1Sde58Wc4QVAyWQy29zUVOYvDV9R0VAnapYsRio13m1Zlj6RGNl+bOjIyEh9zaJ6NTUzjWyBg8k2tHa0ilIniVf/6UHURoMoGBwSqUSKDpLt4JkZAKCmeBwXXXQpYovrBSAQ8rlR6tSxtfuAqPUEK46tcdoBYAr9ykwXISz+B8ctKDrRifHEyHOKpuHAzi4xPTrRdPw4T4nzxompyfcKhYIgImtgbMRyLL1ahM9qR2WZD129/bjrsjboqgyyOT+c2oKe6obx/k/xzjPfxOrwDCCIwCRs/Pp1dODtp4jAYYTDJ+XuJwUAL1rn79u7935hstHjAUAnkuW1VVrvzi6rpKYkCMA69l24ujro8JQ8UD6/lh050Iuwz7dUlZVXnHaH5Wq7Chd98Q587aGHELTryBsmRDED4ibIsj5osgbZ7gVpdghigMUBTYWSTcEwuaiurrY+lkrO8R9KipRrXNFW+LDA8V/BzTe2teQbmpcUVE19DID0YcvHAkHDriucCBwAry+Pm6MPfoGbOzdwvuvn3Nz1LOc7n+Fm1wb+559ZxQFwxogXOn9mis4nzJpocPJkCV2aQ1D65jc1+GyaDcnBRJ9l4Yf/yf29rthg/9GGyanxs4yc8dAxAAm4pyriYi2VQVy4pJy29o4ik8/i7JCbIl4X9HAYEAKWZYn4qptpe+8AbutYhKaQVzhcZC363PqpprPDsb6+SRMft2g2dYAxNvE/bK1fR40AJCax2VhlhbF4xSJ+yTUr+HnrzuaapnK7LpuJl2429z32GVNiZDpkxfzVX91k2hXd/Lvbr+di1wZeGy4xq0Iho6UyuuBkmP+0FUYKuWKFZVn+4/b+f5N1WEeKLI03tjZr2dkZWrAohO+smYdYmQdNlzSBZAVVVzwIdyAMn9NBF7e34B9+uZuyZh6PvfguVl67XoQCYQQ8biH8pYdONSkqfbScUaHtl7ek61oatKJpEJMEPXhTA/3o3QQmU7Nw+BRhs/kwPJjGBTUqbrumEfc8tAnfuetWGOkU3uvpByNAVVRhCROde/bdd6aXxo65PJVWlF7J2ECq+bxWubLOx/r3HaRoVZR6h2fx6XlufGGJB6t9OtJTGcTKgljzrXfg8pVgftiGP7jrfrr0gnMwk82gJzGEdCYLIeZG9Y+iNCaClcHFyaHxn7auPksKRWXksllw00DrPE08vStLeYVwaP+YSA2Pw60RTMGIAHFwYIqIIIRhiCVtywAAqiqLg2OjvNJbMidvBNhps/q9YM3NzW53wDk5fnRya9vqJskblKlgWLR7S4JuuOZcuqTeiYMDw7h9gYQf/tGl9OLf3k92rtHY4DCKhkEDiRFwSDhn8VK0XXkL/v3H98Fjk0VNWajh8ERy5EzzgF8zcV1r1Jd/Sr52Z9/O79YsrZXbLw2CWxY53TKGE1lMJ2fwh+cFxQ/em8XPbl2N+MpbwbmBscSQeH9PHx27zH/j0S5wk6DZ0hAmh+ZQRXq2UKipMNKGyefNqdKnMkdHR4c0PNF/b+/ega8QgUmazGK1MRYq88GmawRJIBJyIFcooOvtIaRGx3HR2jbqqFRx4w3fhuqJwhubB8rlxOhb/0yKriM1mUX1FbfC5rKLyck0JFmCxS0rHvD8Tf9Y6p7/7aT5KAEgX9DxXCqZuazl/DZoDoW8ARWKapHCZAwNpuH2OeHSOQJ2Fc8/vx+Tg6PUekmbuG5VkC5qaEagbo3wli+hp2+4EOvu+jJ4sQBwEyCCMTUF5/k3i6Mbv45k7z7ES70iuvaxybzBS+cKgFPaAuvWrWN9g92XnL3aSTaXCibJsLhFuSwwZRZRUupF3AnoKOLtbVOYHE2CFAlWHtTqciC69Gq4KpZSW001lp/bAJ7PCBCBiAgWx1BvDySJkEuOwBlbhGeefRkW4JnTq/3JDnQ4lPufffbZfGVjUFkat9EXzyonu6bR+FgRY4lp+Jw2XFmpwJolbHhlGLu37UEgHKF8Lo+vnqtj0WV3gqxZUKGIA6Pj2LwrgdSRoySYTEIAg+9tQe2ffA/MArrf341Xn/k5ltRWQFgWWzeHFa2TBoBZYJd0tIh8NotE3oKu2dCfmKGSsAsLGiJYUe7Apu4UNryyAwP7DyFaXoGZ6Wl88bIaXH7HE2CqA48++gxqSmOI+Ny4/gfPoeqzd6P7tZeQfH8rar7wj5BlFfU1Zbju+zugOTScfdfz4KDiM3P4TO6UkCSi4raHr2UTeYH1v+xBLOxGiUa4qcGDh99J4pGn30MoGIVm16HZdNq/qwtbf/IlLL7oVrz5xuu4+k/uxsrGeXht+y7oDgfsHj+EZcAsFET74mp6Y3MXvnz95fCHI+Lhx5/G/uEJa2lzdWDr1r7ZueKAU4kDaOVKYb/lB1stR24Mf1zrAYocXzo3gj0TAi+9fQihYBi60w5niQuy+kGhuLzxcgwf6cXl190mVi6txb9t2w1XSQi+YEj4A15RXlshLlhRi5bQjDAtA8vPahLrrryU9o1OoS7mQSGdu+WM4AAAYtMm8G3beq0fdXIYCsP6FUFMTuVw870vY2RgGDaXC3afCyQIqYkUZIlhOj2LRSt+T1y9uh2azES8eh7C0TBilX6E5usoiTB85/oGPLRxCJpuQ8X8CpDTJSRG6Dg7Rnt7h7/e0TF3AdypTiTice9zo1kTvxzIo5Ap0Hd/fgTC5DS/rgGa0wbOTeSmM8jnCjBMLhasXCuCHg+27e2jTd1HsKrBjbomP0JVdoR9Dnz3oigKmVkkU1m8+eT3ReXCpfAHSujNR/4aD2zYhzuvb1UGD4V/OFdlvVNGcno6t3lyOi9uWVaCe94YEb94Yydq6uqEZJcgBEc2PSP6DnTD7fFY1QtqEQwFMDg5gYJuE63L68H9LhgWxx3LyynoYfB6ArjwCy/A7XCgNBYjgiCSFTSvOh/bXn2c/vapHXJbnft6xqjvjABA1+UDezZ3Cn12Brvf6UUgFIbD44CsSpAUScDgqJhXY3HDwKGeHhHQdURKw1RZHSZOBi2qduGethL8/esH8JWWMppJpzBdLGLD3/0FfLEqAARhFiFIoUWNzbT95SeZ4q6SVy8KxudC/1O+C4yNZTZKjBW6xmxaJpeB3xeizMwsFLuOkYEhMTk6agQCgXWp1OQLssQwlp4mjy6L76yNk8st446X+7BRl8Tdq2spb+Rx2z+8BZ/NSc3nrQAJCyAJIIaxoQGUL70YHl0HSaDpbF7MxUlAc8glAwDm44PX3ZLHY1tTLHKRyxWfBwBGyAY8PkmWFbIsDm4JpNIpRENOyzAtPPHVdnb5vW/i9s+txcXtS9H2qYuJJA1d727B2pv+HNXBEFRNRmJkXIApom84URBCOHGGyvFZY1IkNhELBI3qcNSsjJaZEmNmtCRgMMYKAOjC5upyp12auPayRp8sUe7x++809r/5hHl02yvcoUm8vrzSDHm9pk1SzOULa82or6QYj/tbzpTb4ImskamJxBRdY2RwjqIJMTg+Ztls0uenZwqPHt956fzKxaPTs9se+as7MZacYl/764dpNpcV5aEASlwqVEnC3iMjZnuk1P3Mvn3FMx0AYqDXwl73yoDHR26XTpl8Efv6j3JNwudnCsYjv2nMNVeeW/rCq509psk1zjmvjERkv8tFikLQFYaNO7sLANw4wYdQHycAigTM1sbizOdWaXKmiMTYmHB77B1DydSvTlQ/iVi+KhJhqgqK+V2wuLA2dh0QV53TIp7b0im4EPaTzQyf1qRoByAYIyEzEpoiwedR4XM5kJ7Jrf9t5olFAi/IJIl8nguTS8gaoLXtTdi8dz8sIfipsvdpk02AGY2Xe/ckjopcrgiJGGqiIeLCusCp6w+cSKQJQHBuvK5oiuFQVSs1kxWlPjcxRlTk4hEBuHCG/4mKfL5qDwDjvMXzjRUNNeZZ8ysNh66/+FskXiQAk9XBYK5lftyoK48YBMzMxRb+KB9L/yZv+20CGeW4KtCxI9bAJ3Jq8h/CptKxkd7FCAAAAABJRU5ErkJggg==", "data:image/png;base64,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"],
      left:  ["data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAUc0lEQVR42u1beZBdZZX/ne/e++7bt379en+v9053ku50OitZOpskkJCAGpkBGRxQAUVFxwHFikjhuIxEUdGZcWYccUCFIIJEIBGBQJAk2GTtpNPpfd9ev35Lv+W+e++ZP0LNZCidsmJCGOVUvXpVt+qe79bvO9/v/M459wLv2rv2rr1r79q79hdrdLF93wPQz8N538wylqqKNKXpugKmEQJP5JjzsxmeyWra6alY6l/fvI//nMAViqAYgOyz963OJof3547+503ao59arq0uceXaH/5rTZEoByBTVOQMXOQN+b0mLqpzQvJHn2ix3r6sUKzcsEY8+5WPUaiqXCgaiaee2EGRsbioD4docW2N5LEGRmUhzrzdIIiLsOsEgFpbIUkSieamGtFc5yNJcYjLt2+mn33rp1TXFIQ23U/Xf/klqizyYE7YS+UBL4XygyECJmpD+SveLgCkC+xvVJHoLlW13DXQz3fpBqtLS2304R+103geaJ6LYJHAtUtqceTVI/Tgsz0oCfjQNzGDXI4hkUDA61Ois/H8ZEp77O2IBvlCOrtv81xPaVCSrrllGx18fC/93UMnKM9pxZoPrqRP3vx3mFezEVMv/j31H2tH5wCh1OfHbw6fAhHgczrADNJ0QyJhbPS7bffrJsX8HstTfcMzxy4WOV5QAJ48HZ9vdJrOBw/8sESCuaB9avbemXiWXn74EP7q9Ah2fnY9Oo+e4dTELDq6R2goOoU7V4awalEhGloqUbxsE1ixImeYytixwx/b++he8wtPd0QAHPt/QftzqkILQ0WBD8uSFHeolnS+16PZZCXnloRulYVOBF0Q6VZF1iVBxpXzCw0AOhH0stoaXVFkjYhiDQ35zu3bIb3JURf1GFxI50pDQTDhdDnEbE4HmMluUxEu8MNpU8gwgJ6RSRqcmmHTZBATmICR6SiCZcWwul1QVQVj/YPmbDSW1nXd96Zf851OglRQENg8O5s6euWKhVIkPita6spp8bwKqizOo1giS93DEaS0HBbUhaiyOEChAg8KPHYIIQBWaGR0BDPjE1h2xULkFQdIy5qKls749Jy+92ILoz8FACoqypuTTmX7MpnsdZfNrRWDY5NUmO9DQ1URBoYjGJqM04muAWIQVi6shsvhoPHILKZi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"]
    };

    function getBoardCharacterTokenHtml(fKey) {
      const fObj = state.factions && state.factions[fKey];
      const facing = (fObj && fObj.facing === 'left') ? 'left' : 'right';
      const frameIdx = (fObj && fObj.isWalking) ? ((fObj.walkFrame || 0) % 8) : 0;

      // 촉나라(유비): 사장님이 제공한 8프레임 보행 픽셀아트 스프라이트 (좌우 이동 방향 자동 전환)
      if (fKey === 'SHU' && !CUSTOM_3D_PIXEL_ASSETS.SHU) {
        const frames = SHU_LIUBEI_WALK_SPRITES[facing] || SHU_LIUBEI_WALK_SPRITES.right;
        const src = frames[frameIdx] || frames[0];
        return `
          <div class="relative w-10 h-10 flex items-center justify-center pointer-events-none z-20" style="transform:translateY(-100%)" title="촉나라 · 유비 (${facing === 'left' ? '좌측 행군' : '우측 행군'})">
            <img src="${src}" alt="유비" class="w-10 h-10 object-contain drop-shadow-[0_2px_1px_rgba(29,22,16,0.95)]" style="image-rendering:pixelated;">
          </div>
        `;
      }

      // 위나라(조조): 8프레임 보행 픽셀아트 스프라이트 (좌우 이동 방향 자동 전환)
      if (fKey === 'WEI' && !CUSTOM_3D_PIXEL_ASSETS.WEI) {
        const frames = WEI_CAOCAO_WALK_SPRITES[facing] || WEI_CAOCAO_WALK_SPRITES.right;
        const src = frames[frameIdx] || frames[0];
        return `
          <div class="relative w-10 h-10 flex items-center justify-center pointer-events-none z-20" style="transform:translateY(-100%)" title="위나라 · 조조 (${facing === 'left' ? '좌측 행군' : '우측 행군'})">
            <img src="${src}" alt="조조" class="w-10 h-10 object-contain drop-shadow-[0_2px_1px_rgba(29,22,16,0.95)]" style="image-rendering:pixelated;">
          </div>
        `;
      }

      // 오나라(손권): 8프레임 보행 픽셀아트 스프라이트 (좌우 이동 방향 자동 전환)
      if (fKey === 'WU' && !CUSTOM_3D_PIXEL_ASSETS.WU) {
        const frames = WU_SUNQUAN_WALK_SPRITES[facing] || WU_SUNQUAN_WALK_SPRITES.right;
        const src = frames[frameIdx] || frames[0];
        return `
          <div class="relative w-10 h-10 flex items-center justify-center pointer-events-none z-20" style="transform:translateY(-100%)" title="오나라 · 손권 (${facing === 'left' ? '좌측 행군' : '우측 행군'})">
            <img src="${src}" alt="손권" class="w-10 h-10 object-contain drop-shadow-[0_2px_1px_rgba(29,22,16,0.95)]" style="image-rendering:pixelated;">
          </div>
        `;
      }

      const customSrc = CUSTOM_3D_PIXEL_ASSETS[fKey];
      if (customSrc) {
        const flipStyle = facing === 'left' ? 'transform:scaleX(-1);' : 'transform:none;';
        return `
          <div class="relative w-10 h-10 flex items-center justify-center pointer-events-none z-20" style="transform:translateY(-100%)" title="${FACTIONS_META[fKey].name} (${FACTIONS_META[fKey].lord})">
            <img src="${customSrc}" alt="${FACTIONS_META[fKey].lord}" class="w-10 h-10 object-contain drop-shadow-[0_2px_1px_rgba(29,22,16,0.95)]" style="image-rendering:pixelated; transform:${facing === 'left' ? 'scaleX(-1)' : 'none'};">
          </div>
        `;
      }

      const palettes = {
        SHU: { helm: '#166534', plume: '#facc15', armor: '#15803d', trim: '#fbbf24', skin: '#fed7aa' },
        WEI: { helm: '#1e3a8a', plume: '#60a5fa', armor: '#1d4ed8', trim: '#fde047', skin: '#fed7aa' },
        WU:  { helm: '#7f1d1d', plume: '#f87171', armor: '#991b1b', trim: '#fbbf24', skin: '#fdba74' }
      };
      const p = palettes[fKey] || palettes.SHU;
      const lordName = FACTIONS_META[fKey] ? FACTIONS_META[fKey].lord : '무장';
      const svgFlip = facing === 'left' ? 'transform:scaleX(-1); transform-origin:center;' : 'transform:none;';

      return `
        <div class="relative w-10 h-10 flex items-end justify-center" style="transform:translateY(-100%)" title="${FACTIONS_META[fKey].name} · ${lordName}">
          <svg viewBox="0 0 16 16" shape-rendering="crispEdges" style="${svgFlip}" class="w-6 h-6 overflow-visible drop-shadow-[0_2px_0_rgba(44,30,18,0.9)]" aria-label="${lordName}">
            <rect x="7" y="0" width="2" height="2" fill="${p.plume}"/>
            <rect x="9" y="1" width="2" height="1" fill="#ffffff"/>
            <rect x="5" y="2" width="6" height="2" fill="#2c1e12"/>
            <rect x="6" y="2" width="4" height="1" fill="${p.helm}"/>
            <rect x="4" y="4" width="1" height="3" fill="${p.helm}"/>
            <rect x="11" y="4" width="1" height="3" fill="${p.helm}"/>
            <rect x="5" y="4" width="6" height="4" fill="${p.skin}"/>
            <rect x="6" y="5" width="1" height="1" fill="#2c1e12"/>
            <rect x="9" y="5" width="1" height="1" fill="#2c1e12"/>
            <rect x="6" y="7" width="4" height="1" fill="#2c1e12"/>
            <rect x="3" y="8" width="10" height="5" fill="#2c1e12"/>
            <rect x="4" y="9" width="8" height="3" fill="${p.armor}"/>
            <rect x="3" y="8" width="2" height="2" fill="${p.trim}"/>
            <rect x="11" y="8" width="2" height="2" fill="${p.trim}"/>
            <rect x="5" y="13" width="2" height="2" fill="#2c1e12"/>
            <rect x="9" y="13" width="2" height="2" fill="#2c1e12"/>
          </svg>
        </div>
      `;
    }

    // 사용자 제공 이미지(파일 업로드 또는 이미지 URL)를 3D 픽셀아트(조명·입체 베벨·도트 양자화) 캔버스로 변환
    function convertImageSourceTo3DPixelDataUrl(imgEl, pixelGridSize = 24, outSize = 96) {
      const workCanvas = document.createElement('canvas');
      workCanvas.width = pixelGridSize;
      workCanvas.height = pixelGridSize;
      const wCtx = workCanvas.getContext('2d');
      wCtx.clearRect(0, 0, pixelGridSize, pixelGridSize);
      wCtx.imageSmoothingEnabled = true;

      // 원본 비율 유지하며 정사각 중앙 맞춤
      const iw = imgEl.naturalWidth || imgEl.width || 64;
      const ih = imgEl.naturalHeight || imgEl.height || 64;
      const scale = Math.min(pixelGridSize / iw, pixelGridSize / ih);
      const dw = Math.max(1, Math.round(iw * scale));
      const dh = Math.max(1, Math.round(ih * scale));
      const dx = Math.floor((pixelGridSize - dw) / 2);
      const dy = Math.floor((pixelGridSize - dh) / 2);
      wCtx.drawImage(imgEl, dx, dy, dw, dh);

      const imgData = wCtx.getImageData(0, 0, pixelGridSize, pixelGridSize);
      const d = imgData.data;

      // 16비트 레트로 컬러 팔레트 양자화 + 알파 임계값 처리
      const quantizeChannel = (v) => {
        if (v < 36) return 24;
        if (v < 92) return 76;
        if (v < 152) return 136;
        if (v < 208) return 196;
        return 244;
      };

      for (let i = 0; i < d.length; i += 4) {
        const a = d[i + 3];
        if (a < 45) {
          d[i + 3] = 0;
        } else {
          d[i]     = quantizeChannel(d[i]);
          d[i + 1] = quantizeChannel(d[i + 1]);
          d[i + 2] = quantizeChannel(d[i + 2]);
          d[i + 3] = 255;
        }
      }
      wCtx.putImageData(imgData, 0, 0);

      // 3D 복셀/도트 하이라이트 & 그림자 레이어 합성
      const outCanvas = document.createElement('canvas');
      outCanvas.width = outSize;
      outCanvas.height = outSize;
      const oCtx = outCanvas.getContext('2d');
      oCtx.clearRect(0, 0, outSize, outSize);
      oCtx.imageSmoothingEnabled = false;

      const cell = outSize / pixelGridSize;
      for (let y = 0; y < pixelGridSize; y++) {
        for (let x = 0; x < pixelGridSize; x++) {
          const idx = (y * pixelGridSize + x) * 4;
          const alpha = d[idx + 3];
          if (alpha === 0) continue;

          const r = d[idx];
          const g = d[idx + 1];
          const b = d[idx + 2];

          // 기본 도트
          oCtx.fillStyle = `rgb(${r},${g},${b})`;
          oCtx.fillRect(Math.round(x * cell), Math.round(y * cell), Math.ceil(cell), Math.ceil(cell));

          // 좌상단 3D 광원 하이라이트 (인접 빈 공간 또는 위/왼쪽 픽셀 대비)
          const topIdx = ((y - 1) * pixelGridSize + x) * 4;
          const isTopEdge = (y === 0) || (d[topIdx + 3] === 0);
          if (isTopEdge) {
            oCtx.fillStyle = 'rgba(255, 250, 220, 0.42)';
            oCtx.fillRect(Math.round(x * cell), Math.round(y * cell), Math.ceil(cell), Math.max(1, Math.floor(cell * 0.28)));
          }

          // 우하단 3D 입체 섀도우
          const botIdx = ((y + 1) * pixelGridSize + x) * 4;
          const isBotEdge = (y === pixelGridSize - 1) || (d[botIdx + 3] === 0);
          if (isBotEdge) {
            oCtx.fillStyle = 'rgba(29, 22, 16, 0.48)';
            oCtx.fillRect(Math.round(x * cell), Math.round((y + 0.72) * cell), Math.ceil(cell), Math.max(1, Math.ceil(cell * 0.28)));
          }
        }
      }

      return outCanvas.toDataURL('image/png');
    }

    let pending3DPreviewDataUrl = '';

    function open3DPixelImporterModal(targetFaction = null) {
      SoundFX.click();
      const defaultFac = targetFaction || state.playerFaction || 'SHU';
      pending3DPreviewDataUrl = CUSTOM_3D_PIXEL_ASSETS[defaultFac] || '';

      openModal(
        '🧊 사용자 이미지 → 3D 픽셀아트 변환기',
        '구해온 이미지를 업로드하거나 URL을 넣어 3D 픽셀아트로 변환 후 보드 말에 적용합니다.',
        `
          <div class="space-y-3 text-[11px]">
            <div class="flex items-center justify-between gap-2">
              <span class="font-bold text-[#2d2218]">적용할 진영 선택</span>
              <select id="px3d-faction-select" onchange="on3DFactionChange()" class="px-2.5 py-1.5 rounded border-2 border-[#2c1e12] bg-[#fffdf8] font-black text-xs">
                <option value="SHU" ${defaultFac === 'SHU' ? 'selected' : ''}>촉나라 · 유비</option>
                <option value="WEI" ${defaultFac === 'WEI' ? 'selected' : ''}>위나라 · 조조</option>
                <option value="WU"  ${defaultFac === 'WU'  ? 'selected' : ''}>오나라 · 손권</option>
              </select>
            </div>

            <div class="p-2.5 rounded bg-[#f6efe2] border-2 border-[#2c1e12] space-y-2">
              <div class="font-bold text-[#78350f]">1) 내 기기에서 이미지 파일 선택</div>
              <input id="px3d-file-input" type="file" accept="image/*" onchange="on3DFileSelected(event)" class="w-full text-[10px] file:mr-2 file:py-1 file:px-2.5 file:border-2 file:border-[#2c1e12] file:bg-[#e5a93c] file:text-[#2c1e12] file:font-black">

              <div class="font-bold text-[#78350f] pt-1">2) 또는 이미지 URL 불러오기</div>
              <div class="flex gap-1.5">
                <input id="px3d-url-input" type="text" placeholder="https://... 이미지 주소 입력" class="flex-1 px-2 py-1 rounded border-2 border-[#2c1e12] bg-white text-[10px]">
                <button type="button" onclick="on3DUrlLoad()" class="px-2.5 py-1 bg-[#1e40af] text-white font-black text-[10px] border-2 border-[#2c1e12]">변환</button>
              </div>

              <div class="flex items-center justify-between pt-1">
                <span class="font-bold text-[#5c4d3c]">픽셀 해상도(도트 크기)</span>
                <select id="px3d-res-select" onchange="reconvertExistingPreview()" class="px-2 py-1 rounded border-2 border-[#2c1e12] bg-white text-[10px] font-bold">
                  <option value="16">16x16 (굵은 레트로 3D)</option>
                  <option value="24" selected>24x24 (균형 잡힌 3D 픽셀)</option>
                  <option value="32">32x32 (정교한 3D 픽셀)</option>
                </select>
              </div>
            </div>

            <div class="p-3 rounded bg-[#fffdf8] border-2 border-[#2c1e12] flex items-center justify-around">
              <div class="text-center">
                <div class="text-[10px] text-[#6b5b4b] font-bold mb-1">3D 픽셀 미리보기</div>
                <div class="w-16 h-16 mx-auto bg-[#dfd0b4] border-2 border-[#2c1e12] flex items-center justify-center">
                  <img id="px3d-preview-img" src="${pending3DPreviewDataUrl || ''}" alt="3D 픽셀 미리보기" class="w-14 h-14 object-contain ${pending3DPreviewDataUrl ? '' : 'hidden'}" style="image-rendering:pixelated;">
                  <span id="px3d-preview-empty" class="text-[9px] text-[#786550] font-bold ${pending3DPreviewDataUrl ? 'hidden' : ''}">기본 무장</span>
                </div>
              </div>
              <div class="text-[10px] text-[#4a3f35] leading-relaxed max-w-[190px]">
                업로드한 사진을 <b>3D 복셀 조명(상단 광원 + 하단 음영)</b>과 <b>16비트 도트 팔레트</b>로 변환해 보드 위 말 캐릭터로 즉시 띄웁니다.
              </div>
            </div>
          </div>
        `,
        [
          {
            label: '기본 픽셀무장으로 복원',
            cls: 'bg-[#e7dcc4] hover:bg-[#d8c9ab] text-[#2d2218] border-2 border-[#2c1e12] font-bold',
            action: () => {
              const fac = document.getElementById('px3d-faction-select')?.value || defaultFac;
              CUSTOM_3D_PIXEL_ASSETS[fac] = '';
              saveCustom3DPixelAssets();
              renderAll();
              addLog(`🔄 <b>[3D 픽셀 말 초기화]</b> ${FACTIONS_META[fac].name} 보드 말을 기본 16비트 픽셀 무장으로 복원했습니다.`, 'text-[#5c4d3c] font-bold', fac);
              closeModal();
            }
          },
          {
            label: '🧊 보드 말에 3D 픽셀 적용',
            cls: 'imperial-seal-btn font-black',
            action: () => {
              const fac = document.getElementById('px3d-faction-select')?.value || defaultFac;
              if (!pending3DPreviewDataUrl) return;
              CUSTOM_3D_PIXEL_ASSETS[fac] = pending3DPreviewDataUrl;
              saveCustom3DPixelAssets();
              renderAll();
              SoundFX.win();
              addLog(`🧊 <b>[3D 픽셀 말 적용]</b> ${FACTIONS_META[fac].name} 보드 말 캐릭터가 3D 픽셀아트로 교체되었습니다!`, 'text-[#166534] font-bold', fac);
              closeModal();
            }
          }
        ]
      );
    }

    let lastLoadedRawImageDataUrl = '';

    function applyPreviewFromDataUrl(dataUrl) {
      const res = parseInt(document.getElementById('px3d-res-select')?.value || '24', 10);
      const img = new Image();
      img.onload = () => {
        const converted = convertImageSourceTo3DPixelDataUrl(img, res, 96);
        pending3DPreviewDataUrl = converted;
        const prevImg = document.getElementById('px3d-preview-img');
        const emptyTxt = document.getElementById('px3d-preview-empty');
        if (prevImg) {
          prevImg.src = converted;
          prevImg.classList.remove('hidden');
        }
        if (emptyTxt) emptyTxt.classList.add('hidden');
      };
      img.src = dataUrl;
    }

    function on3DFactionChange() {
      const fac = document.getElementById('px3d-faction-select')?.value;
      if (!fac) return;
      pending3DPreviewDataUrl = CUSTOM_3D_PIXEL_ASSETS[fac] || '';
      const prevImg = document.getElementById('px3d-preview-img');
      const emptyTxt = document.getElementById('px3d-preview-empty');
      if (prevImg && emptyTxt) {
        if (pending3DPreviewDataUrl) {
          prevImg.src = pending3DPreviewDataUrl;
          prevImg.classList.remove('hidden');
          emptyTxt.classList.add('hidden');
        } else {
          prevImg.classList.add('hidden');
          emptyTxt.classList.remove('hidden');
        }
      }
    }

    function on3DFileSelected(ev) {
      const file = ev?.target?.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        lastLoadedRawImageDataUrl = e.target.result;
        applyPreviewFromDataUrl(lastLoadedRawImageDataUrl);
      };
      reader.readAsDataURL(file);
    }

    function on3DUrlLoad() {
      const urlInput = document.getElementById('px3d-url-input');
      const url = (urlInput?.value || '').trim();
      if (!url) return;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth || 96;
        c.height = img.naturalHeight || 96;
        c.getContext('2d').drawImage(img, 0, 0);
        lastLoadedRawImageDataUrl = c.toDataURL('image/png');
        applyPreviewFromDataUrl(lastLoadedRawImageDataUrl);
      };
      img.onerror = () => {
        addLog('⚠️ 외부 이미지 CORS 제한으로 URL을 직접 불러오지 못했습니다. 파일을 선택해 업로드해 주세요!', 'text-[#991b1b] font-bold');
      };
      img.src = url;
    }

    function reconvertExistingPreview() {
      if (lastLoadedRawImageDataUrl) {
        applyPreviewFromDataUrl(lastLoadedRawImageDataUrl);
      }
    }

  