/* ====== أَبْصِر — إدارة المتجر لصاحب المحل: صور، توفر الأصناف، عروض، نصوص، حجم الخط، معاينة ====== */
const SA = (() => {
  const L = (a, e) => tr(a, e);
  Object.assign(MSX, { 'Store': 'Kedai', 'Preview store': 'Pratonton kedai', 'Preview customer page': 'Pratonton halaman pelanggan', 'Copy link': 'Salin pautan', 'Products': 'Produk', 'Offers': 'Tawaran', 'Look & texts': 'Rupa & teks', 'Available': 'Ada', 'Unavailable': 'Tiada stok', 'Hidden': 'Disembunyikan', 'Auto': 'Auto', 'Add photo': 'Tambah gambar', 'New offer': 'Tawaran baharu', 'Title': 'Tajuk', 'Details': 'Butiran', 'Start': 'Mula', 'End': 'Tamat', 'Active': 'Aktif', 'Photo': 'Gambar', 'Notice banner (shown on top)': 'Notis (dipaparkan di atas)', 'About the shop': 'Tentang kedai', 'Text size': 'Saiz teks', 'Saved': 'Disimpan', 'Link copied': 'Pautan disalin', 'Search': 'Cari', 'Edit': 'Edit', 'Stop': 'Henti', 'Show in store': 'Paparan dalam kedai', 'Remove photo': 'Buang gambar', 'No offers yet': 'Belum ada tawaran', 'Enter a title': 'Masukkan tajuk', 'Share on WhatsApp': 'Kongsi di WhatsApp', 'Turn on the online store first (Settings)': 'Hidupkan kedai dalam talian dahulu (Tetapan)', 'Ask support to enable the online store for your account': 'Minta sokongan untuk mengaktifkan kedai anda' });
  Object.assign(TX.ar, { store: 'المتجر' }); Object.assign(TX.en, { store: 'Store' }); Object.assign(TX.ms, { store: 'Kedai' });
  const base = () => location.href.replace(/[^/]*$/, '').replace(/#.*$/, '');
  const storeUrl = () => base() + 'store.html#/' + S.ctx.tenant.slug;
  const portalPrev = () => base() + 'portal.html#/' + S.ctx.tenant.slug + '/preview';
  const sel = (id, opts, cur) => `<select data-id="${id}">${opts.map(o => `<option value="${o[0]}" ${o[0] === cur ? 'selected' : ''}>${h(o[1])}</option>`).join('')}</select>`;
  async function view(v) {
    const isR = bizType() === 'restaurant'; const tab = S.saTab || (isR ? 'qr' : 'prod'); const slug = S.ctx.tenant.slug;
    const T = await q(sb.from('tenants').select('online_store_allowed,portal_orders_enabled,store_notice,store_about,store_font_scale').eq('id', S.ctx.tenant_id).single());
    const msg = !T.online_store_allowed ? `<div class="warnx">${L('اطلب من الدعم تفعيل المتجر لحسابك', 'Ask support to enable the online store for your account')}</div>` : (!T.portal_orders_enabled ? `<div class="warnx">${L('فعّل المتجر أولاً من الإعدادات', 'Turn on the online store first (Settings)')}</div>` : '');
    v.innerHTML = `<h2>🛍️ ${t('store')}</h2><div class="card">${msg}
      <div class="row" style="flex-wrap:wrap"><a class="auto" target="_blank" rel="noopener" href="${h(storeUrl())}"><button class="pri">🛍️ ${L('معاينة المتجر', 'Preview store')}</button></a><a class="auto" target="_blank" rel="noopener" href="${h(portalPrev())}"><button>👤 ${L('معاينة صفحة العميل', 'Preview customer page')}</button></a>
      <button class="auto" id="cp">🔗 ${L('نسخ الرابط', 'Copy link')}</button><a class="auto" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(storeUrl())}"><button>${L('مشاركة عبر واتساب', 'Share on WhatsApp')}</button></a></div>
      <div class="mut" dir="ltr" style="text-align:start;margin-top:6px;font-size:12px">${h(storeUrl())}</div></div>
     <div class="row" style="margin-bottom:10px">${[...(isR ? [['qr', '📱 ' + L('منيو QR', 'QR menu')]] : []), ['prod', L('الأصناف', 'Products')], ['offers', L('العروض', 'Offers')], ['look', L('المظهر والنصوص', 'Look & texts')]].map(x => `<button data-st="${x[0]}" class="${tab === x[0] ? 'pri' : ''}">${x[1]}</button>`).join('')}</div><div id="sab"></div>`;
    v.querySelector('#cp').onclick = async () => { try { await navigator.clipboard.writeText(storeUrl()); toast('✓ ' + L('تم نسخ الرابط', 'Link copied')); } catch { prompt('', storeUrl()); } };
    v.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { S.saTab = b.dataset.st; view(v); });
    const box = v.querySelector('#sab'); if (tab === 'qr') return qrTab(box); if (tab === 'prod') return prods(box); if (tab === 'offers') return offers(box, v); return look(box, T);
  }

  const loadQR = () => typeof QR !== 'undefined' ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'qr.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  async function qrTab(box) {
    try { await loadQR(); } catch { box.innerHTML = `<div class="card warnx">${L('تعذّر تحميل مولّد QR، تأكد من الاتصال', 'Could not load the QR generator')}</div>`; return; }
    const name = S.ctx.tenant.name, url = n => storeUrl() + (n ? '/t/' + encodeURIComponent(n) : '');
    box.innerHTML = `<div class="card" style="text-align:center"><b>📱 ${L('منيو QR لمطعمك', 'Your QR menu')}</b>
      <p class="mut" style="margin:6px 0">${L('اطبع الكود وضعه على الطاولات أو الواجهة. الزبون يمسحه بكاميرا الجوال فيفتح منيو مطعمك ويطلب مباشرة.', 'Print the code and place it on tables. Customers scan it and order from your menu.')}</p>
      <div id="qg" style="display:inline-block;background:#fff;padding:8px;border-radius:14px;line-height:0">${QR.svg(url(''), { size: 220 })}</div>
      <div class="mut" dir="ltr" style="font-size:12px;margin-top:6px">${h(url(''))}</div>
      <div class="row" style="margin-top:10px;flex-wrap:wrap"><button class="pri auto" id="pg">🖨 ${L('طباعة الكود العام', 'Print general QR')}</button><button class="auto" id="dl">⬇ ${L('حفظ كصورة', 'Save as image')}</button></div></div>
     <div class="card"><b>🍽 ${L('أكواد الطاولات', 'Table QR codes')}</b>
      <p class="mut" style="margin:6px 0">${L('كل طاولة لها كود خاص: رقم الطاولة يتعبّى تلقائياً في الطلب.', 'Each table gets its own code; the table number is filled into the order automatically.')}</p>
      <div class="row"><input id="tn" type="number" min="1" max="200" value="10" style="max-width:120px"><button class="pri auto" id="pt">🖨 ${L('طباعة أكواد الطاولات', 'Print table codes')}</button></div></div>`;
    const sheet = items => {
      const el = document.getElementById('print'); el.className = 'lbls';
      el.innerHTML = items.map(([u, cap]) => `<div class="lbl" style="page-break-after:always;text-align:center;padding:24px 10px;font-family:Cairo,Tahoma,sans-serif"><div style="font-size:30px;font-weight:800">${h(name)}</div><div style="font-size:18px;margin:6px 0 14px">${L('امسح الكود لعرض المنيو والطلب', 'Scan to see the menu & order')}</div>${QR.svg(u, { size: 320 })}${cap ? `<div style="font-size:34px;font-weight:800;margin-top:10px">${h(cap)}</div>` : ''}<div style="font-size:12px;color:#555;margin-top:10px" dir="ltr">${h(u)}</div></div>`).join('');
      window.print();
    };
    box.querySelector('#pg').onclick = () => sheet([[url(''), '']]);
    box.querySelector('#pt').onclick = () => { const n = Math.max(1, Math.min(200, Number(box.querySelector('#tn').value) || 0)); sheet(Array.from({ length: n }, (_, i) => [url(i + 1), L('طاولة ', 'Table ') + (i + 1)])); };
    box.querySelector('#dl').onclick = () => { const svg = QR.svg(url(''), { size: 1024 }); const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 1024; c.getContext('2d').drawImage(img, 0, 0, 1024, 1024); const a = document.createElement('a'); a.download = 'menu-qr.png'; a.href = c.toDataURL('image/png'); a.click(); }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); };
  }
  async function prods(box) {
    const rows = await q(sb.from('products').select('id,name,image_path,store_status').eq('is_active', true).order('name').limit(2000));
    const ST = [['auto', L('تلقائي', 'Auto')], ['available', L('متوفر', 'Available')], ['unavailable', L('غير متوفر', 'Unavailable')], ['hidden', L('مخفي عن المتجر', 'Hidden')]];
    box.innerHTML = `<input id="f" placeholder="🔎 ${L('بحث', 'Search')}" style="margin-bottom:10px"><div id="pl"></div>`;
    const draw = () => {
      const s = val(box, '#f').trim().toLowerCase();
      box.querySelector('#pl').innerHTML = rows.filter(r => !s || r.name.toLowerCase().includes(s)).slice(0, 300).map(r => `<div class="card" style="display:flex;gap:10px;align-items:center;padding:10px"><div style="width:56px;height:56px;flex:none">${avOrImg(r).replace('class="pim"', 'class="pim" style="width:56px;height:56px;border-radius:12px"').replace('class="av"', 'class="av" style="width:56px;height:56px;border-radius:12px;display:grid;place-items:center;color:#fff;font-weight:800"')}</div>
        <div style="flex:1;min-width:0"><b>${h(r.name)}</b><div class="row" style="gap:6px;margin-top:6px">${sel(r.id, ST, r.store_status)}<label class="auto" style="margin:0"><button class="auto" data-ph="${r.id}" type="button">📷 ${r.image_path ? t('edit') : L('إضافة صورة', 'Add photo')}</button></label>${r.image_path ? `<button class="auto bad" data-rm="${r.id}">✕</button>` : ''}</div></div></div>`).join('') || `<div class="card mut">${t('none')}</div>`;
      box.querySelectorAll('select[data-id]').forEach(e => e.onchange = async () => { try { await rpc('set_product_store', { p_id: e.dataset.id, p_status: e.value }); const r = rows.find(x => x.id === e.dataset.id); r.store_status = e.value; toast('✓'); } catch { } });
      box.querySelectorAll('[data-ph]').forEach(b => b.onclick = () => { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.onchange = async () => { const f = inp.files[0]; if (!f) return; try { const path = await uploadProductImage(f); await rpc('set_product_image', { p_id: b.dataset.ph, p_path: path }); rows.find(x => x.id === b.dataset.ph).image_path = path; S.products = null; toast('✓'); draw(); } catch { } }; inp.click(); });
      box.querySelectorAll('[data-rm]').forEach(b => b.onclick = async () => { try { await rpc('set_product_image', { p_id: b.dataset.rm, p_path: null }); rows.find(x => x.id === b.dataset.rm).image_path = null; S.products = null; draw(); } catch { } });
    };
    box.querySelector('#f').oninput = draw; draw();
  }
  async function offers(box, v) {
    const rows = await rpc('list_store_offers');
    box.innerHTML = `<button class="pri auto" id="no">+ ${L('عرض جديد', 'New offer')}</button><div style="margin-top:10px">${rows.map(o => { const live = o.is_active && (!o.starts_on || o.starts_on <= new Date().toISOString().slice(0, 10)) && (!o.ends_on || o.ends_on >= new Date().toISOString().slice(0, 10)); return `<div class="card"><div class="row"><div style="flex:1"><b>${h(o.title)}</b> <span class="tag ${live ? 'ok' : ''}">${live ? L('ظاهر الآن', 'Live') : L('غير ظاهر', 'Not shown')}</span><div class="mut">${h(o.body || '')}</div><small class="mut">${o.starts_on || '…'} → ${o.ends_on || '…'}</small></div><button class="auto" data-e="${o.id}">✏️ ${t('edit')}</button><button class="auto ${o.is_active ? 'bad' : ''}" data-t="${o.id}">${o.is_active ? L('إيقاف', 'Stop') : L('تفعيل', 'Active')}</button></div></div>`; }).join('') || `<div class="card mut">${L('لا توجد عروض بعد', 'No offers yet')}</div>`}</div>`;
    const form = o => {
      o = o || { title: '', body: '', image_path: null, starts_on: '', ends_on: '', is_active: true }; let img = o.image_path;
      const m = modal(`<h2>${o.id ? t('edit') : L('عرض جديد', 'New offer')}</h2><label>${L('العنوان', 'Title')}</label><input id="t" maxlength="120" value="${h(o.title)}"><label>${L('التفاصيل', 'Details')}</label><textarea id="b" rows="3" maxlength="1000">${h(o.body || '')}</textarea>
       <div class="row"><div><label>${L('من تاريخ', 'Start')}</label><input id="s" type="date" value="${o.starts_on || ''}"></div><div><label>${L('إلى تاريخ', 'End')}</label><input id="e" type="date" value="${o.ends_on || ''}"></div></div>
       <label>${L('صورة العرض', 'Photo')} <span id="ok">${img ? '✓' : ''}</span></label><input id="pf" type="file" accept="image/*"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="a" style="width:auto;min-height:0" ${o.is_active ? 'checked' : ''}> ${L('فعّال', 'Active')}</label>
       <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
      m.querySelector('#cx').onclick = () => m.remove();
      m.querySelector('#pf').onchange = async e => { if (e.target.files[0]) { try { img = await uploadProductImage(e.target.files[0]); m.querySelector('#ok').textContent = '✓'; } catch { } } };
      m.querySelector('#sv').onclick = async () => { const ti = val(m, '#t').trim(); if (!ti) return toast(L('اكتب العنوان', 'Enter a title'), true); try { await rpc('save_store_offer', { p_id: o.id || null, p_title: ti, p_body: val(m, '#b').trim() || null, p_image: img || null, p_starts: val(m, '#s') || null, p_ends: val(m, '#e') || null, p_active: m.querySelector('#a').checked }); m.remove(); toast('✓'); offers(box, v); } catch { } };
    };
    box.querySelector('#no').onclick = () => form(); box.querySelectorAll('[data-e]').forEach(b => b.onclick = () => form(rows.find(x => x.id === b.dataset.e)));
    box.querySelectorAll('[data-t]').forEach(b => b.onclick = async () => { const o = rows.find(x => x.id === b.dataset.t); try { await rpc('save_store_offer', { p_id: o.id, p_title: o.title, p_body: o.body, p_image: o.image_path, p_starts: o.starts_on, p_ends: o.ends_on, p_active: !o.is_active }); offers(box, v); } catch { } });
  }
  function look(box, T) {
    const sc = Number(T.store_font_scale) || 1;
    box.innerHTML = `<div class="card"><label>${L('نص يظهر أعلى المتجر وصفحة العميل (إعلان، دوام، توصيل…)', 'Notice banner (shown on top)')}</label><textarea id="n" rows="2" maxlength="500">${h(T.store_notice || '')}</textarea>
      <label>${L('نبذة عن المحل', 'About the shop')}</label><textarea id="a" rows="4" maxlength="2000">${h(T.store_about || '')}</textarea>
      <label>${L('حجم الخط في المتجر', 'Text size')}: <b id="sv0">${Math.round(sc * 100)}%</b></label><input id="fs" type="range" min="0.8" max="1.5" step="0.05" value="${sc}"><div id="pv" style="border:1px dashed var(--line);border-radius:12px;padding:10px;margin-top:6px;font-size:${16 * sc}px">${h(S.ctx.tenant.name)} — 12.50 ₪</div>
      <button class="pri" id="sv" style="margin-top:12px">${t('save')}</button></div>`;
    const fs = box.querySelector('#fs'); fs.oninput = () => { box.querySelector('#sv0').textContent = Math.round(fs.value * 100) + '%'; box.querySelector('#pv').style.fontSize = 16 * fs.value + 'px'; };
    box.querySelector('#sv').onclick = async () => { try { await rpc('set_store_texts', { p_notice: val(box, '#n'), p_about: val(box, '#a'), p_font_scale: Number(fs.value) }); toast('✓ ' + L('تم الحفظ', 'Saved')); } catch { } };
  }
  return { view };
})();
