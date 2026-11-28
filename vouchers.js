/* سندات القبض والصرف: صفحة واحدة لكل الأطراف (زبون، مورد، دائن، موظف، مصروف، أخرى) */
const VCH = (() => {
  const T = PP.T;
  const can = () => ['owner', 'manager', 'accountant'].includes(role()) && !isRO();
  const WHO = {
    customer: () => T('زبون', 'Customer', 'Pelanggan'), supplier: () => T('مورد', 'Supplier', 'Pembekal'),
    creditor: () => T('دائن', 'Creditor', 'Pemiutang'), employee: () => T('موظف', 'Employee', 'Pekerja'),
    expense: () => T('مصروف', 'Expense', 'Perbelanjaan'), other: () => T('أخرى', 'Other', 'Lain-lain')
  };
  const flag = { customer: 'is_customer', supplier: 'is_supplier', creditor: 'is_creditor', employee: 'is_employee' };
  const whoOf = r => r.p ? (r.p.is_creditor ? 'creditor' : r.p.is_employee ? 'employee' : r.p.is_supplier && !r.p.is_customer ? 'supplier' : r.p.is_customer ? 'customer' : 'supplier') : (r.dir === 'out' && r.kind === 'expense' ? 'expense' : 'other');
  async function view(v) {
    S.vch = S.vch || { dir: 'all', q: '' };
    v.innerHTML = `<h2>🧾 ${T('سندات القبض والصرف', 'Receipt & payment vouchers', 'Baucar terima & bayar')}</h2><div class="mut">${t('loading')}</div>`;
    let rc = [], pv = [];
    try {
      [rc, pv] = await Promise.all([
        q(sb.from('receipts').select('id,receipt_no,receipt_date,created_at,kind,amount,note,status,person_name,reference_no,receipt_path,payment_accounts(name),parties(name,is_customer,is_supplier,is_employee,is_creditor)').order('receipt_no', { ascending: false }).limit(150)),
        q(sb.from('payment_vouchers').select('id,voucher_no,voucher_date,created_at,kind,expense_account,amount,note,status,person_name,reference_no,receipt_path,payment_accounts(name),parties(name,is_customer,is_supplier,is_employee,is_creditor)').order('voucher_no', { ascending: false }).limit(150))]);
    } catch { v.innerHTML = `<h2>🧾 ${T('سندات القبض والصرف', 'Vouchers')}</h2><div class="card bad">${tr('تعذّر التحميل', 'Could not load')}</div>`; return; }
    const rows = [
      ...rc.map(r => ({ dir: 'in', id: r.id, no: r.receipt_no, date: r.receipt_date, at: r.created_at, kind: r.kind, amount: r.amount, note: r.note, status: r.status, pn: r.person_name, ref: r.reference_no, img: r.receipt_path, acc: r.payment_accounts?.name, p: r.parties })),
      ...pv.map(r => ({ dir: 'out', id: r.id, no: r.voucher_no, date: r.voucher_date, at: r.created_at, kind: r.kind, exp: r.expense_account, amount: r.amount, note: r.note, status: r.status, pn: r.person_name, ref: r.reference_no, img: r.receipt_path, acc: r.payment_accounts?.name, p: r.parties }))
    ].sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.at || '').localeCompare(a.at || ''));
    const st = S.vch, qq = (st.q || '').trim().toLowerCase();
    const shown = rows.filter(r => (st.dir === 'all' || st.dir === r.dir) && (!qq || [r.p?.name, r.pn, r.note, r.ref, String(r.no)].some(x => String(x || '').toLowerCase().includes(qq))));
    const sumIn = shown.filter(r => r.dir === 'in' && r.status !== 'void').reduce((a, r) => a + Number(r.amount), 0), sumOut = shown.filter(r => r.dir === 'out' && r.status !== 'void').reduce((a, r) => a + Number(r.amount), 0);
    const ro = !can();
    v.innerHTML = `<h2>🧾 ${T('سندات القبض والصرف', 'Receipt & payment vouchers', 'Baucar terima & bayar')}</h2>
     <div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:8px">
      ${ro ? '' : `<button class="pri" id="vin">⬇️ ${T('سند قبض', 'Receipt', 'Terima')}</button><button class="pri" id="vout">⬆️ ${T('سند صرف', 'Payment', 'Bayar')}</button>`}
      <span style="flex:1"></span>
      ${['all', 'in', 'out'].map(k => `<button class="${st.dir === k ? 'pri' : ''}" data-d="${k}">${{ all: T('الكل', 'All', 'Semua'), in: T('قبض', 'Receipts', 'Terima'), out: T('صرف', 'Payments', 'Bayar') }[k]}</button>`).join('')}
     </div>
     <input id="vq" placeholder="${tr('بحث: اسم، ملاحظة، رقم...', 'Search: name, note, no...')}" value="${h(st.q)}" style="margin-bottom:8px">
     <div class="grid" style="margin-bottom:8px"><div class="stat"><span>${T('إجمالي القبض', 'Total received', 'Jumlah terima')}</span><b class="ok">${money(sumIn)}</b></div><div class="stat"><span>${T('إجمالي الصرف', 'Total paid', 'Jumlah bayar')}</span><b class="bad">${money(sumOut)}</b></div></div>
     <div class="card tw"><table><tr><th>${t('num')}</th><th>${t('date')}</th><th>${T('النوع', 'Type', 'Jenis')}</th><th>${T('الجهة', 'Party', 'Pihak')}</th><th>${t('amount')}</th><th></th></tr>
     ${shown.map(r => { const w = whoOf(r), nm = r.p?.name || r.pn || '—', lbl = r.dir === 'out' && r.kind === 'expense' && r.exp ? (EXP.find(e => e[0] === r.exp) ? t(EXP.find(e => e[0] === r.exp)[1]) : r.exp) : WHO[w]();
       return `<tr style="${r.status === 'void' ? 'opacity:.5;text-decoration:line-through' : ''}"><td>${r.dir === 'in' ? 'ق' : 'ص'}-${r.no}</td><td>${h(r.date)}<br><small class="mut">${PP.time(r.at)}</small></td>
       <td><span class="tag ${r.dir === 'in' ? 'ok' : 'bad'}">${r.dir === 'in' ? T('قبض', 'In', 'Terima') : T('صرف', 'Out', 'Bayar')}</span><br><small class="mut">${h(lbl)}</small></td>
       <td>${h(nm)}<br><small class="mut">${h(r.acc || '')} ${h(r.note || '')}</small></td><td><b class="${r.dir === 'in' ? 'ok' : 'bad'}">${money(r.amount)}</b></td>
       <td style="white-space:nowrap">${r.img ? `<a href="#" data-img="${h(r.img)}">📎</a> ` : ''}${r.status === 'void' ? `<span class="tag bad">${t('void_s')}</span>` : (ro ? '' : `<button class="bad auto" data-vo="${r.dir}:${r.id}">✕</button>`)}</td></tr>`; }).join('') || `<tr><td colspan="6" class="mut">${t('none')}</td></tr>`}</table></div>`;
    v.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { S.vch.dir = b.dataset.d; view(v); });
    let tm; v.querySelector('#vq').oninput = e => { clearTimeout(tm); const val0 = e.target.value; tm = setTimeout(() => { S.vch.q = val0; view(v).then(() => { const i = v.querySelector('#vq'); if (i) { i.focus(); i.setSelectionRange(val0.length, val0.length); } }); }, 350); };
    if (!ro) { v.querySelector('#vin').onclick = () => form('in', v); v.querySelector('#vout').onclick = () => form('out', v); }
    v.querySelectorAll('[data-img]').forEach(a => a.onclick = async e => { e.preventDefault(); const { data, error } = await sb.storage.from('receipts').createSignedUrl(a.dataset.img, 120); if (error) return toast(error.message, true); window.open(data.signedUrl, '_blank', 'noopener'); });
    v.querySelectorAll('[data-vo]').forEach(b => b.onclick = async () => { const [d, id] = b.dataset.vo.split(':'); const why = prompt(t('reason')); if (!why) return; try { await rpc(d === 'in' ? 'void_receipt' : 'void_payment_voucher', { p_id: id, p_reason: why }); S.parties = null; view(v); } catch {} });
  }
  async function form(dir, v) {
    await Promise.all([loadAccounts(), loadParties(true)]);
    const fxOn = typeof FX !== 'undefined' && FX.hasFx(); if (fxOn) await FX.load(true);
    let types = []; try { types = await q(sb.from('accounts').select('system_key,name_ar,name_en').eq('type', 'expense').eq('is_active', true)); } catch { }
    const keys = types.map(x => x.system_key).filter(k => !['cogs', 'inventory_adjustments'].includes(k));
    const elab = k => { const e = EXP.find(x => x[0] === k); if (e) return t(e[1]); const a = types.find(x => x.system_key === k); return a ? (LANG === 'ar' ? a.name_ar : a.name_en) : k; };
    const kinds = dir === 'in' ? ['customer', 'supplier', 'creditor', 'employee', 'other'] : ['supplier', 'creditor', 'employee', 'customer', 'expense', 'other'];
    let path = null;
    const m = modal(`<h2>${dir === 'in' ? '⬇️ ' + T('سند قبض', 'Receipt voucher', 'Baucar terima') : '⬆️ ' + T('سند صرف', 'Payment voucher', 'Baucar bayar')}</h2>
     <label>${dir === 'in' ? T('القبض من', 'Received from', 'Terima daripada') : T('الصرف إلى', 'Paid to', 'Bayar kepada')}</label>
     <div class="row" style="flex-wrap:wrap;gap:6px" id="wk">${kinds.map((k, i) => `<button data-k="${k}" class="${i === 0 ? 'pri' : ''}">${WHO[k]()}</button>`).join('')}</div>
     <div id="pw"><label id="pl">${T('الشخص', 'Person', 'Orang')}</label><select id="pp"></select>
      <div class="mut" style="font-size:12px;margin:4px 0"><a href="#" id="np">+ ${T('إضافة شخص جديد', 'Add a new person', 'Tambah orang baharu')}</a> · <a href="#" id="ap">${T('عرض كل الأشخاص', 'Show everyone', 'Papar semua')}</a></div>
      <div id="nw" style="display:none" class="card"><input id="nn" placeholder="${t('name')}"><input id="nph" placeholder="${t('phone')}" inputmode="tel" style="margin-top:6px"><button class="pri" id="ns" style="margin-top:6px">${t('save')}</button></div></div>
     <div id="ew" style="display:none"><label>${t('exp_type')}</label><select id="et">${keys.map(k => `<option value="${k}">${h(elab(k))}</option>`).join('')}</select></div>
     <div id="ow" style="display:none"><label>${T('اسم الجهة (اختياري)', 'Name (optional)', 'Nama (pilihan)')}</label><input id="pn"></div>
     <label>${t('pay_method')}</label><select id="ac">${fxOn ? FX.opts() : S.accounts.map(a => `<option value="${a.id}" data-k="${a.kind}">${h(a.name)}</option>`).join('')}</select>
     <label>${t('amount')}</label><input id="am" type="number" min="0" step="any" inputmode="decimal"><div id="fh"></div>
     <div id="bal" class="mut" style="font-size:12.5px;margin-top:4px"></div>
     <label>${T('رقم مرجعي (اختياري)', 'Reference no. (optional)', 'No. rujukan')}</label><input id="rf">
     <label>${t('note')}</label><input id="nt">
     <div id="bk" style="display:none"><label>${t('photo')}</label><input id="pf" type="file" accept="image/*" capture="environment"></div>
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    let kind = kinds[0], all = false;
    const fill = () => {
      const list = S.parties.filter(p => all || !flag[kind] || p[flag[kind]]);
      m.querySelector('#pp').innerHTML = `<option value="">— ${T('اختر', 'Choose', 'Pilih')} —</option>` + list.map(p => `<option value="${p.party_id}">${h(p.name)}${p.phone ? ' · ' + h(p.phone) : ''}</option>`).join('');
      balShow();
    };
    const balShow = () => { const p = S.parties.find(x => x.party_id === val(m, '#pp')); m.querySelector('#bal').innerHTML = p ? (Number(p.balance) > 0 ? `${T('عليه لنا', 'Owes us', 'Berhutang kepada kita')}: <b class="bad">${money(p.balance)}</b>` : Number(p.balance) < 0 ? `${T('علينا له', 'We owe', 'Kita berhutang')}: <b class="bad">${money(-p.balance)}</b>` : T('الرصيد صفر', 'Balance is zero', 'Baki sifar')) : ''; };
    const setKind = k => { kind = k; all = false; m.querySelectorAll('#wk [data-k]').forEach(b => b.classList.toggle('pri', b.dataset.k === k)); m.querySelector('#pw').style.display = flag[k] ? '' : (k === 'expense' ? '' : 'none'); m.querySelector('#ew').style.display = k === 'expense' ? '' : 'none'; m.querySelector('#ow').style.display = (k === 'other') ? '' : 'none';
      m.querySelector('#pl').textContent = k === 'expense' ? T('الشخص (اختياري — مؤجر، موظف...)', 'Person (optional)', 'Orang (pilihan)') : T('الشخص', 'Person', 'Orang'); m.querySelector('#nw').style.display = 'none'; if (flag[k] || k === 'expense') { if (k === 'expense') { all = true; } fill(); } };
    m.querySelectorAll('#wk [data-k]').forEach(b => b.onclick = () => setKind(b.dataset.k));
    m.querySelector('#pp').onchange = balShow;
    m.querySelector('#ap').onclick = e => { e.preventDefault(); all = true; fill(); };
    m.querySelector('#np').onclick = e => { e.preventDefault(); m.querySelector('#nw').style.display = ''; };
    m.querySelector('#ns').onclick = async () => { const nm = val(m, '#nn').trim(); if (!nm) return toast(tr('الاسم مطلوب', 'Name required'), true); const kk = kind === 'expense' ? 'creditor' : kind;
      try { const id = kk === 'customer' ? await rpc('create_party', { p_name: nm, p_phone: val(m, '#nph').trim() || null, p_is_customer: true, p_is_supplier: false, p_is_employee: false, p_credit_limit: 0, p_opening: 0 }) : await rpc('create_party_kind', { p_name: nm, p_phone: val(m, '#nph').trim() || null, p_kind: kk, p_owed: 0 });
        await loadParties(true); all = true; fill(); m.querySelector('#pp').value = (typeof id === 'string' ? id : (S.parties.find(p => p.name === nm) || {}).party_id) || ''; balShow(); m.querySelector('#nw').style.display = 'none'; toast('✓'); } catch { } };
    const chk = () => { m.querySelector('#bk').style.display = m.querySelector('#ac').selectedOptions[0].dataset.k !== 'cash' ? '' : 'none'; }; m.querySelector('#ac').onchange = chk; chk();
    m.querySelector('#pf').onchange = async e => { if (e.target.files[0]) { try { path = await uploadReceipt(e.target.files[0]); toast('✓'); } catch { } } };
    m.querySelector('#cx').onclick = () => m.remove();
    const fxh = () => { const id = val(m, '#ac'); m.querySelector('#fh').innerHTML = fxOn && FX.code(id) ? FX.hint(id, Number(val(m, '#am'))) : ''; };
    m.querySelector('#ac').addEventListener('change', fxh); m.querySelector('#am').oninput = fxh; fxh();
    setKind(kind);
    m.querySelector('#sv').onclick = async () => {
      const am = Number(val(m, '#am')); if (!(am > 0)) return toast(tr('المبلغ يجب أن يكون أكبر من صفر', 'Amount must be greater than zero'), true);
      const party = val(m, '#pp') || null; if ((flag[kind]) && !party) return toast(tr('اختر الشخص', 'Choose the person'), true);
      const common = { p_amount: am, p_payment_account: val(m, '#ac'), p_party: flag[kind] || kind === 'expense' ? party : null, p_reference_no: val(m, '#rf').trim() || null, p_receipt_path: path, p_note: val(m, '#nt').trim() || null };
      let fn, a;
      if (dir === 'in') { fn = 'create_receipt'; a = { ...common, p_kind: kind === 'customer' ? 'customer_payment' : kind === 'other' ? 'other_income' : 'supplier_receipt', p_person_name: kind === 'other' ? (val(m, '#pn').trim() || null) : null }; }
      else { fn = 'create_payment_voucher'; a = { ...common, p_kind: kind === 'customer' ? 'customer_refund' : (kind === 'expense' || kind === 'other') ? 'expense' : 'supplier_payment', p_expense_account: kind === 'expense' ? val(m, '#et') : kind === 'other' ? 'exp_other' : null, p_person_name: kind === 'other' ? (val(m, '#pn').trim() || null) : null }; }
      try { if (fxOn && FX.code(a.p_payment_account)) await FX.sendDoc(fn, a, a.p_payment_account, a.p_amount); else await rpc(fn, a); m.remove(); toast('✓'); S.parties = null; S.accounts = null; view(v); } catch { }
    };
  }
  return { view };
})();
