/* ====== أَبْصِر — مندوبو المبيعات (تجارة الجملة والتوزيع) ======
   المندوب = حساب بصلاحية الكاشير + علامة is_rep: يرى عملاءه وفواتيره وسنداته فقط.
   rep_summary / rep_customers / assign_customer_rep / set_rep_commission (قاعدة البيانات). */
const REP = (() => {
  const L = (a, e) => tr(a, e);
  Object.assign(TX.ar, { role_rep: 'مندوب مبيعات', r_rep: 'مندوب مبيعات — يبيع لعملائه بسعر الجملة ويحصّل منهم ولا يرى غير عملائه وفواتيره' });
  Object.assign(TX.en, { role_rep: 'Sales rep', r_rep: 'Sales rep — sells to his own customers at wholesale prices and collects; sees only his customers and invoices' });
  Object.assign(TX.ms, { role_rep: 'Wakil jualan', r_rep: 'Wakil jualan — jual kepada pelanggannya dengan harga borong dan kutip bayaran' });
  const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const range = k => {
    const n = new Date(), t = ymd(n);
    if (k === 'today') return [t, t];
    if (k === 'week') { const s = new Date(n); s.setDate(n.getDate() - 6); return [ymd(s), t]; }
    if (k === 'year') return [n.getFullYear() + '-01-01', t];
    return [ymd(new Date(n.getFullYear(), n.getMonth(), 1)), t];
  };
  const PER = [['today', L('اليوم', 'Today')], ['week', L('٧ أيام', '7 days')], ['month', L('هذا الشهر', 'This month')], ['year', L('هذه السنة', 'This year')]];
  const perBar = cur => `<div class="row" style="margin:8px 0">${PER.map(p => `<button data-per="${p[0]}" class="${cur === p[0] ? 'pri ' : ''}auto">${p[1]}</button>`).join('')}</div>`;
  const box = (ic, lb, val, cls) => `<div class="card" style="flex:1 1 140px;margin:0;text-align:center"><div style="font-size:22px">${ic}</div><div class="mut" style="font-size:12px">${lb}</div><b style="font-size:19px" ${cls ? `class="${cls}"` : ''}>${val}</b></div>`;

  /* شاشة المندوب: مبيعاتي وعمولتي */
  let curMe = 'month';
  async function me(v) {
    const [f, to] = range(curMe);
    const rows = await rpc('rep_summary', { p_from: f, p_to: to }); const r = (rows || [])[0] || {};
    v.innerHTML = `<h2>📈 ${L('مبيعاتي وعمولتي', 'My sales & commission')}</h2>${perBar(curMe)}
     <div class="row" style="gap:10px">${box('🧾', L('عدد فواتيري', 'My invoices'), r.invoices || 0)}${box('💰', L('مبيعاتي', 'My sales'), money(r.sales))}</div>
     <div class="row" style="gap:10px;margin-top:10px">${box('✅', L('دفعات استلمتها', 'Payments collected'), money(Number(r.cash_at_sale || 0) + Number(r.collected || 0)))}${box('⭐', L('عمولتي', 'My commission') + (r.commission_pct ? ' (' + Number(r.commission_pct) + '%)' : ''), money(r.commission))}</div>
     <div class="card" style="margin-top:12px"><div class="row"><div><b>👥 ${L('عملائي', 'My customers')}: ${r.customers || 0}</b><div class="mut">${L('مجموع الديون عليهم (المطلوب تحصيله)', 'Total owed by them (to collect)')}</div></div><b style="font-size:20px;color:#dc2626">${money(r.owed)}</b></div>
     <div class="row" style="margin-top:10px"><a href="#customers" class="auto"><button class="pri">${L('عملائي وتحصيل دفعة', 'My customers & collect')}</button></a><a href="#sell" class="auto"><button>${L('فاتورة جديدة', 'New invoice')}</button></a></div></div>`;
    v.querySelectorAll('[data-per]').forEach(b => b.onclick = () => { curMe = b.dataset.per; me(v); });
  }

  /* شاشة صاحب المحل: المندوبون */
  let curOw = 'month';
  async function view(v) {
    const [f, to] = range(curOw);
    const rows = await rpc('rep_summary', { p_from: f, p_to: to }); const list = rows || [];
    S.hasReps = list.length > 0;
    const isOwner = role() === 'owner' && !isRO();
    const tot = k => list.reduce((s, x) => s + Number(x[k] || 0), 0);
    v.innerHTML = `<h2>🧑‍💼 ${L('المندوبون والموزّعون', 'Sales reps & distributors')}</h2>${perBar(curOw)}
     ${list.length ? `<div class="row" style="gap:10px">${box('💰', L('مبيعات المندوبين', 'Reps sales'), money(tot('sales')))}${box('✅', L('تحصيل', 'Collected'), money(tot('cash_at_sale') + tot('collected')))}${box('⭐', L('عمولات مستحقة', 'Commissions due'), money(tot('commission')))}</div>` : ''}
     <div class="row" style="margin:10px 0">${list.length && ['owner', 'manager'].includes(role()) ? `<button class="pri auto" id="ds">👥 ${L('توزيع العملاء على المندوبين', 'Assign customers to reps')}</button>` : ''}${isOwner ? `<a class="auto" href="#staff"><button>＋ ${L('إضافة مندوب', 'Add a rep')}</button></a>` : ''}</div>
     ${list.length ? list.map(r => `<div class="card"><div class="row" style="flex-wrap:nowrap"><div style="flex:1;min-width:0"><b>${h(r.name)}</b> ${r.active ? '' : '<span class="tag bad">✕</span>'}<div class="mut">${L('العمولة', 'Commission')}: ${Number(r.commission_pct)}% ${isOwner ? `<a href="#" class="lk" data-cm="${r.user_id}" data-v="${Number(r.commission_pct)}">✏️</a>` : ''}</div></div><b style="font-size:18px">${money(r.sales)}</b></div>
       <table style="margin-top:8px"><tr><td>${L('الفواتير', 'Invoices')}</td><td>${r.invoices}</td><td>${L('العملاء', 'Customers')}</td><td>${r.customers}</td></tr>
       <tr><td>${L('نقداً عند البيع', 'Cash at sale')}</td><td>${money(r.cash_at_sale)}</td><td>${L('تحصيل ديون', 'Debt collected')}</td><td>${money(r.collected)}</td></tr>
       <tr><td>${L('الديون على عملائه', 'Owed by his customers')}</td><td style="color:#dc2626">${money(r.owed)}</td><td>${L('عمولته', 'Commission')}</td><td><b>${money(r.commission)}</b></td></tr></table></div>`).join('')
       : `<div class="card"><b>${L('لا يوجد مندوبون بعد', 'No reps yet')}</b><p class="mut">${L('أضف مندوباً من «المستخدمين» واختر الدور «مندوب مبيعات». كل مندوب يدخل بحسابه ويرى عملاءه وفواتيره فقط، ويبيع بسعر الجملة ويحصّل الدفعات، وتُحسب له عمولة تلقائياً.', 'Add a rep from Users and choose the role “Sales rep”. Each rep signs in with his own account and sees only his customers and invoices.')}</p>${isOwner ? `<a href="#staff"><button class="pri">${L('إضافة مندوب', 'Add a rep')}</button></a>` : ''}</div>`}`;
    v.querySelectorAll('[data-per]').forEach(b => b.onclick = () => { curOw = b.dataset.per; view(v); });
    v.querySelectorAll('[data-cm]').forEach(a => a.onclick = e => {
      e.preventDefault(); const id = a.dataset.cm;
      const m = modal(`<h2>⭐ ${L('نسبة عمولة المندوب', 'Rep commission rate')}</h2><label>${L('النسبة % من قيمة مبيعاته', '% of his sales')}</label><input id="cp" type="number" min="0" max="100" step="any" inputmode="decimal" value="${a.dataset.v}"><div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
      m.querySelector('#cx').onclick = () => m.remove();
      m.querySelector('#sv').onclick = async () => { try { await rpc('set_rep_commission', { p_user: id, p_pct: Number(val(m, '#cp')) || 0 }); m.remove(); toast('✓ ' + t('saved')); view(v); } catch { } };
    });
    const ds = v.querySelector('#ds'); if (ds) ds.onclick = () => assignModal(list, () => view(v));
  }

  async function assignModal(reps, done) {
    const cs = (await rpc('rep_customers', { p_rep: null })) || [];
    const m = modal(`<h2>👥 ${L('توزيع العملاء', 'Assign customers')}</h2><input id="s" placeholder="🔍 ${L('بحث عن عميل', 'Search customer')}"><div id="l" style="max-height:60vh;overflow:auto;margin-top:8px"></div><div class="row" style="margin-top:10px"><button id="cx" class="pri">${L('تم', 'Done')}</button></div>`);
    const opt = id => `<option value="">— ${L('بدون مندوب', 'No rep')} —</option>` + reps.filter(r => r.active).map(r => `<option value="${r.user_id}" ${r.user_id === id ? 'selected' : ''}>${h(r.name)}</option>`).join('');
    const draw = () => {
      const s = val(m, '#s').toLowerCase();
      m.querySelector('#l').innerHTML = cs.filter(c => !s || (c.name || '').toLowerCase().includes(s) || (c.phone || '').includes(s)).map(c => `<div class="card" style="padding:8px;margin:6px 0"><b>${h(c.name)}</b> <small class="mut">${h(c.phone || '')}</small><select data-c="${c.party_id}" style="margin-top:6px">${opt(c.rep_id)}</select></div>`).join('') || `<div class="mut">${t('none')}</div>`;
      m.querySelectorAll('[data-c]').forEach(sel => sel.onchange = async () => { try { await rpc('assign_customer_rep', { p_party: sel.dataset.c, p_rep: sel.value || null }); const c = cs.find(x => x.party_id === sel.dataset.c); if (c) c.rep_id = sel.value || null; toast('✓ ' + t('saved')); } catch { draw(); } });
    };
    m.querySelector('#s').oninput = draw; draw();
    m.querySelector('#cx').onclick = () => { m.remove(); done(); };
  }

  return { me, view };
})();
