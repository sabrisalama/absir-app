/* اقتراح تثبيت البرنامج لكل زائر (حتى لو زبون) — يظهر بشريط علوي صغير */
(function () {
  if (window.__instInit) return; window.__instInit = 1;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone()) return;
  let L = 'ar'; try { L = localStorage.getItem('lang') || 'ar'; } catch { }
  const X = {
    ar: { t: 'ثبّت البرنامج على جهازك لتفتحه بنقرة واحدة', b: 'تثبيت', ios: 'للتثبيت: اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»', later: 'لاحقاً' },
    en: { t: 'Install the app on your device to open it in one tap', b: 'Install', ios: 'To install: tap Share then “Add to Home Screen”', later: 'Later' },
    ms: { t: 'Pasang aplikasi pada peranti anda untuk dibuka dengan satu ketikan', b: 'Pasang', ios: 'Untuk memasang: tekan Kongsi kemudian “Tambah ke Skrin Utama”', later: 'Nanti' }
  };
  const s = k => (X[L] || X.en)[k];
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  let ev = null, bar = null;
  const hiddenNow = () => { try { return sessionStorage.getItem('inst_hide') === '1'; } catch { return false; } };
  function show() {
    if (bar || hiddenNow() || standalone() || !document.body) return;
    bar = document.createElement('div'); bar.id = 'inst-bar'; bar.setAttribute('dir', L === 'ar' ? 'rtl' : 'ltr');
    bar.style.cssText = 'position:fixed;top:0;inset-inline:0;z-index:3000;background:#0b2239;color:#fff;display:flex;gap:10px;align-items:center;padding:9px 12px;box-shadow:0 4px 16px rgba(0,0,0,.3);font:600 14px/1.4 Cairo,system-ui,sans-serif';
    bar.innerHTML = `<img src="icon-192.png" alt="" width="34" height="34" style="border-radius:9px;flex:none"><span style="flex:1">${ev ? s('t') : s('ios')}</span>${ev ? `<button id="inst-go" style="all:unset;cursor:pointer;background:#e2b84d;color:#1d1403;font-weight:800;padding:8px 16px;border-radius:10px">${s('b')}</button>` : ''}<button id="inst-x" aria-label="x" style="all:unset;cursor:pointer;padding:6px 10px;font-size:18px;opacity:.8">✕</button>`;
    document.body.appendChild(bar);
    const close = () => { try { sessionStorage.setItem('inst_hide', '1'); } catch { } if (bar) { bar.remove(); bar = null; } };
    bar.querySelector('#inst-x').onclick = close;
    const g = bar.querySelector('#inst-go');
    if (g) g.onclick = async () => { try { ev.prompt(); const ch = await ev.userChoice; if (window.__trackEv) window.__trackEv(ch && ch.outcome === 'accepted' ? 'prompt_accepted' : 'prompt_dismissed'); } catch { } ev = null; close(); };
  }
  window.addEventListener('beforeinstallprompt', e => { try { setTimeout(() => window.__trackEv && window.__trackEv('prompt_shown'), 1500); } catch { } e.preventDefault(); ev = e; window.__installEvt = e; if (bar) { bar.remove(); bar = null; } setTimeout(show, 1200); });
  window.addEventListener('appinstalled', () => { if (bar) bar.remove(); bar = null; });
  if (isIOS) window.addEventListener('load', () => setTimeout(show, 2500));
})();
