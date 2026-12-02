/* ====== أَبْصِر — إضافات الواجهة: فرز الجداول، زر الفاتورة العائم، ماسح الباركود المستمر، الفئات، الشعار ====== */
const EX = (() => {
  const L = (a, e) => tr(a, e);
  const roleIn = (...r) => !!(S.ctx && r.includes(S.ctx.role));

  /* ---------- فرز أي جدول بالضغط على عنوان العمود ---------- */
  const SORTS = {}; let mo = null, scanTimer = null;
  const AR_DIG = '٠١٢٣٤٥٦٧٨٩';
  const normTxt = s => String(s ?? '').replace(/[٠-٩]/g, d => AR_DIG.indexOf(d)).replace(/[‎‏‪-‮ ]/g, ' ').trim();
  const isDate = s => /^\d{4}-\d{2}-\d{2}/.test(s) || /^\d{1,2}\/\d{1,2}\/\d{4}/.test(s);
  const numOf = s => { const x = normTxt(s).replace(/\s/g, ''); const m = x.match(/^[-+]?(\d[\d,]*(\.\d+)?|\.\d+)/); return m ? parseFloat(m[0].replace(/,/g, '')) : NaN; };
  const headRow = tb => { for (const r of tb.rows) { if (r.querySelector('th') && !r.querySelector('td')) return r; } return null; };
  const dataRows = tb => [...tb.rows].filter(r => r.querySelector('td') && !r.closest('tfoot') && !r.querySelector('td[colspan]'));
  const cellTxt = (r, i) => { const c = r.cells[i]; return c ? normTxt(c.dataset.v ?? c.textContent) : ''; };
  const sigOf = (tb, ths) => (S.route || '') + '|' + ths.map(x => normTxt(x.textContent)).join('|');
  function applySort(tb, ths, st) {
    const rows = dataRows(tb); if (!rows.length) return;
    const vals = rows.map(r => cellTxt(r, st.i)); const nonEmpty = vals.filter(x => x !== '');
    const dates = nonEmpty.length > 0 && nonEmpty.every(isDate);
    const nums = !dates && nonEmpty.length > 0 && nonEmpty.every(x => !Number.isNaN(numOf(x)));
    const coll = new Intl.Collator(LANG === 'ar' ? 'ar' : LANG, { numeric: true, sensitivity: 'base' });
    const k = rows.map((r, idx) => ({ r, idx, v: vals[idx] }));
    k.sort((a, b) => {
      const ea = a.v === '', eb = b.v === ''; if (ea !== eb) return ea ? 1 : -1;
      let c = 0; if (dates) c = a.v < b.v ? -1 : a.v > b.v ? 1 : 0; else if (nums) c = numOf(a.v) - numOf(b.v); else c = coll.compare(a.v, b.v);
      return (c * (st.d === 'desc' ? -1 : 1)) || (a.idx - b.idx);
    });
    const byParent = new Map(); k.forEach(x => { const p = x.r.parentNode; if (!byParent.has(p)) byParent.set(p, []); byParent.get(p).push(x.r); });
    byParent.forEach((list, p) => { list.forEach(r => p.appendChild(r)); });
    ths.forEach((th, i) => { if (i === st.i) th.dataset.dir = st.d; else delete th.dataset.dir; });
  }
  function scan() {
    if (typeof S === 'undefined' || !S.ctx && !document.querySelector('.shell')) { fabSync(); return; }
    if (mo) mo.disconnect();
    try {
      document.querySelectorAll('#view table, .modal table').forEach(tb => {
        if (tb.classList.contains('dtb') || tb.closest('.docprev,[data-nosort],#print')) return;
        const hr = headRow(tb); if (!hr) return; const ths = [...hr.cells]; if (ths.some(c => c.colSpan > 1)) return;
        if (!dataRows(tb).length) return;
        ths.forEach(th => { if (normTxt(th.textContent)) th.dataset.s = '1'; });
        const st = SORTS[sigOf(tb, ths)]; if (st) applySort(tb, ths, st);
      });
      fabSync(); dockSync();
    } catch (e) { /* لا نكسر الصفحة بسبب الفرز */ }
    if (mo) mo.observe(document.body, { childList: true, subtree: true });
  }
  function onThClick(e) {
    const th = e.target.closest && e.target.closest('th[data-s]'); if (!th) return;
    const tb = th.closest('table'); const hr = headRow(tb); if (!hr) return; const ths = [...hr.cells]; const i = ths.indexOf(th); if (i < 0) return;
    const sg = sigOf(tb, ths); const prev = SORTS[sg]; const st = { i, d: prev && prev.i === i && prev.d === 'asc' ? 'desc' : 'asc' }; SORTS[sg] = st;
    if (mo) mo.disconnect(); try { applySort(tb, ths, st); } finally { if (mo) mo.observe(document.body, { childList: true, subtree: true }); }
  }

  /* ---------- زر "فاتورة جديدة" العائم ---------- */
  function fabSync() {
    const f = document.getElementById('fab'); const want = !!(typeof S !== 'undefined' && S.ctx && document.querySelector('.shell') && roleIn('owner', 'manager', 'accountant', 'cashier') && !isRO() && S.route !== 'sell' && S.ctx.tenant && !['delivery_company', 'generator'].includes(S.ctx.tenant.business_type));
    if (!want) { if (f) f.remove(); return; }
    if (f) return;
    const b = document.createElement('button'); b.id = 'fab'; b.className = 'fab'; b.type = 'button';
    b.innerHTML = `<span class="pl">＋</span><b>${h(L('فاتورة جديدة', 'New invoice'))}</b>`;
    b.onclick = newInvoice; document.body.appendChild(b);
  }
  async function newInvoice() {
    if (S.route === 'sell') {
      if (S.cart.length) { if (!(await confirmBox(L('فاتورة جديدة', 'New invoice'), L('سيتم تفريغ الفاتورة الحالية وبدء فاتورة جديدة. متابعة؟', 'The current invoice will be cleared. Continue?'), L('نعم، فاتورة جديدة', 'Yes, new invoice'), t('cancel')))) return; S.cart = []; S.pay = []; S.discount = 0; S.partyId = ''; S.payDirty = false; S.meta = { type: '' }; render(); }
      const sq = document.getElementById('sq'); if (sq) { sq.value = ''; sq.focus(); } window.scrollTo({ top: 0, behavior: 'smooth' }); return;
    }
    S.route = 'sell'; location.hash = 'sell'; render();
  }

  /* ---------- قارئ الباركود بالكاميرا (مستمر) ---------- */
  let zxPromise = null;
  function loadZX() {
    if (window.ZXing) return Promise.resolve(window.ZXing);
    if (zxPromise) return zxPromise;
    zxPromise = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js'; s.onload = () => window.ZXing ? res(window.ZXing) : rej(new Error('zx')); s.onerror = () => { zxPromise = null; rej(new Error('zx')); }; document.head.appendChild(s); });
    return zxPromise;
  }
  /* يبدأ القراءة المستمرة على عنصر video. يرجع دالة إيقاف. يرمي خطأ إذا فشل التشغيل */
  async function startScanner(video, onCode) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('nocam');
    let stopped = false, stream = null, reader = null;
    const stop = () => { stopped = true; try { stream && stream.getTracks().forEach(x => x.stop()); } catch {} try { reader && reader.reset(); } catch {} video.srcObject = null; };
    if ('BarcodeDetector' in window) {
      let det; try { det = new BarcodeDetector(); } catch { det = null; }
      if (det) {
        try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }); }
        catch { throw new Error('perm'); }
        video.srcObject = stream; try { await video.play(); } catch {}
        (async () => { while (!stopped) { try { if (video.readyState >= 2) { const r = await det.detect(video); if (r && r[0] && r[0].rawValue) onCode(r[0].rawValue); } } catch {} await new Promise(r => setTimeout(r, 140)); } })();
        return stop;
      }
    }
    let Z; try { Z = await loadZX(); } catch { throw new Error('nolib'); }
    reader = new Z.BrowserMultiFormatReader();
    try {
      await reader.decodeFromConstraints({ video: { facingMode: { ideal: 'environment' } }, audio: false }, video, (res) => { if (res && !stopped) { try { onCode(res.getText()); } catch {} } });
    } catch (e) { stop(); throw new Error(/denied|permission|NotAllowed/i.test(String(e && (e.name + e.message))) ? 'perm' : 'nolib'); }
    return stop;
  }
  const scanErr = e => { const m = String(e && e.message); return m === 'perm' ? L('لا يوجد إذن للكاميرا. اسمح للمتصفح باستخدامها من إعدادات الموقع', 'Camera permission denied. Allow it in the browser site settings') : m === 'nolib' ? L('تعذر تشغيل قارئ الكاميرا على هذا المتصفح. جرّب Chrome، أو استخدم قارئ باركود، أو اكتب الرقم', 'Camera scanner could not start in this browser. Try Chrome, a barcode reader, or type the code') : L('الكاميرا غير متاحة', 'Camera unavailable'); };
  const debounced = (cb) => { let last = '', lt = 0, any = 0; return code => { code = String(code || '').trim(); if (!code) return; if (document.querySelector('.modal')) return; const n = Date.now(); if (n - any < 350) return; if (code === last && n - lt < 1800) { lt = n; return; } last = code; lt = n; any = n; cb(code); }; };

  /* إضافة باركود إلى سلة نقطة البيع. يرجع اسم الصنف أو null */
  function posAdd(code) {
    code = String(code).trim(); if (!S.products) return null;
    for (const p of S.products) { const u = p.product_units.find(x => x.barcode === code && x.is_active); if (u) { addToCart(p, u); return p.name; } }
    return null;
  }
  let dockStop = null, dockCount = 0;
  function closeDock() { if (dockStop) { try { dockStop(); } catch {} dockStop = null; } const d = document.getElementById('scandock'); if (d) d.remove(); document.body.classList.remove('dockon'); }
  function dockSync() { if (document.getElementById('scandock') && !document.getElementById('sq')) closeDock(); }
  async function posDock() {
    if (document.getElementById('scandock')) return closeDock();
    dockCount = 0;
    const d = document.createElement('div'); d.id = 'scandock';
    d.innerHTML = `<video playsinline muted></video><div class="si"><b id="sdt">${h(L('وجّه الكاميرا نحو الباركود — يُضاف تلقائياً', 'Point at a barcode — added automatically'))}</b><span id="sdl" class="mut"></span><span id="sdc" class="tag ok">0</span><button type="button" id="sdx">✕ ${h(t('close'))}</button></div>`;
    document.body.appendChild(d); document.body.classList.add('dockon');
    d.querySelector('#sdx').onclick = closeDock;
    const say = (txt, ok) => { const e = d.querySelector('#sdt'); if (!e) return; e.textContent = txt; e.className = ok ? 'ok' : 'bad'; d.classList.remove('flash', 'flashbad'); void d.offsetWidth; d.classList.add(ok ? 'flash' : 'flashbad'); };
    try {
      dockStop = await startScanner(d.querySelector('video'), debounced(code => {
        const nm = posAdd(code);
        if (nm) { dockCount++; d.querySelector('#sdc').textContent = dockCount; say('✓ ' + nm, true); }
        else { say('✕ ' + L('باركود غير موجود', 'Not found') + ': ' + code, false); try { navigator.vibrate && navigator.vibrate([80, 60, 80]); } catch {} }
      }));
    } catch (e) { closeDock(); toast(scanErr(e), true); }
  }
  /* قراءة باركود واحد ثم الإغلاق (لنموذج الصنف) */
  async function scanOnce(cb) {
    const m = modal(`<h3>📷 ${h(L('وجّه الكاميرا نحو الباركود', 'Point the camera at the barcode'))}</h3><video playsinline muted style="width:100%;border-radius:12px;background:#000;max-height:50vh"></video><button type="button" id="cl" style="width:100%;margin-top:8px">${h(t('close'))}</button>`);
    let stop = null; let done = false; const fin = () => { done = true; if (stop) { try { stop(); } catch {} } m.remove(); };
    m.querySelector('#cl').onclick = fin; m.addEventListener('click', e => { if (e.target === m) fin(); });
    try { stop = await startScanner(m.querySelector('video'), code => { if (done) return; code = String(code || '').trim(); if (!code) return; beep(); fin(); cb(code); }); if (done) { stop(); } }
    catch (e) { fin(); toast(scanErr(e), true); }
  }

  /* ماسك الباركود الكيبوردي (قارئ USB/بلوتوث) حتى لو ما كان حقل البحث مفتوحاً */
  let kb = '', kbT = 0;
  function onKey(e) {
    if (typeof S === 'undefined' || S.route !== 'sell' || !document.getElementById('sq') || document.querySelector('.modal')) return;
    const a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return; if (e.ctrlKey || e.metaKey || e.altKey) return;
    const n = Date.now();
    if (e.key === 'Enter') { if (kb.length >= 4) { const nm = posAdd(kb); if (!nm) toast(L('الباركود غير موجود', 'Barcode not found') + ': ' + kb, true); e.preventDefault(); } kb = ''; return; }
    if (e.key.length === 1) { if (n - kbT > 120) kb = ''; kb += e.key; kbT = n; }
  }

  /* ---------- الفئات ---------- */
  async function loadCats(force) {
    if (S.cats && !force) return S.cats;
    try { S.cats = (await cq('cats', () => sb.from('categories').select('id,name,sort_no,is_active').eq('is_active', true).order('sort_no').order('name'))) || []; }
    catch { S.cats = S.cats || []; }
    try {
      const pl = await pendList(); if (pl.length) {
        let c = S.cats.slice();
        pl.forEach(it => {
          if (it.kind !== 'rpc' || it.fn !== 'save_category') return; const a = it.args || {};
          if (it.temp && !a.p_id) { if (!c.some(x => String(x.name).toLowerCase() === String(a.p_name).toLowerCase())) c.push({ id: it.temp.id, name: a.p_name, sort_no: 9999, is_active: true, _pending: true }); }
          else if (a.p_id) { if (a.p_active === false) c = c.filter(x => x.id !== a.p_id); else c = c.map(x => x.id === a.p_id ? { ...x, name: a.p_name || x.name } : x); }
        });
        S.cats = c;
      }
    } catch {}
    return S.cats;
  }
  const catName = id => { const c = (S.cats || []).find(x => x.id === id); return c ? c.name : ''; };
  async function maybeSeedCats() {
    if (!roleIn('owner', 'manager') || isRO() || isOff()) return;
    const k = 'absir_catseed_' + (S.ctx.tenant_id || ''); let done = false; try { done = !!localStorage.getItem(k); } catch {}
    if (done) return; const c = await loadCats(true); if (c.length) { try { localStorage.setItem(k, '1'); } catch {} return; }
    try { await rpc('seed_categories'); try { localStorage.setItem(k, '1'); } catch {} await loadCats(true); if (S.cats.length) toast(L('أُضيفت فئات مناسبة لنوع مشروعك. يمكنك تعديلها من زر "الفئات"', 'Categories for your business type were added. Edit them from the Categories button'), 'w'); } catch {}
  }
  function catsManager(after) {
    const m = modal(`<h2>🗂 ${h(L('فئات الأصناف', 'Product categories'))}</h2><div id="cl"></div>
     <div class="row" style="margin-top:10px"><input id="cn" placeholder="${h(L('اسم فئة جديدة (مثال: خضار)', 'New category name'))}" maxlength="60"><button class="pri auto" id="ca">+ ${h(t('add'))}</button></div>
     <div class="row" style="margin-top:8px"><button id="cs">✨ ${h(L('اقتراح فئات حسب نوع مشروعي', 'Suggest categories for my business'))}</button></div>
     <button id="cx" style="width:100%;margin-top:10px">${h(t('close'))}</button>`);
    const draw = async () => { await loadCats(true); m.querySelector('#cl').innerHTML = S.cats.map(c => `<div class="row" style="flex-wrap:nowrap;margin-bottom:6px"><input data-ci="${c.id}" value="${h(c.name)}" maxlength="60"><button class="auto" data-cs="${c.id}">💾</button><button class="auto bad" data-cd="${c.id}" title="${h(L('إخفاء', 'Hide'))}">✕</button></div>`).join('') || `<p class="mut">${h(t('none'))}</p>`;
      m.querySelectorAll('[data-cs]').forEach(b => b.onclick = async () => { try { await rpc('save_category', { p_name: m.querySelector(`[data-ci="${b.dataset.cs}"]`).value.trim(), p_id: b.dataset.cs, p_active: true }); toast('✓'); await draw(); if (after) after(); } catch {} });
      m.querySelectorAll('[data-cd]').forEach(b => b.onclick = async () => { const nm = m.querySelector(`[data-ci="${b.dataset.cd}"]`).value.trim(); if (!(await confirmBox(L('إخفاء الفئة', 'Hide category'), L('إخفاء الفئة لا يحذف أصنافها. متابعة؟', 'Hiding a category does not delete its products. Continue?'), L('إخفاء', 'Hide'), t('cancel')))) return; try { await rpc('save_category', { p_name: nm, p_id: b.dataset.cd, p_active: false }); await draw(); if (after) after(); } catch {} }); };
    draw();
    m.querySelector('#ca').onclick = async () => { const n = val(m, '#cn').trim(); if (!n) return; try { await rpc('save_category', { p_name: n }); m.querySelector('#cn').value = ''; await draw(); if (after) after(); } catch {} };
    m.querySelector('#cs').onclick = async () => { try { await rpc('seed_categories'); await draw(); if (after) after(); toast('✓'); } catch {} };
    m.querySelector('#cx').onclick = () => m.remove();
  }
  const catSelect = (id, sel) => `<select id="${id}"><option value="">${h(L('— بدون فئة —', '— No category —'))}</option>${(S.cats || []).map(c => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${h(c.name)}</option>`).join('')}</select>`;

  /* حقل الباركود في نموذج الصنف: تلقائي / يدوي / كاميرا */
  const barcodeBlock = () => `<label>${h(t('barcode'))}</label>
   <select id="bcm"><option value="auto">⚙️ ${h(L('توليد باركود تلقائي', 'Auto-generate'))}</option><option value="manual">⌨️ ${h(L('إدخال يدوي / قارئ باركود', 'Type / hardware scanner'))}</option><option value="cam">📷 ${h(L('مسح بالكاميرا', 'Scan with camera'))}</option></select>
   <div id="bcw" style="display:none;margin-top:6px"><div class="row" style="flex-wrap:nowrap"><input id="bc" inputmode="numeric" dir="ltr" placeholder="${h(L('رقم الباركود', 'Barcode'))}"><button type="button" class="auto" id="bcs">📷</button></div></div>
   <small class="mut" id="bcn">${h(t('barcode_note'))}</small>`;
  function bindBarcode(m) {
    const sel = m.querySelector('#bcm'), w = m.querySelector('#bcw'), n = m.querySelector('#bcn'), inp = m.querySelector('#bc');
    const upd = () => { w.style.display = sel.value === 'auto' ? 'none' : ''; n.style.display = sel.value === 'auto' ? '' : 'none'; if (sel.value === 'auto') inp.value = ''; };
    const cam = () => scanOnce(code => { inp.value = code; });
    sel.onchange = () => { upd(); if (sel.value === 'cam' && !inp.value) cam(); }; m.querySelector('#bcs').onclick = cam; upd();
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); });
  }

  /* ---------- رصيد العميل / المورد: نص واضح ---------- */
  /* balance: موجب = العميل مدين لنا، سالب = نحن مدينون له */
  function custBal(b) { b = Number(b) || 0; if (Math.abs(b) < 1e-9) return { txt: L('لا رصيد', 'No balance'), cls: '', amt: 0 }; return b > 0 ? { txt: L('رصيد على العميل', 'Customer owes you'), cls: 'bad', amt: b } : { txt: L('رصيد للعميل', 'You owe customer'), cls: 'ok', amt: -b }; }
  function supBal(b) { b = Number(b) || 0; if (Math.abs(b) < 1e-9) return { txt: L('لا رصيد', 'No balance'), cls: '', amt: 0 }; return b < 0 ? { txt: L('رصيد للمورد (علينا له)', 'You owe supplier'), cls: 'bad', amt: -b } : { txt: L('دفعة مقدّمة للمورد (له عندنا)', 'Prepaid to supplier'), cls: 'ok', amt: b }; }
  const balCell = (kind, b) => { const x = kind === 'sup' ? supBal(b) : custBal(b); return x.amt ? `${money(x.amt)} <small class="${x.cls}" style="display:block">${h(x.txt)}</small>` : `<small class="mut">${h(x.txt)}</small>`; };

  function partyBalHtml(p, b) { const x = (p.is_supplier && !p.is_customer) ? supBal(b) : custBal(b); return x.amt ? `${h(x.txt)}: <b class="${x.cls === 'bad' ? 'neg' : ''}">${money(x.amt)} ${h(cur())}</b>` : `${h(t('balance'))}: <b>${money(0)} ${h(cur())}</b>`; }
  function pickCategory(p, done) {
    if (!p) return;
    const m = modal(`<h3>🗂 ${h(p.name)}</h3><label>${h(L('الفئة', 'Category'))}</label>${catSelect('cs', p.category_id)}<div class="row" style="margin-top:12px"><button class="pri" id="sv">${h(t('save'))}</button><button id="cx">${h(t('cancel'))}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { try { await rpc('set_product_category', { p_product: p.id, p_category: val(m, '#cs') || null }); p.category_id = val(m, '#cs') || null; m.remove(); if (done) done(); } catch {} };
  }
  /* ---------- شعار المحل ---------- */
  function logoSrc() { return (S.logoData) || LOGO; }
  async function loadShopLogo() {
    S.logoData = null; if (!S.ctx || !S.ctx.tenant_id) return;
    const key = okey('logo');
    try {
      let path = S.ctx.tenant && S.ctx.tenant.logo_path;
      if (path === undefined && !isOff()) { const { data } = await sb.from('tenants').select('logo_path').eq('id', S.ctx.tenant_id).single(); path = data ? data.logo_path : null; if (S.ctx.tenant) S.ctx.tenant.logo_path = path; }
      const cached = await Off.get(key);
      if (!path) { if (!isOff()) Off.set(key, null); S.logoData = (isOff() && cached && cached.d) || null; applyLogo(); return; }
      if (cached && cached.p === path && cached.d) { S.logoData = cached.d; applyLogo(); return; }
      if (isOff()) { S.logoData = cached && cached.d || null; applyLogo(); return; }
      const r = await fetch(imgUrl(path)); if (!r.ok) throw new Error('logo'); const bl = await r.blob();
      const d = await new Promise(res => { const f = new FileReader(); f.onload = () => res(f.result); f.readAsDataURL(bl); });
      S.logoData = d; Off.set(key, { p: path, d }); applyLogo();
    } catch { applyLogo(); }
  }
  function topbrandHtml() {
    const own = S.logoData; const nm = S.ctx && S.ctx.tenant ? S.ctx.tenant.name : '';
    return own ? `<img class="lg" src="${own}" alt="" style="width:34px;height:34px;object-fit:contain;border-radius:8px"><b>${h(nm)}</b><span>${h(CFG.APP_NAME)}</span>`
      : `${lgImg('lg', 30)}<b>${h(CFG.APP_NAME)}</b><span>${h(nm)}</span>`;
  }
  function applyLogo() { const el = document.querySelector('.topbrand'); if (el) el.innerHTML = topbrandHtml(); }
  async function uploadLogo(file) {
    const bmp = await createImageBitmap(file); const r = Math.min(1, 320 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(bmp.width * r)); c.height = Math.max(1, Math.round(bmp.height * r));
    const g = c.getContext('2d'); g.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise(res => c.toBlob(res, 'image/png'));
    if (!blob || blob.size > 600 * 1024) throw new Error(L('الصورة كبيرة. اختر شعاراً أبسط', 'Image too large'));
    const path = `${S.ctx.tenant_id}/logo-${Date.now()}.png`;
    const { error } = await sb.storage.from('product-images').upload(path, blob, { contentType: 'image/png' });
    if (error) throw error;
    await rpc('set_shop_logo', { p_path: path });
    S.ctx.tenant.logo_path = path; await loadShopLogo(); return path;
  }
  function nameCard(v) {
    const c = document.createElement('div'); c.className = 'card'; c.style.marginTop = '12px';
    c.innerHTML = `<h3>🏷️ ${h(L('اسم المحل', 'Shop name'))}</h3><p class="mut">${h(L('يظهر على الفواتير والكشوفات وصفحات عملائك.', 'Shown on invoices, statements and your customers\' pages.'))}</p><input id="snm" maxlength="80" value="${h((S.ctx.tenant && S.ctx.tenant.name) || '')}"><button class="pri" id="snb" style="margin-top:8px">${h(L('حفظ الاسم', 'Save name'))}</button>`;
    v.appendChild(c);
    c.querySelector('#snb').onclick = async () => { const n = c.querySelector('#snm').value.trim(); if (n.length < 2) return toast(L('اكتب اسم المحل', 'Enter the shop name'), true); try { await rpc('set_shop_name', { p_name: n }); if (S.ctx.tenant) S.ctx.tenant.name = n; toast('✓ ' + L('تم حفظ الاسم', 'Name saved')); } catch { } };
  }
  function logoCard(v) {
    const own = !!(S.ctx.tenant && S.ctx.tenant.logo_path);
    const c = document.createElement('div'); c.className = 'card'; c.style.marginTop = '12px';
    c.innerHTML = `<h3>🖼 ${h(L('شعار المحل', 'Shop logo'))}</h3><p class="mut">${h(L('يظهر شعارك في الفواتير وكشوف الحساب وصفحة عملائك ومتجرك الإلكتروني.', 'Your logo appears on invoices, statements, your customers\' page and online store.'))}</p>
     <div class="row" style="align-items:center"><img id="lgp" src="${logoSrc()}" alt="" style="width:72px;height:72px;object-fit:contain;border-radius:14px;background:#fff;border:1px solid var(--line);padding:4px"><input id="lgf" type="file" accept="image/*" style="flex:1;min-width:0">${own ? `<button class="auto bad" id="lgd">${h(L('إزالة', 'Remove'))}</button>` : ''}</div>`;
    v.appendChild(c);
    c.querySelector('#lgf').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { await uploadLogo(f); c.querySelector('#lgp').src = logoSrc(); toast('✓ ' + t('saved')); setTimeout(() => viewSettings($app.querySelector('#view')), 300); } catch (x) { toast((x && x.message) || String(x), true); } };
    const d = c.querySelector('#lgd'); if (d) d.onclick = async () => { try { await rpc('set_shop_logo', { p_path: null }); S.ctx.tenant.logo_path = null; await Off.set(okey('logo'), null); S.logoData = null; applyLogo(); toast('✓'); viewSettings($app.querySelector('#view')); } catch {} };
  }

  /* ---------- تهيئة ---------- */
  function init() {
    document.addEventListener('click', onThClick, true);
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('#nwi'); if (b) newInvoice(); });
    mo = new MutationObserver(() => { clearTimeout(scanTimer); scanTimer = setTimeout(scan, 40); });
    mo.observe(document.body, { childList: true, subtree: true });
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch {}
  }
  return { nameCard, init, loadCats, catName, maybeSeedCats, catsManager, catSelect, barcodeBlock, bindBarcode, posDock, closeDock, posAdd, scanOnce, custBal, supBal, balCell, partyBalHtml, pickCategory, loadShopLogo, topbrandHtml, logoSrc, logoCard, newInvoice, roleIn };
})();
