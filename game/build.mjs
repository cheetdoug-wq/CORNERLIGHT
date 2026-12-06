// Builds the single-file game: game/src/*.js -> dist/Cornerlight.html (+ iOS bundle copy)
import fs from 'fs'; import path from 'path'; import url from 'url';
const here = path.dirname(url.fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const files = fs.readdirSync(path.join(here, 'src')).filter(f => f.endsWith('.js')).sort();
const js = files.map(f => `// ==== ${f} ====\n` + fs.readFileSync(path.join(here, 'src', f), 'utf8')).join('\n');
const tpl = fs.readFileSync(path.join(here, 'template.html'), 'utf8');
const out = tpl.replace('/*__GAME__*/', () => js);
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist', 'Cornerlight.html'), out);
fs.writeFileSync(path.join(root, 'index.html'), out); // GitHub Pages entry point
const iosWeb = path.join(root, 'ios', 'Cornerlight', 'Web');
if (fs.existsSync(path.join(root, 'ios', 'Cornerlight'))) { fs.mkdirSync(iosWeb, { recursive: true }); fs.writeFileSync(path.join(iosWeb, 'index.html'), out); }
console.log(`built ${files.length} modules, ${(out.length / 1024).toFixed(1)} KB`);
