import { readFile, writeFile } from 'node:fs/promises';

const template = await readFile(new URL('../index.template.html', import.meta.url), 'utf8');
const styles = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
const game = await readFile(new URL('../src/game.js', import.meta.url), 'utf8');
const diagnostics = await readFile(new URL('../src/mobile-diagnostics.js', import.meta.url), 'utf8');
const lordSprites = await readFile(new URL('../src/assets/lord-walk-sprites.js', import.meta.url), 'utf8');

const expandedGame = game.replace('    /* BUILD:EMBEDDED_LORD_SPRITES */\n', lordSprites);

const replacements = [
  ['<!-- BUILD:STYLES -->', '<style>' + styles + '</style>'],
  ['<!-- BUILD:GAME_SCRIPT -->', '<script>' + expandedGame + '</script>'],
  ['<!-- BUILD:DIAGNOSTICS_SCRIPT -->', '<script>' + diagnostics + '</script>'],
];
let html = template;
for (const [marker, replacement] of replacements) {
  if (html.split(marker).length !== 2) throw new Error('Expected exactly one build marker: ' + marker);
  html = html.replace(marker, replacement);
}
await writeFile(new URL('../index.html', import.meta.url), html, 'utf8');
console.log('Built index.html (' + Buffer.byteLength(html, 'utf8') + ' bytes)');
