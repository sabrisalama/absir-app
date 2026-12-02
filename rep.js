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

  const PAY = { commission: L('عمولة فقط', 'Commission only'), salary: L('راتب فقط', 'Salary only'), both: L('راتب + عمولة', 'Salary + commission') };
  const payLine = r => r.pay_type === 'salary' ? L('راتب ', 'Salary ') + money(r.salary) : r.pay_type === 'both' ? L('راتب ', 'Salary ') + money(r.salary) + L(' + عمولة ', ' + commission ') + Number(r.commission_pct) + '%' : L('عمولة ', 'Commission ') + Number(r.commission_pct) + '%';
  const earn = r => Number(r.commission || 0) + Number(r.salary_due || 0);

  /* شاشة المندوب: مبيعاتي وأجري وصندوقي */
  let curMe = 'month';
  async function me(v) {
    const [f, to] = range(curMe);
    const rows = await rpc('rep_summary', { p_from: f, p_to: to }); const r = (rows || [])[0] || {};
    v.innerHTML = `<h2>📈 ${L('مبيعاتي وأجري', 'My sales & pay')}</h2>${perBar(curMe)}
     <div class="row" style="gap:10px">${box('🧾', L('عدد فواتيري', 'My invoices'), r.invoices || 0)}${box('💰', L('مبيعاتي', 'My sales'), money(r.sales))}</div>
     <div class="row" style="gap:10px;margin-top:10px">${box('✅', L('دفعات استلمتها', 'Payments collected'), money(Number(r.cash_at_sale || 0) + Number(r.collected || 0)))}${box('⭐', L('مستحقاتي', 'My earnings'), money(earn(r)))}</div>
     <div class="card" style="margin-top:12px"><div class="mut">${L('نوع أجري', 'My pay')}: <b>${payLine(r)}</b></div>${Number(r.salary_due) ? `<div class="mut">${L('الراتب المستحق للفترة', 'Salary for the period')}: ${money(r.salary_due)}</div>` : ''}${Number(r.commission) ? `<div class="mut">${L('العمولة', 'Commission')}: ${money(r.commission)}</div>` : ''}</div>
     <div class="card" style="margin-top:12px;border-color:var(--gold)"><div class="row"><div><b>💼 ${L('صندوقي', 'My cash box')}</b><div class="mut">${L('المبالغ التي استلمتها من الزبائن ولم تسلّمها بعد', 'Money collected from customers and not yet handed over')}</div></div><b style="font-size:21px">${money(r.box_balance)}</b></div></div>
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
    const isOwner = role() === 'owner' && !isRO(); const canCash = ['owner', 'manager', 'accountant'].includes(role()) && !isRO();
    const tot = k => list.reduce((s, x) => s + Number(x[k] || 0), 0);
    v.innerHTML = `<h2>🧑‍💼 ${L('المندوبون والموزّعون', 'Sales reps & distributors')}</h2>${perBar(curOw)}
     ${list.length ? `<div class="row" style="gap:10px">${box('💰', L('مبيعات المندوبين', 'Reps sales'), money(tot('sales')))}${box('💼', L('في صناديقهم (لم تُستلم)', 'In their boxes'), money(tot('box_balance')))}${box('⭐', L('مستحقاتهم للفترة', 'Their earnings'), money(tot('commission') + tot('salary_due')))}</div>` : ''}
     <div class="row" style="margin:10px 0">${list.length && ['owner', 'manager'].includes(role()) ? `<button class="pri auto" id="ds">👥 ${L('توزيع العملاء على المندوبين', 'Assign customers to reps')}</button>` : ''}${isOwner ? `<a class="auto" href="#staff"><button>＋ ${L('إضافة مندوب', 'Add a rep')}</button></a>` : ''}</div>
     ${list.length ? list.map(r => { const p = r.perms || {}; const off = ['sell', 'collect', 'newcust', 'discount'].filter(k => p[k] === false).length; return `<div class="card"><div class="row" style="flex-wrap:nowrap"><div style="flex:1;min-width:0"><b>${h(r.name)}</b> ${r.active ? '' : '<span class="tag bad">✕</span>'}<div class="mut">${L('الأجر', 'Pay')}: ${payLine(r)}</div></div><b style="font-size:18px">${money(r.sales)}</b></div>
       <table style="margin-top:8px"><tr><td>${L('الفواتير', 'Invoices')}</td><td>${r.invoices}</td><td>${L('العملاء', 'Customers')}</td><td>${r.customers}</td></tr>
       <tr><td>${L('نقداً عند البيع', 'Cash at sale')}</td><td>${money(r.cash_at_sale)}</td><td>${L('تحصيل ديون', 'Debt collected')}</td><td>${money(r.collected)}</td></tr>
       <tr><td>${L('الديون على عملائه', 'Owed by his customers')}</td><td style="color:#dc2626">${money(r.owed)}</td><td>${L('مستحقاته', 'Earnings')}</td><td><b>${money(earn(r))}</b></td></tr>
       <tr><td>💼 ${L('صندوقه', 'His box')}</td><td colspan="3"><b>${money(r.box_balance)}</b></td></tr></table>
       <div class="row" style="margin-top:8px">${canCash && r.box_id && Number(r.box_balance) > 0 ? `<button class="pri auto" data-ho="${r.user_id}">📥 ${L('استلام من صندوقه', 'Receive from his box')}</button>` : ''}${isOwner ? `<button class="auto" data-pay="${r.user_id}">💳 ${L('الأجر', 'Pay')}</button><button class="auto" data-pm="${r.user_id}">🔐 ${L('الصلاحيات', 'Permissions')}${off ? ' (' + off + ' ✕)' : ''}</button>` : ''}</div></div>`; }).join('')
       : `<div class="card"><b>${L('لا يوجد مندوبون بعد', 'No reps yet')}</b><p class="mut">${L('أضف مندوباً من «المستخدمين» واختر الدور «مندوب مبيعات». لكل مندوب صندوق خاص يستلم فيه من الزبائن، وتحدد أنت أجره (راتب أو عمولة أو الاثنين) وصلاحياته.', 'Add a rep from Users and choose the role “Sales rep”. Each rep gets his own cash box; you set his pay and permissions.')}</p>${isOwner ? `<a href="#staff"><button class="pri">${L('إضافة مندوب', 'Add a rep')}</button></a>` : ''}</div>`}`;
    v.querySelectorAll('[data-per]').forEach(b => b.onclick = () => { curOw = b.dataset.per; view(v); });
    const get = id => list.find(x => x.user_id === id);
    v.querySelectorAll('[data-pay]').forEach(b => b.onclick = () => payModal(get(b.dataset.pay), () => view(v)));
    v.querySelectorAll('[data-pm]').forEach(b => b.onclick = () => permModal(get(b.dataset.pm), () => view(v)));
    v.querySelectorAll('[data-ho]').forEach(b => b.onclick = () => handModal(get(b.dataset.ho), () => view(v)));
    const ds = v.querySelector('#ds'); if (ds) ds.onclick = () => assignModal(list, () => view(v));
  }

  function payModal(r, done) {
    const m = modal(`<h2>💳 ${L('أجر المندوب', 'Rep pay')}: ${h(r.name)}</h2>
     <label>${L('طريقة الأجر', 'Pay type')}</label><select id="pt">${Object.entries(PAY).map(([k, v]) => `<option value="${k}" ${k === r.pay_type ? 'selected' : ''}>${v}</option>`).join('')}</select>
     <div id="sa"><label>${L('الراتب الشهري', 'Monthly salary')}</label><input id="sl" type="number" min="0" step="any" inputmode="decimal" value="${Number(r.salary) || ''}"></div>
     <div id="cm"><label>${L('نسبة العمولة % من قيمة مبيعاته', 'Commission % of his sales')}</label><input id="cp" type="number" min="0" max="100" step="any" inputmode="decimal" value="${Number(r.commission_pct) || ''}"></div>
     <div class="mut" style="margin-top:6px">${L('الراتب يُحسب في التقرير بنسبة أيام الفترة (يوم من ٣٠).', 'Salary is accrued in reports by days of the period (1/30 per day).')}</div>
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    const sync = () => { const k = val(m, '#pt'); m.querySelector('#sa').style.display = k === 'commission' ? 'none' : ''; m.querySelector('#cm').style.display = k === 'salary' ? 'none' : ''; };
    m.querySelector('#pt').onchange = sync; sync();
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { try { const k = val(m, '#pt'); await rpc('set_rep_pay', { p_user: r.user_id, p_type: k, p_salary: k === 'commission' ? 0 : Number(val(m, '#sl')) || 0, p_pct: k === 'salary' ? 0 : Number(val(m, '#cp')) || 0 }); m.remove(); toast('✓ ' + t('saved')); done(); } catch { } };
  }

  function permModal(r, done) {
    const m = modal(`<h2>🔐 ${L('صلاحيات المندوب', 'Rep permissions')}: ${h(r.name)}</h2>${MX.permsHtml(r.perms || {}, true)}
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { try { await rpc('set_staff_perms', { p_user_id: r.user_id, p_perms: MX.permsRead(m) }); m.remove(); toast('✓ ' + t('saved')); done(); } catch { } };
  }

  async function handModal(r, done) {
    let dest = []; try { const q = await sb.from('payment_accounts').select('id,name,kind,custodian_user_id').eq('is_active', true).order('name'); dest = (q.data || []).filter(a => !a.custodian_user_id && ['cash', 'bank', 'wallet'].includes(a.kind)); } catch { }
    if (!dest.length) { await loadAccounts(true); dest = (S.accountsAll || S.accounts || []).filter(a => a.id !== r.box_id); }
    const m = modal(`<h2>📥 ${L('استلام من صندوق', 'Receive from box')}: ${h(r.name)}</h2>
     <div class="mut">${L('رصيد صندوقه الآن', 'His box now')}: <b>${money(r.box_balance)}</b></div>
     <label>${L('المبلغ المستلم', 'Amount received')}</label><input id="am" type="number" min="0" step="any" inputmode="decimal" value="${Number(r.box_balance) || ''}">
     <label>${L('يُضاف إلى صندوق', 'Add to account')}</label><select id="to">${dest.map(a => `<option value="${a.id}">${h(a.name)}</option>`).join('')}</select>
     <label>${L('ملاحظة', 'Note')}</label><input id="nt" maxlength="100" placeholder="${L('استلام من المندوب', 'Received from rep')}">
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async e => { const amt = Number(val(m, '#am')); if (!(amt > 0)) return toast(L('اكتب المبلغ', 'Enter the amount'), true); e.target.disabled = true; try { await rpc('transfer_funds', { p_from: r.box_id, p_to: val(m, '#to'), p_amount: amt, p_note: (val(m, '#nt').trim() || L('استلام من المندوب', 'Received from rep')) + ' — ' + r.name }); m.remove(); toast('✓ ' + t('saved')); S.accounts = null; done(); } catch { e.target.disabled = false; } };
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
