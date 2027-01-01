import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';

mkdirSync('docs', { recursive: true });

const html = readFileSync('web/index.html', 'utf8')
  .replace('href="/style.css"', 'href="./style.css"')
  .replace('src="/app.js"', 'src="./app.js"');

const js = readFileSync('web/app.js', 'utf8')
  .replace('fetch(path,', "fetch('https://smart-pantry-tracker.samngangara.workers.dev'+path,");

const css = readFileSync('web/style.css', 'utf8')
  .replace(/(?<![\w./])\/ingredients\.webp/g, './ingredients.webp');

writeFileSync('docs/index.html', html);
writeFileSync('docs/app.js', js);
writeFileSync('docs/style.css', css);
writeFileSync('docs/.nojekyll', '');
copyFileSync('web/ingredients.webp', 'docs/ingredients.webp');

console.log('GitHub Pages frontend ready.');
