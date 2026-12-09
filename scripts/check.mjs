import assert from 'node:assert/strict';
import {readFile, readdir, stat} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {evidenceKey} from './render.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const content=JSON.parse(await readFile(resolve(root,'content/portfolio.json'),'utf8'));
const html=await readFile(resolve(root,'dist/index.html'),'utf8');
assert.ok(html.includes(`<style>${await readFile(resolve(root,'styles/styles.css'),'utf8')}</style>`),'Styles embedded for local previews');
assert.ok(html.includes(`<script>${await readFile(resolve(root,'app.js'),'utf8')}</script>`),'Interactions embedded for local previews');
assert.doesNotMatch(html,/<link[^>]+rel="stylesheet"|<script[^>]+src=/,'No separate CSS or JavaScript request required');
assert.deepEqual(await readFile(resolve(root,'dist/assets/favicon.jpg')),await readFile(resolve(root,'img/icon1.jpg')),'Original tree favicon preserved');
const decode=s=>s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
const text=decode(html.replace(/<[^>]*>/g,' '));
assert.equal((html.match(/<h1\b/g)||[]).length,1,'One main heading');
for (const value of [content.headline,content.intro,...content.profile,content.contactText,content.currentExperience.contribution,...content.projects.flatMap(p=>[p.title,p.contribution,p.outcome])]) {
  assert.ok(text.includes(value),`Missing static content: ${value.slice(0,60)}`);
}
assert.doesNotMatch(html,/mailto:|ptkabano@|cvPeterKabano|Image space|Reserved for|Review wireframe|draft-banner|\{\{[A-Z_]+\}\}/i);
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length,'Unique IDs');
for (const match of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(match[1]),`Missing anchor ${match[1]}`);
const sources=[...content.publications,...content.projects.flatMap(p=>p.evidence)];
const library=html.split('<div id="evidence-library">')[1].split('<section id="contact"')[0];
const evidenceLinks=[...library.matchAll(/href="(https:[^"]+)"/g)].map(m=>decode(m[1]));
assert.deepEqual([...new Set(evidenceLinks.map(evidenceKey))].sort(),[...new Set(sources.map(e=>evidenceKey(e.url)))].sort(),'All sources included');
assert.equal(evidenceLinks.length,new Set(evidenceLinks.map(evidenceKey)).size,'No duplicate sources');
assert.equal((library.match(/class="evidence-group"/g)||[]).length,content.evidenceCategories.length);
for (const match of html.matchAll(/<(?:script|img|link)\b[^>]*(?:src|href)="([^"]+)"/g)) {
  const path=match[1];
  if (/^https:/.test(path)) {assert.equal(path,content.site.url,'No external runtime dependency');continue;}
  assert.ok((await stat(resolve(root,'dist',path))).isFile(),`Missing local asset ${path}`);
}
for (const file of ['index.html','research.html','publications.html','other.html','404.html','styles/styles.css','app.js']) {
  assert.equal(await readFile(resolve(root,file),'utf8'),await readFile(resolve(root,'dist',file),'utf8'),`Stale output: ${file}`);
}
async function checkFiles(dir) {
  for (const entry of await readdir(dir,{withFileTypes:true})) {
    assert.ok(!entry.isSymbolicLink(),'No symlinks in output');
    assert.doesNotMatch(entry.name,/^(docs|content|src|scripts|img|\.git)$|\.md$|\.pdf$|\.docx$|\.json$/i,'No private source/planning files');
    if (entry.isDirectory()) await checkFiles(resolve(dir,entry.name));
  }
}
await checkFiles(resolve(root,'dist'));
console.log(`Static content, anchors, ${evidenceLinks.length} sources, local assets, root/output parity, and publish-file exclusions passed.`);
