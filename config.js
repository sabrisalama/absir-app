window.APP_CONFIG = {
  SUPABASE_URL: "https://ohxtdqmjsjxiwwisfvun.supabase.co",
  SUPABASE_KEY: "sb_publishable_8yjoMnKISR7JaWlGwG9VAQ_et53zcVL",
  APP_NAME: "برنامج أَبْصِر للمحاسبة",
  APP_VERSION: "1.9.101",
  APP_TAGLINE: "برنامج أَبْصِر للمحاسبة",
  SUPPORT_WHATSAPP: "970594159441",          // رقم الواتس بالصيغة الدولية (يفتح عند الضغط)
  SUPPORT_EMAIL: "admin@absir.app",          // الإيميل الرسمي للتواصل
  SUPPORT_WHATSAPP_SHOW: "+970 59 415 9441", // الشكل الظاهر
  TURNSTILE_SITEKEY: "",                      // اختياري: مفتاح Cloudflare Turnstile (مفتاح الموقع) لحماية التسجيل
  DEFAULT_COUNTRY_CODE: "970"
};

/* ===== نسخ الدول: رابط مستقل لكل دولة (absir.app/eg ، /gaza ، /my ... أو eg.absir.app أو ?c=eg) =====
   القيم الفعلية (رقم الدعم، العملة، اللغة، مفتاح الدولة، الأسماء) يحددها مدير النظام من لوحة الإدارة ← «الدول».
   الجدول أدناه مجرد احتياط للأسماء قبل أول تحميل من الخادم؛ لا تحتوي أرقام دعم ولا أسعار.            */
