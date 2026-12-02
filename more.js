/* ====== أَبْصِر — أيقونات، صفحة المخزن، الصلاحيات الدقيقة، تغيير كلمة السر، حماية التسجيل، ساعة الاشتراك الموثوقة ====== */
const MX = (() => {
  const L = (a, e) => tr(a, e);
  const num = x => { const n = Number(x); return Number.isFinite(n) ? n : 0; };

  /* ---------------- أيقونات SVG موحّدة ---------------- */
  const P = {
    store: '<path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11h16V9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M10 20v-5h4v5"/>',
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    sell: '<circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h8.1a2 2 0 0 0 2-1.5L21 8H6"/>',
    products: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    stock: '<path d="M3 9l9-6 9 6v11H3z"/><path d="M8 20v-6h8v6M8 14h8M12 9.5v.01"/>',
    customers: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c2 .7 3.5 2.4 3.5 5.5"/>',
    invoices: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    reports: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    billing: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6 15h4"/>',
    staff: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    buy: '<path d="M2 6h11v10H2zM13 9h4l3 3v4h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
    cash: '<path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
    payin: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    kitchen: '<path d="M4 11h16v2a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    reps: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><path d="M17 6v6M14 9h6"/>',
    repme: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/><path d="M14 5l3-2 3 2"/>',
    orders: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    admin: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    make: '<path d="M3 21V10l6 3V10l6 3V6h3l3 2v13z"/><path d="M7 17h2M12 17h2M17 17h2"/>',
    fin: '<path d="M4 6h16M4 12h16M4 18h10"/><path d="M18 15v6M15 18h6"/>',
    capital: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5c0-1 1-1.8 2.5-1.8s2.5.8 2.5 1.8-1 1.6-2.5 1.9-2.5.9-2.5 1.9 1 1.8 2.5 1.8 2.5-.8 2.5-1.8"/>',
    backup: '<ellipse cx="12" cy="5.5" rx="8" ry="2.8"/><path d="M4 5.5v13c0 1.5 3.6 2.8 8 2.8s8-1.3 8-2.8v-13M4 12c0 1.5 3.6 2.8 8 2.8s8-1.3 8-2.8"/>',
    feedback: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
    sync: '<path d="M20 11a8 8 0 0 0-14-4M4 4v4h4M4 13a8 8 0 0 0 14 4M20 20v-4h-4"/>',
    logout: '<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>',
    key: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.01"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check: '<path d="M4 12l5 5L20 6"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
    wallet: '<path d="M3 7a2 2 0 0 1 2-2h13v4"/><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M16 13.5h2"/>',
    trend: '<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a3 3 0 0 0 4 3M16 6h4v1a3 3 0 0 1-4 3M12 13v4M8 21h8M10 17h4"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/>',
    dot: '<circle cx="12" cy="12" r="2"/>'
  };
  P.warehouse = P.stock;
  P.dlvco = '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>';
  P.genhome = '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'; P.gensubs = '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6M17 11a3 3 0 100-6M21 20c0-2.8-1.6-4.8-4-5.6"/>'; P.genread = '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h4"/>'; P.geninc = '<path d="M12 3v14M7 12l5 5 5-5M4 21h16"/>'; P.gencol = '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>'; P.gentix = '<path d="M14.7 6.3a4 4 0 00-5 5L3 18l3 3 6.7-6.7a4 4 0 005-5l-2.4 2.4-2.6-.6-.6-2.6z"/>'; P.gencfg = '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>';
  P.genmsg = '<path d="M4 5h16v11H8l-4 4z"/>'; P.genfuel = '<path d="M6 3h8v18H6z"/><path d="M14 8h2.5a1.5 1.5 0 011.5 1.5V16a1.5 1.5 0 003 0V8l-3-3"/>'; P.genmonth = '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>';
  P.dlvhome = '<path d="M4 11l8-7 8 7v9H4z"/><path d="M9 20v-6h6v6"/>';
  P.dlvcou = '<circle cx="12" cy="7" r="3.2"/><path d="M5 21c0-4 3-6.5 7-6.5s7 2.5 7 6.5"/>';
  P.dlvlink = '<circle cx="6" cy="17" r="2.5"/><circle cx="18" cy="17" r="2.5"/><path d="M8.5 17h7M6 14.5l2-6h5l3 6M10 8.5l-.7-2.5H7"/>';
  P.dlvreq = '<path d="M4 13l3-8h10l3 8v6H4z"/><path d="M4 13h5l1 2h4l1-2h5"/>';
  P.dlvlinks = '<path d="M10 14a4 4 0 005.7 0l3-3A4 4 0 0013 5.3l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3A4 4 0 0011 18.7l1-1"/>';
  P.dlvrep = '<path d="M5 20V10M12 20V4M19 20v-7"/>';
  P.deliv = '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>';
  P.agent = '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6M17 8l2 2 3-4"/>';
  P.recon = '<path d="M4 10l8-5 8 5M6 10v8M10 10v8M14 10v8M18 10v8M4 20h16"/><path d="M15 14l1.5 1.5L20 12" stroke-width="2"/>';
  P.menu = '<path d="M4 7h16M4 12h16M4 17h16"/>';
  P.quotes = '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>';
  P.installments = '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>';
  P.branches = '<path d="M3 10l2-6h14l2 6M4 10v10h16V10M9 20v-6h6v6"/>';
  P.voids = '<circle cx="12" cy="12" r="8"/><path d="M6.3 6.3l11.4 11.4"/>';
  P.clinic = '<path d="M12 5v14M5 12h14"/><rect x="3" y="3" width="18" height="18" rx="4"/>';
  P.devices = '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>';
  P.service = '<path d="M14 6a4 4 0 0 0 5 5l-9 9a2.1 2.1 0 0 1-3-3l9-9z"/>';
  P.inbox = '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>';
  P.fx = '<circle cx="12" cy="12" r="9"/><path d="M9 9.5c0-1 1-1.8 3-1.8s3 .8 3 1.8-1 1.6-3 2-3 1-3 2 1 1.8 3 1.8 3-.8 3-1.8M12 6v2M12 16v2"/>';
  P.aging = '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4M8 15h3M14 15h2"/>';
  P.advice = '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>';
  P.recipes = '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>';
  const ico = (n, cls) => `<svg class="ico ${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || P.dot}</svg>`;
  const can = k => !(S.ctx && S.ctx.perms && S.ctx.perms[k] === false);

  /* ---------------- ساعة موثوقة: لا تتراجع حتى لو غيّر العميل تاريخ الجهاز ---------------- */
  const Clock = {
    hi: 0, off: 0, tamper: false, saved: 0,
    load() { try { const j = JSON.parse(localStorage.getItem('absir_clk') || '{}'); this.hi = num(j.hi); this.off = num(j.off); } catch { } try { Off.get('clk').then(j => { if (j && num(j.hi) > this.hi) { this.hi = num(j.hi); this.off = num(j.off); } }); } catch { } },
    persist() { this.saved = Date.now(); const j = { hi: this.hi, off: this.off }; try { localStorage.setItem('absir_clk', JSON.stringify(j)); } catch { } try { Off.set('clk', j); } catch { } },
    now() {
      const n = Date.now() + this.off;
      if (this.hi && n < this.hi - 600000) this.tamper = true;
      if (n > this.hi) { this.hi = n; if (Date.now() - this.saved > 30000) this.persist(); }
      return Math.max(n, this.hi);
    },
    sync(serverSec) { if (!serverSec) return; const ms = num(serverSec) * 1000; this.off = ms - Date.now(); this.hi = ms; this.tamper = false; this.persist(); }
  };
  Clock.load();
  /* يُرجع true إذا تغيّرت الحالة (انتهى الاشتراك) */
  function offlineSubCheck() {
    const c = S.ctx; if (!c || !c.tenant_id || !c.subscription_ends_on || ['super_admin', 'platform_staff'].includes(c.role) || c.support_session) return false;
    const end = new Date(c.subscription_ends_on + 'T23:59:59').getTime();
    if (c.subscription_active !== false && Clock.now() > end) { c.subscription_active = false; return true; }
    return false;
  }

  /* ---------------- حماية التسجيل ---------------- */
  let tsLoading = null;
  function loadTurnstile() { if (window.turnstile) return Promise.resolve(); if (tsLoading) return tsLoading; tsLoading = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true; s.onload = res; s.onerror = () => { tsLoading = null; rej(); }; document.head.appendChild(s); }); return tsLoading; }
  const capKey = () => (window.APP_CONFIG && window.APP_CONFIG.TURNSTILE_SITEKEY) || '';
  /* يضيف حقل التحقق داخل العنصر root ويُرجع {token(), ok()}. بدون مفتاح: سؤال حسابي بسيط + فخ للروبوتات */
  function captcha(root, box) {
    const st = { tok: '', a: 2 + Math.floor(Math.random() * 7), b: 2 + Math.floor(Math.random() * 7), t0: Date.now() };
    const host = box || root.querySelector('#cap'); if (!host) return { token: () => '', ok: () => true };
    if (capKey()) {
      host.innerHTML = `<div class="mut" style="font-size:13px">${L('جارٍ تحميل التحقق...', 'Loading verification...')}</div>`;
      loadTurnstile().then(() => { host.innerHTML = ''; window.turnstile.render(host, { sitekey: capKey(), theme: 'auto', callback: t => { st.tok = t; }, 'expired-callback': () => { st.tok = ''; }, 'error-callback': () => { st.tok = ''; } }); }).catch(() => { host.innerHTML = `<div class="warnx">${L('تعذّر تحميل التحقق، تأكد من الإنترنت', 'Could not load verification')}</div>`; });
      return { token: () => st.tok, ok: () => { if (st.tok) return true; toast(L('أكمل التحقق أنك لست روبوتاً', 'Please complete the verification'), true); return false; } };
    }
    host.innerHTML = `<label>${L('تحقق سريع', 'Quick check')}: ${st.a} + ${st.b} = ?</label><input id="capa" inputmode="numeric" autocomplete="off" style="max-width:140px"><input id="capw" tabindex="-1" autocomplete="off" style="position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;opacity:0;overflow:hidden;clip:rect(0 0 0 0);pointer-events:none" aria-hidden="true">`;
    return {
      token: () => '', ok: () => {
        if (host.querySelector('#capw').value) { toast(L('تعذّر التحقق', 'Verification failed'), true); return false; }
        if (Date.now() - st.t0 < 2500) { toast(L('أعد المحاولة بعد لحظات', 'Please try again in a moment'), true); return false; }
        if (Number(host.querySelector('#capa').value) !== st.a + st.b) { toast(L('إجابة التحقق غير صحيحة', 'Wrong answer'), true); return false; }
        return true;
      }
    };
  }
  const capOpt = c => (c && c.token() ? { options: { captchaToken: c.token() } } : {});

  /* ---------------- تغيير كلمة السر بواسطة المستخدم نفسه ---------------- */
  function changePassword() {
    if (isOff()) return needNet(false);
    const m = modal(`<h2>${ico('key')} ${L('تغيير كلمة السر', 'Change password')}</h2>
     <label>${L('كلمة السر الحالية', 'Current password')}</label><input id="cp" type="password" autocomplete="current-password">
     <label>${L('كلمة السر الجديدة', 'New password')}</label><input id="np" type="password" autocomplete="new-password">
     <label>${t('confirm_pw')}</label><input id="np2" type="password" autocomplete="new-password">
     <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="sh" style="width:auto;min-height:0"> ${L('إظهار كلمة السر', 'Show password')}</label>
     <div id="cap"></div>
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#sh').onchange = e => m.querySelectorAll('#cp,#np,#np2').forEach(i => { i.type = e.target.checked ? 'text' : 'password'; });
    m.querySelector('#cx').onclick = () => m.remove();
    const cap = capKey() ? captcha(m) : { token: () => '', ok: () => true };
    m.querySelector('#sv').onclick = async e => {
      const cur = val(m, '#cp'), nw = val(m, '#np');
      if (!cur) return toast(L('اكتب كلمة السر الحالية', 'Enter current password'), true);
      if (nw.length < 6) return toast(t('pw_short'), true); if (nw !== val(m, '#np2')) return toast(t('pw_mismatch'), true);
      if (nw === cur) return toast(L('كلمة السر الجديدة مثل القديمة', 'New password is the same'), true);
      if (!cap.ok()) return;
      e.target.disabled = true;
      try {
        const { data: u } = await sb.auth.getUser(); const email = u && u.user && u.user.email; if (!email) throw new Error(L('تعذّر قراءة الحساب', 'Cannot read account'));
        const tmp = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
        const r1 = await tmp.auth.signInWithPassword({ email, password: cur, ...capOpt(cap) });
        if (r1.error) throw new Error(L('كلمة السر الحالية غير صحيحة', 'Current password is wrong'));
        const r2 = await sb.auth.updateUser({ password: nw });
        if (r2.error) throw new Error(r2.error.message);
        m.remove(); toast('✓ ' + L('تم تغيير كلمة السر', 'Password changed'));
      } catch (err) { toast(err.message || String(err), true); e.target.disabled = false; }
    };
  }

  /* ---------------- الصلاحيات الدقيقة ---------------- */
  const PERM_KEYS = [['reports', 'reports', 'عرض التقارير والأرباح', 'View reports & profit'], ['void', 'invoices', 'إلغاء الفواتير والسندات', 'Void invoices & vouchers'], ['discount', 'billing', 'إعطاء خصم في البيع', 'Give discounts'],
    ['products', 'products', 'إضافة وتعديل الأصناف', 'Add / edit products'], ['purchases', 'buy', 'فواتير الشراء', 'Purchase invoices'], ['cash', 'cash', 'تحويل الأموال وحسابات الدفع', 'Transfer funds & payment accounts']];
  const REP_KEYS = [['sell', 'sell', 'إصدار فواتير البيع', 'Issue sales invoices'], ['collect', 'cash', 'تحصيل دفعات العملاء', 'Collect customer payments'], ['newcust', 'customers', 'إضافة عملاء جدد', 'Add new customers'], ['discount', 'billing', 'إعطاء خصم في البيع', 'Give discounts']];
  const permsHtml = (perms, isRep) => `<div class="card" style="margin:12px 0 0;padding:12px"><h3>${ico('admin')} ${L('الصلاحيات', 'Permissions')}</h3><div class="mut" style="font-size:12.5px;margin-bottom:6px">${L('الكل مفعّل حسب الدور. أزل العلامة لمنع صلاحية عن هذا الموظف.', 'Everything is allowed by role. Untick to block a permission for this user.')}</div>
    ${(isRep ? REP_KEYS : PERM_KEYS).map(([k, i, a, e]) => `<label style="display:flex;gap:8px;align-items:center;margin:6px 0;font-size:14px;color:var(--ink)"><input type="checkbox" data-pk="${k}" style="width:auto;min-height:0" ${perms && perms[k] === false ? '' : 'checked'}> ${ico(i, 'sm')} ${L(a, e)}</label>`).join('')}</div>`;
  const permsRead = m => { const o = {}; m.querySelectorAll('[data-pk]').forEach(c => { if (!c.checked) o[c.dataset.pk] = false; }); return o; };
  async function permMap(tenant) { try { const r = await rpc('list_staff_perms', tenant ? { p_tenant: tenant } : {}); const o = {}; (r || []).forEach(x => { o[x.user_id] = x.perms || {}; }); return o; } catch { return {}; } }

  /* ---------------- صفحة المخزن ---------------- */
  async function viewWarehouse(v) {
    await loadProducts(true); await EX.loadCats();
    const canAdj = ['owner', 'manager', 'storekeeper'].includes(role()) && !isRO();
    const seeVal = ['owner', 'manager', 'accountant'].includes(role()) && can('reports');
    let vmap = {}, exp = [];
    if (seeVal) { try { (await rpc('report_stock_value')).forEach(r => { vmap[r.product_id] = r; }); } catch { } }
    try { exp = (await cq('wh_exp', () => sb.from('expiring_batches').select('batch_id,product_id,product_name,batch_no,expiry_date,qty_on_hand,days_left').order('expiry_date').limit(300))) || []; } catch { }
    const st = { tab: 'all', count: false };
    const low = p => num(p.min_qty_alert) > 0 && num(p.qty_on_hand) <= num(p.min_qty_alert) && num(p.qty_on_hand) > 0;
    const out = p => num(p.qty_on_hand) <= 0;
    const totalVal = Object.values(vmap).reduce((a, r) => a + num(r.value), 0);
    const kp = (ic, l, x, c) => `<div class="stat"><div class="si">${ico(ic)}</div><div><span>${l}</span><b class="${c || ''}">${x}</b></div></div>`;
    const P0 = S.products;
    v.innerHTML = `<h2>${ico('stock', 'ttl')} ${t('warehouse')}</h2>
     <div class="grid" style="margin-bottom:12px">${kp('products', L('عدد الأصناف', 'Items'), P0.length)}${seeVal ? kp('wallet', L('قيمة المخزون', 'Stock value'), money(totalVal) + ' ' + cur()) : ''}${kp('alert', L('أوشكت على النفاد', 'Running low'), P0.filter(low).length, P0.filter(low).length ? 'bad' : '')}${kp('stock', L('نفدت', 'Out of stock'), P0.filter(out).length, P0.filter(out).length ? 'bad' : '')}${kp('clock', L('قريبة الانتهاء', 'Expiring soon'), exp.length, exp.length ? 'bad' : '')}</div>
     <div class="row"><input id="ws" placeholder="${t('search')}">${canAdj ? `<button class="auto" id="wc">${ico('check')} ${L('وضع الجرد', 'Stocktake')}</button>` : ''}${S.ctx && ['owner', 'manager', 'storekeeper'].includes(role()) && can('products') && !isRO() ? `<button class="pri auto" id="wb">${ico('buy')} ${L('فاتورة شراء', 'Purchase')}</button>` : ''}</div>
     <div class="chips" id="wt"></div><div class="card tw" style="margin-top:6px"><div id="wl"></div></div><div id="wbar"></div>`;
    const tabs = [['all', L('الكل', 'All')], ['low', L('تنبيه النقص', 'Low')], ['out', L('نفدت', 'Out')], ['exp', L('الصلاحية', 'Expiry')]];
    const draw = () => {
      v.querySelector('#wt').innerHTML = tabs.map(([k, l]) => `<button class="chip ${st.tab === k ? 'on' : ''}" data-t="${k}">${l}${k === 'low' ? ` (${P0.filter(low).length})` : k === 'out' ? ` (${P0.filter(out).length})` : k === 'exp' ? ` (${exp.length})` : ''}</button>`).join('');
      v.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { st.tab = b.dataset.t; draw(); });
      const s = val(v, '#ws').toLowerCase(); const box = v.querySelector('#wl');
      if (st.tab === 'exp') {
        box.innerHTML = exp.length ? `<table><tr><th>${t('name')}</th><th>${L('الدفعة', 'Batch')}</th><th>${L('الانتهاء', 'Expiry')}</th><th>${t('qty')}</th><th></th></tr>${exp.filter(x => !s || (x.product_name || '').toLowerCase().includes(s)).map(x => `<tr><td>${h(x.product_name)}</td><td dir="ltr">${h(x.batch_no)}</td><td>${h(x.expiry_date)}</td><td>${+x.qty_on_hand}</td><td><span class="tag ${x.days_left < 0 ? 'bad' : 'warn'}">${x.days_left < 0 ? L('منتهية', 'Expired') : x.days_left + ' ' + t('days')}</span></td></tr>`).join('')}</table>` : `<div class="mut" style="padding:14px;text-align:center">${t('none')}</div>`;
        return;
      }
      const list = P0.filter(p => (st.tab === 'all' || (st.tab === 'low' && low(p)) || (st.tab === 'out' && out(p))) && (!s || p.name.toLowerCase().includes(s) || p.product_units.some(u => u.barcode === s)));
      box.innerHTML = list.length ? `<table><tr><th>${t('name')}</th><th>${t('stock')}</th><th>${L('الحد الأدنى', 'Min')}</th>${seeVal ? `<th>${t('total')}</th>` : ''}<th></th>${st.count ? `<th>${L('العدّ الفعلي', 'Counted')}</th>` : '<th></th>'}</tr>
        ${list.map(p => `<tr><td><div style="display:flex;gap:10px;align-items:center">${p.image_path ? `<img class="pim sm" loading="lazy" src="${h(imgUrl(p.image_path))}" alt="">` : `<span class="av0">${h(Common.emojiFor(p.name) || (p.name || '?').trim().charAt(0))}</span>`}<div>${h(p.name)}<br><small class="mut">${h(S.cats && p.category_id ? EX.catName(p.category_id) : '')}</small></div></div></td>
         <td><b class="${out(p) ? 'bad' : low(p) ? 'warnx' : ''}">${+num(p.qty_on_hand).toFixed(3)}</b> <small class="mut">${h(p.base_unit)}</small></td><td>${num(p.min_qty_alert) || '—'}</td>${seeVal ? `<td>${vmap[p.id] ? money(vmap[p.id].value) : '—'}</td>` : ''}
         <td>${out(p) ? `<span class="tag bad">${L('نفد', 'Out')}</span>` : low(p) ? `<span class="tag warn">${t('low')}</span>` : `<span class="tag ok">✓</span>`}${p._pending ? ' ⏳' : ''}</td>
         <td>${st.count ? `<input type="number" step="any" min="0" inputmode="decimal" data-c="${p.id}" placeholder="${+num(p.qty_on_hand).toFixed(3)}" style="max-width:110px">` : `<div class="row" style="flex-wrap:nowrap;gap:6px"><button class="auto" data-mv="${p.id}" title="${L('حركة الصنف', 'Movement')}" style="min-height:34px;padding:2px 10px">${ico('list', 'sm')}</button>${canAdj && !p._pending ? `<button class="auto" data-ad="${p.id}" title="${L('تعديل الكمية', 'Adjust')}" style="min-height:34px;padding:2px 10px">${ico('edit', 'sm')}</button>` : ''}</div>`}</td></tr>`).join('')}</table>` : `<div class="mut" style="padding:14px;text-align:center">${t('none')}</div>`;
      v.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => movement(P0.find(x => x.id === b.dataset.mv)));
      v.querySelectorAll('[data-ad]').forEach(b => b.onclick = () => adjust(P0.find(x => x.id === b.dataset.ad)));
      const bar = v.querySelector('#wbar');
      bar.innerHTML = st.count ? `<div class="card" style="position:sticky;bottom:8px"><label>${L('سبب/ملاحظة الجرد', 'Stocktake note')}</label><input id="wr" value="${L('جرد', 'Stocktake')}"><div class="row" style="margin-top:10px"><button class="pri" id="wsv">${ico('check')} ${L('اعتماد الجرد', 'Apply counts')}</button><button id="wcx">${t('cancel')}</button></div></div>` : '';
      if (st.count) {
        v.querySelector('#wcx').onclick = () => { st.count = false; draw(); };
        v.querySelector('#wsv').onclick = async e => {
          const rows = [...v.querySelectorAll('[data-c]')].filter(i => i.value !== '').map(i => ({ p: P0.find(x => x.id === i.dataset.c), n: Number(i.value) })).filter(x => x.p && Number.isFinite(x.n) && x.n >= 0 && +x.n.toFixed(4) !== +num(x.p.qty_on_hand).toFixed(4));
          if (!rows.length) return toast(L('لم تُدخل أي فرق', 'No differences entered'), true);
          if (!(await confirmBox(L('اعتماد الجرد', 'Apply stocktake'), L(`سيتم تعديل كمية ${rows.length} صنف حسب العدّ الفعلي. متابعة؟`, `Quantities of ${rows.length} item(s) will be adjusted. Continue?`), t('save'), t('cancel')))) return;
          e.target.disabled = true; let ok = 0, bad = 0; const why = val(v, '#wr').trim() || 'جرد';
          S.quiet = true; for (const r of rows) { try { await rpc('adjust_stock', { p_product: r.p.id, p_new_qty: r.n, p_reason: why }); ok++; } catch { bad++; } } S.quiet = false;
          toast((bad ? '⚠ ' : '✓ ') + L(`تم تعديل ${ok} صنف${bad ? ` وفشل ${bad}` : ''}`, `${ok} adjusted${bad ? `, ${bad} failed` : ''}`), bad ? true : undefined); S.products = null; viewWarehouse(v);
        };
      }
    };
    v.querySelector('#ws').oninput = draw; draw();
    const wc = v.querySelector('#wc'); if (wc) wc.onclick = () => { st.count = !st.count; st.tab = 'all'; draw(); };
    const wb = v.querySelector('#wb'); if (wb) wb.onclick = () => { S.route = 'buy'; location.hash = 'buy'; render(); };
  }
  function adjust(p) {
    const m = modal(`<h2>${ico('edit')} ${L('تعديل كمية', 'Adjust quantity')}: ${h(p.name)}</h2><div class="mut">${L('الكمية في النظام', 'In system')}: <b>${+num(p.qty_on_hand).toFixed(3)} ${h(p.base_unit)}</b></div>
     <label>${L('الكمية الفعلية (بعد العدّ)', 'Actual counted quantity')}</label><input id="q" type="number" step="any" min="0" inputmode="decimal" value="${+num(p.qty_on_hand).toFixed(3)}">
     <label>${L('السبب', 'Reason')}</label><input id="r" value="${L('جرد', 'Stocktake')}">
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { const n = Number(val(m, '#q')); if (!Number.isFinite(n) || n < 0) return toast(L('الكمية غير صحيحة', 'Invalid quantity'), true); try { await rpc('adjust_stock', { p_product: p.id, p_new_qty: n, p_reason: val(m, '#r').trim() || 'جرد' }); m.remove(); toast('✓ ' + t('saved')); S.products = null; viewWarehouse($app.querySelector('#view')); } catch { } };
  }
  async function movement(p) {
    const to = new Date().toISOString().slice(0, 10), f = new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 10);
    let r = []; try { r = await rpc('stock_movement_report', { p_product: p.id, p_from: f, p_to: to }); } catch { return; }
    const open = r[0] ? num(r[0].balance) : 0, mv = r.slice(1).reverse();
    modal(`<h2>${ico('list')} ${h(p.name)}</h2><div class="mut">${L('آخر 90 يوماً', 'Last 90 days')} · ${L('الرصيد الافتتاحي', 'Opening')}: ${+open} ${h(p.base_unit)}</div>
     <div class="tw"><table><tr><th>${t('date')}</th><th>${L('النوع', 'Type')}</th><th>${L('الكمية', 'Qty')}</th><th>${t('qty_bal')}</th></tr>${mv.map(x => `<tr><td>${h(x.movement_date)}</td><td>${h(x.source_type)}${x.memo ? `<br><small class="mut">${h(x.memo)}</small>` : ''}</td><td class="${num(x.qty_change) < 0 ? 'bad' : 'ok'}" dir="ltr">${num(x.qty_change) > 0 ? '+' : ''}${+num(x.qty_change)}</td><td>${+num(x.balance)}</td></tr>`).join('') || `<tr><td colspan="4" class="mut">${t('none')}</td></tr>`}</table></div>
     <div class="row" style="margin-top:12px"><button id="cx">${L('إغلاق', 'Close')}</button></div>`).querySelector('#cx').onclick = e => e.target.closest('.modal').remove();
  }

  return { ico, can, Clock, offlineSubCheck, captcha, capOpt, capKey, changePassword, permsHtml, permsRead, permMap, viewWarehouse, PERM_KEYS };
})();
