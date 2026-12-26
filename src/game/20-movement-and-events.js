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
      const faction = state.factions[factionKey];
      const facing = faction && faction.facing === 'left' ? 'left' : 'right';
      let img = getCharacterSprite(factionKey, frame);
      // 새 걷기 프레임이 로딩 중이면 이미 준비된 인접 프레임을 대신 그려 캐릭터가 사라지지 않게 한다.
      if (!img || !img.complete || !img.naturalWidth) {
        for (let offset = 1; offset <= 8; offset++) {
          const fallbackFrame = (frame - offset + 8) % 8;
          const fallback = characterSpriteCache[factionKey + '_' + facing + '_' + fallbackFrame];
          if (fallback && fallback.complete && fallback.naturalWidth) { img = fallback; break; }
        }
      }
      if (!img || !img.complete || !img.naturalWidth) return;
      const flip = faction && faction.facing === 'left' && CUSTOM_3D_PIXEL_ASSETS[factionKey];
      // 유비·조조·손권 기본 스프라이트의 표시 영역과 발바닥 기준을 통일한다.
      const drawWidth = 40;
      const drawHeight = 40;
      const left = x - drawWidth / 2;
      const top = y - drawHeight;
      ctx.save();
      ctx.globalAlpha = 1;
      if (factionKey === 'WU' && !CUSTOM_3D_PIXEL_ASSETS.WU) {
        ctx.filter = 'saturate(1.32) contrast(1.22)';
        ctx.shadowColor = 'rgba(34, 18, 12, 0.82)';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 1;
        ctx.shadowOffsetY = 1;
      }
      if (factionKey === 'YUANSHAO' && img.naturalWidth >= 160 && img.naturalHeight >= 160) {
        const column = frame % 4;
        const row = (facing === 'left' ? 2 : 0) + Math.floor(frame / 4);
        ctx.drawImage(img, column * 40, row * 40, 40, 40, left, top, drawWidth, drawHeight);
      } else if (flip) {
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
      const { grid, canvas, ctx, dpr } = layer;
      // 실제 backing store 전체를 초기화한 뒤 DPR 좌표계를 복원해 이전 프레임 잔상을 방지한다.
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      (state.scenarioId === 'guandu' ? ['SHU','WEI','WU','YUANSHAO'] : ['SHU','WEI','WU']).forEach(key => {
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
      // 행군 시작 시 8개 보행 프레임을 미리 요청한다. 로딩 중인 프레임은 준비된 프레임으로 대체 표시한다.
      for (let frame = 0; frame < 8; frame++) getCharacterSprite(factionKey, frame);
      const started = performance.now();
      const duration = Math.max(100, getStepDelay(390));
      const followCameraInLockstep = Boolean(state.cameraFollow);
      let previousX = a.x;
      let previousY = a.y;
      activeRoadMarch = { factionKey, fromIndex, toIndex, a, b, c, progress:0, frame:0, started, duration };
      let lastFrame = started;
      function tick(now) {
        if (!activeRoadMarch || activeRoadMarch.factionKey !== factionKey) { done(); return; }
        const m = activeRoadMarch;
        m.progress = Math.min(1, (now - m.started) / m.duration);
        if (now - lastFrame >= getStepDelay(105)) { m.frame = (m.frame + 1) % 8; lastFrame = now; }

        const t = m.progress;
        const q = 1 - t;
        const currentX = q*q*m.a.x + 2*q*t*m.c.x + t*t*m.b.x;
        const currentY = q*q*m.a.y + 2*q*t*m.c.y + t*t*m.b.y;

        // 군주 스프라이트의 실제 프레임 이동량만큼 카메라를 같은 프레임에 반대 방향으로 이동한다.
        // 별도의 추적 지연이나 도착 후 재중앙 이동 없이 군주가 화면에서 같은 자리를 유지한다.
        if (followCameraInLockstep) {
          cam.x -= (currentX - previousX) * cam.scale;
          cam.y -= (currentY - previousY) * cam.scale;
          applyCameraTransform(false, false);
        }
        previousX = currentX;
        previousY = currentY;

        renderCharacterCanvas();
        if (m.progress < 1) requestAnimationFrame(tick);
        else {
          activeRoadMarch = null;
          if (followCameraInLockstep) renderMinimap();
          // 위치 데이터 갱신은 done 콜백에서 수행한다. 갱신 전 renderAll()을 호출하면
          // 이전 타일 위치에 정지 캐릭터가 다시 그려져 잔상으로 남는다.
          done();
        }
      }
      requestAnimationFrame(tick);
    }

    function moveTokenStepByStep(factionKey, steps, offerRedHareBonus = false) {
      const movingFaction = state.factions[factionKey];
      if (!movingFaction || movingFaction.isNeutralLord || movingFaction.canMove === false) {
        if (movingFaction && movingFaction.isNeutralLord) {
          addLog(`🛡️ [중립 군주 수비] ${window.__GAME_FACTIONS_META[factionKey].lord}은(는) 자발적으로 행군하지 않습니다.`, 'text-[#0f766e] font-bold', factionKey);
        }
        return;
      }
      state.phase = 'MOVING';
      const f = state.factions[factionKey];
      const meta = window.__GAME_FACTIONS_META[factionKey];
      let remaining = steps;
      if (state.cameraFollow) centerCameraOnTile(f.pos, false);
      renderAll();

      function advanceOneStep(chosenEdge = null) {
        // 갈림길에서는 직전 거점으로 돌아가는 간선을 이동 후보에서 확실히 제외한다.
        // ID 그래프/호환 어댑터의 반환 상태와 관계없이 실제 이탈 후보를 한 번 더 검증한다.
        const adjacentEdges = getAllNeighbors(f.pos);
        const hasForwardAlternative = f.prevPos !== null && f.prevPos !== undefined
          && adjacentEdges.some(edge => edge.to !== f.prevPos);
        const edges = hasForwardAlternative
          ? adjacentEdges.filter(edge => edge.to !== f.prevPos)
          : getForwardEdges(f.pos, f.prevPos);
        let picked = chosenEdge && hasForwardAlternative && chosenEdge.to === f.prevPos
          ? null
          : chosenEdge;

        if (!picked) {
          if (edges.length > 1) {
            if (factionKey === state.playerFaction && f.stratagems.includes('compass') && isItemToggleOn('compass')) {
              state.phase = 'MODAL';
              renderAll();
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

        const fromCoord = getActiveTrackCoords()[f.pos];
        const toCoord = getActiveTrackCoords()[picked.to];
        if (fromCoord && toCoord) {
          if (toCoord.c < fromCoord.c) f.facing = 'left';
          else if (toCoord.c > fromCoord.c) f.facing = 'right';
        }
        f.isWalking = true;
        f.walkFrame = ((f.walkFrame || 0) + 1) % 8;
        const stepFrom = f.pos;
        SoundFX.step();
        animateFactionAlongRoad(factionKey, stepFrom, picked.to, () => {
          f.prevPos = stepFrom;
          f.pos = picked.to;
          // 행군 Canvas의 정지 렌더링 좌표를 새 위치로 즉시 동기화한다.
          renderCharacterCanvas();
          tryCollectPassByTax(factionKey, f.pos);
          remaining--;
          if (remaining <= 0) {
            f.isWalking = false;
            f.walkFrame = 0;
            renderAll();
            if (offerRedHareBonus) {
              openRedHareBonusModal(factionKey);
            } else {
              handleTileArrival(factionKey, f.pos);
            }
          } else {
            advanceOneStep(null);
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
        if (t.type === 'city' || t.cityApproach) {
          const c = getCityByTile(t);
          const ownerTag = c.owner ? `${window.__GAME_FACTIONS_META[c.owner].short}나라` : '중립';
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
        const c1 = getActiveTrackCoords()[currIdx] || { r: 12, c: 12 };
        const c2 = getActiveTrackCoords()[nextEdges[0].to] || { r: 12, c: 12 };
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
      // 저장 데이터/이전 버전 상태가 섞여도 중립 군주에게 턴이 넘어가지 않도록 방어한다.
      if (Array.isArray(state.turnOrder)) {
        state.turnOrder = state.turnOrder.filter(key => !isNeutralLordFaction(key));
        if (state.turnIndex >= state.turnOrder.length) state.turnIndex = 0;
      }
      cleanupActiveMiniGame();
      closeModal();
      state.phase = 'TURN_ENDING';

      if (checkVictoryOrElimination()) return;

      let monthlyGrowthReport = null;
      const currentKey = state.turnOrder[state.turnIndex];
      const currentF = state.factions[currentKey];
      const currentMeta = window.__GAME_FACTIONS_META[currentKey];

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
        if ((state.day - 1) % 30 === 0) {
          const ledger = state.monthlyGrowthLedger || createMonthlyGrowthLedger(Math.max(1, state.day - 30));
          monthlyGrowthReport = {
            startDay: ledger.startDay || Math.max(1, state.day - 30),
            endDay: state.day - 1,
            cityEntries: JSON.parse(JSON.stringify(ledger.cityEntries || {})),
            factionTotals: JSON.parse(JSON.stringify(ledger.factionTotals || {}))
          };
          state.monthlyGrowthLedger = createMonthlyGrowthLedger(state.day);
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
      const meta = window.__GAME_FACTIONS_META[activeKey];

      renderAll();
      centerCameraOnActive(false);

      if (monthlyGrowthReport) {
        state.phase = 'MODAL';
        playMonthlyGrowthPresentation(monthlyGrowthReport, activeKey);
        return;
      }
      continueActiveFactionTurn(activeKey);
    }

    function continueActiveFactionTurn(activeKey) {
      const activeF = state.factions[activeKey];
      const meta = window.__GAME_FACTIONS_META[activeKey];
      if (!activeF || !meta || activeF.eliminated) return;
      state.phase = 'TURN_ENDING';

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

      if (processPendingSurrenderOffers()) return;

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

    function createMonthlyGrowthLedger(startDay) {
      return { startDay: Number(startDay) || 1, cityEntries: {}, factionTotals: {} };
    }

    function playMonthlyGrowthPresentation(report, activeKey) {
      const entries = Object.values(report.cityEntries || {}).sort((a, b) => String(a.cityName).localeCompare(String(b.cityName), 'ko'));

      const showSummary = () => {
        const factionKeys = Array.from(new Set([...(state.turnOrder || []), ...Object.keys(state.factions || {})]))
          .filter(key => {
            const faction = state.factions[key];
            return faction && !isNeutralLordFaction(key) && !faction.isNeutralLord;
          });
        const cards = factionKeys.map(key => {
          const faction = state.factions[key];
          const meta = window.__GAME_FACTIONS_META[key] || { name: key, lord: '' };
          const cities = state.cities.filter(city => city.owner === key);
          const getCitySizeValue = city => {
            const footprint = Number(city.width || 0) * Number(city.height || 0);
            return footprint > 0 ? footprint : Number(city.span || 0);
          };
          const large = cities.filter(city => {
            const size = getCitySizeValue(city);
            return size >= 9 || (Number(city.width || 0) * Number(city.height || 0) === 0 && size === 3);
          }).length;
          const small = cities.filter(city => getCitySizeValue(city) > 0 && getCitySizeValue(city) <= 2).length;
          const medium = Math.max(0, cities.length - large - small);
          const totalGold = faction.gold + cities.reduce((sum, city) => sum + Number(city.gold || 0), 0);
          const totalTroops = faction.troops + cities.reduce((sum, city) => sum + Number(city.troops || 0), 0);
          const generalCount = getFactionGeneralCount(key);
          const delta = (report.factionTotals && report.factionTotals[key]) || {};
          const goldGain = Number(delta.gold || 0);
          const troopGain = Number(delta.troops || 0);
          const defeated = faction.eliminated;
          return '<section class="p-3 rounded-xl bg-[#fffdf8] border border-[#cbb99b] space-y-2">' +
            '<div class="flex items-center justify-between gap-2"><b class="text-sm text-[#2d2218]">' + meta.name + (meta.lord ? ' (' + meta.lord + ')' : '') + '</b>' +
            (defeated ? '<span class="text-[10px] font-black text-[#991b1b]">멸망</span>' : '') + '</div>' +
            '<div class="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">' +
            '<div class="flex justify-between"><span>보유 성</span><b>' + cities.length + '개</b></div>' +
            '<div class="flex justify-between"><span>장수</span><b>' + generalCount + '/10명</b></div>' +
            '<div class="flex justify-between"><span>총 금화</span><b class="text-[#9a6700]">' + totalGold.toLocaleString() + '냥</b></div>' +
            '<div class="flex justify-between"><span>총 병력</span><b class="text-[#166534]">' + totalTroops.toLocaleString() + '명</b></div>' +
            '<div class="flex justify-between"><span>정산 금화 증감</span><b class="text-[#9a6700]">+' + goldGain.toLocaleString() + '냥</b></div>' +
            '<div class="flex justify-between"><span>정산 병력 증감</span><b class="text-[#166534]">+' + troopGain.toLocaleString() + '명</b></div>' +
            '</div><div class="border-t border-[#e5d8bf] pt-1.5 flex justify-between text-[10px] text-[#6b5b4b]">' +
            '<span>대성 ' + large + '</span><span>중성 ' + medium + '</span><span>소성 ' + small + '</span></div></section>';
        }).join('');

        openModal('📜 30일 성장 결산', '제' + report.startDay + '일 ~ 제' + report.endDay + '일 · 중립 군주 제외 세력 현황', 
          '<div class="space-y-2 max-h-[58vh] overflow-y-auto pr-1">' + (cards || '<p class="text-sm text-center">표시할 세력이 없습니다.</p>') + '</div>',
          [{ label: '확인', cls: 'imperial-seal-btn font-bold', action: () => { closeModal(); continueActiveFactionTurn(activeKey); } }]);
      };

      let cityTimer = null;
      const showCity = index => {
        if (cityTimer) { clearTimeout(cityTimer); cityTimer = null; }
        if (index >= entries.length) {
          showSummary();
          return;
        }
        const entry = entries[index];
        const meta = window.__GAME_FACTIONS_META[entry.ownerKey] || { name: '중립', lord: '중립' };
        const lordName = meta.lord || meta.name || '중립';
        const flagColors = { SHU:'#16a34a', WEI:'#2563eb', WU:'#dc2626' };
        const flagColor = flagColors[entry.ownerKey] || '#9ca3af';
        const heading = (index + 1) + '/' + entries.length;
        const levelUp = Number(entry.endLevel) > Number(entry.startLevel);
        const beforeHtml = '<div class="space-y-2">' +
          '<div class="text-center rounded-lg px-2 py-1.5 bg-[#30291f] text-[#f7e8c5] border border-[#9b7845]">' +
          '<div class="text-[10px] tracking-widest text-[#d8bd83]">MONTHLY GROWTH · ' + (index + 1) + ' / ' + entries.length + '</div>' +
          '<div class="flex items-center justify-center gap-2 text-base font-black font-royal">' +
          '<span aria-hidden="true" style="display:inline-block;color:' + flagColor + ';font-size:18px;line-height:1">⚑</span>' +
          '<span>' + entry.cityName + '</span><span class="text-xs text-[#d8bd83]">· ' + lordName + '</span></div></div>' +
          '<div class="grid grid-cols-2 gap-2 items-stretch">' +
          '<section class="min-w-0 p-2 rounded-xl bg-[#eee6d8] border border-[#cbb99b] space-y-2">' +
          '<div class="text-center text-xs font-black text-[#786550] border-b border-[#cbb99b] pb-1">변경 전</div>' +
          '<div class="rounded-lg bg-white/75 p-2 text-center"><div class="text-[10px] text-[#786550]">성 등급</div><b class="text-sm text-[#4b5563]">LV.' + entry.startLevel + '</b></div>' +
          '<div class="rounded-lg bg-white/75 p-2 text-center"><div class="text-[10px] text-[#786550]">💰 성 금고</div><b class="block text-[12px] text-[#7c5b19] break-words">' + Number(entry.startGold).toLocaleString() + '냥</b></div>' +
          '<div class="rounded-lg bg-white/75 p-2 text-center"><div class="text-[10px] text-[#786550]">⚔️ 주둔 병력</div><b class="block text-[12px] text-[#245b39] break-words">' + Number(entry.startTroops).toLocaleString() + '명</b></div></section>' +
          '<section id="monthly-growth-after" class="min-w-0 p-2 rounded-xl bg-[#fff4d2] border border-[#c5a059] space-y-2 opacity-0 transition-opacity duration-500">' +
          '<div class="text-center text-xs font-black text-[#8a5b13] border-b border-[#dfc27e] pb-1">변경 후</div>' +
          '<div class="rounded-lg bg-white/85 p-2 text-center"><div class="text-[10px] text-[#786550]">성 등급</div><b class="block text-sm text-[#9a6700]">LV.' + entry.endLevel + '</b>' +
          (levelUp ? '<span class="inline-block mt-0.5 text-[9px] font-black text-[#b45309] animate-pulse">★ 등급 상승!</span>' : '') + '</div>' +
          '<div class="rounded-lg bg-white/85 p-2 text-center"><div class="text-[10px] text-[#786550]">💰 성 금고</div><b class="block text-[12px] text-[#7c5b19] break-words">' + Number(entry.endGold).toLocaleString() + '냥</b><span class="block text-[10px] font-black text-[#166534]">+' + Number(entry.addedGold || 0).toLocaleString() + '냥</span></div>' +
          '<div class="rounded-lg bg-white/85 p-2 text-center"><div class="text-[10px] text-[#786550]">⚔️ 주둔 병력</div><b class="block text-[12px] text-[#245b39] break-words">' + Number(entry.endTroops).toLocaleString() + '명</b><span class="block text-[10px] font-black text-[#166534]">+' + Number(entry.addedTroops || 0).toLocaleString() + '명</span></div></section>' +
          '</div></div>';
        openModal('🌱 30일 성지 성장', heading, beforeHtml, [
          { label: '다음 성으로 스킵', cls: 'imperial-seal-btn font-bold', action: () => {
            if (cityTimer) { clearTimeout(cityTimer); cityTimer = null; }
            closeModal();
            showCity(index + 1);
          } }
        ]);
        cityTimer = setTimeout(() => {
          const afterPanel = document.getElementById('monthly-growth-after');
          if (afterPanel) { afterPanel.classList.remove('opacity-0'); afterPanel.classList.add('opacity-100'); }
          cityTimer = setTimeout(() => { cityTimer = null; showCity(index + 1); }, 2000);
        }, 1000);
      };

      if (entries.length === 0) showSummary();
      else showCity(0);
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
      if (!state.monthlyGrowthLedger || typeof state.monthlyGrowthLedger !== 'object') state.monthlyGrowthLedger = createMonthlyGrowthLedger(Math.max(1, state.day - 15));
      const monthlyLedger = state.monthlyGrowthLedger;
      addLog(`📜 <b>[${state.day - 1}일차 정기 결산]</b> 성지 규모·등급 성장률에 따라 병력과 금화가 증식하고 군주에게 배당금이 지급됩니다!`, 'text-[#b8862d] font-bold');

      const dividendByFaction = Object.keys(state.factions).reduce((acc, key) => { acc[key] = 0; return acc; }, { SHU: 0, WEI: 0, WU: 0 });

      state.cities.forEach(city => {
        if (!city.owner) return;
        const info = getCityGrowthInfo(city);
        const rate = info.totalRate / 100;
        const beforeGold = city.gold;
        const beforeTroops = city.troops;
        const beforeLevel = city.level;
        const ownerF = state.factions[city.owner];
        if (!ownerF || ownerF.eliminated) return;
        const sealMult = (ownerF.treasures.includes('t_seal') ? 1.3 : 1.0) + ((Array.isArray(ownerF.replicas) && ownerF.replicas.includes('r_seal') && Math.random() < 0.70) ? 0.18 : 0);

        const addTroops = Math.max(150, Math.round(city.troops * rate));
        const addGold = Math.max(150, Math.round((city.gold * rate + 250 * city.level) * sealMult));
        city.troops += addTroops;
        city.gold += addGold;
        recalcCityGrade(city);

        const cityEntry = monthlyLedger.cityEntries[city.id] || (monthlyLedger.cityEntries[city.id] = {
          cityId: city.id, cityName: city.name, ownerKey: city.owner, citySpan: city.span,
          startGold: beforeGold, startTroops: beforeTroops, startLevel: beforeLevel,
          endGold: city.gold, endTroops: city.troops, endLevel: city.level,
          addedGold: 0, addedTroops: 0
        });
        cityEntry.cityName = city.name;
        cityEntry.ownerKey = city.owner;
        cityEntry.citySpan = city.span;
        cityEntry.endGold = city.gold;
        cityEntry.endTroops = city.troops;
        cityEntry.endLevel = city.level;
        cityEntry.addedGold += addGold;
        cityEntry.addedTroops += addTroops;
        const factionGrowth = monthlyLedger.factionTotals[city.owner] || (monthlyLedger.factionTotals[city.owner] = { gold: 0, troops: 0 });
        factionGrowth.gold += addGold;
        factionGrowth.troops += addTroops;

        const dividend = Math.round(200 * city.level * sealMult);
        ownerF.gold += dividend;
        if (dividendByFaction[city.owner] === undefined) dividendByFaction[city.owner] = 0;
        dividendByFaction[city.owner] += dividend;
      });

      (state.scenarioId === 'guandu' ? ['SHU','WEI','WU','YUANSHAO'] : ['SHU','WEI','WU']).forEach(fKey => {
        const f = state.factions[fKey];
        if (f && !f.eliminated && dividendByFaction[fKey] > 0) {
          addLog(`💰 <b>[결산 배당]</b> ${window.__GAME_FACTIONS_META[fKey].name} 군주가 영지 결산 배당금 <b>+${dividendByFaction[fKey].toLocaleString()}냥</b>을 수령했습니다.`, 'text-[#b8862d]', fKey);
        }
      });
      Object.keys(dividendByFaction).forEach(fKey => {
        const dividend = Number(dividendByFaction[fKey] || 0);
        if (dividend <= 0) return;
        const factionGrowth = monthlyLedger.factionTotals[fKey] || (monthlyLedger.factionTotals[fKey] = { gold: 0, troops: 0 });
        factionGrowth.gold += dividend;
      });
      processGeneralLoyalty();
    }

    function processPendingSurrenderOffers() {
      if (!Array.isArray(state.pendingSurrenderQueue)) state.pendingSurrenderQueue = [];
      while (state.pendingSurrenderQueue.length > 0) {
        const offer = state.pendingSurrenderQueue[0];
        const gen = state.generals.find(g => g.id === offer.generalId);
        if (!gen || gen.hp <= 0 || gen.faction) {
          state.pendingSurrenderQueue.shift();
          continue;
        }

        while (offer.targetIndex < offer.targetKeys.length) {
          const targetKey = offer.targetKeys[offer.targetIndex];
          const targetFaction = state.factions[targetKey];
          if (!targetFaction || targetFaction.eliminated) {
            offer.targetIndex += 1;
            continue;
          }

          const currentCount = getFactionGeneralCount(targetKey);
          if (currentCount >= MAX_FACTION_GENERALS) {
            addLog(`🏮 <b>[정원 초과 · 재야 복귀]</b> ${window.__GAME_FACTIONS_META[targetKey]?.name || targetKey}는 휘하 장수 정원(${MAX_FACTION_GENERALS}명)을 모두 채워 ${gen.name}을(를) 받아들이지 못했습니다.`, 'text-[#786550]');
            offer.targetIndex += 1;
            continue;
          }

          if (targetKey === state.playerFaction) {
            const sourceName = window.__GAME_FACTIONS_META[offer.sourceKey]?.name || '이탈 세력';
            const targetName = window.__GAME_FACTIONS_META[targetKey]?.name || '플레이어 세력';
            const wasLord = Boolean(gen.isLord);
            const title = wasLord ? '군주의 투항' : '장수의 투항';
            const body = `
              <div class="flex items-center gap-3 p-3 rounded-xl bg-[#fffdf8] border border-[#c5a059]">
                <div class="shrink-0">${getGeneralPortraitSvg(gen)}</div>
                <div class="min-w-0">
                  <div class="font-black text-base text-[#2d2218]">${gen.name}</div>
                  <div class="text-xs text-[#786550]">${sourceName} 출신 · ${wasLord ? '패전 군주' : '휘하 장수'} · 무력 ${gen.str} · 지력 ${gen.int}</div>
                  <div class="text-xs text-[#166534] mt-1">현재 휘하 장수 ${getFactionGeneralCount(targetKey)}/${MAX_FACTION_GENERALS}</div>
                </div>
              </div>
              <p class="text-sm text-[#4a3f35] mt-3">${sourceName}의 ${wasLord ? '군주' : '장수'} ${gen.name}이(가) ${targetName}에 투항을 청했습니다. 받아들이시겠습니까?</p>`;
            state.phase = 'MODAL';
            openModal(title, '투항은 인물별로 개별 결정합니다.', body, [
              { label: '투항 수락', cls: 'imperial-seal-btn font-bold', action: () => {
                if (getFactionGeneralCount(targetKey) >= MAX_FACTION_GENERALS) {
                  gen.faction = null;
                  gen.isLord = false;
                  state.pendingSurrenderQueue.shift();
                  addLog(`🏮 <b>[정원 초과 · 재야 복귀]</b> ${gen.name}은(는) 투항 대기 중 정원이 가득 차 재야로 돌아갔습니다.`, 'text-[#786550]');
                } else {
                  gen.faction = targetKey;
                  gen.isLord = false;
                  gen.loyalty = Math.max(50, Number(gen.loyalty) || 80);
                  state.pendingSurrenderQueue.shift();
                  addLog(`🤝 <b>[투항 수락]</b> ${gen.name}이(가) ${window.__GAME_FACTIONS_META[targetKey].name}에 합류했습니다.`, 'text-[#166534] font-bold', targetKey);
                }
                closeModal();
                renderAll();
                autoSaveGame();
                resumeTurnAfterSurrenderQueue();
              }},
              { label: '거절', cls: 'bg-[#e7dcc4] text-[#3a2e23] font-bold', action: () => {
                offer.targetIndex += 1;
                addLog(`📜 <b>[투항 거절]</b> ${window.__GAME_FACTIONS_META[targetKey].name}가 ${gen.name}의 투항을 거절했습니다.`, 'text-[#786550]', targetKey);
                closeModal();
                resumeTurnAfterSurrenderQueue();
              }}
            ]);
            return true;
          }

          const accept = Math.random() < 0.55;
          if (accept) {
            gen.faction = targetKey;
            gen.isLord = false;
            gen.loyalty = Math.max(50, Number(gen.loyalty) || 80);
            state.pendingSurrenderQueue.shift();
            addLog(`🤝 <b>[AI 투항 수락]</b> ${gen.name}이(가) ${window.__GAME_FACTIONS_META[targetKey].name}에 합류했습니다.`, 'text-[#166534] font-bold', targetKey);
            break;
          }
          addLog(`📜 <b>[AI 투항 거절]</b> ${window.__GAME_FACTIONS_META[targetKey].name}가 ${gen.name}의 투항을 거절했습니다.`, 'text-[#786550]', targetKey);
          offer.targetIndex += 1;
        }

        if (state.pendingSurrenderQueue[0] === offer) {
          gen.faction = null;
          gen.isLord = false;
          state.pendingSurrenderQueue.shift();
          addLog(`🏮 <b>[재야 복귀]</b> ${gen.name}이(가) 받아주는 세력을 찾지 못해 재야로 돌아갔습니다.`, 'text-[#786550]');
        }
      }
      return false;
    }

    function resumeTurnAfterSurrenderQueue() {
      if (processPendingSurrenderOffers()) return;
      if (state.pendingSurrenderResumeEndTurn) {
        state.pendingSurrenderResumeEndTurn = false;
        endTurn();
        return;
      }
      const activeKey = state.turnOrder[state.turnIndex];
      const activeFaction = state.factions[activeKey];
      const activeMeta = window.__GAME_FACTIONS_META[activeKey];
      if (!activeFaction || activeFaction.eliminated || !activeMeta) return;
      state.phase = 'IDLE';
      renderAll();
      if (activeKey === state.playerFaction) {
        autoSaveGame();
        updateCenterStatus(`${activeMeta.name} (${activeMeta.lord}) 차례`, '주사위 2개를 굴리거나 보유 책략을 활용하십시오.');
      } else {
        updateCenterStatus(`${activeMeta.name} (${activeMeta.lord}) 작전 중`, '적군 군주가 행군 경로를 살피고 있습니다...');
        setTimeout(() => {
          if (state.phase === 'IDLE' && state.turnOrder[state.turnIndex] === activeKey) executeRollAndMove(activeKey);
        }, 850);
      }
    }

    function showGameOver(isVictory, message) {
      const modal = document.getElementById('gameover-modal');
      if (!modal || !modal.classList.contains('hidden')) return;
      const playerKey = state.playerFaction;
      const faction = state.factions[playerKey] || {};
      const ownedCities = state.cities.filter(city => city.owner === playerKey);
      const sizeOf = city => {
        const footprint = Number(city.width || 0) * Number(city.height || 0);
        return footprint > 0 ? footprint : Number(city.span || 0);
      };
      const isLarge = city => sizeOf(city) >= 9 || (Number(city.width || 0) * Number(city.height || 0) === 0 && sizeOf(city) === 3);
      const isSmall = city => sizeOf(city) > 0 && sizeOf(city) <= 2;
      const largeCities = ownedCities.filter(isLarge);
      const smallCities = ownedCities.filter(isSmall);
      const mediumCities = ownedCities.filter(city => !isLarge(city) && !isSmall(city));
      const totalGold = Number(faction.gold || 0) + ownedCities.reduce((sum, city) => sum + Number(city.gold || 0), 0);
      const totalTroops = Number(faction.troops || 0) + ownedCities.reduce((sum, city) => sum + Number(city.troops || 0), 0);
      const generals = state.generals.filter(gen => gen.faction === playerKey).sort((a, b) => (Number(b.level) || 1) - (Number(a.level) || 1) || String(a.name).localeCompare(String(b.name), 'ko'));
      const cityRows = (cities) => cities.slice().sort((a, b) => (Number(b.level) || 1) - (Number(a.level) || 1) || String(a.name).localeCompare(String(b.name), 'ko'))
        .map(city => '<span class="gameover-city-chip">' + escapeResultText(city.name) + ' <b>★' + Math.max(1, Number(city.level) || 1) + '</b></span>').join('');
      const generalsHtml = generals.length
        ? generals.map(gen => '<div class="gameover-general-row"><span class="min-w-0 truncate">' + escapeResultText(gen.name) + '</span><b>Lv.' + Math.max(1, Number(gen.level) || 1) + '</b><span class="gameover-duel-record">⚔ ' + (Number(gen.duelWins) || 0) + '승 ' + (Number(gen.duelLosses) || 0) + '패</span></div>').join('')
        : '<div class="text-center text-[11px] text-[#786550] py-2">기록된 장수가 없습니다.</div>';
      const citySection = (label, cities, color) => '<section class="gameover-stat-panel"><div class="gameover-section-title"><span>' + label + '</span><b>' + cities.length + '성</b></div><div class="gameover-city-list">' + (cityRows(cities) || '<span class="text-[10px] text-[#9b8b76]">없음</span>') + '</div></section>';
      const details = document.getElementById('gameover-details');
      if (details) {
        details.innerHTML =
          '<div class="gameover-total-grid">' +
            '<div class="gameover-total-card"><span>총 보유 금화</span><b>💰 ' + totalGold.toLocaleString() + '냥</b></div>' +
            '<div class="gameover-total-card"><span>총 병력</span><b>⚔ ' + totalTroops.toLocaleString() + '명</b></div>' +
            '<div class="gameover-total-card"><span>장수</span><b>👥 ' + generals.length + '명</b></div>' +
            '<div class="gameover-total-card"><span>점령 성지</span><b>🏯 ' + ownedCities.length + ' / ' + state.cities.length + '</b></div>' +
          '</div>' +
          '<div class="gameover-section-heading">🏯 천하 영토 기록</div>' +
          citySection('대성', largeCities, 'gold') +
          citySection('중성', mediumCities, 'blue') +
          citySection('소성', smallCities, 'green') +
          '<div class="gameover-section-heading">⚔ 장수 무훈록</div>' +
          '<section class="gameover-stat-panel"><div class="gameover-general-list">' + generalsHtml + '</div></section>';
      }
      const badge = document.getElementById('gameover-badge');
      const title = document.getElementById('gameover-title');
      const desc = document.getElementById('gameover-desc');
      if (badge) badge.textContent = isVictory ? '🏆 천하통일 · 승전 기록' : '📜 전쟁 종결 · 패전 기록';
      if (title) title.textContent = isVictory ? '천하를 평정하였습니다!' : '전쟁이 끝났습니다.';
      if (desc) desc.textContent = message || (isVictory ? '천하통일의 대업을 달성했습니다.' : '이번 원정은 여기서 마무리됩니다.');
      state.phase = 'GAMEOVER';
      modal.classList.remove('hidden');
      modal.setAttribute('aria-hidden', 'false');
      if (typeof SoundFX !== 'undefined' && isVictory) SoundFX.win();
    }

    function escapeResultText(value) {
      return String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
    }

    function checkVictoryOrElimination() {
      // 이동 세력은 군주 개인의 패배만으로 멸망하지 않습니다.
      // 세력에 생존 장수가 한 명도 남지 않았을 때만 기존 멸망 처리를 적용합니다.
      const activeFactionKeys = state.scenarioId === 'guandu' ? ['SHU','WEI','WU','YUANSHAO'] : ['SHU','WEI','WU'];
      activeFactionKeys.forEach(fKey => {
        const f = state.factions[fKey];
        if (!f || f.eliminated) return;
        const aliveGenerals = state.generals.filter(g => g.faction === fKey && g.hp > 0);
        if (aliveGenerals.length > 0) return;
        f.eliminated = true;
        state.roundCompletedFactions.delete(fKey);
        state.cities.forEach(c => { if (c.owner === fKey) c.owner = null; });
        addLog(`💀 <b>[세력 멸망]</b> ${window.__GAME_FACTIONS_META[fKey].name}에 생존 장수가 없어 세력이 멸망했습니다.`, 'text-[#991b1b] font-bold', fKey);
      });

      const pF = state.factions[state.playerFaction];
      if (pF && pF.eliminated) {
        showGameOver(false, '휘하 장수를 모두 잃어 패배하였습니다. 다시 도전하여 천하를 통일하십시오.');
        return true;
      }

      const aliveFactions = activeFactionKeys.filter(k => state.factions[k] && !state.factions[k].eliminated);
      if (state.scenarioId === 'guandu') {
        const hostileAlive = aliveFactions.filter(k => !areFactionsAllied(state.playerFaction, k));
        if (hostileAlive.length === 0) {
          showGameOver(true, `${state.day}일 만에 동맹 진영과 함께 적 진영을 모두 평정하고 관도대전의 승리를 거두었습니다!`);
          return true;
        }
      } else if (aliveFactions.length === 1 && aliveFactions[0] === state.playerFaction) {
        showGameOver(true, `${state.day}일 만에 위·촉·오 삼국을 평정하고 천하통일의 대업을 달성하였습니다!`);
        return true;
      }

      const playerCityCount = state.cities.filter(c => c.owner === state.playerFaction).length;
      if (playerCityCount === state.cities.length) {
        showGameOver(true, `${state.day}일 만에 중원의 모든 ${state.cities.length}개 성지를 석권하여 천하를 통일하였습니다!`);
        return true;
      }
      return false;
    }

    /* ============================================================================
       9. 타일 도착 이벤트 분기 (가도 14%/24% 돌발 이벤트 + 5종 미니게임 / 성지 / 특수시설)
       ============================================================================ */
    function handleCityApproachArrival(factionKey, city, tileIdx) {
      if (!city) return;
      const tile = state.tiles[tileIdx];
      const isPlayer = factionKey === state.playerFaction;
      if (city.owner === factionKey) tryApplyCityVisitHeal(factionKey, tileIdx);
      if (!city.owner) {
        if (isPlayer) openNeutralCityModal(city, tile);
        else handleAINeutralCity(factionKey, city);
      } else if (city.owner === factionKey) {
        if (isPlayer) openFriendlyCityModal(city, tile);
        else handleAIFriendlyCity(factionKey, city);
      } else if (areFactionsAllied(factionKey, city.owner)) {
        if (isPlayer) openAlliedCityTransitModal(city, tile);
        else {
          addLog(`🤝 <b>[동맹 통행]</b> ${window.__GAME_FACTIONS_META[factionKey].name}가 동맹군 ${window.__GAME_FACTIONS_META[city.owner].name}의 [${city.name}]을(를) 통행료 없이 통과했습니다.`, 'text-[#1e40af] font-bold', factionKey);
          setTimeout(() => endTurn(), getStepDelay(450));
        }
      } else {
        if (isPlayer) openEnemyCityModal(city, tile);
        else handleAIEnemyCity(factionKey, city);
      }
    }

    function handleTileArrival(factionKey, tileIdx) {
      const tile = state.tiles[tileIdx];
      const f = state.factions[factionKey];
      const meta = window.__GAME_FACTIONS_META[factionKey];
      const isPlayer = (factionKey === state.playerFaction);

      if (tile.type === 'road') {
        if (tile.eventOwner && tile.eventOwner.type === 'city' && tile.cityId) {
          handleCityApproachArrival(factionKey, getCityByTile(tile), tileIdx);
          return;
        }
        if (tile.roadOwner === factionKey) {
          const supplyGold = Math.max(150, Math.round(220 * getWorldEconomyMetrics().growthScale));
          f.gold += supplyGold;
          spawnFloatingEffect(tileIdx, `연도 보급 +${supplyGold.toLocaleString()}냥`, 'gold');
          addLog(`🚩 <b>[아군 연도 보급]</b> ${meta.name} 영토 회랑(${tileIdx + 1}번)에서 현지 군량 보급 <b>+${supplyGold.toLocaleString()}냥</b>을 지원받았습니다!`, `${meta.text} font-bold`, factionKey);
        } else if (tile.roadOwner && tile.roadOwner !== factionKey && !areFactionsAllied(factionKey, tile.roadOwner)) {
          const ownerMeta = window.__GAME_FACTIONS_META[tile.roadOwner];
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
        handleCityApproachArrival(factionKey, getCityByTile(tile), tileIdx);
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
      const meta = window.__GAME_FACTIONS_META[factionKey];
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
      const meta = window.__GAME_FACTIONS_META[factionKey];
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