window.APP_EDITIONS = {
  gaza: { name: 'غزة', cc: '970', cur: 'ILS', lang: 'ar' }, ps: { name: 'الضفة الغربية', cc: '970', cur: 'ILS', lang: 'ar' },
  eg: { name: 'مصر', cc: '20', cur: 'EGP', lang: 'ar' }, jo: { name: 'الأردن', cc: '962', cur: 'JOD', lang: 'ar' },
  sa: { name: 'السعودية', cc: '966', cur: 'SAR', lang: 'ar' }, ae: { name: 'الإمارات', cc: '971', cur: 'AED', lang: 'ar' },
  iq: { name: 'العراق', cc: '964', cur: 'IQD', lang: 'ar' }, sy: { name: 'سوريا', cc: '963', cur: 'SYP', lang: 'ar' },
  ye: { name: 'اليمن', cc: '967', cur: 'YER', lang: 'ar' }, sd: { name: 'السودان', cc: '249', cur: 'USD', lang: 'ar' },
  ly: { name: 'ليبيا', cc: '218', cur: 'LYD', lang: 'ar' }, lb: { name: 'لبنان', cc: '961', cur: 'USD', lang: 'ar' },
  my: { name: 'ماليزيا', cc: '60', cur: 'MYR', lang: 'ms' }
};
(function () {
  const C = window.APP_CONFIG, E = window.APP_EDITIONS, BASE = { wa: C.SUPPORT_WHATSAPP, show: C.SUPPORT_WHATSAPP_SHOW, cc: C.DEFAULT_COUNTRY_CODE };
  let ed = null, ref = null, cached = false, auto = false, geoCached = false;
  const rowToEd = r => ({ name: r.name_ar, name_en: r.name_en, name_ms: r.name_ms, cc: r.cc || '', cur: r.cur || '', lang: r.lang || 'ar', wa: r.wa || '', show: r.show || '', geo: (r.geo || '').toUpperCase() });
  const merge = rows => { (rows || []).forEach(r => { if (r && r.code) E[r.code] = rowToEd(r); }); };
  try { const c = JSON.parse(localStorage.getItem('absir_eds') || 'null'); if (Array.isArray(c) && c.length) { merge(c); cached = true; } } catch (e) { }
  try {
    const q = new URLSearchParams(location.search);
    const fromQ = (q.get('c') || '').toLowerCase().replace(/[^a-z]/g, '').slice(0, 10);
    const fromPath = (location.pathname.split('/')[1] || '').toLowerCase();
    const fromHost = (location.hostname.split('.')[0] || '').toLowerCase();
    ed = [fromQ, fromPath, fromHost].find(x => x && (E[x] || (x === fromQ && x.length >= 2))) || null;
    if (ed) localStorage.setItem('absir_ed', ed); else ed = localStorage.getItem('absir_ed');
    const r = (q.get('ref') || '').trim().toUpperCase().slice(0, 24);
    if (r) localStorage.setItem('absir_ref', r); ref = localStorage.getItem('absir_ref');
  } catch (e) { }
  const apply = () => {
    C.EDITION = ed || ''; C.REF = ref || '';
    C.SUPPORT_WHATSAPP = BASE.wa; C.SUPPORT_WHATSAPP_SHOW = BASE.show; C.DEFAULT_COUNTRY_CODE = BASE.cc; delete C.EDITION_NAME; delete C.DEFAULT_CURRENCY;
    const x = ed && E[ed]; if (!x) return;
    C.EDITION_NAME = x.name; if (x.cc) C.DEFAULT_COUNTRY_CODE = x.cc; if (x.cur) C.DEFAULT_CURRENCY = x.cur;
    if (x.wa) { C.SUPPORT_WHATSAPP = x.wa; C.SUPPORT_WHATSAPP_SHOW = x.show || ('+' + x.wa); }
  };
  try { const g = JSON.parse(localStorage.getItem('absir_geo') || 'null'); if (g && g.t && Date.now() - g.t < 7 * 864e5) geoCached = true; } catch (e) { }
  apply();
  if (ed && E[ed]) { try { if (!localStorage.getItem('lang_user') && !localStorage.getItem('lang')) localStorage.setItem('lang', E[ed].lang || 'ar'); } catch (e) { } }
  // كشف الدولة من موقع الزائر (رأس Cloudflare المجاني على نفس الموقع؛ يُحفظ أسبوعاً) — فقط إذا لم يفتح رابط دولة بنفسه
  async function detect() {
    return; /* مُعطّل: الرابط العام absir.app = غزة دائماً (شيكل/970)؛ الدول الأخرى فقط عبر رابطها /eg ... */
    if (ed) return;
    let iso = ''; try { const g = JSON.parse(localStorage.getItem('absir_geo') || 'null'); if (g && g.t && Date.now() - g.t < 7 * 864e5) iso = g.iso || ''; else throw 0; } catch (e) {
      try { const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), 1500); const r = await fetch('/cdn-cgi/trace', { signal: ac.signal, cache: 'no-store' }); clearTimeout(tm); const m = /(?:^|\n)loc=([A-Z]{2})/.exec(await r.text()); iso = m ? m[1] : ''; localStorage.setItem('absir_geo', JSON.stringify({ iso, t: Date.now() })); } catch (e2) { return; }
    }
    if (!iso) return;
    const k = Object.keys(E).find(x => E[x].geo && E[x].geo === iso); if (k) { ed = k; auto = true; }
  }
  // يُستدعى من التطبيق بعد إنشاء العميل: يجلب إعدادات الدول من الخادم (وينتظر فقط إن لم يكن هناك نسخة محفوظة)
  window.Ed = {
    cached,
    async load(sb) {
      try {
        const r = await sb.rpc('public_editions'); if (!r || r.error || !Array.isArray(r.data)) return false;
        const old = JSON.stringify(Object.keys(E).sort().map(k => E[k]));
        merge(r.data); try { localStorage.setItem('absir_eds', JSON.stringify(r.data)); } catch (e) { }
        if (ed && !E[ed]) { /* دولة غير معروفة أو معطّلة: نتجاهلها */ ed = null; try { localStorage.removeItem('absir_ed'); } catch (e) { } }
        await detect(); apply(); if (ed && E[ed]) { try { if (!localStorage.getItem('lang_user') && !localStorage.getItem('lang')) localStorage.setItem('lang', E[ed].lang || 'ar'); } catch (e) { } }
        return old !== JSON.stringify(Object.keys(E).sort().map(k => E[k]));
      } catch (e) { return false; }
    },
    // بعد الدخول: رقم دعم دولة المحل نفسه (إن حدده المدير) يغلب رابط الدولة
    useTenantCountry(c) { if (c && c.wa) { C.SUPPORT_WHATSAPP = c.wa; C.SUPPORT_WHATSAPP_SHOW = c.show || ('+' + c.wa); } },
    code() { return ed || ''; }, isAuto() { return auto; }, needWait() { return !cached || (!ed && !geoCached); }
  };
})();
