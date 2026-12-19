import { mkdir, readFile, writeFile } from 'node:fs/promises';

const version = JSON.parse(await readFile(new URL('../src/version.json', import.meta.url), 'utf8'));
if (!Number.isInteger(version.version) || version.version < 1 || typeof version.label !== 'string' || !version.label.trim()) throw new Error('Invalid src/version.json');
const template = await readFile(new URL('../index.template.html', import.meta.url), 'utf8');
const styles = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
const gameParts = await Promise.all([
  '../assets/building-atlases.js',
  'scenarios/warlords-map.js',
  '00-foundation-and-map.js',
  '05-world-map-model.js',
  '10-board-ui-and-turns.js',
  '20-movement-and-events.js',
  '30-city-diplomacy-and-battle.js',
  '40-economy-and-save.js',
  '50-character-assets.js',
  '60-character-tools.js',
].map((name) => readFile(new URL('../src/game/' + name, import.meta.url), 'utf8')));
const game = gameParts.join('');
const diagnostics = await readFile(new URL('../src/mobile-diagnostics.js', import.meta.url), 'utf8');
const lordSprites = await readFile(new URL('../src/assets/lord-walk-sprites.js', import.meta.url), 'utf8');

const expandedGame = game.replace('    /* BUILD:EMBEDDED_LORD_SPRITES */\n', lordSprites);

const replacements = [
  ['<!-- BUILD:STYLES -->', '<style>' + styles + '</style>'],
  ['<!-- BUILD:GAME_SCRIPT -->', '<script>' + expandedGame + '</script>'],
  ['<!-- BUILD:DIAGNOSTICS_SCRIPT -->', '<script>' + diagnostics + '</script>'],
];
let html = template.replaceAll('__APP_VERSION__', String(version.version)).replaceAll('__APP_VERSION_LABEL__', version.label);
for (const [marker, replacement] of replacements) {
  if (html.split(marker).length !== 2) throw new Error('Expected exactly one build marker: ' + marker);
  html = html.replace(marker, replacement);
}
const versionMarkers = (html.match(/v\\d{2,3}/g) || []).filter((value) => value === 'v109' || value === 'v113');
if (versionMarkers.length) throw new Error('Stale visible version marker found: ' + versionMarkers.join(', '));
await mkdir(new URL('../.build/', import.meta.url), { recursive: true });
await writeFile(new URL('../.build/game.js', import.meta.url), expandedGame, 'utf8');
await writeFile(new URL('../index.html', import.meta.url), html, 'utf8');
console.log('Built index.html (' + Buffer.byteLength(html, 'utf8') + ' bytes)');
