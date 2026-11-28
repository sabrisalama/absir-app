/* العملات المتعددة: أسعار يومية + صناديق بعملة أجنبية + صرف + مساعدات للبيع والتحصيل */
const FX = (() => {
  const T = PP.T;
  const f2 = n => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const f4 = n => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  const COMMON = [['USD', 'دولار أمريكي', 'US Dollar'], ['JOD', 'دينار أردني', 'Jordanian Dinar'], ['EUR', 'يورو', 'Euro'], ['EGP', 'جنيه مصري', 'Egyptian Pound'], ['SAR', 'ريال سعودي', 'Saudi Riyal'], ['AED', 'درهم إماراتي', 'UAE Dirham'], ['GBP', 'جنيه إسترليني', 'Pound Sterling'], ['TRY', 'ليرة تركية', 'Turkish Lira'], ['ILS', 'شيكل', 'Shekel'], ['KWD', 'دينار كويتي', 'Kuwaiti Dinar']];
  const can = () => ['owner', 'manager', 'accountant'].includes(S.ctx && S.ctx.role) && !S.ctx.support_session_ro;

  async function load(force) {
    if (S.fx && !force) return S.fx;
    if (S.offline || !navigator.onLine) return S.fx || { base: cur(), currencies: [], boxes: [], history: [], off: true };
    const q0 = S.quiet; S.quiet = true;
    try { S.fx = await rpc('fx_overview'); } catch { S.fx = { base: cur(), currencies: [], boxes: [], history: [], off: true }; } finally { S.quiet = q0; }
    return S.fx;
  }
  const accOf = id => (S.accountsAll || S.accounts || []).find(a => a.id === id);
  const code = id => { const a = accOf(id); return (a && a.currency_code) || null; };
  const rate = c => { const x = S.fx && (S.fx.currencies || []).find(k => k.code === c); return x && Number(x.rate) > 0 ? Number(x.rate) : 0; };
  const stale = c => { const x = S.fx && (S.fx.currencies || []).find(k => k.code === c); return !x || !x.rate_date || x.rate_date < new Date().toLocaleDateString('en-CA'); };
  const toBase = (id, amt) => { const c = code(id); return c ? round(Number(amt || 0) * rate(c)) : Number(amt || 0); };
  const fromBase = (id, base) => { const c = code(id), r = c ? rate(c) : 0; return r ? Math.ceil(Number(base || 0) / r * 100 - 1e-9) / 100 : Number(base || 0); };
  const hasFx = () => !!(S.accountsAll || []).some(a => a.currency_code);
  const list = () => (S.accountsAll || []).filter(a => (BIZ.acctOk ? BIZ.acctOk(a) : true));
  const label = a => a.name + (a.currency_code ? ` (${a.currency_code})` : '');
  const opts = sel => list().map(a => `<option value="${a.id}" data-k="${a.kind}" data-c="${a.currency_code || ''}" ${a.id === sel ? 'selected' : ''}>${h(label(a))}</option>`).join('');
  const hint = (id, amt) => {
    const c = code(id); if (!c) return '';
    const r = rate(c); if (!r) return `<div class="bad" style="font-size:13px">⚠ ${T('لا يوجد سعر لـ', 'No rate for', 'Tiada kadar untuk')} ${c} — ${T('أدخله من صفحة العملات', 'set it in Currencies', 'tetapkan di Mata wang')}</div>`;
    return `<div class="mut" style="font-size:13px">${c} ${f2(amt)} × ${f4(r)} = <b>${money(toBase(id, amt))} ${h(cur())}</b>${stale(c) ? ` <span class="bad">⚠ ${T('السعر ليس لليوم', 'rate not updated today', 'kadar bukan hari ini')}</span>` : ''}</div>`;
  };
  async function sendDoc(fn, args, accId, fxAmt) {
    if (S.offline || !navigator.onLine) { toast(T('الدفع بعملة أجنبية يحتاج اتصالاً بالإنترنت', 'Foreign-currency payment needs internet', 'Bayaran mata wang asing perlukan internet'), true); throw new Error('offline'); }
    await load(true); const c = code(accId); if (!rate(c)) { toast(T('لا يوجد سعر صرف لـ ' + c, 'No exchange rate for ' + c, 'Tiada kadar untuk ' + c), true); throw new Error('norate'); }
    const a = { ...args, p_amount: toBase(accId, fxAmt) };
    return rpc('fx_call', { p_fn: fn, p_args: a, p_fx: [{ pa: accId, fx: Number(fxAmt) }], p_change_from: null });
  }

  /* ---------- صفحة العملات ---------- */
  async function view(v) {
    if (!can()) { v.innerHTML = ''; return; }
    if (S.offline || !navigator.onLine) { v.innerHTML = `<h2>💱 ${T('العملات وأسعار الصرف', 'Currencies', 'Mata wang')}</h2><div class="card"><div class="warnx">📴 ${T('هذه الشاشة تحتاج اتصالاً بالإنترنت.', 'This page needs internet.', 'Perlu internet.')}</div></div>`; return; }
    v.innerHTML = `<h2>💱 ${T('العملات وأسعار الصرف', 'Currencies & exchange rates', 'Mata wang & kadar')}</h2><div class="mut">${t('loading')}</div>`;
    await loadAccounts(true); const fx = await load(true);
    if (fx.off) { v.innerHTML = `<h2>💱 ${T('العملات', 'Currencies', 'Mata wang')}</h2><div class="card"><div class="warnx">${T('هذه الميزة تحتاج تحديث قاعدة البيانات (ملف 49). تواصل مع الدعم.', 'This feature needs the database update (file 49). Contact support.', 'Fungsi ini memerlukan kemas kini pangkalan data (fail 49).')}</div></div>`; return; }
    const cs = fx.currencies || [], bx = fx.boxes || [];
    v.innerHTML = `<h2>💱 ${T('العملات وأسعار الصرف', 'Currencies & exchange rates', 'Mata wang & kadar')}</h2>
     <div class="mut">${T('الدفتر يبقى بـ', 'The ledger stays in', 'Lejar kekal dalam')} <b>${h(fx.base)}</b>. ${T('أضف عملة، حدّد سعر اليوم، وأنشئ صندوقاً لها. بعدها تظهر في البيع والتحصيل وسند الصرف.', 'Add a currency, set today\'s rate and create a box for it. It then appears in sales, collections and payments.', 'Tambah mata wang, tetapkan kadar hari ini dan cipta peti. Ia muncul dalam jualan dan kutipan.')}</div>
     <div class="card" style="margin-top:10px"><div class="row" style="align-items:center"><h3 style="margin:0;flex:1">${T('أسعار اليوم', 'Today\'s rates', 'Kadar hari ini')}</h3><button class="auto pri" id="fa">＋ ${T('عملة', 'Currency', 'Mata wang')}</button></div>
      ${cs.length ? cs.map(c => `<div class="row" style="flex-wrap:nowrap;align-items:center;margin-top:8px"><div style="flex:1"><b>${h(c.code)}</b> <span class="mut">${h(c.name)}</span><div class="mut" style="font-size:12px">1 ${h(c.code)} = ? ${h(fx.base)} ${c.rate_date ? '· ' + h(c.rate_date) : ''}${!c.rate || c.rate_date < new Date().toLocaleDateString('en-CA') ? ` <span class="bad">⚠ ${T('حدّثه اليوم', 'update today', 'kemas kini hari ini')}</span>` : ''}</div></div><input type="number" step="any" min="0" data-r="${c.code}" value="${c.rate || ''}" placeholder="3.65" style="width:110px" inputmode="decimal"><button class="auto" data-sr="${c.code}">${T('حفظ', 'Save', 'Simpan')}</button></div>`).join('') : `<div class="mut" style="margin-top:8px">${T('لا توجد عملات. اضغط «＋ عملة».', 'No currencies yet. Press “＋ Currency”.', 'Tiada mata wang.')}</div>`}</div>
     <div class="card"><div class="row" style="align-items:center"><h3 style="margin:0;flex:1">${T('صناديق العملات', 'Currency boxes', 'Peti mata wang')}</h3>${cs.length ? `<button class="auto" id="fb">＋ ${T('صندوق', 'Box', 'Peti')}</button><button class="auto pri" id="fe">⇄ ${T('صرف عملة', 'Exchange', 'Tukar')}</button>` : ''}</div>
      ${bx.length ? bx.map(b => { const diff = Number(b.market_value) - Number(b.book_value); return `<div class="card" style="margin:8px 0 0;padding:10px"><div class="row" style="flex-wrap:nowrap;align-items:center"><div style="flex:1"><b>${h(b.name)}</b> <span class="tag">${h(b.code)}</span><div style="font-size:22px"><b>${f2(b.fx_balance)}</b> ${h(b.code)}</div><div class="mut" style="font-size:13px">${T('قيمته الدفترية', 'Book value', 'Nilai buku')}: ${money(b.book_value)} ${h(fx.base)} · ${T('بسعر اليوم', 'at today\'s rate', 'pada kadar hari ini')}: ${money(b.market_value)} <span class="${diff < 0 ? 'bad' : 'ok'}">(${diff >= 0 ? '+' : ''}${money(diff)})</span></div></div><button class="auto" data-st="${b.id}">${T('كشف', 'Statement', 'Penyata')}</button></div></div>`; }).join('') : `<div class="mut" style="margin-top:8px">${T('لا توجد صناديق بعملات أجنبية.', 'No foreign-currency boxes.', 'Tiada peti mata wang asing.')}</div>`}
      <div class="mut" style="font-size:12px;margin-top:8px">${T('الفرق بين القيمة الدفترية وقيمة اليوم معلومة فقط. الربح/الخسارة الفعلي يُسجَّل عند صرف العملة أو دفعها (متوسط التكلفة).', 'The gap between book value and today\'s value is informational. Real gain/loss is booked when the currency is spent or exchanged (average cost).', 'Perbezaan hanya makluman. Untung/rugi sebenar dicatat apabila ditukar atau dibelanjakan.')}</div></div>
     ${(fx.history || []).length ? `<details class="card"><summary><b>${T('سجل الأسعار', 'Rate history', 'Sejarah kadar')}</b></summary><table>${fx.history.map(x => `<tr><td>${h(x.date)}</td><td>${h(x.code)}</td><td><b>${f4(x.rate)}</b></td></tr>`).join('')}</table></details>` : ''}`;
    v.querySelectorAll('[data-sr]').forEach(b => b.onclick = async () => { const c = b.dataset.sr; const r = Number(v.querySelector(`[data-r="${c}"]`).value); if (!(r > 0)) return toast(T('أدخل سعراً صحيحاً', 'Enter a valid rate', 'Masukkan kadar sah'), true); try { await rpc('fx_set_rate', { p_code: c, p_rate: r }); toast('✓'); S.fx = null; view(v); } catch { } });
    v.querySelector('#fa').onclick = () => addCurrency(() => { S.fx = null; view(v); });
    const fb = v.querySelector('#fb'); if (fb) fb.onclick = () => makeBox(cs, () => { S.fx = null; S.accounts = null; view(v); });
    const fe = v.querySelector('#fe'); if (fe) fe.onclick = () => exchange(() => { S.fx = null; view(v); });
    v.querySelectorAll('[data-st]').forEach(b => b.onclick = () => statement(b.dataset.st, bx.find(x => x.id === b.dataset.st)));
  }
  function addCurrency(done) {
    const m = modal(`<h2>＋ ${T('إضافة عملة', 'Add currency', 'Tambah mata wang')}</h2>
     <label>${T('اختر عملة شائعة', 'Pick a common currency', 'Pilih mata wang')}</label><select id="cc"><option value="">—</option>${COMMON.filter(c => c[0] !== cur()).map(c => `<option value="${c[0]}">${c[0]} — ${T(c[1], c[2], c[2])}</option>`).join('')}</select>
     <div class="row"><div><label>${T('أو رمز آخر (3 أحرف)', 'Or another code (3 letters)', 'Atau kod lain')}</label><input id="cd" maxlength="3" dir="ltr" style="text-transform:uppercase"></div><div><label>${T('الاسم', 'Name', 'Nama')}</label><input id="cn"></div></div>
     <div class="row" style="margin-top:12px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cc').onchange = e => { const c = COMMON.find(x => x[0] === e.target.value); if (c) { m.querySelector('#cd').value = c[0]; m.querySelector('#cn').value = T(c[1], c[2], c[2]); } };
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { try { await rpc('fx_add_currency', { p_code: val(m, '#cd'), p_name: val(m, '#cn').trim() || null }); m.remove(); toast('✓'); done(); } catch { } };
  }
  function makeBox(cs, done) {
    const m = modal(`<h2>＋ ${T('صندوق بعملة أجنبية', 'Foreign-currency box', 'Peti mata wang asing')}</h2>
     <label>${T('العملة', 'Currency', 'Mata wang')}</label><select id="cc">${cs.map(c => `<option value="${c.code}">${h(c.code)} — ${h(c.name)}</option>`).join('')}</select>
     <label>${T('اسم الصندوق', 'Box name', 'Nama peti')}</label><input id="nm" placeholder="${T('صندوق الدولار', 'Dollar box', 'Peti Dolar')}">
     <div class="mut" style="font-size:12px;margin-top:6px">${T('العملة تُحدَّد عند الإنشاء ولا تتغير.', 'Currency is fixed at creation.', 'Mata wang tetap semasa cipta.')}</div>
     <div class="row" style="margin-top:12px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { const n = val(m, '#nm').trim() || ('صندوق ' + val(m, '#cc')); try { await rpc('fx_make_box', { p_name: n, p_code: val(m, '#cc'), p_kind: 'cash' }); m.remove(); toast('✓'); done(); } catch { } };
  }
  function exchange(done) {
    const fx = S.fx, bases = (S.accountsAll || []).filter(a => !a.currency_code), fors = (S.accountsAll || []).filter(a => a.currency_code);
    if (!bases.length || !fors.length) return toast(T('أنشئ صندوقاً بعملة أجنبية أولاً', 'Create a foreign-currency box first', 'Cipta peti mata wang asing dahulu'), true);
    const st = { dir: 'buy' };
    const m = modal(`<h2>⇄ ${T('صرف عملة', 'Currency exchange', 'Tukaran mata wang')}</h2>
     <div class="row"><button data-d="buy" class="pri">${T('أشتري عملة (أدفع ' + fx.base + ')', 'Buy currency (pay ' + fx.base + ')', 'Beli')}</button><button data-d="sell">${T('أبيع عملة (أستلم ' + fx.base + ')', 'Sell currency (get ' + fx.base + ')', 'Jual')}</button></div>
     <label>${T('الصندوق الأجنبي', 'Foreign box', 'Peti asing')}</label><select id="fb">${fors.map(a => `<option value="${a.id}" data-c="${a.currency_code}">${h(label(a))}</option>`).join('')}</select>
     <label id="l1"></label><input id="a1" type="number" min="0" step="any" inputmode="decimal">
     <label>${T('الصندوق بـ' + fx.base, 'Box in ' + fx.base, 'Peti dalam ' + fx.base)}</label><select id="bb">${bases.map(a => `<option value="${a.id}">${h(a.name)}</option>`).join('')}</select>
     <label id="l2"></label><input id="a2" type="number" min="0" step="any" inputmode="decimal">
     <div class="mut" id="rt" style="margin-top:6px"></div>
     <label>${t('note')}</label><input id="nt">
     <div class="row" style="margin-top:12px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    const upd = () => {
      m.querySelectorAll('[data-d]').forEach(b => b.classList.toggle('pri', b.dataset.d === st.dir));
      const c = m.querySelector('#fb').selectedOptions[0].dataset.c;
      m.querySelector('#l1').textContent = (st.dir === 'buy' ? T('المبلغ المستلم ', 'Amount received ', 'Diterima ') : T('المبلغ المدفوع ', 'Amount given ', 'Diberi ')) + '(' + c + ')';
      m.querySelector('#l2').textContent = (st.dir === 'buy' ? T('المبلغ المدفوع ', 'Amount paid ', 'Dibayar ') : T('المبلغ المستلم ', 'Amount received ', 'Diterima ')) + '(' + fx.base + ')';
      const a1 = Number(val(m, '#a1')), a2 = Number(val(m, '#a2')); const r = (fx.currencies || []).find(k => k.code === c);
      m.querySelector('#rt').innerHTML = a1 > 0 && a2 > 0 ? `${T('سعر الصرف الفعلي', 'Actual rate', 'Kadar sebenar')}: <b>${f4(a2 / a1)}</b>${r && r.rate ? ` · ${T('سعر اليوم', 'today', 'hari ini')} ${f4(r.rate)}` : ''}` : '';
    };
    m.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { st.dir = b.dataset.d; upd(); });
    ['#fb', '#a1', '#a2'].forEach(s => m.querySelector(s).oninput = upd); m.querySelector('#fb').onchange = upd; upd();
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => {
      const a1 = Number(val(m, '#a1')), a2 = Number(val(m, '#a2')); if (!(a1 > 0 && a2 > 0)) return toast(T('أدخل المبلغين', 'Enter both amounts', 'Masukkan kedua jumlah'), true);
      const f = val(m, '#fb'), b = val(m, '#bb');
      const args = st.dir === 'buy' ? { p_from: b, p_from_amount: a2, p_to: f, p_to_amount: a1 } : { p_from: f, p_from_amount: a1, p_to: b, p_to_amount: a2 };
      try { await rpc('fx_exchange', { ...args, p_note: val(m, '#nt').trim() || null }); m.remove(); toast('✓'); done(); } catch { }
    };
  }
  async function statement(id, b) {
    let rows; try { rows = await rpc('fx_statement', { p_box: id }); } catch { return; }
    const m = modal(`<h2>${h(b.name)} (${h(b.code)})</h2><div class="tw"><table><tr><th>${T('التاريخ', 'Date', 'Tarikh')}</th><th>${T('البيان', 'Details', 'Butiran')}</th><th>${h(b.code)} +</th><th>${h(b.code)} −</th><th>${T('الرصيد', 'Balance', 'Baki')}</th><th>${h(cur())}</th></tr>
      ${(rows || []).slice(-150).map(r => `<tr><td>${h(r.entry_date)}</td><td>${h(r.description)}</td><td>${Number(r.fx_in) ? f2(r.fx_in) : ''}</td><td>${Number(r.fx_out) ? f2(r.fx_out) : ''}</td><td><b>${f2(r.fx_balance)}</b></td><td>${money(r.base_balance)}</td></tr>`).join('') || `<tr><td class="mut">${t('none')}</td></tr>`}</table></div><button id="cx" style="margin-top:10px">${t('close')}</button>`);
    m.querySelector('#cx').onclick = () => m.remove();
  }
  Object.assign(TX.ar, { fx: 'العملات' }); Object.assign(TX.en, { fx: 'Currencies' }); Object.assign(TX.ms, { fx: 'Mata wang' });
  return { load, view, code, rate, stale, toBase, fromBase, hasFx, list, label, opts, hint, sendDoc, accOf, f2 };
})();
