export const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

export function evidenceKey(url) {
  const parsed = new URL(url);
  const doi = parsed.pathname.match(/10\.\d{4,9}\/.+$/i);
  return doi ? doi[0].toLowerCase() : parsed.href;
}

export function evidenceGroups(content) {
  const sources = new Map(content.publications.map(p => [evidenceKey(p.url), {...p, label:p.title, kind:'Research paper'}]));
  [content.currentExperience, ...content.projects].forEach(p => p.evidence.forEach(e => {
    if (!sources.has(evidenceKey(e.url))) sources.set(evidenceKey(e.url), e);
  }));
  const groups = content.evidenceCategories.map(group => ({...group, entries:[...sources.values()].filter(e => group.kinds.includes(e.kind))}));
  for (const source of sources.values()) {
    if (groups.filter(group => group.kinds.includes(source.kind)).length !== 1) {
      throw new Error(`Evidence must belong to exactly one category: ${source.label}`);
    }
  }
  return groups.filter(group => group.entries.length);
}

function external(url, label) {
  if (new URL(url).protocol !== 'https:') throw new Error(`Expected HTTPS link: ${url}`);
  return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}<span class="sr-only"> (opens a new tab)</span></a>`;
}

function tags(values, label) {
  return `<ul class="tags" aria-label="${esc(label)}">${values.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
}

function photo(image, priority=false) {
  return `<img src="${esc(image.src)}"${image.srcset ? ` srcset="${esc(image.srcset)}" sizes="${esc(image.sizes)}"` : ''} alt="${esc(image.alt)}" width="${image.width}" height="${image.height}" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

function evidenceDisclosure(project) {
  if (!project.evidence.length) return '';
  return `<details data-disclosure="evidence"><summary>Evidence<span class="sr-only">: ${esc(project.title)}</span></summary>
    <ul class="evidence">${project.evidence.map(e => `<li><span class="evidence-kind">${esc(e.kind)}</span>${external(e.url,e.label)}</li>`).join('\n')}</ul>
  </details>`;
}

function experience(project, current=false) {
  const heading = current ? 'h2' : 'h3';
  // Optional images are omitted entirely until a real image and caption are supplied.
  const image = project.image ? `<figure class="experience-image">${photo(project.image)}<figcaption>${esc(project.image.caption)}</figcaption></figure>` : '';
  const body = current
    ? `<h3>My contribution</h3><p>${esc(project.contribution)}</p><h3>Approach and capabilities</h3>${tags(project.methods,'Approach and capabilities')}`
    : `<h4>The question</h4><p>${esc(project.problem)}</p><h4>My contribution</h4><p>${esc(project.contribution)}</p><h4>Methods</h4>${tags(project.methods,'Methods')}<h4>Outputs and findings</h4><p>${esc(project.outcome)}</p><h4>Practical relevance</h4><p>${esc(project.relevance)}</p>`;
  return `<article class="project${current ? ' current-role' : ''}" id="${esc(project.id)}" aria-labelledby="${esc(project.id)}-title"${current ? '' : ` data-tags="${esc(JSON.stringify(project.tags))}"`}>
    <div class="project-heading">
      <div><p class="meta">${esc(project.context)}</p><p class="role">${esc(project.role)}</p>${current ? `<p class="organisation">${esc(project.organisation)}</p><p class="meta">${esc(project.period)}</p>` : ''}</div>
      <div><${heading} id="${esc(project.id)}-title">${esc(project.title)}</${heading}><p>${esc(project.summary)}</p>${tags(project.tags,'Themes')}
        ${evidenceDisclosure(project)}
        <details data-disclosure="contribution"${current ? ' open' : ''}><summary>Contribution<span class="sr-only">: ${esc(project.title)}</span></summary><div class="detail-body">${body}${image}</div></details>
      </div>
    </div>
  </article>`;
}

export function render(content, template, styles, app) {
  const c = content;
  const groups = evidenceGroups(c);
  const person = {'@context':'https://schema.org','@type':'Person',name:'Peter Kabano',url:c.site.url,description:c.site.description,image:new URL(c.images.portrait.src,c.site.url).href,sameAs:[c.linkedin]};
  const tokens = {
    STYLES: styles, APP: app,
    TITLE: esc(c.site.title), DESCRIPTION: esc(c.site.description), CANONICAL: esc(c.site.url),
    ROBOTS: c.site.indexing ? 'index, follow' : 'noindex, nofollow',
    SOCIAL_IMAGE: esc(new URL(c.images.portrait.src,c.site.url).href),
    PERSON: JSON.stringify(person).replace(/</g,'\\u003c'),
    HOME: `<figure class="hero-portrait">${photo(c.images.portrait,true)}</figure>
      <div class="hero-copy"><p class="eyebrow">${esc(c.name)}</p><h1 id="headline">${esc(c.headline)}</h1><p class="intro">${esc(c.intro)}</p>
        <div class="actions"><a class="button primary" href="#current-work">Explore my experience</a><a class="button" href="#contact">Connect on LinkedIn</a></div>
      </div><aside class="hero-aside"><h2>What connects the work</h2><p>${esc(c.definition)}</p></aside>`,
    CURRENT: experience(c.currentExperience,true),
    CAPABILITIES_INTRO: esc(c.capabilitiesIntro),
    CAPABILITIES: c.capabilities.map(p => `<article class="capability"><h3>${esc(p.title)}</h3><div><p>${esc(p.text)}</p><a data-related="${esc(p.related)}" href="#${esc(p.related)}">${esc(p.relatedLabel)}</a></div></article>`).join('\n'),
    EXPERIENCE_INTRO: esc(c.experienceIntro),
    LANDSCAPE: `<figure class="landscape">${photo(c.images.landscape)}<figcaption>${esc(c.images.landscape.caption)}</figcaption></figure>`,
    FILTERS: c.filters.map((tag,i) => `<button type="button" data-filter="${esc(tag)}" aria-pressed="${i === 0}" aria-controls="projects">${esc(tag)}</button>`).join('\n'),
    PROJECTS: c.projects.map(p => experience(p)).join('\n'),
    PROFILE: c.profile.map(p => `<p>${esc(p)}</p>`).join('\n'),
    TOOLS: tags(c.tools,'Technical foundations'),
    EVIDENCE_NAV: groups.map(group => `<a href="#${esc(group.id)}">${esc(group.title)}</a>`).join('\n'),
    EVIDENCE: groups.map(group => `<section class="evidence-group" aria-labelledby="${esc(group.id)}"><h3 id="${esc(group.id)}" tabindex="-1">${esc(group.title)}</h3><ul class="publications">${group.entries.map(e => `<li><span class="meta">${esc(e.contribution || e.kind)}</span><div>${external(e.url,e.label)}${e.venue ? `<p class="meta">${esc(e.venue)}</p>` : ''}</div></li>`).join('\n')}</ul></section>`).join('\n'),
    CONTACT_TITLE: esc(c.contactTitle), CONTACT_TEXT: esc(c.contactText), LINKEDIN: esc(c.linkedin)
  };
  return template.replace(/\{\{([A-Z_]+)\}\}/g, (_, key) => {
    if (!(key in tokens)) throw new Error(`Unknown template token: ${key}`);
    return tokens[key];
  });
}
