/* نموذج شركات التوصيل: الطلبات + الطيارون + الكشوف */
const DLV = (() => {
  const T = PP.T;
  Object.assign(TX.ar, { dlvco: 'التوصيل', dlvlink: 'شركات التوصيل' }); Object.assign(TX.en, { dlvco: 'Dispatch', dlvlink: 'Delivery companies' }); Object.assign(TX.ms, { dlvco: 'Penghantaran' });
  const NAVS = { owner: ['dlvhome', 'dlvreq', 'dlvlinks', 'dlvco', 'dlvcou', 'customers', 'buy', 'cash', 'dlvrep', 'reports', 'staff', 'backup', 'inbox', 'feedback', 'settings', 'billing'], manager: ['dlvhome', 'dlvreq', 'dlvlinks', 'dlvco', 'dlvcou', 'customers', 'buy', 'cash', 'dlvrep', 'reports', 'staff', 'backup', 'inbox', 'feedback', 'settings'], accountant: ['dlvhome', 'dlvreq', 'dlvlinks', 'dlvco', 'dlvcou', 'customers', 'buy', 'cash', 'dlvrep', 'reports', 'backup', 'inbox'], cashier: ['dlvhome', 'dlvreq', 'dlvco', 'customers'] };
  const LBL = () => ({ dlvhome: T('لوحة التوصيل', 'Dashboard'), dlvreq: T('الطلبات الواردة', 'Incoming orders'), dlvlinks: T('المتاجر والأسعار', 'Shops & prices'), dlvco: T('سجل الطلبات', 'Orders log'), dlvcou: T('الطيارون', 'Couriers'), dlvrep: T('تقارير التوصيل', 'Delivery reports'), customers: T('العملاء (متاجر ومباشرون)', 'Clients'), buy: T('المصاريف والموردون والموظفون', 'Expenses, suppliers & staff'), cash: T('الصناديق والبنوك', 'Cash & banks') });
  const today = () => new Date().toLocaleDateString('en-CA');
  const mstart = () => today().slice(0, 8) + '01';
  const canMgr = () => ['owner', 'manager'].includes(S.ctx.role) && !isRO();
  const canAcc = () => ['owner', 'manager', 'accountant'].includes(S.ctx.role);
  const canOrd = () => ['owner', 'manager', 'accountant', 'cashier'].includes(S.ctx.role) && !isRO();
  const ST = () => ({ new: T('جديد', 'New'), delivered: T('تم التسليم', 'Delivered'), cancelled: T('ملغي', 'Cancelled'), void: T('ملغى بقيد عكسي', 'Voided') });
  const PAYTO = () => ({ courier: T('يقبضها الطيار من المستلم', 'Courier collects it'), office: T('تُدفع للمكتب مباشرة', 'Paid to the office'), customer: T('تُحسب على حساب الزبون', 'Charged to customer account') });
  const rule = c => c.pay_mode === 'percent' ? `${+c.pay_value}% ${T('من الأجرة', 'of the fee')}` : c.pay_mode === 'fixed' ? `${money(c.pay_value)} ${T('لكل طلب', 'per order')}` : T('يحدَّد لكل طلب', 'set per order');
  const balTxt = b => { b = Number(b) || 0; return b > 0 ? `<span class="bad">${T('عليه لنا', 'Owes us')} ${money(b)}</span>` : b < 0 ? `<span class="ok">${T('له علينا', 'We owe him')} ${money(-b)}</span>` : `<span class="mut">${T('مسدَّد', 'Settled')}</span>`; };
  const owedTxt = (o, cname) => {
    const f = Number(o.fee) || 0, g = Number(o.goods_amount) || 0, cm = Number(o.commission) || 0; const L = [];
    if (o.status !== 'delivered') return '';
    if (o.fee_paid_to === 'courier' && f) L.push(`<span class="bad">${T('لنا عند الطيار', 'Courier owes')} ${money(f)}</span>`);
    if (o.fee_paid_to === 'customer' && f) L.push(`<span class="bad">${T('لنا عند الزبون', 'Customer owes')} ${money(f)}</span>`);
    if (g) { L.push(`<span class="bad">${T('لنا عند الطيار (بضاعة)', 'Courier owes (goods)')} ${money(g)}</span>`); L.push(`<span class="ok">${T('للزبون علينا', 'We owe customer')} ${money(g)}</span>`); }
    if (cm) L.push(`<span class="ok">${T('للطيار علينا', 'We owe courier')} ${money(cm)}</span>`);
    return L.join('<br>');
  };
  const comOf = (c, fee) => !c ? 0 : c.pay_mode === 'percent' ? Math.round(fee * c.pay_value) / 100 : c.pay_mode === 'fixed' ? Number(c.pay_value) : 0;
  const pOf = id => (S.parties || []).find(p => p.party_id === id) || { party_id: id, name: '', balance: 0 };

  async function view(v) {
    S.dtab = S.dtab || 'orders';
    const tabs = [['orders', T('الطلبات', 'Orders')], ['couriers', T('الطيارون', 'Couriers')]].concat(canAcc() ? [['rep', T('الكشوف والتقارير', 'Statements & reports')]] : []);
    v.innerHTML = `<h2>🛵 ${t('dlvco')}</h2><div class="row" style="flex-wrap:wrap;margin-bottom:10px">${tabs.map(x => `<button data-dt="${x[0]}" class="${S.dtab === x[0] ? 'pri' : ''}">${x[1]}</button>`).join('')}</div><div id="dtb"></div>`;
    v.querySelectorAll('[data-dt]').forEach(b => b.onclick = () => { S.dtab = b.dataset.dt; view(v); });
    const tb = v.querySelector('#dtb');
    await loadParties(true);
    if (S.dtab === 'couriers') return couriers(tb, v); if (S.dtab === 'rep') return reports(tb, v); return orders(tb, v);
  }

  async function orders(tb, v) {
    const f = S.dflt || (S.dflt = { from: today(), to: today(), st: '' });
    const cl = await rpc('list_couriers'); const cmap = {}; cl.forEach(c => cmap[c.id] = c);
    let qy = sb.from('delivery_orders').select('*').gte('order_date', f.from).lte('order_date', f.to).order('order_no', { ascending: false }).limit(300); if (f.st) qy = qy.eq('status', f.st);
    const rows = (await q(qy)) || []; const stl = ST();
    tb.innerHTML = `<div class="row" style="flex-wrap:wrap;align-items:flex-end">${canOrd() ? `<button class="pri auto" id="no">+ ${T('طلب جديد', 'New order')}</button>` : ''}
      <div><label>${t('from') || T('من', 'From')}</label><input type="date" id="f" value="${f.from}"></div><div><label>${T('إلى', 'To')}</label><input type="date" id="t" value="${f.to}"></div>
      <div><label>${T('الحالة', 'Status')}</label><select id="s"><option value="">${T('الكل', 'All')}</option>${Object.entries(stl).map(([k, x]) => `<option value="${k}" ${f.st === k ? 'selected' : ''}>${x}</option>`).join('')}</select></div></div>
     <div class="card tw" style="margin-top:10px"><table><tr><th>#</th><th>${T('الوقت', 'Time')}</th><th>${T('من → إلى', 'From → To')}</th><th>${T('المستلم', 'Recipient')}</th><th>${T('الطيار', 'Courier')}</th><th>${T('الأجرة', 'Fee')}</th><th>${T('عمولة الطيار', 'Courier cut')}</th><th>${T('بضاعة محصّلة', 'Goods collected')}</th><th>${T('حصة الشركة', 'Company share')}</th><th>${T('الذمم (لنا / علينا)', 'Balances')}</th><th>${T('الحالة', 'Status')}</th><th></th></tr>
      ${rows.map(o => `<tr><td>${o.order_no}</td><td>${h(PP.dt(o.order_date, o.created_at))}${o.delivered_at ? `<br><small class="mut">✓ ${h(PP.dt(o.order_date, o.delivered_at))}</small>` : ''}</td><td>${h(o.from_place || '—')} <a target="_blank" rel="noopener" href="${h(Common.mapHref(o.from_lat, o.from_lng, o.from_place))}">🗺</a> → ${h(o.to_place || '—')} <a target="_blank" rel="noopener" href="${h(Common.mapHref(o.to_lat, o.to_lng, o.to_place))}">🗺</a></td><td>${h(o.recipient_name || '')}<br><small class="mut">${h(o.recipient_phone || '')}</small>${o.customer_party ? `<br><small class="mut">🧾 ${h(pOf(o.customer_party).name)}</small>` : ''}</td>
       <td>${o.courier_id && cmap[o.courier_id] ? h(cmap[o.courier_id].name) : '<span class="bad">—</span>'}</td><td>${money(o.fee)}<br><small class="mut">${h(PAYTO()[o.fee_paid_to])}</small></td><td>${money(o.commission)}</td><td>${Number(o.goods_amount) ? money(o.goods_amount) : ''}</td><td>${o.status === 'delivered' ? money(Number(o.fee) - Number(o.commission)) : ''}</td><td><small>${owedTxt(o)}</small></td>
       <td><span class="tag ${o.status === 'delivered' ? '' : o.status === 'new' ? '' : 'bad'}">${stl[o.status]}</span>${o.void_reason ? `<br><small class="mut">${h(o.void_reason)}</small>` : ''}</td>
       <td><div class="row" style="flex-wrap:wrap">${o.status === 'new' && canOrd() ? `<button class="auto pri" data-dl="${o.id}">✓ ${T('تم التسليم', 'Delivered')}</button><button class="auto" data-as="${o.id}">🛵</button><button class="auto" data-fe="${o.id}" data-f="${o.fee}" title="${T('تعديل الأجرة', 'Edit fee')}">💲</button>${o.source === 'portal' ? `<span class="tag">${T('من العميل', 'client')}</span>` : ''}<button class="auto bad" data-cn="${o.id}">✕</button>` : ''}${o.status === 'delivered' && canAcc() && !isRO() ? `<button class="auto bad" data-vd="${o.id}" title="${T('إلغاء بقيد عكسي', 'Void')}">↩</button>` : ''}</div></td></tr>`).join('') || `<tr><td colspan="10" class="mut">${t('none')}</td></tr>`}</table></div>`;
    tb.querySelectorAll('[data-fe]').forEach(b => b.onclick = () => { const m = modal(`<h2>💲 ${T('أجرة التوصيل', 'Delivery fee')}</h2><input id="fe" type="number" min="0" step="any" inputmode="decimal" value="${b.dataset.f}"><div class="row" style="margin-top:12px"><button class="pri" id="ok">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`); m.querySelector('#cx').onclick = () => m.remove(); m.querySelector('#ok').onclick = async () => { try { await rpc('set_delivery_order_fee', { p_id: b.dataset.fe, p_fee: Number(val(m, '#fe')) }); m.remove(); orders(tb, v); } catch { } }; });
    const chg = () => { f.from = val(tb, '#f') || f.from; f.to = val(tb, '#t') || f.to; f.st = val(tb, '#s'); orders(tb, v); };
    ['#f', '#t', '#s'].forEach(s => tb.querySelector(s).onchange = chg);
    const no = tb.querySelector('#no'); if (no) no.onclick = async () => { let recent = []; try { recent = await q(sb.from('delivery_orders').select('from_place,to_place,recipient_name,recipient_phone,customer_party').order('created_at', { ascending: false }).limit(400)); } catch { } orderForm(cl, () => orders(tb, v), recent); };
    tb.querySelectorAll('[data-dl]').forEach(b => b.onclick = () => deliver(rows.find(x => x.id === b.dataset.dl), () => orders(tb, v)));
    tb.querySelectorAll('[data-as]').forEach(b => b.onclick = () => assign(rows.find(x => x.id === b.dataset.as), cl, () => orders(tb, v)));
    tb.querySelectorAll('[data-cn]').forEach(b => b.onclick = async () => { const r = prompt(T('سبب الإلغاء (اختياري)', 'Reason (optional)')); if (r === null) return; try { await rpc('cancel_delivery_order', { p_id: b.dataset.cn, p_reason: r || null }); orders(tb, v); } catch { } });
    tb.querySelectorAll('[data-vd]').forEach(b => b.onclick = async () => { const r = prompt(T('سبب الإلغاء بقيد عكسي', 'Reason for voiding')); if (!r) return; try { await rpc('void_delivery_order', { p_id: b.dataset.vd, p_reason: r }); orders(tb, v); } catch { } });
  }

  function orderForm(cl, done, recent) {
    recent = recent || []; const uniq = k => [...new Set(recent.map(r => r[k]).filter(Boolean))].slice(0, 40);
    const act = cl.filter(c => c.is_active); const custs = (S.parties || []).filter(p => p.is_customer);
    const m = modal(`<h2>🛵 ${T('طلب توصيل جديد', 'New delivery order')}</h2>
     <label>${T('من وين (الاستلام)', 'From (pickup)')}</label><input id="fr" list="dl-fr" autocomplete="off"><label>${T('إلى وين (التسليم)', 'To (drop-off)')}</label><input id="to" list="dl-to" autocomplete="off">
     <datalist id="dl-fr">${uniq('from_place').map(x => `<option value="${h(x)}">`).join('')}</datalist><datalist id="dl-to">${uniq('to_place').map(x => `<option value="${h(x)}">`).join('')}</datalist><datalist id="dl-ph">${uniq('recipient_phone').map(x => `<option value="${h(x)}">`).join('')}</datalist><datalist id="dl-rn">${uniq('recipient_name').map(x => `<option value="${h(x)}">`).join('')}</datalist>
     <div class="row"><div><label>${T('اسم المستلم', 'Recipient name')}</label><input id="rn" list="dl-rn" autocomplete="off"></div><div><label>${T('هاتف المستلم', 'Recipient phone')}</label><input id="rp" dir="ltr" inputmode="tel" list="dl-ph" autocomplete="off"></div></div>
     <label>${T('الزبون صاحب الطلب (محل/مطعم — اختياري)', 'Customer account (shop/restaurant — optional)')}</label><select id="cu"><option value="">—</option>${custs.map(p => `<option value="${p.party_id}">${h(p.name)}</option>`).join('')}</select>
     <label>${T('الطيار', 'Courier')}</label><select id="co"><option value="">${T('— عيّنه لاحقاً —', '— assign later —')}</option>${act.map(c => `<option value="${c.id}">${h(c.name)} (${h(rule(c))})</option>`).join('')}</select>
     <div class="row"><div><label>${T('أجرة التوصيل', 'Delivery fee')}</label><input id="fe" type="number" min="0" step="any" inputmode="decimal" value="0"></div><div><label>${T('مبلغ البضاعة المحصّل من المستلم (إن وُجد)', 'Goods amount collected (if any)')}</label><input id="gd" type="number" min="0" step="any" inputmode="decimal" value="0"></div></div>
     <label>${T('من يستلم الأجرة؟', 'Who receives the fee?')}</label><select id="pt">${Object.entries(PAYTO()).map(([k, x]) => `<option value="${k}">${x}</option>`).join('')}</select>
     <label>${T('عمولة الطيار (اتركها فارغة ليحسبها البرنامج)', "Courier's cut (leave empty to auto-calculate)")}</label><input id="cm" type="number" min="0" step="any" inputmode="decimal"><div class="mut" id="ch"></div>
     <label>${T('ملاحظة', 'Note')}</label><input id="nt">
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    const upd = () => { const c = act.find(x => x.id === val(m, '#co')); const fee = Number(val(m, '#fe')) || 0; m.querySelector('#ch').textContent = c ? `${T('عمولته المحسوبة', 'Calculated cut')}: ${money(comOf(c, fee))} (${rule(c)})` : ''; };
    ['#co', '#fe'].forEach(s => m.querySelector(s).oninput = upd); upd();
    const memo = m.querySelector('#rp'); memo.onchange = memo.oninput = () => { const r = recent.find(x => x.recipient_phone && x.recipient_phone === memo.value.trim()); if (!r) return; if (!val(m, '#rn')) m.querySelector('#rn').value = r.recipient_name || ''; if (!val(m, '#to')) m.querySelector('#to').value = r.to_place || ''; };
    m.querySelector('#cu').onchange = () => { const r = recent.find(x => x.customer_party && x.customer_party === val(m, '#cu')); if (r && !val(m, '#fr')) m.querySelector('#fr').value = r.from_place || ''; };
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async e => {
      e.target.disabled = true;
      try { await rpc('create_delivery_order', { p_from: val(m, '#fr'), p_to: val(m, '#to'), p_recipient_name: val(m, '#rn'), p_recipient_phone: val(m, '#rp'), p_customer: val(m, '#cu') || null, p_courier: val(m, '#co') || null, p_fee: Number(val(m, '#fe')) || 0, p_goods: Number(val(m, '#gd')) || 0, p_fee_paid_to: val(m, '#pt'), p_commission: val(m, '#cm') === '' ? null : Number(val(m, '#cm')), p_note: val(m, '#nt').trim() || null }); m.remove(); toast('✓ ' + t('saved')); done(); }
      catch { e.target.disabled = false; }
    };
  }

  function assign(o, cl, done) {
    const act = cl.filter(c => c.is_active);
    const m = modal(`<h2>🛵 ${T('تعيين الطيار', 'Assign courier')} — #${o.order_no}</h2><label>${T('الطيار', 'Courier')}</label><select id="co">${act.map(c => `<option value="${c.id}" ${c.id === o.courier_id ? 'selected' : ''}>${h(c.name)} (${h(rule(c))})</option>`).join('')}</select>
     <label>${T('عمولته (فارغ = حساب تلقائي)', 'Cut (empty = auto)')}</label><input id="cm" type="number" min="0" step="any"><div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { try { await rpc('assign_delivery_courier', { p_id: o.id, p_courier: val(m, '#co'), p_commission: val(m, '#cm') === '' ? null : Number(val(m, '#cm')) }); m.remove(); done(); } catch { } };
  }

  async function deliver(o, done) {
    let acc = null;
    if (o.fee_paid_to === 'office' && Number(o.fee) > 0) {
      await loadAccounts();
      const m = modal(`<h2>${T('تأكيد التسليم', 'Confirm delivery')} #${o.order_no}</h2><label>${T('وين استلمت الأجرة؟', 'Where did you receive the fee?')}</label><select id="ac">${S.accounts.map(a => `<option value="${a.id}">${h(a.name)}</option>`).join('')}</select>
       <div class="row" style="margin-top:14px"><button class="pri" id="sv">✓ ${T('تم التسليم', 'Delivered')}</button><button id="cx">${t('cancel')}</button></div>`);
      m.querySelector('#cx').onclick = () => m.remove();
      m.querySelector('#sv').onclick = async e => { e.target.disabled = true; try { await rpc('deliver_delivery_order', { p_id: o.id, p_payment_account: val(m, '#ac') }); m.remove(); toast('✓'); done(); } catch { e.target.disabled = false; } };
      return;
    }
    try { await rpc('deliver_delivery_order', { p_id: o.id, p_payment_account: acc }); toast('✓'); done(); } catch { }
  }

  async function couriers(tb, v) {
    const cl = await rpc('list_couriers');
    tb.innerHTML = `${canMgr() ? `<button class="pri auto" id="nc">+ ${T('طيار جديد', 'New courier')}</button>` : ''}
     <div class="card tw" style="margin-top:10px"><table><tr><th>${T('الطيار', 'Courier')}</th><th>${T('طريقة حساب عمولته', 'Cut rule')}</th><th>${T('رصيده', 'Balance')}</th><th></th></tr>
     ${cl.map(c => `<tr style="${c.is_active ? '' : 'opacity:.55'}"><td><b>${h(c.name)}</b><br><small class="mut">${h(c.phone || '')}</small></td><td>${h(rule(c))}</td><td>${balTxt(c.balance)}</td>
      <td><div class="row" style="flex-wrap:wrap"><button class="auto" data-st="${c.id}">📄 ${T('كشف حسابه', 'Statement')}</button>${canAcc() && !isRO() ? `<button class="auto pri" data-se="${c.id}">💵 ${T('تسوية', 'Settle')}</button>` : ''}${canMgr() ? `<button class="auto" data-ed="${c.id}">✎</button>` : ''}</div></td></tr>`).join('') || `<tr><td colspan="4" class="mut">${t('none')}</td></tr>`}</table></div>
     <div class="mut" style="margin-top:8px">${T('الرصيد = الفرق بين ما قبضه الطيار نيابةً عنا (أجور وبضاعة) وبين عمولته. «عليه لنا» أي يجب أن يسلّمنا، «له علينا» أي يجب أن ندفع له.', 'Balance = what the courier collected for us (fees and goods) minus his cut.')}</div>`;
    const nc = tb.querySelector('#nc'); if (nc) nc.onclick = () => courierForm(null, () => couriers(tb, v));
    tb.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => courierForm(cl.find(x => x.id === b.dataset.ed), () => couriers(tb, v)));
    tb.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { const c = cl.find(x => x.id === b.dataset.st); PP.showStatement({ ...pOf(c.party_id), party_id: c.party_id, name: c.name, phone: c.phone, balance: c.balance }, '', '', false); });
    tb.querySelectorAll('[data-se]').forEach(b => b.onclick = () => settle(cl.find(x => x.id === b.dataset.se), () => couriers(tb, v)));
  }

  function courierForm(c, done) {
    const m = modal(`<h2>🛵 ${c ? T('تعديل طيار', 'Edit courier') : T('طيار جديد', 'New courier')}</h2>
     <label>${T('الاسم', 'Name')}</label><input id="n" value="${h(c ? c.name : '')}"><label>${T('الهاتف', 'Phone')}</label><input id="p" dir="ltr" inputmode="tel" value="${h(c ? c.phone || '' : '')}">
     <label>${T('كيف تُحسب عمولته؟ (أنت تحددها)', 'How is his cut calculated?')}</label><select id="md"><option value="percent">${T('نسبة مئوية من أجرة الطلب', 'Percentage of the order fee')}</option><option value="fixed">${T('مبلغ ثابت لكل طلب', 'Fixed amount per order')}</option><option value="manual">${T('أحدّدها في كل طلب', 'I set it on each order')}</option></select>
     <div id="vw"><label id="vl"></label><input id="v" type="number" min="0" step="any" inputmode="decimal" value="${c ? +c.pay_value : ''}"></div>
     ${c ? `<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="ac" style="width:auto;min-height:0" ${c.is_active ? 'checked' : ''}> ${T('فعّال', 'Active')}</label>` : ''}
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#md').value = c ? c.pay_mode : 'percent';
    const upd = () => { const k = val(m, '#md'); m.querySelector('#vw').style.display = k === 'manual' ? 'none' : ''; m.querySelector('#vl').textContent = k === 'percent' ? T('النسبة % (مثلاً 30)', 'Percent (e.g. 30)') : T('المبلغ لكل طلب', 'Amount per order'); };
    m.querySelector('#md').onchange = upd; upd();
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async e => {
      e.target.disabled = true;
      try {
        const a = { p_name: val(m, '#n').trim(), p_phone: val(m, '#p').trim() || null, p_mode: val(m, '#md'), p_value: Number(val(m, '#v')) || 0 };
        if (c) await rpc('update_courier', { p_id: c.id, ...a, p_active: m.querySelector('#ac').checked, p_note: c.note }); else await rpc('create_courier', a);
        m.remove(); toast('✓ ' + t('saved')); done();
      } catch { e.target.disabled = false; }
    };
  }

  async function settle(c, done) {
    await loadAccounts(); const b = Number(c.balance) || 0;
    const m = modal(`<h2>💵 ${T('تسوية مع الطيار', 'Settle with courier')}: ${h(c.name)}</h2><div class="total">${balTxt(b)}</div>
     <label>${T('نوع التسوية', 'Type')}</label><select id="dr"><option value="collect" ${b >= 0 ? 'selected' : ''}>${T('استلمت منه مبلغاً', 'I received money from him')}</option><option value="pay" ${b < 0 ? 'selected' : ''}>${T('دفعت له مبلغاً', 'I paid him')}</option></select>
     <label>${T('المبلغ', 'Amount')}</label><input id="am" type="number" min="0" step="any" inputmode="decimal" value="${Math.abs(b) || ''}">
     <label>${T('الحساب (صندوق/بنك)', 'Account')}</label><select id="ac">${S.accounts.map(a => `<option value="${a.id}">${h(a.name)}</option>`).join('')}</select><label>${T('ملاحظة', 'Note')}</label><input id="nt">
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async e => { e.target.disabled = true; try { await rpc('courier_settle', { p_courier: c.id, p_amount: Number(val(m, '#am')), p_account: val(m, '#ac'), p_dir: val(m, '#dr'), p_note: val(m, '#nt').trim() || null }); m.remove(); toast('✓ ' + t('saved')); done(); } catch { e.target.disabled = false; } };
  }

  async function reports(tb, v) {
    const f = S.drp || (S.drp = { from: mstart(), to: today() });
    const d = await rpc('delivery_summary', { p_from: f.from, p_to: f.to }); const tt = d.totals || {};
    tb.innerHTML = `<div class="row" style="flex-wrap:wrap;align-items:flex-end"><div><label>${T('من', 'From')}</label><input type="date" id="f" value="${f.from}"></div><div><label>${T('إلى', 'To')}</label><input type="date" id="t" value="${f.to}"></div></div>
     <div class="grid" style="margin-top:10px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${[[T('طلبات مسلَّمة', 'Delivered'), tt.orders], [T('إيراد الأجور', 'Fee revenue'), money(tt.fees)], [T('عمولات الطيارين', 'Courier cuts'), money(tt.commission)], [T('صافي الأجور', 'Net fees'), money(Number(tt.fees) - Number(tt.commission))], [T('طلبات جديدة', 'Open'), tt.new], [T('ملغية', 'Cancelled'), tt.cancelled]].map(x => `<div class="stat"><div><span>${x[0]}</span><b>${x[1]}</b></div></div>`).join('')}</div>
     <div class="card tw" style="margin-top:12px"><h3>🛵 ${T('كشف الطيارين', 'Couriers')}</h3><table><tr><th>${T('الطيار', 'Courier')}</th><th>${T('طلبات', 'Orders')}</th><th>${T('أجور', 'Fees')}</th><th>${T('عمولته', 'His cut')}</th><th>${T('بضاعة محصّلة', 'Goods')}</th><th>${T('الرصيد الآن', 'Balance now')}</th><th></th></tr>
      ${(d.couriers || []).map(c => `<tr><td>${h(c.name)}</td><td>${c.orders}</td><td>${money(c.fees)}</td><td>${money(c.commission)}</td><td>${money(c.goods)}</td><td>${balTxt(c.balance)}</td><td><button class="auto" data-cs="${c.id}">📄</button></td></tr>`).join('') || `<tr><td colspan="7" class="mut">${t('none')}</td></tr>`}</table></div>
     <div class="card tw" style="margin-top:12px"><h3>🧾 ${T('كشف الزبائن', 'Customers')}</h3><table><tr><th>${T('الزبون', 'Customer')}</th><th>${T('طلبات', 'Orders')}</th><th>${T('أجور', 'Fees')}</th><th>${T('بضاعة محصّلة له', 'Goods collected for him')}</th><th>${T('رصيده الآن', 'Balance now')}</th><th></th></tr>
      ${(d.customers || []).map(c => `<tr><td>${h(c.name)}</td><td>${c.orders}</td><td>${money(c.fees)}</td><td>${money(c.goods)}</td><td>${Number(c.balance) > 0 ? `<span class="bad">${T('عليه', 'Owes')} ${money(c.balance)}</span>` : Number(c.balance) < 0 ? `<span class="ok">${T('له', 'We owe')} ${money(-c.balance)}</span>` : '<span class="mut">—</span>'}</td><td><button class="auto" data-ps="${c.party_id}">📄</button></td></tr>`).join('') || `<tr><td colspan="6" class="mut">${t('none')}</td></tr>`}</table></div>`;
    const chg = () => { f.from = val(tb, '#f') || f.from; f.to = val(tb, '#t') || f.to; reports(tb, v); };
    tb.querySelector('#f').onchange = chg; tb.querySelector('#t').onchange = chg;
    tb.querySelectorAll('[data-cs]').forEach(b => b.onclick = async () => { const cl = await rpc('list_couriers'); const c = cl.find(x => x.id === b.dataset.cs); PP.showStatement({ ...pOf(c.party_id), party_id: c.party_id, name: c.name, phone: c.phone, balance: c.balance }, f.from, f.to, false); });
    tb.querySelectorAll('[data-ps]').forEach(b => b.onclick = () => PP.showStatement(pOf(b.dataset.ps), f.from, f.to, false));
  }

  const viewOrders = v => { S.dtab = 'orders'; return view(v); };
  const viewCouriers = v => { S.dtab = 'couriers'; return view(v); };
  const viewReports = v => { S.dtab = 'rep'; return view(v); };

  /* الرئيسية الخاصة بشركة التوصيل */
  async function home(v) {
    const d = (await rpc('delivery_summary', { p_from: today(), p_to: today() })) || {}; const tt = d.totals || {};
    let open = [], cl = []; try { cl = (await rpc('list_couriers')) || []; open = (await q(sb.from('delivery_orders').select('id,order_no,from_place,to_place,from_lat,from_lng,to_lat,to_lng,courier_id,fee,status').eq('status', 'new').order('order_no', { ascending: false }).limit(50))) || []; } catch { }
    const noC = open.filter(o => !o.courier_id).length; const cmap = {}; cl.forEach(c => cmap[c.id] = c);
    const debt = cl.filter(c => Number(c.balance) > 0).reduce((a, c) => a + Number(c.balance), 0), due = cl.filter(c => Number(c.balance) < 0).reduce((a, c) => a - Number(c.balance), 0);
    const st = [['📦', T('طلبات اليوم المسلَّمة', 'Delivered today'), tt.orders || 0], ['⏳', T('طلبات مفتوحة', 'Open orders'), open.length], ['🛵', T('بدون طيار', 'Unassigned'), noC], ['💰', T('إيراد الأجور اليوم', "Today's fees"), money(tt.fees)], ['🏍', T('عمولات الطيارين اليوم', "Today's courier cuts"), money(tt.commission)], ['📥', T('عند الطيارين لنا', 'Couriers owe us'), money(debt)], ['📤', T('للطيارين علينا', 'We owe couriers'), money(due)]];
    v.innerHTML = `<h2>🛵 ${T('لوحة التوصيل', 'Dispatch dashboard')}</h2>
     <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${st.map(x => `<div class="stat"><div class="si">${x[0]}</div><div><span>${x[1]}</span><b>${x[2]}</b></div></div>`).join('')}</div>
     <div class="card" style="margin-top:12px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${T('الطلبات المفتوحة', 'Open orders')}</h3>${canOrd() ? `<button class="pri auto" id="hn">+ ${T('طلب جديد', 'New order')}</button>` : ''}</div>
      <div class="tw"><table><tr><th>#</th><th>${T('من → إلى', 'From → To')}</th><th>${T('الطيار', 'Courier')}</th><th>${T('الأجرة', 'Fee')}</th></tr>
      ${open.map(o => `<tr><td>${o.order_no}</td><td>${h(o.from_place || '—')} <a target="_blank" rel="noopener" href="${h(Common.mapHref(o.from_lat, o.from_lng, o.from_place))}">🗺</a> → ${h(o.to_place || '—')} <a target="_blank" rel="noopener" href="${h(Common.mapHref(o.to_lat, o.to_lng, o.to_place))}">🗺</a></td><td>${o.courier_id && cmap[o.courier_id] ? h(cmap[o.courier_id].name) : '<span class="bad">—</span>'}</td><td>${money(o.fee)}</td></tr>`).join('') || `<tr><td colspan="4" class="mut">${t('none')}</td></tr>`}</table></div></div>
     <div id="adw"></div>`;
    const hn = v.querySelector('#hn'); if (hn) hn.onclick = () => { S.route = 'dlvco'; render(); };
    addressNudge(v.querySelector('#adw'));
  }

  /* العنوان التفصيلي للنشاط */
  const AF = () => [['governorate', T('المحافظة', 'Governorate'), 1], ['city', T('المدينة', 'City'), 1], ['neighborhood', T('الحي / المنطقة', 'Neighborhood'), 1], ['street', T('الشارع', 'Street'), 0], ['landmark', T('معلم قريب', 'Nearby landmark'), 1], ['phone', T('هاتف المحل/المكتب', 'Business phone'), 1]];
  async function addressNudge(host) {
    if (!host) return; let a; try { a = await rpc('get_business_address'); } catch { return; }
    if (a.complete) return;
    host.innerHTML = `<div class="card" style="border:1px solid var(--gold)">📍 ${T('عنوانك التفصيلي غير مكتمل. سيكون مطلوباً قبل ربطك مع المتاجر/شركات التوصيل.', 'Your detailed address is incomplete. It will be required before linking with shops/delivery companies.')} <button class="auto pri" id="ga">${T('أكمل العنوان', 'Complete address')}</button></div>`;
    host.querySelector('#ga').onclick = () => { S.route = 'settings'; render(); };
  }
  async function addressBox(host) {
    let a; try { a = await rpc('get_business_address'); } catch { host.innerHTML = `<div class="mut">${T('يحتاج اتصالاً بالإنترنت', 'Needs internet')}</div>`; return; }
    const can = ['owner', 'manager'].includes(S.ctx.role) && !isRO();
    host.innerHTML = `<h3 style="margin-top:0">📍 ${T('العنوان التفصيلي للنشاط', 'Detailed business address')}</h3>
     <p class="mut" style="margin:0 0 8px">${T('يُستخدم لتحديد أقرب شركات التوصيل ولربطك معها. اكتب العنوان بحيث يصل الطيار بدون اتصال.', 'Used to find nearby delivery companies and to link with them. Write it so a courier can find you without calling.')}</p>
     <div class="row" style="flex-wrap:wrap">${AF().map(f => `<div style="flex:1;min-width:150px"><label>${f[1]}${f[2] ? ' *' : ''}</label><input data-af="${f[0]}" maxlength="120" value="${h(a[f[0]] || '')}" ${can ? '' : 'disabled'}></div>`).join('')}</div>
     <label>${T('وصف الوصول بالنص *', 'Directions in words *')}</label><textarea data-af="directions" maxlength="400" rows="2" ${can ? '' : 'disabled'}>${h(a.directions || '')}</textarea>
     <label>${T('موقع المحل على الخريطة (اختياري — يساعد في ترتيب الأقرب)', 'Shop map location (optional — helps rank the nearest)')}</label>
     <input type="hidden" id="alat" value="${a.lat == null ? '' : a.lat}"><input type="hidden" id="alng" value="${a.lng == null ? '' : a.lng}">
     <div id="apos" class="${a.lat != null ? 'ok' : 'mut'}" style="margin-bottom:6px">${a.lat != null ? '✓ ' + T('تم تحديد الموقع', 'Location set') : T('لم يُحدَّد الموقع (اختياري)', 'Location not set (optional)')} <a id="amap" target="_blank" rel="noopener" href="${a.lat != null ? `https://www.google.com/maps?q=${a.lat},${a.lng}` : '#'}" style="${a.lat != null ? '' : 'display:none'}">🗺 ${T('شوفه على الخريطة', 'See on map')}</a></div>
     ${can ? `<div class="row" style="flex-wrap:wrap"><button class="auto pri" id="agps">📍 ${T('أنا الآن في المحل — حدّد موقعي', "I'm at the shop now — set my location")}</button></div>
      <details style="margin-top:8px"><summary>${T('لست في المحل؟ الصق رابط الموقع (جوجل، آبل، واز، OSM)', 'Not at the shop? Paste a map link (Google, Apple, Waze, OSM)')}</summary><div class="mut" style="font-size:12px;margin:6px 0">${T('افتح خرائط جوجل، اضغط مطوّلاً على مكان المحل، ثم «مشاركة» وانسخ الرابط والصقه هنا.', 'Open Google Maps, long-press the shop spot, tap Share, copy the link and paste it here.')}</div><div class="row"><input id="alink" dir="ltr" placeholder="https://maps.google.com/..."><button class="auto" id="alk">${T('استخرج الموقع', 'Use link')}</button></div></details>` : ''}
     <div id="amiss" class="${a.complete ? 'ok' : 'bad'}" style="margin-top:8px">${a.complete ? '✓ ' + T('العنوان مكتمل', 'Address complete') : T('ناقص: ', 'Missing: ') + (a.missing || []).map(k => ({ governorate: T('المحافظة', 'governorate'), city: T('المدينة', 'city'), neighborhood: T('الحي', 'neighborhood'), map: T('الموقع على الخريطة', 'map location'), phone: T('الهاتف', 'phone'), landmark: T('المعلم', 'landmark'), directions: T('وصف الوصول', 'directions') })[k]).join('، ')}</div>
     ${can ? `<button class="pri auto" id="asv" style="margin-top:10px">${t('save')}</button>` : ''}`;
    const setPos = (la, ln) => { host.querySelector('#alat').value = (+la).toFixed(6); host.querySelector('#alng').value = (+ln).toFixed(6); const ap = host.querySelector('#apos'); ap.className = 'ok'; ap.firstChild.textContent = '✓ ' + T('تم تحديد الموقع — لا تنسَ الحفظ', 'Location set — remember to save') + ' '; const am = host.querySelector('#amap'); am.style.display = ''; am.href = `https://www.google.com/maps?q=${(+la).toFixed(6)},${(+ln).toFixed(6)}`; };
    const lk = host.querySelector('#alk'); if (lk) lk.onclick = () => { const r = Common.parseLoc(host.querySelector('#alink').value); if (!r) return toast(T('لم أجد موقعاً في هذا الرابط. الروابط المختصرة لا تعمل — افتح الرابط ثم انسخ العنوان الكامل من المتصفح، أو استخدم زر تحديد موقعي.', 'No location found. Short links do not work — open it and copy the full address from the browser, or use the location button.'), true); setPos(r.lat, r.lng); };
    const g = host.querySelector('#agps'); if (g) g.onclick = () => { if (!navigator.geolocation) return toast(T('المتصفح لا يدعم تحديد الموقع', 'Geolocation unsupported'), true); navigator.geolocation.getCurrentPosition(pos => { setPos(pos.coords.latitude, pos.coords.longitude); }, () => toast(T('لم يُسمح بتحديد الموقع من المتصفح — استخدم خيار «الصق رابط الموقع» تحت', 'Location was blocked — use the “paste a map link” option below'), true), { enableHighAccuracy: true, timeout: 15000 }); };
    const sv = host.querySelector('#asv'); if (sv) sv.onclick = async () => {
      const f = {}; host.querySelectorAll('[data-af]').forEach(e => f[e.dataset.af] = e.value.trim());
      const lt = host.querySelector('#alat').value.trim().replace(',', '.'), ln = host.querySelector('#alng').value.trim().replace(',', '.');
      if ((lt === '') !== (ln === '') || (lt !== '' && (isNaN(+lt) || isNaN(+ln)))) return toast(T('حدّد موقع المحل من جديد', 'Set the shop location again'), true);
      sv.disabled = true;
      try { await rpc('set_business_address', { p_governorate: f.governorate, p_city: f.city, p_neighborhood: f.neighborhood, p_street: f.street || '', p_landmark: f.landmark, p_directions: f.directions, p_phone: f.phone, p_lat: lt === '' ? null : +lt, p_lng: ln === '' ? null : +ln }); toast('✓ ' + t('saved')); addressBox(host); } catch { sv.disabled = false; }
    };
  }

  return { NAVS, LBL, view, viewOrders, viewCouriers, viewReports, home, addressBox };
})();
