"use strict";
(() => {
  const filters = document.querySelector('.filters');
  const status = document.getElementById('filter-status');
  const buttons = [...filters.querySelectorAll('[data-filter]')];
  const projects = [...document.querySelectorAll('#projects > article')].map(element => ({element, tags:JSON.parse(element.dataset.tags)}));
  const all = buttons[0].dataset.filter;

  function applyFilter(tag) {
    buttons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.filter === tag)));
    let shown = 0;
    projects.forEach(({element,tags}) => {
      element.hidden = tag !== all && !tags.includes(tag);
      if (!element.hidden) shown++;
    });
    status.textContent = `Showing ${shown} of ${projects.length} previous experience themes`;
  }

  function revealProject(id, focus=false) {
    const target = document.getElementById(id);
    if (!target?.matches('.project')) return;
    if (target.hidden) applyFilter(all);
    const contribution = target.querySelector('[data-disclosure="contribution"]');
    contribution.open = true;
    if (focus) contribution.querySelector('summary').focus({preventScroll:true});
    target.scrollIntoView({block:'start'});
  }

  filters.addEventListener('click',event => {
    const button = event.target.closest('[data-filter]');
    if (button) applyFilter(button.dataset.filter);
  });
  document.querySelectorAll('[data-related]').forEach(link => link.addEventListener('click',event => {
    event.preventDefault();
    applyFilter(all);
    // Keep a useful deep link and browser history while revealing filtered content.
    history.pushState(null,'',link.hash);
    revealProject(link.dataset.related,true);
  }));
  function revealLocation() {
    try { revealProject(decodeURIComponent(location.hash.slice(1))); }
    catch { /* Leave an invalid fragment to the browser. */ }
  }
  window.addEventListener('hashchange',revealLocation);
  window.addEventListener('popstate',revealLocation);
  applyFilter(all);
  filters.hidden = false;
  status.hidden = false;
  revealLocation();
})();
