"use strict";
const c = window.PORTFOLIO_CONTENT;
const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const external = (url, label) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}<span class="sr-only"> (opens a new tab)</span></a>`;
document.querySelector('#home').innerHTML = `<figure class="hero-portrait"><img src="../../img/Peter_Kabano_color.jpg" alt="Peter Kabano" width="1158" height="1158" fetchpriority="high"></figure><div class="hero-copy"><p class="eyebrow">${esc(c.name)}</p><h1 id="headline">${esc(c.headline)}</h1><p class="intro">${esc(c.intro)}</p><div class="actions"><a class="button primary" href="#current-work">Explore my experience</a><a class="button" href="#contact">Connect on LinkedIn</a></div></div><aside class="hero-aside"><h2>What connects the work</h2><p>${esc(c.definition)}</p></aside>`;
document.querySelector('#experience-intro').textContent = c.experienceIntro;
document.querySelector('.filters').innerHTML = c.filters.map((tag,i) => `<button type="button" data-filter="${esc(tag)}" aria-pressed="${i===0}" aria-controls="projects">${esc(tag)}</button>`).join('');
function tags(values, label) {
  return `<ul class="tags" aria-label="${esc(label)}">${values.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`;
}
function evidenceDisclosure(p) {
  if (!p.evidence.length) return '';
  return `<details data-disclosure="evidence"><summary>Evidence<span class="sr-only">: ${esc(p.title)}</span></summary><ul class="evidence">${p.evidence.map(e=>`<li><span class="evidence-kind">${esc(e.kind || 'Research paper')}</span>${external(e.url,e.label)}</li>`).join('')}</ul></details>`;
}
function imageSlot(title, description, variant='') {
  return `<figure class="image-slot ${esc(variant)}"><div class="image-slot-space"><span>Image space</span><strong>${esc(title)}</strong></div><figcaption>${esc(description)}</figcaption></figure>`;
}
function experience(p, current=false) {
  const body = current
    ? `<h4>My contribution</h4><p>${esc(p.contribution)}</p><h4>Approach and capabilities</h4>${tags(p.methods,'Approach and capabilities')}`
    : `<h4>The question</h4><p>${esc(p.problem)}</p><h4>My contribution</h4><p>${esc(p.contribution)}</p><h4>Methods</h4>${tags(p.methods,'Methods')}<h4>Outputs and findings</h4><p>${esc(p.outcome)}</p><h4>Practical relevance</h4><p>${esc(p.relevance)}</p>`;
  const visual = p.id === 'training'
    ? imageSlot('Teaching or facilitating a workshop','Reserved for a photograph of Peter teaching or facilitating a discussion, with an activity caption and photographer credit.','teaching-slot')
    : p.id === 'conservation'
      ? imageSlot('Forest ecosystem or conservation landscape','Reserved for a photograph relevant to this experience, with location and photographer credit.','forest-slot')
      : '';
  const heading = current ? 'h2' : 'h3';
  return `<article class="project${current?' current-role':''}" id="${esc(p.id)}" aria-labelledby="${esc(p.id)}-title"><div class="project-heading"><div><p class="meta">${esc(p.context)}</p><p class="role">${esc(p.role)}</p>${current?`<p class="organisation">${esc(p.organisation)}</p><p class="meta">${esc(p.period)}</p>`:''}</div><div><${heading} id="${esc(p.id)}-title">${esc(p.title)}</${heading}><p>${esc(p.summary)}</p>${tags(p.tags,'Themes')}${evidenceDisclosure(p)}<details data-disclosure="contribution"${current?' open':''}><summary>Contribution<span class="sr-only">: ${esc(p.title)}</span></summary><div class="detail-body">${body}${visual}</div></details></div></div></article>`;
}
document.querySelector('#current-experience').innerHTML = experience(c.currentExperience,true);
document.querySelector('#projects').innerHTML = c.projects.map(p=>experience(p)).join('');
function applyFilter(tag) {
  document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.filter===tag)));
  let shown=0;
  c.projects.forEach(p=>{ const visible=tag===c.filters[0] || p.tags.includes(tag); document.getElementById(p.id).hidden=!visible; if(visible) shown++; });
  document.querySelector('#filter-status').textContent=`Showing ${shown} of ${c.projects.length} previous experience themes`;
}
applyFilter(c.filters[0]);
document.querySelector('.filters').addEventListener('click',e=>{const button=e.target.closest('[data-filter]'); if(button) applyFilter(button.dataset.filter);});
document.querySelector('#capabilities-intro').textContent = c.capabilitiesIntro;
document.querySelector('#capability-list').innerHTML=c.capabilities.map(p=>`<article class="capability"><h3>${esc(p.title)}</h3><div><p>${esc(p.text)}</p><a data-related="${esc(p.related)}" href="#${esc(p.related)}">${esc(p.relatedLabel)}</a></div></article>`).join('');
document.querySelectorAll('[data-related]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();applyFilter(c.filters[0]); const target=document.getElementById(a.dataset.related); const contribution=target.querySelector('[data-disclosure="contribution"]'); contribution.open=true;target.scrollIntoView({behavior:'auto',block:'start'});contribution.querySelector('summary').focus({preventScroll:true});}));
document.querySelector('#profile-copy').innerHTML=c.profile.map(p=>`<p>${esc(p)}</p>`).join('');
document.querySelector('#tools').innerHTML=c.tools.map(t=>`<li>${esc(t)}</li>`).join('');
function evidenceKey(url) {
  const parsed = new URL(url);
  const doi = parsed.pathname.match(/10\.\d{4,9}\/.+$/i);
  return doi ? doi[0].toLowerCase() : parsed.href;
}
// Prefer the fuller publication metadata when a project links the same paper.
const allEvidence = new Map(c.publications.map(p=>[evidenceKey(p.url), {...p, label:p.title, kind:'Research paper'}]));
[c.currentExperience, ...c.projects].forEach(p=>p.evidence.forEach(e=>{
  const key = evidenceKey(e.url);
  if (!allEvidence.has(key)) allEvidence.set(key,e);
}));
const evidenceGroups = c.evidenceCategories.map(group=>({
  ...group, entries:[...allEvidence.values()].filter(e=>group.kinds.includes(e.kind))
})).filter(group=>group.entries.length);
document.querySelector('#evidence-navigation').innerHTML=evidenceGroups.map(group=>`<a href="#${esc(group.id)}">${esc(group.title)}</a>`).join('');
document.querySelector('#evidence-library').innerHTML=evidenceGroups.map(group=>`<section class="evidence-group" aria-labelledby="${esc(group.id)}"><h3 id="${esc(group.id)}">${esc(group.title)}</h3><ul class="publications">${group.entries.map(e=>`<li><span class="meta">${esc(e.contribution || e.kind)}</span><div>${external(e.url,e.label)}${e.venue?`<p class="meta">${esc(e.venue)}</p>`:''}</div></li>`).join('')}</ul></section>`).join('');
document.querySelector('#contact-title').textContent=c.contactTitle;
document.querySelector('#contact-copy').textContent=c.contactText;
document.querySelectorAll('.linkedin').forEach(a=>a.href=c.linkedin);
