/* Independent Three Kingdoms property-trading board mode. */
(function () {
  'use strict';
  const LORDS = [
    { id:'SHU', name:'유비', color:'#166534' },
    { id:'WEI', name:'조조', color:'#1e40af' },
    { id:'WU', name:'손권', color:'#991b1b' },
    { id:'YUANSHAO', name:'원소', color:'#7e22ce' }
  ];
  const LORD_EMBLEMS = { SHU:'漢', WEI:'魏', WU:'吳', YUANSHAO:'袁' };
  const SPECIAL_GLYPHS = { start:'↗', luck:'⚄', card:'▤', tax:'₩', festival:'♕', travel:'➜', island:'▥', fund:'◎' };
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
    {type:'land',name:'복양',region:'하북'},
    {type:'land',name:'업',region:'하북'},
    {type:'festival',name:'황제 축제'},
    {type:'land',name:'남피',region:'하북'},
    {type:'land',name:'북해',region:'하북'},
    {type:'land',name:'허창',region:'중원'},
    {type:'land',name:'수춘',region:'중원'},
    {type:'land',name:'진류',region:'중원'},
    {type:'fund',name:'국고 환급소'},
    {type:'land',name:'낙양 외성',region:'중원'}
  ];
  // 모서리 특수 칸 배치: 시작(좌상단), 황제 축제(우상단), 유배지(우하단), 천리마(좌하단).
  // 타일 객체를 교환해 화면 위치와 실제 이동/이벤트 인덱스를 일치시킨다.
  [[7,8],[12,14],[16,21]].forEach(([a,b])=>{const temp=TILES[a];TILES[a]=TILES[b];TILES[b]=temp;});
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
    '허창': { price:35000, rents:[3500,17000,110000,150000], buildCosts:[20000,60000,100000] },
    '복양': { price:22000, rents:[1800,9000,68000,105000], buildCosts:[15000,45000,75000] },
    '북해': { price:24000, rents:[2000,10000,75000,110000], buildCosts:[15000,45000,75000] },
    '수춘': { price:27000, rents:[2300,11500,82000,118000], buildCosts:[15000,45000,75000] }
  };
  const state = { active:false, players:[], turn:0, round:1, tiles:[], festival:null, pot:0, log:[], busy:false, lastRoll:null, selectedLordTab:null, diceRolling:false, dicePopup:false, dicePopupMessage:'', movingPlayerId:null, moveFrame:0, manageAvailableTile:null, purchaseEffect:null, upgradeEffect:null };
  const MONOPOLY_LORD_ATLAS_URL = './src/assets/monopoly-lord-atlas.png';
  const MONOPOLY_DICE_ATLAS_URL = './src/assets/monopoly-dice-atlas.png';
  let monopolyLordFrames = null, monopolyDiceFaces = null, monopolyAtlasesStarted = false;
  function preloadMonopolyAtlases() {
    if (monopolyAtlasesStarted) return;
    monopolyAtlasesStarted = true;
    const loadImage = (url, onload) => {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.onload = () => { try { onload(image); } catch (error) { console.warn('천하유람 이미지 아틀라스 처리 실패', error); } };
      image.onerror = () => console.warn('천하유람 이미지 아틀라스 로드 실패:', url);
      image.src = url;
    };
    loadImage(MONOPOLY_LORD_ATLAS_URL, image => {
      const boxes = [
        [690,78,252,318],[1029,78,248,317],[1412,78,248,317],[1750,78,249,317],
        [762,431,187,314],[1098,431,187,314],[1403,430,188,315],[1741,430,188,315],
        [762,776,187,319],[1099,776,186,317],[1403,776,187,319],[1743,776,188,318],
        [763,1124,187,320],[1098,1124,187,320],[1404,1124,186,320],[1742,1124,188,320]
      ];
      const ids = ['SHU','WEI','YUANSHAO','WU'];
      const frames = {};
      boxes.forEach((box,index) => {
        const [x,y,w,h] = box, canvas = document.createElement('canvas');
        canvas.width = 128; canvas.height = 160;
        const ctx = canvas.getContext('2d', {willReadFrequently:true});
        const scale = Math.min(116 / w, 148 / h), dw = w * scale, dh = h * scale;
        ctx.drawImage(image,x,y,w,h,(128-dw)/2,160-dh-4,dw,dh);
        const pixels = ctx.getImageData(0,0,128,160), data = pixels.data;
        for(let p=0;p<data.length;p+=4){
          const dr=data[p]-221,dg=data[p+1]-217,db=data[p+2]-206;
          const distance=Math.sqrt(dr*dr+dg*dg+db*db);
          const opacity=Math.max(0,Math.min(255,((distance-18)/24)*255));
          data[p+3]=Math.round(data[p+3]*opacity/255);
        }
        ctx.putImageData(pixels,0,0);
        const row=Math.floor(index/4),col=index%4,id=ids[row];
        if(!frames[id])frames[id]={left:[],right:[]};
        frames[id][col<2?'left':'right'].push(canvas.toDataURL('image/png'));
      });
      monopolyLordFrames=frames;
      // Atlas loading is asynchronous. Re-render the live game so the already
      // rendered fallback tokens are replaced by the newly cropped sprites.
      if(state.active) render();
    });
    loadImage(MONOPOLY_DICE_ATLAS_URL, image => {
      const boxes = [[103,569,374,374],[525,569,373,374],[946,569,374,374],[1368,569,374,374],[1790,569,373,374],[2211,569,374,374]];
      monopolyDiceFaces=boxes.map(([x,y,w,h])=>{
        const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;
        const ctx=canvas.getContext('2d');
        const scale=Math.min(116/w,116/h),dw=w*scale,dh=h*scale;
        ctx.drawImage(image,x,y,w,h,(128-dw)/2,(128-dh)/2,dw,dh);
        return canvas.toDataURL('image/png');
      });
      // Refresh an open dice popup after the six result faces become available.
      if(state.active) render();
    });
  }

  // Camera state is separate from game state so full DOM renders never reset it.
  const boardCamera = { x:0, y:0, scale:1.30, frame:0, targetX:0, targetY:0, vx:0, vy:0, lastTime:0, initialized:false };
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
    state.tiles=TILES.map(t=>({...t,...(PROPERTY_VALUES[t.name]||{}),owner:null,level:0,festival:1}));state.players.forEach(p=>p.cards=[]);
    state.turn=0;state.round=1;state.festival=null;state.pot=0;state.log=[];state.active=true;state.busy=false;state.pendingDouble=false;state.selectedLordTab=playerId;state.diceRolling=false;state.dicePopup=false;state.dicePopupMessage='';state.movingPlayerId=null;state.manageAvailableTile=null;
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
  function aiCashReserve(p){
    return Math.max(20000,Math.round(START_GOLD_3_4*0.12));
  }
  function aiLandValue(p,t){
    if(!t||t.type!=='land'||t.owner)return -Infinity;
    const region=state.tiles.filter(x=>x.type==='land'&&x.region===t.region);
    const owned=region.filter(x=>x.owner===p.id).length;
    const unowned=region.filter(x=>!x.owner).length;
    const rent=t.rents[0]||0;
    const affordability=p.gold-t.price-aiCashReserve(p);
    if(affordability<0)return -Infinity;
    const regionBonus=owned>0?26000:unowned===1?14000:0;
    const rentValue=rent*5;
    const affordabilityPenalty=Math.max(0,t.price/Math.max(1,p.gold))*18000;
    return 50000+regionBonus+rentValue-affordabilityPenalty-t.price*0.15;
  }
  function aiShouldBuy(p,t){
    return p.gold-t.price>=aiCashReserve(p)&&aiLandValue(p,t)>0;
  }
  function aiShouldUpgrade(p,t){
    if(!t||t.owner!==p.id||t.level>=3)return false;
    const cost=t.buildCosts[t.level]||0;
    if(p.gold-cost<aiCashReserve(p))return false;
    const before=rentFor(t);
    t.level++;
    const after=rentFor(t);
    t.level--;
    const gain=after-before;
    const roi=gain/Math.max(1,cost);
    const ownedRegion=state.tiles.filter(x=>x.type==='land'&&x.region===t.region).every(x=>x.owner===p.id);
    return roi>=0.12||(ownedRegion&&roi>=0.07);
  }
  function aiChooseTravelTarget(p,destinations){
    let best=null,bestScore=-Infinity;
    destinations.forEach(({tile,index})=>{
      let score=-10000;
      if(tile.type==='land'&&!tile.owner){
        score=aiLandValue(p,tile);
      }else if(tile.type==='land'&&tile.owner===p.id&&tile.level<3){
        const cost=tile.buildCosts[tile.level]||0;
        if(p.gold-cost>=aiCashReserve(p)){
          const before=rentFor(tile);tile.level++;const after=rentFor(tile);tile.level--;
          score=25000+(after-before)*2-cost*0.2;
        }
      }else if(tile.type==='fund'&&state.pot>0){
        score=35000+Math.min(50000,state.pot);
      }else if(tile.type==='card'){
        score=12000;
      }else if(tile.type==='start'){
        score=8000;
      }else if(tile.type==='luck'){
        score=5000;
      }else if(tile.type==='land'&&tile.owner!==p.id){
        const owner=state.players.find(x=>x.id===tile.owner);
        const toll=rentFor(tile);
        score=-12000-toll*2+(owner&&owner.gold>p.gold?2500:0);
      }
      if(score>bestScore){bestScore=score;best={tile,index,score};}
    });
    return best;
  }
  function aiAttackTargetScore(p,target,card){
    if(!target||!target.alive)return -Infinity;
    const hasShield=(target.cards||[]).includes('수비령');
    let score=0;
    if(card.name==='군주 약탈'){
      score=Math.min(15000,Math.max(0,target.gold))*3+Math.min(5000,target.gold)*0.2;
    }else{
      const castles=state.tiles.filter(t=>t.type==='land'&&t.owner===target.id&&t.level>0);
      castles.forEach(t=>{
        const before=rentFor(t);
        t.level--;
        const after=rentFor(t);
        t.level++;
        const damage=before-after;
        const monopoly=state.tiles.filter(x=>x.type==='land'&&x.region===t.region).every(x=>x.owner===target.id)?1.25:1;
        const festival=state.festival&&state.festival.owner===target.id&&state.festival.tile===t.name?1.35:1;
        score=Math.max(score,damage*1.5*monopoly*festival+t.level*1800);
      });
    }
    if(hasShield)score-=100000;
    if(target.gold<=aiCashReserve(target))score+=1200;
    if(target.gold>p.gold)score+=900;
    return score;
  }
  function aiChooseAttackTarget(p,rivals,card){
    return rivals.map(target=>({target,score:aiAttackTargetScore(p,target,card)}))
      .sort((a,b)=>b.score-a.score)[0]?.target||rivals[0];
  }
  function aiChooseAttackCastle(target){
    return state.tiles.filter(t=>t.type==='land'&&t.owner===target.id&&t.level>0)
      .map(t=>{
        const before=rentFor(t);
        t.level--;
        const after=rentFor(t);
        t.level++;
        const regionComplete=state.tiles.filter(x=>x.type==='land'&&x.region===t.region).every(x=>x.owner===target.id);
        const festival=state.festival&&state.festival.owner===target.id&&state.festival.tile===t.name;
        return {tile:t,score:(before-after)*(regionComplete?1.25:1)*(festival?1.35:1)+t.level*1800};
      }).sort((a,b)=>b.score-a.score)[0]?.tile||null;
  }
  function aiShouldUsePass(p,amount){
    const reserve=aiCashReserve(p);
    return amount>=Math.max(8000,p.gold*0.18)||p.gold-amount<reserve||amount>=p.gold;
  }
  function aiIncomingAttackDamage(target,card){
    if(card.name==='군주 약탈')return Math.min(15000,Math.max(0,target.gold));
    if(card.name==='성곽 파괴'){
      return state.tiles.filter(t=>t.type==='land'&&t.owner===target.id&&t.level>0)
        .reduce((best,t)=>{
          const before=rentFor(t);
          t.level--;
          const after=rentFor(t);
          t.level++;
          return Math.max(best,before-after);
        },0);
    }
    return 0;
  }
  function aiShouldUseDefenseCard(target,card){
    const damage=aiIncomingAttackDamage(target,card);
    if(damage<=0)return false;
    const threshold=card.name==='군주 약탈'?5000:4000;
    return damage>=threshold||target.gold<=aiCashReserve(target);
  }
  function aiShouldUseJailEscape(p){
    // 남은 유배 기간이 1턴이면 더블 탈출 기회를 남기고 탈출권을 보존한다.
    return (p.jailed||0)>=2;
  }
  function getMonopolySpriteFrames(id) {
    if(monopolyLordFrames && monopolyLordFrames[id]) return monopolyLordFrames[id];
    try {
      if(id==='SHU' && typeof SHU_LIUBEI_WALK_SPRITES!=='undefined') return SHU_LIUBEI_WALK_SPRITES;
      if(id==='WEI' && typeof WEI_CAOCAO_WALK_SPRITES!=='undefined') return WEI_CAOCAO_WALK_SPRITES;
      if(id==='WU' && typeof WU_SUNQUAN_WALK_SPRITES!=='undefined') return WU_SUNQUAN_WALK_SPRITES;
      if(id==='YUANSHAO' && window.YUANSHAO_WALK_SPRITES_READY && window.YUANSHAO_WALK_SPRITES) return window.YUANSHAO_WALK_SPRITES;
    } catch(error) {}
    return null;
  }
  function getMonopolySpriteSrc(player,tileIndex) {
    const frames=getMonopolySpriteFrames(player.id);
    if(!frames)return '';
    const side=tileIndex<8?'top':tileIndex<15?'right':tileIndex<22?'bottom':'left';
    const facing=(side==='bottom'||side==='left')?'left':'right';
    const directionFrames=frames[facing]||frames.right||[];
    const frame=state.movingPlayerId===player.id?(state.moveFrame||0)%Math.max(1,directionFrames.length):0;
    return directionFrames[frame]||directionFrames[0]||'';
  }
  function boardTrackCoords(){
    const coords=[];
    for(let c=0;c<8;c++)coords.push([0,c]);
    for(let r=1;r<8;r++)coords.push([r,7]);
    for(let c=6;c>=0;c--)coords.push([7,c]);
    for(let r=6;r>=1;r--)coords.push([r,0]);
    return coords;
  }
  function drawBoardMinimap(){
    const canvas=document.querySelector('#monopoly-mode .mono-minimap-canvas');
    const viewport=document.querySelector('#monopoly-mode .mono-camera-viewport');
    const board=document.querySelector('#monopoly-mode .mono-board');
    if(!canvas||!viewport||!board)return;
    const ctx=canvas.getContext('2d');if(!ctx)return;
    const w=canvas.width,h=canvas.height,cell=w/8;
    ctx.clearRect(0,0,w,h);ctx.fillStyle='#172820';ctx.fillRect(0,0,w,h);
    const coords=boardTrackCoords();
    coords.forEach((point,index)=>{
      const [r,c]=point,tile=state.tiles[index];
      const owner=tile&&tile.owner?LORDS.find(l=>l.id===tile.owner):null;
      ctx.fillStyle=owner?owner.color:(tile&&tile.type==='land'?'#d5b77c':'#b78c4d');
      ctx.fillRect(c*cell+1,r*cell+1,cell-2,cell-2);
      if(tile&&tile.type!=='land'){
        ctx.fillStyle='#38271b';ctx.font='bold 8px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText(index===0?'出':tile.type==='card'?'天':tile.type==='travel'?'馬':tile.type==='island'?'配':tile.type==='tax'?'稅':tile.type==='fund'?'庫':tile.type==='festival'?'宴':'運',(c+.5)*cell,(r+.5)*cell);
      }
    });
    state.players.filter(p=>p.alive).forEach(p=>{
      const point=coords[p.pos];if(!point)return;
      ctx.beginPath();ctx.arc((point[1]+.5)*cell,(point[0]+.5)*cell,3.4,0,Math.PI*2);
      ctx.fillStyle=p.color;ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle='#fff5d8';ctx.stroke();
    });
    const boardW=board.offsetWidth,boardH=board.offsetHeight,scale=boardCamera.scale;
    if(boardW&&boardH&&scale){
      const left=(-boardCamera.x/scale)/boardW*8,top=(-boardCamera.y/scale)/boardH*8;
      const viewW=viewport.clientWidth/scale/boardW*8,viewH=viewport.clientHeight/scale/boardH*8;
      ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(left*cell,top*cell,viewW*cell,viewH*cell);
      ctx.strokeStyle='#17130d';ctx.lineWidth=1;ctx.strokeRect(left*cell+1,top*cell+1,Math.max(0,viewW*cell-2),Math.max(0,viewH*cell-2));
    }
  }
  let purchaseEffectTimer=0;
  function showPurchaseEffect(tileIndex,ownerId,onComplete){
    const token=Date.now()+Math.random();
    state.purchaseEffect={tileIndex,ownerId,token};
    render();
    if(purchaseEffectTimer)clearTimeout(purchaseEffectTimer);
    purchaseEffectTimer=setTimeout(()=>{
      if(state.purchaseEffect&&state.purchaseEffect.token===token){
        state.purchaseEffect=null;
        render();
        purchaseEffectTimer=0;
        if(onComplete)onComplete();
      }
    },1150);
  }
  let upgradeEffectTimer=0;
  function showUpgradeEffect(tileIndex,level,onComplete){
    const reducedMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reducedMotion){if(onComplete)onComplete();return;}
    const token=Date.now()+Math.random();
    state.upgradeEffect={tileIndex,level,token};
    render();
    if(upgradeEffectTimer)clearTimeout(upgradeEffectTimer);
    upgradeEffectTimer=setTimeout(()=>{
      if(state.upgradeEffect&&state.upgradeEffect.token===token){
        state.upgradeEffect=null;
        render();
        upgradeEffectTimer=0;
        if(onComplete)onComplete();
      }
    },1050);
  }
  function updateBoardCamera(player, immediate=false){
    const viewport=document.querySelector('#monopoly-mode .mono-camera-viewport');
    const layer=document.querySelector('#monopoly-mode .mono-camera-layer');
    const board=document.querySelector('#monopoly-mode .mono-board');
    if(!viewport||!layer||!board||!player)return;
    const point=boardTrackCoords()[player.pos]||[0,0];
    const width=board.offsetWidth,height=board.offsetHeight;
    if(!width||!height)return;
    const centerX=(viewport.clientWidth-width)/2+width*(point[1]+0.5)/8;
    const centerY=height*(point[0]+0.5)/8;
    const clampCameraOffset=(offset,viewportSize,boardSize)=>{
      const scaledSize=boardSize*boardCamera.scale;
      if(scaledSize<=viewportSize)return (viewportSize-scaledSize)/2;
      return Math.max(viewportSize-scaledSize,Math.min(0,offset));
    };
    boardCamera.targetX=clampCameraOffset(viewport.clientWidth/2-centerX*boardCamera.scale,viewport.clientWidth,width);
    boardCamera.targetY=clampCameraOffset(viewport.clientHeight/2-centerY*boardCamera.scale,viewport.clientHeight,height);
    if(immediate||!boardCamera.initialized){
      boardCamera.x=boardCamera.targetX;boardCamera.y=boardCamera.targetY;
      boardCamera.vx=0;boardCamera.vy=0;boardCamera.initialized=true;
      if(boardCamera.frame)cancelAnimationFrame(boardCamera.frame);
      boardCamera.frame=0;boardCamera.lastTime=0;
      layer.style.transform='translate3d('+boardCamera.x+'px,'+boardCamera.y+'px,0) scale('+boardCamera.scale+')';
      return;
    }
    if(boardCamera.frame)return;
    const tick=timestamp=>{
      // render() replaces the mode DOM, so reacquire the live layer on every frame.
      const liveLayer=document.querySelector('#monopoly-mode .mono-camera-layer');
      if(!liveLayer){boardCamera.frame=0;boardCamera.lastTime=0;return;}
      const dt=boardCamera.lastTime?Math.min(0.05,Math.max(0.001,(timestamp-boardCamera.lastTime)/1000)):1/60;
      boardCamera.lastTime=timestamp;
      const stiffness=105,damping=20;
      boardCamera.vx+=(boardCamera.targetX-boardCamera.x)*stiffness*dt-boardCamera.vx*damping*dt;
      boardCamera.vy+=(boardCamera.targetY-boardCamera.y)*stiffness*dt-boardCamera.vy*damping*dt;
      boardCamera.x+=boardCamera.vx*dt;boardCamera.y+=boardCamera.vy*dt;
      const liveViewport=document.querySelector('#monopoly-mode .mono-camera-viewport');
      const liveBoard=document.querySelector('#monopoly-mode .mono-board');
      if(liveViewport&&liveBoard){
        const clampAxis=(value,viewportSize,boardSize)=>{
          const scaledSize=boardSize*boardCamera.scale;
          if(scaledSize<=viewportSize)return (viewportSize-scaledSize)/2;
          return Math.max(viewportSize-scaledSize,Math.min(0,value));
        };
        const boundedX=clampAxis(boardCamera.x,liveViewport.clientWidth,liveBoard.offsetWidth);
        const boundedY=clampAxis(boardCamera.y,liveViewport.clientHeight,liveBoard.offsetHeight);
        if(boundedX!==boardCamera.x){boardCamera.x=boundedX;boardCamera.vx=0;}
        if(boundedY!==boardCamera.y){boardCamera.y=boundedY;boardCamera.vy=0;}
      }
      liveLayer.style.transform='translate3d('+boardCamera.x+'px,'+boardCamera.y+'px,0) scale('+boardCamera.scale+')';
      drawBoardMinimap();
      if(Math.abs(boardCamera.targetX-boardCamera.x)<0.35&&Math.abs(boardCamera.targetY-boardCamera.y)<0.35&&Math.abs(boardCamera.vx)<0.8&&Math.abs(boardCamera.vy)<0.8){
        boardCamera.x=boardCamera.targetX;boardCamera.y=boardCamera.targetY;boardCamera.vx=0;boardCamera.vy=0;
        liveLayer.style.transform='translate3d('+boardCamera.x+'px,'+boardCamera.y+'px,0) scale('+boardCamera.scale+')';
        boardCamera.frame=0;boardCamera.lastTime=0;return;
      }
      boardCamera.frame=requestAnimationFrame(tick);
    };
    boardCamera.frame=requestAnimationFrame(tick);
  }
  function diceFaceMarkup(value){
    const face=Math.max(1,Math.min(6,Number(value)||1));
    if(monopolyDiceFaces && monopolyDiceFaces[face-1]) {
      return '<img class="mono-popup-die-image" src="'+monopolyDiceFaces[face-1]+'" alt="'+face+' 눈 주사위">';
    }
    const patterns={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
    const redPips={1:[4],2:[8],3:[4],4:[2,6],5:[4],6:[3,5]};
    const active=patterns[face],red=redPips[face];
    return '<span class="mono-popup-die mono-popup-die-final" role="img" aria-label="'+face+' 눈 주사위">'+Array.from({length:9},(_,i)=>'<i class="'+(active.includes(i)?'mono-die-pip'+(red.includes(i)?' is-red':''):'mono-die-empty')+'"></i>').join('')+'</span>';
  }
  function render() {
    const root=document.getElementById('monopoly-mode'); if(!root)return;
    const cells=Array(64).fill('');
    const coords=boardTrackCoords();
    TILES.forEach((tile,i)=>{
      const [r,c]=coords[i], t=state.tiles[i], prop=t.type==='land';
      const owner=prop&&t.owner?LORDS.find(x=>x.id===t.owner):null;
      const occupants=state.players.filter(p=>p.alive&&p.pos===i).map(p=>{
        const sprite=getMonopolySpriteSrc(p,i);
        return '<i class="mono-token mono-token-'+p.id.toLowerCase()+(state.movingPlayerId===p.id?' is-moving':'')+'" title="'+esc(p.name)+'" aria-label="'+esc(p.name)+'" style="--token:'+p.color+'">'+(sprite?'<img src="'+sprite+'" alt="" draggable="false">':'<span>'+esc(p.name.slice(0,1))+'</span>')+'</i>';
      }).join('');
      const levelNames=['미점령','성터','소성','중성','대성'];
      const detail=prop?(owner?owner.name+' 소유':'매입 가능'):t.type==='start'?'완주 보상':t.type==='tax'?'금화 납부':t.type==='card'?'운명 카드':t.type==='festival'?'축제 효과':t.type==='travel'?'원하는 곳으로 이동':t.type==='island'?'3턴 유배':t.type==='luck'?'금화 도전':t.type==='fund'?'공동 국고':'특수 칸';
      const typeClass=prop?'mono-land':'mono-special mono-'+t.type;
      const side=i<8?'top':i<15?'right':i<22?'bottom':'left';
      const buildings=owner&&t.level>0?'<i class="mono-building level-'+t.level+(state.upgradeEffect&&state.upgradeEffect.tileIndex===i&&state.upgradeEffect.level===t.level?' is-upgrade-new':'')+'" aria-label="'+['','소성','중성','대성'][t.level]+'"></i>':'';
      const propertyMarker=prop?'<span class="mono-property-marker '+(owner?'is-owned-marker':'is-unowned-marker')+'">'+(owner?'<i class="mono-owner-crest mono-crest-'+owner.id.toLowerCase()+'" aria-hidden="true">'+esc(LORD_EMBLEMS[owner.id]||owner.name.slice(0,1))+'</i>'+buildings:'<i class="mono-unclaimed-mark"></i>')+'</span>':'';
      const tileFooter=prop?(owner?owner.name:levelNames[0]):t.type==='start'?'월급':t.type==='festival'?'황제 축제':t.type==='travel'?'천리마':t.type==='card'?'천명패':t.type==='island'?'유배지':t.type==='luck'?'천운 시험':t.type==='tax'?'공납':t.type==='fund'?'환급':'특수';
      const specialArt=!prop?'<span class="mono-special-art mono-art-'+t.type+'" aria-hidden="true"><i>'+esc(SPECIAL_GLYPHS[t.type]||'·')+'</i></span>':'';
      cells[r*8+c]='<button type="button" class="mono-tile mono-side-'+side+' '+typeClass+(prop?' mono-region-'+Object.keys(REGIONS).indexOf(t.region):'')+(owner?' is-owned level-'+t.level:' is-unowned')+(state.purchaseEffect&&state.purchaseEffect.tileIndex===i?' is-purchase-flash':'')+(state.upgradeEffect&&state.upgradeEffect.tileIndex===i?' is-upgrade-flash':'')+(occupants?' has-player':'')+'" style="grid-row:'+(r+1)+';grid-column:'+(c+1)+';--tile-accent:'+(prop?REGIONS[t.region].color:'#9a7438')+(owner?';--owner-color:'+owner.color:'')+'" onclick="window.__monopolyTileInfo('+i+')" aria-label="'+esc(t.name)+', '+esc(detail)+'"><small class="mono-tile-index">'+(i+1)+'</small>'+specialArt+'<b class="mono-tile-name">'+esc(t.name)+'</b><span class="mono-tile-region">'+esc(prop?t.region:detail)+'</span><strong class="mono-tile-owner">'+esc(tileFooter)+'</strong>'+propertyMarker+'<em>'+occupants+'</em></button>';
    });
    const current=getPlayer();
    const currentTile=current?state.tiles[current.pos]:null;
    const selected=state.players.find(p=>p.id===state.selectedLordTab)||current||state.players[0];
    const owned=selected?state.tiles.filter(t=>t.type==='land'&&t.owner===selected.id):[];
    const levels=[0,0,0,0];
    owned.forEach(t=>levels[t.level]++);
    const playerTabs=state.players.map(p=>'<button type="button" class="mono-lord-tab '+(selected&&selected.id===p.id?'is-selected ':'')+(p.alive?'':'is-dead ')+(current&&current.id===p.id?'is-turn':'')+'" style="--player-color:'+p.color+'" onclick="window.__monopolySelectLord(\''+p.id+'\')"><i class="mono-lord-emblem mono-crest-'+p.id.toLowerCase()+'" aria-hidden="true">'+esc(LORD_EMBLEMS[p.id]||p.name.slice(0,1))+'</i><b>'+esc(p.name)+'</b><small>'+(current&&current.id===p.id?'차례':p.alive?'생존':'탈락')+'</small></button>').join('');

    const lordPanel=selected?'<div class="mono-lord-detail"><div class="mono-lord-summary"><strong><i class="mono-lord-emblem mono-crest-'+selected.id.toLowerCase()+'" aria-hidden="true">'+esc(LORD_EMBLEMS[selected.id]||selected.name.slice(0,1))+'</i>'+esc(selected.name)+' 군주</strong><b>'+money(selected.gold)+'</b></div><div class="mono-lord-stats"><span>위치 <b>'+(selected.pos+1)+' · '+esc(TILES[selected.pos].name)+'</b></span><span>보유 성 <b>'+owned.length+'곳</b></span><span>발전 <b>소성 '+levels[1]+' · 중성 '+levels[2]+' · 대성 '+levels[3]+'</b></span><span>상태 <b>'+(selected.alive?(selected.jailed?'유배 '+selected.jailed+'턴':'정상'):'탈락')+'</b></span></div><div class="mono-owned-list">'+(owned.length?owned.map(t=>'<span>'+esc(t.name)+' <b>'+['땅','소성','중성','대성'][t.level]+'</b></span>').join(''):'보유한 성이 없습니다.')+'</div></div>':'';
    const centerPanel='<section class="mono-control-panel"><div class="mono-actions"><button class="mono-roll" type="button" onclick="window.__monopolyRoll()" '+(state.busy||!current||!current.alive?'disabled':'')+'><span aria-hidden="true">🎲</span> 주사위 굴리기</button><button class="mono-cards" type="button" onclick="window.__monopolyCards()"><span aria-hidden="true">▤</span> 천명패 '+((current&&current.cards)?current.cards.length:0)+'</button></div></section>';
    root.innerHTML='<div class="mono-shell"><header class="mono-header"><div class="mono-brand"><small>三國志 · 天下遊覽</small><h2>천하유람</h2></div><div class="mono-header-meta"><span>ROUND '+state.round+'</span><button type="button" onclick="window.__monopolyExit()">나가기</button></div></header>'+
      '<section class="mono-camera-viewport"><div class="mono-camera-layer"><div class="mono-board-wrap"><div class="mono-board">'+cells.join('')+'</div></div></div></section><section class="mono-command-card"><div class="mono-minimap-panel"><canvas class="mono-minimap-canvas" width="160" height="160" aria-label="28칸 보드 미니맵"></canvas></div>'+centerPanel+'</section>'+
      '<section class="mono-bottom"><div class="mono-section-title"><b>군주 현황</b><span>'+state.players.filter(p=>p.alive).length+'명 생존</span></div><nav class="mono-lord-tabs" aria-label="군주 선택">'+playerTabs+'</nav>'+lordPanel+'</section></div>'+(state.dicePopup?'<div class="mono-dice-overlay" role="status" aria-live="polite"><div class="mono-dice-popup"><div class="mono-dice-popup-title">'+(state.diceRolling?'주사위 굴리는 중':'주사위 결과')+'</div><div class="mono-dice-popup-pair">'+(state.diceRolling?'<img class="mono-dice-roll-gif" src="https://github.com/user-attachments/assets/15919d70-9b50-497f-aea7-0d40436378c7" alt="나무 탁자 위에서 굴러가는 주사위 애니메이션"><div class="mono-dice-roll-reduced">🎲　🎲</div>':diceFaceMarkup(state.lastRoll?state.lastRoll[0]:1)+diceFaceMarkup(state.lastRoll?state.lastRoll[1]:1))+'</div><strong class="mono-dice-popup-result">'+(state.diceRolling?'운명의 눈을 확인합니다…':esc(state.dicePopupMessage))+'</strong></div></div>':'');
    const focusPlayer=state.players.find(p=>p.id===state.movingPlayerId&&p.alive)||current;
    updateBoardCamera(focusPlayer);
    drawBoardMinimap();
  }
  function createRoot() {
    preloadMonopolyAtlases();
    let root=document.getElementById('monopoly-mode');
    if(!root){root=document.createElement('div');root.id='monopoly-mode';document.getElementById('app-shell').appendChild(root);}
    root.classList.remove('hidden');
    if(!document.getElementById('monopoly-style')){
      const style=document.createElement('style');style.id='monopoly-style';
      style.textContent='#monopoly-mode{position:absolute;inset:0;z-index:90;overflow:auto;background:#241a13;color:#2d2218;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Noto Sans KR",sans-serif;overscroll-behavior:contain}.mono-shell{min-height:100%;padding:10px;display:flex;flex-direction:column;gap:10px;background:radial-gradient(ellipse at 50% 15%,#fff9e9 0%,#ead9b9 58%,#d7bd91 100%)}.mono-header{display:flex;align-items:center;justify-content:space-between;gap:8px;background:linear-gradient(115deg,#24170f,#51351f);color:#f8e7bc;padding:11px 13px;border:1px solid #c39a52;border-radius:13px;box-shadow:0 4px 12px #49331d33}.mono-brand small{display:block;font-size:9px;letter-spacing:2px;color:#d8b978}.mono-brand h2{font-family:serif;font-size:23px;line-height:1.2;font-weight:900;letter-spacing:1px}.mono-header-meta{display:flex;align-items:center;gap:8px}.mono-header-meta span{font-size:9px;font-weight:900;letter-spacing:1px;color:#e9c77e}.mono-header button{background:#6f201b;color:#fff4d8;border:1px solid #bd8e4b;border-radius:8px;padding:8px 10px;font-size:10px;font-weight:800}.mono-board-wrap{width:100%;display:flex;justify-content:center}.mono-board{width:min(100%,620px);display:grid;grid-template:repeat(8,minmax(0,1fr))/repeat(8,minmax(0,1fr));gap:3px;aspect-ratio:1/1;padding:5px;border:2px solid #9d7138;border-radius:14px;background:linear-gradient(145deg,#9d7540,#604326);box-shadow:0 8px 20px #4a321f33,inset 0 0 0 1px #e7c987}.mono-tile{position:relative;min-width:0;min-height:0;overflow:hidden;border:1px solid #bda77d;border-radius:5px;background:#fff9e9;padding:5px 2px 3px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;text-align:center;color:#352719;box-shadow:0 1px 2px #3d2b1820;transition:filter .15s,transform .15s}.mono-tile:before{content:"";position:absolute;top:0;left:0;right:0;height:4px;background:var(--tile-accent)}.mono-tile:active{filter:brightness(.94);transform:scale(.97)}.mono-tile small{font-size:clamp(6px,1.7vw,9px);line-height:1;color:#8c795c}.mono-tile b{font-size:clamp(7px,2.2vw,12px);line-height:1.12;word-break:keep-all;overflow-wrap:anywhere}.mono-tile span{font-size:clamp(5px,1.45vw,8px);line-height:1.05;color:#77654d;word-break:keep-all}.mono-tile strong{font-size:clamp(5px,1.5vw,8px);line-height:1.05;color:#70451e;word-break:keep-all}.mono-tile.is-owned{background:linear-gradient(180deg,#fffdf5,#f2e5c9);border-color:var(--owner-color)}.mono-tile.is-owned strong{color:var(--owner-color);font-weight:900}.mono-tile em{display:flex;gap:2px;min-height:12px;font-style:normal;flex-wrap:wrap;justify-content:center;align-items:center}.mono-tile i{font-style:normal;color:white;border-radius:50%;width:clamp(10px,3vw,16px);height:clamp(10px,3vw,16px);font-size:clamp(6px,1.6vw,9px);font-weight:900;display:grid;place-items:center;background:var(--token);border:1px solid #fff;box-shadow:0 1px 2px #0005}.mono-special{background:linear-gradient(150deg,#f6e8c9,#ead4a9)}.mono-start{background:linear-gradient(150deg,#f9edc9,#e4c27d)}.mono-festival{background:linear-gradient(150deg,#fff0cf,#e9c27b)}.mono-travel{background:linear-gradient(150deg,#e4f0e3,#bdd3b5)}.mono-card{background:linear-gradient(150deg,#f1e5f6,#d7c0e2)}.mono-center{grid-row:2/8;grid-column:2/8;min-width:0;border:1px solid #b18a4d;border-radius:10px;background:radial-gradient(ellipse at 50% 10%,#fffdf4,#e8d4ad 78%);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:clamp(4px,2vw,14px);gap:clamp(3px,1.1vw,8px);box-shadow:inset 0 0 0 3px #f6e8c8,inset 0 0 20px #a57c3c22}.mono-seal{width:clamp(32px,9vw,58px);height:clamp(32px,9vw,58px);display:grid;place-items:center;border:2px solid #a33b2c;border-radius:50%;color:#9b3028;font-family:serif;font-weight:900;font-size:clamp(7px,2vw,12px);letter-spacing:1px;transform:rotate(-8deg);box-shadow:inset 0 0 0 2px #f4dfb7}.mono-center>b{font-family:serif;font-size:clamp(10px,3vw,21px);font-weight:900;color:#4b2d19;word-break:keep-all}.mono-tagline{font-size:clamp(5px,1.5vw,9px);color:#806746;word-break:keep-all}.mono-turn-card{width:92%;padding:5px 4px;border:1px solid #c5a66f;border-radius:7px;background:#fff9e9cc;display:flex;flex-direction:column;gap:2px}.mono-turn-card small{font-size:clamp(5px,1.4vw,8px);color:#826b4c}.mono-turn-card strong{font-size:clamp(9px,2.5vw,16px);color:#8d2b22}.mono-turn-card span{font-size:clamp(6px,1.7vw,10px);font-weight:900;color:#8a5b1f}.mono-dice{font-size:clamp(12px,3.5vw,22px);font-weight:900;color:#8f1d1d;letter-spacing:2px}.mono-actions{width:100%;display:flex;flex-direction:column;gap:4px}.mono-actions button{width:100%;border-radius:7px;padding:clamp(5px,1.5vw,9px) 3px;font-size:clamp(7px,1.9vw,11px);font-weight:900;line-height:1.1}.mono-roll{background:linear-gradient(180deg,#9d3429,#701d19);color:#fff4dd;border:1px solid #d4a65d;box-shadow:0 2px 4px #5c201b33}.mono-manage{background:#f8edd5;color:#623e20;border:1px solid #b58b4e}.mono-actions button:disabled{opacity:.42;filter:grayscale(1)}.mono-salary{font-size:clamp(5px,1.4vw,8px);color:#796345;word-break:keep-all}.mono-bottom{width:min(100%,620px);margin:0 auto;display:flex;flex-direction:column;gap:8px}.mono-section-title{display:flex;align-items:center;justify-content:space-between;color:#56391f;padding:0 2px}.mono-section-title b{font-family:serif;font-size:13px;font-weight:900}.mono-section-title span{font-size:9px;color:#8a704d}.mono-players{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.mono-player{min-width:0;border:1px solid #c9b58e;border-left:4px solid var(--player-color);border-radius:9px;background:#fffaf0;padding:7px 8px;display:flex;flex-direction:column;gap:3px;box-shadow:0 2px 5px #4c34151a}.mono-player.is-active{background:#fff2cc;border-color:#bd914b;box-shadow:0 0 0 1px #bd914b55,0 3px 8px #4c341522}.mono-player.dead{opacity:.42;filter:grayscale(1)}.mono-player-head{display:flex;align-items:center;gap:5px;min-width:0}.mono-player-head i{width:8px;height:8px;border-radius:50%;background:var(--player-color);flex:0 0 auto}.mono-player-head b{font-size:10px;color:#49301b}.mono-player-head small{margin-left:auto;font-size:8px;color:#8c6b3e;white-space:nowrap}.mono-player>strong{font-size:12px;color:#8b5b19;font-weight:900;overflow-wrap:anywhere}.mono-player>span{font-size:8px;color:#806b50}.mono-log-wrap{display:flex;flex-direction:column;gap:5px}.mono-log{background:#fffaf0;border:1px solid #c5a059;border-radius:9px;padding:7px 9px;max-height:120px;overflow:auto;box-shadow:inset 0 1px 3px #4b34141a}.mono-log p{font-size:9px;line-height:1.45;padding:4px 0;color:#58442d;border-bottom:1px solid #eee0c8}.mono-log p:last-child{border-bottom:0}.mono-log p b{display:inline-block;margin-right:5px;padding:1px 4px;border-radius:4px;background:#8f2c22;color:#fff3d8;font-size:7px}.mono-action{position:fixed;inset:0;z-index:95;background:#1d140dcc;display:grid;place-items:center;padding:16px;backdrop-filter:blur(3px)}.mono-dialog{width:100%;max-width:380px;max-height:85vh;overflow:auto;background:linear-gradient(150deg,#fffaf0,#f0dfbd);border:2px solid #bd9655;border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:9px;box-shadow:0 14px 40px #0006}.mono-dialog h3{font-family:serif;font-size:19px;font-weight:900;color:#56351e}.mono-dialog p{font-size:12px;line-height:1.6;color:#59452e}.mono-dialog button{border:1px solid #b58a48;border-radius:8px;padding:10px;font-size:12px;font-weight:900;background:#f1e3c8;color:#52361e}.mono-dialog button.primary{background:linear-gradient(180deg,#9d3429,#701d19);color:#fff4df;border-color:#d2a45d}@media(min-width:700px){.mono-shell{align-items:center;padding:16px;gap:12px}.mono-header,.mono-bottom{width:min(100%,620px)}.mono-players{grid-template-columns:repeat(4,minmax(0,1fr))}.mono-player{padding:9px}.mono-player>strong{font-size:13px}}@media(max-width:360px){.mono-shell{padding:6px;gap:7px}.mono-board{gap:2px;padding:3px}.mono-tile{gap:2px;padding:4px 1px 2px}.mono-tile b{font-size:7px}.mono-tile span,.mono-tile strong{font-size:5px}.mono-center{gap:3px;padding:3px}.mono-actions button{font-size:7px}.mono-player{padding:6px}.mono-player-head b{font-size:9px}}';


      style.textContent += `
      /* v228: three-quarter pixel-art bonus-game look */
      #monopoly-mode{background:#182b25;color:#f5e8bf;image-rendering:pixelated}
      .mono-shell{background-color:#284b3b;background-image:linear-gradient(45deg,#315744 25%,transparent 25%,transparent 75%,#315744 75%),linear-gradient(45deg,#315744 25%,#244333 25%,#244333 75%,#315744 75%);background-size:16px 16px;background-position:0 0,8px 8px;padding:8px;gap:8px}
      .mono-header{background:#243c35;color:#f8e7a7;border:3px solid #101f1b;border-radius:2px;box-shadow:4px 4px 0 #101f1b;padding:9px 11px;position:relative}
      .mono-header:after{content:"";position:absolute;left:5px;right:5px;bottom:3px;height:2px;background:#597b58}
      .mono-brand small{font-family:monospace;letter-spacing:2px;color:#a9ce91}.mono-brand h2{font-family:monospace;font-size:21px;letter-spacing:1px;text-shadow:2px 2px 0 #111f1b}
      .mono-header-meta span{font-family:monospace;color:#f6d77c}.mono-header button{background:#a74636;border:2px solid #111f1b;border-radius:2px;box-shadow:2px 2px 0 #111f1b;color:#fff0ca}
      .mono-board{gap:3px;padding:6px;border:4px solid #17251f;border-radius:2px;background:#79543a;box-shadow:5px 5px 0 #111f1b,inset 0 0 0 3px #bd995d;position:relative}
      .mono-board:before{content:"";position:absolute;inset:5px;pointer-events:none;border:2px dashed #d6b46d;opacity:.65;z-index:0}
      .mono-tile{border:2px solid #26362b;border-radius:1px;background-color:#f2dca4;background-image:linear-gradient(135deg,#fff0c2 25%,transparent 25%),linear-gradient(315deg,#e5c987 25%,transparent 25%);background-size:8px 8px;padding:4px 2px 3px;gap:2px;box-shadow:2px 2px 0 #17251f;image-rendering:pixelated}
      .mono-tile:before{height:5px;border-bottom:2px solid #26362b}
      .mono-tile:after{content:"";position:absolute;right:3px;top:7px;width:8px;height:8px;background:#d99c4d;clip-path:polygon(50% 0,100% 35%,100% 100%,0 100%,0 35%);opacity:.8}
      .mono-tile b{font-family:monospace;font-size:clamp(7px,2vw,11px);font-weight:900;color:#30291d;text-shadow:1px 1px 0 #fff0c7}
      .mono-tile small,.mono-tile span,.mono-tile strong{font-family:monospace;font-weight:800}.mono-tile small{color:#665339}.mono-tile span{color:#66543b}.mono-tile strong{color:#6f3927}
      .mono-tile.is-owned{background-color:#f8e9bb;background-image:repeating-linear-gradient(0deg,transparent 0 5px,#e6d49c 5px 6px);border-color:#26362b;box-shadow:2px 2px 0 #17251f,inset 0 -4px 0 var(--owner-color)}
      .mono-tile.is-owned strong{color:var(--owner-color);text-shadow:1px 1px 0 #fff}.mono-tile i{border:2px solid #1d2a23;border-radius:1px;box-shadow:2px 2px 0 #17251f;font-family:monospace}
      .mono-special{background-color:#d7e5a6;background-image:repeating-linear-gradient(135deg,#d7e5a6 0 5px,#c1d38d 5px 7px)}
      .mono-start{background-color:#edbb63;background-image:repeating-linear-gradient(0deg,#edbb63 0 5px,#d99c4d 5px 7px)}
      .mono-festival{background-color:#f3d37c;background-image:repeating-linear-gradient(45deg,#f3d37c 0 4px,#e7b95c 4px 6px)}
      .mono-travel{background-color:#a9d3a0;background-image:repeating-linear-gradient(0deg,#a9d3a0 0 5px,#8fbd8b 5px 7px)}
      .mono-card{background-color:#cbb1db;background-image:repeating-linear-gradient(45deg,#cbb1db 0 5px,#b69acb 5px 7px)}
      .mono-center{border:3px solid #26362b;border-radius:1px;background-color:#9cc17e;background-image:linear-gradient(45deg,#a8ca89 25%,transparent 25%,transparent 75%,#a8ca89 75%),linear-gradient(45deg,#8fb574 25%,#a1c582 25%,#a1c582 75%,#8fb574 75%);background-size:16px 16px;background-position:0 0,8px 8px;box-shadow:inset 0 0 0 3px #d9e5a5,4px 4px 0 #17251f;position:relative;overflow:hidden}
      .mono-center:before{content:"";position:absolute;left:50%;top:9%;width:34%;height:22%;transform:translateX(-50%);background:#b8a06a;clip-path:polygon(50% 0,100% 35%,90% 100%,10% 100%,0 35%);border-bottom:5px solid #765338;filter:drop-shadow(3px 3px 0 #293b2d);opacity:.85}
      .mono-seal{z-index:1;width:clamp(30px,8vw,52px);height:clamp(30px,8vw,52px);border:3px solid #73372c;border-radius:1px;background:#f2d78e;color:#853b2d;font-family:monospace;transform:rotate(-4deg);box-shadow:3px 3px 0 #26362b,inset 0 0 0 2px #fff0c4}
      .mono-center>b,.mono-tagline,.mono-turn-card,.mono-dice,.mono-actions,.mono-salary{z-index:1}.mono-center>b{font-family:monospace;color:#20382b;text-shadow:1px 1px 0 #e6edb8}
      .mono-tagline{color:#36523a;font-family:monospace;font-weight:800}.mono-turn-card{border:2px solid #314735;border-radius:1px;background:#f4e5b9;box-shadow:3px 3px 0 #26362b}
      .mono-turn-card small,.mono-turn-card strong,.mono-turn-card span{font-family:monospace}.mono-turn-card strong{color:#963c30}.mono-dice{color:#8c2f2c;text-shadow:2px 2px 0 #f8e7b8}
      .mono-actions button{border-radius:1px;border:2px solid #1d2b24;box-shadow:3px 3px 0 #17251f;font-family:monospace}.mono-roll{background:#bd5140;color:#fff0c8;border-color:#24362b}.mono-manage{background:#ead08d;color:#3f3825;border-color:#24362b}
      .mono-actions button:disabled{box-shadow:1px 1px 0 #17251f}.mono-salary{font-family:monospace;color:#304a35;font-weight:800}
      .mono-section-title{color:#f4e4b6;text-shadow:2px 2px 0 #14271f}.mono-section-title b{font-family:monospace;font-size:12px}.mono-section-title span{color:#d3e0a5;font-family:monospace}
      .mono-player{border:2px solid #26362b;border-left:5px solid var(--player-color);border-radius:1px;background:#f2e2b8;box-shadow:3px 3px 0 #17251f;padding:7px}
      .mono-player.is-active{background:#ffe6a0;border-color:#182820;box-shadow:0 0 0 2px #f4d47b,3px 3px 0 #17251f}
      .mono-player-head b,.mono-player-head small,.mono-player>strong,.mono-player>span{font-family:monospace}.mono-player-head b{color:#2f3928}.mono-player-head small{color:#775a31}.mono-player>strong{color:#8c4e24}.mono-player>span{color:#67553a}
      .mono-log{border:2px solid #26362b;border-radius:1px;background:#f2e4bd;box-shadow:3px 3px 0 #17251f}.mono-log p{font-family:monospace;color:#4b4632;border-bottom:1px dashed #c5b17c}.mono-log p b{border-radius:1px;background:#a43f32}
      .mono-action{background:#14241edb;backdrop-filter:none}.mono-dialog{border:3px solid #26362b;border-radius:1px;background:#f2e2b8;box-shadow:5px 5px 0 #101d18;padding:14px}
      .mono-dialog h3,.mono-dialog p,.mono-dialog button{font-family:monospace}.mono-dialog button{border:2px solid #26362b;border-radius:1px;box-shadow:2px 2px 0 #17251f}.mono-dialog button.primary{background:#a94335;border-color:#26362b;color:#fff0c8}
      /* v229: isometric three-quarter board and miniature lord pieces */
      .mono-board-wrap{perspective:1100px;padding:0 8px 15px;overflow:visible}
      .mono-board{transform:perspective(1100px) rotateX(13deg) rotateY(-5deg);transform-style:preserve-3d;box-shadow:8px 12px 0 #15251e,12px 18px 0 #101c17,0 24px 28px #08130f88,inset 0 0 0 3px #d4b56d}
      .mono-board:after{content:"";position:absolute;left:7px;right:-8px;bottom:-13px;height:11px;background:linear-gradient(180deg,#8e653e,#4d3424);border:2px solid #17251f;transform:skewX(38deg);transform-origin:top;z-index:-1;box-shadow:4px 4px 0 #101c17}
      .mono-tile{transform:translateZ(4px);box-shadow:0 4px 0 #26372b,2px 6px 0 #17251f;overflow:visible}
      .mono-tile:active{filter:brightness(.94);transform:translateY(2px) translateZ(1px)}
      .mono-tile.is-owned{box-shadow:0 4px 0 #26372b,2px 6px 0 #17251f,inset 0 -4px 0 var(--owner-color)}
      .mono-tile em{position:relative;z-index:2;min-height:clamp(16px,4vw,23px);gap:3px;align-items:flex-end}
      .mono-tile i.mono-token{position:relative;display:block;flex:0 0 auto;width:clamp(23px,6vw,34px);height:clamp(29px,7.5vw,43px);padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;filter:drop-shadow(1px 2px 1px #17251f)}
      .mono-tile i.mono-token:before,.mono-tile i.mono-token:after{content:none}
      .mono-tile i.mono-token img{display:block;width:100%;height:100%;object-fit:contain;image-rendering:pixelated}
      .mono-tile i.mono-token span{display:grid;place-items:center;width:100%;height:100%;color:#fff4d4;font:900 10px/1 monospace;text-shadow:1px 1px #17251f}
      .mono-token-wei{filter:drop-shadow(1px 2px 0 #17251f) hue-rotate(8deg)}
      .mono-token-wu{filter:drop-shadow(1px 2px 0 #17251f) saturate(1.2)}
      .mono-token-yuanshao{filter:drop-shadow(1px 2px 0 #17251f) hue-rotate(18deg)}
      .mono-center{transform:translateZ(2px);box-shadow:inset 0 0 0 3px #d9e5a5,7px 8px 0 #26372b,10px 12px 0 #17251f}
      .mono-center:before{top:7%;width:38%;height:25%;background:linear-gradient(90deg,#765338 0 12%,#c6b17b 12% 88%,#765338 88%),linear-gradient(#d7c18b,#9e8053);clip-path:polygon(50% 0,100% 36%,92% 100%,8% 100%,0 36%);filter:drop-shadow(4px 5px 0 #26372b)}
      @media(max-width:480px){.mono-board-wrap{padding:0 4px 12px}.mono-board{transform:perspective(900px) rotateX(10deg) rotateY(-3deg)}.mono-tile{box-shadow:0 3px 0 #26372b,1px 5px 0 #17251f}.mono-tile em{min-height:15px}}
      @media(prefers-reduced-motion:reduce){.mono-board,.mono-tile{transition:none}}
      @media(max-width:360px){.mono-tile:after{width:5px;height:5px;right:2px;top:6px}.mono-board{gap:2px;padding:4px}.mono-shell{padding:6px}.mono-player{padding:5px}}
      `;
      style.textContent += `
      /* v231: mobile-safe diorama framing and inward-facing property markers */
      .mono-property-marker{position:absolute;z-index:2;display:flex;align-items:center;justify-content:center;gap:2px;min-width:22px;min-height:7px;padding:2px 3px;background:#f3e1b5;border:1px solid #3b3020;box-shadow:1px 2px 0 #17251f;pointer-events:none}
      .mono-owner-swatch{display:block!important;flex:0 0 auto;width:clamp(9px,2.5vw,15px);height:5px!important;min-height:0!important;margin:0!important;background:var(--owner-color)!important;border:1px solid #211c16!important;border-radius:0!important;box-shadow:none!important}
      .mono-building{position:relative;display:block;flex:0 0 auto;width:7px;height:6px;background:#c68b3f;border:1px solid #49301e;clip-path:polygon(50% 0,100% 42%,88% 42%,88% 100%,12% 100%,12% 42%,0 42%);box-shadow:none}
      .mono-building:after{content:"";position:absolute;left:3px;bottom:0;width:2px;height:3px;background:#60402a}
      .mono-side-top .mono-property-marker{left:50%;bottom:3px;transform:translateX(-50%);flex-direction:row}
      .mono-side-right .mono-property-marker{left:3px;top:50%;transform:translateY(-50%);flex-direction:column;width:9px;min-width:9px}
      .mono-side-right .mono-owner-swatch{width:5px;height:9px!important}
      .mono-side-bottom .mono-property-marker{left:50%;top:3px;transform:translateX(-50%);flex-direction:row}
      .mono-side-left .mono-property-marker{right:3px;top:50%;transform:translateY(-50%);flex-direction:column;width:9px;min-width:9px}
      .mono-side-left .mono-owner-swatch{width:5px;height:9px!important}
      .mono-tile.is-owned{box-shadow:0 5px 0 #a47b45,0 9px 0 #68482d,2px 12px 0 #26372b}
      .mono-tile.is-owned strong{color:var(--owner-color)}
      .mono-tile .mono-property-marker~em{z-index:3}
      /* Reframe the board without horizontal enlargement that clips edge tiles. */
      .mono-shell{padding-top:3px;gap:3px}
      .mono-header{margin-bottom:0}
      .mono-board-wrap{padding:0 1px 20px;align-items:flex-start}
      .mono-board{width:100%;max-width:760px;transform:perspective(1400px) rotateX(16deg) rotateY(-1deg) scale(1,1.07);transform-origin:50% 48%}
      .mono-bottom{margin-top:-2px}
      @media(max-width:480px){
        .mono-shell{padding:2px 2px 5px;gap:3px}
        .mono-header{padding:4px 7px;min-height:38px}
        .mono-board-wrap{padding:0 1px 18px}
        .mono-board{width:100%;gap:3px;padding:6px;transform:perspective(1000px) rotateX(15deg) rotateY(-1deg) scale(1,1.06)}
        .mono-tile{padding:3px 1px 2px}
        .mono-tile em{min-height:clamp(23px,6.2vw,31px)}
        .mono-tile i.mono-token{width:clamp(18px,5.2vw,25px);height:clamp(27px,7.2vw,36px);margin-left:-7px}
      }
      @media(max-width:360px){
        .mono-board{gap:2px;padding:4px}
        .mono-property-marker{gap:1px;padding:1px 2px}
        .mono-building{width:6px;height:5px}
      }
      /* v230: bold tabletop miniature, larger pieces and compact lord tabs */
      #monopoly-mode{overflow-y:auto;overflow-x:hidden;background:#17251f}
      .mono-shell{min-height:100dvh;height:auto;padding:5px 5px 8px;gap:5px;align-items:stretch;background:radial-gradient(ellipse at 50% 10%,#54734b 0%,#294b39 56%,#172d25 100%)}
      .mono-header{width:100%;min-height:42px;padding:5px 9px;border-width:2px;box-shadow:3px 4px 0 #101b17,0 7px 12px #07120f88}
      .mono-brand small{font-size:8px}.mono-brand h2{font-size:18px}.mono-header-meta span{font-size:9px}
      .mono-board-wrap{width:100%;flex:1 0 auto;display:flex;justify-content:center;align-items:center;padding:1px 3px 23px;overflow:visible;perspective:1400px}
      .mono-board{position:relative;width:min(100%,760px);max-width:none;aspect-ratio:1/1;gap:4px;padding:9px;border:5px solid #17251f;border-radius:3px;background:linear-gradient(145deg,#d3ad69 0%,#8b6038 32%,#533923 100%);transform:perspective(1400px) rotateX(25deg) rotateY(-2deg) scale(1.035,1.12);transform-origin:50% 55%;transform-style:preserve-3d;box-shadow:0 7px 0 #a77b48,0 13px 0 #62452d,0 20px 0 #26372b,0 28px 22px #07130fbb,inset 0 0 0 3px #edcf8c}
      .mono-board:before{inset:7px;border:2px solid #f1d18a;opacity:.85;z-index:4;pointer-events:none}
      .mono-board:after{content:"";position:absolute;left:10px;right:-12px;bottom:-23px;height:20px;background:linear-gradient(180deg,#986b40 0%,#68452d 45%,#39291e 100%);border:3px solid #17251f;border-top:2px solid #e2bd78;transform:skewX(30deg);transform-origin:top;z-index:-1;box-shadow:7px 8px 0 #101b17}
      .mono-tile{z-index:1;overflow:visible;border:2px solid #463b29;border-radius:2px;padding:4px 2px 3px;gap:2px;background-color:#f3dfa9;box-shadow:0 5px 0 #a47b45,0 9px 0 #68482d,2px 12px 0 #26372b,inset 0 2px 0 #fff0c7;transform:translateZ(9px);transform-style:preserve-3d}
      .mono-tile:before{height:6px;border-bottom:2px solid #76532f;box-shadow:inset 0 2px 0 #fff0bd}
      .mono-tile:after{content:"";position:absolute;left:3px;right:-4px;bottom:-8px;height:8px;top:auto;background:linear-gradient(180deg,#a87943,#62432b);border:1px solid #382a1d;border-top:0;clip-path:polygon(0 0,100% 0,100% 100%,0 75%);opacity:1;pointer-events:none}
      .mono-tile:active{filter:brightness(.92);transform:translateY(2px) translateZ(5px)}
      .mono-tile b{font-size:clamp(7px,2.1vw,13px);line-height:1.05;text-shadow:1px 1px 0 #fff1c9}
      .mono-tile small{font-size:clamp(6px,1.55vw,9px)}
      .mono-tile span,.mono-tile strong{font-size:clamp(5px,1.5vw,9px);line-height:1.05}
      .mono-tile em{position:relative;z-index:3;display:flex;flex-wrap:nowrap;align-items:flex-end;justify-content:center;gap:0;min-height:clamp(25px,6.8vw,39px);padding-top:2px;overflow:visible}
      .mono-tile i.mono-token{width:clamp(18px,5.2vw,29px);height:clamp(27px,7.8vw,43px);margin-left:-8px;border:2px solid #1a241d;border-radius:3px 3px 1px 1px;clip-path:polygon(28% 0,72% 0,82% 12%,100% 23%,88% 76%,100% 100%,0 100%,12% 76%,0 23%,18% 12%);background:linear-gradient(90deg,#17251f 0 13%,transparent 13% 87%,#17251f 87%),linear-gradient(180deg,#f8dfad 0 16%,#493020 16% 22%,var(--token) 22% 70%,#d0ad68 70% 78%,#34402b 78%);box-shadow:2px 3px 0 #17251f, inset 0 0 0 1px #f3d99c;filter:drop-shadow(2px 3px 0 #17251f)}
      .mono-tile i.mono-token:first-child{margin-left:0}
      .mono-tile i.mono-token:before{left:31%;top:3%;width:38%;height:16%;background:linear-gradient(90deg,#6d4a2c,#f3d69b 35% 65%,#6d4a2c);clip-path:polygon(0 70%,25% 0,75% 0,100% 70%,80% 100%,20% 100%);box-shadow:0 2px 0 #39291d}
      .mono-tile i.mono-token:after{right:-1px;top:27%;width:32%;height:48%;background:linear-gradient(90deg,#e6ca83,#9e793f);clip-path:polygon(0 0,100% 18%,100% 100%,0 82%);box-shadow:-2px 0 #493320}
      .mono-tile i.mono-token span{position:absolute;left:0;right:0;bottom:2px;color:#fff4d4;font:900 clamp(8px,2vw,11px)/1 monospace;text-align:center;text-shadow:1px 1px #17251f;white-space:nowrap}
      .mono-token-wei{filter:drop-shadow(2px 3px 0 #17251f) hue-rotate(8deg)}
      .mono-token-wu{filter:drop-shadow(2px 3px 0 #17251f) saturate(1.3)}
      .mono-token-yuanshao{filter:drop-shadow(2px 3px 0 #17251f) hue-rotate(25deg)}
      .mono-center{z-index:1;overflow:visible;border:3px solid #493522;border-radius:2px;background:linear-gradient(145deg,#a8c783,#628c57 72%,#426b48);box-shadow:inset 0 0 0 4px #d9e5a5,0 6px 0 #8b653b,0 11px 0 #4b3525,5px 16px 0 #17251f;transform:translateZ(8px) scaleY(1.08)}
      .mono-center:before{top:5%;width:46%;height:30%;background:linear-gradient(90deg,#6c4529 0 12%,#e0c78a 12% 88%,#6c4529 88%),linear-gradient(180deg,#ead49d,#8e6840);clip-path:polygon(50% 0,100% 34%,93% 100%,7% 100%,0 34%);filter:drop-shadow(5px 7px 0 #26372b)}
      .mono-seal{position:relative;z-index:2}
      .mono-bottom{width:100%;max-width:760px;margin:-3px auto 0;gap:3px;padding:0 2px}
      .mono-section-title{color:#f6e8bc}.mono-section-title b{font-size:11px}.mono-section-title span{font-size:8px;color:#d9e5a5}
      .mono-lord-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
      .mono-lord-tab{min-width:0;display:flex;align-items:center;justify-content:center;gap:4px;padding:5px 3px;background:#263b30;border:2px solid #15251f;border-bottom-width:4px;border-radius:2px;color:#f6e8bc;box-shadow:2px 3px 0 #101b17;font-family:monospace}
      .mono-lord-tab i{width:8px;height:8px;flex:0 0 auto;background:var(--player-color);border:1px solid #f5e8bf}
      .mono-lord-tab b{font-size:clamp(9px,2.4vw,12px);white-space:nowrap}
      .mono-lord-tab small{font-size:7px;color:#d7c48d;white-space:nowrap}
      .mono-lord-tab.is-selected{background:#f0d18b;color:#392b1c;border-color:#fff0bd;box-shadow:0 0 0 1px #8e6336,2px 3px 0 #101b17}
      .mono-lord-tab.is-selected small{color:#704c2b}
      .mono-lord-tab.is-turn:not(.is-selected){border-bottom-color:#e5b65f}
      .mono-lord-tab.is-dead{opacity:.45;filter:grayscale(1)}
      .mono-lord-detail{display:flex;flex-direction:column;gap:3px;padding:5px 7px;background:#f1e1b6;border:2px solid #17251f;box-shadow:3px 4px 0 #101b17;color:#3b3020}
      .mono-lord-summary{display:flex;align-items:center;justify-content:space-between;gap:8px}
      .mono-lord-summary strong{font:900 10px monospace}.mono-lord-summary>b{font:900 11px monospace;color:#8b4b24}
      .mono-lord-stats{display:grid;grid-template-columns:1fr 1fr;gap:2px 8px}
      .mono-lord-stats span{font:8px/1.25 monospace;color:#705b3b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .mono-lord-stats b{color:#3a3427}
      .mono-owned-list{display:flex;flex-wrap:wrap;gap:3px}
      .mono-owned-list span{font:7px monospace;padding:2px 4px;background:#e2c98e;border:1px solid #b99a5d;color:#493a27}
      .mono-owned-list span b{color:#7b3b28}
      .mono-log-wrap{display:none!important}
      @media(min-width:700px){.mono-board{width:min(100%,760px)}.mono-header,.mono-bottom{width:min(100%,760px)}}
      @media(max-width:480px){.mono-shell{padding:4px 3px 6px;gap:4px}.mono-board-wrap{padding:0 2px 19px}.mono-board{gap:3px;padding:7px;transform:perspective(1100px) rotateX(23deg) rotateY(-2deg) scale(1.04,1.13)}.mono-tile{box-shadow:0 4px 0 #a47b45,0 7px 0 #68482d,1px 10px 0 #26372b,inset 0 2px 0 #fff0c7}.mono-tile em{min-height:clamp(23px,6.2vw,31px)}.mono-tile i.mono-token{width:clamp(17px,5vw,23px);height:clamp(25px,7.2vw,34px);margin-left:-7px}.mono-lord-tab{gap:2px;padding:4px 1px}.mono-lord-tab b{font-size:9px}.mono-lord-tab small{font-size:6px}}
      @media(max-width:360px){.mono-lord-tabs{gap:2px}.mono-lord-tab{flex-direction:column;padding:3px 1px}.mono-lord-tab i{display:none}.mono-lord-stats span{font-size:7px}}
      @media(prefers-reduced-motion:reduce){.mono-board,.mono-tile{transition:none}}
`;

      /* v233: correct mobile board box sizing, tile marker anchors and layer order */
      style.textContent += `
      #monopoly-mode{box-sizing:border-box;overflow-x:hidden;overflow-y:auto}
      #monopoly-mode *{box-sizing:border-box}
      .mono-shell{width:100%;min-width:0;min-height:100dvh;padding:3px 3px 5px;gap:3px;align-items:stretch}
      .mono-header,.mono-bottom{width:100%;max-width:760px;margin-left:auto;margin-right:auto}
      .mono-board-wrap{width:100%;min-width:0;flex:0 0 auto;padding:0 0 14px;align-items:flex-start;justify-content:center;overflow:visible;perspective:1400px}
      .mono-board{display:grid;width:min(100%,760px);max-width:100%;min-width:0;aspect-ratio:1/1;grid-template:repeat(8,minmax(0,1fr))/repeat(8,minmax(0,1fr));gap:3px;padding:6px;border-width:4px;transform:perspective(1300px) rotateX(14deg) rotateY(0deg) scaleX(1) scaleY(1.045);transform-origin:50% 48%}
      .mono-tile{min-width:0;min-height:0;overflow:visible;position:relative}
      .mono-property-marker{position:absolute;z-index:4;display:flex;align-items:center;justify-content:center;gap:2px;min-width:20px;min-height:8px;padding:2px 3px;background:#f3e1b5;border:1px solid #3b3020;box-shadow:1px 2px 0 #17251f;pointer-events:none}
      .mono-owner-swatch{display:block!important;flex:0 0 auto;width:clamp(10px,2.6vw,15px);height:6px!important;min-height:0!important;margin:0!important;background:var(--owner-color)!important;border:1px solid #211c16!important;border-radius:0!important;box-shadow:none!important}
      .mono-building{position:relative;display:block;flex:0 0 auto;width:7px;height:7px;background:#c68b3f;border:1px solid #49301e;clip-path:polygon(50% 0,100% 42%,88% 42%,88% 100%,12% 100%,12% 42%,0 42%);box-shadow:none}
      .mono-building:after{content:"";position:absolute;left:3px;bottom:0;width:2px;height:3px;background:#60402a}
      /* Top row faces down into the board. */
      .mono-side-top .mono-property-marker{left:50%;right:auto;top:auto;bottom:3px;transform:translateX(-50%);flex-direction:row}
      /* Right column faces left into the board. */
      .mono-side-right .mono-property-marker{left:3px;right:auto;top:50%;bottom:auto;transform:translateY(-50%);flex-direction:column;width:9px;min-width:9px}
      .mono-side-right .mono-owner-swatch,.mono-side-left .mono-owner-swatch{width:6px;height:10px!important}
      /* Bottom row faces up into the board. */
      .mono-side-bottom .mono-property-marker{left:50%;right:auto;top:3px;bottom:auto;transform:translateX(-50%);flex-direction:row}
      /* Left column faces right into the board. */
      .mono-side-left .mono-property-marker{left:auto;right:3px;top:50%;bottom:auto;transform:translateY(-50%);flex-direction:column;width:9px;min-width:9px}
      .mono-tile em{position:relative;z-index:6;display:flex;flex-wrap:nowrap;align-items:center;justify-content:center;gap:0;min-height:clamp(25px,6.8vw,39px);overflow:visible}
      .mono-tile i.mono-token{position:relative;z-index:7;flex:0 0 auto;width:clamp(20px,5.7vw,27px);height:clamp(30px,8vw,40px);margin-left:-7px}
      .mono-tile i.mono-token:first-child{margin-left:0}
      .mono-bottom{flex:0 0 auto;gap:2px;margin-top:-1px;padding:0 1px}
      .mono-section-title{min-height:16px}
      .mono-lord-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px}
      .mono-lord-tab{min-width:0;padding:3px 2px;gap:3px}
      .mono-lord-detail{gap:2px;padding:3px 5px}
      .mono-lord-summary strong{font-size:9px}
      .mono-lord-summary>b{font-size:10px}
      .mono-lord-stats{gap:1px 5px}
      .mono-lord-stats span{font-size:7px;line-height:1.2}
      .mono-owned-list{gap:2px}
      .mono-owned-list span{font-size:6px;padding:1px 3px}
      .mono-log-wrap{display:none!important}
      @media(max-width:480px){
        .mono-shell{padding:2px 2px 4px;gap:2px}
        .mono-board-wrap{padding:0 0 13px}
        .mono-board{width:100%;gap:2px;padding:5px;border-width:3px;transform:perspective(1100px) rotateX(13deg) rotateY(0deg) scaleX(1) scaleY(1.04)}
        .mono-tile{padding:3px 1px 2px}
        .mono-tile em{min-height:clamp(24px,6.4vw,30px)}
        .mono-tile i.mono-token{width:clamp(20px,5.8vw,25px);height:clamp(30px,8vw,36px);margin-left:-7px}
        .mono-lord-tab{padding:3px 1px}
        .mono-lord-detail{padding:3px 4px}
      }
      @media(max-width:360px){
        .mono-board{gap:2px;padding:4px;border-width:3px}
        .mono-property-marker{gap:1px;padding:1px 2px}
        .mono-building{width:6px;height:6px}
        .mono-lord-stats span{font-size:6px}
      }
      `;
      style.textContent += '.mono-tile.is-owned{background:linear-gradient(180deg,color-mix(in srgb,var(--owner-color) 20%,#fffdf5),color-mix(in srgb,var(--owner-color) 9%,#f2e5c9))!important;border-color:var(--owner-color)!important;box-shadow:inset 0 0 0 2px var(--owner-color),0 1px 2px #3d2b1820!important}.mono-tile.is-owned:before{height:6px!important;background:var(--owner-color)!important}.mono-tile.is-owned .mono-building{background:linear-gradient(180deg,#f4d58a 0 28%,var(--owner-color) 28%)!important;border-color:#49301e!important;filter:drop-shadow(1px 1px 0 #24170f)}.mono-tile.is-owned .mono-property-marker{border-color:var(--owner-color)!important;box-shadow:1px 2px 0 #17251f,0 0 0 1px #fff8e8!important}.mono-dice{display:flex;justify-content:center;align-items:center;gap:12px;min-height:42px;margin:8px 0 10px;perspective:500px}.mono-die{display:grid;place-items:center;width:38px;height:38px;border-radius:9px;background:linear-gradient(145deg,#fffef8,#dfd0b2);border:2px solid #9b7847;color:#51371e;font-size:29px;line-height:1;box-shadow:0 4px 0 #72512d,0 6px 10px #24170f55;text-shadow:0 1px #fff;transform:translateY(0) rotate(0)}.mono-die.is-rolling{animation:mono-dice-tumble .72s cubic-bezier(.2,.7,.25,1) both;animation-delay:var(--die-delay,0ms)}@keyframes mono-dice-tumble{0%{transform:translateY(-8px) rotate(-18deg) scale(.88)}22%{transform:translateY(-17px) rotate(95deg) scale(1.08)}48%{transform:translateY(1px) rotate(210deg) scale(.96)}70%{transform:translateY(-7px) rotate(310deg) scale(1.03)}100%{transform:translateY(0) rotate(360deg) scale(1)}}.mono-token.is-moving{animation:mono-token-hop .29s ease-in-out infinite alternate;z-index:12!important;position:relative}@keyframes mono-token-hop{from{transform:translateY(1px) scale(1)}to{transform:translateY(-7px) scale(1.12)}}.mono-tile.has-player{overflow:visible}.mono-token{transition:filter .16s,transform .16s;will-change:transform}@media(prefers-reduced-motion:reduce){.mono-die.is-rolling,.mono-token.is-moving{animation:none!important}.mono-token{transition:none!important}}';
      style.textContent += `
      /* v239: clearer lord tabs and compact live event strip */
      .mono-lord-tabs{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px!important;width:100%;margin:2px 0 4px}
      .mono-lord-tab{min-height:38px!important;position:relative;display:flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;padding:6px 3px!important;background:#263b30!important;border:2px solid #15251f!important;border-bottom:4px solid #15251f!important;border-radius:4px!important;color:#f6e8bc!important;opacity:1}
      .mono-lord-tab.is-selected{background:#f4d58a!important;color:#302316!important;border-color:#fff0bd!important;box-shadow:inset 0 0 0 2px #8a5928,0 3px 0 #17251f!important;transform:translateY(-2px)}
      .mono-lord-tab.is-selected b{color:#302316!important;font-weight:1000}
      .mono-lord-tab.is-selected small{color:#70431e!important;font-weight:900}
      .mono-lord-tab.is-turn:after{content:"";position:absolute;top:2px;right:3px;width:6px;height:6px;border-radius:50%;background:#e85b42;box-shadow:0 0 0 1px #fff1c8}
      .mono-lord-tab.is-dead{opacity:.4!important;filter:grayscale(1)}
      .mono-lord-detail{display:flex!important;min-height:74px;gap:5px!important;padding:7px 8px!important;border:2px solid #17251f!important;background:linear-gradient(135deg,#fff1c9,#e4c58a)!important;box-shadow:3px 4px 0 #101b17!important}
      .mono-lord-summary{padding-bottom:3px;border-bottom:1px solid #b99a5d}
      .mono-lord-summary strong{font-size:11px!important}.mono-lord-summary>b{font-size:12px!important}
      .mono-lord-stats{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:4px 8px!important}
      .mono-lord-stats span{font-size:8px!important;white-space:normal!important;line-height:1.35!important}
      .mono-owned-list{max-height:38px;overflow-y:auto;align-content:flex-start}
      .mono-event-panel{width:100%;max-width:760px;margin:3px auto 0;padding:7px 9px;background:linear-gradient(135deg,#1e342a,#304b39);border:2px solid #b88b48;box-shadow:3px 4px 0 #101b17;color:#f6e8bf}
      .mono-event-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}
      .mono-event-head b{font:900 10px monospace;letter-spacing:1px;color:#f4d58a}
      .mono-event-head span{font:8px monospace;color:#c8d6b4}
      .mono-event-list p{font:8px/1.4 monospace;color:#e8e0c8;padding:3px 0;border-top:1px solid #ffffff20;overflow-wrap:anywhere}
      .mono-event-list p.is-latest{color:#fff1c4;font-weight:900}
      @media(max-width:360px){.mono-lord-tab{min-height:34px!important;flex-direction:column!important;gap:1px!important}.mono-lord-tab i{display:block!important}.mono-lord-tab b{font-size:8px!important}.mono-lord-tab small{font-size:6px!important}.mono-event-panel{padding:5px 7px}.mono-event-list p{font-size:7px}}
      `;
      style.textContent += `
      /* v241: refined Three Kingdoms diorama board and clean property tiles */
      .mono-board{
        border:5px solid #2b2118!important;
        border-radius:5px!important;
        background:
          linear-gradient(90deg,#4a2e1d 0 2px,transparent 2px calc(100% - 2px),#4a2e1d calc(100% - 2px)),
          repeating-linear-gradient(0deg,#98683b 0 3px,#81552f 3px 6px,#a87948 6px 9px)!important;
        box-shadow:0 8px 0 #b1844b,0 14px 0 #62432b,0 21px 0 #26372b,0 29px 25px #07130fbb,inset 0 0 0 2px #e8c982,inset 0 0 0 7px #65452a!important;
      }
      .mono-board:before{inset:9px!important;border:2px solid #e8c982!important;box-shadow:inset 0 0 0 2px #68492c;opacity:1!important}
      .mono-tile{
        border:2px solid #5b452c!important;
        border-radius:3px!important;
        background:linear-gradient(145deg,#fff2cc 0%,#ead39a 62%,#d8bd7e 100%)!important;
        box-shadow:0 4px 0 #a47b45,0 8px 0 #68482d,1px 11px 0 #26372b,inset 0 1px 0 #fff8df!important;
        padding:5px 2px 3px!important;
        gap:3px!important;
      }
      .mono-tile:before{height:7px!important;background:linear-gradient(180deg,#fff0bd 0 22%,var(--tile-accent) 22% 100%)!important;border-bottom:2px solid #60452b!important}
      .mono-tile:after{height:8px!important;bottom:-8px!important;background:linear-gradient(180deg,#a87943,#533923)!important;border-color:#382a1d!important}
      .mono-tile-name{font-family:serif!important;font-size:clamp(8px,2.35vw,14px)!important;font-weight:1000!important;line-height:1.12!important;color:#352417!important;text-shadow:0 1px 0 #fff5d8,1px 2px 0 #c5a875!important;word-break:keep-all!important}
      .mono-tile-index{position:absolute!important;top:8px!important;left:3px!important;font:700 clamp(5px,1.3vw,7px)/1 monospace!important;color:#765b38!important;opacity:.8}
      .mono-tile-region{display:inline-block!important;max-width:95%!important;padding:2px 4px!important;border:1px solid #b49a65!important;border-radius:2px!important;background:#fff5d8!important;color:#725735!important;font:800 clamp(5px,1.35vw,8px)/1.1 monospace!important;white-space:nowrap!important}
      .mono-tile-owner{font:900 clamp(6px,1.55vw,9px)/1.05 monospace!important;color:#59432b!important;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .mono-tile.is-unowned .mono-tile-owner{color:#92764b!important;font-weight:700!important}
      .mono-tile.is-owned{
        background:linear-gradient(145deg,color-mix(in srgb,var(--owner-color) 20%,#fff7df),color-mix(in srgb,var(--owner-color) 9%,#e7d3a1))!important;
        border-color:var(--owner-color)!important;
        box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--owner-color) 55%,#fff0c8),0 4px 0 #a47b45,0 8px 0 #68482d,1px 11px 0 #26372b!important;
      }
      .mono-tile.is-owned:before{background:linear-gradient(180deg,#fff0bd 0 20%,var(--owner-color) 20% 100%)!important}
      .mono-tile.is-owned .mono-tile-name{color:#30251b!important}
      .mono-tile.is-owned .mono-tile-owner{color:var(--owner-color)!important;text-shadow:0 1px #fff7df}
      .mono-property-marker{z-index:5!important;min-width:0!important;min-height:0!important;padding:2px 3px!important;gap:2px!important;background:linear-gradient(145deg,#fff7df,#ddc38c)!important;border:1px solid #5a4328!important;box-shadow:1px 2px 0 #17251f,0 0 0 1px #fff1c9!important}
      .mono-owner-crest{display:grid!important;place-items:center!important;flex:0 0 auto!important;width:clamp(10px,2.8vw,16px)!important;height:clamp(12px,3.1vw,18px)!important;background:var(--owner-color)!important;color:#fff5d8!important;border:1px solid #332316!important;clip-path:polygon(50% 0,100% 17%,91% 75%,50% 100%,9% 75%,0 17%)!important;font:900 clamp(6px,1.5vw,9px)/1 serif!important;text-shadow:1px 1px #24170f!important}
      .mono-building{display:block!important;flex:0 0 auto!important;width:7px!important;height:8px!important;background:linear-gradient(180deg,#f5dc9b 0 20%,var(--owner-color) 20% 100%)!important;border:1px solid #49301e!important;clip-path:polygon(50% 0,100% 35%,88% 35%,88% 100%,12% 100%,12% 35%,0 35%)!important;filter:drop-shadow(1px 1px 0 #49301e)!important}
      .mono-building.level-2{height:9px!important;width:8px!important}
      .mono-building.level-3{height:10px!important;width:9px!important}
      .mono-unclaimed-mark{display:block!important;width:8px!important;height:8px!important;border:1px dashed #92764b!important;background:#f8e9bd!important;transform:rotate(45deg)}
      .mono-side-right .mono-property-marker,.mono-side-left .mono-property-marker{padding:3px 2px!important}
      .mono-side-right .mono-owner-crest,.mono-side-left .mono-owner-crest{width:10px!important;height:12px!important}
      .mono-side-right .mono-building,.mono-side-left .mono-building{width:6px!important;height:7px!important}
      .mono-center{
        border:4px solid #493522!important;
        background:radial-gradient(ellipse at 50% 45%,#d9e5a5 0 4%,transparent 4.5%),linear-gradient(145deg,#b4cf89 0%,#73995e 52%,#426b48 100%)!important;
        box-shadow:inset 0 0 0 4px #e3e9b2,0 7px 0 #8b653b,0 12px 0 #4b3525,6px 17px 0 #17251f!important;
      }
      .mono-center:before{width:49%!important;height:31%!important;filter:drop-shadow(5px 7px 0 #26372b) drop-shadow(0 0 4px #fff0bd)!important}
      .mono-seal{background:linear-gradient(145deg,#fff0c2,#d9b86e)!important;border-color:#783a2a!important;box-shadow:3px 3px 0 #26362b,inset 0 0 0 2px #fff8df!important}
      @media(max-width:480px){
        .mono-board{box-shadow:0 6px 0 #b1844b,0 11px 0 #62432b,0 17px 0 #26372b,0 23px 18px #07130fbb,inset 0 0 0 2px #e8c982,inset 0 0 0 6px #65452a!important}
        .mono-tile{gap:2px!important;padding:4px 1px 3px!important}
        .mono-tile-name{font-size:clamp(7px,2.15vw,11px)!important}
        .mono-tile-region{padding:1px 2px!important}
        .mono-property-marker{padding:1px 2px!important}
      }
      @media(max-width:360px){
        .mono-tile-name{font-size:7px!important}
        .mono-owner-crest{width:9px!important;height:11px!important}
        .mono-building{width:5px!important;height:6px!important}
      }
      @media(prefers-reduced-motion:reduce){.mono-tile{transition:none!important}}
      /* v242: distinct visual identities for every special space */
      .mono-tile.mono-special.mono-start{
        background:linear-gradient(145deg,#ffe8a0 0%,#f2c45e 58%,#d99b39 100%)!important;
        border-color:#9b6424!important;
        --tile-accent:#bd7c25;
      }
      .mono-tile.mono-special.mono-luck{
        background:linear-gradient(145deg,#f0dcff 0%,#d2b0ee 58%,#ad82d4 100%)!important;
        border-color:#70449a!important;
        --tile-accent:#8754ad;
      }
      .mono-tile.mono-special.mono-card{
        background:linear-gradient(145deg,#e8e0ff 0%,#c7b8f1 58%,#9f8bd9 100%)!important;
        border-color:#594b9b!important;
        --tile-accent:#6d5bb5;
      }
      .mono-tile.mono-special.mono-tax{
        background:linear-gradient(145deg,#ffe0d7 0%,#efb4a4 58%,#d98778 100%)!important;
        border-color:#994b42!important;
        --tile-accent:#ad5148;
      }
      .mono-tile.mono-special.mono-festival{
        background:linear-gradient(145deg,#fff0b2 0%,#f4d36d 55%,#dcae42 100%)!important;
        border-color:#a77722!important;
        --tile-accent:#c28a24;
      }
      .mono-tile.mono-special.mono-travel{
        background:linear-gradient(145deg,#d6f4e8 0%,#9fd8c3 58%,#6eb69e 100%)!important;
        border-color:#347b69!important;
        --tile-accent:#398d79;
      }
      .mono-tile.mono-special.mono-island{
        background:linear-gradient(145deg,#d9edff 0%,#a9cdec 58%,#7fa9d1 100%)!important;
        border-color:#416d9d!important;
        --tile-accent:#4e7fae;
      }
      .mono-tile.mono-special.mono-fund{
        background:linear-gradient(145deg,#d9f0e2 0%,#a7d4b5 58%,#78b88e 100%)!important;
        border-color:#39734f!important;
        --tile-accent:#43875c;
      }
      .mono-tile.mono-special:before{background:linear-gradient(180deg,#fff8df 0 18%,var(--tile-accent) 18% 100%)!important}
      .mono-tile.mono-special .mono-tile-name{color:#30251b!important}
      .mono-tile.mono-special .mono-tile-region{background:#fff8e7dd!important;border-color:color-mix(in srgb,var(--tile-accent) 55%,#fff)!important;color:#51412e!important}
      .mono-tile.mono-special .mono-tile-owner{color:#4a3928!important}
      .mono-tile.mono-special:after{background:linear-gradient(180deg,#a87943,#533923)!important}
      `;
      style.textContent += `
      /* v243: dedicated camera viewport; board perspective remains inside the moving layer */
      .mono-camera-viewport{position:relative;width:min(100%,760px);height:clamp(330px,62vh,620px);margin:0 auto;overflow:hidden;isolation:isolate;border:2px solid #b58b49;border-radius:5px;background:radial-gradient(ellipse at center,#45684a 0%,#294635 68%,#172820 100%);box-shadow:inset 0 0 0 3px #17251f,inset 0 0 24px #07130e99}
      .mono-camera-layer{position:absolute;left:0;top:0;width:100%;transform-origin:0 0;will-change:transform}
      .mono-camera-viewport .mono-board-wrap{width:100%;padding:0 1px 20px;justify-content:center}
      .mono-camera-viewport .mono-board{width:100%;max-width:760px}
      @media(max-width:480px){.mono-camera-viewport{width:100%;height:clamp(300px,58vh,500px);border-radius:2px}.mono-camera-viewport .mono-board-wrap{padding:0 1px 18px}}
      @media(prefers-reduced-motion:reduce){.mono-camera-layer{will-change:auto}}
      /* Compact 28-space overview, outside the camera viewport and controls. */
      .mono-minimap-panel{width:min(100%,760px);margin:0 auto;display:flex;align-items:center;justify-content:flex-end;gap:10px;padding:3px 4px}
      .mono-minimap-label{display:flex;flex-direction:column;gap:3px;margin-right:auto;color:#e8d4a9}
      .mono-minimap-label b{font-family:serif;font-size:11px;color:#f6e8bc}
      .mono-minimap-label span{font-size:9px;color:#c5b58e}
      .mono-minimap-canvas{display:block;width:112px;height:112px;border:2px solid #b58b49;border-radius:5px;background:#172820;box-shadow:2px 3px 0 #101b17;image-rendering:pixelated;flex:0 0 auto}
      @media(max-width:360px){.mono-minimap-canvas{width:92px;height:92px}.mono-minimap-panel{gap:7px}}
      /* Compact controls stay below the board; the camera viewport remains unobstructed. */
      .mono-control-panel{width:min(100%,760px);margin:2px auto 0;padding:6px 8px;display:flex;flex-direction:column;gap:5px;background:linear-gradient(145deg,#243c35,#182b25);border:2px solid #b58b49;box-shadow:3px 4px 0 #101b17;color:#f6e8bc}
      .mono-control-status{display:flex;align-items:center;gap:8px;min-height:30px;font-family:monospace}
      .mono-control-status>span{font-size:9px;color:#d7c48d;white-space:nowrap}
      .mono-control-status>strong{font-size:12px;color:#ffe4a0;white-space:nowrap}
      .mono-control-status>b{margin-left:auto;font-size:11px;color:#f6d77c;white-space:nowrap}
      .mono-control-status .mono-dice{margin:0 0 0 5px;min-height:28px;gap:5px;perspective:400px}
      .mono-control-status .mono-die{width:27px;height:27px;border-radius:4px;font-size:20px;border-width:1px;box-shadow:0 2px 0 #72512d,0 3px 5px #24170f55}
      .mono-control-panel .mono-actions{display:grid;grid-template-columns:1.35fr 1fr 1fr;gap:5px;width:100%}
      .mono-control-panel .mono-actions button{min-width:0;min-height:36px;padding:5px 3px;font-size:clamp(9px,2.2vw,11px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border:2px solid #17251f;border-radius:2px;box-shadow:2px 3px 0 #101b17;font-family:monospace;font-weight:900}
      .mono-control-panel .mono-roll{background:linear-gradient(180deg,#bd5947,#963b30);color:#fff0c8;border-color:#e0b56e}
      .mono-control-panel .mono-cards{background:#d6c08a;color:#3b3020}
      .mono-control-panel .mono-manage{background:#8eaa75;color:#203526}
      .mono-control-panel button:disabled{opacity:.45;filter:grayscale(1)}
      @media(max-width:480px){.mono-control-panel{padding:4px 5px;gap:4px;margin-top:1px}.mono-control-status{min-height:27px;gap:6px}.mono-control-status>span{font-size:8px}.mono-control-status>strong{font-size:11px}.mono-control-status>b{font-size:10px}.mono-control-status .mono-die{width:24px;height:24px;font-size:18px}.mono-control-panel .mono-actions{gap:4px}.mono-control-panel .mono-actions button{min-height:34px;font-size:9px;padding:4px 2px}}
      @media(max-width:360px){.mono-control-status{gap:4px}.mono-control-status>span{font-size:7px}.mono-control-panel .mono-actions button{font-size:8px}}

      `;
      style.textContent += `
      /* Purchase feedback: brief golden focus without changing board or economy state. */
      .mono-tile.is-purchase-flash{
        z-index:12!important;
        animation:mono-purchase-arrival 1.1s ease-out both;
        outline:3px solid #ffe28a;
        outline-offset:2px;
      }
      .mono-tile.is-purchase-flash .mono-property-marker{
        background:#fff0ad;
        border:2px solid #fff4c6;
        box-shadow:0 0 0 2px var(--owner-color),0 0 16px 7px #ffd45dcc;
        animation:mono-purchase-crest .9s ease-out both;
      }
      .mono-tile.is-purchase-flash .mono-owner-crest{
        display:grid;
        place-items:center;
        min-width:16px;
        min-height:16px;
        padding:1px 3px;
        color:#fff7d7;
        background:var(--owner-color);
        border:1px solid #fff0bd;
        box-shadow:0 0 0 1px #4a321d,1px 2px 0 #17251f;
        font:900 10px/1 monospace;
      }
      @keyframes mono-purchase-arrival{
        0%{filter:brightness(1);box-shadow:0 5px 0 #a47b45,0 9px 0 #68482d,2px 12px 0 #26372b}
        22%{filter:brightness(1.55) saturate(1.3);box-shadow:0 0 0 4px #ffe28a,0 0 24px 10px #ffc84d99,0 9px 0 #68482d}
        68%{filter:brightness(1.2);box-shadow:0 0 0 2px #f4d27c,0 0 14px 5px #e7b54b77,0 9px 0 #68482d}
        100%{filter:brightness(1);box-shadow:0 5px 0 #a47b45,0 9px 0 #68482d,2px 12px 0 #26372b}
      }
      @keyframes mono-purchase-crest{
        0%{transform:scale(.55);opacity:.35}
        35%{transform:scale(1.25);opacity:1}
        100%{transform:scale(1);opacity:1}
      }
      /* Upgrade feedback: animate only the newly added building level. */
      .mono-tile.is-upgrade-flash{
        z-index:12!important;
        outline:3px solid #f5d17a;
        outline-offset:2px;
        animation:mono-upgrade-tile 1.05s ease-out both;
      }
      .mono-tile.is-upgrade-flash .mono-building.is-upgrade-new{
        position:relative;
        z-index:2;
        animation:mono-upgrade-building .82s cubic-bezier(.18,.78,.25,1) both;
        transform-origin:center bottom;
      }
      @keyframes mono-upgrade-tile{
        0%{filter:brightness(1);box-shadow:0 5px 0 #a47b45,0 9px 0 #68482d}
        25%{filter:brightness(1.5) saturate(1.2);box-shadow:0 0 0 4px #f5d17a,0 0 22px 9px #e8b94c99}
        72%{filter:brightness(1.18);box-shadow:0 0 0 2px #e8c36e,0 0 12px 4px #e8b94c66}
        100%{filter:brightness(1);box-shadow:0 5px 0 #a47b45,0 9px 0 #68482d}
      }
      @keyframes mono-upgrade-building{
        0%{opacity:.15;transform:translateY(7px) scale(.55);filter:brightness(2.2)}
        55%{opacity:1;transform:translateY(-2px) scale(1.22);filter:brightness(1.7)}
        100%{opacity:1;transform:translateY(0) scale(1);filter:brightness(1)}
      }
      @media(prefers-reduced-motion:reduce){
        .mono-tile.is-upgrade-flash,.mono-tile.is-upgrade-flash .mono-building.is-upgrade-new{animation:none!important}
      }
      @media(prefers-reduced-motion:reduce){
        .mono-tile.is-purchase-flash,.mono-tile.is-purchase-flash .mono-property-marker{animation:none!important}
      }
      `;
      style.textContent += "\n      /* v243: graphic phase 2 - castle tiers, special-space medallions and lord heraldry */\n      .mono-property-marker{gap:3px!important}\n      .mono-owner-crest,.mono-lord-emblem{\n        display:grid!important;place-items:center!important;flex:0 0 auto!important;\n        width:clamp(13px,3.3vw,18px)!important;height:clamp(15px,3.8vw,21px)!important;\n        color:#fff4d2!important;background:linear-gradient(145deg,color-mix(in srgb,var(--owner-color,var(--player-color)) 78%,#fff0b8),var(--owner-color,var(--player-color)))!important;\n        border:1px solid #49301e!important;\n        clip-path:polygon(50% 0,94% 14%,91% 69%,50% 100%,9% 69%,6% 14%)!important;\n        box-shadow:inset 0 0 0 1px #fff2c2,1px 2px 0 #17251f!important;\n        font:900 clamp(7px,1.7vw,10px)/1 serif!important;text-shadow:1px 1px #24170f!important;\n      }\n      .mono-lord-emblem{width:19px!important;height:22px!important;font-size:11px!important}\n      .mono-lord-summary strong{display:flex;align-items:center;gap:5px}\n      .mono-lord-tab .mono-lord-emblem{width:17px!important;height:19px!important;font-size:9px!important}\n      .mono-crest-shu{--owner-color:#166534;--player-color:#166534}\n      .mono-crest-wei{--owner-color:#1e40af;--player-color:#1e40af}\n      .mono-crest-wu{--owner-color:#991b1b;--player-color:#991b1b}\n      .mono-crest-yuanshao{--owner-color:#7e22ce;--player-color:#7e22ce}\n      .mono-property-marker .mono-building{\n        width:clamp(8px,2.15vw,11px)!important;height:clamp(9px,2.45vw,13px)!important;\n        border:1px solid #49301e!important;filter:drop-shadow(1px 1px 0 #24170f)!important;\n        transform-origin:center bottom;\n      }\n      .mono-property-marker .mono-building.level-1{\n        background:linear-gradient(180deg,#f8e6ad 0 25%,#9b7040 25% 100%)!important;\n        clip-path:polygon(50% 0,100% 35%,84% 35%,84% 100%,16% 100%,16% 35%,0 35%)!important;\n      }\n      .mono-property-marker .mono-building.level-1:after{\n        left:42%;bottom:0;width:18%;height:35%;background:#f4d58a!important;\n      }\n      .mono-property-marker .mono-building.level-2{\n        width:clamp(10px,2.55vw,13px)!important;height:clamp(11px,2.8vw,15px)!important;\n        background:linear-gradient(180deg,#f8e6ad 0 18%,#b88a4b 18% 34%,var(--owner-color) 34% 100%)!important;\n        clip-path:polygon(0 20%,18% 20%,18% 0,38% 0,50% 16%,62% 0,82% 0,82% 20%,100% 20%,92% 100%,8% 100%)!important;\n      }\n      .mono-property-marker .mono-building.level-2:after{\n        left:42%;bottom:0;width:16%;height:42%;background:#f6df9e!important;\n      }\n      .mono-property-marker .mono-building.level-3{\n        width:clamp(12px,3vw,15px)!important;height:clamp(13px,3.2vw,17px)!important;\n        background:linear-gradient(180deg,#fff0bd 0 14%,#bd8a43 14% 27%,#f2d38a 27% 38%,var(--owner-color) 38% 100%)!important;\n        clip-path:polygon(0 25%,12% 25%,12% 10%,32% 10%,50% 0,68% 10%,88% 10%,88% 25%,100% 25%,94% 100%,6% 100%)!important;\n      }\n      .mono-property-marker .mono-building.level-3:after{\n        left:40%;bottom:0;width:20%;height:45%;background:#fff0bd!important;\n      }\n      .mono-side-right .mono-property-marker .mono-building,\n      .mono-side-left .mono-property-marker .mono-building{width:8px!important;height:9px!important}\n      .mono-side-right .mono-property-marker .mono-building.level-2,\n      .mono-side-left .mono-property-marker .mono-building.level-2{width:9px!important;height:11px!important}\n      .mono-side-right .mono-property-marker .mono-building.level-3,\n      .mono-side-left .mono-property-marker .mono-building.level-3{width:10px!important;height:12px!important}\n      .mono-special-art{\n        position:absolute!important;z-index:4!important;top:6px!important;right:4px!important;\n        display:grid!important;place-items:center!important;width:clamp(14px,3.8vw,20px)!important;height:clamp(14px,3.8vw,20px)!important;\n        border:1px solid color-mix(in srgb,var(--tile-accent) 72%,#382819)!important;border-radius:50%!important;\n        background:radial-gradient(circle at 32% 25%,#fff8d9 0 12%,color-mix(in srgb,var(--tile-accent) 58%,#fff0c2) 13% 55%,var(--tile-accent) 100%)!important;\n        box-shadow:0 1px 0 #fff8d9,1px 2px 0 #49301e,0 0 0 1px #fff4d0!important;\n        color:#382719!important;line-height:1!important;\n      }\n      .mono-special-art i{font:900 clamp(8px,2vw,11px)/1 serif!important;font-style:normal!important;text-shadow:0 1px #fff2c4}\n      .mono-art-start{--tile-accent:#bd7c25}\n      .mono-art-luck{--tile-accent:#8754ad}\n      .mono-art-card{--tile-accent:#6d5bb5}\n      .mono-art-tax{--tile-accent:#ad5148}\n      .mono-art-festival{--tile-accent:#c28a24}\n      .mono-art-travel{--tile-accent:#398d79}\n      .mono-art-island{--tile-accent:#4e7fae}\n      .mono-art-fund{--tile-accent:#43875c}\n      .mono-side-right .mono-special-art,.mono-side-left .mono-special-art{top:5px!important;right:3px!important;width:14px!important;height:14px!important}\n      .mono-side-right .mono-special-art i,.mono-side-left .mono-special-art i{font-size:8px!important}\n      @media(max-width:480px){\n        .mono-owner-crest{width:12px!important;height:14px!important}\n        .mono-property-marker{gap:2px!important;padding:1px 2px!important}\n        .mono-special-art{top:5px!important;right:3px!important;width:14px!important;height:14px!important}\n        .mono-special-art i{font-size:8px!important}\n        .mono-lord-tab .mono-lord-emblem{width:14px!important;height:16px!important;font-size:8px!important}\n      }\n      @media(max-width:360px){\n        .mono-owner-crest{width:10px!important;height:12px!important}\n        .mono-property-marker .mono-building{width:7px!important;height:8px!important}\n        .mono-property-marker .mono-building.level-2{width:8px!important;height:9px!important}\n        .mono-property-marker .mono-building.level-3{width:9px!important;height:10px!important}\n        .mono-lord-tab .mono-lord-emblem{display:none!important}\n      }\n      ";
      style.textContent += "\n      /* v244: compact board viewport, readable tile names, monochrome symbols and foreground tokens */\n      #monopoly-mode{overflow-x:hidden!important;overflow-y:auto!important}\n      .mono-shell{min-height:100dvh;padding:2px 3px 4px!important;gap:3px!important}\n      .mono-header{min-height:36px!important;padding:3px 7px!important}\n      .mono-camera-viewport{\n        width:100%!important;max-width:none!important;margin:0!important;\n        height:clamp(280px,min(52vh,calc(100dvh - 340px)),520px)!important;\n      }\n      .mono-camera-viewport .mono-board-wrap{width:100%!important;padding:0!important}\n      .mono-camera-viewport .mono-board{width:min(100%,760px)!important;margin:0 auto!important}\n      .mono-minimap-panel{\n        width:100%!important;max-width:none!important;margin:0!important;padding:1px 2px!important;\n        display:grid!important;grid-template-columns:64px minmax(0,1fr)!important;\n        align-items:center!important;justify-content:start!important;gap:8px!important;\n      }\n      .mono-minimap-canvas{\n        order:1!important;width:64px!important;height:64px!important;\n        border:1px solid #b58b49!important;border-radius:2px!important;\n      }\n      .mono-minimap-label{order:2!important;margin:0!important;gap:2px!important}\n      .mono-minimap-label b{font-size:10px!important}\n      .mono-minimap-label span{font-size:8px!important}\n      .mono-control-panel{margin:0 auto!important;padding:4px 6px!important;gap:3px!important}\n      .mono-control-status{min-height:25px!important}\n      .mono-control-panel .mono-actions button{min-height:31px!important}\n      .mono-bottom{margin:0 auto!important;gap:2px!important}\n      .mono-section-title{min-height:14px!important}\n      .mono-lord-tab{padding:2px!important}\n      .mono-lord-detail{padding:2px 4px!important}\n      .mono-owned-list{max-height:34px!important;overflow:auto!important}\n      /* Keep the actual land/castle name visible; secondary captions are redundant with the map and owner crest. */\n      .mono-tile-name{\n        position:absolute!important;display:block!important;left:1px!important;right:1px!important;top:15px!important;\n        z-index:10!important;max-width:none!important;max-height:2.25em!important;overflow:hidden!important;\n        padding:1px 0!important;border-radius:2px!important;\n        background:rgba(255,247,220,.82)!important;color:#21190f!important;\n        font-family:system-ui,\"Noto Sans KR\",sans-serif!important;\n        font-size:clamp(7px,1.75vw,11px)!important;font-weight:1000!important;\n        line-height:1.08!important;text-align:center!important;white-space:normal!important;\n        word-break:keep-all!important;text-shadow:0 1px #fff!important;\n      }\n      .mono-tile-region,.mono-tile-owner{display:none!important}\n      .mono-tile em{\n        position:absolute!important;left:1px!important;right:1px!important;bottom:1px!important;\n        z-index:16!important;min-height:clamp(24px,6.2vw,34px)!important;\n        align-items:flex-end!important;justify-content:center!important;overflow:visible!important;\n      }\n      /* Raise the whole occupied tile and its sprite above neighboring tile faces. */\n      .mono-tile.has-player{\n        z-index:40!important;transform:translateZ(42px)!important;\n        isolation:isolate!important;\n      }\n      .mono-tile.has-player em{z-index:45!important}\n      .mono-tile i.mono-token{\n        position:relative!important;z-index:46!important;transform:translateZ(18px)!important;\n        flex:0 0 auto!important;filter:drop-shadow(2px 3px 1px #101b17)!important;\n      }\n      .mono-tile i.mono-token img{\n        position:relative!important;z-index:47!important;display:block!important;\n        width:100%!important;height:100%!important;object-fit:contain!important;\n      }\n      /* Simple black-and-white marks instead of decorative colored medallions. */\n      .mono-special-art{\n        position:absolute!important;z-index:12!important;top:4px!important;right:4px!important;\n        display:grid!important;place-items:center!important;width:14px!important;height:14px!important;\n        border:0!important;border-radius:0!important;background:transparent!important;\n        box-shadow:none!important;color:#17130e!important;\n      }\n      .mono-special-art i{\n        display:block!important;color:#17130e!important;font-family:system-ui,sans-serif!important;\n        font-size:12px!important;font-weight:1000!important;font-style:normal!important;\n        line-height:1!important;text-shadow:0 1px #fff8e8!important;\n      }\n      .mono-side-right .mono-special-art,.mono-side-left .mono-special-art{top:3px!important;right:2px!important;width:12px!important;height:12px!important}\n      .mono-side-right .mono-special-art i,.mono-side-left .mono-special-art i{font-size:10px!important}\n      @media(max-width:480px){\n        .mono-camera-viewport{height:clamp(270px,min(51vh,calc(100dvh - 325px)),410px)!important}\n        .mono-minimap-panel{grid-template-columns:56px minmax(0,1fr)!important;gap:6px!important}\n        .mono-minimap-canvas{width:56px!important;height:56px!important}\n        .mono-special-art{top:3px!important;right:2px!important;width:12px!important;height:12px!important}\n        .mono-special-art i{font-size:10px!important}\n        .mono-tile-name{top:14px!important;font-size:clamp(7px,1.8vw,9px)!important}\n        .mono-tile em{min-height:clamp(23px,6vw,29px)!important}\n      }\n      @media(max-width:360px){\n        .mono-camera-viewport{height:clamp(255px,min(49vh,calc(100dvh - 310px)),360px)!important}\n        .mono-tile-name{font-size:7px!important;top:13px!important}\n        .mono-minimap-panel{grid-template-columns:50px minmax(0,1fr)!important}\n        .mono-minimap-canvas{width:50px!important;height:50px!important}\n      }\n      ";
      style.textContent += "\n      /* v245: minimap and controls share one compact command card. */\n      .mono-command-card{width:min(100%,760px);margin:2px auto 0;padding:6px;display:grid;grid-template-columns:78px minmax(0,1fr);align-items:center;gap:8px;background:linear-gradient(145deg,#243c35,#182b25);border:2px solid #b58b49;box-shadow:3px 4px 0 #101b17;color:#f6e8bc}\n      .mono-command-card .mono-minimap-panel{width:100%;margin:0;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px}\n      .mono-command-card .mono-minimap-label{margin:0;text-align:center}\n      .mono-command-card .mono-minimap-label b{font-size:9px;color:#f6e8bc}\n      .mono-command-card .mono-minimap-canvas{width:70px;height:70px;border:1px solid #b58b49;border-radius:2px;box-shadow:1px 2px 0 #101b17}\n      .mono-command-card .mono-control-panel{width:100%;min-width:0;margin:0;padding:0;gap:5px;background:transparent;border:0;box-shadow:none}\n      .mono-command-card .mono-control-status{min-width:0;gap:5px;flex-wrap:nowrap}\n      .mono-command-card .mono-control-status>span{font-size:8px}\n      .mono-command-card .mono-control-status>strong{font-size:11px}\n      .mono-command-card .mono-control-status>b{font-size:10px}\n      .mono-command-card .mono-control-status .mono-dice{margin-left:auto;gap:3px}\n      .mono-command-card .mono-control-status .mono-die{width:23px;height:23px;font-size:17px}\n      .mono-command-card .mono-actions{grid-template-columns:1fr 1fr;gap:5px}\n      .mono-command-card .mono-actions button{min-height:34px;font-size:clamp(9px,2.3vw,11px)}\n      @media(max-width:480px){.mono-command-card{grid-template-columns:64px minmax(0,1fr);gap:6px;padding:5px;margin-top:1px}.mono-command-card .mono-minimap-canvas{width:58px;height:58px}.mono-command-card .mono-control-status{gap:4px}.mono-command-card .mono-control-status>span{font-size:7px}.mono-command-card .mono-control-status>strong{font-size:10px}.mono-command-card .mono-control-status>b{font-size:9px}.mono-command-card .mono-control-status .mono-die{width:20px;height:20px;font-size:15px}.mono-command-card .mono-actions{gap:4px}.mono-command-card .mono-actions button{min-height:31px;font-size:9px}}\n      @media(max-width:360px){.mono-command-card{grid-template-columns:56px minmax(0,1fr);gap:5px;padding:4px}.mono-command-card .mono-minimap-canvas{width:50px;height:50px}.mono-command-card .mono-control-status>span{display:none}.mono-command-card .mono-control-status>strong{font-size:9px}.mono-command-card .mono-control-status .mono-die{width:18px;height:18px;font-size:13px}.mono-command-card .mono-actions button{font-size:8px}}\n      ";
      style.textContent += "/* v246: larger board, stronger miniature detail, spacious controls and centered dice reveal */\n.mono-camera-viewport{background:radial-gradient(ellipse at center,#496b4b 0%,#263f32 72%,#182b23 100%)!important}\n.mono-board{filter:drop-shadow(0 9px 7px #08130f99)}\n.mono-tile{border-width:2px!important;box-shadow:0 5px 0 #a47b45,0 9px 0 #68482d,2px 12px 0 #26372b,inset 0 2px 0 #fff0c7!important}\n.mono-tile.is-owned{box-shadow:inset 0 0 0 2px var(--owner-color),0 5px 0 #a47b45,0 9px 0 #68482d,2px 12px 0 #26372b!important}\n.mono-tile-name{font-size:clamp(8px,2vw,12px)!important;text-shadow:1px 1px 0 #fff!important}\n.mono-tile i.mono-token{width:clamp(23px,6.2vw,31px)!important;height:clamp(35px,9vw,46px)!important;margin-left:-5px!important;filter:drop-shadow(2px 4px 1px #101b17)!important}\n.mono-tile i.mono-token:first-child{margin-left:0!important}\n.mono-property-marker{min-width:26px!important;min-height:10px!important;padding:2px 4px!important;box-shadow:2px 3px 0 #17251f!important}\n.mono-property-marker .mono-building{width:13px!important;height:14px!important}\n.mono-property-marker .mono-building.level-2{width:16px!important;height:17px!important}\n.mono-property-marker .mono-building.level-3{width:19px!important;height:20px!important}\n.mono-command-card{width:100%;max-width:760px;margin:3px auto 0;padding:9px;display:grid;grid-template-columns:104px minmax(0,1fr);align-items:center;gap:12px;background:linear-gradient(145deg,#304e3c,#172d25);border:3px solid #d0a45b;box-shadow:4px 5px 0 #101b17,inset 0 0 0 1px #f3d58e;color:#f6e8bc}\n.mono-command-card .mono-minimap-panel{width:100%;margin:0;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px}\n.mono-command-card .mono-minimap-label{margin:0;text-align:center}\n.mono-command-card .mono-minimap-label b{font:900 11px monospace;color:#f6d98d;letter-spacing:1px}\n.mono-command-card .mono-minimap-canvas{width:92px;height:92px;border:2px solid #e0b968;border-radius:3px;box-shadow:2px 3px 0 #101b17;background:#172820}\n.mono-command-card .mono-control-panel{width:100%;min-width:0;margin:0;padding:0;background:transparent;border:0;box-shadow:none}\n.mono-command-card .mono-actions{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:8px}\n.mono-command-card .mono-actions button{min-height:62px;padding:8px 5px;border:2px solid #111f1b;border-bottom-width:5px;border-radius:3px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;font:900 clamp(11px,2.8vw,14px)/1.15 monospace;box-shadow:2px 3px 0 #101b17}\n.mono-command-card .mono-actions button span{font-size:25px;line-height:1}\n.mono-command-card .mono-actions .mono-roll{background:linear-gradient(180deg,#c85b3d,#8c2922);color:#fff4d8;border-color:#3a2119}\n.mono-command-card .mono-actions .mono-cards{background:linear-gradient(180deg,#e8d49c,#b48b4e);color:#352719;border-color:#3a2c1d}\n.mono-command-card .mono-actions button:disabled{opacity:.45}\n.mono-dice-overlay{position:fixed;inset:0;z-index:120;background:rgba(7,16,12,.82);display:grid;place-items:center;padding:20px;backdrop-filter:blur(5px);animation:mono-dice-overlay-in .18s ease-out both}\n.mono-dice-popup{width:min(90vw,360px);min-height:220px;padding:24px 18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:linear-gradient(145deg,#f9edc9,#d6b477);border:4px solid #3a2a1c;box-shadow:0 0 0 3px #d7ae60,8px 10px 0 #08130f,inset 0 0 0 3px #fff1c4;text-align:center;color:#342416}\n.mono-dice-popup-title{font:1000 17px monospace;letter-spacing:2px;color:#754323;text-shadow:1px 1px #fff0c4}\n.mono-dice-popup-pair{display:flex;align-items:center;justify-content:center;gap:22px;perspective:800px}\n.mono-popup-die{width:82px;height:82px;display:grid;place-items:center;background:linear-gradient(145deg,#fffef7,#d9c59e);border:4px solid #73512e;border-radius:12px;box-shadow:0 8px 0 #604326,0 12px 16px #24170f66,inset 0 2px 0 #fff;text-shadow:0 2px #fff;font:900 60px/1 system-ui;color:#392719}\n.mono-popup-die.is-tumbling{animation:mono-popup-tumble .9s cubic-bezier(.18,.72,.24,1) both}\n.mono-popup-die:nth-child(2).is-tumbling{animation-delay:.08s}\n.mono-dice-popup-result{min-height:24px;font:1000 15px monospace;color:#7e2c22;letter-spacing:.5px}\n@keyframes mono-dice-overlay-in{from{opacity:0}to{opacity:1}}\n@keyframes mono-popup-tumble{0%{transform:translateY(-36px) rotateX(0) rotateY(0) rotateZ(-18deg) scale(.72)}18%{transform:translateY(-55px) rotateX(170deg) rotateY(95deg) rotateZ(55deg) scale(1.08)}42%{transform:translateY(12px) rotateX(350deg) rotateY(220deg) rotateZ(155deg) scale(.94)}65%{transform:translateY(-22px) rotateX(510deg) rotateY(350deg) rotateZ(255deg) scale(1.04)}84%{transform:translateY(5px) rotateX(660deg) rotateY(500deg) rotateZ(325deg) scale(.98)}100%{transform:translateY(0) rotateX(720deg) rotateY(720deg) rotateZ(342deg) scale(1)}}\n@media(max-width:480px){.mono-camera-viewport{height:clamp(290px,min(55vh,calc(100dvh - 335px)),450px)!important}.mono-command-card{grid-template-columns:88px minmax(0,1fr);gap:8px;padding:7px}.mono-command-card .mono-minimap-canvas{width:78px;height:78px}.mono-command-card .mono-actions{gap:6px}.mono-command-card .mono-actions button{min-height:58px;font-size:11px}.mono-command-card .mono-actions button span{font-size:23px}.mono-tile i.mono-token{width:clamp(23px,6.2vw,29px)!important;height:clamp(35px,9vw,43px)!important}.mono-popup-die{width:72px;height:72px;font-size:52px}}\n@media(max-width:360px){.mono-command-card{grid-template-columns:70px minmax(0,1fr);gap:6px;padding:5px}.mono-command-card .mono-minimap-canvas{width:62px;height:62px}.mono-command-card .mono-minimap-label b{font-size:9px}.mono-command-card .mono-actions button{min-height:52px;font-size:9px}.mono-command-card .mono-actions button span{font-size:20px}.mono-popup-die{width:62px;height:62px;font-size:44px}.mono-dice-popup{min-height:190px;padding:18px 12px}}\n@media(prefers-reduced-motion:reduce){.mono-dice-overlay,.mono-popup-die.is-tumbling{animation:none!important}}";
      style.textContent += "\n/* v247: issue-provided wooden dice GIF and matching final pip faces */\n.mono-dice-popup{width:min(92vw,440px);min-height:250px;padding:18px 16px;gap:15px;background:linear-gradient(145deg,#f3dfb3,#c39a5b);border-color:#352419;box-shadow:0 0 0 3px #e2bd75,8px 10px 0 #08130f,inset 0 0 0 3px #fff0c4}\n.mono-dice-popup-title{font-size:16px;color:#5a321d}\n.mono-dice-popup-pair{width:100%;min-height:112px;gap:20px}\n.mono-dice-roll-gif{display:block;width:100%;max-width:420px;aspect-ratio:16/9;object-fit:cover;border:3px solid #4a2c1b;border-radius:5px;box-shadow:0 6px 0 #694326,0 9px 14px #24170f66}\n.mono-dice-roll-reduced{display:none;font-size:48px;letter-spacing:10px}\n.mono-popup-die-final{width:clamp(76px,21vw,100px);height:clamp(76px,21vw,100px);padding:13px;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);gap:3px;background:linear-gradient(145deg,#fffef7 0%,#eadfc7 62%,#c9b58f 100%);border:3px solid #72512f;border-radius:14px;box-shadow:0 7px 0 #604326,0 11px 16px #24170f66,inset 0 2px 0 #fff;text-shadow:none;transform:rotate(-5deg);animation:mono-die-result-in .28s cubic-bezier(.2,.8,.2,1) both}\n.mono-popup-die-final:nth-child(2){transform:rotate(5deg);animation-delay:.08s}\n.mono-die-pip,.mono-die-empty{display:block;width:100%;height:100%;min-width:0;min-height:0}\n.mono-die-pip{border-radius:50%;background:radial-gradient(circle at 32% 28%,#59534a 0%,#211d19 68%,#090807 100%);box-shadow:inset 0 1px 1px #fff5,0 1px 1px #fff8}\n.mono-die-pip.is-red{background:radial-gradient(circle at 32% 28%,#e46d4d 0%,#a62e20 68%,#64170f 100%)}\n.mono-dice-popup-result{font-size:16px;min-height:26px;color:#74281f}\n@keyframes mono-die-result-in{from{opacity:0;transform:translateY(8px) rotate(-12deg) scale(.78)}to{opacity:1;transform:translateY(0) rotate(-5deg) scale(1)}}\n@media(max-width:480px){.mono-dice-popup{width:min(94vw,420px);min-height:220px;padding:15px 10px;gap:13px}.mono-dice-roll-gif{width:100%}.mono-popup-die-final{width:clamp(68px,20vw,86px);height:clamp(68px,20vw,86px);padding:10px}}\n@media(prefers-reduced-motion:reduce){.mono-dice-roll-gif{display:none}.mono-dice-roll-reduced{display:block}.mono-popup-die-final{animation:none!important}}";
      style.textContent += "\n/* v248: remove distracting horizontal plank lines from the board surface */\n.mono-board{background:radial-gradient(ellipse at 50% 38%,#a87948 0%,#8b6038 58%,#684629 100%)!important}\n.mono-board:before{background:transparent!important}\n";
      style.textContent += "\n/* v250: render supplied lord sprites as transparent character cutouts, not legacy card tokens */\n.mono-tile i.mono-token{position:relative!important;display:block!important;flex:0 0 auto!important;padding:0!important;border:0!important;border-radius:0!important;clip-path:none!important;background:transparent!important;box-shadow:none!important;overflow:visible!important;filter:drop-shadow(1px 2px 1px #101b17)!important}\n.mono-tile i.mono-token:before,.mono-tile i.mono-token:after{content:none!important;display:none!important}\n.mono-tile i.mono-token img{display:block!important;width:100%!important;height:100%!important;object-fit:contain!important;image-rendering:pixelated!important;background:transparent!important}\n.mono-tile i.mono-token span{display:grid!important;place-items:center!important;position:static!important;width:100%!important;height:100%!important;background:transparent!important}\n";
      style.textContent += "\n/* v249: supplied lord sprite and dice face atlases */\n.mono-popup-die-image{display:block;width:clamp(78px,23vw,122px);height:auto;image-rendering:pixelated;filter:drop-shadow(0 7px 5px #24170f66)}\n";


      style.textContent += "\n/* v251: show more of the board edge and prioritize a larger text-free minimap. */\n.mono-camera-viewport{height:clamp(320px,min(59vh,calc(100dvh - 320px)),540px)!important}\n.mono-camera-viewport .mono-board{width:min(100%,760px)!important}\n.mono-command-card{grid-template-columns:132px minmax(0,1fr)!important;gap:8px!important;padding:7px!important}\n.mono-command-card .mono-minimap-panel{width:100%!important;display:flex!important;align-items:center!important;justify-content:center!important}\n.mono-command-card .mono-minimap-label{display:none!important}\n.mono-command-card .mono-minimap-canvas{width:120px!important;height:120px!important}\n.mono-command-card .mono-actions{grid-template-columns:1fr 1fr!important;gap:5px!important}\n.mono-command-card .mono-actions button{min-width:0!important;padding-left:2px!important;padding-right:2px!important}\n@media(max-width:480px){.mono-camera-viewport{height:clamp(300px,min(57vh,calc(100dvh - 305px)),460px)!important}.mono-command-card{grid-template-columns:112px minmax(0,1fr)!important;gap:6px!important;padding:6px!important}.mono-command-card .mono-minimap-canvas{width:104px!important;height:104px!important}.mono-command-card .mono-actions{gap:4px!important}.mono-command-card .mono-actions button{min-height:54px!important;font-size:clamp(9px,2.2vw,11px)!important}.mono-command-card .mono-actions button span{font-size:21px!important}}\n@media(max-width:360px){.mono-camera-viewport{height:clamp(285px,min(55vh,calc(100dvh - 290px)),410px)!important}.mono-command-card{grid-template-columns:96px minmax(0,1fr)!important;gap:5px!important;padding:5px!important}.mono-command-card .mono-minimap-canvas{width:90px!important;height:90px!important}.mono-command-card .mono-actions button{min-height:48px!important;font-size:8px!important}.mono-command-card .mono-actions button span{font-size:18px!important}}\n";
      style.textContent += "\n/* v252: remove perspective-induced top/left tile seam artifacts while retaining the board shadow. */\n.mono-camera-viewport .mono-board{transform:none!important;transform-style:flat!important}\n.mono-camera-viewport .mono-tile{transform:none!important;transform-style:flat!important;box-shadow:0 2px 0 #68482d,0 3px 0 #26372b!important}\n.mono-camera-viewport .mono-tile:after{content:none!important;display:none!important}\n.mono-camera-viewport .mono-tile:before{height:4px!important;border:0!important;box-shadow:none!important}\n.mono-camera-viewport .mono-tile.is-owned{box-shadow:inset 0 -3px 0 var(--owner-color),0 2px 0 #68482d,0 3px 0 #26372b!important}\n";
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
    if(state.festival&&state.festival.owner===p.id){state.festival=null;addLog(p.name+' 군주의 파산으로 황제 축제 효과가 해제되었습니다.');}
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
        if(p.id!==window.__selectedStartFaction){if(aiShouldBuy(p,t)){p.gold-=t.price;t.owner=p.id;addLog(p.name+' 군주가 투자 가치와 보유 금화를 고려해 '+t.name+'을 매입했습니다.');return showPurchaseEffect(p.pos,p.id,()=>finishTurn(p));}addLog(p.name+' 군주가 금화 여유와 투자 가치를 고려해 '+t.name+' 매입을 보류했습니다.');return finishTurn(p);}
        dialog(t.name+' 매입', '지역: '+esc(t.region)+'<br>매입가: <b>'+money(t.price)+'</b><br>보유 금화: '+money(p.gold),[
          {label:'매입',run:()=>{if(p.gold>=t.price){p.gold-=t.price;t.owner=p.id;addLog(p.name+' 군주가 '+t.name+'을 매입했습니다.');return showPurchaseEffect(p.pos,p.id,()=>finishTurn(p));}finishTurn(p);}},
          {label:'매입하지 않기',run:()=>finishTurn(p)}
        ]);return;
      }
      if(t.owner===p.id){
        if(t.level<3){
          const cost=t.buildCosts[t.level]||0;
          if(p.id!==window.__selectedStartFaction){
            if(aiShouldUpgrade(p,t)){
              p.gold-=cost;t.level++;
              addLog(p.name+' 군주가 보유 금화와 통행료 상승 효과를 고려해 '+t.name+'을 '+['','소성','중성','대성'][t.level]+'으로 발전시켰습니다.');
              return showUpgradeEffect(p.pos,t.level,()=>finishTurn(p));
            }
            return finishTurn(p);
          }
          dialog(t.name+' 발전', '현재 '+['땅','소성','중성','대성'][t.level]+' · 발전 비용 '+money(cost),[
            {label:'발전',run:()=>{if(p.gold>=cost){p.gold-=cost;t.level++;addLog(p.name+' 군주가 '+t.name+'을 '+['','소성','중성','대성'][t.level]+'으로 발전시켰습니다.');return showUpgradeEffect(p.pos,t.level,()=>finishTurn(p));}finishTurn(p);}},
            {label:'다음',run:()=>finishTurn(p)}
          ]);return;
        }
      } else {
        const owner=state.players.find(x=>x.id===t.owner);
        const amount=rentFor(t);
        if(owner&&owner.alive){return resolveToll(p,owner,t,amount);}
      }
    } else if(t.type==='tax'){pay(p,t.amount);addLog('조정 공납 '+money(t.amount)+' 납부.');}
    else if(t.type==='fund'){p.gold+=state.pot;addLog(p.name+' 군주가 국고 환급 '+money(state.pot)+'을 받았습니다.');state.pot=0;}
    else if(t.type==='island'){p.jailed=3;state.pendingDouble=false;addLog(p.name+' 군주가 유배지에 갇혔습니다.');return offerJailEscape(p,()=>finishTurn(p));}
    else if(t.type==='card') return drawCard(p);
    else if(t.type==='festival') return festival(p);
    else if(t.type==='travel'){
      const destinations=state.tiles.map((tile,index)=>({tile,index})).filter(x=>x.index!==p.pos);
      if(p.id!==window.__selectedStartFaction){
        const target=aiChooseTravelTarget(p,destinations);
        if(target&&target.score>0){addLog(p.name+' 군주가 유망한 투자·수익 기회를 찾아 천리마를 타고 '+target.tile.name+'으로 이동합니다.');animateTo(p,target.index,()=>{addLog(p.name+' 군주가 '+target.tile.name+'에 도착했습니다.');afterArrival(p);});}
        else{addLog(p.name+' 군주가 천리마 이동의 실익이 낮다고 판단해 사용하지 않았습니다.');finishTurn(p);}
        return;
      }
      const choices=destinations.map(({tile,index})=>{
        const owner=tile.type==='land'&&tile.owner?LORDS.find(x=>x.id===tile.owner):null;
        const info=tile.type==='land'?' · '+(owner?'소유 '+owner.name:'무주')+' · 매입가 '+money(tile.price)+' · 통행료 '+money(rentFor(tile)):' · '+(tile.type==='start'?'월급 '+money(SALARY):tile.type==='tax'?'공납 '+money(tile.amount):tile.type==='festival'?'황제 축제':tile.type==='card'?'천명패':tile.type==='island'?'유배지':tile.type==='luck'?'천운 시험':tile.type==='fund'?'국고 환급':'특수 칸');
        return {label:(index+1)+'. '+tile.name+info,run:()=>{
          addLog('천리마를 타고 '+tile.name+'으로 이동합니다.');
          animateTo(p,index,()=>{addLog(tile.name+'에 도착했습니다.');afterArrival(p);});
        }};
      });
      dialog('천리마 · 목적지 선택','원하는 칸으로 이동합니다. 이동 중 낙양을 통과하면 월급을 받습니다.',choices);
      return;
    }
    else if(t.type==='luck'){startLuckChallenge(p,1,0);return;}
    finishTurn(p);
  }
  function finishTurn(p){state.manageAvailableTile=null;render();state.busy=false;if(!p.alive){nextTurn();return;}if(state.pendingDouble){state.pendingDouble=false;addLog(p.name+' 군주가 더블 보너스로 한 번 더 이동합니다.');render();if(p.id!==window.__selectedStartFaction)setTimeout(()=>aiTurn(p),500);return;}nextTurn();}
  function drawCard(p){
    const deck=[
      {name:'군량미 조달',kind:'instant',run:()=>{p.gold+=20000;addLog(p.name+' 군주가 군량미 조달로 20,000금화를 얻었습니다.');}},
      {name:'조정의 특별 공납',kind:'instant',run:()=>{pay(p,15000);}},
      {name:'천리마를 얻었다',kind:'instant',run:()=>{addLog(p.name+' 군주가 천리마를 타고 네 칸 이동합니다.');animateMove(p,4,()=>afterArrival(p));return 'moving';}},
      {name:'풍년',kind:'instant',run:()=>{p.gold+=30000;addLog(p.name+' 군주가 풍년으로 30,000금화를 얻었습니다.');}},
      {name:'흉년',kind:'instant',run:()=>{pay(p,20000);}},
      {name:'국고 환급',kind:'instant',run:()=>{p.gold+=state.pot;state.pot=0;addLog(p.name+' 군주가 국고 환급금을 받았습니다.');}},
      {name:'군주 약탈',kind:'attack',target:'lord'},
      {name:'성곽 파괴',kind:'attack',target:'castle'},
      {name:'수비령',kind:'held'},
      {name:'통행권',kind:'held'},
      {name:'유배지 탈출권',kind:'held'}
    ];
    const card=deck[Math.floor(Math.random()*deck.length)];
    if(card.kind==='held'){
      p.cards=p.cards||[];p.cards.push(card.name);addLog(p.name+' 군주가 '+card.name+'을 보유했습니다.');
      if(p.id===window.__selectedStartFaction)dialog('천명패 · 보유 카드','<b>'+esc(card.name)+'</b>을 보유했습니다. 사용 조건이 생기면 선택할 수 있습니다.',[{label:'확인',run:()=>finishTurn(p)}]);
      else finishTurn(p);
      return;
    }
    if(card.kind==='attack')return resolveAttackCard(p,card);
    if(p.id!==window.__selectedStartFaction){const moved=card.run();if(moved==='moving')return;return finishTurn(p);}
    dialog('천명패 · '+card.name,'즉시 효과가 발동됩니다.',[{label:'확인',run:()=>{const moved=card.run();render();if(moved==='moving')return;finishTurn(p);}}]);
  }
  function resolveAttackCard(p,card){
    const rivals=state.players.filter(x=>x.alive&&x.id!==p.id);
    if(!rivals.length){addLog('공격할 상대 군주가 없습니다.');return finishTurn(p);}
    const targetLord=target=>{
      const apply=()=>{
        if(card.name==='군주 약탈'){
          const amount=Math.min(15000,target.gold);target.gold-=amount;p.gold+=amount;
          addLog(p.name+' 군주가 '+target.name+'에게서 '+money(amount)+'을 약탈했습니다.');
          return finishTurn(p);
        }
        const castles=state.tiles.filter(t=>t.type==='land'&&t.owner===target.id&&t.level>0);
        if(!castles.length){addLog(target.name+' 군주에게 공격 가능한 발전 성이 없어 공격이 무산됐습니다.');return finishTurn(p);}
        if(p.id!==window.__selectedStartFaction){const t=aiChooseAttackCastle(target);if(!t){addLog(target.name+' 군주에게 공격 가능한 발전 성이 없어 공격이 무산됐습니다.');return finishTurn(p);}t.level--;addLog(p.name+' 군주가 통행료 손실이 가장 큰 '+target.name+'의 '+t.name+' 성곽을 파괴했습니다.');return finishTurn(p);}
        dialog('공격 대상 성 선택',target.name+' 군주의 성 중 하나를 선택하세요.',castles.map(t=>({label:t.name+' · '+['땅','소성','중성','대성'][t.level],run:()=>{t.level--;addLog(p.name+' 군주가 '+target.name+'의 '+t.name+' 성곽을 한 단계 낮췄습니다.');finishTurn(p);}})));
      };
      if((target.cards||[]).includes('수비령')){
        if(target.id!==window.__selectedStartFaction){
          if(aiShouldUseDefenseCard(target,card)){target.cards.splice(target.cards.indexOf('수비령'),1);addLog(target.name+' 군주가 예상 피해 '+money(aiIncomingAttackDamage(target,card))+'을 고려해 수비령으로 공격을 막았습니다.');return finishTurn(p);}
          addLog(target.name+' 군주가 예상 피해가 작다고 판단해 수비령을 보존했습니다.');
          return apply();
        }
        dialog('수비령 발동','공격을 받은 '+target.name+' 군주가 수비령을 보유하고 있습니다. 사용해 공격을 막을까요?',[{label:'사용',run:()=>{target.cards.splice(target.cards.indexOf('수비령'),1);addLog(target.name+' 군주가 수비령으로 공격을 막았습니다.');finishTurn(p);}},{label:'사용하지 않기',run:apply}]);
        return;
      }
      apply();
    };
    if(p.id!==window.__selectedStartFaction){const target=aiChooseAttackTarget(p,rivals,card);addLog(p.name+' 군주가 공격 효과와 상대의 방어 카드·자산을 비교해 '+target.name+' 군주를 공격 대상으로 선택했습니다.');return targetLord(target);}
    dialog('천명패 · '+card.name,'공격할 상대 군주를 선택하세요.',rivals.map(x=>({label:x.name+' 군주',run:()=>targetLord(x)})));
  }
  function resolveToll(p,owner,t,amount){
    const use=()=>{p.cards.splice(p.cards.indexOf('통행권'),1);addLog(p.name+' 군주가 통행권을 사용해 '+t.name+' 통행료를 면제받았습니다.');finishTurn(p);};
    const payToll=()=>{const paid=pay(p,amount,owner);if(paid)addLog(p.name+' 군주가 '+t.name+' 통행료 '+money(amount)+'을 지불했습니다.');finishTurn(p);};
    if((p.cards||[]).includes('통행권')){
      if(p.id!==window.__selectedStartFaction){if(aiShouldUsePass(p,amount)){addLog(p.name+' 군주가 높은 통행료와 운영 자금을 고려해 통행권을 사용했습니다.');return use();}addLog(p.name+' 군주가 통행료를 지불하고 통행권을 보유했습니다.');return payToll();}
      dialog('통행권 사용',t.name+' 통행료 '+money(amount)+'을 지불해야 합니다. 보유한 통행권을 사용하겠습니까?',[{label:'통행권 사용',run:use},{label:'금화 지불',run:payToll}]);return;
    }
    payToll();
  }
  function offerJailEscape(p,onSkip){
    if(!(p.cards||[]).includes('유배지 탈출권'))return onSkip();
    const use=()=>{p.cards.splice(p.cards.indexOf('유배지 탈출권'),1);p.jailed=0;addLog(p.name+' 군주가 유배지 탈출권을 사용해 즉시 탈출했습니다.');finishTurn(p);};
    if(p.id!==window.__selectedStartFaction){
      if(aiShouldUseJailEscape(p)){addLog(p.name+' 군주가 남은 유배 기간을 고려해 탈출권을 사용했습니다.');return use();}
      addLog(p.name+' 군주가 남은 유배 기간이 짧아 탈출권을 보유합니다.');
      return onSkip();
    }
    dialog('유배지 탈출권','유배지 탈출권을 사용해 즉시 탈출할 수 있습니다.',[{label:'탈출권 사용',run:use},{label:'보유',run:onSkip}]);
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
      const candidates=owned.filter(t=>{
        const next=getNext(t),cost=next*5000;
        return next<=5&&p.gold-cost>=aiCashReserve(p);
      }).map(t=>{
        const next=getNext(t),cost=next*5000;
        const base=t.rents[Math.min(3,t.level)]||0;
        const regionOwned=state.tiles.filter(x=>x.type==='land'&&x.region===t.region).every(x=>x.owner===p.id);
        const projected=base*(regionOwned?2:1)*next;
        return {tile:t,cost,score:projected*3-cost};
      }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
      if(!candidates.length){addLog(p.name+' 군주가 금화 여유 또는 기대 통행료를 고려해 황제 축제를 보류했습니다.');return finishTurn(p);}
      return apply(candidates[0].tile);
    }
    const actions=owned.map(t=>({label:t.name+' · ×'+Math.min(5,getNext(t))+' · '+money(Math.min(5,getNext(t))*5000),run:()=>apply(t)}));
    dialog('황제 축제','금화를 지불해 자신의 성 하나에 지속적인 통행료 배수를 적용합니다. 같은 성을 다시 지정하면 배수가 한 단계 올라가며, 다른 성을 지정하면 축제 효과가 그 성으로 이전됩니다.',[
      ...actions,
      {label:'축제 참여하지 않기',run:()=>finishTurn(p)}
    ]);
  }
  function startLuckChallenge(p,stage,earned){
    const rewards=[20000,40000,80000];
    if(p.id!==window.__selectedStartFaction){
      const win=Math.random()<0.5;
      if(!win){addLog('AI '+p.name+' 군주가 천운 시험에 실패해 보상을 받지 못했습니다.');return finishTurn(p);}
      const gain=rewards[stage-1];
      addLog('AI '+p.name+' 군주가 천운 시험 '+stage+'차에 성공했습니다.');
      if(stage===3||Math.random()<(stage===1?0.55:0.35)){
        p.gold+=gain;
        addLog('AI '+p.name+' 군주가 '+money(gain)+'을 획득했습니다.');
        return finishTurn(p);
      }
      return startLuckChallenge(p,stage+1,gain);
    }
    const ordinal=['첫 번째','두 번째','세 번째'][stage-1];
    const gain=rewards[stage-1];
    dialog('천운 시험 · '+ordinal+' 도전','앞면 또는 뒷면을 선택하세요. 성공 시 해당 단계 보상 '+money(gain)+'을 획득합니다. 실패하면 이번 천운 시험 보상은 없습니다.',[
      {label:'앞면',run:()=>resolveLuck(p,stage,earned,0)},
      {label:'뒷면',run:()=>resolveLuck(p,stage,earned,1)},
      {label:'도전 중단 · '+money(earned)+' 확보',run:()=>{p.gold+=earned;finishTurn(p);}}
    ]);
  }
  function resolveLuck(p,stage,earned,choice){
    const outcome=Math.random()<0.5?0:1;
    const win=choice===outcome;
    if(!win){addLog('천운 시험 '+stage+'차 실패! 이번 천운 시험 보상은 지급되지 않습니다.');return finishTurn(p);}
    const gain=[20000,40000,80000][stage-1];
    addLog('천운 시험 '+stage+'차 성공! '+money(gain)+' 획득.');
    if(stage===3){p.gold+=gain;addLog('천운 시험 3단계 완료! '+money(gain)+'을 획득했습니다.');return finishTurn(p);}
    startLuckChallenge(p,stage+1,gain);
  }
  function animateTo(p,targetIndex,onComplete){
    const distance=(targetIndex-p.pos+TILES.length)%TILES.length;
    animateMove(p,distance,onComplete);
  }
  function animateMove(p,steps,onComplete){
    state.movingPlayerId=p.id;
    const advance=remaining=>{
      if(remaining<=0){
        state.movingPlayerId=null;
        state.manageAvailableTile=p.pos;
        render();
        if(onComplete)onComplete();
        return;
      }
      const previous=p.pos;
      state.moveFrame=((state.moveFrame||0)+1)%8;
      p.pos=tileIndex(p.pos+1);
      if(p.pos<previous){p.gold+=SALARY;addLog(p.name+' 군주가 낙양을 통과해 월급 '+money(SALARY)+'을 받았습니다.');}
      render();
      setTimeout(()=>advance(remaining-1),145);
    };
    if(steps<=0){state.movingPlayerId=null;render();if(onComplete)onComplete();return;}
    advance(steps);
  }
  function roll(p,ai=false,skipEscapeOffer=false){
    if(state.busy||!p||!p.alive)return;
    if(!skipEscapeOffer&&p.jailed>0&&(p.cards||[]).includes('유배지 탈출권')){
      const use=()=>{p.cards.splice(p.cards.indexOf('유배지 탈출권'),1);p.jailed=0;addLog(p.name+' 군주가 유배지 탈출권을 사용해 유배 차례를 건너뛰었습니다.');roll(p,ai,true);};
      if(p.id!==window.__selectedStartFaction){if(aiShouldUseJailEscape(p)){use();return;}addLog(p.name+' 군주가 남은 유배 기간이 짧아 탈출권을 보유합니다.');roll(p,ai,true);return;}
      dialog('유배지 탈출권','유배지에 머무는 중입니다. 탈출권을 사용해 이번 차례에 바로 주사위를 굴릴까요?',[{label:'탈출권 사용',run:use},{label:'보유하고 주사위 굴리기',run:()=>roll(p,ai,true)}]);return;
    }
    state.manageAvailableTile=null;
    state.busy=true;
    let a=1+Math.floor(Math.random()*6),b=1+Math.floor(Math.random()*6),escapedJail=false,jailedFailed=false,thirdDouble=false;
    if(p.jailed>0){
      if(a===b){p.jailed=0;escapedJail=true;addLog(p.name+' 군주가 더블로 유배를 탈출했습니다.');}
      else{p.jailed--;jailedFailed=true;addLog(p.name+' 군주가 유배지에서 한 턴을 보냈습니다.');}
    }
    const steps=a+b;
    state.lastRoll=[a,b];
    if(!jailedFailed&&a===b&&!escapedJail){
      p.doubles=(p.doubles||0)+1;
      if(p.doubles>=3){p.jailed=3;p.doubles=0;state.pendingDouble=false;thirdDouble=true;addLog(p.name+' 군주가 3연속 더블로 유배지에 갇혔습니다.');}
      else state.pendingDouble=true;
    }else if(!jailedFailed){p.doubles=0;state.pendingDouble=false;}
    state.diceRolling=true;
    state.dicePopup=!ai;
    state.dicePopupMessage=jailedFailed?'유배지 탈출 실패 · 이번 차례 종료':thirdDouble?'3연속 더블 · 유배지행':(a+' + '+b+' = '+steps+'칸 이동');
    render();
    const completeRoll=()=>{
      if(state.dicePopup){state.dicePopup=false;render();}
      if(jailedFailed||thirdDouble){finishTurn(p);return;}
      addLog(p.name+' 군주 주사위 '+a+'+'+b+'='+steps+'칸 이동.');
      animateMove(p,steps,()=>afterArrival(p));
    };
    const finishDiceReveal=()=>{
      state.diceRolling=false;
      render();
      if(state.dicePopup)setTimeout(completeRoll,650);
      else completeRoll();
    };
    if(ai){
      setTimeout(finishDiceReveal,720);
    }else{
      // The supplied GIF is 30 frames × 100ms. Do not reveal the result until
      // the browser has loaded it, then allow one complete three-second play.
      const gif=document.querySelector('#monopoly-mode .mono-dice-roll-gif');
      let revealStarted=false;
      const startFullPlayback=()=>{
        if(revealStarted)return;
        revealStarted=true;
        setTimeout(finishDiceReveal,3000);
      };
      const useFallback=()=>{
        if(revealStarted)return;
        revealStarted=true;
        setTimeout(finishDiceReveal,700);
      };
      if(gif&&gif.complete&&gif.naturalWidth>0)startFullPlayback();
      else if(gif){
        gif.addEventListener('load',startFullPlayback,{once:true});
        gif.addEventListener('error',useFallback,{once:true});
      }else useFallback();
    }
  }
  function manageProperties(){
    const p=getPlayer();
    if(!state.active||!p||p.id!==window.__selectedStartFaction||state.busy)return;
    if(state.manageAvailableTile!==p.pos){dialog('성 관리','이번 차례에 이동해 도착한 자신의 성에서만 관리할 수 있습니다.',[{label:'닫기',run:render}]);return;}
    const t=state.tiles[p.pos];
    if(!t||t.type!=='land'||t.owner!==p.id){
      dialog('성 관리','자신이 소유한 성에 도착했을 때만 해당 성을 관리할 수 있습니다.',[{label:'닫기',run:render}]);
      return;
    }
    const actions=[];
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
    actions.push({label:'닫기',run:render});
    dialog(t.name+' 관리 · 증축과 매각','현재 도착한 '+t.name+'만 관리할 수 있습니다. 건설물은 매입 당시 비용으로 은행에 되팔 수 있습니다.',actions);
  }
  function aiTurn(p){
    if(!state.active||!p||!p.alive)return;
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
  window.__monopolyCards=()=>{const p=getPlayer();if(!p)return;const cards=p.cards||[];dialog('보유 천명패',cards.length?cards.map((c,i)=>(i+1)+'. '+esc(c)).join('<br>'):'보유한 천명패가 없습니다.',[{label:'닫기',run:render}]);};
  window.__monopolySelectLord=id=>{if(state.players.some(p=>p.id===id)){state.selectedLordTab=id;render();}};
  window.__monopolyTileInfo=i=>{
    const t=state.tiles[i];if(!t)return;
    let body='';
    if(t.type==='land'){
      const owner=t.owner?LORDS.find(x=>x.id===t.owner).name:'무주 성';
      const rent=rentFor(t);
      body='<b>'+esc(t.region)+'</b> · '+owner+'<br>현재 단계: '+['땅','소성','중성','대성'][t.level]+'<br>매입가: '+money(t.price)+'<br>현재 통행료: '+money(rent);
      if(t.level<3)body+='<br>다음 발전 비용: '+money(t.buildCosts[t.level]||0);
      if(state.festival&&state.festival.tile===t.name)body+='<br><b>황제 축제 배수: ×'+state.festival.mult+'</b>';
    }else{
      const descriptions={
        start:'낙양에서 출발합니다. 출발 칸을 통과하거나 도착하면 월급 '+money(SALARY)+'을 받습니다.',
        luck:'천운 시험에서 앞뒤 맞추기에 도전합니다. 성공 단계에 따라 금화를 얻지만, 도전 중 실패하면 누적 획득금을 반납합니다.',
        card:'천명패를 뽑아 운명에 따른 사건을 해결합니다.',
        tax:'조정에 고정 공납 '+money(t.amount||0)+'을 납부합니다.',
        festival:'금화를 지불하고 자신의 성 하나에 황제 축제 효과를 적용하거나 배수를 높입니다.',
        travel:'천리마를 타고 원하는 칸으로 이동합니다. 이동 중 낙양을 통과하면 월급을 받습니다.',
        island:'유배지에서 3턴 동안 머무릅니다. 더블을 굴리면 탈출할 수 있습니다.',
        fund:'공동 국고에 모인 금화를 환급받습니다.'
      };
      body=descriptions[t.type]||'특수 효과가 적용되는 칸입니다.';
    }
    dialog(t.name,body,[{label:'확인',run:render}]);
  };
  window.__monopolyExit=()=>{state.active=false;const root=document.getElementById('monopoly-mode');if(root)root.classList.add('hidden');document.querySelectorAll('#app-shell > header,#app-shell > section,#app-shell > footer').forEach(x=>x.style.visibility='');const log=document.getElementById('game-log-panel');if(log)log.style.visibility='';const start=document.getElementById('start-modal');if(start){start.classList.remove('hidden');start.style.display='flex';}showStartControls(window.selectedScenarioId);};
  window.__monopolyDialogTest=()=>festival(getPlayer());
  window.stopMonopolyGame=window.__monopolyExit;
  document.addEventListener('DOMContentLoaded',ensureControls);
})();