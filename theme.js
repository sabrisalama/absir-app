/* الثيمات: لون البرنامج يختاره المستخدم (يُحفظ على جهازه) */
(function () {
  const TH = [
    { id: '', ar: 'الافتراضي', en: 'Default', ms: 'Lalai', c: ['#0b6e6e', '#c8a24a', '#0b2239'] },
    { id: 'olive', ar: 'زيتوني', en: 'Olive', ms: 'Zaitun', c: ['#2f6b4a', '#b5651d', '#23382c'] },
    { id: 'brick', ar: 'طوبي', en: 'Brick', ms: 'Bata', c: ['#9a3b2b', '#c98a2b', '#3a1a14'] },
    { id: 'navy', ar: 'كحلي', en: 'Navy', ms: 'Biru laut', c: ['#1a5f9e', '#0f9d8a', '#17324d'] },
    { id: 'charcoal', ar: 'فحمي', en: 'Charcoal', ms: 'Arang', c: ['#3d4a52', '#d4a017', '#1d2327'] },
    { id: 'desert', ar: 'برتقالي', en: 'Desert', ms: 'Padang pasir', c: ['#c2570c', '#7a5a2a', '#3b1d08'] },
    { id: 'rose', ar: 'وردي', en: 'Rose', ms: 'Mawar', c: ['#b03a5b', '#2a8c82', '#3b1624'] }];
  const get = () => { try { return localStorage.getItem('absir_theme') || ''; } catch { return ''; } };
  function apply(id) {
    const d = document.documentElement; if (id) d.dataset.theme = id; else delete d.dataset.theme;
    try { const m = document.querySelector('meta[name=theme-color]'); if (m) { const v = getComputedStyle(d).getPropertyValue('--navy').trim(); if (v) m.content = v; } } catch { }
  }
  function set(id) { try { if (id) localStorage.setItem('absir_theme', id); else localStorage.removeItem('absir_theme'); } catch { } apply(id); }
  apply(get());
  function button(host, lang) {
    if (!host || host.querySelector('#thbtn')) return;
    const b = document.createElement('button'); b.id = 'thbtn'; b.textContent = '🎨'; b.title = { ar: 'ألوان البرنامج', en: 'Colours', ms: 'Warna' }[lang] || 'Colours';
    b.onclick = e => {
      e.stopPropagation(); const old = document.getElementById('thpop'); if (old) return old.remove();
      const p = document.createElement('div'); p.id = 'thpop';
      p.innerHTML = TH.map(t => `<button data-th="${t.id}" class="${t.id === get() ? 'on' : ''}"><i>${t.c.map(x => `<b style="background:${x}"></b>`).join('')}</i>${t[lang] || t.en}</button>`).join('');
      p.onclick = ev => { const x = ev.target.closest('[data-th]'); if (!x) return; set(x.dataset.th); p.remove(); };
      document.body.appendChild(p); setTimeout(() => document.addEventListener('click', function f() { p.remove(); document.removeEventListener('click', f); }), 0);
    };
    host.appendChild(b);
  }
  window.Theme = { apply, set, get, button, list: TH };
})();
