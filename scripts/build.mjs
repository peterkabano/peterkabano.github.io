import {readFile, writeFile, mkdir, copyFile, readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve, dirname} from 'node:path';
import {render, esc} from './render.mjs';

const root = fileURLToPath(new URL('../',import.meta.url));
const c = JSON.parse(await readFile(resolve(root,'content/portfolio.json'),'utf8'));
const template = await readFile(resolve(root,'src/index.template.html'),'utf8');
const styles = await readFile(resolve(root,'styles/styles.css'),'utf8');
const app = await readFile(resolve(root,'app.js'),'utf8');
const html = render(c,template,styles,app);

const legacy = {'research.html':['experience','Research and experience'], 'publications.html':['research','Evidence and resources'], 'other.html':['training','Geospatial training']};
const outputs = new Map([['index.html',html]]);
for (const [file,[id,label]] of Object.entries(legacy)) {
  const target = `index.html#${id}`;
  outputs.set(file,`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(label)} | Peter Kabano</title><meta name="robots" content="noindex, follow">
<meta http-equiv="refresh" content="0; url=${target}"><link rel="canonical" href="${esc(c.site.url)}#${id}">
<link rel="icon" href="assets/favicon.jpg" type="image/jpeg"><style>${styles}</style></head><body><main class="section wrap"><h1>${esc(label)}</h1><p>This content is now part of my portfolio.</p><a class="button primary" href="${target}">Continue to ${esc(label.toLowerCase())}</a></main></body></html>\n`);
}
outputs.set('404.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page not found | Peter Kabano</title><meta name="robots" content="noindex, follow"><link rel="icon" href="/assets/favicon.jpg" type="image/jpeg"><style>${styles}</style></head>
<body><main class="section wrap"><p class="eyebrow">Peter Kabano</p><h1>Page not found.</h1><p>The page may have moved. You can find my experience, evidence, and contact details in the portfolio.</p><a class="button primary" href="/">Go to the portfolio</a></main></body></html>\n`);

const assets = new Set(['assets/favicon.jpg']);
for (const image of [...Object.values(c.images), ...c.projects.map(p=>p.image).filter(Boolean)]) {
  assets.add(image.src);
  if (image.srcset) image.srcset.split(',').forEach(entry => assets.add(entry.trim().split(/\s+/)[0]));
}
for (const asset of assets) {
  if (!/^assets\/[\w.-]+$/.test(asset)) throw new Error(`Use a file inside assets/: ${asset}`);
  await readFile(resolve(root,asset));
}
const files = [...outputs.keys(),'styles/styles.css','app.js',...assets,'googlec118938997e445d1.html','.nojekyll'];
// Refuse unexpected output files rather than accidentally publishing local notes or a CV.
await mkdir(resolve(root,'dist'),{recursive:true});
async function checkOutput(dir, prefix='') {
  for (const entry of await readdir(dir,{withFileTypes:true})) {
    const name=prefix+entry.name;
    if (entry.isDirectory()) await checkOutput(resolve(dir,entry.name),name+'/');
    else if (!entry.isFile() || !files.includes(name)) throw new Error(`Unexpected publish-output file: dist/${name}. Review it before building.`);
  }
}
await checkOutput(resolve(root,'dist'));
for (const [file,body] of outputs) await writeFile(resolve(root,file),body);
await writeFile(resolve(root,'.nojekyll'),'');
for (const file of files) {
  const target=resolve(root,'dist',file);
  await mkdir(dirname(target),{recursive:true});
  await copyFile(resolve(root,file),target);
}
console.log(`Built index.html and dist/ (${files.length} files). Indexing ${c.site.indexing ? 'enabled' : 'disabled'}. No deployment performed.`);
