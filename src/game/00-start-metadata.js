/* Start-screen metadata is initialized before foundation/game modules. */
window.__GAME_BOOT_PHASE = 'start-metadata-build';
window.__GAME_METADATA_INIT_TRACE = { started: true, completed: false, startedAt: new Date().toISOString(), stage: 'metadata-declarations' };
window.__GAME_METADATA_READY = false;
// Classic-script bundle uses hoisted bindings so earlier function declarations cannot hit a TDZ.
window.__GAME_BOOT_PHASE = 'faction-metadata-build';
if (window.__GAME_METADATA_INIT_TRACE) window.__GAME_METADATA_INIT_TRACE.stage = 'faction-metadata-build';
var FACTIONS_META = {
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
  GONGSUN: { id:'GONGSUN', name:'공손찬군', short:'공', lord:'공손찬', text:'text-[#0f766e]', bg:'bg-[#ccfbf1]', subBg:'bg-[#f0fdfa]', border:'border-[#0f766e]', badge:'bg-[#0f766e]' },
  TAOQIAN: { id:'TAOQIAN', name:'도겸군', short:'도', lord:'도겸', text:'text-[#9f1239]', bg:'bg-[#ffe4e6]', subBg:'bg-[#fff1f2]', border:'border-[#be123c]', badge:'bg-[#be123c]' },
  ZHANGYANG: { id:'ZHANGYANG', name:'장양군', short:'장', lord:'장양', text:'text-[#334155]', bg:'bg-[#e2e8f0]', subBg:'bg-[#f8fafc]', border:'border-[#475569]', badge:'bg-[#475569]' },
  LIUDAI: { id:'LIUDAI', name:'유대군', short:'유', lord:'유대', text:'text-[#1d4ed8]', bg:'bg-[#dbeafe]', subBg:'bg-[#eff6ff]', border:'border-[#2563eb]', badge:'bg-[#2563eb]' }
};
Object.assign(FACTIONS_META, NEUTRAL_FACTION_META);
FACTIONS_META.YUANSHAO = { id:'YUANSHAO', name:'원소군', short:'원소', lord:'원소', text:'text-[#6b21a8]', bg:'bg-[#f3e8ff]', subBg:'bg-[#faf5ff]', border:'border-[#7e22ce]', badge:'bg-[#7e22ce]' };

window.__GAME_BOOT_PHASE = 'scenario-metadata-build';
if (window.__GAME_METADATA_INIT_TRACE) window.__GAME_METADATA_INIT_TRACE.stage = 'scenario-metadata-build';
var SCENARIO_META = {
  warlords: {
    name:'군웅할거', period:'서기 190년 전후', desc:'관중에서 기주·연주·서주까지 이어지는 중원 북방 전장. 유비·조조·손권은 각각 평원·진류·하비를 본진으로 확보하며, 그 밖의 군주는 중립 수비 세력입니다.',
    owners:{ c_changan:'DONGZHUO', c_hongnong:'DONGZHUO', c_luoyang:'DONGZHUO', c_henei:'ZHANGYANG', c_shangdang:'ZHANGYANG', c_ye:'YUANSHAO', c_nanpi:'YUANSHAO', c_beiping:'GONGSUN', c_wancheng:'YUANSHU', c_xuzhou:'TAOQIAN', c_xiapi:'WU', c_puyang:'LIUDAI', c_chenliu:'WEI', c_pingyuan:'SHU' },
    neutrals:['DONGZHUO','YUANSHAO','YUANSHU','GONGSUN','TAOQIAN','ZHANGYANG','LIUDAI'],
    capitals:['c_changan','c_ye','c_wancheng','c_beiping','c_xuzhou','c_henei','c_puyang','c_chenliu','c_pingyuan','c_xiapi'], starts:WARLORDS_190_MAP.starts
  },
  guandu: {
    name:'관도대전', period:'서기 200년', desc:'황하를 사이에 둔 원소·조조의 독립 전장. 중앙 관문 정면로, 백마진·연진 도하 항구, 태항산 우회로와 오소·저각 보급소 전용 가도가 핵심입니다.',
    owners:{ c_xuchang:'WEI', c_chenliu:'WEI', c_puyang:'WEI', c_wancheng:'WEI', c_ye:'YUANSHAO', c_nanpi:'YUANSHAO', c_beiping:'YUANSHAO', c_pingyuan:'SHU', c_henei:'YUANSHAO', c_shangdang:'YUANSHAO', c_taiyuan:'YUANSHAO', c_xuzhou:'WU', c_xiapi:'WU' },
    neutrals:[], capitals:['c_xuchang','c_ye','c_pingyuan','c_xiapi'], starts:GUANDU_200_MAP.starts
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
  },
  monopoly: {
    name:'천하유람', period:'삼국시대', desc:'정사각형 순환 보드에서 성을 매입·발전시키고 통행료와 금화를 운용해 최후의 생존자가 되는 독립형 부루마블 시나리오.',
    owners:{}, neutrals:[], capitals:[], starts:{ SHU:0, WEI:0, WU:0, YUANSHAO:0 }
  }
};

window.__GAME_BOOT_PHASE = 'metadata-publish';
if (window.__GAME_METADATA_INIT_TRACE) window.__GAME_METADATA_INIT_TRACE.stage = 'metadata-publish';
// 시작 화면 함수에서 전역 lexical binding의 TDZ 영향을 받지 않도록 명시적으로 노출한다.
window.__GAME_FACTIONS_META = FACTIONS_META;
window.__GAME_SCENARIO_META = SCENARIO_META;
window.__GAME_METADATA_READY = Boolean(window.__GAME_FACTIONS_META && window.__GAME_SCENARIO_META);
if (window.__GAME_METADATA_INIT_TRACE) {
  window.__GAME_METADATA_INIT_TRACE.completed = window.__GAME_METADATA_READY;
  window.__GAME_METADATA_INIT_TRACE.stage = window.__GAME_METADATA_READY ? 'completed' : 'global-objects-missing';
  window.__GAME_METADATA_INIT_TRACE.completedAt = new Date().toISOString();
}
if (window.__GAME_METADATA_READY) window.dispatchEvent(new Event('game-metadata-ready'));


window.__GAME_BOOT_PHASE = window.__GAME_METADATA_READY ? 'metadata-ready' : 'metadata-incomplete';
