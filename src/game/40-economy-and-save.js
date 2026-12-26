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
        const ownedCounts = pF.weapons.reduce((counts, id) => {
          counts[id] = (counts[id] || 0) + 1;
          return counts;
        }, {});
        const ownedHtml = Object.keys(ownedCounts).map(id => {
          const w = WEAPON_CATALOG.find(item => item.id === id);
          if (!w) return '';
          const sellPrice = Math.floor(w.cost * 0.5);
          return `
            <div class="p-2.5 rounded-xl bg-[#fffdf8] border border-[#cbb99b] flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                ${getWeaponIconHtml(w.id, 'w-5 h-5')}
                <div class="min-w-0">
                  <div class="text-xs font-black text-[#3a2e23]">${w.name} <span class="text-[10px] text-[#6b5b4b]">보유 ${ownedCounts[id]}개</span></div>
                  <div class="text-[10px] text-[#6b5b4b]">판매 대금 ${sellPrice.toLocaleString()}냥 · 구매가의 50%</div>
                </div>
              </div>
              <button type="button" onclick="sellWeapon('${w.id}')" class="px-3 py-2 rounded-lg text-xs font-black shrink-0 bg-[#166534] hover:bg-[#14532d] text-white">1개 판매</button>
            </div>
          `;
        }).join('');
        openModal('무기점 · 병기 거래', '무기를 구매하거나 무기고에 보관된 무기를 구매가의 50%에 판매할 수 있습니다. 장착 중인 무기는 먼저 해제해 주세요.', `
          <div class="space-y-3">
            <section class="space-y-2"><div class="text-xs font-black text-[#92400e]">🗡️ 무기 구매</div>${html}</section>
            <section class="space-y-2 border-t border-[#cbb99b] pt-3"><div class="text-xs font-black text-[#166534]">💰 보유 무기 판매</div>${ownedHtml || '<div class="text-xs text-[#6b5b4b] text-center py-3">판매할 수 있는 보관 무기가 없습니다.</div>'}</section>
          </div>
        `, [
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
        const rosterCount = getFactionGeneralCount(pKey);
        const rosterFull = rosterCount >= MAX_FACTION_GENERALS;

        const freeHtml = freePool.length > 0 ? freePool.map(fg => {
          const cost = 2500 + Math.max(0, (Math.max(fg.str, fg.int) - 85) * 80);
          const ok = pF.gold >= cost && !rosterFull;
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
                ${rosterFull ? '정원 초과' : `등용 (${cost.toLocaleString()}냥)`}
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
              <div class="font-black text-[#b8862d] text-xs">전역 유일 재야 명장 목록 · 휘하 장수 ${rosterCount}/${MAX_FACTION_GENERALS}</div>
              ${rosterFull ? '<div class="text-[11px] text-[#991b1b] bg-[#fef2f2] rounded-lg p-2">휘하 장수 정원이 가득 차 더 이상 등용할 수 없습니다.</div>' : ''}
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
          const holderBadge = origHolder ? ` · 원본:${window.__GAME_FACTIONS_META[origHolder].short}` : ' · 원본미출현';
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
      } else {
        openModal(
          '일반 가도',
          '현재 사용할 수 없는 특수 시설 기록입니다. 행군을 계속합니다.',
          '<div class="p-3 rounded-xl bg-[#f6efe2] border border-[#cbb99b] text-sm text-[#5c4d3c]">이 장소에는 현재 별도 이벤트가 없습니다.</div>',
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

    function sellWeapon(weaponId) {
      const pF = state.factions[state.playerFaction];
      const w = WEAPON_CATALOG.find(item => item.id === weaponId);
      const inventoryIndex = pF.weapons.indexOf(weaponId);
      if (!w || inventoryIndex === -1) return;
      const sellPrice = Math.floor(w.cost * 0.5);
      pF.weapons.splice(inventoryIndex, 1);
      pF.gold += sellPrice;
      SoundFX.coin();
      addLog(`💰 <b>[무기 판매]</b> ${w.name} 1개를 무기점에 판매해 ${sellPrice.toLocaleString()}냥을 받았습니다. (구매가의 50%)`, 'text-[#166534] font-bold', state.playerFaction);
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

    const MAX_FACTION_GENERALS = 10;

    function getFactionGeneralCount(factionKey) {
      return state.generals.filter(g => g.faction === factionKey && g.hp > 0 && !g.isLord).length;
    }

    function recruitFreeGeneral(genId, cost) {
      const pF = state.factions[state.playerFaction];
      const gen = state.generals.find(g => g.id === genId && g.faction === null);
      if (!pF || !gen || pF.gold < cost || getFactionGeneralCount(state.playerFaction) >= MAX_FACTION_GENERALS) return;
      pF.gold -= cost;
      gen.faction = state.playerFaction;
      SoundFX.win();
      addLog(`🎉 천하의 명장 <b>[${gen.name}]</b>을(를) 휘하로 등용했습니다!`, 'text-[#b8862d] font-bold', state.playerFaction);
      renderAll();
      openFacilityModal(state.tiles[pF.pos]);
    }

    function dismissGeneral(genId) {
      const pKey = state.playerFaction;
      const pF = state.factions[pKey];
      const gen = state.generals.find(g => g.id === genId && g.faction === pKey && g.hp > 0 && !g.isLord);
      if (!pF || !gen || state.phase !== 'IDLE' || state.turnOrder[state.turnIndex] !== pKey) return;
      openModal(
        '장수 해고 확인',
        `정말 ${gen.name} 장수를 휘하에서 내보내겠습니까? 해고된 장수는 재야장수로 돌아갑니다.`,
        '<div class="text-sm text-[#5c4d3c]">장착 중인 무기는 무기고로 반환됩니다.</div>',
        [
          { label: '해고', cls: 'bg-[#991b1b] hover:bg-[#7f1d1d] text-white font-bold', action: () => {
            if (gen.weapon) { pF.weapons.push(gen.weapon); gen.weapon = null; }
            gen.faction = null;
            gen.loyalty = 80;
            addLog(`📜 <b>[장수 해고]</b> ${gen.name} 장수가 휘하를 떠나 재야로 돌아갔습니다.`, 'text-[#991b1b] font-bold', pKey);
            closeModal();
            renderAll();
            openManageModal('generals');
          }},
          { label: '취소', cls: 'bg-[#e7dcc4] text-[#2d2218] font-bold', action: () => closeModal() }
        ]
      );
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
              ${weaponCtrl || (canSwapWeapon && !g.isLord) ? `<div class="pt-1 flex flex-wrap gap-1">${weaponCtrl}${!g.isLord ? `<button type="button" onclick="dismissGeneral('${g.id}')" class="px-2 py-1 rounded bg-[#fee2e2] hover:bg-[#fecaca] text-[#991b1b] border border-[#991b1b]/40 text-[10px] font-bold">해고</button>` : ''}</div>` : ''}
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
            statusBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-black bg-[#786550] text-white">${window.__GAME_FACTIONS_META[holder].name} 보유</span>`;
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

      openModal('장수 · 책략 · 보물 · 영지', `${window.__GAME_FACTIONS_META[pKey].name} 전력 및 천하 기보 현황`, tabBar + contentHtml, [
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
      const meta = window.__GAME_FACTIONS_META[aiKey];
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
      const meta = window.__GAME_FACTIONS_META[aiKey];
      const minGarrison = city.isCapital ? 4500 : 2200;

      if (f.troops < 3500 && city.troops > minGarrison) {
        const take = Math.min(city.troops - minGarrison, 4000 - f.troops);
        if (take > 0) {
          city.troops -= take;
          f.troops += take;
          recalcCityGrade(city);
          addLog(`🏰 ${meta.name}가 [${city.name}]에서 병력 ${take.toLocaleString()}명을 본대로 징발했습니다. (성 주둔 ${city.troops.toLocaleString()}명 · ★${city.level})`, 'text-[#3a2e23]', aiKey);
        }
      } else if (f.troops > 6500 && city.troops < minGarrison) {
        const give = Math.min(f.troops - 5000, minGarrison - city.troops);
        if (give > 0) {
          f.troops -= give;
          city.troops += give;
          recalcCityGrade(city);
          addLog(`🏰 ${meta.name}가 [${city.name}]에 수비병 ${give.toLocaleString()}명을 배치했습니다. (성 주둔 ${city.troops.toLocaleString()}명 · ★${city.level})`, 'text-[#3a2e23]', aiKey);
        }
      }

      if (city.gold > 1500) {
        const collect = city.gold - 1000;
        city.gold -= collect;
        f.gold += collect;
        recalcCityGrade(city);
        addLog(`🪙 <b>[성 금고 징수]</b> ${meta.name}가 [${city.name}]에서 ${collect.toLocaleString()}냥을 징수했습니다. (성 금고 잔액 ${city.gold.toLocaleString()}냥 · ★${city.level})`, 'text-[#b8862d] font-bold', aiKey);
      }
      setTimeout(() => endTurn(), getStepDelay(650));
    }

    function handleAIEnemyCity(aiKey, city) {
      if (areFactionsAllied(aiKey, city && city.owner)) {
        addLog(`🤝 <b>[동맹 통행]</b> ${window.__GAME_FACTIONS_META[aiKey].name}가 동맹군 ${window.__GAME_FACTIONS_META[city.owner].name}의 [${city.name}]을(를) 무료 통과했습니다.`, 'text-[#1e40af] font-bold', aiKey);
        setTimeout(() => endTurn(), getStepDelay(450));
        return;
      }
      const aiF = state.factions[aiKey];
      const defKey = city.owner;
      const aiMeta = window.__GAME_FACTIONS_META[aiKey];
      const toll = calculateToll(city);

      const plotCandidates = ['beauty', 'chain', 'ambush', 'plot', 'steal'];
      for (const pid of plotCandidates) {
        const idx = aiF.stratagems.indexOf(pid);
        if (idx !== -1) {
          aiF.stratagems.splice(idx, 1);
          const playerDefending = defKey === state.playerFaction;
          if (playerDefending) {
            openPlayerStratagemDefenseModal(aiKey, pid, city);
            return;
          }
          resolveStratagemExecution(aiKey, defKey, pid, city);
          break;
        }
      }

      continueAIEnemyCityAfterPlot(aiKey, city);
    }

    function openPlayerStratagemDefenseModal(aiKey, stratId, city) {
      const playerKey = state.playerFaction;
      const playerFaction = state.factions[playerKey];
      const aiMeta = window.__GAME_FACTIONS_META[aiKey];
      const item = STRATAGEM_CATALOG.find(s => s.id === stratId);
      const counterIdx = isItemToggleOn('counter') ? playerFaction.stratagems.indexOf('counter') : -1;
      const reflectIdx = isItemToggleOn('reflect') ? playerFaction.stratagems.indexOf('reflect') : -1;
      const options = [];
      if (counterIdx !== -1) options.push({
        label: '🛡️ 간파의 진 사용',
        cls: 'bg-[#dbeafe] hover:bg-[#bfdbfe] text-[#1e3a8a] border border-[#1e40af]/50 font-black',
        action: () => {
          playerFaction.stratagems.splice(playerFaction.stratagems.indexOf('counter'), 1);
          const info = getStrategistInfo(playerKey);
          if (info.gen) grantGeneralExp(info.gen, 35);
          SoundFX.click();
          addLog(`🛡️ <b>[간파의 진 발동!]</b> 플레이어가 ${aiMeta.name}의 [${item.name}]을(를) 무효화했습니다.`, 'text-[#1e40af] font-bold', playerKey);
          renderAll();
          continueAIEnemyCityAfterPlot(aiKey, city);
        }
      });
      if (reflectIdx !== -1) options.push({
        label: '🪞 반사경 사용',
        cls: 'bg-[#fef3c7] hover:bg-[#fde68a] text-[#92400e] border border-[#c5a059] font-black',
        action: () => {
          playerFaction.stratagems.splice(playerFaction.stratagems.indexOf('reflect'), 1);
          const info = getStrategistInfo(playerKey);
          if (info.gen) grantGeneralExp(info.gen, 45);
          SoundFX.battle();
          addLog(`🪞 <b>[반사경 발동!]</b> 플레이어가 ${aiMeta.name}의 [${item.name}]을(를) 반사했습니다!`, 'text-[#b8862d] font-bold', playerKey);
          applyDebuffStratagem(playerKey, aiKey, stratId, null, info.mult);
          renderAll();
          continueAIEnemyCityAfterPlot(aiKey, city);
        }
      });
      options.push({
        label: '사용하지 않는다',
        cls: 'bg-[#e7dcc4] hover:bg-[#d8c9ab] text-[#2d2218] border border-[#c5a059] font-bold',
        action: () => {
          resolveStratagemExecution(aiKey, playerKey, stratId, city, { skipDefense: true });
          continueAIEnemyCityAfterPlot(aiKey, city);
        }
      });
      openModal(
        '🛡️ 책략 방어',
        `${aiMeta.name}가 [${city.name}]에 ${item ? item.name : '방해 책략'}을(를) 시전했습니다. 방어 책략을 선택하십시오.`,
        `<div class="p-3 rounded-xl bg-[#eff6ff] border border-[#1e40af]/40 space-y-2"><div class="font-black text-[#1e3a8a]">${item ? item.name : '적 책략'} 발동 직전</div><div class="text-xs text-[#3a2e23]">보유한 방어 책략을 사용하면 효과를 막을 수 있습니다. 반사경은 적에게 책략을 되돌립니다.</div><div class="text-xs text-[#6b5b4b]">방어 책략을 사용하지 않으면 원래 효과가 적용됩니다.</div></div>`,
        options
      );
    }

    function continueAIEnemyCityAfterPlot(aiKey, city) {
      const aiF = state.factions[aiKey];
      const defKey = city.owner;
      const aiMeta = window.__GAME_FACTIONS_META[aiKey];
      const toll = calculateToll(city);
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
      const meta = window.__GAME_FACTIONS_META[aiKey];

      if (tile.subtype === 'barracks') {
        if (f.troops < 6000 && f.gold >= 3000) {
          f.gold -= 2200;
          f.troops += 3000;
          addLog(`⚔️ ${meta.name}가 병영에서 병사 3,000명을 모병했습니다.`, 'text-[#3a2e23]', aiKey);
        }
      } else if (tile.subtype === 'armory') {
        const weapon = WEAPON_CATALOG.find(item => item.id === 'w_spear');
        const duelist = pickBestDuelist(aiKey);
        if (weapon && duelist && !duelist.weapon && f.gold >= weapon.cost) {
          f.gold -= weapon.cost;
          duelist.weapon = weapon.id;
          addLog(`🗡️ ${meta.name}의 ${duelist.name} 장수가 무기점에서 [${weapon.name}]을(를) 구매해 장착했습니다. (잔액 ${f.gold.toLocaleString()}냥)`, 'text-[#3a2e23]', aiKey);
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
        if (freePool.length > 0 && f.gold >= 4500 && getFactionGeneralCount(aiKey) < MAX_FACTION_GENERALS) {
          const pick = freePool[Math.floor(Math.random() * freePool.length)];
          f.gold -= 2800;
          pick.faction = aiKey;
          addLog(`🎉 ${meta.name}가 객잔에서 재야 명장 <b>[${pick.name}]</b>을(를) 등용했습니다!`, `${meta.text} font-bold`, aiKey);
        }
      } else if (tile.subtype === 'blackmarket') {
        if (!Array.isArray(f.replicas)) f.replicas = [];
        // 암시장은 진품 보물이 아닌 모조품만 판매한다.
        // 실제 구매 가격을 지불할 수 있는 항목만 후보로 삼아 금화가 음수가 되지 않게 한다.
        const affordableReplicas = REPLICA_TREASURE_CATALOG.filter(rep =>
          !f.replicas.includes(rep.id) && f.gold >= rep.cost
        );
        if (affordableReplicas.length > 0) {
          const pick = affordableReplicas[Math.floor(Math.random() * affordableReplicas.length)];
          f.gold -= pick.cost;
          f.replicas.push(pick.id);
          addLog(`🏴‍☠️ ${meta.name}가 암시장에서 모조 기보 <b>[${pick.icon} ${pick.name}]</b>을(를) ${pick.cost.toLocaleString()}냥에 구매했습니다. (잔액 ${f.gold.toLocaleString()}냥)`, `${meta.text} font-bold`, aiKey);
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
        const meta = window.__GAME_FACTIONS_META[pKey] || window.__GAME_FACTIONS_META.SHU;
        const cityCnt = Array.isArray(d.cities) ? d.cities.filter(c => c.owner === pKey).length : 0;
        infoEl.innerText = `제${d.day || 1}일 · ${meta.name}(${meta.lord}) · 성 ${cityCnt}개`;
        box.classList.remove('hidden');
      } else {
        box.classList.add('hidden');
      }
    }

    function saveGameToSlot(slotKey, silent = false) {
      if (!state.factions || !state.factions[state.playerFaction]) return false;
      const meta = window.__GAME_FACTIONS_META[state.playerFaction];

      const payload = {
        savedAt: Date.now(),
        day: state.day,
        monthlyGrowthLedger: JSON.parse(JSON.stringify(state.monthlyGrowthLedger || { startDay: state.day, cityEntries: {}, factionTotals: {} })),
        playerFaction: state.playerFaction,
        scenarioId: state.scenarioId || 'three',
        turnOrder: [...state.turnOrder],
        factionTeams: JSON.parse(JSON.stringify(state.factionTeams || {})),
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
      // 저장 당시 시나리오 기준으로 검증해야 한다. 관도대전은 군웅할거와 별도 월드맵 노드를 사용한다.
      // 이전 버전 저장 파일처럼 scenarioId가 없거나 알 수 없는 경우에만 삼국정립 지도로 호환 처리한다.
      const scenarioId = window.__GAME_SCENARIO_META[saved.scenarioId] ? saved.scenarioId : 'three';
      const validFactions = scenarioId === 'guandu' ? ['SHU','WEI','WU','YUANSHAO'] : ['SHU','WEI','WU'];
      const expectedTileCount = scenarioId === 'warlords'
        ? WARLORDS_190_MAP.nodes.length
        : scenarioId === 'guandu'
          ? GUANDU_200_MAP.nodes.length
          : TRACK_COORDS.length;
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
        if (faction.pos !== undefined && (!Number.isFinite(Number(faction.pos)) || Number(faction.pos) < 0 || Number(faction.pos) >= expectedTileCount)) return false;
        for (const field of ['gold', 'troops']) {
          if (faction[field] !== undefined && (!Number.isFinite(Number(faction[field])) || Number(faction[field]) < 0)) return false;
        }
      }
      if (saved.day !== undefined && (!Number.isFinite(Number(saved.day)) || Number(saved.day) < 1)) return false;
      if (scenarioId === 'guandu' && !isValidGuanduTeamAssignment(saved.factionTeams)) return false;
      const expectedTurnCount = scenarioId === 'guandu' ? 4 : 3;
      if (saved.turnIndex !== undefined && (!Number.isInteger(Number(saved.turnIndex)) || Number(saved.turnIndex) < 0 || Number(saved.turnIndex) >= expectedTurnCount)) return false;
      if (saved.turnOrder !== undefined && (!Array.isArray(saved.turnOrder) || saved.turnOrder.length !== expectedTurnCount || new Set(saved.turnOrder.map(k => String(k).toUpperCase())).size !== expectedTurnCount || !saved.turnOrder.every(k => validFactions.includes(String(k).toUpperCase())))) return false;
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
      state.playerFaction = window.__GAME_FACTIONS_META[pKey] ? pKey : 'SHU';
      state.scenarioId = window.__GAME_SCENARIO_META[saved.scenarioId] ? saved.scenarioId : 'three';
      window.selectedScenarioId = state.scenarioId;
      state.turnOrder = Array.isArray(saved.turnOrder) && saved.turnOrder.length === (state.scenarioId === 'guandu' ? 4 : 3)
        ? saved.turnOrder.map(k => String(k).toUpperCase())
        : [state.playerFaction, ...(state.scenarioId === 'guandu' ? ['YUANSHAO','WEI','SHU','WU'] : ['SHU','WEI','WU']).filter(f => f !== state.playerFaction)];
      state.factionTeams = saved.factionTeams && typeof saved.factionTeams === 'object' ? saved.factionTeams : {};
      state.turnIndex = typeof saved.turnIndex === 'number' ? saved.turnIndex : 0;
      state.roundCompletedFactions = new Set(Array.isArray(saved.roundCompletedFactions) ? saved.roundCompletedFactions.map(k => String(k).toUpperCase()) : []);
      state.day = saved.day || 1;
      state.monthlyGrowthLedger = saved.monthlyGrowthLedger && typeof saved.monthlyGrowthLedger === 'object' ? JSON.parse(JSON.stringify(saved.monthlyGrowthLedger)) : { startDay: state.day, cityEntries: {}, factionTotals: {} };
      state.cameraFollow = saved.cameraFollow !== undefined ? Boolean(saved.cameraFollow) : true;
      state.consecutiveDoubles = typeof saved.consecutiveDoubles === 'number' ? saved.consecutiveDoubles : 0;
      state.hasDoubleBonus = Boolean(saved.hasDoubleBonus);
      state.activeToggles = { ...createDefaultActiveToggles(), ...(saved.activeToggles && typeof saved.activeToggles === 'object' ? saved.activeToggles : {}) };
      state.phase = 'IDLE';
      state.redHarePreview = false;

      const rawFactions = JSON.parse(JSON.stringify(saved.factions));
      state.factions = {};
      (state.scenarioId === 'guandu' ? ['SHU','WEI','WU','YUANSHAO'] : ['SHU','WEI','WU']).forEach(k => {
        const src = rawFactions[k] || {};
        state.factions[k] = {
          id: k,
          gold: src.gold ?? 10000,
          troops: src.troops ?? 10000,
          pos: src.pos ?? (k === 'SHU' ? 60 : k === 'WEI' ? 0 : k === 'YUANSHAO' ? 10 : 30),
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
        state.factions[k] = { ...createNeutralFactionState(k, null), ...rawFactions[k], id:k, isNeutralLord:true, canTakeTurn:false, canMove:false };
      });

      const baseWorld = createInitialWorld(state.scenarioId);
      const expectedTileCount = baseWorld.tiles.length;
      const mapShapeChanged = saved.tiles.length !== expectedTileCount;
      if (mapShapeChanged) {
        state.tiles = baseWorld.tiles;
        const scenarioDefinition = window.__GAME_SCENARIO_META[state.scenarioId] || window.__GAME_SCENARIO_META.three;
        state.cities = baseWorld.cities.map(bc => ({
          ...bc,
          owner:Object.prototype.hasOwnProperty.call(scenarioDefinition.owners,bc.id) ? scenarioDefinition.owners[bc.id] : null,
          isCapital:Array.isArray(scenarioDefinition.capitals) && scenarioDefinition.capitals.includes(bc.id)
        }));
        (state.scenarioId === 'guandu' ? ['SHU','WEI','WU','YUANSHAO'] : ['SHU','WEI','WU']).forEach(k => {
          if (state.factions[k].pos >= expectedTileCount) {
            const scenarioStarts = (window.__GAME_SCENARIO_META[state.scenarioId] || window.__GAME_SCENARIO_META.three).starts;
            state.factions[k].pos = scenarioStarts[k] !== undefined ? scenarioStarts[k] : (k === 'SHU' ? 60 : k === 'WEI' ? 0 : 30);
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
      if (mapShapeChanged && state.scenarioId === 'warlords') {
        const knownGeneralIds = new Set(state.generals.map(g => g.id));
        createInitialGenerals().forEach(g => { if (!knownGeneralIds.has(g.id)) state.generals.push(g); });
        const scenarioNeutralRoster = {
          DONGZHUO:['g_dongzhuo','g_lvbu','g_liru','g_huaxiong'],
          YUANSHAO:['g_yuanshao','g_yanliang','g_wenchou'],
          YUANSHU:['g_yuanshu','g_jiling','g_yanxiang'],
          GONGSUN:['g_gongsunzan','g_gongsunyue','g_zhaoyun'],
          TAOQIAN:['g_taoqian','g_mizhu','g_caobao'],
          ZHANGYANG:['g_zhangyang','g_yangchou','g_xuehong'],
          LIUDAI:['g_liudai','g_qiaomao','g_wanggong']
        };
        (window.__GAME_SCENARIO_META.warlords.neutrals || []).forEach(key => {
          const city=state.cities.find(item=>item.owner===key);
          if (!state.factions[key]) state.factions[key]=createNeutralFactionState(key,city);
          scenarioNeutralRoster[key].forEach(id=>{
            const general=state.generals.find(item=>item.id===id);
            if(general){general.faction=key;general.loyalty=Math.max(88,Number(general.loyalty)||0);}
          });
        });
      }
      state.logHistory = Array.isArray(saved.logHistory) ? JSON.parse(JSON.stringify(saved.logHistory)) : [];

      state.cities.forEach(c => recalcCityGrade(c));
      state.worldMap = loadWorldMapScenario(state.scenarioId, state.tiles, state.cities);
      state.roadCorridors = buildRoadCorridors(state.tiles);
      recalculateRoadCorridors(true);
      state.neutralFactionKeys = NEUTRAL_FACTION_KEYS.filter(key => state.factions[key] && state.factions[key].isNeutralLord);
      const loadedScenario = window.__GAME_SCENARIO_META[state.scenarioId] || window.__GAME_SCENARIO_META.three;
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
      const activeMeta = window.__GAME_FACTIONS_META[activeKey] || window.__GAME_FACTIONS_META[state.playerFaction];
      const label = slotKey === 'auto' ? '자동 저장' : `수동 슬롯 ${slotKey.replace('slot', '')}`;

      SoundFX.win();
      addLog(`📂 <b>[${label} 불러오기]</b> 제 ${state.day} 일 · ${window.__GAME_FACTIONS_META[state.playerFaction].name} 전황을 이어서 진행합니다!`, 'text-[#1e40af] font-bold', state.playerFaction);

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
          const m = window.__GAME_FACTIONS_META[pKey] || window.__GAME_FACTIONS_META.SHU;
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
        `<div class="space-y-2">${noticeHtml}${listHtml}</div>`,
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
    }

    /* ============================================================================
       15. 2단계 군주 선택 & 초기화 바인딩
       ============================================================================ */
    // 메타데이터는 00-start-metadata.js에서 한 번만 초기화한다. 여기서 재할당하지 않는다.
    window.__selectedStartFaction = window.__selectedStartFaction || 'SHU';
    window.selectedScenarioId = 'warlords'; // 기본 시나리오: 군웅할거

    function selectStartScenario(scenarioId) {
      const scenarioMetaMap = window.__GAME_SCENARIO_META;
      if (!window.__GAME_METADATA_READY || !scenarioMetaMap) {
        if (typeof window.__mobileDiagLog === 'function') window.__mobileDiagLog('warn', '시나리오 메타데이터 초기화 대기 중');
        return;
      }
      if (typeof window.__mobileDiagLog === 'function') window.__mobileDiagLog('info', 'selectStartScenario 진입: ' + scenarioId);
      if (!window.__GAME_SCENARIO_META[scenarioId]) {
        if (typeof window.__mobileDiagLog === 'function') window.__mobileDiagLog('warn', '알 수 없는 시나리오 ID: ' + scenarioId);
        return;
      }
      window.selectedScenarioId = scenarioId;
      if (typeof window.showMonopolyStartControls === 'function') window.showMonopolyStartControls(scenarioId);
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
      if (desc) desc.innerHTML = `<b>${window.__GAME_SCENARIO_META[scenarioId].name} · ${window.__GAME_SCENARIO_META[scenarioId].period}</b><br>${window.__GAME_SCENARIO_META[scenarioId].desc}`;
      // v100: 시작 화면의 본진 표기는 선택한 시나리오의 실제 소유 성과 일치시킨다.
      const baseLabels = {
        warlords:{SHU:'평원',WEI:'진류',WU:'하비'},
        guandu:{SHU:'서주',WEI:'허창',WU:'하비',YUANSHAO:'업'},
        redcliffs:{SHU:'형주',WEI:'허창',WU:'건업'},
        three:{SHU:'성도',WEI:'허창',WU:'건업'}
      };
      const yuanPick = document.getElementById('btn-pick-YUANSHAO');
      if (yuanPick) yuanPick.classList.toggle('hidden', scenarioId !== 'guandu' && scenarioId !== 'monopoly');
      if (scenarioId !== 'guandu' && scenarioId !== 'monopoly' && window.__selectedStartFaction === 'YUANSHAO') {
        window.__selectedStartFaction = 'SHU';
        selectStartFaction('SHU');
      }
      ['SHU','WEI','WU','YUANSHAO'].forEach(key => {
        const label = document.getElementById('start-base-' + key);
        if (label) label.textContent = '본진: ' + ((baseLabels[scenarioId] || {})[key] || '시나리오 지정 성');
      });
      document.querySelectorAll('.scenario-pick-btn').forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.id === 'scenario-' + scenarioId));
      });
      updateStartConfirmLabel(window.__selectedStartFaction || 'SHU');
      try { if (SoundFX && typeof SoundFX.click === 'function') SoundFX.click(); } catch (err) { console.warn('scenario click sound skipped:', err); }
      if (typeof window.__mobileDiagLog === 'function') window.__mobileDiagLog('info', 'selectStartScenario 완료: ' + scenarioId);
    }
    window.selectStartScenario = selectStartScenario;

    function selectStartFaction(faction) {
      const factionMetaMap = window.__GAME_FACTIONS_META;
      if (!window.__GAME_METADATA_READY || !factionMetaMap) {
        if (typeof window.__mobileDiagLog === 'function') window.__mobileDiagLog('warn', '군주 메타데이터 초기화 대기 중');
        return;
      }
      if (typeof window.__mobileDiagLog === 'function') window.__mobileDiagLog('info', 'selectStartFaction 진입: ' + faction);
      if (!window.__GAME_FACTIONS_META[faction]) {
        if (typeof window.__mobileDiagLog === 'function') window.__mobileDiagLog('warn', '알 수 없는 군주 ID: ' + faction);
        return;
      }
      if (faction === 'YUANSHAO' && window.selectedScenarioId !== 'guandu' && window.selectedScenarioId !== 'monopoly') {
        if (typeof window.__mobileDiagLog === 'function') window.__mobileDiagLog('warn', '관도대전이 아니어서 원소 선택을 거부함');
        return;
      }
      window.__selectedStartFaction = faction;
      if (window.selectedScenarioId === 'monopoly' && typeof window.syncMonopolyAISelection === 'function') window.syncMonopolyAISelection(faction);
      try { if (SoundFX && typeof SoundFX.click === 'function') SoundFX.click(); } catch (err) { console.warn('faction click sound skipped:', err); }

      if (faction === 'YUANSHAO' && window.selectedScenarioId !== 'guandu' && window.selectedScenarioId !== 'monopoly') selectStartScenario('guandu');
      const styles = {
        SHU: { border: 'border-[#166534]', ring: 'ring-[#166534]/35', dimBorder: 'border-[#166534]/45' },
        WEI: { border: 'border-[#1e40af]', ring: 'ring-[#1e40af]/35', dimBorder: 'border-[#1e40af]/45' },
        WU: { border: 'border-[#991b1b]', ring: 'ring-[#991b1b]/35', dimBorder: 'border-[#991b1b]/45' },
        YUANSHAO: { border: 'border-[#7e22ce]', ring: 'ring-[#7e22ce]/35', dimBorder: 'border-[#7e22ce]/45' }
      };

      ['SHU','WEI','WU','YUANSHAO'].forEach(key => {
        const btn = document.getElementById(`btn-pick-${key}`);
        if (!btn) return;
        const st = styles[key];
        btn.classList.remove('border-[#166534]', 'border-[#1e40af]', 'border-[#991b1b]', 'border-[#7e22ce]', 'border-[#166534]/45', 'border-[#1e40af]/45', 'border-[#991b1b]/45', 'border-[#7e22ce]/45', 'ring-2', 'ring-[#166534]/35', 'ring-[#1e40af]/35', 'ring-[#991b1b]/35', 'ring-[#7e22ce]/35', 'opacity-80');
        if (key === faction) {
          btn.classList.add(st.border, 'ring-2', st.ring);
        } else {
          btn.classList.add(st.dimBorder, 'opacity-80');
        }
      });

      updateStartConfirmLabel(faction);
      if (typeof window.__mobileDiagLog === 'function') window.__mobileDiagLog('info', 'selectStartFaction 완료: ' + faction);
    }

    function confirmStartSelectedFaction() {
      const chosen = window.__selectedStartFaction || 'SHU';
      const scenario = window.selectedScenarioId || 'warlords';
      if (chosen === 'YUANSHAO' && scenario !== 'guandu' && scenario !== 'monopoly') return;
      if (scenario === 'monopoly') {
        const aiIds = typeof window.getMonopolyAISelection === 'function' ? window.getMonopolyAISelection().filter(id => id !== chosen) : [];
        if (aiIds.length < 1 || aiIds.length > 3) { alert('함께 플레이할 AI 군주를 1~3명 선택하십시오.'); return; }
        startGame(chosen);
        return;
      }
      if (scenario === 'guandu' && (chosen === 'SHU' || chosen === 'WU')) {
        const picker = document.getElementById('guandu-side-picker');
        if (picker) picker.classList.remove('hidden');
        return;
      }
      if (scenario === 'guandu') {
        const shuSide = Math.random() < 0.5 ? 'YUANSHAO' : 'WEI';
        window.pendingGuanduFactionTeams = { YUANSHAO:'YUANSHAO', WEI:'WEI', SHU:shuSide, WU:shuSide === 'YUANSHAO' ? 'WEI' : 'YUANSHAO' };
      } else { window.pendingGuanduFactionTeams = null; }
      startGame(chosen);
    }

    function chooseGuanduSide(side) {
      if (side !== 'YUANSHAO' && side !== 'WEI') return;
      const chosen = window.__selectedStartFaction || 'SHU';
      if (chosen !== 'SHU' && chosen !== 'WU') return;
      const shuSide = chosen === 'SHU' ? side : (side === 'YUANSHAO' ? 'WEI' : 'YUANSHAO');
      const wuSide = shuSide === 'YUANSHAO' ? 'WEI' : 'YUANSHAO';
      window.pendingGuanduFactionTeams = { YUANSHAO:'YUANSHAO', WEI:'WEI', SHU:shuSide, WU:wuSide };
      const picker = document.getElementById('guandu-side-picker');
      if (picker) picker.classList.add('hidden');
      startGame(chosen);
    }

    function cancelGuanduSidePicker() {
      const picker = document.getElementById('guandu-side-picker');
      if (picker) picker.classList.add('hidden');
    }

    window.selectStartFaction = selectStartFaction;
    window.confirmStartSelectedFaction = confirmStartSelectedFaction;
    window.chooseGuanduSide = chooseGuanduSide;
    window.cancelGuanduSidePicker = cancelGuanduSidePicker;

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


    function updateStartConfirmLabel(faction) {
      const confirmBtn = document.getElementById('btn-confirm-start');
      const meta = window.__GAME_FACTIONS_META[faction];
      if (!confirmBtn || !meta) return;
      confirmBtn.textContent = window.selectedScenarioId === 'monopoly' ? `🏯 ${meta.name} (${meta.lord})로 천하유람 시작하기` : `⚔️ ${meta.name} (${meta.lord})로 천하쟁패 시작하기`;
      confirmBtn.setAttribute('aria-label', confirmBtn.textContent);
      confirmBtn.dataset.selectedFaction = faction;
    }

    function bindStartButtons() {
      if (!window.__GAME_METADATA_READY || !window.__GAME_FACTIONS_META || !window.__GAME_SCENARIO_META) {
        if (!window.__GAME_START_BIND_WAITING) {
          window.__GAME_START_BIND_WAITING = true;
          window.addEventListener('game-metadata-ready', () => {
            window.__GAME_START_BIND_WAITING = false;
            bindStartButtons();
          }, { once: true });
        }
        if (typeof window.__mobileDiagLog === 'function') window.__mobileDiagLog('info', '메타데이터 초기화 완료 이벤트 대기');
        return;
      }
      if (typeof window.__mobileDiagLog === 'function') window.__mobileDiagLog('info', 'bindStartButtons 진입');
      // 인라인 onclick에 의존하지 않고 시작 모달에서 직접 이벤트를 연결한다.
      // 모바일 WebView에서 전역 함수 해석/인라인 핸들러가 누락되더라도 선택 UI가 동작하도록 한다.
      document.querySelectorAll('.scenario-pick-btn').forEach(btn => {
        if (btn.dataset.startFlowBound === '1') return;
        btn.dataset.startFlowBound = '1';
        const scenarioId = btn.id.replace(/^scenario-/, '');
        btn.removeAttribute('onclick');
        btn.addEventListener('click', event => {
          event.preventDefault();
          selectStartScenario(scenarioId);
        });
      });

      document.querySelectorAll('.faction-select-btn[data-faction]').forEach(btn => {
        if (btn.dataset.startFlowBound === '1') return;
        btn.dataset.startFlowBound = '1';
        const faction = btn.dataset.faction;
        btn.removeAttribute('onclick');
        btn.addEventListener('click', event => {
          event.preventDefault();
          selectStartFaction(faction);
        });
      });

      const confirmBtn = document.getElementById('btn-confirm-start');
      if (confirmBtn && confirmBtn.dataset.startFlowBound !== '1') {
        confirmBtn.dataset.startFlowBound = '1';
        confirmBtn.removeAttribute('onclick');
        confirmBtn.addEventListener('click', event => {
          event.preventDefault();
          confirmStartSelectedFaction();
        });
      }

      selectStartScenario(window.selectedScenarioId || 'warlords');
      selectStartFaction(window.__selectedStartFaction);
      updateStartConfirmLabel(window.__selectedStartFaction);
      refreshStartContinueBanner();
      setupMinimapInteraction();
      if (typeof window.__mobileDiagLog === 'function') window.__mobileDiagLog('info', 'bindStartButtons 완료');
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

