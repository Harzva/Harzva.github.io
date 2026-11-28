(function () {
  'use strict';

  const root = document.documentElement;
  const themeButton = document.getElementById('theme-toggle');
  const themeLabel = themeButton?.querySelector('.theme-label');
  const search = document.getElementById('guide-search');
  const sideLinks = [...document.querySelectorAll('.side-link')];
  const cards = [...document.querySelectorAll('.upcoming-list a')];
  const copyTimers = new WeakMap();

  function setTheme(theme) {
    root.dataset.theme = theme;
    const dark = theme === 'dark';
    themeButton?.setAttribute('aria-pressed', String(dark));
    if (themeLabel) themeLabel.textContent = dark ? '浅色' : '深色';
    try { localStorage.setItem('company-guides-theme', theme); } catch (_) {}
  }

  const savedTheme = (() => {
    try { return localStorage.getItem('company-guides-theme'); } catch (_) { return null; }
  })();
  setTheme(savedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  themeButton?.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

  function filterGuides(value) {
    const query = value.trim().toLowerCase();
    sideLinks.forEach((link) => {
      const matches = !query || link.textContent.toLowerCase().includes(query) || (link.dataset.topic || '').toLowerCase().includes(query);
      link.hidden = !matches;
    });
    cards.forEach((card) => {
      const matches = !query || card.textContent.toLowerCase().includes(query);
      card.hidden = !matches;
    });
  }

  search?.addEventListener('input', (event) => filterGuides(event.target.value));
  document.addEventListener('keydown', (event) => {
    if (event.key === '/' && document.activeElement !== search && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      search?.focus();
    }
    if (event.key === 'Escape' && document.activeElement === search) {
      search.value = '';
      filterGuides('');
      search.blur();
    }
  });

  sideLinks.forEach((link) => link.addEventListener('click', () => {
    sideLinks.forEach((item) => item.classList.remove('active'));
    link.classList.add('active');
  }));

  async function copy(button, target) {
    const text = target.matches('input, textarea') ? target.value : target.innerText.trim();
    if (!text) return;
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch (_) {
      const field = Object.assign(document.createElement('textarea'), { value: text });
      field.setAttribute('readonly', '');
      field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0;pointer-events:none';
      const previousFocus = document.activeElement;
      document.body.append(field);
      field.select();
      try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
      field.remove();
      previousFocus?.focus({ preventScroll: true });
    }
    const status = button.parentElement.querySelector('.copy-status');
    clearTimeout(copyTimers.get(button));
    button.toggleAttribute('data-copied', copied);
    button.toggleAttribute('data-failed', !copied);
    if (status) status.textContent = copied ? '已复制' : '复制失败';
    copyTimers.set(button, setTimeout(() => {
      button.removeAttribute('data-copied');
      button.removeAttribute('data-failed');
      if (status) status.textContent = '';
    }, 2000));
  }

  document.addEventListener('command', (event) => {
    if (!event.command?.startsWith('--copy')) return;
    copy(event.source, event.target);
  }, true);

  if (!('CommandEvent' in window)) {
    document.addEventListener('click', (event) => {
      const button = event.target.closest('button[command^="--copy"]');
      if (!button) return;
      const target = document.getElementById(button.getAttribute('commandfor'));
      if (target) copy(button, target);
    });
  }
})();
