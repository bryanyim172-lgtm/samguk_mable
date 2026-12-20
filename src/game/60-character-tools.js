    // 군주 기본 스프라이트의 캐릭터 내부에 뚫린 투명 픽셀만 메워 배경 비침을 방지한다.
    // 이미지 바깥과 연결된 투명 배경은 그대로 보존하며, 유비·조조·손권 기본 스프라이트 모두에 적용하며 사용자 지정 이미지는 건드리지 않는다.
    const LORD_OPAQUE_SPRITE_CACHE = new Map();

    function repairLordSpriteOpacity(img) {
      if (!img || img.dataset.lordOpacityFixed === '1') return;
      const originalSrc = img.dataset.lordOriginalSrc || img.src;
      if (LORD_OPAQUE_SPRITE_CACHE.has(originalSrc)) {
        img.dataset.lordOpacityFixed = '1';
        img.src = LORD_OPAQUE_SPRITE_CACHE.get(originalSrc);
        return;
      }

      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;
      if (!width || !height) return;

      try {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);
        const image = ctx.getImageData(0, 0, width, height);
        const pixels = image.data;
        const count = width * height;
        const exterior = new Uint8Array(count);
        const queue = new Int32Array(count);
        let head = 0;
        let tail = 0;

        const addExterior = (index) => {
          if (!exterior[index] && pixels[index * 4 + 3] < 16) {
            exterior[index] = 1;
            queue[tail++] = index;
          }
        };

        // 가장자리에서 이어지는 투명 영역만 외부 배경으로 판정한다.
        for (let x = 0; x < width; x++) {
          addExterior(x);
          addExterior((height - 1) * width + x);
        }
        for (let y = 1; y < height - 1; y++) {
          addExterior(y * width);
          addExterior(y * width + width - 1);
        }

        while (head < tail) {
          const index = queue[head++];
          const x = index % width;
          const y = Math.floor(index / width);
          if (x > 0) addExterior(index - 1);
          if (x + 1 < width) addExterior(index + 1);
          if (y > 0) addExterior(index - width);
          if (y + 1 < height) addExterior(index + width);
        }

        // 외부와 연결되지 않은 내부 픽셀은 캐릭터의 일부로 보고 완전 불투명하게 만든다.
        let changed = false;
        for (let i = 0; i < count; i++) {
          const alphaIndex = i * 4 + 3;
          if (!exterior[i] && pixels[alphaIndex] !== 255) {
            pixels[alphaIndex] = 255;
            changed = true;
          }
        }

        if (!changed) {
          LORD_OPAQUE_SPRITE_CACHE.set(originalSrc, originalSrc);
          img.dataset.lordOpacityFixed = '1';
          img.dataset.lordOriginalSrc = originalSrc;
          return;
        }

        ctx.putImageData(image, 0, 0);
        const repairedSrc = canvas.toDataURL('image/png');
        LORD_OPAQUE_SPRITE_CACHE.set(originalSrc, repairedSrc);
        img.dataset.lordOriginalSrc = originalSrc;
        img.dataset.lordOpacityFixed = '1';
        img.src = repairedSrc;
      } catch (error) {
        // Canvas를 사용할 수 없는 환경에서는 원본 이미지를 유지한다.
        img.dataset.lordOpacityFixed = '1';
      }
    }

    // 인라인 img onload 핸들러에서 접근할 수 있도록 전역에 연결한다.
    window.repairLordSpriteOpacity = repairLordSpriteOpacity;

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
            <img src="${src}" alt="유비" onload="repairLordSpriteOpacity(this)" class="w-10 h-10 object-contain drop-shadow-[0_2px_1px_rgba(29,22,16,0.95)]" style="image-rendering:pixelated;">
          </div>
        `;
      }

      // 위나라(조조): 8프레임 보행 픽셀아트 스프라이트 (좌우 이동 방향 자동 전환)
      if (fKey === 'WEI' && !CUSTOM_3D_PIXEL_ASSETS.WEI) {
        const frames = WEI_CAOCAO_WALK_SPRITES[facing] || WEI_CAOCAO_WALK_SPRITES.right;
        const src = frames[frameIdx] || frames[0];
        return `
          <div class="relative w-10 h-10 flex items-center justify-center pointer-events-none z-20" style="transform:translateY(-100%)" title="위나라 · 조조 (${facing === 'left' ? '좌측 행군' : '우측 행군'})">
            <img src="${src}" alt="조조" onload="repairLordSpriteOpacity(this)" class="w-10 h-10 object-contain drop-shadow-[0_2px_1px_rgba(29,22,16,0.95)]" style="image-rendering:pixelated;">
          </div>
        `;
      }

      // 오나라(손권): 8프레임 보행 픽셀아트 스프라이트 (좌우 이동 방향 자동 전환)
      if (fKey === 'WU' && !CUSTOM_3D_PIXEL_ASSETS.WU) {
        const frames = WU_SUNQUAN_WALK_SPRITES[facing] || WU_SUNQUAN_WALK_SPRITES.right;
        const src = frames[frameIdx] || frames[0];
        return `
          <div class="relative w-10 h-10 flex items-center justify-center pointer-events-none z-20" style="transform:translateY(-100%)" title="오나라 · 손권 (${facing === 'left' ? '좌측 행군' : '우측 행군'})">
            <img src="${src}" alt="손권" onload="repairLordSpriteOpacity(this)" class="w-10 h-10 object-contain drop-shadow-[0_2px_1px_rgba(29,22,16,0.95)]" style="image-rendering:pixelated;">
          </div>
        `;
      }

      // 원소: 4x4 원본 시트에서 32x32 프레임 하나만 잘라 표시한다.
      if (fKey === 'YUANSHAO' && !CUSTOM_3D_PIXEL_ASSETS.YUANSHAO) {
        const frameColumn = frameIdx % 4;
        const frameRow = (facing === 'left' ? 2 : 0) + Math.floor(frameIdx / 4);
        const offsetX = -(frameColumn * 32);
        const offsetY = -(frameRow * 32);
        return `
          <div class="relative w-10 h-10 flex items-center justify-center pointer-events-none z-20" style="transform:translateY(-100%)" title="원소군 · 원소 (${facing === 'left' ? '좌측 행군' : '우측 행군'})">
            <div style="position:relative;width:40px;height:40px;overflow:hidden;flex:none;">
              <img src="${YUANSHAO_WALK_SPRITE_SHEET}" alt="원소" draggable="false" style="position:absolute;display:block;width:128px;height:128px;max-width:none;left:${offsetX}px;top:${offsetY}px;object-fit:fill;image-rendering:pixelated;">
            </div>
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

  