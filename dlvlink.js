/* ربط المتاجر بشركات التوصيل: صفحات المتجر + صفحات الشركة */
const DLK = (() => {
  const T = PP.T;
  const ST = () => ({ sent: T('أُرسل — بانتظار الشركة', 'Sent — waiting for company'), price_pending: T('بانتظار موافقة المتجر على السعر', 'Waiting for shop to approve price'), accepted: T('مقبول', 'Accepted'), assigned: T('أُسند لطيار', 'Courier assigned'), picked: T('استُلم من المتجر', 'Picked up'), delivered: T('تم التسليم', 'Delivered'), failed: T('فشل التسليم', 'Failed'), returned: T('مرتجع للمتجر', 'Returned'), cancelled: T('ملغي', 'Cancelled'), rejected: T('رفضته الشركة', 'Rejected') });
  const GOOD = { delivered: 'ok', failed: 'bad', returned: 'bad', cancelled: 'bad', rejected: 'bad' };
  const canMgr = () => ['owner', 'manager'].includes(S.ctx.role) && !isRO();
  const canOp = () => ['owner', 'manager', 'accountant', 'cashier'].includes(S.ctx.role) && !isRO();
  const tag = s => `<span class="tag ${GOOD[s] || ''}">${h(ST()[s] || s)}</span>`;
  const payTxt = r => r.pay_case === 'purchase' ? T('شراء بالنيابة: الشركة تشتري الطلب منك وتحصّل ثمنه + الأجرة من الزبون', 'Purchase on behalf: company buys the order and collects price + fee from the customer') : r.pay_case === 'cod' ? T('الزبون يدفع البضاعة + الأجرة للطيار', 'Customer pays goods + fee to courier') : T('مدفوع مسبقاً — المتجر يدفع الأجرة فقط', 'Prepaid — shop pays the fee only');
  const mapLink = (lat, lng, addr, txt) => { const u = Common.mapHref(lat, lng, addr); return u ? `<a target="_blank" rel="noopener" href="${h(u)}">🗺 ${txt || T('الخريطة', 'Map')}</a>` : ''; };
  const dt = x => { try { return new Date(x).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' }); } catch { return ''; } };
  const guard = fn => async (...a) => { try { return await fn(...a); } catch (e) { try { console.error(e); } catch { } } };

  async function timeline(id) {
    const ev = await rpc('dlv_request_events', { p_req: id });
    const m = modal(`<h2>🕒 ${T('مراحل الطلب', 'Order timeline')}</h2>${ev.map(e => `<div class="card" style="padding:8px;margin:6px 0">${tag(e.status)} <small class="mut">${h(dt(e.at))} · ${e.side === 'shop' ? T('المتجر', 'Shop') : T('الشركة', 'Company')}</small>${e.note ? `<br>${h(e.note)}` : ''}</div>`).join('')}<button id="cx" style="width:100%;margin-top:10px">${t('cancel')}</button>`);
    m.querySelector('#cx').onclick = () => m.remove();
  }
  const askReason = (title, ph) => new Promise(res => { const m = modal(`<h2>${title}</h2><input id="rs" placeholder="${h(ph || '')}"><div class="row" style="margin-top:12px"><button class="pri" id="ok">${T('تأكيد', 'Confirm')}</button><button id="cx">${t('cancel')}</button></div>`); m.querySelector('#cx').onclick = () => { m.remove(); res(null); }; m.querySelector('#ok').onclick = () => { const v = val(m, '#rs').trim(); m.remove(); res(v); }; });

  /* ================= المتجر ================= */
  async function shopView(v) {
    S.dlkTab = S.dlkTab || 'req';
    const tabs = [['req', T('طلبات التوصيل', 'Delivery requests')], ['co', T('شركات التوصيل', 'Companies')]].concat(canMgr() ? [['set', T('طريقة الإرسال', 'Routing')]] : []);
    v.innerHTML = `<h2>🛵 ${T('التوصيل عبر شركات', 'Delivery companies')}</h2><div class="row" style="flex-wrap:wrap;margin-bottom:10px">${tabs.map(x => `<button data-t="${x[0]}" class="auto ${S.dlkTab === x[0] ? 'pri' : ''}">${x[1]}</button>`).join('')}</div><div id="dk"></div>`;
    v.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { S.dlkTab = b.dataset.t; shopView(v); });
    const el = v.querySelector('#dk');
    try { if (S.dlkTab === 'co') await shopCompanies(el, v); else if (S.dlkTab === 'set') await shopRouting(el, v); else await shopRequests(el, v); }
    catch (e) { el.innerHTML = `<div class="card mut">${navigator.onLine ? T('تعذّر التحميل', 'Could not load') : T('هذه الصفحة تحتاج إنترنت', 'This page needs internet')}</div>`; }
  }

  async function shopRequests(el, v) {
    const rows = await rpc('list_dlv_requests', {}); const stl = ST();
    el.innerHTML = `${canOp() ? `<button class="pri auto" id="nw">+ ${T('طلب توصيل جديد', 'New delivery request')}</button>` : ''}
     ${rows.map(r => `<div class="card" style="margin-top:10px"><div class="row" style="justify-content:space-between;flex-wrap:wrap"><b>${r.company_name ? '🛵 ' + h(r.company_name) : `<span class="mut">${T('أول شركة تقبل', 'First to accept')}</span>`}</b>${tag(r.status)}</div>
      <div><small class="mut">${T('إلى', 'To')}:</small> ${h(r.to_place)} · ${h(r.recipient_name || '')} <small class="mut">${h(r.recipient_phone || '')}</small></div>
      <div><small>${h(payTxt(r))}</small>${Number(r.goods_amount) ? ` · ${money(r.goods_amount)}` : ''} · ${T('الأجرة', 'Fee')}: <b>${r.fee == null ? '—' : money(r.fee)}</b>${r.fee_state === 'proposed' ? ` <small class="bad">${T('سعر مقترح', 'proposed')}</small>` : ''}${r.courier ? ` · 🛵 ${h(r.courier)}` : ''}</div>
      <small class="mut">${h(dt(r.created_at))}</small>
      <div class="row" style="flex-wrap:wrap;margin-top:6px">${r.status === 'price_pending' && canOp() ? `<button class="auto pri" data-ok="${r.id}">✓ ${T('أوافق على السعر', 'Approve price')}</button><button class="auto bad" data-no="${r.id}">✕ ${T('أرفض', 'Reject')}</button>` : ''}${['sent', 'price_pending', 'accepted', 'assigned'].includes(r.status) && canOp() ? `<button class="auto bad" data-cn="${r.id}">${T('إلغاء الطلب', 'Cancel')}</button>` : ''}<button class="auto" data-tl="${r.id}">🕒 ${T('المراحل', 'Timeline')}</button></div></div>`).join('') || `<div class="card mut" style="margin-top:10px">${t('none')}</div>`}`;
    const nw = el.querySelector('#nw'); if (nw) nw.onclick = () => sendDialog({}, () => shopView(v));
    el.querySelectorAll('[data-tl]').forEach(b => b.onclick = guard(() => timeline(b.dataset.tl)));
    el.querySelectorAll('[data-ok]').forEach(b => b.onclick = guard(async () => { await rpc('dlv_price_decision', { p_req: b.dataset.ok, p_ok: true }); toast('✓'); shopView(v); }));
    el.querySelectorAll('[data-no]').forEach(b => b.onclick = guard(async () => { await rpc('dlv_price_decision', { p_req: b.dataset.no, p_ok: false }); shopView(v); }));
    el.querySelectorAll('[data-cn]').forEach(b => b.onclick = guard(async () => { const r = await askReason(T('إلغاء طلب التوصيل', 'Cancel request'), T('السبب (اختياري)', 'Reason (optional)')); if (r === null) return; await rpc('dlv_cancel', { p_req: b.dataset.cn, p_reason: r || null }); shopView(v); }));
  }

  const priceTable = (list, cls) => `<table class="${cls || ''}" style="max-width:360px"><tr><th>${T('المنطقة', 'Area')}</th><th>${T('الأجرة', 'Fee')}</th></tr>${(list || []).map(p => `<tr><td>${h(p.area)}</td><td>${money(p.price)}</td></tr>`).join('') || `<tr><td colspan="2" class="mut">${t('none')}</td></tr>`}</table>`;

  async function shopCompanies(el, v) {
    const d = await rpc('my_delivery_links'); let a = null; try { a = await rpc('get_business_address'); } catch { }
    const ls = d.links.filter(l => l.status !== 'ended'); const LS = { requested: T('بانتظار موافقة الشركة', 'Waiting for the company'), active: T('مربوط', 'Linked') };
    const inv = ls.filter(l => l.status === 'requested' && l.initiated_by === 'company'); const ls2 = ls.filter(l => !inv.includes(l));
    el.innerHTML = `${a && !a.complete ? `<div class="card" style="border:1px solid var(--gold)">📍 ${T('أكمل عنوان محلك التفصيلي أولاً (الإعدادات) — شرط للربط وإرسال الطلبات.', 'Complete your detailed address first (Settings) — required for linking and sending orders.')} <button class="auto pri" id="ga">${T('إلى الإعدادات', 'Settings')}</button></div>` : ''}
     ${inv.length ? `<div class="card" style="border:1px solid var(--gold)"><h3 style="margin-top:0">🔔 ${T('شركات توصيل تدعوك للربط', 'Delivery companies inviting you')}</h3>${inv.map(l => `<div class="row" style="justify-content:space-between;flex-wrap:wrap;margin:6px 0"><div><b>${h(l.other_name)}</b><br><small class="mut">${h(l.city || '')} ${h(l.neighborhood || '')}</small></div>${canMgr() ? `<div class="row"><button class="auto pri" data-iy="${l.id}">✓ ${T('قبول', 'Accept')}</button><button class="auto bad" data-in="${l.id}">✕</button></div>` : ''}</div>`).join('')}</div>` : ''}
     ${ls2.map(l => `<div class="card"><div class="row" style="justify-content:space-between;flex-wrap:wrap"><div><b>${h(l.other_name)}</b> ${l.is_primary ? `<span class="tag ok">★ ${T('الأساسية', 'Primary')}</span>` : ''}<br><small class="mut">${h(l.city || '')} ${h(l.neighborhood || '')} · ${h(LS[l.status] || l.status)}</small></div>
       <div class="row" style="flex-wrap:wrap">${l.status === 'active' && !l.is_primary && canMgr() ? `<button class="auto" data-pr="${l.id}">★ ${T('اجعلها الأساسية', 'Make primary')}</button>` : ''}${canMgr() ? `<button class="auto bad" data-en="${l.id}">${T('إنهاء الربط', 'End link')}</button>` : ''}</div></div>
       ${l.pending_prices ? `<div class="card" style="background:var(--bg);margin-top:8px"><b class="bad">⚠ ${T('أسعار جديدة بانتظار موافقتك', 'New prices waiting for your approval')}</b><div class="tw">${priceTable(l.pending_prices)}</div>${canMgr() ? `<button class="pri auto" data-ap="${l.id}">✓ ${T('أوافق على الأسعار', 'Approve prices')}</button>` : ''}<div class="mut" style="font-size:12px">${T('الطلبات الجديدة تُحسب بها بعد موافقتك. حتى ذلك الحين تبقى الأسعار المعتمدة سارية.', 'New orders use them after you approve. Until then the approved prices apply.')}</div></div>` : ''}
       ${l.approved_prices ? `<details style="margin-top:8px"><summary>${T('الأسعار المعتمدة', 'Approved prices')}</summary><div class="tw">${priceTable(l.approved_prices)}</div></details>` : `<div class="mut" style="margin-top:6px">${T('لا توجد قائمة أسعار معتمدة — ستحدد الشركة السعر لكل طلب وتوافق عليه أنت.', 'No approved price list — the company will price each order and you approve it.')}</div>`}</div>`).join('') || `<div class="card mut">${T('لا توجد شركات مربوطة بعد.', 'No linked companies yet.')}</div>`}
     ${canMgr() ? `<div class="card"><h3 style="margin-top:0">🔑 ${T('عندي رمز دعوة من شركة', 'I have an invite code')}</h3><div class="row"><input id="cd" dir="ltr" maxlength="12" style="text-transform:uppercase;max-width:200px"><button class="pri auto" id="cdb">${T('اربط', 'Link')}</button></div></div>
      <div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">📍 ${T('شركات التوصيل القريبة', 'Nearby delivery companies')}</h3><button class="auto" id="fd">${T('ابحث', 'Search')}</button></div><div id="fl"></div></div>` : ''}`;
    el.querySelectorAll('[data-iy]').forEach(b => b.onclick = guard(async () => { await rpc('respond_shop_link', { p_link: b.dataset.iy, p_accept: true }); toast('✓'); shopView(v); }));
    el.querySelectorAll('[data-in]').forEach(b => b.onclick = guard(async () => { await rpc('respond_shop_link', { p_link: b.dataset.in, p_accept: false }); shopView(v); }));
    const ga = el.querySelector('#ga'); if (ga) ga.onclick = () => { S.route = 'settings'; render(); };
    el.querySelectorAll('[data-pr]').forEach(b => b.onclick = guard(async () => { await rpc('set_primary_company', { p_link: b.dataset.pr }); shopView(v); }));
    el.querySelectorAll('[data-ap]').forEach(b => b.onclick = guard(async () => { await rpc('approve_link_prices', { p_link: b.dataset.ap }); toast('✓'); shopView(v); }));
    el.querySelectorAll('[data-en]').forEach(b => b.onclick = guard(async () => { if (!confirm(T('إنهاء الربط مع هذه الشركة؟ الطلبات الجارية تستمر.', 'End the link? Open orders continue.'))) return; await rpc('end_delivery_link', { p_link: b.dataset.en }); shopView(v); }));
    const cdb = el.querySelector('#cdb'); if (cdb) cdb.onclick = guard(async () => { await rpc('link_by_code', { p_code: val(el, '#cd') }); toast('✓'); shopView(v); });
    const fd = el.querySelector('#fd'); if (fd) fd.onclick = guard(async () => {
      const cs = await rpc('list_delivery_companies');
      el.querySelector('#fl').innerHTML = `<div class="tw"><table>${cs.map(c => `<tr><td><b>${h(c.name)}</b><br><small class="mut">${h(c.city)} · ${h(c.neighborhood)}${c.same_neighborhood ? ' ★' : ''}</small></td><td>${c.km == null ? '' : c.km + ' ' + T('كم', 'km')}</td><td>${c.link_status === 'active' ? `<span class="tag ok">${T('مربوط', 'Linked')}</span>` : c.link_status === 'requested' ? T('بانتظار الموافقة', 'Pending') : `<button class="auto pri" data-rq="${c.id}">${T('اطلب الربط', 'Request link')}</button>`}</td></tr>`).join('') || `<tr><td class="mut">${t('none')}</td></tr>`}</table></div>`;
      el.querySelectorAll('[data-rq]').forEach(b => b.onclick = guard(async () => { await rpc('request_delivery_link', { p_company: b.dataset.rq }); toast(T('أُرسل طلب الربط', 'Link request sent')); shopView(v); }));
    });
  }

  async function shopRouting(el, v) {
    const d = await rpc('my_delivery_links'); const M = [['primary', T('تلقائياً للشركة الأساسية', 'Automatically to my primary company'), T('كل طلب يذهب للشركة التي اخترتها كأساسية.', 'Every order goes to the company you set as primary.')], ['ask', T('أختار الشركة عند كل طلب', 'I choose per order'), T('تظهر لك قائمة الشركات عند إرسال كل طلب.', 'You pick a company each time.')], ['broadcast', T('لكل الشركات المربوطة — أول من تقبل', 'To all linked — first to accept'), T('يصل الطلب لكل الشركات والأسرع في القبول يأخذه.', 'All linked companies see it; the first to accept gets it.')]];
    el.innerHTML = `<div class="card">${M.map(m => `<label style="display:flex;gap:10px;align-items:flex-start;margin:10px 0"><input type="radio" name="rm" value="${m[0]}" style="width:auto;min-height:0;margin-top:5px" ${d.routing === m[0] ? 'checked' : ''}><span><b>${m[1]}</b><br><small class="mut">${m[2]}</small></span></label>`).join('')}<label style="display:flex;gap:10px;align-items:flex-start;margin:14px 0"><input type="checkbox" id="dsc" style="width:auto;min-height:0;margin-top:5px" ${d.discoverable === false ? '' : 'checked'}><span><b>${T('أسمح لشركات التوصيل القريبة برؤية محلي ودعوتي للربط', 'Let nearby delivery companies see my shop and invite me')}</b><br><small class="mut">${T('يظهر اسم المحل والمدينة والحي فقط. الدعوة لا تُفعَّل إلا بموافقتك.', 'Only shop name, city and neighborhood are shown. A link starts only after you accept.')}</small></span></label><button class="pri auto" id="sv">${t('save')}</button></div>`;
    el.querySelector('#sv').onclick = guard(async () => { await rpc('set_dlv_routing', { p_mode: (el.querySelector('input[name=rm]:checked') || {}).value }); await rpc('set_dlv_discoverable', { p_on: el.querySelector('#dsc').checked }); toast('✓ ' + t('saved')); });
  }

  /* إرسال طلب توصيل (يدوي أو من طلب أونلاين أو فاتورة) */
  async function sendDialog(pre, done) {
    pre = pre || {}; let d;
    try { d = await rpc('my_delivery_links'); } catch { return toast(T('هذه العملية تحتاج إنترنت', 'This needs internet'), true); }
    const act = d.links.filter(l => l.status === 'active');
    if (!act.length) { const m = modal(`<h2>🛵 ${T('لا توجد شركة مربوطة', 'No linked company')}</h2><p class="mut">${T('اربط شركة توصيل أولاً من صفحة «شركات التوصيل».', 'Link a delivery company first from the Delivery companies page.')}</p><div class="row"><button class="pri" id="go">${T('افتح الصفحة', 'Open page')}</button><button id="cx">${t('cancel')}</button></div>`); m.querySelector('#cx').onclick = () => m.remove(); m.querySelector('#go').onclick = () => { m.remove(); S.route = 'dlvlink'; render(); }; return; }
    const prim = act.find(l => l.is_primary);
    const m = modal(`<h2>🛵 ${T('إرسال طلب توصيل', 'Send delivery request')}</h2>
     <label>${T('شركة التوصيل', 'Company')}</label><select id="co">${d.routing === 'ask' ? '' : `<option value="">${d.routing === 'broadcast' ? T('كل الشركات المربوطة (أول من تقبل)', 'All linked (first to accept)') : T('الشركة الأساسية', 'Primary company') + (prim ? ' — ' + h(prim.other_name) : '')}</option>`}${act.map(l => `<option value="${l.other_id}">${h(l.other_name)}</option>`).join('')}</select>
     <label>${T('المنطقة (لحساب الأجرة)', 'Area (for the fee)')}</label><input id="ar" list="dk-ar" autocomplete="off" value="${h(pre.area || '')}"><datalist id="dk-ar"></datalist><div class="mut" id="fp"></div>
     <label>${T('عنوان التسليم بالتفصيل *', 'Drop-off address *')}</label><textarea id="tp" rows="2">${h(pre.to_place || '')}</textarea>
     <div class="mut" style="font-size:13px"><span id="lp">${pre.lat != null ? '✓ ' + T('موقع التسليم محدد', 'Drop-off pin set') : T('موقع التسليم على الخريطة (اختياري):', 'Drop-off map pin (optional):')}</span> <button class="auto" id="lg">📍 ${T('موقعي الحالي', 'My location')}</button> <button class="auto" id="ll">🔗 ${T('الصق رابط خريطة', 'Paste map link')}</button></div>
     <div class="row"><div><label>${T('اسم المستلم', 'Recipient')}</label><input id="rn" value="${h(pre.name || '')}"></div><div><label>${T('هاتف المستلم *', 'Phone *')}</label><input id="rp" dir="ltr" inputmode="tel" value="${h(pre.phone || '')}"></div></div>
     <label>${T('حالة الدفع', 'Payment')}</label>
     <label style="display:flex;gap:8px;align-items:center"><input type="radio" name="pc" value="cod" style="width:auto;min-height:0" ${pre.pay_case === 'prepaid' ? '' : 'checked'}> ${T('الزبون يدفع ثمن البضاعة + الأجرة للطيار', 'Customer pays goods + fee to the courier')}</label>
     <label style="display:flex;gap:8px;align-items:center"><input type="radio" name="pc" value="prepaid" style="width:auto;min-height:0" ${pre.pay_case === 'prepaid' ? 'checked' : ''}> ${T('الزبون دفع لي مسبقاً — أنا أدفع الأجرة فقط', 'Customer already paid me — I pay the fee only')}</label>
     <label style="display:flex;gap:8px;align-items:center"><input type="radio" name="pc" value="purchase" style="width:auto;min-height:0" ${pre.pay_case === 'purchase' ? 'checked' : ''}> ${T('الشركة تشتري الطلب مني وتدفع لي ثمنه، وتحصّل الثمن + الأجرة من الزبون', 'The company buys the order from me, pays me, and collects price + fee from the customer')}</label>
     <div id="gw"><label id="gl">${T('ثمن البضاعة الذي يحصّله الطيار', 'Goods amount the courier collects')}</label><input id="gd" type="number" min="0" step="any" inputmode="decimal" value="${pre.goods || ''}"></div>
     <label>${T('ملاحظة للشركة', 'Note')}</label><input id="nt">
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${T('إرسال', 'Send')}</button><button id="cx">${t('cancel')}</button></div>`);
    const lk = () => act.find(l => l.other_id === val(m, '#co')) || (d.routing === 'primary' ? prim : null);
    const upd = () => {
      const l = lk(); const areas = l && l.approved_prices ? l.approved_prices : []; m.querySelector('#dk-ar').innerHTML = areas.map(p => `<option value="${h(p.area)}">`).join('');
      const pr = areas.find(p => String(p.area).trim().toLowerCase() === val(m, '#ar').trim().toLowerCase());
      m.querySelector('#fp').textContent = !l ? '' : pr ? `${T('الأجرة', 'Fee')}: ${money(pr.price)}` : T('السعر سيحدده مكتب التوصيل وتوافق عليه قبل التنفيذ.', 'The company will set the price and you approve it before dispatch.');
      const pcv = (m.querySelector('input[name=pc]:checked') || {}).value; m.querySelector('#gw').style.display = pcv === 'prepaid' ? 'none' : ''; m.querySelector('#gl').textContent = pcv === 'purchase' ? T('ثمن الطلب الذي ستشتريه الشركة منك *', 'Order price the company will buy from you *') : T('ثمن البضاعة الذي يحصّله الطيار', 'Goods amount the courier collects');
    };
    ['#co', '#ar'].forEach(s => m.querySelector(s).oninput = upd); m.querySelectorAll('input[name=pc]').forEach(x => x.onchange = upd); upd();
    const pin = (la, ln) => { pre.lat = la; pre.lng = ln; m.querySelector('#lp').textContent = '✓ ' + T('موقع التسليم محدد', 'Drop-off pin set'); };
    m.querySelector('#lg').onclick = () => { if (!navigator.geolocation) return toast(T('المتصفح لا يدعم الموقع', 'Geolocation unsupported'), true); navigator.geolocation.getCurrentPosition(p => pin(+p.coords.latitude.toFixed(6), +p.coords.longitude.toFixed(6)), () => toast(T('لم يُسمح بالموقع — الصق رابط خريطة أو اكتب العنوان فقط', 'Blocked — paste a map link or just type the address'), true), { timeout: 15000 }); };
    m.querySelector('#ll').onclick = () => { const x = prompt(T('الصق رابط الموقع من خرائط جوجل/آبل/واز', 'Paste a Google/Apple/Waze map link')); if (!x) return; const r = Common.parseLoc(x); if (!r) return toast(T('لم أجد موقعاً في الرابط', 'No location found in the link'), true); pin(r.lat, r.lng); };
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async e => {
      e.target.disabled = true; if (pre.lat == null) { const r0 = Common.parseLoc(val(m, '#tp')); if (r0) { pre.lat = r0.lat; pre.lng = r0.lng; } }
      try {
        await rpc('send_delivery_request', { p_company: val(m, '#co') || null, p_source: pre.source || 'manual', p_source_id: pre.source_id || null, p_area: val(m, '#ar').trim() || null, p_to_place: val(m, '#tp').trim(), p_to_lat: pre.lat == null ? null : Number(pre.lat), p_to_lng: pre.lng == null ? null : Number(pre.lng), p_recipient_name: val(m, '#rn').trim(), p_recipient_phone: val(m, '#rp').trim(), p_goods: Number(val(m, '#gd')) || 0, p_pay_case: (m.querySelector('input[name=pc]:checked') || {}).value, p_note: val(m, '#nt').trim() || null });
        m.remove(); toast('✓ ' + T('أُرسل الطلب لشركة التوصيل', 'Sent to the delivery company')); if (done) done();
      } catch { e.target.disabled = false; }
    };
  }

  /* ================= الشركة ================= */
  async function coRequests(v) {
    S.dkcTab = S.dkcTab || 'new';
    const rows = await rpc('list_dlv_requests', {}); let cl = []; try { cl = await rpc('list_couriers'); } catch { }
    const grp = { new: r => r.status === 'sent', act: r => ['price_pending', 'accepted', 'assigned', 'picked'].includes(r.status), hist: r => ['delivered', 'failed', 'returned', 'cancelled', 'rejected'].includes(r.status) };
    const cnt = k => rows.filter(grp[k]).length; const list = rows.filter(grp[S.dkcTab]);
    v.innerHTML = `<h2>📥 ${T('الطلبات الواردة من المتاجر', 'Incoming orders from shops')}</h2><div class="row" style="flex-wrap:wrap;margin-bottom:10px">${[['new', T('جديدة', 'New')], ['act', T('قيد التنفيذ', 'In progress')], ['hist', T('السجل', 'History')]].map(x => `<button data-t="${x[0]}" class="auto ${S.dkcTab === x[0] ? 'pri' : ''}">${x[1]} (${cnt(x[0])})</button>`).join('')}</div>
     ${list.map(r => { const fs = r.from_snapshot || {}; return `<div class="card"><div class="row" style="justify-content:space-between;flex-wrap:wrap"><b>🏪 ${h(r.shop_name)}</b>${tag(r.status)}</div>
      <div style="margin-top:6px"><small class="mut">${T('من', 'From')}:</small> ${h(fs.text || '')} ${fs.phone ? `· <a href="tel:${h(fs.phone)}">${h(fs.phone)}</a>` : ''} ${mapLink(fs.lat, fs.lng, (fs.name || '') + ' ' + (fs.text || ''))}</div>
      <div><small class="mut">${T('إلى', 'To')}:</small> ${h(r.to_place)} ${mapLink(r.to_lat, r.to_lng, r.to_place)}${r.area ? ` <span class="tag">${h(r.area)}</span>` : ''}</div>
      <div><small class="mut">${T('المستلم', 'Recipient')}:</small> ${h(r.recipient_name || '')} <a href="tel:${h(r.recipient_phone)}">${h(r.recipient_phone)}</a>${r.courier ? ` · 🛵 ${h(r.courier)}` : ''}</div>
      <div><small>${h(payTxt(r))}</small>${Number(r.goods_amount) ? ` · ${T('بضاعة', 'goods')} <b>${money(r.goods_amount)}</b>` : ''} · ${T('الأجرة', 'Fee')}: <b>${r.fee == null ? '—' : money(r.fee)}</b>${r.fee_state === 'proposed' ? ` <small class="bad">${T('بانتظار موافقة المتجر', 'awaiting shop')}</small>` : ''}</div>
      ${r.note ? `<div class="mut">📝 ${h(r.note)}</div>` : ''}
      <div class="row" style="margin-top:8px;flex-wrap:wrap">${r.status === 'sent' && canOp() ? `${r.fee != null ? `<button class="auto pri" data-ac="${r.id}">✓ ${T('قبول بسعر', 'Accept at')} ${money(r.fee)}</button>` : ''}<button class="auto ${r.fee != null ? '' : 'pri'}" data-pp="${r.id}" data-f="${r.fee == null ? '' : r.fee}">${r.fee != null ? T('قبول بسعر آخر…', 'Accept at another price…') : T('قبول وتحديد السعر…', 'Accept & set price…')}</button>${r.company_name ? `<button class="auto bad" data-rj="${r.id}">✕ ${T('رفض', 'Reject')}</button>` : ''}` : ''}
       ${['accepted', 'assigned'].includes(r.status) && canOp() ? `<button class="auto pri" data-as="${r.id}">🛵 ${r.status === 'accepted' ? T('إسناد لطيار', 'Assign courier') : T('تغيير الطيار', 'Change courier')}</button>` : ''}
       ${r.status === 'assigned' && canOp() ? `<button class="auto" data-pk="${r.id}">📦 ${T('استلمت من المتجر', 'Picked up')}</button>` : ''}
       ${['assigned', 'picked'].includes(r.status) && canOp() ? `<button class="auto pri" data-dv="${r.id}">✓ ${T('تم التسليم', 'Delivered')}</button><button class="auto bad" data-fl="${r.id}">✕ ${T('فشل / مرتجع', 'Failed / returned')}</button>` : ''}
       <button class="auto" data-tl="${r.id}">🕒</button></div></div>`; }).join('') || `<div class="card mut">${t('none')}</div>`}`;
    const re = () => coRequests(v);
    v.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { S.dkcTab = b.dataset.t; re(); });
    v.querySelectorAll('[data-tl]').forEach(b => b.onclick = guard(() => timeline(b.dataset.tl)));
    v.querySelectorAll('[data-ac]').forEach(b => b.onclick = guard(async () => { await rpc('dlv_accept', { p_req: b.dataset.ac }); toast('✓'); re(); }));
    v.querySelectorAll('[data-pp]').forEach(b => b.onclick = guard(async () => {
      const m = modal(`<h2>${T('سعر التوصيل لهذا الطلب', 'Delivery price for this order')}</h2><input id="pr" type="number" min="0" step="any" inputmode="decimal" value="${b.dataset.f}"><div class="mut" style="margin-top:6px">${T('سيصل المتجر إشعاراً ليوافق على السعر قبل التنفيذ.', 'The shop will approve the price before dispatch.')}</div><div class="row" style="margin-top:12px"><button class="pri" id="ok">${T('قبول', 'Accept')}</button><button id="cx">${t('cancel')}</button></div>`);
      m.querySelector('#cx').onclick = () => m.remove();
      m.querySelector('#ok').onclick = async () => { const p = val(m, '#pr'); if (p === '' || !(Number(p) >= 0)) return toast(T('اكتب السعر', 'Enter the price'), true); try { await rpc('dlv_accept', { p_req: b.dataset.pp, p_fee: Number(p) }); m.remove(); re(); } catch { } };
    }));
    v.querySelectorAll('[data-rj]').forEach(b => b.onclick = guard(async () => { const r = await askReason(T('رفض الطلب', 'Reject order'), T('السبب (اختياري)', 'Reason (optional)')); if (r === null) return; await rpc('dlv_reject', { p_req: b.dataset.rj, p_reason: r || null }); re(); }));
    v.querySelectorAll('[data-as]').forEach(b => b.onclick = guard(async () => {
      const act = cl.filter(c => c.is_active); if (!act.length) return toast(T('أضف طياراً أولاً من صفحة الطيارين', 'Add a courier first'), true);
      const m = modal(`<h2>🛵 ${T('إسناد لطيار', 'Assign courier')}</h2><select id="c">${act.map(c => `<option value="${c.id}">${h(c.name)}</option>`).join('')}</select><div class="row" style="margin-top:12px"><button class="pri" id="ok">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
      m.querySelector('#cx').onclick = () => m.remove(); m.querySelector('#ok').onclick = async () => { try { await rpc('dlv_assign', { p_req: b.dataset.as, p_courier: val(m, '#c') }); m.remove(); re(); } catch { } };
    }));
    v.querySelectorAll('[data-pk]').forEach(b => b.onclick = guard(async () => {
      const r = rows.find(x => x.id === b.dataset.pk);
      if (r && r.pay_case === 'purchase') {
        await loadAccounts();
        const m = modal(`<h2>📦 ${T('استلام الطلب من المتجر', 'Pick up from the shop')}</h2><p>${T('ستدفع للمتجر ثمن الطلب', 'You pay the shop the order price')}: <b>${money(r.goods_amount)}</b></p><label>${T('من أي صندوق/بنك دفعت؟', 'Paid from which account?')}</label><select id="ac">${S.accounts.map(a => `<option value="${a.id}">${h(a.name)}</option>`).join('')}</select><div class="row" style="margin-top:12px"><button class="pri" id="ok">✓ ${T('دفعت واستلمت', 'Paid & picked up')}</button><button id="cx">${t('cancel')}</button></div>`);
        m.querySelector('#cx').onclick = () => m.remove(); m.querySelector('#ok').onclick = async e => { e.target.disabled = true; try { await rpc('dlv_pickup', { p_req: r.id, p_account: val(m, '#ac') }); m.remove(); re(); } catch { e.target.disabled = false; } };
        return;
      }
      await rpc('dlv_pickup', { p_req: b.dataset.pk }); re(); }));
    v.querySelectorAll('[data-dv]').forEach(b => b.onclick = guard(async () => { await rpc('dlv_deliver', { p_req: b.dataset.dv, p_payment_account: null }); toast('✓'); re(); }));
    v.querySelectorAll('[data-fl]').forEach(b => b.onclick = guard(async () => {
      const m = modal(`<h2>${T('تعذّر التسليم', 'Delivery failed')}</h2><label>${T('السبب *', 'Reason *')}</label><input id="rs"><label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="rt" style="width:auto;min-height:0"> ${T('رجعت البضاعة للمتجر', 'Goods returned to the shop')}</label><div class="row" style="margin-top:12px"><button class="pri" id="ok">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
      m.querySelector('#cx').onclick = () => m.remove(); m.querySelector('#ok').onclick = async () => { if (!val(m, '#rs').trim()) return toast(T('اكتب سبب عدم التسليم', 'Enter the reason'), true); try { await rpc('dlv_fail', { p_req: b.dataset.fl, p_reason: val(m, '#rs').trim(), p_returned: m.querySelector('#rt').checked }); m.remove(); re(); } catch { } };
    }));
  }

  async function coLinks(v) {
    let d = (await rpc('my_delivery_links')) || {}; d.links = d.links || []; let code = ''; let prices = []; let n = null;
    if (canMgr()) { try { code = await rpc('get_my_dlv_code'); prices = await rpc('get_dlv_prices'); } catch { } }
    const rq = d.links.filter(l => l.status === 'requested' && l.initiated_by === 'shop'), act = d.links.filter(l => l.status === 'active'), waitShop = d.links.filter(l => l.status === 'requested' && l.initiated_by === 'company');
    const msg = `${T('مرحباً، ندعوك للربط مع شركة التوصيل', 'Hello, we invite you to link with our delivery company')} ${S.ctx.tenant.name}.\n${T('ادخل برنامج أَبْصِر ← شركات التوصيل ← «عندي رمز دعوة» واكتب الرمز', 'Open Absir → Delivery companies → “I have an invite code”')}: ${code}`;
    v.innerHTML = `<h2>🏪 ${T('المتاجر المربوطة والأسعار', 'Linked shops & prices')}</h2>
     ${rq.length ? `<div class="card" style="border:1px solid var(--gold)"><h3 style="margin-top:0">🔔 ${T('طلبات ربط جديدة', 'New link requests')}</h3>${rq.map(l => `<div class="row" style="justify-content:space-between;flex-wrap:wrap;margin:6px 0"><div><b>${h(l.other_name)}</b><br><small class="mut">${h(l.address || '')} ${mapLink(l.lat, l.lng, (l.other_name || '') + ' ' + (l.address || ''))}</small></div>${canMgr() ? `<div class="row"><button class="auto pri" data-y="${l.id}">✓ ${T('قبول', 'Accept')}</button><button class="auto bad" data-n="${l.id}">✕</button></div>` : ''}</div>`).join('')}</div>` : ''}
     ${waitShop.length ? `<div class="card"><b>${T('دعوات بانتظار رد المتجر', 'Invitations waiting for the shop')}:</b> ${waitShop.map(l => h(l.other_name)).join('، ')}</div>` : ''}
     <div class="card"><h3 style="margin-top:0">${T('المتاجر المربوطة', 'Linked shops')} (${act.length})</h3>${act.map(l => `<div class="row" style="justify-content:space-between;flex-wrap:wrap;margin:6px 0"><div><b>${h(l.other_name)}</b> ${l.pending_prices ? `<span class="tag bad">${T('أسعار بانتظار موافقته', 'prices awaiting approval')}</span>` : ''}<br><small class="mut">${h(l.address || '')} ${mapLink(l.lat, l.lng, (l.other_name || '') + ' ' + (l.address || ''))}</small></div>${canMgr() ? `<button class="auto bad" data-e="${l.id}">${T('إنهاء الربط', 'End')}</button>` : ''}</div>`).join('') || `<div class="mut">${t('none')}</div>`}</div>
     ${canMgr() ? `<div class="card"><h3 style="margin-top:0">🔑 ${T('دعوة متجر', 'Invite a shop')}</h3><div class="row" style="flex-wrap:wrap;align-items:center"><b dir="ltr" style="font-size:22px;letter-spacing:2px">${h(code)}</b><button class="auto" id="cc">📋 ${T('نسخ الدعوة', 'Copy invite')}</button><a class="auto" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}"><button>${T('واتساب', 'WhatsApp')}</button></a></div></div>
      <div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">📍 ${T('متاجر ومطاعم قريبة منك', 'Shops near you')}</h3><button class="auto" id="fs">${T('اعرض', 'Show')}</button></div><div id="sl"></div></div>
      <div class="card"><h3 style="margin-top:0">💲 ${T('قائمة أسعار التوصيل حسب المنطقة', 'Delivery price list by area')}</h3><div class="mut" style="font-size:13px;margin-bottom:6px">${T('اكتب اسم المنطقة كما سيكتبه المتجر (مثلاً: الرمال، تل الهوا). التغيير لا يسري على المتجر إلا بعد موافقته، وتبقى أسعاره المعتمدة سارية حتى ذلك.', 'Area names as shops will type them. Changes apply for a shop only after it approves; its approved prices stay valid until then.')}</div>
       <div id="pl"></div><div class="row" style="margin-top:8px"><button class="auto" id="pa">+ ${T('منطقة', 'Area')}</button><button class="pri auto" id="ps">${t('save')}</button></div></div>` : ''}`;
    const re = () => coLinks(v);
    v.querySelectorAll('[data-y]').forEach(b => b.onclick = guard(async () => { await rpc('respond_delivery_link', { p_link: b.dataset.y, p_accept: true }); toast('✓'); re(); }));
    v.querySelectorAll('[data-n]').forEach(b => b.onclick = guard(async () => { await rpc('respond_delivery_link', { p_link: b.dataset.n, p_accept: false }); re(); }));
    v.querySelectorAll('[data-e]').forEach(b => b.onclick = guard(async () => { if (!confirm(T('إنهاء الربط مع هذا المتجر؟', 'End link with this shop?'))) return; await rpc('end_delivery_link', { p_link: b.dataset.e }); re(); }));
    const fs = v.querySelector('#fs'); if (fs) fs.onclick = guard(async () => {
      const ss = await rpc('list_shops_nearby');
      v.querySelector('#sl').innerHTML = `<div class="tw"><table>${ss.map(c => `<tr><td><b>${h(c.name)}</b><br><small class="mut">${h(c.city)} · ${h(c.neighborhood)}${c.same_neighborhood ? ' ★' : ''}</small></td><td>${c.km == null ? '' : c.km + ' ' + T('كم', 'km')}</td><td>${c.link_status === 'active' ? `<span class="tag ok">${T('مربوط', 'Linked')}</span>` : c.link_status === 'requested' ? T('بانتظار الرد', 'Pending') : `<button class="auto pri" data-iv="${c.id}">${T('أرسل طلب ربط', 'Send link request')}</button>`}</td></tr>`).join('') || `<tr><td class="mut">${T('لا توجد متاجر ظاهرة بعد', 'No visible shops yet')}</td></tr>`}</table></div>`;
      v.querySelectorAll('[data-iv]').forEach(b => b.onclick = guard(async () => { await rpc('invite_shop', { p_shop: b.dataset.iv }); toast(T('أُرسل طلب الربط للمتجر', 'Link request sent to the shop')); re(); }));
    });
    const cc = v.querySelector('#cc'); if (cc) cc.onclick = () => { navigator.clipboard?.writeText(msg); toast(t('copied')); };
    if (canMgr()) {
      const draw = () => { v.querySelector('#pl').innerHTML = `<table style="max-width:420px">${prices.map((p, i) => `<tr><td><input data-a="${i}" value="${h(p.area)}" placeholder="${T('المنطقة', 'Area')}"></td><td><input data-p="${i}" type="number" min="0" step="any" inputmode="decimal" value="${p.price}" style="width:90px"></td><td><button class="auto bad" data-d="${i}">✕</button></td></tr>`).join('')}</table>`;
        v.querySelectorAll('[data-a]').forEach(e => e.oninput = () => { prices[+e.dataset.a].area = e.value; }); v.querySelectorAll('[data-p]').forEach(e => e.oninput = () => { prices[+e.dataset.p].price = e.value; });
        v.querySelectorAll('[data-d]').forEach(e => e.onclick = () => { prices.splice(+e.dataset.d, 1); draw(); }); };
      draw(); v.querySelector('#pa').onclick = () => { prices.push({ area: '', price: '' }); draw(); };
      v.querySelector('#ps').onclick = guard(async () => { const n2 = await rpc('set_dlv_prices', { p_prices: prices.filter(p => String(p.area).trim() !== '').map(p => ({ area: String(p.area).trim(), price: String(Number(p.price) || 0) })) }); toast('✓ ' + t('saved') + (n2 ? ` — ${n2} ${T('متجر سيُطلب منه الموافقة', 'shop(s) will be asked to approve')}` : '')); re(); });
    }
  }

  return { shopView: v => shopView(v), coRequests, coLinks, sendDialog, timeline };
})();
