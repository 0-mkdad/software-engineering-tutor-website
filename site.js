"use strict";
const themeButton = document.querySelector("[data-theme-toggle]");
const systemTheme = matchMedia("(prefers-color-scheme: dark)");
const root = document.documentElement;

function updateThemeButton() {
  const dark = root.dataset.theme ? root.dataset.theme === "dark" : systemTheme.matches;
  themeButton.setAttribute("aria-pressed", String(dark));
}

if (themeButton) {
  themeButton.addEventListener("click", () => {
  root.dataset.theme = themeButton.getAttribute("aria-pressed") === "true" ? "light" : "dark";
  updateThemeButton();
});
systemTheme.addEventListener("change", updateThemeButton);
updateThemeButton();
themeButton.hidden = false;
}

const menuButton = document.querySelector("[data-menu-toggle]");
const menu = menuButton && document.getElementById(menuButton.getAttribute("aria-controls"));
const mobile = matchMedia("(max-width: 76rem)");

function setMenuOpen(open) {
  menu.hidden = mobile.matches && !open;
  menuButton.setAttribute("aria-expanded", String(mobile.matches && open));
}

function syncMenu() {
  const focusInMenu = menu.contains(document.activeElement);
  menuButton.hidden = !mobile.matches;
  setMenuOpen(false);
  if (mobile.matches && focusInMenu) menuButton.focus();
}

if (menuButton && menu) {
menuButton.addEventListener("click", () => setMenuOpen(menu.hidden));
menu.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (!mobile.matches || !link || !link.hash) return;
  const normalizePath = path => path.replace(/\/index\.html$/, '/');
  if (normalizePath(link.pathname) !== normalizePath(location.pathname)) return;
  let destination;
  try { destination = document.getElementById(decodeURIComponent(link.hash.slice(1))); } catch { return; }
  if (!destination) return;
  setMenuOpen(false);
  destination.focus({ preventScroll: true });
});
document.querySelector(".site-header")?.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || menuButton.getAttribute("aria-expanded") !== "true") return;
  setMenuOpen(false);
  menuButton.focus();
});
mobile.addEventListener("change", syncMenu);
syncMenu();
}

(() => {
  const filter = document.querySelector('#search');
  if (filter) {
    const status = document.querySelector('#count');
    const run = () => {
      let count = 0;
      const q = filter.value.trim().toLocaleLowerCase();
      document.querySelectorAll('.domain').forEach(domain => {
        const title = domain.querySelector('h2, h3').textContent.toLocaleLowerCase();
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

// Optional explicit clipboard action; no transmission or storage by the site.
const copyLabels = {en:["Copy prompt","Copied.","Select and copy manually."],de:["Anfrage kopieren","Kopiert.","Text bitte manuell kopieren."],ar:["نسخ الطلب","تم النسخ.","انسخ النص يدوياً."]};
if (window.isSecureContext && navigator.clipboard) {
  const labels = copyLabels[document.documentElement.lang] || copyLabels.en;
  document.querySelectorAll(".prompt-list blockquote").forEach(quote => {
    const prompt = quote.querySelector("p");
    if (!prompt) return;
    const button = document.createElement("button"); button.type = "button"; button.className = "copy-prompt"; button.textContent = labels[0];
    const status = document.createElement("p"); status.className = "copy-status"; status.setAttribute("role","status");
    button.addEventListener("click", async () => { try { await navigator.clipboard.writeText(prompt.textContent.trim()); status.textContent = labels[1]; } catch { status.textContent = labels[2]; } });
    quote.append(button,status);
  });
}
