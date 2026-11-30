/* ====== أَبْصِر — أدوات صفحة العميل والمتجر: تثبيت كتطبيق باسم المحل، إشعارات، عروض، حجم الخط ====== */
const Shop = (() => {
  const LGX = () => document.documentElement.lang || 'ar';
  const D = {
    ar: { noOffers: 'لا توجد عروض حالياً', until: 'حتى', install: 'ثبّت التطبيق', ios: 'للتثبيت: اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»', notif: 'الإشعارات', none: 'لا توجد إشعارات بعد', enable: 'تفعيل إشعارات الجهاز', enabled: 'إشعارات الجهاز مفعّلة ✓', inv: 'فاتورة جديدة', offer: 'عرض جديد', news: 'ما الجديد', total: 'الإجمالي', due: 'المتبقي', offers: 'العروض', unavail: 'غير متوفر حالياً', about: 'عن المحل', note: 'ملاحظة: تصلك الإشعارات أثناء فتح التطبيق أو بعد تنبيه الجهاز.', close: 'إغلاق' },
    en: { noOffers: 'No offers right now', until: 'Until', install: 'Install app', ios: 'To install: tap Share then “Add to Home Screen”', notif: 'Notifications', none: 'No notifications yet', enable: 'Enable device notifications', enabled: 'Device notifications on ✓', inv: 'New invoice', offer: 'New offer', news: 'What’s new', total: 'Total', due: 'Due', offers: 'Offers', unavail: 'Currently unavailable', about: 'About the shop', note: 'Notifications arrive while the app is open or once your device alerts.', close: 'Close' },
    ms: { noOffers: 'Tiada tawaran buat masa ini', until: 'Sehingga', install: 'Pasang aplikasi', ios: 'Untuk memasang: tekan Kongsi kemudian “Tambah ke Skrin Utama”', notif: 'Pemberitahuan', none: 'Belum ada pemberitahuan', enable: 'Hidupkan pemberitahuan peranti', enabled: 'Pemberitahuan peranti dihidupkan ✓', inv: 'Invois baharu', offer: 'Tawaran baharu', news: 'Apa yang baharu', total: 'Jumlah', due: 'Baki', offers: 'Tawaran', unavail: 'Tidak tersedia buat masa ini', about: 'Tentang kedai', note: 'Pemberitahuan diterima semasa aplikasi dibuka atau apabila peranti memberi amaran.', close: 'Tutup' }
  };
  const s = k => (D[LGX()] || D.en)[k];
  const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let deferred = null, cfg = {};

  /* ----- تثبيت كتطبيق باسم المحل ----- */
  function iconFor(name, logo) {
    return new Promise(res => {
      const mk = img => {
        const out = {};
        [192, 512].forEach(sz => {
          const c = document.createElement('canvas'); c.width = c.height = sz; const x = c.getContext('2d');
          const g = x.createLinearGradient(0, 0, sz, sz); g.addColorStop(0, '#0b2239'); g.addColorStop(1, '#17426b'); x.fillStyle = g; x.fillRect(0, 0, sz, sz);
          if (img) { const p = sz * 0.14, w = sz - 2 * p; x.fillStyle = '#fff'; x.beginPath(); x.roundRect ? x.roundRect(p * .6, p * .6, sz - p * 1.2, sz - p * 1.2, sz * .2) : x.rect(p * .6, p * .6, sz - p * 1.2, sz - p * 1.2); x.fill(); const r = Math.min(w / img.width, w / img.height); x.drawImage(img, (sz - img.width * r) / 2, (sz - img.height * r) / 2, img.width * r, img.height * r); }
          else { x.fillStyle = '#d9a93b'; x.font = `800 ${sz * 0.55}px Cairo, Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText([...(name || 'أ')][0], sz / 2, sz / 2 + sz * 0.04); }
          out[sz] = c.toDataURL('image/png');
        }); res(out);
      };
      const DEF = { 192: location.origin + '/icon-192.png', 512: location.origin + '/icon-512.png' };
      if (!logo) return res(DEF);
      const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { try { mk(im); } catch { res(DEF); } }; im.onerror = () => res(DEF); im.src = logo;
    });
  }
  async function setup(o) {
    cfg = o || {}; const name = o.name || 'أَبْصِر';
    document.title = name; let m = document.querySelector('meta[name=apple-mobile-web-app-title]'); if (!m) { m = document.createElement('meta'); m.name = 'apple-mobile-web-app-title'; document.head.appendChild(m); } m.content = name;
    const cap = document.createElement('meta'); cap.name = 'mobile-web-app-capable'; cap.content = 'yes'; document.head.appendChild(cap);
    try {
      const ic = await iconFor(name, o.logo); const base = location.origin + location.pathname.replace(/[^/]*$/, '');
      const man = { id: location.origin + location.pathname + location.hash, name, short_name: name.length > 12 ? name.slice(0, 12) : name, start_url: location.origin + location.pathname + location.hash, scope: location.origin + location.pathname, display: 'standalone', background_color: '#eef2f6', theme_color: '#0b2239', lang: LGX(), dir: LGX() === 'ar' ? 'rtl' : 'ltr', icons: [{ src: ic[192], sizes: '192x192', type: 'image/png' }, { src: ic[512], sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] };
      let l = document.querySelector('link[rel=manifest]'); if (!l) { l = document.createElement('link'); l.rel = 'manifest'; document.head.appendChild(l); }
      l.href = URL.createObjectURL(new Blob([JSON.stringify(man)], { type: 'application/manifest+json' }));
      let a = document.querySelector('link[rel=apple-touch-icon]'); if (!a) { a = document.createElement('link'); a.rel = 'apple-touch-icon'; document.head.appendChild(a); } a.href = ic[192];
    } catch { }
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
  }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; document.querySelectorAll('[data-shop-install]').forEach(b => b.style.display = ''); });
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent), standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  function installBtn() { if (standalone()) return ''; return `<button class="sk-btn" data-shop-install style="${deferred || isIOS ? '' : 'display:none'}">⬇ ${s('install')}</button>`; }
  function bindInstall(root) {
    root.querySelectorAll('[data-shop-install]').forEach(b => b.onclick = async () => { if (deferred) { deferred.prompt(); try { await deferred.userChoice; } catch { } deferred = null; b.style.display = 'none'; } else if (isIOS) alert(s('ios')); });
  }

  /* ----- حجم الخط ----- */
  function applyScale(x) { const n = Number(x); if (n >= 0.8 && n <= 1.5 && n !== 1) { document.documentElement.style.setProperty('--sk-scale', n); document.body.classList.add('sk-scaled'); } }

  /* ----- العروض والملاحظة ----- */
  const imgUrl = (C, p) => String(p).startsWith('/') ? p : `${C.SUPABASE_URL}/storage/v1/object/public/product-images/${encodeURI(p)}`;
  function hero(shop, C) {
    const parts = [];
    if (shop.notice) parts.push(`<div class="sk-notice">📣 ${esc(shop.notice)}</div>`);
    if (shop.offers && shop.offers.length) parts.push(`<div class="sk-offers">${shop.offers.map(o => `<div class="sk-offer">${o.image ? `<img src="${esc(imgUrl(C, o.image))}" alt="" loading="lazy">` : ''}<div class="sk-ot"><span class="sk-tag">🎁 ${s('offers')}</span><b>${esc(o.title)}</b>${o.body ? `<p>${esc(o.body)}</p>` : ''}</div></div>`).join('')}</div>`);
    if (shop.about) parts.push(`<details class="sk-about"><summary>ℹ️ ${s('about')}</summary><p>${esc(shop.about).replace(/\n/g, '<br>')}</p></details>`);
    return parts.join('');
  }


  /* ----- زر العروض ----- */
  function offersBtn(shop) { const n = ((shop && shop.offers) || []).length; return `<button class="sk-bell" data-offers aria-label="${esc(s('offers'))}">🎁${n ? `<i style="display:block">${n > 9 ? '9+' : n}</i>` : ''}</button>`; }
  function bindOffers(root, shop, C) {
    root.querySelectorAll('[data-offers]').forEach(b => b.onclick = () => {
      const list = (shop && shop.offers) || []; const ov = document.createElement('div'); ov.className = 'sk-ov';
      ov.innerHTML = `<div class="sk-sheet"><div class="sk-sh"><b>🎁 ${esc(s('offers'))}</b><button class="sk-x">✕</button></div>${list.length ? list.map(o => `<div class="sk-offer" style="flex:none;max-width:none;margin:8px 0">${o.image ? `<img src="${esc(imgUrl(C, o.image))}" alt="" loading="lazy">` : ''}<div class="sk-ot"><b>${esc(o.title)}</b>${o.body ? `<p>${esc(o.body)}</p>` : ''}${o.ends_on ? `<small>${esc(s('until'))} ${esc(String(o.ends_on).slice(0, 10))}</small>` : ''}</div></div>`).join('') : `<div class="mut" style="padding:20px;text-align:center">${esc(s('noOffers'))}</div>`}</div>`;
      document.body.appendChild(ov); const close = () => ov.remove(); ov.querySelector('.sk-x').onclick = close; ov.onclick = e => { if (e.target === ov) close(); };
    });
  }

  /* ----- الإشعارات ----- */
  function notifier(o) {
    const key = 'shopseen:' + o.key; let items = [], seen = null, first = true, timer = null;
    const load = () => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } }; seen = load();
    const save = () => { try { localStorage.setItem(key, JSON.stringify(seen.slice(-300))); } catch { } };
    const unread = () => items.filter(i => !seen || !seen.includes(i.id)).length;
    const badge = () => { document.querySelectorAll('[data-bell-n]').forEach(e => { const n = unread(); e.textContent = n > 9 ? '9+' : n; e.style.display = n ? '' : 'none'; }); };
    const fire = i => { try { if (window.Notification && Notification.permission === 'granted') { const opts = { body: i.body, icon: o.icon, tag: i.id, data: { url: location.href } }; if (navigator.serviceWorker && navigator.serviceWorker.ready) navigator.serviceWorker.ready.then(r => r.showNotification(i.title, opts)).catch(() => new Notification(i.title, opts)); else new Notification(i.title, opts); } } catch { } };
    async function poll() {
      let f; try { f = await o.fetch(); } catch { return; } if (!f) return;
      const next = [...(f.invoices || []).map(i => ({ id: 'i' + i.invoice_no, kind: 'inv', title: `🧾 ${s('inv')} #${i.invoice_no}`, body: `${s('total')}: ${o.money(i.total)} ${o.cur}${Number(i.due) > 0 ? ' · ' + s('due') + ': ' + o.money(i.due) : ''}`, at: i.at })),
        ...(f.offers || []).map(x => ({ id: 'o' + x.id, kind: 'offer', title: `🎁 ${s('offer')}: ${x.title}`, body: x.body || '', at: x.at }))].sort((a, b) => String(b.at).localeCompare(String(a.at)));
      if (seen === null) { seen = next.map(i => i.id); save(); }
      else if (!first) next.filter(i => !items.some(j => j.id === i.id) && !seen.includes(i.id)).forEach(fire);
      items = next; first = false; badge();
    }
    function open() {
      const ov = document.createElement('div'); ov.className = 'sk-ov';
      const perm = window.Notification ? Notification.permission : 'denied';
      ov.innerHTML = `<div class="sk-sheet"><div class="sk-sh"><b>🔔 ${s('news')}</b><button class="sk-x">✕</button></div>
       ${perm === 'default' ? `<button class="sk-btn" id="skp" style="margin:8px 0;width:100%">🔔 ${s('enable')}</button>` : perm === 'granted' ? `<div class="mut" style="font-size:13px;margin:6px 0">${s('enabled')}</div>` : ''}
       ${items.length ? items.map(i => `<div class="sk-it ${seen && seen.includes(i.id) ? '' : 'new'}"><b>${esc(i.title)}</b><div>${esc(i.body)}</div><small class="mut">${String(i.at || '').slice(0, 16).replace('T', ' ')}</small></div>`).join('') : `<div class="mut" style="padding:16px;text-align:center">${s('none')}</div>`}
       <small class="mut">${s('note')}</small></div>`;
      document.body.appendChild(ov); const close = () => { ov.remove(); }; ov.querySelector('.sk-x').onclick = close; ov.onclick = e => { if (e.target === ov) close(); };
      const p = ov.querySelector('#skp'); if (p) p.onclick = async () => { try { await Notification.requestPermission(); } catch { } close(); open(); };
      seen = [...new Set([...(seen || []), ...items.map(i => i.id)])]; save(); setTimeout(badge, 1200);
    }
    return { html: () => `<button class="sk-bell" data-bell aria-label="${s('notif')}">🔔<i data-bell-n style="display:none"></i></button>`, bind(root) { root.querySelectorAll('[data-bell]').forEach(b => b.onclick = open); badge(); }, start() { poll(); clearInterval(timer); timer = setInterval(() => { if (!document.hidden) poll(); }, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); }); }, poll };
  }
  /* قراءات عامة (المتجر/المعاينة) تُحفظ على الجهاز وتعمل بدون إنترنت من آخر نسخة */
  const PUB = ['public_store_catalog', 'portal_shop_info', 'public_shop_logo'];
  const pubKey = (n, a) => 'absir_pub:' + n + ':' + JSON.stringify(a || {});
  function cacheRpc(sb) {
    const o = sb.rpc.bind(sb);
    sb.rpc = async (n, a) => {
      if (!PUB.includes(n)) return o(n, a);
      const key = pubKey(n, a);
      try { const r = await o(n, a); if (r && !r.error && r.data != null) { try { localStorage.setItem(key, JSON.stringify(r.data)); } catch { } return r; } if (r && r.error && !/fetch|network|abort|timeout|load failed/i.test(String(r.error.message || ''))) return r; } catch { }
      try { const c = localStorage.getItem(key); if (c) { if (!document.getElementById('pubOff')) { const d = document.createElement('div'); d.id = 'pubOff'; d.style.cssText = 'position:fixed;bottom:10px;inset-inline:10px;z-index:90;text-align:center;background:#101828;color:#fff;border-radius:12px;padding:8px 12px;font-size:13px;opacity:.92'; d.textContent = (document.documentElement.lang === 'en' ? '🕘 Saved copy from your last visit — no internet' : '🕘 نسخة محفوظة من آخر زيارة — لا يوجد إنترنت'); document.body.appendChild(d); setTimeout(() => d.remove(), 6000); } return { data: JSON.parse(c), error: null }; } } catch { }
      return { data: null, error: { message: 'offline' } };
    };
    return sb;
  }
  return { cacheRpc, pubKey, setup, installBtn, bindInstall, applyScale, hero, notifier, imgUrl, s, offersBtn, bindOffers };
})();
