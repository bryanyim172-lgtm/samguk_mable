import { mkdir, readFile, writeFile } from 'node:fs/promises';

const version = JSON.parse(await readFile(new URL('../src/version.json', import.meta.url), 'utf8'));
if (!Number.isInteger(version.version) || version.version < 1 || typeof version.label !== 'string' || !version.label.trim()) throw new Error('Invalid src/version.json');
const template = await readFile(new URL('../index.template.html', import.meta.url), 'utf8');
const styles = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
const gameParts = await Promise.all([
  '../assets/building-atlases.js',
  '../assets/road-tile-atlas.js',
  'scenarios/warlords-map.js',
  'scenarios/guandu-map.js',
  '00-start-metadata.js',
  '00-foundation-and-map.js',
  '05-world-map-model.js',
  '10-board-ui-and-turns.js',
  '20-movement-and-events.js',
  '30-city-diplomacy-and-battle.js',
  '40-economy-and-save.js',
  '50-character-assets.js',
  '60-character-tools.js',
  '70-monopoly-mode.js',
].map((name) => readFile(new URL('../src/game/' + name, import.meta.url), 'utf8')));
const strategicPointFiles = {
  'gate-horizontal': '../src/assets/guandu-strategic-points/gate-horizontal.png',
  'gate-vertical': '../src/assets/guandu-strategic-points/gate-vertical.png',
  'supply-depot-horizontal': '../src/assets/guandu-strategic-points/supply-depot-horizontal.png',
  'supply-depot-vertical': '../src/assets/guandu-strategic-points/supply-depot-vertical.png',
  'port-horizontal': '../src/assets/guandu-strategic-points/port-horizontal.png',
  'port-vertical': '../src/assets/guandu-strategic-points/port-vertical.png',
};
const strategicPointImages = {};
for (const [key, relativePath] of Object.entries(strategicPointFiles)) {
  const png = await readFile(new URL(relativePath, import.meta.url));
  if (png.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') throw new Error('Invalid strategic point PNG: ' + relativePath);
  strategicPointImages[key] = 'data:image/png;base64,' + png.toString('base64');
}
const earlyBootCapture = `(function () {
  const errors = Array.isArray(window.__EARLY_GAME_BOOT_ERRORS) ? window.__EARLY_GAME_BOOT_ERRORS : (window.__EARLY_GAME_BOOT_ERRORS = []);
  const capture = (kind, error) => {
    const message = error && error.stack ? error.stack : error && error.message ? error.message : String(error || '알 수 없는 오류');
    errors.push({ phase: window.__GAME_BOOT_PHASE || 'game-script-start', kind, message: String(message).slice(0, 3000), time: new Date().toISOString() });
    if (errors.length > 30) errors.shift();
  };
  window.addEventListener('error', event => {
    if (event && (event.error || event.message)) capture('window.error', event.error || event.message + ' / ' + (event.filename || '') + ':' + (event.lineno || 0) + ':' + (event.colno || 0));
  }, true);
  window.addEventListener('unhandledrejection', event => capture('unhandledrejection', event && event.reason));
})();\n`;
const game = earlyBootCapture + 'const GUANDU_STRATEGIC_POINT_IMAGES = ' + JSON.stringify(strategicPointImages) + ';\n' + gameParts.join('');
const diagnosticsSource = await readFile(new URL('../src/mobile-diagnostics.js', import.meta.url), 'utf8');
const backgroundMusicBase64 = (await readFile(new URL('../src/assets/Gate_of_the_Eternal_Empire.mp3', import.meta.url))).toString('base64');
const diagnostics = diagnosticsSource.replaceAll('__APP_VERSION__', String(version.version));
const lordSprites = await readFile(new URL('../src/assets/lord-walk-sprites.js', import.meta.url), 'utf8');

const expandedGame = game.replace('    /* BUILD:EMBEDDED_LORD_SPRITES */\n', lordSprites);

const replacements = [
  ['<!-- BUILD:STYLES -->', '<style>' + styles + '</style>'],
  ['<!-- BUILD:BACKGROUND_MUSIC_BASE64 -->', backgroundMusicBase64],
  ['<!-- BUILD:GAME_SCRIPT -->', '<script>' + expandedGame + '</script>'],
  ['<!-- BUILD:DIAGNOSTICS_SCRIPT -->', '<script>' + diagnostics + '</script>'],
];
let html = template.replaceAll('__APP_VERSION__', String(version.version)).replaceAll('__APP_VERSION_LABEL__', version.label);
for (const [marker, replacement] of replacements) {
  if (html.split(marker).length !== 2) throw new Error('Expected exactly one build marker: ' + marker);
  html = html.replace(marker, replacement);
}
const staleVisibleMarkers = ['BUILD</span><span>v109', '모바일 실행 진단 · v113', '진단 보고서 v115'];
const staleFound = staleVisibleMarkers.filter((marker) => html.includes(marker));
if (staleFound.length) throw new Error('Stale visible version marker found: ' + staleFound.join(' | '));
for (const required of [`BUILD</span><span>v${version.version}`, `모바일 실행 진단 · v${version.version}`, `진단 보고서 v${version.version}`]) {
  if (!html.includes(required)) throw new Error('Missing synchronized version label: ' + required);
}
await mkdir(new URL('../.build/', import.meta.url), { recursive: true });
await writeFile(new URL('../.build/game.js', import.meta.url), expandedGame, 'utf8');
await writeFile(new URL('../index.html', import.meta.url), html, 'utf8');
console.log('Built index.html (' + Buffer.byteLength(html, 'utf8') + ' bytes)');
