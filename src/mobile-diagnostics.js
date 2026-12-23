
  (() => {
    'use strict';
    const panel = document.getElementById('mobile-diagnostics');
    const toggle = document.getElementById('mobile-diagnostics-toggle');
    if (!panel || !toggle) return;
    const logBox = document.getElementById('md-logs');
    const entries = [];
    let errorCount = 0;
    const stamp = () => new Date().toLocaleTimeString('ko-KR', {hour12:false});
    const addLog = (level, message) => {
      const entry = `[${stamp()}] [${level.toUpperCase()}] ${String(message).slice(0,1200)}`;
      entries.push(entry);
      if (entries.length > 100) entries.shift();
      if (level === 'error') errorCount++;
      const line = document.createElement('div');
      line.className = `md-log ${level}`;
      line.textContent = entry;
      const scrollArea = document.getElementById('md-scroll-area');
      const wasNearBottom = scrollArea && (scrollArea.scrollHeight - scrollArea.scrollTop - scrollArea.clientHeight < 90);
      logBox.appendChild(line);
      while (logBox.children.length > 100) logBox.removeChild(logBox.firstChild);
      if (wasNearBottom) scrollArea.scrollTop = scrollArea.scrollHeight;
      document.getElementById('md-error-count').textContent = `${errorCount}건`;
      document.getElementById('md-log-count').textContent = `${entries.length}건`;
    };
    window.__mobileDiagLog = addLog;
    const earlyBootErrors = Array.isArray(window.__EARLY_GAME_BOOT_ERRORS) ? window.__EARLY_GAME_BOOT_ERRORS.slice() : [];
    addLog('info', '게임 초기화 단계: ' + String(window.__GAME_BOOT_PHASE || '단계 정보 없음'));
    addLog(window.__EARLY_GAME_BOOT_CAPTURE_INSTALLED ? 'info' : 'error', '초기 오류 수집기 설치: ' + Boolean(window.__EARLY_GAME_BOOT_CAPTURE_INSTALLED));
    addLog('info', '메타데이터 상태: ready=' + String(window.__GAME_METADATA_READY) +
      ', factions=' + Boolean(window.__GAME_FACTIONS_META) +
      ', scenarios=' + Boolean(window.__GAME_SCENARIO_META));
    const metadataTrace = window.__GAME_METADATA_INIT_TRACE;
    addLog('info', metadataTrace
      ? '메타데이터 초기화 추적: 시작=' + metadataTrace.started + ', 완료=' + metadataTrace.completed + ', 단계=' + metadataTrace.stage + ', 시작시각=' + metadataTrace.startedAt
      : '메타데이터 초기화 시작 지점에 도달하지 못함: 메타데이터 코드 이전 단계에서 중단되었을 가능성');
    if (earlyBootErrors.length) {
      earlyBootErrors.forEach(item => addLog('error', '[게임 스크립트 조기 오류 / 단계=' + item.phase + '] ' + item.message));
      addLog('warn', '게임 스크립트 실행 전후 오류 ' + earlyBootErrors.length + '건을 조기 수집했습니다.');
    } else {
      addLog('info', '게임 스크립트 조기 오류 수집: 감지된 오류 없음');
    }

    const wrapGlobal = (name) => {
      const original = window[name];
      if (typeof original !== 'function' || original.__mobileDiagWrapped) {
        addLog(typeof original === 'function' ? 'info' : 'warn', `전역 함수 ${name}: ${typeof original}`);
        return;
      }
      const wrapped = function(...args) {
        addLog('info', `함수 호출 시작: ${name}(${args.map(v => String(v)).join(', ')})`);
        try {
          const result = original.apply(this, args);
          addLog('info', `함수 호출 완료: ${name}`);
          return result;
        } catch (err) {
          addLog('error', `함수 실행 예외: ${name}: ${err && err.stack ? err.stack : err}`);
          throw err;
        }
      };
      wrapped.__mobileDiagWrapped = true;
      window[name] = wrapped;
      addLog('info', `함수 감시 연결: ${name}`);
    };
    ['selectStartScenario','selectStartFaction','confirmStartSelectedFaction','startGame'].forEach(wrapGlobal);

    const summarizeStartButtons = (phase) => {
      const scenarioButtons = [...document.querySelectorAll('.scenario-pick-btn')];
      const factionButtons = [...document.querySelectorAll('.faction-select-btn[data-faction]')];
      const confirm = document.getElementById('btn-confirm-start');
      addLog('info', `${phase}: 시나리오 버튼 ${scenarioButtons.length}개, 군주 버튼 ${factionButtons.length}개, 시작 버튼 ${confirm ? '있음' : '없음'}`);
      scenarioButtons.concat(factionButtons, confirm ? [confirm] : []).forEach(btn => {
        addLog('info', `버튼 상태 ${btn.id}: onclick=${btn.getAttribute('onclick') || '없음'}, 직접바인딩=${btn.dataset.startFlowBound || '아니오'}, 비활성=${btn.disabled}, 표시=${!!(btn.offsetWidth || btn.offsetHeight || btn.getClientRects().length)}`);
      });
    };
    document.addEventListener('click', (event) => {
      const btn = event.target && event.target.closest ? event.target.closest('#start-modal button, #guandu-side-picker button') : null;
      if (!btn) return;
      addLog('info', `클릭 감지(capture): ${btn.id || '(id 없음)'} / ${(btn.textContent || '').trim().replace(/\s+/g,' ').slice(0,100)}`);
      setTimeout(() => {
        addLog('info', `클릭 후 상태: ${btn.id || '(id 없음)'}, defaultPrevented=${event.defaultPrevented}, 선택시나리오=${window.selectedScenarioId || '전역값 없음'}, 선택군주=${btn.dataset.faction || '해당없음'}, 설명=${(document.getElementById('scenario-description')?.textContent || '').trim().slice(0,100)}, 시작문구=${(document.getElementById('btn-confirm-start')?.textContent || '').trim().slice(0,100)}`);
      }, 0);
    }, true);

    function runStartScreenDiagnostics() {
      addLog('info', '========== 시작 화면 사전 점검 시작 ==========');
      const check = (label, ok, detail='') => addLog(ok ? 'info' : 'error', (ok ? '정상: ' : '점검 필요: ') + label + (detail ? ' / ' + detail : ''));
      const scenarioMeta = window.__GAME_SCENARIO_META || {};
      const factionMeta = window.__GAME_FACTIONS_META || {};
      const scenarioButtons = [...document.querySelectorAll('.scenario-pick-btn')];
      const factionButtons = [...document.querySelectorAll('.faction-select-btn[data-faction]')];
      const visibleFactions = factionButtons.filter(btn => !btn.classList.contains('hidden'));
      const confirm = document.getElementById('btn-confirm-start');
      const selectedScenario = window.selectedScenarioId || '';
      const selectedFaction = window.__selectedStartFaction || '';
      const selectedScenarioMeta = scenarioMeta[selectedScenario];
      const selectedFactionMeta = factionMeta[selectedFaction];
      const description = (document.getElementById('scenario-description')?.textContent || '').trim();
      check('시작 화면 표시', isStartScreenVisible(), 'start-modal');
      check('게임 메타데이터 초기화', window.__GAME_METADATA_READY === true, 'metadata ready=' + String(window.__GAME_METADATA_READY));
      check('시나리오 버튼 구성', scenarioButtons.length === 4, scenarioButtons.length + '개 감지');
      check('시나리오 메타데이터', ['warlords','guandu','redcliffs','three'].every(id => !!scenarioMeta[id]), '4개 시나리오 확인');
      check('선택 시나리오 유효성', !!selectedScenarioMeta, selectedScenario || '선택값 없음');
      check('시나리오 설명 표시', !!(selectedScenarioMeta && description.includes(selectedScenarioMeta.name)), description.slice(0,80) || '설명 없음');
      check('군주 버튼 구성', visibleFactions.length === (selectedScenario === 'guandu' ? 4 : 3), visibleFactions.length + '개 표시');
      check('선택 군주 메타데이터', !!selectedFactionMeta, selectedFaction || '선택값 없음');
      const confirmText = (confirm?.textContent || '').trim();
      const confirmMatches = !!(confirm && selectedFactionMeta && confirmText.includes(selectedFactionMeta.name) && confirmText.includes(selectedFactionMeta.lord) && confirm.dataset.selectedFaction === selectedFaction);
      check('시작 버튼 문구/선택 군주 일치', confirmMatches, confirmText.slice(0,100));
      const unbound = scenarioButtons.concat(factionButtons, confirm ? [confirm] : []).filter(btn => btn.dataset.startFlowBound !== '1' && !btn.getAttribute('onclick'));
      check('시작 화면 버튼 이벤트 연결', unbound.length === 0, unbound.length ? unbound.map(btn => btn.id || btn.dataset.faction || '이름 없는 버튼').join(', ') : '모든 버튼 연결 확인');
      scenarioButtons.forEach(btn => check('시나리오 선택 상태 ' + btn.id, btn.getAttribute('aria-pressed') === String(btn.id === 'scenario-' + selectedScenario), 'aria-pressed=' + btn.getAttribute('aria-pressed')));
      addLog('info', '========== 시작 화면 사전 점검 완료 ==========');
    }
    window.runStartScreenDiagnostics = runStartScreenDiagnostics;

    const updateDeviceInfo = () => {
      const w = window.innerWidth || document.documentElement.clientWidth;
      const h = window.innerHeight || document.documentElement.clientHeight;
      document.getElementById('md-size').textContent = `${w} × ${h} CSS px`;
      document.getElementById('md-dpr').textContent = `${window.devicePixelRatio || 1}x`;
      document.getElementById('md-orientation').textContent = w >= h ? '가로' : '세로';
      document.getElementById('md-browser').textContent = navigator.userAgent || '정보 없음';
    };
    const updateStatus = () => {
      const map = document.getElementById('map-viewport');
      const shell = document.getElementById('app-shell');
      const ready = !!(map && shell && document.body);
      document.getElementById('md-status').textContent = ready ? '화면 DOM 구성 완료' : '화면 구성 확인 중';
      return ready;
    };
    const startButton = document.getElementById('start-diagnostics-open');
    const startModal = document.getElementById('start-modal');
    const isStartScreenVisible = () => !!(startModal && !startModal.classList.contains('hidden') && getComputedStyle(startModal).display !== 'none');
    const syncDiagnosticsAccess = (open) => {
      const onStartScreen = isStartScreenVisible();
      if (startButton) startButton.style.display = onStartScreen ? 'flex' : 'none';
      const inSaveModal = !!(
        saveModalBackdrop &&
        !saveModalBackdrop.classList.contains('hidden') &&
        saveModalTitle &&
        saveModalTitle.textContent.includes('천하 전황 저장')
      );
      // 시작 화면은 전용 버튼을 사용하고, 인게임 진단 버튼은 저장/불러오기 팝업 안에서만 표시한다.
      toggle.style.setProperty('display', (!onStartScreen && inSaveModal && !open) ? 'block' : 'none', 'important');
    };
    const setOpen = (open) => {
      panel.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? '🛠 진단 닫기' : '🛠 진단 열기';
      syncDiagnosticsAccess(open);
      if (open) {
        const scrollArea = document.getElementById('md-scroll-area');
        if (scrollArea) scrollArea.scrollTop = 0;
      }
    };
    toggle.addEventListener('click', () => setOpen(!panel.classList.contains('open')));
    if (startButton) startButton.addEventListener('click', () => {
      setOpen(true);
      runStartScreenDiagnostics();
    });
    document.getElementById('md-run-start-check').addEventListener('click', runStartScreenDiagnostics);
    document.getElementById('md-close').addEventListener('click', () => setOpen(false));
    if (startModal && typeof MutationObserver === 'function') {
      new MutationObserver(() => syncDiagnosticsAccess(panel.classList.contains('open')))
        .observe(startModal, {attributes:true,attributeFilter:['class','style']});
    }

    // 게임 화면의 진단 버튼은 저장/불러오기 팝업 안에 배치한다.
    const saveModalBackdrop = document.getElementById('modal-backdrop');
    const saveModalTitle = document.getElementById('modal-title');
    const saveModalFooter = document.getElementById('modal-footer');
    const syncSaveModalPlacement = () => {
      const isSaveModalOpen = !!(
        saveModalBackdrop &&
        !saveModalBackdrop.classList.contains('hidden') &&
        saveModalTitle &&
        saveModalTitle.textContent.includes('천하 전황 저장')
      );
      if (isSaveModalOpen && saveModalFooter) {
        if (toggle.parentElement !== saveModalFooter) saveModalFooter.appendChild(toggle);
        toggle.classList.add('md-in-save-modal');
        // 공통 CSS의 fixed 위치를 해제해 모달 하단 버튼 영역에 자연스럽게 배치한다.
        toggle.style.setProperty('position', 'static', 'important');
        toggle.style.setProperty('inset', 'auto', 'important');
        toggle.style.setProperty('right', 'auto', 'important');
        toggle.style.setProperty('bottom', 'auto', 'important');
        toggle.style.setProperty('z-index', 'auto', 'important');
        toggle.style.setProperty('margin-right', 'auto', 'important');
        toggle.style.setProperty('display', panel.classList.contains('open') ? 'none' : 'block', 'important');
      } else {
        if (toggle.parentElement !== document.body) document.body.appendChild(toggle);
        toggle.classList.remove('md-in-save-modal');
        // 팝업을 닫으면 버튼을 본래 위치/스타일로 복구하되, 인게임에서는 표시하지 않는다.
        ['position','inset','right','bottom','z-index','margin-right'].forEach(prop => toggle.style.removeProperty(prop));
        syncDiagnosticsAccess(panel.classList.contains('open'));
      }
    };
    if (saveModalBackdrop && typeof MutationObserver === 'function') {
      // 팝업 바깥 요소의 상태만 감시한다. 하위 요소의 style까지 감시하면
      // syncSaveModalPlacement()가 toggle의 style을 갱신할 때 감시가 재호출되는 루프가 생긴다.
      new MutationObserver(syncSaveModalPlacement).observe(saveModalBackdrop, {
        attributes:true,
        attributeFilter:['class','style']
      });
      if (saveModalTitle) new MutationObserver(syncSaveModalPlacement).observe(saveModalTitle, {
        childList:true,
        subtree:true,
        characterData:true
      });
    }
    syncSaveModalPlacement();
    document.getElementById('md-clear').addEventListener('click', () => {
      entries.length = 0; errorCount = 0; logBox.textContent = '기록을 지웠습니다.';
      document.getElementById('md-error-count').textContent = '0건';
      document.getElementById('md-log-count').textContent = '0건';
      addLog('info', '사용자가 진단 기록을 초기화했습니다.');
    });
    document.getElementById('md-copy').addEventListener('click', async () => {
      const report = ['삼국지 천하쟁패 모바일 진단 보고서 v__APP_VERSION__', `시간: ${new Date().toISOString()}`, `화면: ${window.innerWidth}x${window.innerHeight}`, `DPR: ${window.devicePixelRatio || 1}`, `시나리오: ${window.selectedScenarioId || '미선택'}`, `군주: ${window.__selectedStartFaction || '미선택'}`, `메타데이터 준비: ${!!window.__GAME_METADATA_READY}`, `메타데이터 초기화 단계: ${window.__GAME_METADATA_INIT_TRACE ? window.__GAME_METADATA_INIT_TRACE.stage : '시작 지점 미도달'}`, `게임 초기화 단계: ${window.__GAME_BOOT_PHASE || '정보 없음'}`, `UA: ${navigator.userAgent}`, `오류: ${errorCount}건`, '', ...entries].join('\n');
      try {
        if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(report);
        else {
          const area = document.createElement('textarea'); area.value = report; area.style.position = 'fixed'; area.style.opacity = '0';
          document.body.appendChild(area); area.select();
          const copied = document.execCommand('copy'); area.remove();
          if (!copied) throw new Error('클립보드 복사를 지원하지 않는 브라우저입니다.');
        }
        addLog('info', '진단 보고서를 클립보드에 복사했습니다.');
      } catch (err) { addLog('error', `보고서 복사 실패: ${err && err.message ? err.message : err}`); }
    });
    window.addEventListener('error', (event) => {
      const msg = event.message || (event.target && event.target.src ? `리소스 로드 실패: ${event.target.src}` : '알 수 없는 브라우저 오류');
      const where = event.filename ? ` (${event.filename}:${event.lineno || 0}:${event.colno || 0})` : '';
      addLog('error', msg + where);
    }, true);
    window.addEventListener('unhandledrejection', (event) => {
      const reason = event.reason;
      addLog('error', `처리되지 않은 Promise 예외: ${reason && reason.stack ? reason.stack : reason && reason.message ? reason.message : String(reason)}`);
    });
    const originalConsoleError = console.error.bind(console);
    console.error = (...args) => {
      try { addLog('error', args.map(v => v && v.stack ? v.stack : typeof v === 'string' ? v : JSON.stringify(v)).join(' ')); } catch (_) { addLog('error', 'console.error 호출 감지'); }
      originalConsoleError(...args);
    };
    window.addEventListener('resize', updateDeviceInfo, {passive:true});
    window.addEventListener('orientationchange', () => setTimeout(updateDeviceInfo, 150), {passive:true});
    updateDeviceInfo();
    setOpen(false);
    syncDiagnosticsAccess(false);
    addLog('info', '모바일 진단 기능이 준비되었습니다. 시작 화면의 진단 버튼 또는 게임 화면 하단 버튼으로 열 수 있습니다.');
    addLog('info', `문서 준비 상태: ${document.readyState}, 시작 모달: ${!!document.getElementById('start-modal')}`);
    summarizeStartButtons('진단 초기 점검');
    if (updateStatus()) addLog('info', '게임 화면 기본 DOM을 확인했습니다.');
    else addLog('warn', '게임 화면 DOM이 아직 준비되지 않았습니다.');
    document.addEventListener('DOMContentLoaded', () => {
      if (updateStatus()) addLog('info', '문서 로딩이 완료되었습니다.');
      updateDeviceInfo();
      summarizeStartButtons('DOMContentLoaded 이후');
    }, {once:true});
    window.addEventListener('load', () => { updateStatus(); addLog('info', '브라우저 리소스 로딩 이벤트가 완료되었습니다.'); }, {once:true});
  })();
  