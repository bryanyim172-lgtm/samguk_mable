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
        '역사 시나리오 4종 · 시나리오별 독립 지리 지도 · 5종 돌발 미니게임',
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
              <div class="font-royal font-black text-[#6b21a8] mb-1">🗺️ 시나리오별 지리 지도 & 전략 이동망</div>
              <ul class="list-disc pl-4 space-y-0.5">
                <li><b>시나리오별 도로망</b>: 도시·관문·나루·산길을 연결하는 전략 이동망을 사용합니다.</li>
                <li><b>다양한 전략 분기점(🔀)</b>: 무작위(50:50)로 진로가 결정되며, <b>지리도</b> 보유 시 직접 선택 가능합니다.</li>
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

    // 중립 군주는 독립 턴/행군을 수행하지 않는다. 전투가 발생하면 기존 수성 로직만 사용한다.
    // 관도대전에서는 같은 진영의 군주끼리 동맹 관계이며 서로 공격하거나 통행료를 징수하지 않습니다.
    function getFactionTeamKey(factionKey) {
      if (state.scenarioId !== 'guandu' || !state.factionTeams) return null;
      const team = state.factionTeams[factionKey];
      return team === 'YUANSHAO' || team === 'WEI' ? team : null;
    }

    function isValidGuanduTeamAssignment(teams) {
      if (!teams || typeof teams !== 'object') return false;
      if (teams.YUANSHAO !== 'YUANSHAO' || teams.WEI !== 'WEI') return false;
      const shu = teams.SHU;
      const wu = teams.WU;
      return (shu === 'YUANSHAO' || shu === 'WEI') && (wu === 'YUANSHAO' || wu === 'WEI') && shu !== wu;
    }

    function areFactionsAllied(leftKey, rightKey) {
      if (!leftKey || !rightKey) return false;
      if (leftKey === rightKey) return true;
      const leftTeam = getFactionTeamKey(leftKey);
      const rightTeam = getFactionTeamKey(rightKey);
      return Boolean(leftTeam && rightTeam && leftTeam === rightTeam);
    }

    function isNeutralLordFaction(factionKey) {
      const faction = state.factions && state.factions[factionKey];
      return Boolean(faction && faction.isNeutralLord);
    }

    function createNeutralFactionState(key, city) {
      const approachIndex = city && state.worldMap && typeof state.worldMap.getLegacyIndex === 'function'
        ? state.worldMap.getLegacyIndex('city-' + city.id) : null;
      const startIndex = Number.isInteger(approachIndex) ? approachIndex : (city ? city.centerIdx : 0);
      return { id:key, gold:5200, troops:15000, pos:startIndex, prevPos:null, facing:'right', walkFrame:0, isWalking:false,
        lossStreak:0, illDays:0, moraleBuff:false, lordAbilityUsedDay:-999, lordAttackBuff:0, lordDefenseBuff:0,
        eliminated:false, stratagems:[], weapons:[], treasures:[], replicas:[],
        isNeutralLord:true, canTakeTurn:false, canMove:false };
    }

    function applyScenarioSetup(scenarioId) {
      const scenario = window.__GAME_SCENARIO_META[scenarioId] || window.__GAME_SCENARIO_META.three;
      state.scenarioId = scenarioId;
      const mapLabel = document.getElementById('scenario-map-label');
      if (mapLabel) mapLabel.textContent = `${scenario.name} · ${scenario.period}`;

      // v157: 관도대전 시작 소유권은 진영 배정과 무관하게 군주별 2·3·1·1개로 고정한다.
      // 진영 배정에 따라 유비/손권의 본성만 평원·서주·하비 사이에서 교환하고,
      // 그 외 도시는 모두 중립으로 시작한다.
      const scenarioOwners = { ...scenario.owners };
      const scenarioCapitals = new Set(scenario.capitals || []);
      let guanduHomeCityByFaction = null;
      if (scenarioId === 'guandu' && isValidGuanduTeamAssignment(state.factionTeams)) {
        const liuBeiOnYuanShaoSide = state.factionTeams.SHU === 'YUANSHAO';
        guanduHomeCityByFaction = {
          YUANSHAO: 'c_ye',
          WEI: 'c_xuchang',
          SHU: liuBeiOnYuanShaoSide ? 'c_pingyuan' : 'c_xuzhou',
          WU: liuBeiOnYuanShaoSide ? 'c_xiapi' : 'c_pingyuan'
        };

        // 먼저 관도대전의 모든 도시를 중립으로 초기화한다.
        Object.keys(scenarioOwners).forEach(cityId => { scenarioOwners[cityId] = null; });

        // 시작 소유권 7개: 조조 2개, 원소 3개, 손권 1개, 유비 1개.
        // 조조: 허창·진류 / 원소: 업·남피·북평.
        // 유비·손권은 팀 배정에 따라 서주·평원 또는 평원·하비를 각각 보유한다.
        scenarioOwners.c_xuchang = 'WEI';
        scenarioOwners.c_chenliu = 'WEI';
        scenarioOwners.c_ye = 'YUANSHAO';
        scenarioOwners.c_nanpi = 'YUANSHAO';
        scenarioOwners.c_beiping = 'YUANSHAO';
        scenarioOwners[guanduHomeCityByFaction.SHU] = 'SHU';
        scenarioOwners[guanduHomeCityByFaction.WU] = 'WU';

        // 본성만 수도로 지정하고, 나머지 모든 성은 중립·비수도로 시작한다.
        scenarioCapitals.clear();
        Object.values(guanduHomeCityByFaction).forEach(cityId => scenarioCapitals.add(cityId));
      }
      state.cities.forEach(city => {
        city.owner = Object.prototype.hasOwnProperty.call(scenarioOwners, city.id) ? scenarioOwners[city.id] : null;
        city.isCapital = scenarioCapitals.has(city.id);
        city.buildingId = null;
        city.lastTaxDay = -30;
        if (city.owner && NEUTRAL_FACTION_META[city.owner]) {
          city.gold = Math.max(city.gold, 2600);
          city.troops = Math.max(city.troops, 15000);
        } else if (city.owner) {
          city.gold = Math.max(city.gold, 2300);
          city.troops = Math.max(city.troops, 6800);
          if (['SHU','WEI','WU'].includes(city.owner) && city.isCapital) {
            city.gold = Math.max(city.gold, 3000);
            city.troops = Math.max(city.troops, 10000);
          }
        } else {
          city.gold = Math.max(1200, Math.round(city.gold * 0.8));
          city.troops = Math.max(1400, Math.round(city.troops * 0.8));
        }
        recalcCityGrade(city);
      });

      // 시나리오에 등장하는 중립 군주만 생성하며, 턴 순서에는 넣지 않아 독자 행동을 하지 않습니다.
      // 이전 시나리오의 중립 세력 상태가 남지 않도록 현재 시나리오에 선언된 세력만 재생성한다.
      Object.keys(state.factions).forEach(key => {
        if (NEUTRAL_FACTION_META[key] && !(scenarioId === 'guandu' && key === 'YUANSHAO')) delete state.factions[key];
      });
      scenario.neutrals.forEach(key => {
        const city = state.cities.find(c => c.owner === key);
        state.factions[key] = createNeutralFactionState(key, city);
      });
      // 중립 군주는 플레이어/AI 턴 순서에 절대 포함하지 않는다.
      const neutralKeys = new Set(scenario.neutrals);
      state.turnOrder = state.turnOrder.filter(key => !neutralKeys.has(key) && !isNeutralLordFaction(key));
      state.neutralFactionKeys = scenario.neutrals.slice();

      const neutralRoster = {
        DONGZHUO: ['g_dongzhuo','g_lvbu','g_liru','g_huaxiong'],
        YUANSHAO: ['g_yuanshao','g_yanliang','g_wenchou'],
        YUANSHU: ['g_yuanshu','g_jiling','g_yanxiang'],
        GONGSUN: ['g_gongsunzan','g_gongsunyue','g_zhaoyun'],
        TAOQIAN: ['g_taoqian','g_mizhu','g_caobao'],
        ZHANGYANG: ['g_zhangyang','g_yangchou','g_xuehong'],
        LIUDAI: ['g_liudai','g_qiaomao','g_wanggong']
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
      if (scenarioId === 'guandu') ['g_yuanshao','g_yanliang','g_wenchou'].forEach(id => { const gen = state.generals.find(g => g.id === id); if (gen) { gen.faction = 'YUANSHAO'; gen.loyalty = 88; } });
      if (state.turnOrder.some(key => isNeutralLordFaction(key))) {
        throw new Error('Neutral lords must never be included in the active turn order.');
      }

      // 플레이 군주는 본성의 성문 앞 전용 접근 가도에서 출발한다.
      // 관도대전은 진영 배정으로 확정한 본성 ID만 사용해 출발지를 결정하며,
      // 성 내부 타일이 아닌 연결된 접근 가도에서 시작해 첫 이동부터 정상적인 가도 그래프를 이용한다.
      (scenarioId === 'guandu' ? ['SHU','WEI','WU','YUANSHAO'] : ['SHU','WEI','WU']).forEach(key => {
        const f = state.factions[key];
        if (!f) return;
        // 관도대전은 진영 수장이 아닌 각 군주에게 배정된 본성에서 출발한다.
        // v157에서 검증한 본성 배정표(유비: 서주/평원, 손권: 평원/하비)를 그대로 따른다.
        const guanduStartCityId = scenarioId === 'guandu' && guanduHomeCityByFaction
          ? guanduHomeCityByFaction[key]
          : null;
        const baseCity = guanduStartCityId
          ? state.cities.find(city => city.id === guanduStartCityId)
          : (state.cities.find(city => city.owner === key && city.isCapital)
            || state.cities.find(city => city.owner === key));
        let startIndex = null;
        if (baseCity && state.worldMap && typeof state.worldMap.getLegacyIndex === 'function') {
          const approachIndex = state.worldMap.getLegacyIndex('city-' + baseCity.id);
          const approachTile = Number.isInteger(approachIndex) ? state.tiles[approachIndex] : null;
          if (approachTile && approachTile.type === 'road' && approachTile.cityApproach && approachTile.cityId === baseCity.id) {
            startIndex = approachIndex;
          }
        }
        if (!Number.isInteger(startIndex) && scenarioId !== 'guandu' && scenario.starts[key] !== undefined) startIndex = scenario.starts[key];
        if (!Number.isInteger(startIndex) && baseCity && Number.isInteger(baseCity.centerIdx)) startIndex = baseCity.centerIdx;
        if (Number.isInteger(startIndex)) {
          f.pos = startIndex;
          f.prevPos = null;
          f.isWalking = false;
          f.walkFrame = 0;
        }
      });
      recalculateRoadCorridors(true);
    }

    function showWorldLoading(message = '천하의 지형을 펼치는 중') {
      const screen = document.getElementById('world-loading-screen');
      const label = document.getElementById('world-loading-status');
      const progress = document.getElementById('world-loading-progress');
      if (!screen) return;
      if (label) label.textContent = message;
      if (progress) progress.style.width = '12%';
      screen.classList.remove('hidden', 'is-leaving');
      screen.setAttribute('aria-hidden', 'false');
    }

    function updateWorldLoading(message, percent) {
      const label = document.getElementById('world-loading-status');
      const progress = document.getElementById('world-loading-progress');
      if (label) label.textContent = message;
      if (progress) progress.style.width = Math.max(8, Math.min(96, percent)) + '%';
    }

    function hideWorldLoading() {
      const screen = document.getElementById('world-loading-screen');
      const progress = document.getElementById('world-loading-progress');
      if (!screen) return;
      if (progress) progress.style.width = '100%';
      screen.classList.add('is-leaving');
      screen.setAttribute('aria-hidden', 'true');
      setTimeout(() => screen.classList.add('hidden'), 460);
    }

    function waitForWorldMapArtwork(timeoutMs = 9000) {
      const image = document.querySelector('#worldmap-terrain-layer image[data-worldmap-art]');
      if (!image || ['loaded', 'fallback', 'error'].includes(image.getAttribute('data-worldmap-art-status'))) return Promise.resolve();
      return new Promise(resolve => {
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          image.removeEventListener('load', finish);
          image.removeEventListener('error', finish);
          resolve();
        };
        const timer = setTimeout(finish, timeoutMs);
        image.addEventListener('load', finish, { once: true });
        image.addEventListener('error', finish, { once: true });
      });
    }

    // v134: looping soundtrack with user-controlled playback and volume.
    // Start playback before startGame reaches its first await, preserving the user gesture.
    const BACKGROUND_MUSIC_PREF_KEY = 'samgukji_background_music_enabled_v1';
    const BACKGROUND_MUSIC_VOLUME_KEY = 'samgukji_background_music_volume_v1';

    function isBackgroundMusicEnabled() {
      try { return localStorage.getItem(BACKGROUND_MUSIC_PREF_KEY) !== 'false'; }
      catch (e) { return true; }
    }

    function setBackgroundMusicVolume(value) {
      const audio = document.getElementById('bgm-audio');
      const volume = Math.max(0, Math.min(100, Number(value) || 0));
      if (audio) audio.volume = volume / 100;
      const valueLabel = document.getElementById('music-volume-value');
      if (valueLabel) valueLabel.textContent = volume + '%';
      try { localStorage.setItem(BACKGROUND_MUSIC_VOLUME_KEY, String(volume)); } catch (e) {}
    }

    function syncBackgroundMusicControls() {
      const audio = document.getElementById('bgm-audio');
      const button = document.getElementById('btn-music-toggle');
      const volumeInput = document.getElementById('music-volume');
      const valueLabel = document.getElementById('music-volume-value');
      const enabled = isBackgroundMusicEnabled();
      const playing = !!(audio && !audio.paused);
      if (button) {
        // 재생 실패 후에도 사용자가 버튼을 눌러 즉시 다시 시도할 수 있도록
        // 설정값이 아니라 실제 재생 상태를 버튼 문구에 반영한다.
        button.textContent = playing ? '끄기' : '재생';
        button.classList.toggle('bg-[#2d4b36]', playing);
        button.classList.toggle('bg-[#7f1d1d]', !playing);
      }
      if (volumeInput && audio) volumeInput.value = String(Math.round(audio.volume * 100));
      if (valueLabel && audio) valueLabel.textContent = Math.round(audio.volume * 100) + '%';
      const status = document.getElementById('music-status');
      if (status) {
        if (playing) status.textContent = '재생 중 · 반복 재생';
        else if (!enabled) status.textContent = '배경음악 꺼짐';
        else if (audio && audio.error) status.textContent = '음악 파일을 불러오지 못했습니다. 파일이 손상되었는지 확인해주세요.';
        else status.textContent = '재생 버튼을 눌러 음악을 시작하세요';
      }
      const panelButton = document.getElementById('btn-music-panel');
      if (panelButton) panelButton.textContent = playing ? '♫' : '♪';
    }

    function startBackgroundMusic() {
      const audio = document.getElementById('bgm-audio');
      if (!audio || !isBackgroundMusicEnabled()) return;
      try {
        audio.loop = true;
        const savedVolume = Number(localStorage.getItem(BACKGROUND_MUSIC_VOLUME_KEY));
        audio.volume = Number.isFinite(savedVolume) && savedVolume >= 0 && savedVolume <= 100 ? savedVolume / 100 : 0.22;
      } catch (e) { audio.volume = 0.22; }
      const playResult = audio.play();
      if (playResult && typeof playResult.catch === 'function') {
        playResult.catch(() => {
          const status = document.getElementById('music-status');
          if (status) status.textContent = '재생하려면 음악 켜기를 눌러주세요';
          syncBackgroundMusicControls();
        });
      }
      syncBackgroundMusicControls();
    }

    function toggleBackgroundMusic() {
      const audio = document.getElementById('bgm-audio');
      if (!audio) return;
      // 실제 재생 상태를 기준으로 토글한다. 자동 재생이 차단된 경우에도
      // 첫 사용자 터치로 재생을 다시 시도할 수 있다.
      if (!audio.paused) {
        try { localStorage.setItem(BACKGROUND_MUSIC_PREF_KEY, 'false'); } catch (e) {}
        audio.pause();
      } else {
        try { localStorage.setItem(BACKGROUND_MUSIC_PREF_KEY, 'true'); } catch (e) {}
        startBackgroundMusic();
      }
      syncBackgroundMusicControls();
    }

    function toggleMusicPanel() {
      const panel = document.getElementById('music-control-panel');
      if (panel) panel.classList.toggle('hidden');
      syncBackgroundMusicControls();
    }

    function initializeBackgroundMusic() {
      const audio = document.getElementById('bgm-audio');
      if (!audio) return;
      audio.volume = 0.22;
      try {
        const savedVolume = Number(localStorage.getItem(BACKGROUND_MUSIC_VOLUME_KEY));
        if (Number.isFinite(savedVolume) && savedVolume >= 0 && savedVolume <= 100) audio.volume = savedVolume / 100;
      } catch (e) {}
      audio.addEventListener('playing', syncBackgroundMusicControls);
      audio.addEventListener('pause', syncBackgroundMusicControls);
      audio.addEventListener('error', () => {
        const status = document.getElementById('music-status');
        if (status) status.textContent = '음악 파일을 불러오지 못했습니다. 인터넷 연결을 확인해주세요.';
        syncBackgroundMusicControls();
      });
      syncBackgroundMusicControls();
    }

    window.toggleBackgroundMusic = toggleBackgroundMusic;
    window.toggleMusicPanel = toggleMusicPanel;
    window.setBackgroundMusicVolume = setBackgroundMusicVolume;
    initializeBackgroundMusic();

    function waitForGameMetadata(timeoutMs = 5000) {
      const ready = () => Boolean(window.__GAME_METADATA_READY && window.__GAME_FACTIONS_META && window.__GAME_SCENARIO_META);
      if (ready()) return Promise.resolve(true);
      return new Promise(resolve => {
        let settled = false;
        const finish = value => {
          if (settled) return;
          settled = true;
          window.removeEventListener('game-metadata-ready', onReady);
          clearTimeout(timeoutId);
          resolve(value);
        };
        const onReady = () => finish(ready());
        const timeoutId = setTimeout(() => finish(ready()), timeoutMs);
        window.addEventListener('game-metadata-ready', onReady, { once: true });
      });
    }

    async function startGame(chosenFaction) {
      const metadataReady = await waitForGameMetadata();
      const factionMetaMap = window.__GAME_FACTIONS_META;
      if (!metadataReady || !chosenFaction || !factionMetaMap || !factionMetaMap[chosenFaction]) {
        if (typeof window.__mobileDiagLog === 'function') window.__mobileDiagLog('error', '게임 시작 중단: 메타데이터 초기화가 완료되지 않았습니다.');
        return;
      }
      startBackgroundMusic();

      showWorldLoading('천하의 지형을 펼치는 중');
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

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
      const selectedScenario = window.selectedScenarioId || 'warlords';
      state.turnOrder = selectedScenario === 'guandu' ? [chosenFaction, ...['YUANSHAO','WEI','SHU','WU'].filter(f => f !== chosenFaction)] : [chosenFaction, ...['SHU', 'WEI', 'WU'].filter(f => f !== chosenFaction)];
      const pendingTeams = window.pendingGuanduFactionTeams;
      state.factionTeams = selectedScenario === 'guandu'
        ? (isValidGuanduTeamAssignment(pendingTeams) ? { ...pendingTeams } : (() => {
            const shuSide = Math.random() < 0.5 ? 'YUANSHAO' : 'WEI';
            return { YUANSHAO:'YUANSHAO', WEI:'WEI', SHU:shuSide, WU:shuSide === 'YUANSHAO' ? 'WEI' : 'YUANSHAO' };
          })())
        : {};
      window.pendingGuanduFactionTeams = null;
      state.turnIndex = 0;
      state.roundCompletedFactions = new Set();
      state.day = 1;
      state.monthlyGrowthLedger = { startDay: 1, cityEntries: {}, factionTotals: {} };
      state.phase = 'IDLE';
      state.redHarePreview = false;
      state.consecutiveDoubles = 0;
      state.hasDoubleBonus = false;
      state.activeToggles = createDefaultActiveToggles();
      state.logHistory = [];

      const world = createInitialWorld(selectedScenario);
      state.tiles = world.tiles;
      state.cities = world.cities;
      state.worldMap = loadWorldMapScenario(selectedScenario, state.tiles, state.cities);
      state.roadCorridors = buildRoadCorridors(state.tiles);
      recalculateRoadCorridors(true);
      state.generals = createInitialGenerals();

      state.factions = {
        SHU: { id: 'SHU', gold: 10000, troops: 10000, pos: 60, prevPos: null, facing: 'right', walkFrame: 0, isWalking: false, lossStreak: 0, illDays: 0, moraleBuff: false, lordAbilityUsedDay: -999, lordAttackBuff: 0, lordDefenseBuff: 0, eliminated: false, stratagems: [], weapons: [], treasures: [], replicas: [] },
        WEI: { id: 'WEI', gold: 10000, troops: 10000, pos: 0, prevPos: null, facing: 'right', walkFrame: 0, isWalking: false, lossStreak: 0, illDays: 0, moraleBuff: false, lordAbilityUsedDay: -999, lordAttackBuff: 0, lordDefenseBuff: 0, eliminated: false, stratagems: [], weapons: [], treasures: [], replicas: [] },
        WU:  { id: 'WU',  gold: 10000, troops: 10000, pos: 30, prevPos: null, facing: 'left', walkFrame: 0, isWalking: false, lossStreak: 0, illDays: 0, moraleBuff: false, lordAbilityUsedDay: -999, lordAttackBuff: 0, lordDefenseBuff: 0, eliminated: false, stratagems: [], weapons: [], treasures: [], replicas: [] },
        YUANSHAO: { id:'YUANSHAO', gold:10000, troops:10000, pos:0, prevPos:null, facing:'left', walkFrame:0, isWalking:false, lossStreak:0, illDays:0, moraleBuff:false, lordAbilityUsedDay:-999,lordAttackBuff:0,lordDefenseBuff:0,eliminated:false,stratagems:[],weapons:[],treasures:[],replicas:[] }
      };
      applyScenarioSetup(selectedScenario);

      const logBox = document.getElementById('battle-log-box');
      if (logBox) logBox.innerHTML = '';

      updateWorldLoading('성곽과 가도, 지형 타일을 배치하는 중', 38);
      buildBoardDOM();
      updateWorldLoading('군주와 영토 정보를 그리는 중', 68);
      renderAll();
      updateWorldMapRenderDiagnostic();

      setTimeout(() => {
        centerCameraOnTile(state.factions[chosenFaction].pos, false);
      }, 50);

      updateWorldLoading('지형 이미지와 화면 배치를 마무리하는 중', 86);
      await waitForWorldMapArtwork();
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      hideWorldLoading();

      const meta = factionMetaMap[chosenFaction];
      const scenarioMetaMap = window.__GAME_SCENARIO_META;
      const scenarioMeta = scenarioMetaMap[state.scenarioId] || scenarioMetaMap.three;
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

    // 관도대전 전략 거점도 특수상점처럼 타일 midLabel 안에서 직접 출력한다.
    function getGuanduStrategicPointArtworkHtml(tileIndex) {
      const map = state.worldMap;
      if (!map || map.id !== 'map-guandu-200-v2' || !GUANDU_STRATEGIC_POINT_IMAGES) return '';
      const node = (map.nodes || []).find(item => item && item.tileType === 'road' &&
        ['gate','supply-depot','port'].includes(item.strategicType) &&
        (Number.isInteger(item.legacyIndex) ? item.legacyIndex : map.getLegacyIndex(item.id)) === tileIndex);
      if (!node) return '';
      const nodeById = new Map((map.nodes || []).map(item => [item.id, item]));
      const connected = (map.edges || []).filter(edge => edge.from === node.id || edge.to === node.id)
        .map(edge => nodeById.get(edge.from === node.id ? edge.to : edge.from)).filter(Boolean);
      const horizontalRoad = connected.some(other => other.x > node.x && other.y === node.y) &&
        connected.some(other => other.x < node.x && other.y === node.y);
      const orientation = horizontalRoad ? 'vertical' : 'horizontal';
      const src = GUANDU_STRATEGIC_POINT_IMAGES[node.strategicType + '-' + orientation];
      if (!src) return '';
      const rotation = node.strategicType === 'port' && node.side === 'south' ? 'rotate(180deg)' : 'rotate(0deg)';
      // 그림은 가도 노드와 분리해 인접 칸으로 이동시키되, 실제 이동/이벤트 노드는 그대로 둔다.
      const offsetX = node.strategicType === 'supply-depot'
        ? (node.side === 'YUANSHAO' ? '72px' : '-72px') : '0px';
      const offsetY = node.strategicType === 'port'
        ? (node.side === 'south' ? '72px' : '-72px') : '0px';
      return '<img class="game-art-frame strategic-point-art" src="' + src + '" alt="" aria-hidden="true" draggable="false" style="--strategic-point-rotation:' + rotation + ';--strategic-point-offset-x:' + offsetX + ';--strategic-point-offset-y:' + offsetY + '">';
    }

    function renderAll() {
      const daysLeft = 15 - ((state.day - 1) % 15);
      document.getElementById('header-day-badge').innerText = `제${state.day}일 · D-${daysLeft}`;

      const summaryFactionKeys = state.scenarioId === 'guandu'
        ? ['SHU', 'WEI', 'WU', 'YUANSHAO']
        : ['SHU', 'WEI', 'WU'];
      const summaryBar = document.getElementById('faction-summary-bar');
      if (summaryBar) summaryBar.style.gridTemplateColumns = `repeat(${summaryFactionKeys.length}, minmax(0, 1fr))`;

      // 모든 카드의 표시 상태를 매 렌더마다 동기화해 시나리오 전환 후 숨김 상태가 남지 않도록 한다.
      ['SHU', 'WEI', 'WU', 'YUANSHAO'].forEach(fKey => {
        const card = document.getElementById(`sum-card-${fKey}`);
        if (!card) return;
        const isActive = summaryFactionKeys.includes(fKey);
        card.classList.toggle('hidden', !isActive);
        if (!isActive) return;

        const f = state.factions[fKey];
        if (!f) {
          card.classList.add('hidden');
          return;
        }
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
          ? `<span class="block w-full px-1 text-center text-[12px] leading-tight whitespace-normal break-keep">🎲 추가 행군<br><small class="text-[9px]">${state.consecutiveDoubles}회 연속 더블</small></span>`
          : `<span class="block w-full px-1 text-center text-[12px] leading-tight whitespace-normal break-keep">🎲 주사위 굴리기</span>`;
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


        const rOwner = (tile.type === 'road' && tile.roadOwner) ? tile.roadOwner : null;
        let borderCls = rOwner ? `tile-corridor-${rOwner}` : (idx >= 90 ? 'border tile-road-inner' : 'border tile-road-outer');
        const terrainInfo = tile.type === 'road' ? getTerrainTileInfo(idx) : null;
        // 가도는 배경 지형과 도로 선형만으로 표현한다. 번호·지형명·지형 아이콘은 표시하지 않는다.
        let topLabel = '';
        const strategicArt = tile.type === 'road' ? getGuanduStrategicPointArtworkHtml(idx) : '';
        let midLabel = strategicArt || getRoadConnectivityArtworkHtml(idx);
        let botLabel = '';

        if (tile.cityApproach) {
          // 성 접근 가도 표현을 유지하되, 같은 칸에 전략 거점 아트가 있으면 이미지 출력을 우선 보존한다.
          borderCls = 'worldmap-castle-road';
          topLabel = '';
          midLabel = strategicArt || getRoadConnectivityArtworkHtml(idx);
          botLabel = '';
        } else if (tile.type === 'city') {
          const city = getCityByTile(tile);
          recalcCityGrade(city);
          const isCore = tile.zonePart === 'core';
          const castleSvg = getCastleTileArtworkHtml(city, tile);
          const useAtlasCastle = state.worldMap && state.worldMap.id === 'map-warlords-190-v1' &&
            Number(city.width) > 0 && Number(city.height) > 0;
          const ownerMeta = city.owner ? window.__GAME_FACTIONS_META[city.owner] : null;
          const flagColor = (FACTION_HEX[city.owner || 'NEU'] || FACTION_HEX.NEU).flag;
          const lordName = ownerMeta ? ownerMeta.lord : '중립';
          const troopCount = Math.max(0, Math.floor(Number(city.troops) || 0)).toLocaleString('ko-KR');
          const castleLevel = Math.max(1, Math.min(5, Number(city.level) || 1));
          const castleLevelColors = { 1:'#9ca3af', 2:'#22c55e', 3:'#3b82f6', 4:'#a855f7', 5:'#f59e0b' };
          // 성 정보는 본영 타일 위를 피해서 성곽 바깥쪽에 배치한다.
          // 오른쪽 공간이 부족한 지도 우측 성곽만 왼쪽으로 전환한다.
          const mapColumns = Number(state.worldMap && state.worldMap.size && state.worldMap.size.columns) || 24;
          const coreMapNode = state.worldMap && (state.worldMap.nodes || []).find(node =>
            node.id === tile.mapNodeId || (node.cityId === city.id && node.zonePart === 'core'));
          const castleInfoSide = coreMapNode && Number(coreMapNode.x) > mapColumns - 4 ? 'left' : 'right';
          const castleInfo = isCore ? `
            <div class="castle-info-label castle-info-label-${castleInfoSide}" data-default-side="${castleInfoSide}" aria-label="${city.name}, ${lordName}, ${castleLevel}등급, 병력 ${troopCount}">
              <div class="castle-info-stars" style="color:${castleLevelColors[castleLevel]};font-size:13px;font-weight:1000;line-height:1;letter-spacing:1px;text-align:center;text-shadow:0 1px 2px rgba(0,0,0,.95),0 0 3px rgba(0,0,0,.8)">${'★'.repeat(castleLevel)}</div>
              <div class="castle-info-name-row">
                <span class="castle-info-flag" style="--castle-flag-color:${flagColor}"><i></i></span>
                <span class="castle-info-city">${city.name}</span>
              </div>
              <div class="castle-info-detail castle-info-lord">${lordName}</div>
              <div class="castle-info-detail castle-info-troops">병력 ${troopCount}</div>
            </div>` : '';
          if (useAtlasCastle) {
            borderCls = 'worldmap-castle-cell';
          } else if (city.owner) {
            const m = window.__GAME_FACTIONS_META[city.owner];
            borderCls = isCore
              ? `border-2 ${m.border} ${m.bg} castle-tile-3d`
              : `border ${m.border}/75 ${m.subBg} castle-tile-3d`;
          } else {
            borderCls = isCore
              ? 'border-2 border-[#786550] bg-[#f2e7d3] castle-tile-3d'
              : 'border border-[#a8967c] bg-[#f8f1e4] castle-tile-3d';
          }
          // 성 이름·군주·병력은 중앙 본영의 단일 고정 크기 오버레이에서만 표시한다.
          topLabel = '';
          midLabel = `${castleSvg}${castleInfo}`;
          botLabel = '';
        } else if (tile.type === 'facility') {
          const facSvg = getFacilityArtworkHtml(tile);
          const useAtlasFacility = state.worldMap && state.worldMap.id === 'map-warlords-190-v1' &&
            tile.subtype !== 'fortune' && Boolean(tile.facilityPart);
          if (useAtlasFacility) {
            borderCls = 'border-0 bg-transparent';
            if (tile.facilityPart === 'core') {
              topLabel = '';
              const nameColor = tile.subtype === 'blackmarket' ? 'text-[#581c87]' : 'text-[#78350f]';
              midLabel = `${facSvg}<span class="lod-fac-name relative z-10 font-royal text-[8.5px] font-black ${nameColor} leading-none px-0.5 rounded-sm bg-[#fff7e6]/80">${tile.name}</span>`;
            } else {
              topLabel = '';
              midLabel = facSvg;
              botLabel = '';
            }
          } else if (tile.subtype === 'blackmarket') {
            borderCls = 'border-2 border-[#581c87] bg-[#f3e8ff] castle-tile-3d';
            topLabel = `<span class="lod-detail text-[7px] font-black text-[#6b21a8] leading-none">밀거래</span>`;
            midLabel = `${facSvg}<span class="lod-fac-name font-royal text-[8.5px] font-black text-[#581c87] leading-none">${tile.name}</span>`;
          } else if (tile.subtype === 'fortune') {
            borderCls = 'border-2 border-[#0f766e] bg-[#ccfbf1] castle-tile-3d';
            topLabel = `<span class="lod-detail text-[7px] font-black text-[#0f766e] leading-none">점괘</span>`;
            midLabel = `${facSvg}<span class="lod-fac-name font-royal text-[8.5px] font-black text-[#115e59] leading-none">${tile.name}</span>`;
          } else {
            borderCls = 'border-2 border-[#c5a059] bg-[#fef3c7] castle-tile-3d';
            const tagTxt = tile.subtype === 'barracks' ? '모병' : tile.subtype === 'armory' ? '병기' : tile.subtype === 'strategy' ? '비책' : '등용';
            topLabel = `<span class="lod-detail text-[7px] font-bold text-[#92400e] leading-none">${tagTxt}</span>`;
            midLabel = `${facSvg}<span class="lod-fac-name font-royal text-[8.5px] font-black text-[#78350f] leading-none">${tile.name}</span>`;
          }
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
        const worldRoadClass = tile.type === 'road' ? 'worldmap-road-cell' : '';
        el.className = `map-tile rounded-md border flex flex-col items-center justify-between p-0.5 text-center relative cursor-pointer transition-colors ${borderCls} ${terrainTileClass} ${worldRoadClass} ${reachCls}`;
        if (strategicArt) {
          // 전략 거점의 큰 이미지는 인접 타일과 도로 SVG 위에 표시한다.
          el.style.zIndex = '40';
          el.style.overflow = 'visible';
        }
        if (state.worldMap && ['map-warlords-190-v1','map-guandu-200-v2'].includes(state.worldMap.id)) {
          if (tile.type === 'road' && tile.cityApproach) {
            const approachCity = getCityByTile(tile);
            const roadColor = approachCity && approachCity.owner
              ? (FACTION_HEX[approachCity.owner] || FACTION_HEX.NEU).main : '#a67c46';
            el.style.setProperty('--castle-road-owner', roadColor);
            el.dataset.castleApproach = 'true';
          }
          if (tile.type === 'city') {
            const castleCity = getCityByTile(tile);
            const castleColor = castleCity && castleCity.owner
              ? (FACTION_HEX[castleCity.owner] || FACTION_HEX.NEU).main : '#8b806f';
            el.style.setProperty('--castle-owner-color', castleColor);
            el.dataset.castleOwner = castleCity && castleCity.owner ? castleCity.owner : 'NEU';
            el.dataset.castleCityId = castleCity ? castleCity.id : '';
            el.classList.add('worldmap-castle-cell', tile.zonePart === 'core' ? 'worldmap-castle-core' : 'worldmap-castle-wall', castleCity && castleCity.owner ? 'worldmap-castle-owned' : 'worldmap-castle-neutral');
            el.style.overflow = 'visible';
            el.style.zIndex = tile.zonePart === 'core' ? '30' : '5';
          } else if (tile.type === 'facility' && tile.facilityPart) {
            el.style.overflow = 'visible';
            el.style.zIndex = tile.facilityPart === 'core' ? '25' : '5';
          } else if (tile.type === 'road' && tile.strategicType && ['gate','supply-depot','port'].includes(tile.strategicType)) {
            // 전략 거점 이미지는 도로 위에 크게 펼치되 캐릭터 캔버스(z-index:30)보다 아래에 둔다.
            el.style.position = 'relative';
            el.style.overflow = 'visible';
            el.style.zIndex = '8';
            el.dataset.strategicArt = 'true';
          }
        }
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

    // 확대 3단계부터 성 레이블을 실제 화면 배치 기준으로 검사해 가도/다른 성을 피한다.
    window.positionCastleInfoLabels = function(scale) {
      const grid = document.getElementById('board-grid');
      if (!grid) return;
      const labels = Array.from(grid.querySelectorAll('.castle-info-label'));
      const isCollisionZoom = Number(scale) >= 1.06;
      const baseSide = label => label.dataset.defaultSide || 'right';
      const directions = ['right','left','top','bottom'];
      const obstacles = Array.from(grid.querySelectorAll('.map-tile.worldmap-road-cell, .map-tile.worldmap-castle-cell'));
      labels.forEach(label => {
        const parent = label.closest('.map-tile');
        const cityId = parent && parent.dataset.castleCityId;
        const candidates = isCollisionZoom ? directions : [baseSide(label)];
        let best = null;
        candidates.forEach(direction => {
          label.classList.remove('castle-info-label-right','castle-info-label-left','castle-info-label-top','castle-info-label-bottom');
          label.classList.add('castle-info-label-' + direction);
          const rect = label.getBoundingClientRect();
          let overlap = 0;
          obstacles.forEach(obstacle => {
            if (obstacle === parent || (cityId && obstacle.dataset.castleCityId === cityId)) return;
            const other = obstacle.getBoundingClientRect();
            const w = Math.max(0, Math.min(rect.right, other.right) - Math.max(rect.left, other.left));
            const h = Math.max(0, Math.min(rect.bottom, other.bottom) - Math.max(rect.top, other.top));
            overlap += w * h;
          });
          labels.forEach(otherLabel => {
            if (otherLabel === label) return;
            const other = otherLabel.getBoundingClientRect();
            const w = Math.max(0, Math.min(rect.right, other.right) - Math.max(rect.left, other.left));
            const h = Math.max(0, Math.min(rect.bottom, other.bottom) - Math.max(rect.top, other.top));
            overlap += w * h * 1.5;
          });
          const score = overlap;
          if (!best || score < best.score) best = {direction, score};
          if (score === 0) return;
        });
        if (best) {
          label.classList.remove('castle-info-label-right','castle-info-label-left','castle-info-label-top','castle-info-label-bottom');
          label.classList.add('castle-info-label-' + best.direction);
        }
      });
    };

    function updateCenterStatus(title, sub, diceDisplay = null, isDouble = false) {
      const activeKey = state.turnOrder[state.turnIndex];
      const meta = window.__GAME_FACTIONS_META[activeKey];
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

    function shouldKeepChronicleEntry(htmlMsg) {
      const plain = String(htmlMsg).replace(/<[^>]*>/g, ' ');
      const importantPatterns = [
        /\[가도 돌발\s*[·]/, /\[가도 미니게임/,
        /\[(?:방어 )?일기토 (?:승리|패배)/, /\[공성 (?:승리|패배)/,
        /\[(?:중립 군주 멸망|중립 군주 수성|세력 멸망)/,
        /\[(?:장수 전사|장수 전향|장수 이탈|장수 승급)/, /\[배신 발생/,
        /\[(?:점술소 ·|점술소 특훈|점술소 영약)/,
        /\[(?:군량 사다리타기|행운의 룰렛|가도 미니게임|가도 돌발)/,
        /\[(?:사기 진작|반사경 발동!|간파의 진 발동!|[^\]]+ 성공!)\]/,
        /\[(?:신속 행군|군주 고유 책략|특사 통행권)\]/,
        /통행료\s*\d*[\d,]*냥?\s*을?\s*납부했습니다/,
        /통행료를?\s*\d*[\d,]*냥?\s*(?:지불|납부)했습니다/,
        /특사 통행권.*통행료를 면제/,
        /병영에서 .*모집했습니다/,
        /구매해 무기고에 보관했습니다/,
        /지략실에서 .*입수했습니다/,
        /객잔에서 .*완치했습니다/,
        /객잔에서 .*등용했습니다/,
        /암시장에서 .*구매했습니다/,
        /암시장에서 .*확보했습니다/,
        /\[점술소[^\]]*\]/,
        /다음 공성전 공격력이 20% 상승/,
        /다음 방어 공성전 방어력이 20% 상승/,
        /체력 \d+ 회복, 충성도 총 \+\d+ 상승/,
        /복병계 매복 기습으로/,
        /점령했습니다!/
      ];
      return importantPatterns.some(pattern => pattern.test(plain));
    }

    function addLog(htmlMsg, colorCls = 'text-[#2d2218]', factionTag = null) {
      if (!shouldKeepChronicleEntry(htmlMsg)) return;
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
        addLog(`🌿 <b>[${ability.name}]</b> ${window.__GAME_FACTIONS_META[factionKey].name}의 생존 장수들이 체력 ${healed} 회복, 충성도 총 +${loyaltyRaised} 상승했습니다.`, 'text-[#166534] font-bold', factionKey);
      } else if (ability.effect === 'attack_buff') {
        f.lordAttackBuff = Math.max(Number(f.lordAttackBuff) || 0, 0.20);
        addLog(`🐉 <b>[${ability.name}]</b> ${window.__GAME_FACTIONS_META[factionKey].name}의 다음 공성전 공격력이 20% 상승합니다!`, 'text-[#1e40af] font-bold', factionKey);
      } else if (ability.effect === 'defense_buff') {
        f.lordDefenseBuff = Math.max(Number(f.lordDefenseBuff) || 0, 0.20);
        addLog(`🛡️ <b>[${ability.name}]</b> ${window.__GAME_FACTIONS_META[factionKey].name}의 다음 방어 공성전 방어력이 20% 상승합니다!`, 'text-[#991b1b] font-bold', factionKey);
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
        const fName = window.__GAME_FACTIONS_META[gen.faction]?.name || '';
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
          const meta = window.__GAME_FACTIONS_META[factionKey];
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
      (state.scenarioId === 'guandu' ? ['SHU','WEI','WU','YUANSHAO'] : ['SHU','WEI','WU']).forEach(fKey => {
        const faction = state.factions[fKey];
        if (!faction || faction.eliminated) return;
        const members = state.generals.filter(g => g.faction === fKey && g.hp > 0 && !g.isLord);
        members.forEach(gen => {
          const old = Math.max(0, Math.min(100, Number(gen.loyalty ?? 80)));
          const change = (faction.gold < 2500 || faction.troops < 2500) ? -2 : 1;
          gen.loyalty = Math.max(0, Math.min(100, old + change));
          if (gen.loyalty <= 12 && (faction.gold < 1500 || faction.troops < 1500) && Math.random() < 0.06) {
            const target = (state.scenarioId === 'guandu' ? ['SHU','WEI','WU','YUANSHAO'] : ['SHU','WEI','WU']).filter(k => k !== fKey && state.factions[k] && !state.factions[k].eliminated)
              .sort((a, b) => (state.factions[b].gold + state.factions[b].troops) - (state.factions[a].gold + state.factions[a].troops))[0];
            if (target) {
              gen.faction = target;
              gen.loyalty = 45;
              addLog(`💔 <b>[장수 이탈]</b> 충성도가 바닥난 <b>${gen.name}</b>이(가) ${window.__GAME_FACTIONS_META[fKey].name}을 떠나 ${window.__GAME_FACTIONS_META[target].name}에 귀순했습니다!`, 'text-[#991b1b] font-bold', target);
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
      if (tile.zonePart === 'approach') return '성 소속 접근 가도';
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
      if (!tile || (tile.type !== 'city' && !tile.cityApproach) || (tile.zonePart !== 'core' && !tile.cityApproach)) return;

      const city = getCityByTile(tile);
      if (!city || city.owner !== factionKey) return;

      if (state.day - city.lastTaxDay < 30) return;

      const f = state.factions[factionKey];
      const meta = window.__GAME_FACTIONS_META[factionKey];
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
        if (tile.cityApproach) {
          const city = getCityByTile(tile);
          const owner = city && city.owner ? window.__GAME_FACTIONS_META[city.owner].name : '중립';
          addLog('📍 [' + (city ? city.name : tile.name) + ' 성 소속 가도] ' + owner + '의 성에 연결된 점령 판정 지점입니다. 도착 시 성 이벤트가 발생합니다.', 'text-[#8b5e34] font-bold');
          return;
        }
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
      const ownerMeta = city.owner ? window.__GAME_FACTIONS_META[city.owner] : null;
      const ownerBadge = ownerMeta
        ? `<span class="px-2 py-0.5 rounded ${ownerMeta.badge} text-white font-black text-[11px]">${ownerMeta.name} (${ownerMeta.lord})</span>`
        : `<span class="px-2 py-0.5 rounded bg-[#786550] text-white font-bold text-[11px]">중립 (무주지)</span>`;

      const scaleLabel = city.span >= 9
        ? `<span class="text-[#b8862d] font-black">대형 성 · 거대 도시 (${city.width || '3'}×${city.height || '3'} 성곽 · 기본 성장률 4%)</span>`
        : city.span <= 2
          ? `<span class="text-[#8b5e34] font-bold">소형 성 · 요충지 (${city.width || '1'}×${city.height || '2'} 성곽 · 기본 성장률 2%)</span>`
          : `<span class="text-[#3a2e23] font-bold">중형 성 · 일반 성지 (${city.width || '2'}×${city.height || '2'} 성곽 · 기본 성장률 2%)</span>`;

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
        updateCenterStatus(`${window.__GAME_FACTIONS_META[pKey].name} 신속 행군`, `${chosenSteps}칸 지정 이동!`, `⚡ ${chosenSteps}칸`, false);
        setTimeout(() => moveTokenStepByStep(pKey, chosenSteps, false), 350);
      } else {
        const d1 = Math.floor(Math.random() * 6) + 1;
        const d2 = Math.floor(Math.random() * 6) + 1;
        const d3 = Math.floor(Math.random() * 6) + 1;
        const total = d1 + d2 + d3;
        addLog(`🐎 <b>[천리마 질주]</b> 주사위 3개(${d1}+${d2}+${d3}) 합산 <b>${total}칸</b> 초고속 행군!`, 'text-[#166534] font-bold', pKey);
        updateCenterStatus(`${window.__GAME_FACTIONS_META[pKey].name} 천리마 질주`, `${d1} + ${d2} + ${d3} = ${total}칸 이동!`, `🎲 ${d1}+${d2}+${d3}`, false);
        setTimeout(() => moveTokenStepByStep(pKey, total, false), 350);
      }
    }

    function onRollDiceClick() {
      if (state.phase !== 'IDLE') return;
      const activeKey = state.turnOrder[state.turnIndex];
      if (activeKey !== state.playerFaction) return;      executeRollAndMove(activeKey);
    }

    function executeRollAndMove(factionKey) {
      const actingFaction = state.factions[factionKey];
      if (!actingFaction || actingFaction.isNeutralLord || actingFaction.canTakeTurn === false || !state.turnOrder.includes(factionKey)) {
        if (actingFaction && actingFaction.isNeutralLord) {
          addLog(`🛡️ [중립 군주 규칙] ${window.__GAME_FACTIONS_META[factionKey].lord}은(는) 독자 행동을 하지 않고 보유 성만 수비합니다.`, 'text-[#0f766e] font-bold', factionKey);
        }
        state.phase = 'IDLE';
        return;
      }
      state.phase = 'ROLLING';
      renderAll();

      const f = state.factions[factionKey];
      const meta = window.__GAME_FACTIONS_META[factionKey];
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

