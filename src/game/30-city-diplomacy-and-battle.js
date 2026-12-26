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
              addLog(`🚩 ${window.__GAME_FACTIONS_META[state.playerFaction].name}가 <b>[${city.name} ★${city.level}]</b>을(를) 점령했습니다! (성지 금고 ${city.gold.toLocaleString()}냥 승계 · 병력 및 금화 배치)`, 'text-[#166534] font-bold', state.playerFaction);
              if (checkVictoryOrElimination()) return;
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
              const previousGrade = city.level;
              const previousTroops = city.troops;
              const previousGold = city.gold;
              city.troops = newCityTroops;
              pF.troops = totalTroops - newCityTroops;
              city.gold = newCityGold;
              pF.gold = totalGold - newCityGold;
              recalcCityGrade(city);
              SoundFX.coin();
              addLog(`🏰 <b>[성 자원 재배치]</b> [${city.name}] 병력 ${previousTroops.toLocaleString()}→${city.troops.toLocaleString()}명 · 금고 ${previousGold.toLocaleString()}→${city.gold.toLocaleString()}냥 · 등급 ★${previousGrade}→★${city.level}`, 'text-[#166534] font-bold', state.playerFaction);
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
    function openAlliedCityTransitModal(city, tile) {
      state.phase = 'MODAL';
      const ownerKey = city.owner;
      const ownerMeta = window.__GAME_FACTIONS_META[ownerKey] || { name:'동맹군', lord:'' };
      const zoneLabel = getZonePartLabel(tile);
      openModal(
        `동맹 영지 · ${city.name} (★${city.level})`,
        `${ownerMeta.name}의 ${zoneLabel}을(를) 통과합니다.`,
        `
          <div class="p-3 rounded-xl bg-[#eff6ff] border border-[#1e40af]/40 space-y-2">
            <div class="font-black text-[#1e40af]">🤝 동맹 진영 통행</div>
            <div class="text-[11px] text-[#3a2e23]">같은 진영의 군주가 보유한 성입니다. 통행료 없이 자유롭게 통과하며, 동맹군의 성과 병력은 공격하거나 가져갈 수 없습니다.</div>
            <div class="flex justify-between text-[11px]"><span>성주</span><b>${ownerMeta.name} (${ownerMeta.lord || '군주'})</b></div>
            <div class="flex justify-between text-[11px]"><span>주둔 병력</span><b>${city.troops.toLocaleString()}명</b></div>
          </div>
        `,
        [{ label:'🤝 무료 통행', cls:'imperial-seal-btn font-black', action:() => endTurn() }]
      );
    }

    function openEnemyCityModal(city, tile) {
      state.phase = 'MODAL';
      const pKey = state.playerFaction;
      const defKey = city.owner;
      const pF = state.factions[pKey];
      const defMeta = window.__GAME_FACTIONS_META[defKey];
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
              addLog(`💰 ${window.__GAME_FACTIONS_META[pKey].name}가 [${city.name}] 성지에 통행료 ${toll.toLocaleString()}냥을 납부했습니다. (성지 금고 귀속)`, 'text-[#3a2e23]', pKey);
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
      SoundFX.bad();

      if (candidates.length > 0) {
        // 병사 0명·통행료 부족 상황에서는 휘하 장수 한 명만 이탈합니다.
        const traitor = candidates[Math.floor(Math.random() * candidates.length)];
        const wasLastGeneral = candidates.length === 1;
        const vName = window.__GAME_FACTIONS_META[victimKey].name;
        const cName = window.__GAME_FACTIONS_META[captorKey].name;

        if (getFactionGeneralCount(captorKey) >= MAX_FACTION_GENERALS) {
          traitor.faction = null;
          traitor.isLord = false;
          addLog(`💔 <b>[배신 발생 · 재야]</b> 병사 0명·금화 부족으로 ${vName}의 <b>[${traitor.name}]</b> 장수 한 명이 이탈했으나, ${cName}의 장수 정원이 가득 차 재야로 떠났습니다.`, 'text-[#991b1b] font-bold', victimKey);
        } else {
          traitor.faction = captorKey;
          traitor.isLord = false;
          addLog(`💔 <b>[배신 발생!]</b> 병사 0명·금화 부족으로 진퇴양난에 빠진 ${vName}의 <b>[${traitor.name}]</b> 장수 한 명이 배신하여 ${cName}로 투항했습니다!`, 'text-[#991b1b] font-bold', victimKey);
        }

        // 마지막 휘하 장수까지 이탈한 경우에만 군주 세력을 멸망 처리합니다.
        // 보유 성의 수는 멸망 판정에 사용하지 않습니다.
        const victimFaction = state.factions[victimKey];
        const factionEliminated = wasLastGeneral && victimFaction && !victimFaction.eliminated;
        if (factionEliminated) {
          victimFaction.eliminated = true;
          addLog(`🏳️ <b>[세력 멸망]</b> ${vName}은(는) 병사와 금화가 모두 바닥난 상황에서 마지막 휘하 장수 [${traitor.name}]까지 이탈하여 세력이 멸망했습니다. 보유 성의 수와 관계없이 군주 세력이 해체되었습니다.`, 'text-[#991b1b] font-black', victimKey);
        }

        if (victimKey === state.playerFaction) {
          const resultText = traitor.faction === captorKey
            ? `<b>${traitor.name}</b> 장수 한 명이 ${cName} 진영으로 배신하여 넘어갔습니다.`
            : `<b>${traitor.name}</b> 장수 한 명이 배신했지만, ${cName}의 장수 정원이 가득 차 재야로 떠났습니다.`;
          const playerResult = factionEliminated
            ? `${resultText}<br><br><b class="text-[#991b1b]">휘하 마지막 장수마저 이탈하여 세력이 멸망했습니다.</b>`
            : resultText;
          openModal(
            factionEliminated ? '세력 멸망 · 마지막 장수 이탈' : '진퇴양난 · 장수 배신!',
            `[${city.name}] 성역에서 병사도 없고 통행료도 낼 수 없어 휘하 장수 한 명이 이탈했습니다.`,
            `<div class="p-3 rounded-xl bg-[#fef2f2] border border-[#991b1b]/50 text-[#7f1d1d] font-medium">${playerResult}</div>`,
            [{ label: '확인', cls: 'imperial-seal-btn font-bold', action: () => endTurn() }]
          );
          return;
        }
      } else if (victimKey === state.playerFaction) {
        openModal(
          '진퇴양난 · 투항할 장수 없음',
          `[${city.name}] 성역에서 병사도 없고 통행료도 낼 수 없습니다.`,
          '<div class="p-3 rounded-xl bg-[#fef2f2] border border-[#991b1b]/50 text-[#7f1d1d] font-medium">배신할 수 있는 휘하 장수가 없어 그대로 턴을 종료합니다.</div>',
          [{ label: '확인', cls: 'imperial-seal-btn font-bold', action: () => endTurn() }]
        );
        return;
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

    function resolveStratagemExecution(attKey, defKey, stratId, city, options = {}) {
      const attF = state.factions[attKey];
      const defF = state.factions[defKey];
      const attMeta = window.__GAME_FACTIONS_META[attKey];
      const defMeta = window.__GAME_FACTIONS_META[defKey];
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

      const canDefReflect = !options.skipDefense && ((defKey !== state.playerFaction) || isItemToggleOn('reflect'));
      const reflectIdx = canDefReflect ? defF.stratagems.indexOf('reflect') : -1;
      if (reflectIdx !== -1) {
        defF.stratagems.splice(reflectIdx, 1);
        if (defStrat.gen) grantGeneralExp(defStrat.gen, 45);
        SoundFX.battle();
        addLog(`🪞 <b>[반사경 발동!]</b> ${defMeta.name} 군사 ${defStrat.name}가 [${item.name}]을(를) 역으로 반사했습니다!`, 'text-[#b8862d] font-bold', defKey);
        applyDebuffStratagem(defKey, attKey, stratId, null, defStrat.mult);
        return;
      }

      const canDefCounter = !options.skipDefense && ((defKey !== state.playerFaction) || isItemToggleOn('counter'));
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
      const winMeta = window.__GAME_FACTIONS_META[winnerKey];
      const loseMeta = window.__GAME_FACTIONS_META[loserKey];

      if (stratId === 'ambush') {
        const rate = Math.min(0.55, 0.30 * mult);
        if (city && city.troops > 0) {
          const beforeTroops = city.troops;
          const dmg = Math.min(beforeTroops, Math.max(150, Math.round(beforeTroops * rate)));
          city.troops = Math.max(0, beforeTroops - dmg);
          recalcCityGrade(city);
          const strategistName = getStrategistInfo(winnerKey).name || winMeta.lord || winMeta.name;
          addLog(`🏹 <b>${strategistName}의 복병계</b>로 [${city.name}] 병력 ${beforeTroops.toLocaleString()}→${city.troops.toLocaleString()}명 (${dmg.toLocaleString()}명 감소)`, 'text-[#b8862d] font-bold', winnerKey);
        } else {
          const dmg = Math.max(150, Math.round(loseF.troops * rate));
          loseF.troops = Math.max(0, loseF.troops - dmg);
          addLog(`🏹 복병계 매복 기습으로 ${loseMeta.name} 본대 병력 ${dmg.toLocaleString()}명에 타격을 입혔습니다!`, 'text-[#b8862d] font-bold', winnerKey);
        }
      } else if (stratId === 'plot') {
        const rate = Math.min(0.65, 0.25 * mult);
        if (city && city.troops > 0) {
          const beforeTroops = city.troops;
          const dmg = Math.min(beforeTroops, Math.round(beforeTroops * rate));
          city.troops = Math.max(0, beforeTroops - dmg);
          recalcCityGrade(city);
          const strategistName = getStrategistInfo(winnerKey).name || winMeta.lord || winMeta.name;
          addLog(`🔥 <b>${strategistName}의 이간계</b>로 [${city.name}] 병력 ${beforeTroops.toLocaleString()}→${city.troops.toLocaleString()}명 (${dmg.toLocaleString()}명 와해)`, 'text-[#b8862d] font-bold', winnerKey);
        } else {
          const dmg = Math.round(loseF.troops * rate);
          loseF.troops = Math.max(0, loseF.troops - dmg);
          addLog(`🔥 이간계로 ${loseMeta.name} 본대 병력 ${dmg.toLocaleString()}명이 와해되었습니다!`, 'text-[#b8862d] font-bold', winnerKey);
        }
      } else if (stratId === 'steal') {
        const rate = Math.min(0.55, 0.22 * mult);
        const treasury = city ? city.gold : loseF.gold;
        const stolen = Math.min(treasury, Math.max(800, Math.round(treasury * rate)));
        const strategistName = getStrategistInfo(winnerKey).name || winMeta.lord || winMeta.name;
        if (city) {
          const beforeGold = city.gold;
          city.gold = Math.max(0, city.gold - stolen);
          recalcCityGrade(city);
          addLog(`💰 <b>${strategistName}의 금화 탈취</b>로 [${city.name}] 성 금고에서 ${stolen.toLocaleString()}냥을 탈취했습니다. (금고 ${beforeGold.toLocaleString()}→${city.gold.toLocaleString()}냥 · ★${city.level})`, 'text-[#b8862d] font-bold', winnerKey);
        } else {
          loseF.gold = Math.max(0, loseF.gold - stolen);
          addLog(`💰 <b>${strategistName}의 금화 탈취</b>로 ${loseMeta.name} 군주 금화 ${stolen.toLocaleString()}냥을 빼앗았습니다.`, 'text-[#b8862d] font-bold', winnerKey);
        }
        winF.gold += stolen;
      } else if (stratId === 'chain') {
        const targetTroops = city ? city.troops : loseF.troops;
        const dmg = Math.round(targetTroops * Math.min(0.55, 0.25 * mult));
        if (city) {
          const beforeTroops = city.troops;
          const beforeGold = city.gold;
          city.troops = Math.max(0, city.troops - dmg);
          city.gold = Math.max(0, Math.round(city.gold * 0.75));
          recalcCityGrade(city);
          const strategistName = getStrategistInfo(winnerKey).name || winMeta.lord || winMeta.name;
          addLog(`⛓️ <b>${strategistName}의 연환계</b>로 [${city.name}] 병력 ${beforeTroops.toLocaleString()}→${city.troops.toLocaleString()}명 · 금고 ${beforeGold.toLocaleString()}→${city.gold.toLocaleString()}냥 (★${city.level})`, 'text-[#b8862d] font-bold', winnerKey);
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
                <span class="font-royal text-sm font-black text-[#2d2218]">${defGen.name} Lv.${defGen.level} (${window.__GAME_FACTIONS_META[defKey].name})</span>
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
      const aiMeta = window.__GAME_FACTIONS_META[aiKey];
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
              addLog(`🏳️ ${window.__GAME_FACTIONS_META[state.playerFaction].name}가 일기토를 포기하고 ${aiMeta.name}의 통행료를 면제해주었습니다.`, 'text-[#5c4d3c]');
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
      const attMeta = window.__GAME_FACTIONS_META[attGen.faction] || window.__GAME_FACTIONS_META.SHU;
      const defMeta = window.__GAME_FACTIONS_META[defGen.faction] || window.__GAME_FACTIONS_META.WEI;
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
      const lMeta = window.__GAME_FACTIONS_META[leftFactionKey];
      const rMeta = window.__GAME_FACTIONS_META[rightFactionKey];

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
      // 중립 군주는 움직이지 않으며, 소속된 모든 성을 잃었을 때만 멸망합니다.
      if (typeof isNeutralLordFaction !== 'function' || !isNeutralLordFaction(defKey)) return;
      const remainingCities = state.cities.filter(c => c.owner === defKey).length;
      if (remainingCities > 0) return;

      const neutral = state.factions[defKey];
      if (!neutral || neutral.eliminated) return;
      neutral.eliminated = true;

      // 군주 본인은 투항 대상에서 제외하고, 생존 휘하 장수만 각자 개별 투항 처리합니다.
      const surrendered = state.generals.filter(g => g.faction === defKey && !g.isLord && g.hp > 0);
      if (!Array.isArray(state.pendingSurrenderQueue)) state.pendingSurrenderQueue = [];
      surrendered.forEach(gen => {
        gen.faction = null;
        state.pendingSurrenderQueue.push({
          generalId: gen.id,
          sourceKey: defKey,
          targetKeys: [attKey],
          targetIndex: 0
        });
      });

      const neutralName = window.__GAME_FACTIONS_META[defKey]?.name || defKey;
      const captorName = window.__GAME_FACTIONS_META[attKey]?.name || attKey;
      addLog(`🏳️ <b>[중립 군주 세력 멸망]</b> ${neutralName}의 모든 성이 점령당했습니다. 생존 휘하 장수 ${surrendered.length}명이 ${captorName}에 한 명씩 개별 투항을 요청합니다.`, 'text-[#166534] font-bold', attKey);
    }

    function executeSiege(attKey, city) {
      const defKey = city.owner;
      const attF = state.factions[attKey];
      const attMeta = window.__GAME_FACTIONS_META[attKey];
      const defMeta = window.__GAME_FACTIONS_META[defKey];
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
        if (checkVictoryOrElimination()) return;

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
