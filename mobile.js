/* الجوالات والملابس: تتبع IMEI والضمان، تذاكر الصيانة، موديل بمقاسات وألوان */
const MB = (() => {
  const T = PP.T;
  const ymd = d => d.toLocaleDateString('en-CA');
  const canWrite = () => ['owner', 'manager', 'accountant', 'cashier'].includes(S.ctx && S.ctx.role) && !isRO();
  const isMgr = () => ['owner', 'manager'].includes(S.ctx && S.ctx.role);
const needNet = () => (S.offline || !navigator.onLine);
  const offMsg = () => `<div class="card"><div class="warnx">📴 ${T('هذه الشاشة تحتاج اتصالاً بالإنترنت. ستعمل تلقائياً عند عودته.', 'This page needs internet. It will work when you are back online.', 'Halaman ini perlukan internet.')}</div></div>`;
  const stt = () => (S.mbF || (S.mbF = { tab: 'lookup', jf: '', jq: '' }));

  /* ---------- تتبع الأرقام: الإعداد ---------- */
  async function loadCfg(force) {
    if (S.serCfg && !force) return S.serCfg;
    const ck = okey('sercfg');
    try { const q0 = S.quiet; S.quiet = true; try { const r = await rpc('serial_cfg_list'); S.serCfg = {}; (r || []).forEach(x => { S.serCfg[x.product_id] = x; }); try { localStorage.setItem(ck, JSON.stringify(S.serCfg)); } catch { } } finally { S.quiet = q0; } }
    catch { if (!S.serCfg) { try { S.serCfg = JSON.parse(localStorage.getItem(ck) || '{}'); } catch { S.serCfg = {}; } } }
    return S.serCfg;
  }
  const tracked = id => !!(S.serCfg && S.serCfg[id]);

  /* ---------- نقطة البيع ---------- */
  function line(l, i) {
    if (!tracked(l.p.id)) return '';
    const n = Math.max(0, Math.floor(Number(l.qty) || 0) * Math.max(1, 1)); l.sn = l.sn || [];
    const f = Number(l.u.factor) || 1; const cnt = Math.floor(Number(l.qty) * f + 1e-9);
    let o = `<div class="card" style="background:var(--bg);padding:8px;margin-top:6px"><b style="font-size:13px">📟 ${T('رقم الجهاز (IMEI / سيريال)', 'Device number (IMEI / serial)', 'No. peranti (IMEI)')}</b>`;
    for (let k = 0; k < Math.min(cnt, 20); k++) o += `<input data-sn="${i}:${k}" value="${h(l.sn[k] || '')}" dir="ltr" inputmode="numeric" placeholder="${k + 1}" autocomplete="off" style="margin-top:4px">`;
    if (cnt > 20) o += `<div class="warnx">${T('الحد 20 جهازاً في الفاتورة الواحدة', 'Max 20 devices per invoice', 'Maks 20 peranti')}</div>`;
    return o + '</div>';
  }
  function bind(c) {
    c.querySelectorAll('[data-sn]').forEach(inp => inp.oninput = () => { const [i, k] = inp.dataset.sn.split(':').map(Number); const l = S.cart[i]; if (!l) return; l.sn = l.sn || []; l.sn[k] = inp.value; });
  }
  const norm = s => String(s || '').replace(/\s+/g, '').toUpperCase();
  /* قبل البيع: يتحقق ويعيد قائمة الأرقام أو null لو فشل. reg = هل يسجّل الجديد */
  async function beforeSale() {
    const items = []; let reg = false; const lines = S.cart.filter(l => tracked(l.p.id));
    if (!lines.length) return { items: [], reg: false };
    if (S.offline || !navigator.onLine) { toast(T('بيع الأجهزة المرقّمة يحتاج اتصالاً بالإنترنت', 'Selling tracked devices needs internet', 'Jualan peranti perlu internet'), true); return null; }
    const seen = new Set(); const byProd = {};
    for (const l of lines) {
      const cnt = Math.floor(Number(l.qty) * (Number(l.u.factor) || 1) + 1e-9);
      if (Math.abs(Number(l.qty) * (Number(l.u.factor) || 1) - cnt) > 1e-9) { toast(T('كمية الأجهزة يجب أن تكون عدداً صحيحاً', 'Device quantity must be a whole number', 'Kuantiti mesti nombor bulat'), true); return null; }
      const sn = (l.sn || []).slice(0, cnt).map(norm);
      if (sn.length < cnt || sn.some(x => !x)) { toast(T('اكتب رقم كل جهاز: ', 'Enter every device number: ', 'Masukkan semua no: ') + l.p.name, true); return null; }
      for (const x of sn) { if (x.length < 3) { toast(T('رقم غير صالح: ', 'Invalid number: ', 'No tidak sah: ') + x, true); return null; } if (seen.has(x)) { toast(T('رقم مكرر: ', 'Duplicate: ', 'Pendua: ') + x, true); return null; } seen.add(x); }
      (byProd[l.p.id] = byProd[l.p.id] || { p: l.p, sn: [] }).sn.push(...sn);
    }
    for (const g of Object.values(byProd)) {
      const chk = await rpc('serial_check', { p_product: g.p.id, p_serials: g.sn });
      const bad = (chk || []).filter(x => !x.ok);
      const unk = bad.filter(x => x.reason === 'غير مسجّل'); const other = bad.filter(x => x.reason !== 'غير مسجّل');
      if (other.length) { toast(`${other[0].serial}: ${other[0].reason}`, true); return null; }
      if (unk.length) {
        if (!isMgr()) { toast(T('الرقم غير مسجّل في المخزن: ', 'Number not registered: ', 'No tidak berdaftar: ') + unk[0].serial + ' — ' + T('اطلب من المدير تسجيله', 'ask the manager to register it', 'minta pengurus daftar'), true); return null; }
        if (!(await confirmBox(T('رقم غير مسجّل', 'Unregistered number', 'No tidak berdaftar'), T('هذا الرقم غير مسجّل في المخزن: ', 'Not in stock list: ', 'Tiada dalam senarai: ') + unk.map(x => x.serial).join('، ') + '\n' + T('تسجيله وبيعه الآن؟', 'Register and sell now?', 'Daftar dan jual?'), T('نعم، سجّل وبِع', 'Yes', 'Ya')))) return null;
        reg = true;
      }
      g.sn.forEach(s => items.push({ product_id: g.p.id, serial: s, name: g.p.name }));
    }
    return { items, reg };
  }
  async function afterSale(invId, pre, inv) {
    if (!pre || !pre.items.length) return;
    try {
      await rpc('serial_sell', { p_invoice: invId, p_items: pre.items.map(x => ({ product_id: x.product_id, serial: x.serial })), p_register: pre.reg });
      const cfg = S.serCfg || {};
      inv.serials = pre.items.map(x => { const w = (cfg[x.product_id] || {}).warranty_months || 0; return { name: x.name, serial: x.serial, months: w }; });
      S.serCfg = null; loadCfg(true);
    } catch (e) { toast(T('تم البيع لكن تعذّر ربط أرقام الأجهزة. سجّلها يدوياً من شاشة الأجهزة: ', 'Sale saved but device numbers failed. ', 'Jualan disimpan tetapi no gagal. ') + ((e && e.message) || '') + ' — ' + pre.items.map(x => x.serial).join(', '), true); }
  }
  const serialsText = inv => (inv && inv.serials && inv.serials.length) ? '\n' + inv.serials.map(x => `📟 ${x.name}: ${x.serial}${x.months ? ' — ' + T('ضمان', 'warranty', 'jaminan') + ' ' + x.months + ' ' + T('شهر', 'mo', 'bln') : ''}`).join('\n') : '';

  /* ---------- شاشة الأجهزة ---------- */
  async function viewDevices(v) {
    if (needNet()) { v.innerHTML = `<h2>📟 ${T('الأجهزة', 'Devices', 'Peranti')}</h2>` + offMsg(); return; }
    const s = stt(); await Promise.all([loadProducts(true), loadCfg(true)]);
    v.innerHTML = `<h2>📟 ${T('الأجهزة', 'Devices', 'Peranti')}</h2>
     <div class="row" style="margin-bottom:10px"><button class="auto ${s.tab === 'lookup' ? 'pri' : ''}" data-tb="lookup">🔎 ${T('بحث بالرقم', 'Look up', 'Cari')}</button>${isMgr() ? `<button class="auto ${s.tab === 'reg' ? 'pri' : ''}" data-tb="reg">＋ ${T('تسجيل أجهزة', 'Register', 'Daftar')}</button><button class="auto ${s.tab === 'cfg' ? 'pri' : ''}" data-tb="cfg">⚙️ ${T('الأصناف المرقّمة', 'Tracked items', 'Item')}</button>` : ''}</div><div id="db"></div>`;
    v.querySelectorAll('[data-tb]').forEach(b => b.onclick = () => { s.tab = b.dataset.tb; viewDevices(v); });
    const box = v.querySelector('#db');
    if (s.tab === 'reg' && isMgr()) return reg(box, v); if (s.tab === 'cfg' && isMgr()) return cfgTab(box, v); return lookup(box);
  }
  function lookup(box) {
    box.innerHTML = `<div class="row"><input id="q" placeholder="${T('اكتب آخر 4+ خانات من IMEI / السيريال', 'Last 4+ characters of IMEI / serial', '4+ aksara terakhir')}" dir="ltr" inputmode="numeric"><button class="auto pri" id="go">${t('search')}</button></div><div id="res" style="margin-top:10px"></div>`;
    const go = async () => { const q = val(box, '#q').trim(); if (q.length < 4) return toast(T('اكتب 4 خانات على الأقل', 'At least 4 characters', 'Sekurang-kurangnya 4'), true);
      try { const r = await rpc('serial_lookup', { p_q: q }); box.querySelector('#res').innerHTML = r.map(x => `<div class="card" style="margin:0 0 8px;padding:10px"><div class="row" style="flex-wrap:nowrap;justify-content:space-between"><b dir="ltr">${h(x.serial)}</b><span class="tag ${x.status === 'in_stock' ? 'ok' : ''}">${x.status === 'in_stock' ? T('في المخزن', 'In stock', 'Dalam stok') : T('مباع', 'Sold', 'Dijual')}</span></div><div>${h(x.product)}</div>
        ${x.status === 'sold' ? `<div class="mut">${T('فاتورة', 'Invoice', 'Invois')} #${h(x.invoice_no)} · ${h(x.sold_at)}${x.customer ? ' · ' + h(x.customer) : ''}${x.phone ? ` · <span dir="ltr">${h(x.phone)}</span>` : ''}</div>${x.warranty_until ? `<div class="${x.warranty_active ? 'ok' : 'bad'}"><b>${x.warranty_active ? '✔ ' + T('الضمان ساري حتى', 'Under warranty until', 'Jaminan sehingga') : '✖ ' + T('انتهى الضمان في', 'Warranty ended', 'Jaminan tamat')} ${h(x.warranty_until)}</b></div>` : `<div class="mut">${T('بلا ضمان', 'No warranty', 'Tiada jaminan')}</div>`}` : ''}
        <div class="mut" style="font-size:12px;margin-top:4px">${(x.log || []).map(g => `${h(g.at)} ${h(({ add: T('أُضيف', 'added', 'ditambah'), sold: T('بيع', 'sold', 'dijual'), return: T('رجع للمخزن', 'returned', 'dipulangkan') })[g.action] || g.action)}${g.detail ? ' (' + h(g.detail) + ')' : ''}`).join(' → ')}</div></div>`).join('') || `<div class="card mut">${T('لا يوجد جهاز بهذا الرقم', 'No device with this number', 'Tiada peranti')}</div>`; } catch { } };
    box.querySelector('#go').onclick = go; box.querySelector('#q').onkeydown = e => { if (e.key === 'Enter') go(); };
  }
  function reg(box, v) {
    const items = S.products.filter(p => tracked(p.id));
    if (!items.length) { box.innerHTML = `<div class="card mut">${T('لا توجد أصناف مرقّمة. فعّل التتبع لصنف من تبويب «الأصناف المرقّمة» أولاً.', 'No tracked items. Enable tracking first.', 'Tiada item. Aktifkan penjejakan dahulu.')}</div>`; return; }
    box.innerHTML = `<div class="card"><label>${T('الصنف', 'Item', 'Item')}</label><select id="pp">${items.map(p => `<option value="${p.id}">${h(p.name)} — ${T('المخزن', 'stock', 'stok')} ${+p.qty_on_hand} / ${T('مسجّل', 'registered', 'berdaftar')} ${tracked(p.id) ? S.serCfg[p.id].in_stock : 0}</option>`).join('')}</select>
      <label>${T('الأرقام (رقم في كل سطر أو افصلها بفاصلة. المسافات داخل الرقم تُتجاهل)', 'Numbers (one per line)', 'No. (satu setiap baris)')}</label><textarea id="sn" rows="8" dir="ltr" style="font-family:monospace"></textarea>
      <div class="mut" id="cn" style="margin-top:4px"></div><div class="mut" style="font-size:12px;margin-top:4px">${T('تسجيل الأرقام لا يغيّر كمية المخزون. الكمية تأتي من فاتورة الشراء.', 'Registering numbers does not change stock quantity.', 'Pendaftaran tidak mengubah kuantiti.')}</div>
      <button class="pri" id="sv" style="width:100%;margin-top:10px">${t('save')}</button></div>`;
    const parse = () => val(box, '#sn').split(/[\n,;،]+/).map(norm).filter(Boolean);
    box.querySelector('#sn').oninput = () => { box.querySelector('#cn').textContent = T('عدد الأرقام: ', 'Count: ', 'Bilangan: ') + parse().length; };
    box.querySelector('#sv').onclick = async () => { const a = parse(); if (!a.length) return toast(T('اكتب رقماً واحداً على الأقل', 'Enter at least one', 'Masukkan sekurang-kurangnya satu'), true);
      try { const r = await rpc('serial_add', { p_product: val(box, '#pp'), p_serials: a, p_note: null }); toast(`✓ ${r.added} ${T('جهاز. المسجّل بالمخزن', 'added. In stock', 'ditambah. Dalam stok')}: ${r.in_stock} / ${+r.qty_on_hand}`); await loadCfg(true); viewDevices(v); } catch { } };
  }
  function cfgTab(box, v) {
    const items = S.products.filter(p => tracked(p.id));
    box.innerHTML = `<div class="card"><b>${T('تفعيل التتبع لصنف', 'Enable tracking', 'Aktifkan penjejakan')}</b><label>${T('الصنف', 'Item', 'Item')}</label><select id="pp">${S.products.filter(p => !tracked(p.id)).map(p => `<option value="${p.id}">${h(p.name)}</option>`).join('')}</select>
      <label>${T('مدة الضمان (شهور، 0 = بلا ضمان)', 'Warranty (months, 0 = none)', 'Jaminan (bulan)')}</label><input id="wm" type="number" min="0" max="120" value="12" style="width:100px"><button class="pri" id="en" style="margin-top:10px;width:100%">${T('تفعيل', 'Enable', 'Aktifkan')}</button></div>
      <div class="card"><b>${T('الأصناف المرقّمة', 'Tracked items', 'Item dijejak')}</b>${items.map(p => `<div class="row" style="flex-wrap:nowrap;align-items:center;justify-content:space-between;margin-top:8px"><div>${h(p.name)}<div class="mut" style="font-size:12px">${T('ضمان', 'Warranty', 'Jaminan')} ${S.serCfg[p.id].warranty_months} ${T('شهر', 'mo', 'bln')} · ${T('مسجّل', 'registered', 'berdaftar')} ${S.serCfg[p.id].in_stock}</div></div><div class="row" style="flex-wrap:nowrap"><button class="auto" data-ls="${p.id}">${T('الأرقام', 'Numbers', 'No.')}</button><button class="auto" data-ed="${p.id}">✏️</button></div></div>`).join('') || `<div class="mut">${t('none')}</div>`}</div>`;
    const en = box.querySelector('#en'); en.onclick = async () => { const id = val(box, '#pp'); if (!id) return; try { await rpc('serial_cfg_set', { p_product: id, p_track: true, p_warranty: Number(val(box, '#wm')) || 0 }); toast('✓'); await loadCfg(true); viewDevices(v); } catch { } };
    box.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => { const id = b.dataset.ed; const m = modal(`<h2>✏️ ${h((S.products.find(p => p.id === id) || {}).name || '')}</h2><label>${T('مدة الضمان (شهور)', 'Warranty (months)', 'Jaminan (bulan)')}</label><input id="wm" type="number" min="0" max="120" value="${S.serCfg[id].warranty_months}"><div class="row" style="margin-top:12px"><button class="pri" id="sv">${t('save')}</button><button class="bad" id="off">${T('إيقاف التتبع', 'Stop tracking', 'Henti')}</button><button id="cx">${t('cancel')}</button></div>`);
      m.querySelector('#cx').onclick = () => m.remove();
      m.querySelector('#sv').onclick = async () => { try { await rpc('serial_cfg_set', { p_product: id, p_track: true, p_warranty: Number(val(m, '#wm')) || 0 }); m.remove(); await loadCfg(true); viewDevices(v); } catch { } };
      m.querySelector('#off').onclick = async () => { try { await rpc('serial_cfg_set', { p_product: id, p_track: false, p_warranty: 0 }); m.remove(); await loadCfg(true); viewDevices(v); } catch { } }; });
    box.querySelectorAll('[data-ls]').forEach(b => b.onclick = async () => { try { const r = await rpc('serial_list', { p_product: b.dataset.ls, p_status: 'in_stock' }); const m = modal(`<h2>📟 ${h((S.products.find(p => p.id === b.dataset.ls) || {}).name || '')} (${r.length})</h2><div style="max-height:55vh;overflow:auto" dir="ltr">${r.map(x => `<div>${h(x.serial)} <small class="mut">${h(x.added_at)}</small></div>`).join('') || '—'}</div><button id="cx" style="margin-top:10px">${t('close')}</button>`); m.querySelector('#cx').onclick = () => m.remove(); } catch { } });
  }

  /* ---------- الصيانة ---------- */
  const JS = { received: ['استُلم', 'Received', 'Diterima'], diagnosing: ['قيد الفحص', 'Diagnosing', 'Pemeriksaan'], waiting_part: ['بانتظار قطعة', 'Waiting part', 'Tunggu alat ganti'], ready: ['جاهز', 'Ready', 'Sedia'], delivered: ['مسلَّم', 'Delivered', 'Diserahkan'], cancelled: ['ملغي', 'Cancelled', 'Dibatalkan'] };
  const jl = s => T(...(JS[s] || [s, s, s]));
  async function viewService(v) {
    if (needNet()) { v.innerHTML = `<h2>🛠 ${T('الصيانة', 'Service', 'Servis')}</h2>` + offMsg(); return; }
    const s = stt(); await loadParties();
    v.innerHTML = `<h2>🛠 ${T('الصيانة', 'Service', 'Servis')}</h2>
     <div class="row"><input id="q" placeholder="${t('search')}" value="${h(s.jq)}"><button class="auto pri" id="nj">＋ ${T('جهاز جديد', 'New device', 'Peranti baharu')}</button></div>
     <div class="row" style="margin:8px 0">${[['', T('قيد العمل', 'Open', 'Aktif')], ['ready', T('جاهز', 'Ready', 'Sedia')], ['delivered', T('مسلَّم', 'Delivered', 'Diserahkan')], ['all', T('الكل', 'All', 'Semua')]].map(([k, n]) => `<button class="auto ${s.jf === k ? 'pri' : ''}" data-f="${k}">${n}</button>`).join('')}</div><div id="jl"><div class="mut">${t('loading')}</div></div>`;
    v.querySelector('#nj').onclick = () => jobForm(null, () => viewService(v));
    v.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { s.jf = b.dataset.f; viewService(v); });
    let tm; v.querySelector('#q').oninput = e => { s.jq = e.target.value; clearTimeout(tm); tm = setTimeout(() => load(), 350); };
    const load = async () => {
      let rows; try { rows = await rpc('service_jobs_list', { p_status: s.jf || null, p_q: s.jq || null }); } catch (e) { if (needNet()) { v.querySelector('#jl').innerHTML = offMsg(); return; } v.querySelector('#jl').innerHTML = `<div class="card"><div class="warnx">${T('هذه الشاشة تحتاج تحديث قاعدة البيانات (ملف 51). تواصل مع الدعم.', 'This page needs the database update (file 51).', 'Perlu kemas kini pangkalan data (fail 51).')}</div></div>`; return; }
      const box = v.querySelector('#jl');
      box.innerHTML = rows.map(j => card(j)).join('') || `<div class="card mut">${t('none')}</div>`;
      const byId = id => rows.find(x => x.id === id); const again = () => viewService(v);
      box.querySelectorAll('[data-st]').forEach(b => b.onclick = async () => { try { await rpc('service_job_status', { p_id: b.dataset.id, p_status: b.dataset.st, p_note: null }); again(); } catch { } });
      box.querySelectorAll('[data-dv]').forEach(b => b.onclick = () => deliverForm(byId(b.dataset.dv), again));
      box.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => jobForm(byId(b.dataset.ed), again));
      box.querySelectorAll('[data-pr]').forEach(b => b.onclick = () => printTicket(byId(b.dataset.pr)));
      box.querySelectorAll('[data-wa]').forEach(b => b.onclick = () => { const j = byId(b.dataset.wa); const left = Math.max(Number(j.estimate) - Number(j.deposit), 0); window.open(waLink(j.phone, `🌹 ${T('السلام عليكم', 'Hello', 'Salam')} ${j.name}\n${T('جهازك', 'Your device', 'Peranti anda')} *${j.device}* ${T('جاهز للاستلام من', 'is ready for pickup at', 'sedia diambil di')} *${S.ctx.tenant.name}*${left > 0 ? `\n${T('المتبقي تقريباً', 'Estimated remaining', 'Baki anggaran')}: ${money(left)} ${cur()}` : ''}\n${T('رقم التذكرة', 'Ticket', 'Tiket')}: ${j.job_no}`), '_blank', 'noopener'); });
      box.querySelectorAll('[data-cn]').forEach(b => b.onclick = async () => { const why = prompt(T('سبب إلغاء التذكرة؟ (يُعاد العربون للزبون)', 'Reason? (the deposit is refunded)', 'Sebab? (deposit dipulangkan)')); if (!why) return; try { await rpc('service_job_cancel', { p_id: b.dataset.cn, p_reason: why }); toast('✓'); S.parties = null; again(); } catch { } });
      box.querySelectorAll('[data-ud]').forEach(b => b.onclick = async () => { const why = prompt(T('سبب التراجع عن التسليم؟', 'Reason to undo delivery?', 'Sebab batal serahan?')); if (!why) return; try { await rpc('service_job_undeliver', { p_id: b.dataset.ud, p_reason: why }); toast('✓'); S.parties = null; again(); } catch { } });
    };
    load();
  }
  function card(j) {
    const open = !['delivered', 'cancelled'].includes(j.status); const me = ['owner', 'manager', 'accountant'].includes(S.ctx.role);
    const warr = j.repair_warranty_until ? `<span class="tag ${j.repair_warranty_until >= ymd(new Date()) ? 'ok' : ''}">${T('ضمان الصيانة حتى', 'Repair warranty until', 'Jaminan servis')} ${h(j.repair_warranty_until)}</span>` : '';
    return `<div class="card" style="margin:0 0 8px;padding:10px;${!open ? 'opacity:.8' : ''}"><div class="row" style="flex-wrap:nowrap;justify-content:space-between;align-items:flex-start"><div><b>#${j.job_no} · ${h(j.device)}</b>${j.imei ? ` <small class="mut" dir="ltr">${h(j.imei)}</small>` : ''}<div>${h(j.name)}${j.phone ? ` · <span dir="ltr">${h(j.phone)}</span>` : ''}</div>${j.problem ? `<div class="mut">${h(j.problem)}</div>` : ''}${j.accessories ? `<div class="mut" style="font-size:12px">📎 ${h(j.accessories)}</div>` : ''}</div><span class="tag ${j.status === 'ready' ? 'ok' : j.status === 'cancelled' ? 'bad' : ''}">${jl(j.status)}</span></div>
     <div class="mut" style="font-size:13px;margin-top:4px">${h(String(j.received_at).slice(0, 10))} · ${T('التقدير', 'Estimate', 'Anggaran')} ${money(j.estimate)}${Number(j.deposit) > 0 ? ` · ${T('عربون', 'Deposit', 'Deposit')} ${money(j.deposit)}` : ''}${j.final_price != null ? ` · ${T('النهائي', 'Final', 'Akhir')} <b>${money(j.final_price)}</b>` : ''}</div>${warr}
     <div class="row" style="margin-top:8px">${open && j.status !== 'diagnosing' && j.status === 'received' ? `<button class="auto" data-st="diagnosing" data-id="${j.id}">🔍 ${T('فحص', 'Diagnose', 'Periksa')}</button>` : ''}${open && ['received', 'diagnosing'].includes(j.status) ? `<button class="auto" data-st="waiting_part" data-id="${j.id}">⏳ ${T('بانتظار قطعة', 'Waiting part', 'Tunggu')}</button>` : ''}${open && j.status !== 'ready' ? `<button class="auto" data-st="ready" data-id="${j.id}">✅ ${T('جاهز', 'Ready', 'Sedia')}</button>` : ''}${open && j.status === 'ready' && j.phone ? `<button class="auto" data-wa="${j.id}">💬 ${T('أبلغ الزبون', 'Notify', 'Maklum')}</button>` : ''}${open ? `<button class="auto pri" data-dv="${j.id}">📦 ${T('تسليم وقبض', 'Deliver', 'Serah')}</button><button class="auto" data-ed="${j.id}">✏️</button>` : ''}<button class="auto" data-pr="${j.id}">🖨</button>${open && me ? `<button class="auto bad" data-cn="${j.id}">${T('إلغاء', 'Cancel', 'Batal')}</button>` : ''}${j.status === 'delivered' && me ? `<button class="auto" data-ud="${j.id}">↩ ${T('تراجع عن التسليم', 'Undo delivery', 'Batal serahan')}</button>` : ''}</div></div>`;
  }
  function printTicket(j) {
    const w = window.open('', '_blank'); if (!w) return toast(T('اسمح بالنوافذ المنبثقة للطباعة', 'Allow pop-ups to print', 'Benarkan pop-up'), true);
    w.document.write(`<html dir="rtl"><head><meta charset="utf-8"><title>#${j.job_no}</title><style>body{font-family:Tahoma,Arial;padding:16px;max-width:360px;margin:auto}h2{margin:0;text-align:center}hr{margin:10px 0}.b{font-size:22px;text-align:center;font-weight:800}</style></head><body><h2>${h(S.ctx.tenant.name)}</h2><div class="b">${T('إيصال استلام جهاز', 'Device receipt', 'Resit peranti')} #${j.job_no}</div><hr>
     <div>${T('التاريخ', 'Date', 'Tarikh')}: ${h(String(j.received_at).slice(0, 10))}</div><div>${T('الزبون', 'Customer', 'Pelanggan')}: ${h(j.name)} ${h(j.phone || '')}</div><div>${T('الجهاز', 'Device', 'Peranti')}: <b>${h(j.device)}</b> ${h(j.imei || '')}</div>${j.problem ? `<div>${T('العطل', 'Problem', 'Masalah')}: ${h(j.problem)}</div>` : ''}${j.accessories ? `<div>${T('المرفقات', 'Accessories', 'Aksesori')}: ${h(j.accessories)}</div>` : ''}<hr>
     <div>${T('التقدير', 'Estimate', 'Anggaran')}: ${money(j.estimate)} ${h(cur())}</div>${Number(j.deposit) > 0 ? `<div>${T('العربون المدفوع', 'Deposit paid', 'Deposit')}: ${money(j.deposit)}</div>` : ''}<hr><div style="font-size:12px">${T('يُرجى إحضار هذا الإيصال عند الاستلام. المحل غير مسؤول عن الأجهزة بعد 30 يوماً من الإبلاغ بجاهزيتها.', 'Please bring this receipt when collecting. The shop is not responsible for devices left 30 days after notice.', 'Bawa resit ini semasa mengambil.')}</div></body></html>`);
    w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
  }
  async function jobForm(j, done) {
    await loadAccounts(); await loadParties(); const edit = !!j; j = j || {};
    const cust = (S.parties || []).filter(p => p.is_customer);
    const m = modal(`<h2>🛠 ${edit ? T('تعديل تذكرة', 'Edit ticket', 'Sunting tiket') + ' #' + j.job_no : T('استلام جهاز للصيانة', 'Receive a device', 'Terima peranti')}</h2>
     ${edit ? '' : `<label>${T('الزبون', 'Customer', 'Pelanggan')}</label><select id="pp"><option value="">— ${T('زبون جديد / عابر', 'New / walk-in', 'Baharu')} —</option>${cust.map(p => `<option value="${p.party_id}">${h(p.name)}${p.phone ? ' - ' + h(p.phone) : ''}</option>`).join('')}</select>`}
     <div class="row"><div><label>${t('name')}</label><input id="nm" value="${h(j.name || '')}"></div><div><label>${t('phone')}</label><input id="ph" dir="ltr" inputmode="tel" value="${h(j.phone || '')}"></div></div>
     ${edit ? '' : `<label id="rg" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="rgc" checked style="width:auto;min-height:0"> ${T('سجّله كعميل (ضروري للعربون والدين)', 'Register as a customer (needed for deposit/debt)', 'Daftar pelanggan')}</label>`}
     <div class="row"><div><label>${T('الجهاز (النوع والموديل)', 'Device (make & model)', 'Peranti')}</label><input id="dv" value="${h(j.device || '')}"></div><div><label>IMEI</label><input id="im" dir="ltr" inputmode="numeric" value="${h(j.imei || '')}"></div></div>
     <label>${T('العطل', 'Problem', 'Masalah')}</label><textarea id="pb" rows="2">${h(j.problem || '')}</textarea><label>${T('المرفقات (شريحة، غطاء...)', 'Accessories', 'Aksesori')}</label><input id="ac" value="${h(j.accessories || '')}">
     <div class="row"><div><label>${T('تقدير التكلفة', 'Estimate', 'Anggaran')}</label><input id="es" type="number" min="0" step="any" inputmode="decimal" value="${j.estimate || ''}"></div>${edit ? '' : `<div><label>${T('العربون', 'Deposit', 'Deposit')}</label><input id="dp" type="number" min="0" step="any" inputmode="decimal"></div>`}</div>
     ${edit ? '' : `<div id="bx" style="display:none"><label>${t('pay_method')}</label><select id="pa">${S.accounts.map(a => `<option value="${a.id}">${h(a.name)}</option>`).join('')}</select></div>`}
     <label>${t('note')}</label><input id="nt" value="${h(j.notes || '')}">
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    if (!edit) {
      const pp = m.querySelector('#pp'); const sync = () => { const p = cust.find(x => x.party_id === pp.value); if (p) { m.querySelector('#nm').value = p.name; m.querySelector('#ph').value = p.phone || ''; } m.querySelector('#rg').style.display = pp.value ? 'none' : ''; }; pp.onchange = sync;
      m.querySelector('#dp').oninput = () => { m.querySelector('#bx').style.display = (Number(val(m, '#dp')) || 0) > 0 ? '' : 'none'; };
    }
    m.querySelector('#sv').onclick = async () => {
      const name = val(m, '#nm').trim(), phone = val(m, '#ph').trim(), dev = val(m, '#dv').trim(); const dep = edit ? 0 : Number(val(m, '#dp')) || 0;
      if (!name) return toast(T('اكتب اسم الزبون', 'Enter the customer name', 'Masukkan nama'), true); if (!dev) return toast(T('اكتب نوع الجهاز', 'Enter the device', 'Masukkan peranti'), true);
      try {
        let pid = edit ? j.party_id : (val(m, '#pp') || null);
        if (!edit && !pid && (dep > 0 || m.querySelector('#rgc').checked) && phone) { pid = await rpc('create_party', { p_name: name, p_phone: phone, p_is_customer: true, p_is_supplier: false, p_is_employee: false, p_credit_limit: 0, p_opening: 0, p_notes: null }); S.parties = null; }
        if (!edit && dep > 0 && !pid) return toast(T('العربون يحتاج زبوناً مسجلاً: اكتب رقم الجوال وفعّل التسجيل', 'A deposit needs a registered customer: enter a phone and keep registration on', 'Deposit perlu pelanggan berdaftar'), true);
        const id = await rpc('service_job_save', { p_id: edit ? j.id : null, p_party: pid, p_name: name, p_phone: phone || null, p_device: dev, p_imei: val(m, '#im'), p_problem: val(m, '#pb'), p_accessories: val(m, '#ac'), p_estimate: Number(val(m, '#es')) || 0, p_deposit: dep, p_account: dep > 0 ? val(m, '#pa') : null, p_notes: val(m, '#nt') });
        m.remove(); toast('✓'); S.parties = null; done();
        if (!edit) { try { const r = await rpc('service_jobs_list', { p_status: 'all', p_q: String(dev) }); const nj = (r || []).find(x => x.id === id); if (nj && await confirmBox(T('طباعة إيصال الاستلام؟', 'Print the receipt?', 'Cetak resit?'), T('اطبع إيصالاً للزبون', 'Print a receipt for the customer', 'Cetak resit'), t('print'))) printTicket(nj); } catch { } }
      } catch { }
    };
  }
  async function deliverForm(j, done) {
    await loadAccounts(); const dep = Number(j.deposit) || 0; const est = Number(j.estimate) || 0;
    const m = modal(`<h2>📦 ${T('تسليم الجهاز وقبض', 'Deliver & collect', 'Serah & kutip')} #${j.job_no}</h2><div class="mut">${h(j.device)} · ${h(j.name)}</div>
     <div class="row"><div><label>${T('السعر النهائي', 'Final price', 'Harga akhir')}</label><input id="fp" type="number" min="0" step="any" inputmode="decimal" value="${est || ''}"></div><div><label>${T('مدفوع الآن', 'Paid now', 'Dibayar')}</label><input id="pd" type="number" min="0" step="any" inputmode="decimal" value="${Math.max(est - dep, 0) || ''}"></div></div>
     ${dep > 0 ? `<div class="mut">${T('العربون المدفوع سابقاً يُخصم تلقائياً', 'The earlier deposit is deducted automatically', 'Deposit ditolak')}: ${money(dep)}</div>` : ''}
     <div id="bx"><label>${t('pay_method')}</label><select id="pa">${S.accounts.map(a => `<option value="${a.id}">${h(a.name)}</option>`).join('')}</select></div>
     <label>${T('ضمان الصيانة (أيام)', 'Repair warranty (days)', 'Jaminan servis (hari)')}</label><input id="wd" type="number" min="0" value="30" style="width:100px"><div class="mut" id="rm" style="margin-top:6px"></div>
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    const upd = () => { const f = Number(val(m, '#fp')) || 0, p = Number(val(m, '#pd')) || 0; const left = round(f - dep - p); m.querySelector('#bx').style.display = p > 0 ? '' : 'none'; m.querySelector('#rm').innerHTML = left > 0 ? `${T('يبقى دين على الزبون', 'Remains as debt', 'Baki hutang')}: <b class="bad">${money(left)}</b>` : left < 0 ? `${T('للزبون رصيد', 'Customer credit', 'Kredit pelanggan')}: <b>${money(-left)}</b>` : ''; };
    m.querySelector('#fp').oninput = upd; m.querySelector('#pd').oninput = upd; upd();
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { const f = Number(val(m, '#fp')) || 0, p = Number(val(m, '#pd')) || 0; if (!j.party_id && p !== f) return toast(T('زبون بلا ملف: يجب قبض المبلغ كاملاً', 'Walk-in customer: collect the full amount', 'Pelanggan tanpa fail: bayar penuh'), true);
      try { await rpc('service_job_deliver', { p_id: j.id, p_final: f, p_paid: p, p_account: p > 0 ? val(m, '#pa') : null, p_warranty_days: Number(val(m, '#wd')) || 0, p_date: null }); m.remove(); toast('✓'); S.parties = null; done(); } catch { } };
  }

  /* ---------- الملابس: موديل بمقاسات وألوان ---------- */
  const showVariants = () => ['clothing', 'general', 'spare_parts', 'mobile_shop', 'wholesale'].includes((S.ctx.tenant || {}).business_type || 'general');
  const SIZES = { clothes: ['S', 'M', 'L', 'XL', 'XXL'], shoes: ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45'], kids: ['2', '4', '6', '8', '10', '12', '14'] };
  async function variantForm(done) {
    await EX.loadCats();
    const m = modal(`<h2>👕 ${T('موديل بمقاسات وألوان', 'Model with sizes & colors', 'Model saiz & warna')}</h2>
     <label>${T('اسم الموديل', 'Model name', 'Nama model')}</label><input id="nm" maxlength="60" placeholder="${T('قميص قطن', 'Cotton shirt', 'Baju kapas')}">
     <label>${T('المقاسات (افصلها بفاصلة)', 'Sizes (comma separated)', 'Saiz (koma)')}</label><input id="sz" dir="ltr" placeholder="S, M, L, XL"><div class="chips" style="padding-top:6px">${Object.entries({ clothes: T('ملابس', 'Clothes', 'Pakaian'), shoes: T('أحذية', 'Shoes', 'Kasut'), kids: T('أطفال', 'Kids', 'Kanak-kanak') }).map(([k, n]) => `<button type="button" class="chip" data-sz="${k}">${n}</button>`).join('')}</div>
     <label>${T('الألوان (افصلها بفاصلة)', 'Colors (comma separated)', 'Warna (koma)')}</label><input id="cl" placeholder="${T('أحمر, أزرق, أسود', 'Red, Blue, Black', 'Merah, Biru, Hitam')}">
     <div class="row"><div><label>${T('سعر البيع', 'Sale price', 'Harga jual')}</label><input id="sp" type="number" min="0" step="any" inputmode="decimal"></div><div><label>${T('سعر الجملة', 'Wholesale', 'Borong')}</label><input id="wp" type="number" min="0" step="any" inputmode="decimal"></div></div>
     <div class="row"><div><label>${T('كمية افتتاحية لكل صنف (اختياري)', 'Opening qty each (optional)', 'Kuantiti awal')}</label><input id="qe" type="number" min="0" step="any" inputmode="decimal"></div><div><label>${T('التكلفة (للقطعة)', 'Cost (per piece)', 'Kos')}</label><input id="co" type="number" min="0" step="any" inputmode="decimal"></div></div>
     ${(S.cats || []).length ? `<label>${T('الفئة', 'Category', 'Kategori')}</label><select id="ct"><option value="">—</option>${S.cats.map(c => `<option value="${c.id}">${h(c.name)}</option>`).join('')}</select>` : ''}
     <div class="mut" id="pv" style="margin-top:8px"></div>
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${T('إنشاء الأصناف', 'Create items', 'Cipta')}</button><button id="cx">${t('cancel')}</button></div>`);
    const list = id => val(m, id).split(/[,،;\n]+/).map(x => x.trim()).filter(Boolean);
    const upd = () => { const a = [...new Set(list('#sz'))], b = [...new Set(list('#cl'))]; const n = Math.max(a.length, 1) * Math.max(b.length, 1); m.querySelector('#pv').textContent = (a.length || b.length) ? `${T('سيُنشأ', 'Will create', 'Akan cipta')} ${n} ${T('صنف', 'items', 'item')}` + (n > 80 ? ' ⚠ ' + T('أكثر من 80', 'over 80', 'lebih 80') : '') : ''; };
    m.querySelector('#sz').oninput = upd; m.querySelector('#cl').oninput = upd;
    m.querySelectorAll('[data-sz]').forEach(b => b.onclick = () => { m.querySelector('#sz').value = SIZES[b.dataset.sz].join(', '); upd(); });
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => {
      const qe = Number(val(m, '#qe')) || 0, co = val(m, '#co') === '' ? null : Number(val(m, '#co'));
      if (qe > 0 && co == null) return toast(T('اكتب التكلفة عند إدخال كمية', 'Enter the cost when entering a quantity', 'Masukkan kos'), true);
      try { const r = await rpc('variants_create', { p_name: val(m, '#nm').trim(), p_sizes: [...new Set(list('#sz'))], p_colors: [...new Set(list('#cl'))], p_sale_price: Number(val(m, '#sp')) || 0, p_wholesale: val(m, '#wp') === '' ? null : Number(val(m, '#wp')), p_qty_each: qe, p_cost: co, p_category: (m.querySelector('#ct') || {}).value || null, p_min_alert: 0 });
        m.remove(); toast(`✓ ${r.count} ${T('صنف', 'items', 'item')}`); S.products = null; if (done) done(); } catch { }
    };
  }
  async function variantMatrix() {
    let g; try { g = await rpc('variant_groups'); } catch { return; }
    const m = modal(`<h2>📊 ${T('مخزون الموديلات', 'Model stock', 'Stok model')}</h2><select id="gp"><option value="">— ${T('اختر موديلاً', 'Pick a model', 'Pilih model')} —</option>${g.map(x => `<option>${h(x.group)}</option>`).join('')}</select><div id="mx" style="margin-top:10px;overflow:auto"></div><button id="cx" style="margin-top:10px">${t('close')}</button>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#gp').onchange = async e => { if (!e.target.value) return; try { const r = await rpc('variant_matrix', { p_group: e.target.value });
      const sizes = [...new Set(r.map(x => x.size || '—'))], cols = [...new Set(r.map(x => x.color || '—'))]; const cell = (s, c) => { const x = r.find(y => (y.size || '—') === s && (y.color || '—') === c); return x ? `<td style="text-align:center;${Number(x.qty) <= 0 ? 'color:var(--bad)' : ''}">${+x.qty}</td>` : '<td></td>'; };
      m.querySelector('#mx').innerHTML = `<table><tr><th></th>${cols.map(c => `<th>${h(c)}</th>`).join('')}<th>Σ</th></tr>${sizes.map(s => `<tr><th>${h(s)}</th>${cols.map(c => cell(s, c)).join('')}<td style="text-align:center"><b>${r.filter(y => (y.size || '—') === s).reduce((a, y) => a + Number(y.qty), 0)}</b></td></tr>`).join('')}</table>`; } catch { } };
  }


  /* ---------- المطاعم: تعليق الطلب لطاولة واستئنافه (على هذا الجهاز) ---------- */
  const hkey = () => okey('held');
  const heldAll = () => { try { return JSON.parse(localStorage.getItem(hkey()) || '[]'); } catch { return []; } };
  const heldSave = a => { try { localStorage.setItem(hkey(), JSON.stringify(a)); } catch { toast(T('تعذّر الحفظ على الجهاز', 'Could not save on device', 'Gagal simpan'), true); } };
  const holdOn = () => (S.ctx.tenant || {}).business_type === 'restaurant';
  function holdHtml() {
    if (!holdOn()) return '';
    const n = heldAll().length;
    return `<div class="row" style="margin-bottom:6px">${S.cart.length ? `<button type="button" class="auto" id="hld" style="min-height:34px;padding:2px 12px">⏸ ${T('تعليق الطلب', 'Hold order', 'Tahan pesanan')}</button>` : ''}<button type="button" class="auto" id="hls" style="min-height:34px;padding:2px 12px">📋 ${T('الطلبات المعلّقة', 'Held orders', 'Pesanan ditahan')}${n ? ` (${n})` : ''}</button></div>`;
  }
  function holdBind(c, redraw) {
    const hb = c.querySelector('#hld'); if (hb) hb.onclick = () => {
      const m0 = S.meta || {}; const label = (m0.table ? T('طاولة ', 'Table ', 'Meja ') + m0.table : '') || '';
      const m = modal(`<h2>⏸ ${T('تعليق الطلب', 'Hold order', 'Tahan pesanan')}</h2><label>${T('اسم/رقم الطاولة أو الزبون', 'Table / customer label', 'Meja / pelanggan')}</label><input id="lb" value="${h(label)}" maxlength="40"><div class="row" style="margin-top:12px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
      m.querySelector('#cx').onclick = () => m.remove();
      m.querySelector('#sv').onclick = () => {
        const a = heldAll(); a.push({ id: Date.now() + '-' + Math.random().toString(36).slice(2, 7), label: val(m, '#lb').trim() || T('بدون اسم', 'Unnamed', 'Tanpa nama'), at: new Date().toISOString(), party: S.partyId || '', meta: S.meta || { type: '' }, discount: S.discount || 0,
          lines: S.cart.map(l => ({ pid: l.p.id, uid: l.u.id, qty: l.qty, price: l.price, addons: l.addons || null, note: l.note || '' })) });
        heldSave(a); S.cart = []; S.pay = []; S.discount = 0; S.partyId = ''; S.payDirty = false; S.meta = { type: '' }; m.remove(); toast('✓ ' + T('عُلّق الطلب', 'Order held', 'Ditahan')); redraw();
      };
    };
    const ls = c.querySelector('#hls'); if (ls) ls.onclick = () => {
      const a = heldAll();
      const m = modal(`<h2>📋 ${T('الطلبات المعلّقة', 'Held orders', 'Pesanan ditahan')}</h2><div class="mut" style="font-size:12px">${T('محفوظة على هذا الجهاز فقط.', 'Saved on this device only.', 'Disimpan pada peranti ini sahaja.')}</div>${a.map(x => `<div class="card" style="margin:8px 0;padding:10px"><div class="row" style="flex-wrap:nowrap;justify-content:space-between"><b>${h(x.label)}</b><small class="mut">${h(new Date(x.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))}</small></div><div class="mut" style="font-size:13px">${x.lines.map(l => { const p = (S.products || []).find(y => y.id === l.pid); return `${+l.qty} × ${h(p ? p.name : '؟')}`; }).join('، ')}</div><div class="row" style="margin-top:6px"><button class="auto pri" data-rs="${x.id}">▶ ${T('استئناف', 'Resume', 'Sambung')}</button><button class="auto bad" data-dl="${x.id}">${T('حذف', 'Delete', 'Padam')}</button></div></div>`).join('') || `<div class="card mut">${t('none')}</div>`}<button id="cx" style="margin-top:6px">${t('close')}</button>`);
      m.querySelector('#cx').onclick = () => m.remove();
      m.querySelectorAll('[data-dl]').forEach(b => b.onclick = async () => { if (!(await confirmBox(T('حذف الطلب المعلّق؟', 'Delete the held order?', 'Padam?'), T('لا يمكن التراجع', 'This cannot be undone', 'Tidak boleh dibatalkan'), T('حذف', 'Delete', 'Padam')))) return; heldSave(heldAll().filter(x => x.id !== b.dataset.dl)); m.remove(); redraw(); });
      m.querySelectorAll('[data-rs]').forEach(b => b.onclick = async () => {
        const x = heldAll().find(y => y.id === b.dataset.rs); if (!x) return;
        if (S.cart.length && !(await confirmBox(T('السلة غير فارغة', 'Cart not empty', 'Troli tidak kosong'), T('سيُستبدل الطلب الحالي. تعليقه أولاً؟ اضغط إلغاء ثم علّقه.', 'The current order will be replaced. Cancel and hold it first?', 'Pesanan semasa akan diganti.'), T('استبدل', 'Replace', 'Ganti')))) return;
        const cart = []; for (const l of x.lines) { const p = (S.products || []).find(y => y.id === l.pid); const u = p && p.product_units.find(y => y.id === l.uid); if (!p || !u) { toast(T('صنف محذوف من الطلب المعلّق', 'An item no longer exists', 'Item tiada'), true); continue; } const o = { p, u, qty: l.qty, price: l.price }; if (l.addons) o.addons = l.addons; if (l.note) o.note = l.note; cart.push(o); }
        S.cart = cart; S.partyId = x.party || ''; S.meta = x.meta || { type: '' }; S.discount = x.discount || 0; S.pay = []; S.payDirty = false;
        heldSave(heldAll().filter(y => y.id !== x.id)); m.remove(); redraw();
      });
    };
  }

  Object.assign(TX.ar, { devices: 'الأجهزة', service: 'الصيانة' }); Object.assign(TX.en, { devices: 'Devices', service: 'Service' }); Object.assign(TX.ms, { devices: 'Peranti', service: 'Servis' });
  return { holdHtml, holdBind, loadCfg, tracked, line, bind, beforeSale, afterSale, serialsText, viewDevices, viewService, variantForm, variantMatrix, showVariants };
})();
