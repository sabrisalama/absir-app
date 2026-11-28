/* تنبيهات الطلبات والتوصيل: صوت + شريط علوي + عنوان الصفحة + إشعار المتصفح */
const AL = (() => {
  const T = PP.T;
  const KINDS = {
    orders: { route: 'orders', ico: '🔔', msg: n => T(`وصل طلب جديد من المتجر (${n})`, `New store order (${n})`) },
    payments: { route: 'payin', ico: '💳', msg: n => T(`إبلاغ دفع جديد من عميل (${n} بانتظار التأكيد)`, `New customer payment notice (${n} waiting)`) },
    dreq: { route: 'dlvreq', ico: '📥', msg: n => T(`طلب توصيل جديد من متجر (${n})`, `New delivery request from a shop (${n})`) },
    dispatch: { route: 'dlvco', ico: '🛵', msg: n => T(`طلب توصيل جديد (${n} بانتظار التعيين/التسليم)`, `New delivery order (${n} open)`) },
    deliveries: { route: 'deliv', ico: '🚚', msg: n => T(`توصيل جديد بانتظار الاستلام (${n})`, `New delivery waiting pickup (${n})`) }
  };
  const PK = 'absir_al_prefs';
  const prefs = () => { try { return Object.assign({ sound: true, repeat: true, notif: false }, JSON.parse(localStorage.getItem(PK) || '{}')); } catch { return { sound: true, repeat: true, notif: false }; } };
  const savePrefs = p => { try { localStorage.setItem(PK, JSON.stringify(p)); } catch { } };
  const bkey = () => `absir_al:${S.ctx && S.ctx.tenant_id}:${S.ctx && S.ctx.role}`;
  const getBase = () => { try { return JSON.parse(localStorage.getItem(bkey()) || 'null'); } catch { return null; } };
  const setBase = o => { try { localStorage.setItem(bkey(), JSON.stringify(o)); } catch { } };
  let ac = null, cur = {}, flash = null, origTitle = document.title, lastRing = 0, busy = false, rel = null, relT = null, lastPoll = 0, lastAct = Date.now();
  ['click', 'keydown', 'touchstart'].forEach(e => document.addEventListener(e, () => { lastAct = Date.now(); }, { passive: true }));
  /* هل هذا المحل يستقبل طلبات/توصيل؟ المحلات العادية تُفحص نادراً لتخفيف الحمل */
  async function relevant() {
    if (relT !== S.ctx.tenant_id) { rel = null; relT = S.ctx.tenant_id; } if (rel !== null) return rel; const r = S.ctx.role, ty = S.ctx.tenant && S.ctx.tenant.business_type;
    if (r === 'delivery' || ty === 'delivery_company') return (rel = true);
    try { const x = await sb.from('tenants').select('portal_orders_enabled').eq('id', S.ctx.tenant_id).single(); rel = !!(x.data && x.data.portal_orders_enabled); } catch { return false; }
    return rel;
  }

  const unlock = () => { try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { } };
  ['click', 'keydown', 'touchstart'].forEach(e => document.addEventListener(e, unlock, { passive: true }));
  function beep() {
    if (!prefs().sound) return; unlock(); if (!ac) return;
    try { const t0 = ac.currentTime; [[880, 0], [1175, 0.18], [880, 0.36]].forEach(([f, d]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0 + d); g.gain.exponentialRampToValueAtTime(0.35, t0 + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.16); o.connect(g); g.connect(ac.destination); o.start(t0 + d); o.stop(t0 + d + 0.17); }); } catch { }
    try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch { }
  }
  const total = () => Object.keys(KINDS).reduce((a, k) => a + ((cur[k] && cur[k].n) || 0), 0);
  function banner() {
    let el = document.getElementById('alb');
    const list = Object.keys(KINDS).filter(k => cur[k] && cur[k].n > 0 && ((S.sub || S.route) !== KINDS[k].route));
    if (!list.length) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'alb'; el.setAttribute('role', 'alert'); el.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:9999;background:#c0392b;color:#fff;padding:3px 10px;display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:nowrap;font-weight:600;font-size:12.5px;line-height:1.3;box-shadow:0 1px 6px rgba(0,0,0,.3)'; document.body.appendChild(el); }
    el.innerHTML = list.map(k => `<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${KINDS[k].ico} ${h(KINDS[k].msg(cur[k].n))}</span><button data-go="${KINDS[k].route}" style="background:#fff;color:#c0392b;border:0;border-radius:6px;padding:1px 10px;min-height:0;height:22px;font-size:12px;font-weight:700;cursor:pointer;flex:none">${T('فتح', 'Open')}</button>`).join('');
    el.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { S.route = b.dataset.go; location.hash = S.route; render(); });
  }
  function badges() {
    const set = (sel, n) => { const a = document.querySelector(sel); if (!a) return; let b = a.querySelector('.bd'); if (!b) { b = document.createElement('span'); b.className = 'bd'; a.appendChild(b); } b.textContent = n; b.style.display = n ? '' : 'none'; };
    const o = document.getElementById('obd'); if (o) { const n = ((cur.orders && cur.orders.n) || 0) + ((cur.payments && cur.payments.n) || 0); o.textContent = n; o.style.display = n ? '' : 'none'; S.newOrders = n; }
    set('a[data-r="dlvreq"]', (cur.dreq && cur.dreq.n) || 0); set('a[data-r="dlvco"]', (cur.dispatch && cur.dispatch.n) || 0); set('a[data-r="deliv"]', (cur.deliveries && cur.deliveries.n) || 0);
  }
  function titleFlash() {
    if (flash) { clearInterval(flash); flash = null; document.title = origTitle; }
    const n = total(); if (!n || !document.hidden) return;
    let on = false; flash = setInterval(() => { if (!document.hidden || !total()) { clearInterval(flash); flash = null; document.title = origTitle; return; } on = !on; document.title = on ? `🔔 (${total()}) ${T('طلب جديد', 'New')}` : origTitle; }, 1000);
  }
  function notify(kind) {
    const p = prefs(); if (!p.notif || !('Notification' in window) || Notification.permission !== 'granted') return;
    try { const n = new Notification(h(KINDS[kind].msg(cur[kind].n)).replace(/&[a-z#0-9]+;/g, ''), { body: (S.ctx.tenant && S.ctx.tenant.name) || '', icon: 'icon-192.png', tag: 'absir-' + kind, renotify: true }); n.onclick = () => { window.focus(); S.route = KINDS[kind].route; location.hash = S.route; render(); n.close(); }; } catch { }
  }
  async function poll() {
    if (busy || !S.ctx || !S.ctx.tenant_id || S.offline || !navigator.onLine) return; if (!['owner', 'manager', 'accountant', 'cashier', 'delivery'].includes(S.ctx.role) || S.ctx.support_session) return;
    const rv = await relevant(); const gap = rv ? 0 : (document.hidden || Date.now() - lastAct > 15 * 60000 ? 1e12 : 180000); if (Date.now() - lastPoll < gap) return; lastPoll = Date.now();
    busy = true; const q0 = S.quiet; S.quiet = true; let d; try { d = await rpc('my_alerts'); } catch { busy = false; S.quiet = q0; return; } S.quiet = q0; busy = false;
    if (!d || typeof d !== 'object') return; if (!rel && d.deliveries && d.deliveries.n > 0) rel = true; cur = {}; Object.keys(KINDS).forEach(k => { if (d[k]) cur[k] = d[k]; });
    const base = getBase(); const nb = Object.assign({}, base || {}); let rang = null;
    Object.keys(KINDS).forEach(k => { const c = cur[k]; if (!c) return; const lastMs = c.last ? new Date(c.last).getTime() : 0; if (base && lastMs > (base[k] || 0) && c.n > 0) rang = rang || k; nb[k] = Math.max(lastMs, (base && base[k]) || 0); });
    setBase(nb);
    if (rang) { beep(); notify(rang); lastRing = Date.now(); }
    else if (total() > 0 && prefs().repeat && Date.now() - lastRing > 120000 && !Object.keys(KINDS).some(k => (S.sub || S.route) === KINDS[k].route && !document.hidden)) { beep(); lastRing = Date.now(); }
    banner(); badges(); titleFlash();
  }
  function settings() {
    const p = prefs(); const nsup = 'Notification' in window;
    const m = modal(`<h2>🔔 ${T('تنبيهات الطلبات', 'Order alerts')}</h2>
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="s1" style="width:auto;min-height:0" ${p.sound ? 'checked' : ''}> 🔊 ${T('صوت عند وصول طلب جديد', 'Sound on new order')}</label>
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="s2" style="width:auto;min-height:0" ${p.repeat ? 'checked' : ''}> 🔁 ${T('كرّر الصوت كل دقيقتين حتى يُعالَج الطلب', 'Repeat every 2 minutes until handled')}</label>
      ${nsup ? `<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="s3" style="width:auto;min-height:0" ${p.notif && Notification.permission === 'granted' ? 'checked' : ''}> 🖥️ ${T('إشعار على الجهاز (حتى لو البرنامج في تبويب آخر)', 'Device notification (even if app is in another tab)')}</label>` : ''}
      <div class="mut" style="margin-top:8px;font-size:13px">${T('التنبيه يعمل طالما البرنامج مفتوح (حتى لو بالخلفية). اترك الصفحة مفتوحة على جهاز المحل. إذا أُغلق البرنامج تماماً أو انطفأت الشاشة قد لا يصلك تنبيه.', 'Alerts work while the app is open (even in the background). Keep it open on the shop device.')}</div>
      <div class="row" style="margin-top:12px"><button id="ts">🔊 ${T('تجربة الصوت', 'Test sound')}</button><button class="pri" id="sv">${t('save')}</button></div>`);
    m.querySelector('#ts').onclick = () => { const q = prefs(); savePrefs({ ...q, sound: true }); beep(); savePrefs(q); };
    m.querySelector('#sv').onclick = async () => {
      const np = { sound: m.querySelector('#s1').checked, repeat: m.querySelector('#s2').checked, notif: false }; const s3 = m.querySelector('#s3');
      if (s3 && s3.checked) { try { const r = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission(); np.notif = r === 'granted'; if (r !== 'granted') toast(T('لم يُسمح بالإشعارات من المتصفح', 'Notifications were blocked by the browser'), true); } catch { } }
      savePrefs(np); m.remove(); toast('✓ ' + t('saved'));
    };
  }
  function afterRender() {
    const nav = document.querySelector('nav.nav'); if (!nav || !S.ctx || !S.ctx.tenant_id) return;
    if (!document.getElementById('alset') && ['owner', 'manager', 'accountant', 'cashier', 'delivery'].includes(S.ctx.role)) {
      const pw = document.getElementById('pwc'); const a = document.createElement('a'); a.href = '#'; a.id = 'alset'; a.className = 'nl'; a.setAttribute('data-x', '1');
      a.innerHTML = `<span class="ic">🔔</span><span>${T('تنبيهات الطلبات', 'Order alerts')}</span>`; a.onclick = e => { e.preventDefault(); settings(); }; if (pw) nav.insertBefore(a, pw); else nav.appendChild(a);
    }
    banner(); badges();
  }
  setInterval(() => { if (!document.hidden) poll(); }, 30000);
  setInterval(() => { if (document.hidden) poll(); }, 90000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { lastPoll = 0; poll(); if (flash) { clearInterval(flash); flash = null; document.title = origTitle; } } });
  window.addEventListener('online', () => setTimeout(() => { lastPoll = 0; poll(); }, 1500));
  setTimeout(poll, 3500);
  return { poll, afterRender, settings, beep, counts: () => cur };
})();
