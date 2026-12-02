"use strict";
(() => {
  const root = document.documentElement;
  const theme = document.querySelector('#theme');
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : system.matches;
  if (theme) {
    const update = () => { theme.textContent = isDark() ? '☀' : '◐'; theme.setAttribute('aria-pressed', String(isDark())); };
    theme.addEventListener('click', () => { root.dataset.theme = isDark() ? 'light' : 'dark'; update(); });
    system.addEventListener('change', update); update();
  }
  const menu = document.querySelector('.nav-more');
  if (menu) {
    document.addEventListener('keydown', e => { if(e.key === 'Escape' && menu.open) {menu.open = false; menu.querySelector('summary').focus();} });
    document.addEventListener('click', e => { if(menu.open && !menu.contains(e.target)) menu.open = false; });
  }
  const filter = document.querySelector('#search');
  if (filter) {
    const status = document.querySelector('#count');
    const run = () => {
      let count = 0;
      const q = filter.value.trim().toLocaleLowerCase();
      document.querySelectorAll('.domain').forEach(domain => {
        const title = domain.querySelector('h2').textContent.toLocaleLowerCase();
        let shown = 0;
        domain.querySelectorAll('.concept').forEach(c => {
          const match = !q || title.includes(q) || c.querySelector('summary').textContent.toLocaleLowerCase().includes(q);
          c.hidden = !match; if (match) {shown++; count++;}
        });
        domain.hidden = shown === 0;
      });
      status.textContent = count + ' ' + status.dataset.unit;
    };
    filter.addEventListener('input', run);
    const reveal = () => {
      let id; try {id = decodeURIComponent(location.hash.slice(1));} catch {return;}
      const target = document.getElementById(id);
      if(target && (target.matches('.concept') || target.matches('.domain'))) {
        if(filter.value){filter.value = ''; run();}
        if(target.matches('.concept')) target.open = true;
        target.scrollIntoView({block:'start'});
      }
    };
    window.addEventListener('hashchange', reveal); reveal();
  }
  const track = document.querySelector('#track');
  if (track) track.addEventListener('change', () => document.querySelectorAll('.track').forEach(c => {c.hidden = Boolean(track.value && c.id !== track.value); }));
  const form = document.querySelector('#demo-form');
  if(form) {
    let guided = false;
    const hint = document.querySelector('#hint'), feedback = document.querySelector('#feedback');
    hint.addEventListener('click', () => {guided=true; document.querySelector('#hint-text').hidden=false; hint.disabled=true;});
    form.addEventListener('submit', e => {
      e.preventDefault(); const choice = new FormData(form).get('answer'); if(choice === null) return;
      feedback.textContent = (choice === '1' ? feedback.dataset.correct : feedback.dataset.wrong) + (guided ? ' ' + feedback.dataset.guided : '');
    });
  }
})();
