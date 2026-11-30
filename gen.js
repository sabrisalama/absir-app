/* نموذج أصحاب المولدات: مشتركون، قراءات، فواتير، تحصيل، دعم فني */
const GEN = (() => {
  const T = PP.T;
  const NAVS = {
    owner: ['genhome', 'gensubs', 'genread', 'gencol', 'gentix', 'gencfg', 'genfuel', 'genmonth', 'buy', 'cash', 'capital', 'reports', 'staff', 'backup', 'inbox', 'feedback', 'settings', 'billing'],
    manager: ['genhome', 'gensubs', 'genread', 'gencol', 'gentix', 'gencfg', 'genfuel', 'genmonth', 'buy', 'cash', 'capital', 'reports', 'staff', 'inbox', 'feedback', 'settings'],
    accountant: ['genhome', 'gensubs', 'genread', 'gencol', 'gentix', 'genfuel', 'genmonth', 'buy', 'cash', 'capital', 'reports', 'inbox', 'feedback', 'settings'],
    cashier: ['genread', 'gencol', 'gentix', 'genfuel', 'gensubs', 'genhome'],
    support_readonly: ['genhome', 'gensubs', 'genread', 'gencol', 'gentix', 'genfuel', 'genmonth', 'reports']
  };
  const LBL = () => ({ genhome: T('لوحة المولد', 'Dashboard'), gensubs: T('المشتركون', 'Subscribers'), genread: T('القراءات والفواتير', 'Readings & bills'), gencol: T('التحصيل', 'Collection'), gentix: T('الدعم الفني', 'Support'), gencfg: T('السعر والرسوم', 'Price & fees'), genfuel: T('المحروقات', 'Fuel'), genmonth: T('التكلفة الشهرية', 'Monthly costs'), buy: T('المصاريف', 'Expenses'), capital: T('الشركاء والأصول', 'Partners & assets') });
  const today = () => new Date().toLocaleDateString('en-CA');
  const role = () => S.ctx.role;
  const canMgr = () => ['owner', 'manager'].includes(role()) && !isRO();
  const canAcc = () => ['owner', 'manager', 'accountant'].includes(role()) && !isRO();
  const canTech = () => ['owner', 'manager', 'accountant', 'cashier'].includes(role()) && !isRO();
  const n2 = x => Number(x || 0);
  const balTxt = b => { b = n2(b); return b > 0.004 ? `<span class="bad">${T('عليه', 'Owes')} ${money(b)}</span>` : b < -0.004 ? `<span class="ok">${T('رصيد مسبق', 'Prepaid')} ${money(-b)}</span>` : `<span class="mut">${T('مسدّد', 'Settled')}</span>`; };
  const CST = () => ({ reading: T('قراءة', 'Reading'), review: T('بانتظار الاعتماد', 'Awaiting approval'), approved: T('معتمدة', 'Approved'), billed: T('مُفوترة', 'Billed') });
  const KND = () => ({ fault: T('عطل', 'Fault'), install: T('تركيب', 'Install'), disconnect: T('فصل', 'Disconnect'), reconnect: T('توصيل', 'Reconnect'), other: T('أخرى', 'Other') });
  const header = (title, extra) => `<h2>${title}</h2>${extra || ''}`;
  const num = (m, s) => { const x = val(m, s); return x === '' ? null : Number(x); };
  const pend = async () => { try { return (await pendList()).filter(x => x.kind === 'rpc' && /^gen_/.test(x.fn) && !x.done && !x.failed); } catch { return []; } };
  const collected = (P, sub) => P.filter(x => x.fn === 'gen_collect' && x.args.p_sub === sub).reduce((a, x) => a + n2(x.args.p_amount), 0);
  const pendTag = () => `<span class="tag" title="${T('محفوظ على الجهاز وسيُرسل عند عودة الإنترنت', 'Saved on device; will be sent when online')}">📴 ${T('معلّق', 'pending')}</span>`;
  const prefetch = async () => { if (!navigator.onLine || S.gpf) return; S.gpf = 1; const q0 = S.quiet; S.quiet = true; try { await rpc('gen_list_subscribers'); await rpc('gen_get_settings'); await rpc('gen_cycles_list'); await rpc('gen_tickets_list', { p_status: null }); await rpc('gen_overdue', { p_min: 0 }); const d = await rpc('gen_dashboard'); if (d && d.cycle) await rpc('gen_cycle_detail', { p_cycle: d.cycle.id }); } catch { } S.quiet = q0; setTimeout(() => { S.gpf = 0; }, 120000); };
  const call = async (fn, then) => { try { const r = await fn(); if (then) await then(r); return r; } catch { return null; } };

  /* ---------- اللوحة ---------- */
  async function home(v) {
    const d = (await rpc('gen_dashboard')) || {}; const c = d.cycle; prefetch();
    v.innerHTML = `${header('⚡ ' + T('لوحة المولد', 'Generator dashboard'))}
     <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">${[[T('مشتركون فعّالون', 'Active subscribers'), d.subs_active + (d.subs_suspended ? ` <small class="mut">(${d.subs_suspended} ${T('موقوف', 'suspended')})</small>` : '')], [T('ذمم على المشتركين', 'Receivable'), money(d.receivable)], [T('أرصدة مسبقة', 'Prepaid'), money(d.prepaid)], [T('تحصيل اليوم', 'Collected today'), money(d.collected_today)], [T('تحصيل الشهر', 'This month'), money(d.collected_month)], [T('طلبات دعم مفتوحة', 'Open tickets'), d.open_tickets]].map(x => `<div class="card stat"><div><small class="mut">${x[0]}</small><div class="total" style="font-size:22px">${x[1]}</div></div></div>`).join('')}</div>
     <div class="card" style="margin-top:12px"><h3 style="margin-top:0">${T('الدورة الحالية', 'Current cycle')}</h3>${c ? `<b>${h(c.label)}</b> — <span class="tag">${CST()[c.status]}</span><div class="mut" style="margin:6px 0">${T('قراءات مسجلة', 'Readings')}: ${c.readings} / ${c.expected}</div><button class="pri" data-go="genread">${T('فتح الدورة', 'Open cycle')}</button>` : `<div class="mut">${T('لا توجد دورة مفتوحة.', 'No open cycle.')}</div>${canAcc() ? `<button class="pri" data-go="genread" style="margin-top:8px">+ ${T('دورة قراءة جديدة', 'New reading cycle')}</button>` : ''}`}
      ${d.last_billed ? `<div class="mut" style="margin-top:10px">${T('آخر دورة مُفوترة', 'Last billed')}: <b>${h(d.last_billed.label)}</b> — ${money(d.last_billed.kwh)} ${T('ك.و', 'kWh')} — ${money(d.last_billed.total)}</div>` : ''}</div>
     <div class="row" style="flex-wrap:wrap;margin-top:12px"><button data-go="gencol">💵 ${T('تحصيل', 'Collect')}</button><button data-go="gentix">🛠️ ${T('الدعم الفني', 'Support')}</button>${canAcc() ? `<button data-go="buy">🧾 ${T('مصروف', 'Expense')}</button>` : ''}</div>`;
    v.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { S.route = b.dataset.go; render(); });
  }

  /* ---------- الإعدادات: السعر والرسوم ---------- */
  async function cfg(v) {
    const s = await rpc('gen_get_settings'); const subs = await rpc('gen_list_subscribers');
    const SC = () => ({ all: T('على كل مشترك', 'Every subscriber'), amp: T('لكل أمبير', 'Per amp'), custom: T('يختلف حسب المشترك', 'Per subscriber') });
    v.innerHTML = `${header('⚙️ ' + T('السعر والرسوم', 'Price & fees'))}
     <div class="card"><div class="row"><div><label>${T('سعر الكيلوواط (العام)', 'Price per kWh (default)')}</label><input id="pr" type="number" min="0" step="any" inputmode="decimal" value="${n2(s.price)}"></div>
      <div><label>${T('الحد الأدنى للفاتورة (استهلاك)', 'Minimum consumption bill')}</label><input id="mn" type="number" min="0" step="any" inputmode="decimal" value="${n2(s.min_bill)}"></div>
      <div><label>${T('رسم الاشتراك (أول مرة)', 'First-time subscription fee')}</label><input id="ef" type="number" min="0" step="any" inputmode="decimal" value="${n2(s.entry_fee)}"></div></div>
      <div class="mut" style="font-size:12px;margin-top:6px">${T('الحد الأدنى: إذا كان (الاستهلاك × السعر) أقل منه تُسجَّل الفاتورة به. الرسوم الدورية منفصلة وتُضاف فوقه. السعر الخاص والاستثناء من الحد الأدنى يُضبطان لكل مشترك.', 'If usage × price is below the minimum, the bill is raised to it. Periodic fees are separate and added on top. Per-subscriber price/minimum overrides are set on the subscriber.')}</div>
      ${canMgr() ? `<button class="pri" id="sv" style="margin-top:10px">${t('save')}</button>` : ''}</div>
     <div class="card" style="margin-top:12px"><div class="row"><h3 style="margin:0">${T('الرسوم الدورية', 'Periodic fees')}</h3>${canMgr() ? `<button class="auto pri" id="nf">+ ${T('رسم', 'Fee')}</button>` : ''}</div>
      ${(s.fee_rules || []).map(r => `<div class="row" style="align-items:center;border-top:1px solid var(--line);padding:8px 0"><div style="flex:1"><b>${h(r.name)}</b> ${r.active ? '' : `<span class="tag bad">${T('موقوف', 'Off')}</span>`}<br><small class="mut">${SC()[r.scope]}${r.scope === 'custom' ? '' : ' — ' + money(r.amount)}</small></div>
       ${canMgr() ? `<button class="auto" data-fe="${r.id}">✏️</button>${r.scope === 'custom' ? `<button class="auto" data-fc="${r.id}">👥</button>` : ''}` : ''}</div>`).join('') || `<div class="mut">${T('لا توجد رسوم دورية.', 'No periodic fees.')}</div>`}</div>`;
    const sv = v.querySelector('#sv'); if (sv) sv.onclick = () => call(() => rpc('gen_set_settings', { p_price: num(v, '#pr') || 0, p_min_bill: num(v, '#mn') || 0, p_entry_fee: num(v, '#ef') || 0 }), () => { toast(T('تم الحفظ', 'Saved')); });
    const feeModal = r => { const m = modal(`<h2>${r ? T('تعديل رسم', 'Edit fee') : T('رسم دوري جديد', 'New periodic fee')}</h2><label>${T('الاسم', 'Name')}</label><input id="n" value="${h(r ? r.name : '')}">
      <label>${T('طريقة التطبيق', 'Applies')}</label><select id="sc">${Object.entries(SC()).map(([k, x]) => `<option value="${k}" ${r && r.scope === k ? 'selected' : ''}>${x}</option>`).join('')}</select>
      <label>${T('المبلغ (للأمبير: عن كل أمبير)', 'Amount (per amp for per-amp)')}</label><input id="a" type="number" min="0" step="any" inputmode="decimal" value="${r ? n2(r.amount) : ''}">
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="ac" ${!r || r.active ? 'checked' : ''} style="width:auto;min-height:0"> ${T('فعّال', 'Active')}</label>
      <div class="row" style="margin-top:12px"><button class="pri" id="ok">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
      m.querySelector('#cx').onclick = () => m.remove();
      m.querySelector('#ok').onclick = () => call(() => rpc('gen_fee_rule_save', { p_id: r ? r.id : null, p_name: val(m, '#n'), p_scope: val(m, '#sc'), p_amount: num(m, '#a') || 0, p_active: m.querySelector('#ac').checked }), () => { m.remove(); cfg(v); }); };
    const nf = v.querySelector('#nf'); if (nf) nf.onclick = () => feeModal(null);
    v.querySelectorAll('[data-fe]').forEach(b => b.onclick = () => feeModal((s.fee_rules || []).find(r => r.id === b.dataset.fe)));
    v.querySelectorAll('[data-fc]').forEach(b => b.onclick = () => { const r = (s.fee_rules || []).find(x => x.id === b.dataset.fc);
      const m = modal(`<h2>👥 ${h(r.name)}</h2><div class="mut">${T('اكتب المبلغ لكل مشترك (فارغ = لا يُطبَّق).', 'Amount per subscriber (empty = not applied).')}</div><div style="max-height:55vh;overflow:auto">${subs.filter(x => x.status !== 'ended').map(x => `<div class="row" style="align-items:center;margin-top:6px"><div style="flex:1">${h(x.name)}</div><input data-sb="${x.id}" type="number" min="0" step="any" inputmode="decimal" style="width:110px" value="${x.fees[r.id] != null ? x.fees[r.id] : ''}"></div>`).join('')}</div>
       <div class="row" style="margin-top:12px"><button class="pri" id="ok">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
      m.querySelector('#cx').onclick = () => m.remove();
      m.querySelector('#ok').onclick = async () => { try { for (const i of m.querySelectorAll('[data-sb]')) { const old = subs.find(x => x.id === i.dataset.sb).fees[r.id]; const nv = i.value === '' ? null : Number(i.value); if ((old == null ? null : Number(old)) !== nv) await rpc('gen_sub_fee_set', { p_rule: r.id, p_sub: i.dataset.sb, p_amount: nv }); } m.remove(); cfg(v); } catch { } }; });
  }

  /* ---------- المشتركون ---------- */
  async function subs(v) {
    const list = await rpc('gen_list_subscribers'); S.gsubs = list; { const P = await pend(); list.forEach(x => { x.balance = n2(x.balance) - collected(P, x.id); }); } const f = S.gsf || (S.gsf = { q: '', st: 'active' });
    const rows = list.filter(x => (f.st === 'all' || x.status === f.st) && (!f.q || (x.name + ' ' + (x.phone || '') + ' ' + (x.meter_no || '') + ' ' + x.no).toLowerCase().includes(f.q.toLowerCase())));
    v.innerHTML = `${header('👥 ' + T('المشتركون', 'Subscribers'))}
     <div class="row" style="flex-wrap:wrap;align-items:flex-end">${canAcc() ? `<button class="pri auto" id="ns">+ ${T('مشترك جديد', 'New subscriber')}</button>` : ''}<div style="flex:1;min-width:140px"><input id="q" placeholder="${T('بحث بالاسم أو الهاتف أو العداد', 'Search')}" value="${h(f.q)}"></div>
      <select id="st" style="width:auto"><option value="active" ${f.st === 'active' ? 'selected' : ''}>${T('فعّال', 'Active')}</option><option value="suspended" ${f.st === 'suspended' ? 'selected' : ''}>${T('موقوف', 'Suspended')}</option><option value="ended" ${f.st === 'ended' ? 'selected' : ''}>${T('منتهي', 'Ended')}</option><option value="all" ${f.st === 'all' ? 'selected' : ''}>${T('الكل', 'All')}</option></select></div>
     <div class="mut" style="margin:6px 0">${rows.length} ${T('مشترك', 'subscribers')}</div>
     ${rows.map(x => `<div class="card" style="margin-top:8px"><div class="row" style="align-items:center"><div style="flex:1"><b>${x.no}. ${h(x.name)}</b> ${x.status !== 'active' ? `<span class="tag bad">${x.status === 'suspended' ? T('موقوف', 'Suspended') : T('منتهي', 'Ended')}</span>` : ''}<br><small class="mut">${x.kind === 'flat' ? T('بدون عداد', 'No meter') + ' · ' + money(x.flat_amount) : T('عداد', 'Meter') + ' ' + h(x.meter_no || '—') + ' · ' + T('آخر قراءة', 'last') + ' ' + n2(x.last_reading)}${x.amps ? ' · ' + x.amps + 'A' : ''}${x.custom_price != null ? ' · ' + T('سعر خاص', 'Special price') + ' ' + n2(x.custom_price) : ''}</small>${x.phone ? `<br><small dir="ltr">${h(x.phone)}</small>` : ''}</div><div style="text-align:end">${balTxt(x.balance)}</div></div>
      <div class="row" style="flex-wrap:wrap;margin-top:8px"><button class="auto" data-stm="${x.id}">📄 ${T('كشف', 'Statement')}</button><button class="auto" data-sl="${x.id}">🔗 ${T('صفحة المشترك', 'Subscriber page')}</button>${canTech() ? `<button class="auto" data-col="${x.id}">💵</button>` : ''}${canAcc() ? `<button class="auto" data-ed="${x.id}">✏️</button><button class="auto" data-ch="${x.id}">➕ ${T('رسم', 'Charge')}</button>${x.kind === 'metered' ? `<button class="auto" data-mt="${x.id}">🔧 ${T('تغيير عداد', 'Meter')}</button>` : ''}<button class="auto" data-ss="${x.id}">${x.status === 'active' ? '⏸️' : '▶️'}</button>` : ''}</div></div>`).join('') || `<div class="card mut" style="margin-top:8px">${T('لا يوجد مشتركون.', 'No subscribers.')}</div>`}`;
    const by = id => list.find(x => x.id === id);
    v.querySelector('#q').oninput = e => { f.q = e.target.value; clearTimeout(S.gst); S.gst = setTimeout(() => subs(v), 250); };
    v.querySelector('#st').onchange = e => { f.st = e.target.value; subs(v); };
    const ns = v.querySelector('#ns'); if (ns) ns.onclick = () => subModal(null, () => subs(v));
    v.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => subModal(by(b.dataset.ed), () => subs(v)));
    v.querySelectorAll('[data-stm]').forEach(b => b.onclick = () => statement(by(b.dataset.stm).id));
    v.querySelectorAll('[data-sl]').forEach(b => b.onclick = async () => { const x = by(b.dataset.sl); let l; try { l = location.origin + '/gensub.html#' + await rpc('gen_sub_token', { p_sub: x.id }); } catch { return toast(T('تحتاج إنترنت لإنشاء الرابط', 'Internet needed to create the link'), true); }
      const m = modal(`<h2>🔗 ${T('صفحة المشترك', 'Subscriber page')} — ${h(x.name)}</h2><div class="mut" style="margin-bottom:8px">${T('رابط خاص بهذا المشترك: يرى رصيده وفواتيره ودفعاته ويرسل بلاغ عطل. بدون تسجيل دخول.', 'A private link for this subscriber: balance, invoices, payments and fault reports. No login needed.')}</div><input id="lu" readonly dir="ltr" value="${h(l)}" onclick="this.select()">
        <div class="row" style="margin-top:12px;flex-wrap:wrap"><button class="pri" id="lc">📋 ${T('نسخ الرابط', 'Copy link')}</button><a class="auto" target="_blank" rel="noopener" href="${h(l)}"><button class="auto" style="width:100%">👁 ${T('فتح الصفحة', 'Open')}</button></a>${x.phone ? `<button class="auto" id="lw2">💬 ${T('إرسال واتساب', 'WhatsApp')}</button>` : ''}<button id="cx">${T('إغلاق', 'Close')}</button></div>`);
      m.querySelector('#cx').onclick = () => m.remove();
      m.querySelector('#lc').onclick = async () => { try { await navigator.clipboard.writeText(l); toast(T('تم نسخ الرابط', 'Link copied')); } catch { m.querySelector('#lu').select(); } };
      const w = m.querySelector('#lw2'); if (w) w.onclick = () => window.open(waLink(x.phone, T(`مرحباً ${x.name}، هذا رابط كشف حساب الكهرباء الخاص بك (فواتيرك ودفعاتك وبلاغ الأعطال): ${l}`, `Hello ${x.name}, your electricity account page (invoices, payments, fault reports): ${l}`)), '_blank'); });
    v.querySelectorAll('[data-col]').forEach(b => b.onclick = () => collectModal(by(b.dataset.col), () => subs(v)));
    v.querySelectorAll('[data-ss]').forEach(b => b.onclick = () => { const x = by(b.dataset.ss); const to = x.status === 'active' ? 'suspended' : 'active'; call(() => rpc('gen_subscriber_status', { p_id: x.id, p_status: to }), () => subs(v)); });
    v.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { const x = by(b.dataset.ch);
      const m = modal(`<h2>➕ ${h(x.name)}</h2><label>${T('اسم الرسم / التسوية', 'Charge / adjustment name')}</label><input id="n" placeholder="${T('تمديد، إعادة توصيل، تسوية...', '')}"><label>${T('المبلغ (سالب = خصم/تسوية)', 'Amount (negative = credit)')}</label><input id="a" type="number" step="any" inputmode="decimal"><label>${T('السبب', 'Reason')}</label><input id="r">
       <div class="mut" style="font-size:12px;margin-top:6px">${T('يُضاف على فاتورة المشترك القادمة.', 'Added to the next bill.')}</div><div class="row" style="margin-top:12px"><button class="pri" id="ok">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
      m.querySelector('#cx').onclick = () => m.remove(); m.querySelector('#ok').onclick = () => call(() => rpc('gen_add_charge', { p_sub: x.id, p_name: val(m, '#n'), p_amount: num(m, '#a'), p_reason: val(m, '#r') }), () => { m.remove(); toast(T('تمت الإضافة', 'Added')); }); });
    v.querySelectorAll('[data-mt]').forEach(b => b.onclick = () => { const x = by(b.dataset.mt);
      const m = modal(`<h2>🔧 ${T('تغيير عداد', 'Meter change')} — ${h(x.name)}</h2><div class="mut">${T('آخر قراءة مسجلة', 'Last recorded')}: ${n2(x.last_reading)}</div><label>${T('القراءة النهائية للعداد القديم', 'Final reading of the old meter')}</label><input id="fi" type="number" min="0" step="any" inputmode="decimal" value="${n2(x.last_reading)}">
       <label>${T('رقم العداد الجديد', 'New meter no.')}</label><input id="nm"><label>${T('قراءة بداية العداد الجديد', 'Start reading of the new meter')}</label><input id="st" type="number" min="0" step="any" inputmode="decimal" value="0">
       <div class="mut" style="font-size:12px;margin-top:6px">${T('استهلاك العداد القديم حتى قراءته النهائية يُحتسب مع الدورة القادمة ولا يضيع.', 'Usage on the old meter up to its final reading is billed in the next cycle.')}</div><div class="row" style="margin-top:12px"><button class="pri" id="ok">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
      m.querySelector('#cx').onclick = () => m.remove(); m.querySelector('#ok').onclick = () => call(() => rpc('gen_change_meter', { p_sub: x.id, p_final: num(m, '#fi'), p_new_meter: val(m, '#nm'), p_start: num(m, '#st') }), () => { m.remove(); subs(v); }); });
  }
  function subModal(x, done) {
    const e = !!x;
    const m = modal(`<h2>${e ? '✏️' : '+'} ${T('مشترك', 'Subscriber')}</h2>
     <label>${T('الاسم *', 'Name *')}</label><input id="n" value="${h(x ? x.name : '')}"><div class="row"><div><label>${T('الهاتف', 'Phone')}</label><input id="p" dir="ltr" inputmode="tel" value="${h(x ? x.phone || '' : '')}"></div><div><label>${T('العنوان / الخط', 'Address / line')}</label><input id="a" value="${h(x ? x.address || '' : '')}"></div></div>
     <label>${T('نوع الاشتراك', 'Type')}</label><select id="k" ${e ? 'disabled' : ''}><option value="metered" ${x && x.kind === 'metered' ? 'selected' : ''}>${T('بعدّاد (كيلوواط)', 'Metered (kWh)')}</option><option value="flat" ${x && x.kind === 'flat' ? 'selected' : ''}>${T('بدون عداد (مبلغ ثابت)', 'Flat amount')}</option></select>
     <div id="bm"><div class="row"><div><label>${T('رقم العداد', 'Meter no.')}</label><input id="mn" value="${h(x ? x.meter_no || '' : '')}" ${e ? 'disabled' : ''}></div>${e ? '' : `<div><label>${T('قراءة البداية', 'Start reading')}</label><input id="sr" type="number" min="0" step="any" inputmode="decimal" value="0"></div>`}</div>
      <div class="row"><div><label>${T('سعر خاص للكيلو (اختياري)', 'Special price/kWh (optional)')}</label><input id="cp" type="number" min="0" step="any" inputmode="decimal" value="${x && x.custom_price != null ? n2(x.custom_price) : ''}"></div>
      <div><label>${T('الحد الأدنى', 'Minimum bill')}</label><select id="mm"><option value="default" ${!x || x.min_mode === 'default' ? 'selected' : ''}>${T('العام', 'Default')}</option><option value="none" ${x && x.min_mode === 'none' ? 'selected' : ''}>${T('بدون حد أدنى', 'None')}</option><option value="custom" ${x && x.min_mode === 'custom' ? 'selected' : ''}>${T('مبلغ خاص', 'Custom')}</option></select></div></div>
      <div id="mcw" style="display:none"><label>${T('الحد الأدنى الخاص', 'Custom minimum')}</label><input id="mc" type="number" min="0" step="any" inputmode="decimal" value="${x && x.min_custom != null ? n2(x.min_custom) : ''}"></div></div>
     <div id="fm" style="display:none"><label>${T('المبلغ الثابت لكل دورة', 'Flat amount per cycle')}</label><input id="fa" type="number" min="0" step="any" inputmode="decimal" value="${x ? n2(x.flat_amount) : ''}"></div>
     <div class="row"><div><label>${T('الأمبيرات', 'Amps')}</label><input id="am" type="number" min="0" step="any" inputmode="decimal" value="${x ? n2(x.amps) : ''}"></div>${e ? '' : `<div><label>${T('رسم اشتراك أول مرة (فارغ = العام)', 'Entry fee (empty = default)')}</label><input id="ef" type="number" min="0" step="any" inputmode="decimal"></div>`}</div>
     <label>${T('ملاحظات', 'Notes')}</label><input id="nt" value="${h(x ? x.notes || '' : '')}">
     <div class="row" style="margin-top:12px"><button class="pri" id="ok">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    const sync = () => { const fl = val(m, '#k') === 'flat'; m.querySelector('#bm').style.display = fl ? 'none' : ''; m.querySelector('#fm').style.display = fl ? '' : 'none'; m.querySelector('#mcw').style.display = !fl && val(m, '#mm') === 'custom' ? '' : 'none'; };
    m.querySelector('#k').onchange = sync; m.querySelector('#mm').onchange = sync; sync();
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#ok').onclick = () => { const k = val(m, '#k'); call(() => rpc('gen_subscriber_save', { p_id: x ? x.id : null, p_name: val(m, '#n'), p_phone: val(m, '#p'), p_address: val(m, '#a'), p_meter_no: m.querySelector('#mn') ? val(m, '#mn') : '', p_kind: k, p_amps: num(m, '#am') || 0,
      p_flat_amount: k === 'flat' ? (num(m, '#fa') || 0) : 0, p_custom_price: k === 'metered' ? num(m, '#cp') : null, p_min_mode: k === 'metered' ? val(m, '#mm') : 'default', p_min_custom: k === 'metered' && val(m, '#mm') === 'custom' ? num(m, '#mc') : null,
      p_start_reading: m.querySelector('#sr') ? (num(m, '#sr') || 0) : 0, p_entry_fee: m.querySelector('#ef') ? num(m, '#ef') : null, p_notes: val(m, '#nt') }), () => { m.remove(); done(); }); };
  }

  /* ---------- كشف المشترك ---------- */
  async function statement(id) {
    const d = await rpc('gen_statement', { p_sub: id }); const s = d.sub; { const P = await pend(); d.balance = n2(d.balance) - collected(P, id); P.filter(x => x.fn === 'gen_collect' && x.args.p_sub === id).forEach(x => d.items.unshift({ type: 'payment', id: x.ref, no: '📴', at: x.at, amount: n2(x.args.p_amount), status: 'pending', note: x.args.p_note })); }
    const tkn = ((S.gsubs || []).find(z => z.id === id) || {}).portal_token || '';
    const m = modal(`<h2>📄 ${h(s.name)}</h2><div class="mut">${s.phone ? `<span dir="ltr">${h(s.phone)}</span> · ` : ''}${s.address ? h(s.address) + ' · ' : ''}${s.meter_no ? T('عداد', 'Meter') + ' ' + h(s.meter_no) : ''}</div><div class="total" style="font-size:22px;margin:8px 0">${balTxt(d.balance)}</div>
      <div style="max-height:55vh;overflow:auto">${d.items.map(i => i.type === 'invoice' ? `<div class="card" style="margin-top:6px;${i.status === 'void' ? 'opacity:.55' : ''}"><div class="row"><b>🧾 #${i.no}</b><span>${money(i.amount)}</span></div><small class="mut">${PP.dt ? h(String(i.at).slice(0, 10)) : ''} ${i.status === 'void' ? '— ' + T('ملغاة', 'void') : ''}</small>
         <div class="mut" style="font-size:12px">${i.prev != null ? `${T('القراءة', 'Reading')} ${n2(i.prev)} → ${n2(i.curr)} = ${n2(i.kwh)} ${T('ك.و', 'kWh')} × ${n2(i.price)} = ${money(i.usage)}` : T('مبلغ ثابت', 'Flat') + ' ' + money(i.usage)}${n2(i.topup) ? ` · ${T('تكملة للحد الأدنى', 'Min. top-up')} ${money(i.topup)}` : ''}${(i.fees || []).map(f => ` · ${h(f.name)} ${money(f.amount)}`).join('')}${n2(i.entry_fee) ? ` · ${T('رسم اشتراك', 'Entry fee')} ${money(i.entry_fee)}` : ''}${n2(i.charges) ? ` · ${T('رسوم/تسويات', 'Charges')} ${money(i.charges)}` : ''}</div>${i.status === 'posted' && canAcc() ? `<button class="auto" data-vi="${i.id}">${T('إلغاء', 'Void')}</button>` : ''}</div>`
        : `<div class="card" style="margin-top:6px;${i.status === 'void' ? 'opacity:.55' : ''}"><div class="row"><b>💵 ${T('سند قبض', 'Receipt')} #${i.no}</b><span class="ok">${money(i.amount)}</span></div><small class="mut">${h(String(i.at).slice(0, 10))} ${i.note ? '· ' + h(i.note) : ''} ${i.status === 'void' ? '— ' + T('ملغى', 'void') : ''}</small>${i.status === 'posted' && canAcc() ? `<div><button class="auto" data-vp="${i.id}">${T('إلغاء', 'Void')}</button></div>` : ''}</div>`).join('') || `<div class="mut">${T('لا حركات.', 'No activity.')}</div>`}</div>
      <div class="row" style="margin-top:12px">${s.phone && n2(d.balance) > 0 ? `<a class="auto" target="_blank" rel="noopener" href="${waLink(s.phone, T(`مرحباً ${s.name}، رصيد اشتراك الكهرباء المستحق: ${money(d.balance)}.${tkn ? ' كشف حسابك: ' + location.origin + '/gensub.html#' + tkn : ''} شكراً لكم.`, `Hello ${s.name}, your electricity balance due is ${money(d.balance)}.${tkn ? ' Your statement: ' + location.origin + '/gensub.html#' + tkn : ''} Thank you.`))}"><button>💬 ${T('تذكير واتساب', 'WhatsApp reminder')}</button></a>` : ''}<button class="auto" id="lk">🔗 ${T('نسخ رابط صفحة المشترك', 'Copy subscriber page link')}</button>${s.phone ? `<button class="auto" id="lw">📲 ${T('أرسل الرابط واتساب', 'Send link on WhatsApp')}</button>` : ''}<button id="cx">${t('cancel')}</button></div>`);
    const subLink = async () => { try { return location.origin + '/gensub.html#' + await rpc('gen_sub_token', { p_sub: id }); } catch { toast(T('تحتاج إنترنت لإنشاء الرابط', 'Internet needed to create the link'), true); return null; } };
    m.querySelector('#lk').onclick = async () => { const l = await subLink(); if (!l) return; try { await navigator.clipboard.writeText(l); toast(T('تم نسخ الرابط', 'Link copied')); } catch { prompt(T('انسخ الرابط', 'Copy the link'), l); } };
    const lw = m.querySelector('#lw'); if (lw) lw.onclick = async () => { const l = await subLink(); if (!l) return; window.open(waLink(s.phone, T(`مرحباً ${s.name}، هذا رابط كشف حساب الكهرباء الخاص بك (فواتيرك ودفعاتك): ${l}`, `Hello ${s.name}, here is your electricity statement link (bills and payments): ${l}`)), '_blank', 'noopener'); };
    m.querySelector('#cx').onclick = () => m.remove();
    const ask = (title, fn) => { const r = prompt(title); if (!r) return; call(fn(r), () => { m.remove(); statement(id); }); };
    m.querySelectorAll('[data-vi]').forEach(b => b.onclick = () => { const r = prompt(T('سبب إلغاء الفاتورة', 'Reason to void the bill')); if (!r) return; call(() => rpc('gen_void_invoice', { p_id: b.dataset.vi, p_reason: r }), () => { m.remove(); statement(id); }); });
    m.querySelectorAll('[data-vp]').forEach(b => b.onclick = () => { const r = prompt(T('سبب إلغاء السند', 'Reason to void the receipt')); if (!r) return; call(() => rpc('gen_void_payment', { p_id: b.dataset.vp, p_reason: r }), () => { m.remove(); statement(id); }); });
  }

  /* ---------- التحصيل ---------- */
  async function collectModal(x, done) {
    await loadParties(); const accs = (S.accounts || []).filter(a => ['cash', 'bank', 'wallet'].includes(a.kind) || true);
    const m = modal(`<h2>💵 ${T('تحصيل من', 'Collect from')} ${h(x.name)}</h2><div style="margin-bottom:8px">${balTxt(x.balance)}</div>
      <label>${T('المبلغ', 'Amount')}</label><input id="a" type="number" min="0" step="any" inputmode="decimal" value="${n2(x.balance) > 0 ? n2(x.balance) : ''}">
      <div class="mut" style="font-size:12px">${T('دفعة جزئية مسموحة، وأي زيادة تصير رصيداً مسبقاً يُخصم من الفاتورة القادمة.', 'Partial payments allowed; any excess becomes prepaid credit.')}</div>
      <label>${T('الصندوق', 'Cash account')}</label><select id="ac">${accs.map(a => `<option value="${a.id}">${h(a.name)}</option>`).join('')}</select><label>${T('ملاحظة', 'Note')}</label><input id="nt">
      <div class="row" style="margin-top:12px"><button class="pri" id="ok">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#ok').onclick = () => call(() => rpc('gen_collect', { p_sub: x.id, p_amount: num(m, '#a'), p_account: val(m, '#ac'), p_note: val(m, '#nt'), p_date: null }), r => { m.remove(); toast(r ? `${T('سند رقم', 'Receipt')} ${r.receipt_no}` : '📴 ' + T('حُفظ التحصيل على الجهاز', 'Collection saved on device')); done(); });
  }
  async function col(v) {
    const f = S.gcf || (S.gcf = { min: 0 }); let list = await rpc('gen_overdue', { p_min: f.min }); { const P = await pend(); list = list.map(x => ({ ...x, balance: n2(x.balance) - collected(P, x.id) })).filter(x => x.balance > Math.max(f.min, 0.004)); }
    const all = await rpc('gen_list_subscribers'); const by = id => all.find(x => x.id === id);
    v.innerHTML = `${header('💵 ' + T('التحصيل والمتأخرون', 'Collection & overdue'))}
     <div class="row" style="align-items:flex-end;flex-wrap:wrap"><div><label>${T('أظهر من تجاوز مبلغ', 'Show balances above')}</label><input id="mn" type="number" min="0" step="any" inputmode="decimal" value="${f.min}"></div><div class="mut" style="padding-bottom:10px">${list.length} ${T('مشترك', 'subscribers')} — ${T('الإجمالي', 'total')} ${money(list.reduce((a, x) => a + n2(x.balance), 0))}</div></div>
     ${list.map(x => `<div class="card" style="margin-top:8px"><div class="row" style="align-items:center"><div style="flex:1"><b>${x.no}. ${h(x.name)}</b> ${x.status === 'suspended' ? `<span class="tag bad">${T('موقوف', 'Suspended')}</span>` : ''}<br><small class="mut">${x.address ? h(x.address) + ' · ' : ''}${x.last_payment ? T('آخر دفعة', 'last payment') + ' ' + x.last_payment : T('لم يدفع بعد', 'No payments yet')}</small></div><div class="bad"><b>${money(x.balance)}</b></div></div>
      <div class="row" style="flex-wrap:wrap;margin-top:8px">${canTech() ? `<button class="auto pri" data-c="${x.id}">💵 ${T('تحصيل', 'Collect')}</button>` : ''}<button class="auto" data-s="${x.id}">📄</button>${x.phone ? `<a class="auto" target="_blank" rel="noopener" href="${waLink(x.phone, T(`مرحباً ${x.name}، رصيد اشتراك الكهرباء المستحق: ${money(x.balance)}. شكراً لكم.`, `Hello ${x.name}, your electricity balance due is ${money(x.balance)}.`))}"><button>💬</button></a>` : ''}${canAcc() && x.status === 'active' ? `<button class="auto" data-p="${x.id}">⏸️ ${T('قطع الخدمة', 'Suspend')}</button>` : ''}</div></div>`).join('') || `<div class="card mut" style="margin-top:8px">${T('لا يوجد متأخرون.', 'No overdue balances.')}</div>`}`;
    v.querySelector('#mn').onchange = e => { f.min = Number(e.target.value) || 0; col(v); };
    v.querySelectorAll('[data-c]').forEach(b => b.onclick = () => collectModal(by(b.dataset.c), () => col(v)));
    v.querySelectorAll('[data-s]').forEach(b => b.onclick = () => statement(b.dataset.s));
    v.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { if (!confirm(T('إيقاف هذا المشترك؟', 'Suspend this subscriber?'))) return; call(() => rpc('gen_subscriber_status', { p_id: b.dataset.p, p_status: 'suspended' }), () => col(v)); });
  }

  /* ---------- القراءات والدورات ---------- */
  async function read(v) {
    if (S.gcy) return cycleView(v, S.gcy);
    const cl = await rpc('gen_cycles_list'); const st = await rpc('gen_get_settings'); const open = cl.find(c => c.status !== 'billed');
    v.innerHTML = `${header('📟 ' + T('القراءات والفواتير', 'Readings & bills'))}
     ${canAcc() && !open ? `<button class="pri" id="nc">+ ${T('دورة قراءة جديدة', 'New reading cycle')}</button>` : ''}
     ${cl.map(c => `<div class="card" style="margin-top:8px"><div class="row" style="align-items:center"><div style="flex:1"><b>${h(c.label)}</b> <span class="tag">${CST()[c.status]}</span><br><small class="mut">${T('سعر الكيلو', 'Price')} ${n2(c.price)} · ${T('حد أدنى', 'min')} ${money(c.min_bill)} · ${c.readings} ${T('قراءة', 'readings')} · ${money(c.kwh)} ${T('ك.و', 'kWh')}${n2(c.billed) ? ' · ' + T('فواتير', 'billed') + ' ' + money(c.billed) : ''}</small></div><button class="auto pri" data-o="${c.id}">${c.status === 'billed' ? T('عرض', 'View') : T('فتح', 'Open')}</button></div></div>`).join('') || `<div class="card mut" style="margin-top:8px">${T('لا توجد دورات.', 'No cycles yet.')}</div>`}`;
    v.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { S.gcy = b.dataset.o; read(v); });
    const nc = v.querySelector('#nc'); if (nc) nc.onclick = () => {
      const d = new Date(), f = new Date(d.getFullYear(), d.getMonth(), 1).toLocaleDateString('en-CA'), l = new Date(d.getFullYear(), d.getMonth() + 1, 0).toLocaleDateString('en-CA');
      const m = modal(`<h2>${T('دورة قراءة جديدة', 'New reading cycle')}</h2><label>${T('الاسم', 'Label')}</label><input id="l" value="${d.toLocaleDateString('en-CA').slice(0, 7)}"><div class="row"><div><label>${T('من', 'From')}</label><input type="date" id="f" value="${f}"></div><div><label>${T('إلى', 'To')}</label><input type="date" id="t" value="${l}"></div></div>
       <div class="row"><div><label>${T('سعر الكيلوواط لهذه الدورة', 'Price per kWh this cycle')}</label><input id="p" type="number" min="0" step="any" inputmode="decimal" value="${n2(st.price) || ''}"></div><div><label>${T('الحد الأدنى', 'Minimum')}</label><input id="mn" type="number" min="0" step="any" inputmode="decimal" value="${n2(st.min_bill)}"></div></div>
       <div class="row" style="margin-top:12px"><button class="pri" id="ok">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
      m.querySelector('#cx').onclick = () => m.remove();
      m.querySelector('#ok').onclick = () => call(() => rpc('gen_open_cycle', { p_label: val(m, '#l'), p_from: val(m, '#f') || null, p_to: val(m, '#t') || null, p_price: num(m, '#p'), p_min_bill: num(m, '#mn') }), id => { m.remove(); S.gcy = id; read(v); }); };
  }
  async function cycleView(v, id) {
    const d = await rpc('gen_cycle_detail', { p_cycle: id }); const c = d.cycle; const P = await pend();
    d.rows.forEach(r => { const it = [...P].reverse().find(x => x.fn === 'gen_submit_reading' && x.args.p_cycle === id && x.args.p_sub === r.sub_id); if (it && !r.inv_id) { const pv = r.reading_id && r.reading_id !== 'pending' ? n2(r.prev) : n2(r.last_reading); r.pending = true; r.reading_id = r.reading_id || 'pending'; r.prev = pv; r.curr = it.args.p_curr; r.kwh = n2(it.args.p_curr) - pv + n2(r.carry_kwh); } });
    if (c.status === 'reading' && P.some(x => x.fn === 'gen_send_cycle' && x.args.p_cycle === id)) c.status = 'review'; const editable = ['reading', 'review'].includes(c.status) && canTech();
    const metered = d.rows.filter(r => r.kind === 'metered'), flat = d.rows.filter(r => r.kind === 'flat');
    const done = metered.filter(r => r.reading_id).length;
    v.innerHTML = `<div class="row" style="align-items:center"><button class="auto" id="bk">← ${T('رجوع', 'Back')}</button><h2 style="margin:0">${h(c.label)}</h2><span class="tag auto">${CST()[c.status]}</span></div>
     <div class="mut" style="margin:6px 0">${T('سعر الكيلو', 'Price')} ${n2(c.price)} · ${T('الحد الأدنى', 'Minimum')} ${money(c.min_bill)} · ${done}/${metered.length} ${T('قراءة', 'readings')}</div>
     <div class="row" style="flex-wrap:wrap">${c.status === 'reading' && canTech() ? `<button class="pri auto" id="snd">📤 ${T('إرسال للمحاسب', 'Send to accountant')}</button>` : ''}${['reading', 'review'].includes(c.status) && canAcc() ? `<button class="pri auto" id="apr">✅ ${T('اعتماد القراءات', 'Approve readings')}</button>` : ''}${c.status === 'approved' && canAcc() ? `<button class="pri auto" id="bil">🧾 ${T('إصدار الفواتير', 'Issue bills')}</button><button class="auto" id="rop">↩️ ${T('إعادة فتح', 'Reopen')}</button>` : ''}${c.status === 'billed' && canAcc() ? `<button class="auto" id="bil">🧾 ${T('إصدار للمتأخرين', 'Bill remaining')}</button>` : ''}</div>
     ${metered.map(r => `<div class="card" style="margin-top:8px" data-row="${r.sub_id}"><div class="row" style="align-items:center"><div style="flex:1"><b>${r.no}. ${h(r.name)}</b> <small class="mut">${r.meter_no ? '#' + h(r.meter_no) : ''}</small><br><small class="mut">${T('السابقة', 'Previous')}: <b>${n2(r.reading_id ? r.prev : r.last_reading)}</b>${r.price != c.price ? ' · ' + T('سعر خاص', 'special') + ' ' + n2(r.price) : ''}</small></div>
       ${editable ? `<input class="rd" data-s="${r.sub_id}" type="number" min="0" step="any" inputmode="decimal" placeholder="${T('القراءة', 'Reading')}" style="width:120px" value="${r.reading_id ? n2(r.curr) : ''}"><button class="auto pri" data-sv="${r.sub_id}">💾</button>` : `<b>${r.reading_id ? n2(r.curr) : '—'}</b>`} ${r.pending ? pendTag() : ''}</div>
       <div class="mut" style="font-size:12px;margin-top:4px" id="kw-${r.sub_id}">${r.reading_id ? `${n2(r.kwh)} ${T('ك.و', 'kWh')} = ${money(n2(r.kwh) * n2(r.price))}` : ''}${r.pending ? ' ' + pendTag() : ''}${r.inv_id ? ` · 🧾 #${r.inv_no}: <b>${money(r.inv_total)}</b>${n2(r.topup) ? ' (' + T('تكملة', 'top-up') + ' ' + money(r.topup) + ')' : ''}` : ''}</div>
       ${r.reading_id && !r.pending && canAcc() && !r.inv_id && ['review', 'approved'].includes(c.status) ? `<button class="auto" data-cr="${r.reading_id}" data-pv="${n2(r.prev)}" data-cu="${n2(r.curr)}">✏️ ${T('تصحيح', 'Correct')}</button>` : ''}</div>`).join('')}
     ${flat.length ? `<div class="card" style="margin-top:8px"><b>${T('مشتركون بمبلغ ثابت', 'Flat subscribers')}</b> (${flat.length})${flat.map(r => `<div class="mut">${r.no}. ${h(r.name)}${r.inv_id ? ` — 🧾 #${r.inv_no} ${money(r.inv_total)}` : ''}</div>`).join('')}</div>` : ''}`;
    v.querySelector('#bk').onclick = () => { S.gcy = null; read(v); };
    const act = (sel, fn, ask) => { const b = v.querySelector(sel); if (b) b.onclick = () => { if (ask && !confirm(ask)) return; call(fn, r => { if (r && r.billed !== undefined) { toast(`${T('تم إصدار', 'Billed')} ${r.billed} ${T('فاتورة', 'bills')} — ${money(r.total)}${r.missing.length ? ' — ' + T('ينقصهم قراءة', 'missing readings') + ': ' + r.missing.map(x => x.name).join('، ') : ''}`); } cycleView(v, id); }); }; };
    act('#snd', () => rpc('gen_send_cycle', { p_cycle: id }), T('إرسال القراءات للمحاسب؟ لن تتمكن من تعديلها بعدها.', 'Send readings? You will not be able to edit them.'));
    act('#apr', () => rpc('gen_approve_cycle', { p_cycle: id }), T('اعتماد القراءات؟', 'Approve readings?'));
    act('#bil', () => rpc('gen_bill_cycle', { p_cycle: id }), T('إصدار الفواتير للمشتركين؟ يُسجَّل قيد محاسبي لكل فاتورة.', 'Issue bills? A journal entry is posted per bill.'));
    act('#rop', () => rpc('gen_reopen_cycle', { p_cycle: id }));
    v.querySelectorAll('[data-sv]').forEach(b => b.onclick = async () => {
      const s = b.dataset.sv; const inp = v.querySelector(`.rd[data-s="${s}"]`); if (inp.value === '') return; const row = d.rows.find(x => x.sub_id === s);
      const pv = row.reading_id && row.reading_id !== 'pending' && !row.pending ? n2(row.prev) : (row.pending ? n2(row.prev) : n2(row.last_reading)); const cv = Number(inp.value);
      if (cv < pv) { toast(T('القراءة أقل من السابقة', 'Lower than the previous reading') + ' (' + pv + ')', true); return; }
      const kwL = cv - pv + n2(row.carry_kwh); let r, failed = false;
      try { r = await rpc('gen_submit_reading', { p_cycle: id, p_sub: s, p_curr: cv, p_note: null }); } catch { failed = true; }
      if (failed) return;
      const kw = r ? r.kwh : kwL, am = r ? r.amount : kwL * n2(row.price);
      v.querySelector('#kw-' + s).innerHTML = `${n2(kw)} ${T('ك.و', 'kWh')} = ${money(am)}${r ? '' : ' ' + pendTag()}`; b.textContent = r ? '✅' : '📴';
      const nx = [...v.querySelectorAll('.rd')]; const i = nx.indexOf(inp); if (nx[i + 1]) nx[i + 1].focus();
    });
    v.querySelectorAll('.rd').forEach(i => i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); v.querySelector(`[data-sv="${i.dataset.s}"]`).click(); } });
    v.querySelectorAll('[data-cr]').forEach(b => b.onclick = () => { const m = modal(`<h2>✏️ ${T('تصحيح قراءة', 'Correct reading')}</h2><div class="mut">${T('السابقة', 'Previous')}: ${b.dataset.pv} · ${T('الحالية', 'Current')}: ${b.dataset.cu}</div><label>${T('القراءة الصحيحة', 'Correct reading')}</label><input id="c" type="number" min="0" step="any" inputmode="decimal" value="${b.dataset.cu}"><label>${T('سبب التصحيح *', 'Reason *')}</label><input id="r">
      <div class="row" style="margin-top:12px"><button class="pri" id="ok">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`); m.querySelector('#cx').onclick = () => m.remove();
      m.querySelector('#ok').onclick = () => call(() => rpc('gen_correct_reading', { p_reading: b.dataset.cr, p_curr: num(m, '#c'), p_reason: val(m, '#r') }), () => { m.remove(); cycleView(v, id); }); });
  }

  /* ---------- الدعم الفني ---------- */
  async function tix(v) {
    const f = S.gtf || (S.gtf = { st: 'open' });
    let list = await rpc('gen_tickets_list', { p_status: null }); { const P = await pend(); P.filter(x => x.fn === 'gen_ticket_update').forEach(u => { const t0 = list.find(z => z.id === u.args.p_id); if (t0) { t0.status = u.args.p_status; if (u.args.p_assigned_name) t0.assigned_name = u.args.p_assigned_name; if (u.args.p_note) t0.result_note = u.args.p_note; } });
      list = P.filter(x => x.fn === 'gen_ticket_save').map(x => ({ id: 'p:' + x.ref, no: '📴', sub_id: x.args.p_sub, sub_name: (S.gsubs || []).find(z => z.id === x.args.p_sub)?.name || '', phone: '', address: '', kind: x.args.p_kind, description: x.args.p_description, status: x.args.p_assigned_name ? 'assigned' : 'open', assigned_name: x.args.p_assigned_name, created_at: x.at, pending: true })).concat(list); } const rows = list.filter(x => f.st === 'all' || (f.st === 'open' ? ['open', 'assigned'].includes(x.status) : x.status === f.st));
    const SST = () => ({ open: T('مفتوح', 'Open'), assigned: T('مُسند', 'Assigned'), done: T('منجز', 'Done'), cancelled: T('ملغي', 'Cancelled') });
    v.innerHTML = `${header('🛠️ ' + T('الدعم الفني', 'Technical support'))}
     <div class="row" style="flex-wrap:wrap;align-items:flex-end">${canTech() ? `<button class="pri auto" id="nt">+ ${T('طلب جديد', 'New ticket')}</button>` : ''}<select id="st" style="width:auto"><option value="open" ${f.st === 'open' ? 'selected' : ''}>${T('المفتوحة', 'Open')}</option><option value="done" ${f.st === 'done' ? 'selected' : ''}>${T('المنجزة', 'Done')}</option><option value="all" ${f.st === 'all' ? 'selected' : ''}>${T('الكل', 'All')}</option></select></div>
     ${rows.map(x => `<div class="card" style="margin-top:8px"><div class="row"><b>#${x.no} ${KND()[x.kind]}</b>${x.pending ? pendTag() : ''}<span class="tag ${x.status === 'done' ? '' : 'bad'} auto">${SST()[x.status]}</span></div>
       <div>${x.sub_name ? '<b>' + h(x.sub_name) + '</b> ' : ''}${x.phone ? `<small dir="ltr" class="mut">${h(x.phone)}</small>` : ''}</div>${x.address ? `<div class="mut">${h(x.address)}</div>` : ''}<div style="margin:4px 0">${h(x.description)}</div>
       <small class="mut">${x.assigned_name ? '👷 ' + h(x.assigned_name) + ' · ' : ''}${String(x.created_at).slice(0, 10)}${x.result_note ? ' · ' + h(x.result_note) : ''}</small>
       ${canTech() && !x.pending && ['open', 'assigned'].includes(x.status) ? `<div class="row" style="margin-top:8px"><button class="auto pri" data-d="${x.id}">✅ ${T('تم الإنجاز', 'Done')}</button><button class="auto" data-a="${x.id}">👷 ${T('إسناد', 'Assign')}</button>${canAcc() ? `<button class="auto" data-x="${x.id}">✖</button>` : ''}</div>` : ''}</div>`).join('') || `<div class="card mut" style="margin-top:8px">${T('لا توجد طلبات.', 'No tickets.')}</div>`}`;
    v.querySelector('#st').onchange = e => { f.st = e.target.value; tix(v); };
    const nt = v.querySelector('#nt'); if (nt) nt.onclick = async () => { const all = await rpc('gen_list_subscribers'); S.gsubs = all;
      const m = modal(`<h2>${T('طلب دعم جديد', 'New ticket')}</h2><label>${T('المشترك', 'Subscriber')}</label><select id="s"><option value="">—</option>${all.filter(x => x.status !== 'ended').map(x => `<option value="${x.id}">${x.no}. ${h(x.name)}</option>`).join('')}</select>
       <label>${T('النوع', 'Type')}</label><select id="k">${Object.entries(KND()).map(([k, x]) => `<option value="${k}">${x}</option>`).join('')}</select><label>${T('الوصف *', 'Description *')}</label><textarea id="d" rows="3"></textarea><label>${T('إسناد إلى (اسم الفني)', 'Assign to')}</label><input id="a">
       <div class="row" style="margin-top:12px"><button class="pri" id="ok">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`); m.querySelector('#cx').onclick = () => m.remove();
      m.querySelector('#ok').onclick = () => call(() => rpc('gen_ticket_save', { p_sub: val(m, '#s') || null, p_kind: val(m, '#k'), p_description: val(m, '#d'), p_assigned_name: val(m, '#a') }), () => { m.remove(); tix(v); }); };
    v.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const n = prompt(T('ملاحظة الإنجاز (اختياري)', 'Result note (optional)')); if (n === null) return; call(() => rpc('gen_ticket_update', { p_id: b.dataset.d, p_status: 'done', p_note: n, p_assigned_name: null }), () => tix(v)); });
    v.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const n = prompt(T('اسم الفني', 'Technician name')); if (!n) return; call(() => rpc('gen_ticket_update', { p_id: b.dataset.a, p_status: 'assigned', p_note: null, p_assigned_name: n }), () => tix(v)); });
    v.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { if (!confirm(T('إلغاء الطلب؟', 'Cancel ticket?'))) return; call(() => rpc('gen_ticket_update', { p_id: b.dataset.x, p_status: 'cancelled', p_note: null, p_assigned_name: null }), () => tix(v)); });
  }


  /* ---------- المحروقات ---------- */
  const fm = () => S.gfm || (S.gfm = new Date().toLocaleDateString('en-CA').slice(0, 7));
  const L3 = x => Number(x || 0).toLocaleString('en-US', { maximumFractionDigits: 3 });
  const monthBar = (cur) => `<div class="row" style="align-items:center;gap:6px"><button class="auto" id="mp">‹</button><input id="mm" type="month" value="${cur}" style="max-width:180px"><button class="auto" id="mx">›</button></div>`;
  const monthNav = (v, rerun) => { const sh = d => { const [y, m] = fm().split('-').map(Number); const dt = new Date(y, m - 1 + d, 1); S.gfm = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0'); rerun(); };
    v.querySelector('#mp').onclick = () => sh(-1); v.querySelector('#mx').onclick = () => sh(1); v.querySelector('#mm').onchange = e => { if (e.target.value) { S.gfm = e.target.value; rerun(); } }; };
  async function fuel(v) {
    const o = await rpc('gen_fuel_overview', { p_month: fm() + '-01' }); const KL = () => ({ purchase: T('شراء', 'Purchase'), use: T('استهلاك بالمولد', 'Used in generator'), sale: T('بيع', 'Sale'), adjust: T('جرد/تعديل', 'Count adj.') });
    v.innerHTML = `${header('⛽ ' + T('المحروقات', 'Fuel'))}${monthBar(fm())}
     <div class="stats" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-top:10px">
      ${[[T('المتبقي الآن (لتر)', 'Remaining now (L)'), L3(o.remaining), 'var(--gold,#c9922a)'], [T('أول الشهر', 'Opening'), L3(o.opening)], [T('اشتريناها', 'Bought'), L3(o.bought) + ' · ' + money(o.bought_cost)], [T('درناها في المولد', 'Used in generator'), L3(o.used) + ' · ' + money(o.used_cost)], [T('بعناها', 'Sold'), L3(o.sold) + ' · ' + money(o.sold_income)], [T('فرق الجرد', 'Count diff.'), L3(o.adjust)], [T('آخر الشهر', 'Month end'), L3(o.closing)], [T('متوسط التكلفة/لتر', 'Avg cost/L'), money(o.avg_cost)], [T('قيمة المتبقي', 'Stock value'), money(o.stock_value)], [T('ساعات التشغيل', 'Run hours'), L3(o.hours)]].map(([k, x, c]) => `<div class="card" style="padding:10px"><small class="mut">${k}</small><div style="font-weight:800;font-size:17px;${c ? 'color:' + c : ''}">${x}</div></div>`).join('')}</div>
     <div class="row" style="flex-wrap:wrap;margin-top:10px">${canAcc() ? `<button class="auto pri" id="fb">⬆ ${T('شراء محروقات', 'Buy fuel')}</button>` : ''}${canTech() ? `<button class="auto pri" id="fu">🔥 ${T('تعبئة المولد (استهلاك)', 'Fill generator (use)')}</button>` : ''}${canAcc() ? `<button class="auto" id="fs">💲 ${T('بيع محروقات', 'Sell fuel')}</button><button class="auto" id="fc">🧮 ${T('جرد / تعديل المتبقي', 'Count / adjust remaining')}</button>` : ''}</div>
     <div class="mut" style="font-size:12px;margin-top:6px">${T('المتبقي يُحسب تلقائياً من الشراء − الاستهلاك − البيع. إذا القياس الفعلي مختلف اضغط «جرد» واكتب الكمية الفعلية فيُسجَّل الفرق ويُحسب في تكلفة الشهر.', 'Remaining = bought − used − sold. If the real level differs, press Count and enter the actual quantity.')}</div>
     <div class="card" style="margin-top:10px"><h3 style="margin:0 0 6px">${T('حركات الشهر', 'Month movements')}</h3>${(o.moves || []).map(x => `<div class="row" style="align-items:center;border-top:1px solid var(--line);padding:8px 0;${x.status === 'void' ? 'opacity:.5;text-decoration:line-through' : ''}"><div style="flex:1"><b>${KL()[x.kind]}</b> · ${x.on}<br><small class="mut">${x.party ? h(x.party) + ' · ' : ''}${x.note ? h(x.note) + ' · ' : ''}${x.hours ? x.hours + ' ' + T('ساعة', 'h') + ' · ' : ''}${x.status === 'void' ? h(x.reason || '') : ''}</small></div><div style="text-align:end"><b dir="ltr">${x.liters > 0 ? '+' : ''}${L3(x.liters)} L</b><br><small class="mut">${x.kind === 'sale' ? money(x.price) : money(Math.abs(x.value))}</small></div>${canAcc() && x.status === 'posted' ? `<button class="auto" data-fv="${x.id}">✖</button>` : ''}</div>`).join('') || `<div class="mut">${T('لا حركات في هذا الشهر', 'No movements this month')}</div>`}</div>`;
    monthNav(v, () => fuel(v));
    const acc = async () => { await loadParties(); return (S.accounts || []).map(a => `<option value="${a.id}">${h(a.name)}</option>`).join(''); };
    const dt = `<label>${T('التاريخ', 'Date')}</label><input id="d" type="date" value="${today()}">`;
    const dlg = (title, body, run) => { const m = modal(`<h2>${title}</h2>${body}<div class="row" style="margin-top:12px"><button class="pri" id="ok">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`); m.querySelector('#cx').onclick = () => m.remove(); m.querySelector('#ok').onclick = () => call(() => run(m), () => { m.remove(); toast(T('تم الحفظ', 'Saved')); fuel(v); }); };
    const b1 = v.querySelector('#fb'); if (b1) b1.onclick = async () => { const A = await acc(); dlg('⬆ ' + T('شراء محروقات', 'Buy fuel'), `<label>${T('الكمية (لتر)', 'Quantity (L)')}</label><input id="l" type="number" min="0" step="any" inputmode="decimal"><label>${T('إجمالي المبلغ المدفوع', 'Total paid')}</label><input id="a" type="number" min="0" step="any" inputmode="decimal"><label>${T('الصندوق', 'Cash account')}</label><select id="ac">${A}</select><label>${T('المورد/المحطة', 'Supplier')}</label><input id="p">${dt}<label>${T('ملاحظة', 'Note')}</label><input id="n">`, m => rpc('gen_fuel_buy', { p_liters: num(m, '#l'), p_total: num(m, '#a'), p_account: val(m, '#ac'), p_date: val(m, '#d') || null, p_party: val(m, '#p'), p_note: val(m, '#n') })); };
    const b2 = v.querySelector('#fu'); if (b2) b2.onclick = () => dlg('🔥 ' + T('تعبئة المولد', 'Fill generator'), `<div class="mut">${T('المتاح في المخزون', 'In stock')}: ${L3(o.remaining)} L</div><label>${T('الكمية (لتر)', 'Quantity (L)')}</label><input id="l" type="number" min="0" step="any" inputmode="decimal"><label>${T('ساعات التشغيل (اختياري)', 'Run hours (optional)')}</label><input id="h" type="number" min="0" step="any" inputmode="decimal">${dt}<label>${T('ملاحظة', 'Note')}</label><input id="n">`, m => rpc('gen_fuel_use', { p_liters: num(m, '#l'), p_date: val(m, '#d') || null, p_hours: num(m, '#h'), p_note: val(m, '#n') }));
    const b3 = v.querySelector('#fs'); if (b3) b3.onclick = async () => { const A = await acc(); dlg('💲 ' + T('بيع محروقات', 'Sell fuel'), `<label>${T('الكمية (لتر)', 'Quantity (L)')}</label><input id="l" type="number" min="0" step="any" inputmode="decimal"><label>${T('ثمن البيع الإجمالي', 'Total sale price')}</label><input id="a" type="number" min="0" step="any" inputmode="decimal"><label>${T('الصندوق', 'Cash account')}</label><select id="ac">${A}</select><label>${T('المشتري', 'Buyer')}</label><input id="p">${dt}<label>${T('ملاحظة', 'Note')}</label><input id="n">`, m => rpc('gen_fuel_sell', { p_liters: num(m, '#l'), p_price_total: num(m, '#a'), p_account: val(m, '#ac'), p_date: val(m, '#d') || null, p_party: val(m, '#p'), p_note: val(m, '#n') })); };
    const b4 = v.querySelector('#fc'); if (b4) b4.onclick = () => dlg('🧮 ' + T('جرد / تعديل المتبقي', 'Count / adjust remaining'), `<div class="mut">${T('المتبقي حسب البرنامج', 'Per program')}: ${L3(o.remaining)} L</div><label>${T('المتبقي الفعلي (لتر)', 'Actual remaining (L)')}</label><input id="l" type="number" min="0" step="any" inputmode="decimal">${dt}<label>${T('ملاحظة', 'Note')}</label><input id="n">`, m => rpc('gen_fuel_count', { p_actual: num(m, '#l'), p_date: val(m, '#d') || null, p_note: val(m, '#n') }));
    v.querySelectorAll('[data-fv]').forEach(b => b.onclick = () => { const r = prompt(T('سبب الإلغاء', 'Reason to void')); if (!r) return; call(() => rpc('gen_fuel_void', { p_id: b.dataset.fv, p_reason: r }), () => fuel(v)); });
  }

  /* ---------- التكلفة والربح الشهري ---------- */
  async function monthRep(v) {
    const r = await rpc('gen_month_report', { p_month: fm() + '-01' }); const CL = () => ({ revenue: T('الإيرادات', 'Revenue'), fuel: T('المحروقات', 'Fuel'), operating: T('تشغيلية', 'Operating'), admin: T('إدارية', 'Administrative') });
    const grp = c => (r.lines || []).filter(x => x.cat === c);
    v.innerHTML = `${header('📊 ' + T('التكلفة والربح الشهري', 'Monthly cost & profit'))}${monthBar(fm())}
     <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-top:10px">
      ${[[T('الإيرادات', 'Revenue'), money(r.revenue)], [T('محروقات', 'Fuel'), money(r.fuel)], [T('تشغيلية', 'Operating'), money(r.operating)], [T('إدارية', 'Administrative'), money(r.admin)], [T('إجمالي التكلفة', 'Total cost'), money(r.total_cost)], [T('صافي الربح', 'Net profit'), money(r.net)], [T('كيلوواط مُفوتر', 'kWh billed'), L3(r.kwh)], [T('تكلفة الكيلوواط', 'Cost per kWh'), r.cost_per_kwh == null ? '—' : money(r.cost_per_kwh)]].map(([k, x]) => `<div class="card" style="padding:10px"><small class="mut">${k}</small><div style="font-weight:800;font-size:17px">${x}</div></div>`).join('')}</div>
     ${['revenue', 'fuel', 'operating', 'admin'].map(c => `<div class="card" style="margin-top:10px"><h3 style="margin:0 0 6px">${CL()[c]}</h3>${grp(c).map(x => `<div class="row" style="border-top:1px solid var(--line);padding:6px 0"><span style="flex:1">${h(x.name)}</span><b>${money(x.amount)}</b></div>`).join('') || `<div class="mut">—</div>`}</div>`).join('')}
     <div class="mut" style="font-size:12px;margin-top:8px">${T('التكلفة تشمل المحروقات المستهلكة والمباعة وفروق الجرد، والمصاريف التشغيلية والإدارية والرواتب والإهلاك، وكلها من القيود المحاسبية. أنواع المصاريف الجديدة التي تضيفها تُحسب «تشغيلية»، والرواتب والإيجار والخدمات والإهلاك «إدارية».', 'Costs come from the accounting entries.')}</div>`;
    monthNav(v, () => monthRep(v));
  }
  return { NAVS, LBL, home, cfg, subs, col, read, tix, fuel, monthRep };
})();
