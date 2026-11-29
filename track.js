/* عدّاد الزوار: مجهول وخفيف. يرسل: معرّفاً عشوائياً من المتصفح + اسم الصفحة (+ اسم المتجر إن وُجد) + اللغة.
   لا يُرسل أي بيانات شخصية، ولا يُخزَّن IP. الدولة تُستنتج في الخادم. يحترم إعداد «عدم التتبع» في المتصفح. */
(function () {
  try {
    if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
    const C = window.APP_CONFIG; if (!C || !C.SUPABASE_URL || !C.SUPABASE_KEY) return;
    const file = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '');
    const page = { index: 'app', '': 'app', store: 'store', portal: 'portal', delivery: 'delivery', generator: 'generator', about: 'about', legal: 'legal' }[file];
    if (!page) return;
    const rnd = () => { const a = new Uint8Array(12); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => a[i] = Math.random() * 256); return [...a].map(b => b.toString(36).padStart(2, '0')).join('').slice(0, 24); };
    let vid = ''; try { vid = localStorage.getItem('absir_vid') || ''; if (!/^[a-z0-9]{16,40}$/.test(vid)) { vid = rnd(); localStorage.setItem('absir_vid', vid); } } catch { vid = rnd(); }
    const slug = (page === 'store' || page === 'portal') ? decodeURIComponent((location.hash || '').replace(/^#\/?/, '').split('/')[0] || '') : '';
    const lang = (localStorage.getItem('lang') || document.documentElement.lang || '').slice(0, 2);
    const sa = (() => { try { return !!(matchMedia('(display-mode: standalone)').matches || navigator.standalone); } catch { return false; } })();
    const ref = (() => { try { const r = new URL(document.referrer); return r.hostname === location.hostname ? '' : r.hostname.replace(/^www\./, ''); } catch { return ''; } })();
    const ev = e => { try { return fetch(C.SUPABASE_URL + '/rest/v1/rpc/track_app_event', { method: 'POST', keepalive: true, headers: { apikey: C.SUPABASE_KEY, Authorization: 'Bearer ' + C.SUPABASE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_vid: vid, p_event: e }) }).catch(() => { }); } catch { } };
    window.__trackEv = ev;
    document.addEventListener('click', e => { try { const a = e.target && e.target.closest && e.target.closest('a[href]'); if (!a) return; const hr = a.getAttribute('href') || ''; if (/demo=1/.test(hr)) ev('cta_demo'); else if (/^https:\/\/wa\.me\//.test(hr)) ev('cta_whatsapp'); else if (page === 'about' && (hr === './' || hr === '/' || hr === 'index.html')) ev('cta_start'); } catch { } }, true);
    window.addEventListener('appinstalled', () => ev('installed'));
    if (sa) setTimeout(() => ev('standalone'), 1500);
    const send = () => fetch(C.SUPABASE_URL + '/rest/v1/rpc/track_visit', {
      method: 'POST', keepalive: true,
      headers: { apikey: C.SUPABASE_KEY, Authorization: 'Bearer ' + C.SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_vid: vid, p_page: page, p_slug: slug || null, p_lang: lang || null, p_ref: ref || null, p_standalone: sa })
    }).catch(() => { });
    if (document.readyState === 'complete') setTimeout(send, 800); else addEventListener('load', () => setTimeout(send, 800));
  } catch { }
})();
