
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




    /* BUILD:EMBEDDED_LORD_SPRITES */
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

  