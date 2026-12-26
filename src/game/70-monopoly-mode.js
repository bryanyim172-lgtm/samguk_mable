/* Independent Three Kingdoms property-trading board mode. */
(function () {
  'use strict';
  const LORDS = [
    { id:'SHU', name:'유비', color:'#166534' },
    { id:'WEI', name:'조조', color:'#1e40af' },
    { id:'WU', name:'손권', color:'#991b1b' },
    { id:'YUANSHAO', name:'원소', color:'#7e22ce' }
  ];
  const REGIONS = {
    '서주': { color:'#c0843d' },
    '형주': { color:'#0f766e' },
    '촉': { color:'#166534' },
    '귀주': { color:'#64748b' },
    '중원': { color:'#1d4ed8' },
    '하북': { color:'#7e22ce' }
  };
  const TILES = [
    {type:'start',name:'낙양',desc:'출발 · 한 바퀴 통과 시 월급'},
    {type:'land',name:'하비',region:'서주'},
    {type:'luck',name:'천운 시험',desc:'앞뒤 맞추기'},
    {type:'land',name:'소패',region:'서주'},
    {type:'card',name:'천명패'},
    {type:'land',name:'양양',region:'형주'},
    {type:'tax',name:'조정 공납',amount:15000},
    {type:'land',name:'강릉',region:'형주'},
    {type:'festival',name:'황제 축제'},
    {type:'land',name:'성도',region:'촉'},
    {type:'card',name:'천명패'},
    {type:'land',name:'자동',region:'촉'},
    {type:'island',name:'유배지'},
    {type:'land',name:'한중',region:'귀주'},
    {type:'tax',name:'조정 공납',amount:15000},
    {type:'land',name:'무도',region:'귀주'},
    {type:'travel',name:'천리마'},
    {type:'land',name:'장안',region:'중원'},
    {type:'card',name:'천명패'},
    {type:'land',name:'업',region:'하북'},
    {type:'festival',name:'황제 축제'},
    {type:'land',name:'남피',region:'하북'},
    {type:'inn',name:'객잔'},
    {type:'land',name:'허창',region:'중원'},
    {type:'card',name:'천명패'},
    {type:'land',name:'진류',region:'중원'},
    {type:'fund',name:'국고 환급소'},
    {type:'land',name:'낙양 외성',region:'중원'}
  ];
  // Classic Blue Marble amounts converted at 1/10: salary 20만원 -> 20,000 gold.
  const SALARY = 20000, START_GOLD_3_4 = 293000;
  const PROPERTY_VALUES = {
    '소패': { price:5000, rents:[200,1000,9000,25000], buildCosts:[5000,15000,25000] },
    '하비': { price:8000, rents:[400,2000,18000,45000], buildCosts:[5000,15000,25000] },
    '강릉': { price:10000, rents:[600,3000,27000,55000], buildCosts:[5000,15000,25000] },
    '양양': { price:12000, rents:[800,4000,30000,60000], buildCosts:[5000,15000,25000] },
    '성도': { price:14000, rents:[1000,5000,45000,75000], buildCosts:[10000,30000,50000] },
    '자동': { price:16000, rents:[1200,6000,50000,90000], buildCosts:[10000,30000,50000] },
    '무도': { price:18000, rents:[1400,7000,50000,95000], buildCosts:[10000,30000,50000] },
    '한중': { price:20000, rents:[1600,8000,55000,100000], buildCosts:[10000,30000,50000] },
    '장안': { price:24000, rents:[2000,10000,75000,110000], buildCosts:[15000,45000,75000] },
    '남피': { price:26000, rents:[2200,11000,80000,115000], buildCosts:[15000,45000,75000] },
    '업': { price:28000, rents:[2400,12000,85000,120000], buildCosts:[15000,45000,75000] },
    '낙양 외성': { price:30000, rents:[2600,13000,90000,127000], buildCosts:[20000,60000,100000] },
    '진류': { price:32000, rents:[2800,15000,100000,140000], buildCosts:[20000,60000,100000] },
    '허창': { price:35000, rents:[3500,17000,110000,150000], buildCosts:[20000,60000,100000] }
  };
  const state = { active:false, players:[], turn:0, round:1, tiles:[], festival:null, pot:0, log:[], busy:false, lastRoll:null };
  const money = n => Math.max(0,Math.floor(n||0)).toLocaleString('ko-KR')+' 금화';
  const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function chosenAI() {
    return Array.from(document.querySelectorAll('[data-monopoly-ai]:checked')).map(x=>x.value);
  }
  function ensureControls() {
    const desc=document.getElementById('scenario-description');
    if(!desc || document.getElementById('monopoly-ai-picker')) return;
    const wrap=document.createElement('div');
    wrap.id='monopoly-ai-picker';
    wrap.className='hidden rounded-xl border border-[#c5a059] bg-[#fffaf0] p-3 space-y-2';
    wrap.innerHTML='<div class="font-black text-[11px] text-[#6b4f2a]">③ 함께할 AI 군주 선택 (1~3명)</div><div class="grid grid-cols-2 gap-2">'+
      LORDS.map(l=>'<label class="flex items-center gap-2 rounded-lg border border-[#d6c4a2] p-2 text-xs"><input type="checkbox" data-monopoly-ai value="'+l.id+'" '+(l.id==='WEI'?'checked':'')+'><span style="color:'+l.color+';font-weight:900">'+l.name+'</span></label>').join('')+
      '</div><p class="text-[10px] text-[#6b5b4b]">선택한 AI 수에 따라 2~4인으로 진행합니다. 플레이어 군주는 AI 목록에서 자동 제외됩니다.</p>';
    desc.insertAdjacentElement('afterend',wrap);
  }
  function syncAISelection(playerId) {
    const checks=Array.from(document.querySelectorAll('[data-monopoly-ai]'));
    checks.forEach(x=>{if(x.value===playerId)x.checked=false;});
    if(!checks.some(x=>x.checked)){
      const fallback=checks.find(x=>x.value!==playerId);
      if(fallback)fallback.checked=true;
    }
  }
  function showStartControls(scenario) {
    ensureControls();
    const picker=document.getElementById('monopoly-ai-picker');
    if(picker) picker.classList.toggle('hidden',scenario!=='monopoly');
    if(scenario==='monopoly')syncAISelection(window.__selectedStartFaction||'SHU');
    const yuan=document.getElementById('btn-pick-YUANSHAO');
    if(yuan) yuan.classList.toggle('hidden',scenario!=='guandu' && scenario!=='monopoly');
    const intro=document.querySelector('#start-modal .text-center p');
    if(intro) intro.textContent=scenario==='monopoly'?'금화로 성을 매입하고 발전시켜 최후의 생존자가 되십시오.':'천하를 통일할 군주를 선택하십시오. (초기 금화 10,000냥 · 병사 10,000명)';
  }
  function buildState(playerId, aiIds) {
    const ids=[playerId,...aiIds.filter(x=>x!==playerId)].slice(0,4);
    const startingGold=ids.length===2?START_GOLD_3_4*2:START_GOLD_3_4;
    state.players=ids.map((id,i)=>({id,name:LORDS.find(x=>x.id===id).name,color:LORDS.find(x=>x.id===id).color,gold:startingGold,pos:0,jailed:0,alive:true,turns:0}));
    state.tiles=TILES.map(t=>({...t,...(PROPERTY_VALUES[t.name]||{}),owner:null,level:0,festival:1}));
    state.turn=0;state.round=1;state.festival=null;state.pot=0;state.log=[];state.active=true;state.busy=false;state.pendingDouble=false;
    addLog('천하유람이 시작되었습니다. 모든 군주는 낙양에서 출발합니다.');
  }
  function addLog(msg) { state.log.unshift(msg); state.log=state.log.slice(0,8); }
  function getPlayer() { return state.players[state.turn]; }
  function tileIndex(index) { return (index+TILES.length)%TILES.length; }
  function rentFor(tile) {
    const base=tile.rents[Math.min(3,tile.level)]||0;
    const ownsRegion=Boolean(tile.owner)&&state.tiles.filter(t=>t.type==='land'&&t.region===tile.region).every(t=>t.owner===tile.owner);
    return base*(ownsRegion?2:1)*(state.festival&&state.festival.tile===tile.name?state.festival.mult:1);
  }
  function render() {
    const root=document.getElementById('monopoly-mode'); if(!root)return;
    const cells=Array(64).fill('');
    const coords=[];
    for(let c=0;c<8;c++)coords.push([0,c]);
    for(let r=1;r<8;r++)coords.push([r,7]);
    for(let c=6;c>=0;c--)coords.push([7,c]);
    for(let r=6;r>=1;r--)coords.push([r,0]);
    TILES.forEach((tile,i)=>{
      const [r,c]=coords[i], owner=state.tiles[i].owner;
      const occupants=state.players.filter(p=>p.alive&&p.pos===i).map(p=>'<i style="background:'+p.color+'">'+p.name.slice(0,1)+'</i>').join('');
      const t=state.tiles[i], prop=t.type==='land';
      const badge=prop?(owner?LORDS.find(x=>x.id===owner).name:'매입 가능'):'특수';
      const lvl=prop&&t.level?['땅','소성','중성','대성'][t.level]:'';
      cells[r*8+c]='<button class="mono-tile '+(prop?'mono-land':'mono-special')+'" style="grid-row:'+(r+1)+';grid-column:'+(c+1)+';--tile-accent:'+(prop?REGIONS[t.region].color:'#9a7438')+'" onclick="window.__monopolyTileInfo('+i+')"><small>'+(i+1)+'</small><b>'+esc(t.name)+'</b><span>'+esc(prop?t.region:t.type==='start'?'월급':t.desc||badge)+'</span><strong>'+esc(lvl||badge)+'</strong><em>'+occupants+'</em></button>';
    });
    const current=getPlayer();
    root.innerHTML='<div class="mono-shell"><header><div><small>三國志 · 天下遊覽</small><h2>천하유람</h2></div><button onclick="window.__monopolyExit()">시나리오 선택</button></header>'+
      '<section class="mono-board"><div class="mono-center"><b>천하유람</b><span>최후의 군주가 천하를 차지한다</span><strong>'+esc(current?current.name:'')+' 차례</strong><div class="mono-dice">'+(state.lastRoll?state.lastRoll.join(' + '):'🎲')+'</div><button onclick="window.__monopolyRoll()" '+(state.busy||!current||!current.alive?'disabled':'')+'>주사위 굴리기</button><button onclick="window.__monopolyManage()" '+(state.busy||!current||current.id!==window.__selectedStartFaction?'disabled':'')+'>성 관리</button><small>월급 '+money(SALARY)+' · 시작 금화 '+money(state.players.length===2?START_GOLD_3_4*2:START_GOLD_3_4)+'</small></div>'+cells.join('')+'</section>'+
      '<section class="mono-bottom"><div class="mono-players">'+state.players.map(p=>'<div class="mono-player '+(!p.alive?'dead':'')+'" style="border-color:'+p.color+'"><b>'+esc(p.name)+'</b><span>'+money(p.gold)+'</span><small>'+(p.alive?'위치 '+(p.pos+1)+' · '+(p.jailed?'유배 '+p.jailed+'턴':'생존'):'탈락')+'</small></div>').join('')+'</div>'+
      '<div class="mono-log">'+state.log.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div></section></div>';
  }
  function createRoot() {
    let root=document.getElementById('monopoly-mode');
    if(!root){root=document.createElement('div');root.id='monopoly-mode';document.getElementById('app-shell').appendChild(root);}
    root.classList.remove('hidden');
    if(!document.getElementById('monopoly-style')){
      const style=document.createElement('style');style.id='monopoly-style';
      style.textContent='#monopoly-mode{position:absolute;inset:0;z-index:90;background:#f3e8d5;color:#2d2218;overflow:auto;font-family:Arial,sans-serif}.mono-shell{min-height:100%;padding:10px;display:flex;flex-direction:column;gap:8px;background:radial-gradient(circle,#fffaf0,#ead9bd)}.mono-shell header{display:flex;align-items:center;justify-content:space-between;background:#342519;color:#fce7b2;padding:10px 12px;border:2px solid #c5a059;border-radius:12px}.mono-shell header small{font-size:9px;letter-spacing:2px}.mono-shell header h2{font-family:serif;font-size:22px;font-weight:900}.mono-shell header button,.mono-center button{background:#8f1d1d;color:white;border:1px solid #e5b96b;border-radius:9px;padding:8px 10px;font-weight:900;font-size:11px}.mono-board{display:grid;grid-template:repeat(8,minmax(46px,1fr))/repeat(8,minmax(0,1fr));gap:3px;aspect-ratio:1/1;max-height:72vw;min-height:310px}.mono-tile{position:relative;min-width:0;overflow:hidden;border:1px solid #9a7438;border-radius:5px;background:#fffaf0;padding:3px 2px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;text-align:center}.mono-tile:before{content:\"\";position:absolute;top:0;left:0;right:0;height:4px;background:var(--tile-accent)}.mono-tile small{font-size:8px;color:#927a58}.mono-tile b{font-size:clamp(8px,2.1vw,11px);line-height:1.1;word-break:keep-all}.mono-tile span,.mono-tile strong{font-size:clamp(6px,1.6vw,8px);line-height:1.05}.mono-tile em{display:flex;gap:1px;font-style:normal;flex-wrap:wrap;justify-content:center}.mono-tile i{font-style:normal;color:white;border-radius:50%;width:13px;height:13px;font-size:8px;display:grid;place-items:center}.mono-special{background:#f2e4c9}.mono-center{grid-row:2/8;grid-column:2/8;border:2px solid #b58a48;border-radius:12px;background:linear-gradient(135deg,#fffaf0,#e7d3ad);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:10px;gap:7px}.mono-center>b{font-family:serif;font-size:clamp(16px,4vw,26px);font-weight:900}.mono-center>span{font-size:9px;color:#705b3d}.mono-center>strong{font-size:13px}.mono-dice{font-size:22px;font-weight:900;color:#8f1d1d}.mono-center button{width:90%;font-size:13px;padding:10px}.mono-center small{font-size:8px;color:#705b3d}.mono-bottom{display:flex;flex-direction:column;gap:8px}.mono-players{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.mono-player{border:2px solid;border-radius:8px;background:#fffaf0;padding:6px;display:flex;flex-direction:column;gap:2px;font-size:10px}.mono-player span{font-weight:900;color:#8a5a13}.mono-player small{font-size:8px;color:#705b3d}.mono-player.dead{opacity:.35}.mono-log{background:#fffaf0;border:1px solid #c5a059;border-radius:8px;padding:6px;max-height:90px;overflow:auto}.mono-log p{font-size:9px;padding:2px 0;border-bottom:1px solid #eee0c8}.mono-action{position:fixed;inset:0;z-index:95;background:#24190fbb;display:grid;place-items:center;padding:16px}.mono-dialog{width:100%;max-width:360px;max-height:85vh;overflow:auto;background:#fffaf0;border:2px solid #c5a059;border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:8px}.mono-dialog h3{font-family:serif;font-size:18px;font-weight:900}.mono-dialog p{font-size:12px;line-height:1.5}.mono-dialog button{border:1px solid #b58a48;border-radius:8px;padding:9px;font-size:12px;font-weight:900;background:#f1e3c8}.mono-dialog button.primary{background:#8f1d1d;color:white}';
      document.head.appendChild(style);
    }
  }
  function dialog(title,body,buttons) {
    const root=document.getElementById('monopoly-mode');
    const old=root.querySelector('.mono-action');if(old)old.remove();
    const el=document.createElement('div');el.className='mono-action';
    el.innerHTML='<div class="mono-dialog"><h3>'+esc(title)+'</h3><p>'+body+'</p>'+buttons.map((b,i)=>'<button class="'+(i===0?'primary':'')+'" data-action="'+i+'">'+esc(b.label)+'</button>').join('')+'</div>';
    el.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{el.remove();buttons[i].run();}));
    root.appendChild(el);
  }
  function pay(p,amount,creditor) {
    if(p.gold<amount){
      addLog(p.name+' 군주가 부족한 금화를 마련하기 위해 성을 정비·매각합니다.');
      const built=state.tiles.filter(t=>t.owner===p.id&&t.level>0).sort((a,b)=>b.level-a.level);
      for(const t of built){
        while(t.level>0&&p.gold<amount){
          const refund=t.buildCosts[t.level-1]||0;
          t.level--;p.gold+=refund;
          addLog(t.name+'의 '+['','소성','중성','대성'][t.level+1]+'을 은행에 매각해 '+money(refund)+'을 회수했습니다.');
        }
        if(p.gold>=amount)break;
      }
    }
    if(p.gold>=amount){p.gold-=amount;if(creditor)creditor.gold+=amount;else state.pot+=amount;return true;}
    addLog(p.name+' 군주가 '+money(amount)+'을 끝내 지불하지 못했습니다.');
    if(p.gold>0){if(creditor)creditor.gold+=p.gold;else state.pot+=p.gold;p.gold=0;}
    const assets=state.tiles.filter(t=>t.owner===p.id);
    assets.forEach(t=>{if(creditor)t.owner=creditor.id;else t.owner=null;t.level=0;});
    p.alive=false;
    addLog(p.name+' 군주 파산! 남은 성을 채권자에게 넘기고 탈락했습니다.');
    return false;
  }
  function nextTurn() {
    const alive=state.players.filter(p=>p.alive);
    if(alive.length<=1){state.active=false;render();dialog('천하통일', '<b>'+(alive[0]?esc(alive[0].name):'승자 없음')+'</b> 군주가 최후의 생존자로 천하를 통일했습니다.',[{label:'새 게임',run:()=>window.__monopolyExit()}]);return;}
    for(let i=0;i<state.players.length;i++){state.turn=(state.turn+1)%state.players.length;if(state.players[state.turn].alive)break;}
    if(state.turn===0)state.round++;
    render();
    const p=getPlayer();
    if(p.id!==window.__selectedStartFaction){setTimeout(()=>aiTurn(p),650);}
  }
  function afterArrival(p) {
    const t=state.tiles[p.pos];
    if(t.type==='start'){addLog(p.name+' 군주가 낙양에 도착했습니다.');return finishTurn(p);}
    if(t.type==='land'){
      if(!t.owner){
        if(p.id!==window.__selectedStartFaction){const price=t.price;if(p.gold>=price&&Math.random()<0.82){p.gold-=price;t.owner=p.id;addLog(p.name+' 군주가 '+t.name+'을 매입했습니다.');}return finishTurn(p);}
        dialog(t.name+' 매입', '지역: '+esc(t.region)+'<br>매입가: <b>'+money(t.price)+'</b><br>보유 금화: '+money(p.gold),[
          {label:'매입',run:()=>{if(p.gold>=t.price){p.gold-=t.price;t.owner=p.id;addLog(p.name+' 군주가 '+t.name+'을 매입했습니다.');}finishTurn(p);}},
          {label:'매입하지 않기',run:()=>finishTurn(p)}
        ]);return;
      }
      if(t.owner===p.id){
        if(t.level<3){
          const cost=t.buildCosts[t.level]||0;
          if(p.id!==window.__selectedStartFaction){return finishTurn(p);}
          dialog(t.name+' 발전', '현재 '+['땅','소성','중성','대성'][t.level]+' · 발전 비용 '+money(cost),[
            {label:'발전',run:()=>{if(p.gold>=cost){p.gold-=cost;t.level++;addLog(p.name+' 군주가 '+t.name+'을 '+['','소성','중성','대성'][t.level]+'으로 발전시켰습니다.');}finishTurn(p);}},
            {label:'다음',run:()=>finishTurn(p)}
          ]);return;
        }
      } else {
        const owner=state.players.find(x=>x.id===t.owner);
        const amount=rentFor(t);
        if(owner&&owner.alive){pay(p,amount,owner);addLog(p.name+' 군주가 '+t.name+' 통행료 '+money(amount)+'을 지불했습니다.');}
      }
    } else if(t.type==='tax'){pay(p,t.amount);addLog('조정 공납 '+money(t.amount)+' 납부.');}
    else if(t.type==='fund'){p.gold+=state.pot;addLog(p.name+' 군주가 국고 환급 '+money(state.pot)+'을 받았습니다.');state.pot=0;}
    else if(t.type==='island'){p.jailed=3;state.pendingDouble=false;addLog(p.name+' 군주가 유배지에 갇혔습니다.');}
    else if(t.type==='card') return drawCard(p);
    else if(t.type==='festival') return festival(p);
    else if(t.type==='travel'){
      const destinations=state.tiles.map((tile,index)=>({tile,index})).filter(x=>x.index!==p.pos);
      if(p.id!==window.__selectedStartFaction){
        let target=destinations.find(x=>x.tile.type==='land'&&!x.tile.owner);
        if(!target)target=destinations.find(x=>x.tile.type==='land'&&x.tile.owner!==p.id);
        if(target){if(target.index<p.pos)p.gold+=SALARY;p.pos=target.index;addLog(p.name+' 군주가 천리마를 타고 '+target.tile.name+'으로 이동했습니다.');afterArrival(p);}
        else finishTurn(p);
        return;
      }
      const choices=destinations.map(({tile,index})=>({label:(index+1)+'. '+tile.name,run:()=>{
        if(index<p.pos)p.gold+=SALARY;
        p.pos=index;addLog('천리마를 타고 '+tile.name+'으로 이동했습니다.');
        afterArrival(p);
      }}));
      dialog('천리마 · 목적지 선택','원하는 칸으로 이동합니다. 이동 중 낙양을 통과하면 월급을 받습니다.',choices);
      return;
    }
    else if(t.type==='inn')p.gold+=0;
    else if(t.type==='luck'){startLuckChallenge(p,1,0);return;}
    finishTurn(p);
  }
  function finishTurn(p){render();state.busy=false;if(!p.alive){nextTurn();return;}if(state.pendingDouble){state.pendingDouble=false;addLog(p.name+' 군주가 더블 보너스로 한 번 더 이동합니다.');render();if(p.id!==window.__selectedStartFaction)setTimeout(()=>aiTurn(p),500);return;}nextTurn();}
  function drawCard(p){
    const cards=[
      ['군량미 조달',()=>{p.gold+=20000;addLog(p.name+' 군주가 천명패로 20,000금화를 얻었습니다.');}],
      ['조정의 특별 공납',()=>{pay(p,15000);}],
      ['천리마를 얻었다',()=>{const old=p.pos;p.pos=tileIndex(p.pos+4);if(p.pos<old)p.gold+=SALARY;addLog('천리마를 타고 네 칸 전진합니다.');return true;}],
      ['통행세 면제',()=>{p.gold+=10000;addLog('통행세 면제 은전을 10,000금화로 환급받았습니다.');}],
      ['유배 탈출',()=>{p.jailed=0;addLog('천명패로 유배지에서 탈출했습니다.');}],
      ['풍년',()=>{p.gold+=30000;addLog('풍년으로 30,000금화를 얻었습니다.');}],
      ['흉년',()=>{pay(p,20000);}],
      ['국고 환급',()=>{p.gold+=state.pot;state.pot=0;addLog('국고 환급금을 받았습니다.');}]
    ];
    const card=cards[Math.floor(Math.random()*cards.length)];
    if(p.id!==window.__selectedStartFaction){const moved=card[1]();if(moved){afterArrival(p);return;}return finishTurn(p);}
    dialog('천명패 · '+card[0], '천명의 뜻이 내려졌습니다.',[{label:'확인',run:()=>{const moved=card[1]();render();if(moved){afterArrival(p);return;}finishTurn(p);}}]);
  }
  function festival(p){
    const owned=state.tiles.filter(t=>t.type==='land'&&t.owner===p.id);
    if(!owned.length){addLog('황제 축제: 지정할 소유 성이 없어 지나갑니다.');return finishTurn(p);}
    const getNext=t=>state.festival&&state.festival.owner===p.id&&state.festival.tile===t.name?state.festival.mult+1:2;
    const apply=(t)=>{
      const same=state.festival&&state.festival.owner===p.id&&state.festival.tile===t.name;
      if(same&&state.festival.mult>=5){addLog('황제 축제: '+t.name+'은 이미 최대 배수 ×5입니다.');return finishTurn(p);}
      const next=getNext(t),cost=next*5000;
      if(p.gold<cost){addLog('황제 축제 금화가 부족합니다.');return finishTurn(p);}
      p.gold-=cost;
      state.festival={owner:p.id,tile:t.name,mult:next};
      addLog(p.name+' 군주가 '+t.name+'에 황제 축제 ×'+next+'를 적용했습니다. 기존 축제 효과는 해제됩니다.');
      finishTurn(p);
    };
    if(p.id!==window.__selectedStartFaction){
      let candidates=owned;
      if(state.festival&&state.festival.owner===p.id&&state.festival.mult>=5)candidates=owned.filter(t=>t.name!==state.festival.tile);
      if(!candidates.length)return finishTurn(p);
      const target=candidates.sort((a,b)=>rentFor(b)-rentFor(a))[0];
      return apply(target);
    }
    const actions=owned.map(t=>({label:t.name+' · ×'+Math.min(5,getNext(t))+' · '+money(Math.min(5,getNext(t))*5000),run:()=>apply(t)}));
    dialog('황제 축제','금화를 지불해 자신의 성 하나에 지속적인 통행료 배수를 적용합니다. 같은 성을 다시 지정하면 배수가 한 단계 올라가며, 다른 성을 지정하면 축제 효과가 그 성으로 이전됩니다.',[
      ...actions,
      {label:'축제 참여하지 않기',run:()=>finishTurn(p)}
    ]);
  }
  function startLuckChallenge(p,stage,earned){
    const bet=[5000,10000,20000][stage-1];
    if(p.id!==window.__selectedStartFaction){const win=Math.random()<0.5;if(!win){addLog('천운 시험 실패! 누적 획득 금화를 모두 반납했습니다.');return finishTurn(p);}const gain=[10000,20000,40000][stage-1];const total=earned+gain;addLog('AI '+p.name+' 군주가 천운 시험 '+stage+'차에 성공했습니다.');if(stage===3||Math.random()<(stage===1?0.55:0.35)){p.gold+=total;addLog('AI '+p.name+' 군주가 '+money(total)+'을 확정했습니다.');return finishTurn(p);}return startLuckChallenge(p,stage+1,total);}
    if(stage>3){p.gold+=earned;addLog('천운 시험 3연속 성공! '+money(earned)+' 획득.');return finishTurn(p);}
    const side=stage===1?'첫 번째':'두 번째';
    dialog('천운 시험 · '+side+' 도전','앞면 또는 뒷면을 선택하세요. 성공 시 '+money(bet*2)+'을 누적합니다. 한 번 실패하면 누적 금화도 전부 반납됩니다.',[
      {label:'앞면',run:()=>resolveLuck(p,stage,earned,0)},
      {label:'뒷면',run:()=>resolveLuck(p,stage,earned,1)},
      {label:'도전 중단 · '+money(earned)+' 확보',run:()=>{p.gold+=earned;finishTurn(p);}}
    ]);
  }
  function resolveLuck(p,stage,earned,choice){
    const outcome=Math.random()<0.5?0:1;
    const win=choice===outcome;
    if(!win){addLog('천운 시험 '+stage+'차 실패! 누적 금화 '+money(earned)+'까지 반납합니다.');return finishTurn(p);}
    const gain=[10000,20000,40000][stage-1];addLog('천운 시험 '+stage+'차 성공! '+money(gain)+' 누적.');
    if(stage===3){p.gold+=earned+gain;return finishTurn(p);}
    startLuckChallenge(p,stage+1,earned+gain);
  }
  function roll(p,ai=false){
    if(state.busy||!p||!p.alive)return;
    state.busy=true;
    let a,b,escapedJail=false;
    if(p.jailed>0){
      a=1+Math.floor(Math.random()*6);b=1+Math.floor(Math.random()*6);
      if(a===b){p.jailed=0;escapedJail=true;addLog(p.name+' 군주가 더블로 유배를 탈출했습니다.');}
      else{p.jailed--;addLog(p.name+' 군주가 유배지에서 한 턴을 보냈습니다.');return finishTurn(p);}
    } else {a=1+Math.floor(Math.random()*6);b=1+Math.floor(Math.random()*6);}
    const steps=a+b;
    state.lastRoll=[a,b];
    if(a===b&&!escapedJail){p.doubles=(p.doubles||0)+1;if(p.doubles>=3){p.jailed=3;p.doubles=0;state.pendingDouble=false;addLog(p.name+' 군주가 3연속 더블로 유배지에 갇혔습니다.');return finishTurn(p);}state.pendingDouble=true;}
    else {p.doubles=0;state.pendingDouble=false;}
    const old=p.pos;p.pos=tileIndex(p.pos+steps);if(p.pos<old)p.gold+=SALARY;
    addLog(p.name+' 군주 주사위 '+a+'+'+b+'='+steps+'칸 이동.');
    render();
    if(ai){setTimeout(()=>afterArrival(p),350);}else afterArrival(p);
  }
  function manageProperties(){
    const p=getPlayer();
    if(!state.active||!p||p.id!==window.__selectedStartFaction||state.busy)return;
    const owned=state.tiles.filter(t=>t.type==='land'&&t.owner===p.id);
    if(!owned.length){dialog('성 관리','아직 보유한 성이 없습니다.',[{label:'닫기',run:render}]);return;}
    const actions=[];
    owned.forEach(t=>{
      if(t.level<3){
        const cost=t.buildCosts[t.level]||0;
        actions.push({label:t.name+' · '+['땅','소성','중성','대성'][t.level]+' → '+['소성','중성','대성'][t.level]+' · 증축 '+money(cost),run:()=>{
          if(p.gold>=cost){p.gold-=cost;t.level++;addLog(t.name+'을 '+['','소성','중성','대성'][t.level]+'으로 발전시켰습니다.');}
          else addLog('금화가 부족해 '+t.name+'을 증축하지 못했습니다.');
          render();manageProperties();
        }});
      }
      if(t.level>0){
        const refund=t.buildCosts[t.level-1]||0;
        actions.push({label:t.name+' · '+['','소성','중성','대성'][t.level]+' 매각 +'+money(refund),run:()=>{
          t.level--;p.gold+=refund;addLog(t.name+'의 성곽 단계를 매각해 '+money(refund)+'을 회수했습니다.');
          render();manageProperties();
        }});
      }
    });
    actions.push({label:'닫기',run:render});
    dialog('성 관리 · 증축과 매각','자기 차례에는 현재 위치와 관계없이 보유 성을 발전시키거나 건설물을 매각할 수 있습니다. 건설물은 매입 당시 비용으로 은행에 되팔 수 있습니다.',actions);
  }
  function aiTurn(p){
    if(!state.active||!p||!p.alive)return;
    const investments=state.tiles.filter(t=>t.type==='land'&&t.owner===p.id&&t.level<3)
      .map(t=>({tile:t,cost:t.buildCosts[t.level]||0,score:(rentFor({...t,level:t.level+1})-rentFor(t))/Math.max(1,t.buildCosts[t.level]||1)}))
      .filter(x=>p.gold>=x.cost+15000)
      .sort((a,b)=>b.score-a.score);
    if(investments.length&&Math.random()<0.45){const t=investments[0].tile,cost=investments[0].cost;p.gold-=cost;t.level++;addLog(p.name+' 군주가 차례 중 '+t.name+'을 발전시켰습니다.');}
    roll(p,true);
  }
  function finishGameStart(playerId,aiIds){
    buildState(playerId,aiIds);createRoot();render();
    const start=document.getElementById('start-modal');if(start){start.classList.add('hidden');start.style.display='none';}
    document.querySelectorAll('#app-shell > header,#app-shell > section,#app-shell > footer').forEach(x=>x.style.visibility='hidden');
    const log=document.getElementById('game-log-panel');if(log)log.style.visibility='hidden';
  }
  window.startMonopolyGame=finishGameStart;
  window.showMonopolyStartControls=showStartControls;
  window.syncMonopolyAISelection=syncAISelection;
  window.getMonopolyAISelection=()=>chosenAI().filter(id=>id!==(window.__selectedStartFaction||'SHU'));
  window.__monopolyRoll=()=>{if(state.active&&getPlayer()&&getPlayer().id===window.__selectedStartFaction)roll(getPlayer(),false);};
  window.__monopolyManage=manageProperties;
  window.__monopolyTileInfo=i=>{const t=state.tiles[i];if(t.type==='land'){const owner=t.owner?LORDS.find(x=>x.id===t.owner).name:'무주 성';dialog(t.name,esc(t.region)+' · '+owner+' · '+['땅','소성','중성','대성'][t.level]+'<br>통행료 '+money(rentFor(t)),[{label:'확인',run:render}]);}};
  window.__monopolyExit=()=>{state.active=false;const root=document.getElementById('monopoly-mode');if(root)root.classList.add('hidden');document.querySelectorAll('#app-shell > header,#app-shell > section,#app-shell > footer').forEach(x=>x.style.visibility='');const log=document.getElementById('game-log-panel');if(log)log.style.visibility='';const start=document.getElementById('start-modal');if(start){start.classList.remove('hidden');start.style.display='flex';}showStartControls(window.selectedScenarioId);};
  window.__monopolyDialogTest=()=>festival(getPlayer());
  window.stopMonopolyGame=window.__monopolyExit;
  document.addEventListener('DOMContentLoaded',ensureControls);
})();