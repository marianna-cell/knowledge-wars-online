import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const target = resolve(process.argv[2] || resolve(root, 'dist', 'native-web'));
const source = resolve(root, 'public');
if (target === source || target.startsWith(source + sep)) {
  throw new Error('Choose a staging folder outside public/.');
}
await mkdir(target, { recursive: true });
for (const name of ['data', 'icons', 'scripts', 'styles', 'icon.svg', 'index.html', 'landing.html']) {
  await cp(resolve(source, name), resolve(target, name), { recursive: true });
}
for (const page of ['index.html', 'landing.html']) {
  const file = resolve(target, page);
  const html = await readFile(file, 'utf8');
  const native = html
    .replace(/^[^\n]*(?:fonts\.googleapis\.com|fonts\.gstatic\.com|manifest\.webmanifest|\/scripts\/install\.js| data-install>)[^\n]*\n/gmu, '')
    .replace(/^\s*<footer class="app-footer">\s*<\/footer>\r?\n/mu, '\n')
    .replace('</head>', '  <meta name="kw-native" content="yes">\n</head>');
  await writeFile(file, native);
}
