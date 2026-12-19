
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
      logBox.appendChild(line);
      while (logBox.children.length > 100) logBox.removeChild(logBox.firstChild);
      document.getElementById('md-error-count').textContent = `${errorCount}건`;
      document.getElementById('md-log-count').textContent = `${entries.length}건`;
    };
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
    const setOpen = (open) => {
      panel.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? '🛠 진단 닫기' : '🛠 진단';
    };
    toggle.addEventListener('click', () => setOpen(!panel.classList.contains('open')));
    document.getElementById('md-close').addEventListener('click', () => setOpen(false));
    document.getElementById('md-clear').addEventListener('click', () => {
      entries.length = 0; errorCount = 0; logBox.textContent = '기록을 지웠습니다.';
      document.getElementById('md-error-count').textContent = '0건';
      document.getElementById('md-log-count').textContent = '0건';
      addLog('info', '사용자가 진단 기록을 초기화했습니다.');
    });
    document.getElementById('md-copy').addEventListener('click', async () => {
      const report = ['삼국지 천하쟁패 모바일 진단 보고서 v__APP_VERSION__', `시간: ${new Date().toISOString()}`, `화면: ${window.innerWidth}x${window.innerHeight}`, `DPR: ${window.devicePixelRatio || 1}`, `UA: ${navigator.userAgent}`, `오류: ${errorCount}건`, '', ...entries].join('\n');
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
    addLog('info', '모바일 진단 패널이 시작되었습니다.');
    if (updateStatus()) addLog('info', '게임 화면 기본 DOM을 확인했습니다.');
    else addLog('warn', '게임 화면 DOM이 아직 준비되지 않았습니다.');
    document.addEventListener('DOMContentLoaded', () => {
      if (updateStatus()) addLog('info', '문서 로딩이 완료되었습니다.');
      updateDeviceInfo();
    }, {once:true});
    window.addEventListener('load', () => { updateStatus(); addLog('info', '브라우저 리소스 로딩 이벤트가 완료되었습니다.'); }, {once:true});
  })();
  