/* people.js — الأشخاص (مورد / موظف / دائن مصاريف)، الإضافة السريعة، إرسال الكشوفات (واتساب / SMS)،
   معادلات التصنيع، ووقت الفاتورة. يُحمَّل بعد app.js ويستعمل دوالّه العامة. */
const PP = (() => {
  const T = (a, e, m) => { if (m) MSX[e] = m; return tr(a, e); };
  const time = x => { if (!x) return ''; const d = new Date(x); return isNaN(d) ? '' : d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); };
  const dt = (date, ts) => '\u2066' + [date, time(ts)].filter(Boolean).join(' ') + '\u2069';
  const canMoney = () => ['owner', 'manager', 'accountant'].includes(role());

  /* عناوين جديدة */
  Object.assign(TX.ar, { make: 'عمليات التصنيع', recipes: 'معادلات التصنيع' });
  Object.assign(TX.en, { make: 'Production runs', recipes: 'Recipes (formulas)' });
  Object.assign(TX.ms, { make: 'Operasi pengeluaran', recipes: 'Resipi pembuatan' });

  Object.assign(MSX, { 'New customer': 'Pelanggan baharu', 'Item': 'Item', 'Add': 'Tambah', 'as a new item': 'sebagai item baharu', 'New raw material': 'Bahan mentah baharu' });
  const KIND = {
    customer: () => T('عميل', 'Customer', 'Pelanggan'),
    supplier: () => T('مورد', 'Supplier', 'Pembekal'),
    employee: () => T('موظف', 'Employee', 'Pekerja'),
    creditor: () => T('دائن مصاريف', 'Expense creditor', 'Pemiutang perbelanjaan')
  };
  const KHINT = {
    supplier: () => T('تاجر نشتري منه بضاعة', 'A trader we buy goods from', 'Pedagang tempat kita membeli barang'),
    employee: () => T('يستلم راتباً أو أجراً. الراتب غير المدفوع يُسجَّل ديناً له', 'Receives a salary or wage. Unpaid salary is recorded as owed to him', 'Menerima gaji. Gaji belum dibayar direkodkan sebagai terhutang kepadanya'),
    creditor: () => T('جهة نسدد لها مصاريف: مؤجر، كهرباء، ماء، إنترنت…', 'A party we pay expenses to: landlord, electricity, water, internet…', 'Pihak yang kita bayar perbelanjaan: tuan rumah, elektrik, air, internet…')
  };
  const OWED = {
    supplier: () => T('كم علينا له من قبل؟ (اتركه 0 إن لا يوجد)', 'How much do we owe him from before? (0 if none)', 'Berapa kita berhutang sebelum ini? (0 jika tiada)'),
    employee: () => T('كم له عندنا من قبل؟ مثل راتب غير مدفوع (0 إن لا يوجد)', 'How much do we owe him from before, e.g. unpaid salary? (0 if none)', 'Berapa kita berhutang sebelum ini, cth. gaji belum dibayar? (0 jika tiada)'),
    creditor: () => T('كم علينا له من قبل؟ (اتركه 0 إن لا يوجد)', 'How much do we owe him from before? (0 if none)', 'Berapa kita berhutang sebelum ini? (0 jika tiada)')
  };
  const kindsOf = p => ['customer', 'supplier', 'employee', 'creditor'].filter(k => p['is_' + k]);
  const kindTags = p => kindsOf(p).map(k => `<span class="tag">${h(KIND[k]())}</span>`).join(' ');

  /* ---------- إضافة شخص بسرعة (من الفاتورة أو أي صفحة) ---------- */
  function quickParty(kinds, onDone, preset) {
    const single = kinds.length === 1; const cm = canMoney();
    const m = modal(`<h2>＋ <span id="tt"></span></h2>
     ${single ? '' : `<label>${T('نوع الشخص', 'Type of person', 'Jenis orang')}</label><select id="kd">${kinds.map(k => `<option value="${k}">${h(KIND[k]())}</option>`).join('')}</select>`}
     <div class="mut" id="kh" style="font-size:13px;margin-top:4px"></div>
     <label>${t('name')}</label><input id="n" value="${h(preset || '')}" maxlength="80" autocomplete="off">
     <label>${t('phone')}</label>${Common.phoneField('ph', '', LANG, Common.defaultCC(S.ctx.tenant && S.ctx.tenant.currency_code, CFG.DEFAULT_COUNTRY_CODE))}
     ${cm ? `<div id="ow"><label id="owl"></label><input id="oam" type="number" min="0" step="any" inputmode="decimal" placeholder="0"></div>` : ''}
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    const cur_ = () => single ? kinds[0] : val(m, '#kd');
    const upd = () => {
      const k = cur_(); m.querySelector('#tt').textContent = T('إضافة', 'Add', 'Tambah') + ' ' + KIND[k]();
      m.querySelector('#kh').textContent = KHINT[k] ? KHINT[k]() : '';
      const ow = m.querySelector('#ow'); if (ow) { ow.style.display = k === 'customer' ? 'none' : ''; m.querySelector('#owl').textContent = OWED[k] ? OWED[k]() : ''; }
    };
    const kd = m.querySelector('#kd'); if (kd) kd.onchange = upd; upd();
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#n').focus();
    m.querySelector('#sv').onclick = async ev => {
      const k = cur_(); const name = val(m, '#n').trim();
      if (!name) return toast(T('اكتب الاسم', 'Enter the name', 'Masukkan nama'), true);
      const phone = Common.phoneValue(m, 'ph') || null; const owed = cm && k !== 'customer' ? (Number(val(m, '#oam')) || 0) : 0;
      if (owed < 0) return toast(t('amount'), true);
      const same = (S.parties || []).find(p => p['is_' + k] && p.name.trim().toLowerCase() === name.toLowerCase());
      if (same && !(await confirmBox(T('الاسم موجود', 'Name exists', 'Nama sudah ada'), T('يوجد ', 'There is already ', 'Sudah ada ') + KIND[k]() + ' ' + T('بنفس الاسم. هل تريد إضافته مرة ثانية؟', 'with the same name. Add again?', 'dengan nama yang sama. Tambah lagi?'), t('yes')))) return;
      const b = ev.currentTarget; b.disabled = true;
      try {
        let id;
        if (k === 'customer') id = await rpc('create_party', { p_name: name, p_phone: phone, p_is_customer: true, p_is_supplier: false, p_is_employee: false, p_credit_limit: 0, p_opening: 0, p_notes: null });
        else if (k === 'supplier') id = await rpc('create_party', { p_name: name, p_phone: phone, p_is_customer: false, p_is_supplier: true, p_is_employee: false, p_credit_limit: 0, p_opening: -owed, p_notes: null });
        else id = await rpc('create_party_kind', { p_name: name, p_phone: phone, p_kind: k, p_owed: owed, p_notes: null });
        S.parties = null; await loadParties(true); m.remove(); toast('✓ ' + t('saved')); if (onDone) onDone(id, name, k);
      } catch { b.disabled = false; }
    };
  }

  /* ---------- إضافة صنف بسرعة ---------- */
  function quickProduct(onDone, preset) {
    const m = modal(`<h2>＋ ${T('صنف جديد', 'New item', 'Item baharu')}</h2>
     <label>${t('name')}</label><input id="n" value="${h(preset || '')}" maxlength="120" autocomplete="off">
     <label>${T('وحدة القياس', 'Unit', 'Unit')}</label>${choice('bu', UNITS, 'حبة')}
     ${EX.barcodeBlock()}
     <div class="row"><div><label>${T('سعر البيع', 'Sale price', 'Harga jual')}</label><input id="sp" type="number" min="0" step="any" inputmode="decimal" placeholder="0"></div>
     <div><label>${T('سعر الشراء (التكلفة)', 'Cost price', 'Harga kos')}</label><input id="oc" type="number" min="0" step="any" inputmode="decimal" placeholder="0"></div></div>
     <label>${T('الكمية الموجودة الآن (اتركها 0 إن لا يوجد)', 'Quantity in stock now (0 if none)', 'Kuantiti dalam stok sekarang (0 jika tiada)')}</label><input id="oq" type="number" min="0" step="any" inputmode="decimal" placeholder="0">
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    bindChoices(m); EX.bindBarcode(m); m.querySelector('#cx').onclick = () => m.remove();
    /* إن كان ما كُتب في البحث رقم باركود (6 أرقام فأكثر) يُوضع في خانة الباركود بدل الاسم */
    if (/^\d{6,}$/.test(String(preset || '').trim())) { m.querySelector('#n').value = ''; const bs = m.querySelector('#bcm'); bs.value = 'manual'; bs.dispatchEvent(new Event('change')); m.querySelector('#bc').value = String(preset).trim(); }
    m.querySelector('#n').focus();
    m.querySelector('#sv').onclick = async ev => {
      const name = val(m, '#n').trim(); if (!name) return toast(T('اكتب اسم الصنف', 'Enter the item name', 'Masukkan nama item'), true);
      const num = id => { const x = val(m, id); return x === '' ? 0 : Number(x); };
      const sp = num('#sp'), oc = num('#oc'), oq = num('#oq'); if (sp < 0 || oc < 0 || oq < 0) return toast(t('amount'), true);
      const b = ev.currentTarget; b.disabled = true;
      try {
        const res = await rpc('create_product_full', { p_name: name, p_base_unit: getChoice(m, 'bu') || 'حبة', p_barcode: val(m, '#bc').trim() || null, p_sale_price: sp, p_wholesale_price: null, p_min_alert: 0, p_opening_qty: oq, p_opening_cost: oq > 0 ? oc : null,
          p_track_expiry: false, p_batch_no: null, p_expiry_date: null, p_category: null, p_extra_unit: null, p_extra_factor: null, p_extra_price: 0, p_extra_wholesale: null });
        S.products = null; await loadProducts(true); m.remove(); toast('✓ ' + t('saved'));
        const p = S.products.find(x => x.id === (res && res.id)); if (onDone && p) onDone(p);
      } catch { b.disabled = false; }
    };
  }

  /* ---------- خيارات المستفيد في المصروف: موظفون / دائنو مصاريف / موردون ---------- */
  function payeeOptions(sel) {
    const L = S.parties || []; const g = (title, list) => list.length ? `<optgroup label="${h(title)}">${list.map(p => `<option value="${p.party_id}" ${p.party_id === sel ? 'selected' : ''}>${h(p.name)}</option>`).join('')}</optgroup>` : '';
    const emp = L.filter(p => p.is_employee), cre = L.filter(p => p.is_creditor && !p.is_employee), sup = L.filter(p => p.is_supplier && !p.is_employee && !p.is_creditor);
    return `<option value="">—</option>` + g(KIND.employee(), emp) + g(KIND.creditor(), cre) + g(KIND.supplier(), sup);
  }

  /* ---------- صفحة شخص (مورد / موظف / دائن) ---------- */
  async function personDetail(id, v) {
    const p = (S.parties || []).find(x => x.party_id === id); if (!p) return;
    const rows = await rpc('party_statement', { p_party: id }); const bal = rows.length ? Number(rows[rows.length - 1].balance) : 0; await loadAccounts();
    const payLbl = p.is_employee ? T('دفع راتب / دفعة', 'Pay salary / advance', 'Bayar gaji / pendahuluan') : p.is_creditor && !p.is_supplier ? T('سداد دفعة', 'Make a payment', 'Buat bayaran') : t('pay_sup');
    const m = modal(`<h2>${h(p.name)}</h2><div class="mut">${kindTags(p)}</div><div class="total ${EX.supBal(bal).cls}">${money(Math.abs(bal))} ${h(cur())} <small class="mut" style="font-size:14px">${h(EX.supBal(bal).txt)}</small></div>
     <div class="row" style="margin:10px 0">${isRO() || !canMoney() ? '' : `<button class="pri" id="py">${h(payLbl)}</button>`}<button id="ss">📤 ${T('إرسال كشف', 'Send statement', 'Hantar penyata')}</button><button id="pd">📄 PDF</button>${isRO() || !canMoney() ? '' : `<button id="ck">🏷 ${T('تغيير التصنيف', 'Change type', 'Tukar jenis')}</button>`}</div>
     <div class="tw"><table><tr><th>${t('date')}</th><th>${t('num')}</th><th></th><th></th><th>${t('balance')}</th></tr>${rows.slice().reverse().map(r => `<tr${rowAttr(r)}><td>${r.doc_date}</td><td>${r.doc_no ?? ''}</td><td>${r.debit > 0 ? money(r.debit) : ''}</td><td>${r.credit > 0 ? money(r.credit) : ''}</td><td>${money(r.balance)}</td></tr>`).join('')}</table></div><button id="cx" style="margin-top:10px">${t('close')}</button>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#pd').onclick = async () => { try { showStatement(p, '', '', false); } catch { } };
    bindStatementRows(m, rows);
    m.querySelector('#ss').onclick = () => sendStatement(p);
    const py = m.querySelector('#py'); if (py) py.onclick = () => { m.remove(); voucherForm({ kind: 'supplier_payment', party: p, due: bal < 0 ? -bal : 0, title: payLbl }, v); };
    const ck = m.querySelector('#ck'); if (ck) ck.onclick = () => { m.remove(); kindsForm(p, v); };
  }
  function kindsForm(p, v) {
    const ks = ['customer', 'supplier', 'employee', 'creditor'];
    const m = modal(`<h2>🏷 ${h(p.name)}</h2><div class="mut">${T('اختر نوع هذا الشخص (يمكن أكثر من نوع). الأرصدة لا تتغير.', 'Choose what this person is (more than one is allowed). Balances do not change.', 'Pilih jenis orang ini (boleh lebih daripada satu). Baki tidak berubah.')}</div>
     ${ks.map(k => `<label style="display:flex;gap:8px;align-items:center;margin:10px 0"><input type="checkbox" data-k="${k}" style="width:auto;min-height:0" ${p['is_' + k] ? 'checked' : ''}> ${h(KIND[k]())}</label>`).join('')}
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => {
      const f = {}; m.querySelectorAll('[data-k]').forEach(c => f[c.dataset.k] = c.checked);
      if (!Object.values(f).some(Boolean)) return toast(T('اختر نوعاً واحداً على الأقل', 'Choose at least one type', 'Pilih sekurang-kurangnya satu jenis'), true);
      try { await rpc('set_party_kinds', { p_id: p.party_id, p_customer: f.customer, p_supplier: f.supplier, p_employee: f.employee, p_creditor: f.creditor }); m.remove(); toast('✓ ' + t('saved')); S.parties = null; viewBuy(v); } catch { }
    };
  }

  /* ---------- تبويبات الأشخاص في صفحة المشتريات ---------- */
  async function buyPeople(el, v, kind) {
    await loadParties(true); const can = !isRO() && canMoney();
    const flag = { sup: 'is_supplier', emp: 'is_employee', cre: 'is_creditor' }[kind]; const kk = { sup: 'supplier', emp: 'employee', cre: 'creditor' }[kind];
    const intro = { sup: T('التجار الذين نشتري منهم بضاعة', 'Traders we buy goods from', 'Pedagang tempat kita membeli barang'), emp: T('الموظفون: رواتبهم وسلفهم ودفعاتهم', 'Employees: salaries, advances and payments', 'Pekerja: gaji, pendahuluan dan bayaran'), cre: T('جهات نسدد لها مصاريف: مؤجر، كهرباء، ماء…', 'Parties we pay expenses to: landlord, electricity, water…', 'Pihak yang kita bayar perbelanjaan: tuan rumah, elektrik, air…') }[kind];
    const draw = () => {
      const s = val(el, '#ps').toLowerCase(); const list = S.parties.filter(p => p[flag] && (!s || p.name.toLowerCase().includes(s) || (p.phone || '').includes(s)));
      el.querySelector('#sl').innerHTML = list.map(p => `<tr data-id="${p.party_id}" style="cursor:pointer"><td>${h(p.name)}</td><td>${h(p.phone || '')}</td><td data-v="${p.balance}">${EX.balCell('sup', p.balance)}</td></tr>`).join('') || `<tr><td colspan="3" class="mut">${t('none')}</td></tr>`;
      el.querySelectorAll('[data-id]').forEach(r => r.onclick = () => personDetail(r.dataset.id, v));
    };
    el.innerHTML = `<div class="mut" style="margin-bottom:8px">${intro}</div><div class="row"><input id="ps" placeholder="${t('search')}">${can ? `<button class="pri auto" id="ns">+ ${T('إضافة', 'Add', 'Tambah')} ${h(KIND[kk]())}</button>` : ''}</div>
     <div class="card tw" style="margin-top:10px"><table><tr><th>${t('name')}</th><th>${t('phone')}</th><th>${t('we_owe')}</th></tr><tbody id="sl"></tbody></table></div>`;
    el.querySelector('#ps').oninput = draw; draw();
    const ns = el.querySelector('#ns'); if (ns) ns.onclick = () => quickParty([kk], () => viewBuy(v));
  }

  /* ---------- إرسال كشف حساب: واتساب أو SMS — ملخص / حركات / تفصيلي ---------- */
  const smsLink = (phone, text) => `sms:+${waNumber(phone)}${/iPhone|iPad|iPod/i.test(navigator.userAgent) ? '&' : '?'}body=${encodeURIComponent(text)}`;
  const plain = s => s.replace(/\*/g, '').replace(/[━▫️🧾💰✅⏳🌹📍📅🔗✨]/gu, '').replace(/️/g, '').replace(/[\u2066-\u2069]/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  async function stmtText(p, o) {   // o: {ch:'wa'|'sms', level:'sum'|'mov'|'det', days:0|30|90|365}
    const rows = await rpc('party_statement', { p_party: p.party_id }); const sms = o.ch === 'sms';
    const today = new Date().toLocaleDateString('en-CA'); const from = o.days ? new Date(Date.now() - o.days * 864e5).toLocaleDateString('en-CA') : '';
    let open = 0; rows.forEach(r => { if (from && r.doc_date < from) open = Number(r.balance); });
    const part = rows.filter(r => !from || r.doc_date >= from);
    const bal = rows.length ? Number(rows[rows.length - 1].balance) : 0; const dsum = part.reduce((a, r) => a + Number(r.debit), 0), csum = part.reduce((a, r) => a + Number(r.credit), 0);
    const balTxt = Math.abs(bal) < 1e-9 ? T('الحساب مسدَّد', 'Account settled', 'Akaun telah dijelaskan') : `${money(Math.abs(bal))} ${cur()} — ${bal > 0 ? T('عليكم', 'you owe', 'anda berhutang') : T('لكم', 'we owe you', 'kami berhutang')}`;
    const nowTxt = `\u2066${today} ${time(new Date())}\u2069`; const sep = '━━━━━━━━━━';
    let L = [`*${S.ctx.tenant.name}*`, `${t('statement')}: *${p.name}*`, from ? `${t('period')}: ${from} → ${today}` : `${T('حتى تاريخ', 'Up to', 'Sehingga')}: ${nowTxt}`, sep];
    if (o.level === 'sum') {
      L.push(`${T('الرصيد الحالي', 'Current balance', 'Baki semasa')}: *${balTxt}*`);
    } else {
      L.push(`${t('opening_bal')}: ${money(open)}`);
      if (o.level === 'det' && p.is_customer) {
        let ivs = []; try { let qy = sb.from('sales_invoices').select('invoice_no,invoice_date,created_at,total,paid_amount,due_amount,status,sales_invoice_lines(unit_name,qty,line_total,products(name))').eq('party_id', p.party_id).eq('status', 'posted').order('invoice_date', { ascending: false }).order('invoice_no', { ascending: false }).limit(sms ? 6 : 12); if (from) qy = qy.gte('invoice_date', from); ivs = await q(qy); } catch { }
        ivs.slice().reverse().forEach(i => { L.push(sep, `🧾 ${t('invoice_no')} ${i.invoice_no} · ${dt(i.invoice_date, i.created_at)}`);
          (i.sales_invoice_lines || []).forEach(l => L.push(`▫️ ${l.products?.name || ''} × ${+l.qty} ${l.unit_name} = ${money(l.line_total)}`));
          L.push(`${t('total')}: ${money(i.total)} · ${t('paid')}: ${money(i.paid_amount)}${Number(i.due_amount) > 0 ? ` · ${t('remaining')}: ${money(i.due_amount)}` : ''}`); });
        const pays = part.filter(r => Number(r.credit) > 0 && r.source_type === 'receipt').slice(-(sms ? 6 : 12));
        if (pays.length) { L.push(sep, T('الدفعات', 'Payments', 'Bayaran') + ':'); pays.forEach(r => L.push(`${r.doc_date} · ${money(r.credit)}`)); }
      } else {
        const take = part.slice(-(o.level === 'det' ? (sms ? 12 : 30) : (sms ? 8 : 20)));
        if (part.length > take.length) L.push(`… ${T('وحركات أقدم', 'and older entries', 'dan catatan lama')} (${part.length - take.length})`);
        take.forEach(r => { const a = Number(r.debit) > 0 ? '+' + money(r.debit) : '−' + money(r.credit); L.push(`${r.doc_date} ${srcL(r.source_type)} #${r.doc_no ?? ''} ${a}${o.level === 'det' && r.description ? ' (' + r.description + ')' : ''} → ${money(r.balance)}`); });
      }
      L.push(sep, `${T('مدين', 'Debit', 'Debit')}: ${money(dsum)} · ${T('دائن', 'Credit', 'Kredit')}: ${money(csum)}`, `${T('الرصيد', 'Balance', 'Baki')}: *${balTxt}*`);
    }
    if (p.is_customer) { const pn = portalNote(p, sms); if (pn) L.push(sms ? pn.trim() : pn.trim()); }
    L.push('', `🌹 ${POL().invoice_footer || t('thanks')}`);
    let txt = L.join('\n'); if (sms) txt = plain(txt);
    if (!sms && txt.length > 3800) txt = txt.slice(0, 3800) + '\n…';
    return txt;
  }
  function sendStatement(p) {
    const st = { ch: 'wa', level: 'mov', days: 0, txt: '' };
    const m = modal(`<h2>📤 ${T('إرسال كشف حساب', 'Send statement', 'Hantar penyata')}: ${h(p.name)}</h2>
     <label>${T('طريقة الإرسال', 'Send by', 'Hantar melalui')}</label><div class="row" id="chs"><button data-ch="wa" class="pri">💬 ${t('whatsapp')}</button><button data-ch="sms">📱 SMS <small>(${T('بدون إنترنت', 'no internet needed', 'tanpa internet')})</small></button></div>
     <label>${T('نوع الكشف', 'Statement type', 'Jenis penyata')}</label><div class="row" id="lvs"><button data-lv="sum">${T('ملخص', 'Summary', 'Ringkasan')}</button><button data-lv="mov" class="pri">${T('الحركات', 'Movements', 'Pergerakan')}</button><button data-lv="det">${T('تفصيلي', 'Detailed', 'Terperinci')}</button></div>
     <div class="mut" id="lvh" style="font-size:13px;margin-top:4px"></div>
     <label>${T('الفترة', 'Period', 'Tempoh')}</label><select id="dy"><option value="0">${T('كل الحركات', 'All entries', 'Semua rekod')}</option><option value="30">${T('آخر 30 يوماً', 'Last 30 days', '30 hari lepas')}</option><option value="90">${T('آخر 90 يوماً', 'Last 90 days', '90 hari lepas')}</option><option value="365">${T('آخر سنة', 'Last year', 'Tahun lepas')}</option></select>
     <label>${T('نص الرسالة (يمكنك تعديله)', 'Message text (you can edit it)', 'Teks mesej (boleh disunting)')}</label><textarea id="tx" rows="9" style="font-size:14px"></textarea>
     <div class="mut" id="cn" style="font-size:13px"></div>
     <div class="row" style="margin-top:12px"><button class="pri" id="go"></button><button id="cp">📋 ${T('نسخ', 'Copy', 'Salin')}</button><button id="cx">${t('close')}</button></div>`);
    const hints = { sum: T('الرصيد الحالي فقط', 'Only the current balance', 'Baki semasa sahaja'), mov: T('آخر الحركات مع الرصيد', 'Recent entries with the balance', 'Rekod terkini bersama baki'), det: p.is_customer ? T('الفواتير بأصنافها والدفعات', 'Invoices with items, and payments', 'Invois dengan item, dan bayaran') : T('الحركات مع البيان', 'Entries with descriptions', 'Rekod dengan keterangan') };
    const upd = () => {
      m.querySelectorAll('[data-ch]').forEach(b => b.classList.toggle('pri', b.dataset.ch === st.ch));
      m.querySelectorAll('[data-lv]').forEach(b => b.classList.toggle('pri', b.dataset.lv === st.level));
      m.querySelector('#lvh').textContent = hints[st.level];
      m.querySelector('#go').textContent = st.ch === 'sms' ? '📱 ' + T('إرسال SMS', 'Send SMS', 'Hantar SMS') : '💬 ' + T('إرسال واتساب', 'Send on WhatsApp', 'Hantar di WhatsApp');
      const n = m.querySelector('#tx').value.length; const parts = n <= 70 ? 1 : Math.ceil(n / 67);
      m.querySelector('#cn').innerHTML = `${n} ${T('حرف', 'characters', 'aksara')}${st.ch === 'sms' ? ` · ≈ <b>${parts}</b> ${T('رسالة SMS', 'SMS parts', 'bahagian SMS')}${parts > 3 ? ' ⚠ ' + T('اختر ملخصاً لتوفير الرسائل', 'choose Summary to save messages', 'pilih Ringkasan untuk jimat mesej') : ''}` : ''}${p.phone ? '' : ` · <span class="bad">${T('لا يوجد رقم جوال لهذا الشخص', 'This person has no phone number', 'Orang ini tiada nombor telefon')}</span>`}`;
    };
    const load = async () => { try { st.txt = await stmtText(p, st); m.querySelector('#tx').value = st.txt; } catch { } upd(); };
    m.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { st.ch = b.dataset.ch; load(); });
    m.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { st.level = b.dataset.lv; load(); });
    m.querySelector('#dy').onchange = e => { st.days = Number(e.target.value); load(); };
    m.querySelector('#tx').oninput = upd;
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#cp').onclick = () => { try { navigator.clipboard?.writeText(val(m, '#tx')); toast(t('copied')); } catch { } };
    m.querySelector('#go').onclick = () => {
      if (!p.phone) return toast(T('أضف رقم جوال لهذا الشخص أولاً (تعديل)', 'Add a phone number first (edit)', 'Tambah nombor telefon dahulu (sunting)'), true);
      const text = val(m, '#tx'); if (st.ch === 'sms') location.href = smsLink(p.phone, text); else window.open(waLink(p.phone, text), '_blank', 'noopener');
    };
    load();
  }

  /* ---------- تذكير الديون: واتساب أو SMS ---------- */
  async function debtReminders() {
    await loadParties(true); const list = S.parties.filter(p => p.is_customer && p.balance > 0).sort((a, b) => b.balance - a.balance); const shop = S.ctx.tenant.name;
    const base = `${location.origin}${location.pathname.replace(/[^/]*$/, '')}portal.html#/${S.ctx.tenant.slug}/`; let ch = 'wa';
    const msg = p => ch === 'sms'
      ? `السلام عليكم ${p.name}، رصيد حسابكم لدى ${shop}: ${money(p.balance)} ${cur()}. نرجو التسديد في الوقت المناسب.${portalNote(p, true)} شكراً لتعاملكم.`
      : `🌹 *السلام عليكم ${p.name}*\n\nنحيطكم علماً بكل ودّ أن رصيد حسابكم لدى *${shop}* هو:\n💰 *${money(p.balance)} ${cur()}*\n\nنرجو التكرّم بالتسديد في الوقت المناسب لكم${portalNote(p)}\n\nنشكر لكم ثقتكم وتعاملكم الكريم ✨\n*${shop}*\n— ${CFG.APP_TAGLINE}`;
    const m = modal(`<h2>📣 ${t('debts')}</h2><div class="row"><button data-ch="wa" class="pri">💬 ${t('whatsapp')}</button><button data-ch="sms">📱 SMS <small>(${T('بدون إنترنت', 'no internet needed', 'tanpa internet')})</small></button></div><div class="tw" style="margin-top:8px"><table id="dl"></table></div><button id="cx" style="margin-top:10px">${t('close')}</button>`);
    const draw = () => {
      m.querySelectorAll('[data-ch]').forEach(b => b.classList.toggle('pri', b.dataset.ch === ch));
      m.querySelector('#dl').innerHTML = list.map((p, i) => `<tr><td>${h(p.name)}</td><td class="bad">${money(p.balance)}</td><td><div class="row" style="flex-wrap:nowrap">${p.phone ? `<button class="gold auto" data-i="${i}" style="min-height:36px;padding:2px 12px">${ch === 'sms' ? '📱' : '💬'} ${t('remind')}</button>` : ''}<button class="auto" data-s="${i}" style="min-height:36px;padding:2px 12px" title="${T('إرسال كشف', 'Send statement', 'Hantar penyata')}">📤</button></div></td></tr>`).join('') || `<tr><td class="mut">${t('no_debts')}</td></tr>`;
      m.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const p = list[+b.dataset.i]; if (ch === 'sms') location.href = smsLink(p.phone, msg(p)); else window.open(waLink(p.phone, msg(p)), '_blank', 'noopener'); });
      m.querySelectorAll('[data-s]').forEach(b => b.onclick = () => sendStatement(list[+b.dataset.s]));
    };
    m.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { ch = b.dataset.ch; draw(); });
    m.querySelector('#cx').onclick = () => m.remove(); draw();
  }


  /* ---------- تحصيل اليوم: المتأخرون + إرسال واتساب بالتتابع ---------- */
  const colKey = () => `absir_col:${S.ctx.tenant_id}:${new Date().toISOString().slice(0, 10)}`;
  const colSent = () => { try { return JSON.parse(localStorage.getItem(colKey()) || '[]'); } catch { return []; } };
  const colMark = id => { try { const a = colSent(); if (!a.includes(id)) a.push(id); localStorage.setItem(colKey(), JSON.stringify(a)); } catch { } };
  async function lateList(days) {
    const rows = await rpc('report_aging', { p_kind: 'customers' }); await loadParties();
    return (rows || []).filter(r => Number(r.oldest_days) > days && Number(r.total) > 0).map(r => { const p = S.parties.find(x => (x.party_id || x.id) === r.party_id) || {}; return { id: r.party_id, name: r.name, phone: r.phone || p.phone, no: p.party_no, total: Number(r.total), days: Number(r.oldest_days) }; });
  }
  async function collectCard(v) {
    if (!canMoney() || S.offline || !navigator.onLine || (S.ctx.support_session)) return;
    let list; try { const q0 = S.quiet; S.quiet = true; try { list = await lateList(30); } finally { S.quiet = q0; } } catch { return; }
    if (!list.length) return; const sent = colSent(); const left = list.filter(x => !sent.includes(x.id)).length;
    const el = document.createElement('div'); el.className = 'card'; el.style.cssText = 'border-color:var(--gold);margin-bottom:12px';
    el.innerHTML = `<div class="row" style="flex-wrap:nowrap;align-items:center"><div style="flex:1"><b>📣 ${T('تحصيل اليوم', 'Collect today', 'Kutipan hari ini')}</b><div class="mut">${list.length} ${T('زبون متأخر أكثر من 30 يوماً', 'customers overdue 30+ days', 'pelanggan lewat 30+ hari')} · <b class="bad">${money(list.reduce((a, x) => a + x.total, 0))} ${h(cur())}</b>${sent.length ? ` · ✓ ${T('أُرسل اليوم', 'sent today', 'dihantar hari ini')}: ${sent.length}` : ''}</div></div><button class="gold auto" id="cqs">${left ? T('ابدأ التحصيل', 'Start', 'Mula') : T('عرض', 'View', 'Lihat')}</button></div>`;
    const hb = v.querySelector('.hero'); if (hb && hb.nextSibling) v.insertBefore(el, hb.nextSibling); else v.prepend(el);
    el.querySelector('#cqs').onclick = () => { collectQueue(); };
  }
  async function collectQueue() {
    let days = 30, list = [], i = 0; const shop = S.ctx.tenant.name;
    const base = `${location.origin}${location.pathname.replace(/[^/]*$/, '')}portal.html#/${S.ctx.tenant.slug}/`;
    const msg = p => `🌹 *السلام عليكم ${p.name}*\n\nنحيطكم علماً بكل ودّ أن رصيد حسابكم لدى *${shop}* هو:\n💰 *${money(p.total)} ${cur()}*\n\nنرجو التكرّم بالتسديد في الوقت المناسب لكم${portalNote({ party_no: p.no, party_id: p.id })}\n\nنشكر لكم ثقتكم وتعاملكم الكريم ✨\n*${shop}*`;
    const m = modal(`<h2>📣 ${T('تحصيل الديون المتأخرة', 'Overdue collection', 'Kutipan tertunggak')}</h2>
      <div class="row"><label style="margin:0">${T('متأخر أكثر من', 'Overdue more than', 'Lewat lebih daripada')}</label><select id="cd" style="width:auto"><option value="30">30 ${T('يوم', 'd', 'hari')}</option><option value="60">60</option><option value="90">90</option><option value="0">${T('كل الديون', 'All debts', 'Semua')}</option></select></div>
      <div id="cq" style="margin-top:10px"></div><button id="cx" style="margin-top:10px">${t('close')}</button>`);
    const draw = () => {
      const box = m.querySelector('#cq'); const sent = colSent();
      if (!list.length) { box.innerHTML = `<div class="mut">${T('لا يوجد متأخرون 🎉', 'Nobody overdue 🎉', 'Tiada tertunggak 🎉')}</div>`; return; }
      const todo = list.filter(x => !sent.includes(x.id)); if (i >= list.length) i = 0;
      let p = list[i]; if (sent.includes(p.id) && todo.length) { p = todo[0]; i = list.indexOf(p); }
      box.innerHTML = `<div class="mut">${T('الباقي', 'Remaining', 'Baki')}: <b>${todo.length}</b> / ${list.length}</div>
       <div class="card" style="margin:8px 0"><b style="font-size:18px">${h(p.name)}</b> ${sent.includes(p.id) ? '<span class="tag">✓ ' + T('أُرسل اليوم', 'sent', 'dihantar') + '</span>' : ''}<div class="bad" style="font-size:20px"><b>${money(p.total)} ${h(cur())}</b></div><div class="mut">${p.days} ${T('يوماً منذ أقدم دين', 'days since oldest debt', 'hari sejak hutang tertua')}${p.phone ? ` · <span dir="ltr">${h(p.phone)}</span>` : ` · <span class="bad">${T('بلا رقم جوال', 'no phone', 'tiada nombor')}</span>`}</div>
       <textarea id="mt" rows="7" style="font-size:14px;margin-top:8px">${h(msg(p))}</textarea></div>
       <div class="row"><button class="pri" id="go" ${p.phone ? '' : 'disabled'}>💬 ${T('إرسال واتساب ثم التالي', 'Send on WhatsApp, then next', 'Hantar WhatsApp, kemudian seterusnya')}</button><button id="sk" class="auto">${T('تخطّي', 'Skip', 'Langkau')} ⏭</button></div>`;
      const next = () => { const rest = list.filter(x => !colSent().includes(x.id) && x.id !== p.id); if (rest.length) i = list.indexOf(rest[0]); else i = (i + 1) % list.length; draw(); };
      box.querySelector('#sk').onclick = () => { i = (i + 1) % list.length; draw(); };
      box.querySelector('#go').onclick = () => { const txt = box.querySelector('#mt').value; window.open(waLink(p.phone, txt), '_blank', 'noopener'); colMark(p.id); next(); };
    };
    const load = async () => { m.querySelector('#cq').innerHTML = `<div class="mut">${t('loading')}</div>`; try { list = await lateList(days); } catch { list = []; } i = 0; draw(); };
    m.querySelector('#cd').onchange = e => { days = Number(e.target.value); load(); };
    m.querySelector('#cx').onclick = () => m.remove(); load();
  }

  /* ---------- معادلات التصنيع ---------- */
  async function viewRecipes(v) {
    await loadProducts(true);
    const canEdit = ['owner', 'manager', 'storekeeper'].includes(role()) && !isRO();
    const recs = (await q(sb.from('recipes').select('id,product_id,output_qty,is_active,notes,recipe_items(product_id,qty)').order('created_at', { ascending: false }).limit(300))) || [];
    const costs = {}; try { (await q(sb.from('product_costs').select('product_id,avg_cost'))).forEach(c => costs[c.product_id] = Number(c.avg_cost)); } catch { }
    const P = id => S.products.find(x => x.id === id);
    const draw = () => {
      const s = val(v, '#rs').toLowerCase();
      const list = recs.filter(r => { const p = P(r.product_id); return !s || (p && p.name.toLowerCase().includes(s)); });
      v.querySelector('#rl').innerHTML = list.map(r => {
        const p = P(r.product_id); const out = Number(r.output_qty) || 1; const items = r.recipe_items || [];
        const cost = items.reduce((a, it) => a + Number(it.qty) * (costs[it.product_id] || 0), 0) / out;
        return `<div class="card" style="margin-top:10px"><div class="row" style="flex-wrap:nowrap;align-items:center"><b style="flex:1">${h(p ? p.name : '?')}</b>${r.is_active ? '' : `<span class="tag bad">${T('موقوفة', 'Paused', 'Dihentikan')}</span>`}</div>
         <div class="mut">${T('تُنتج', 'Makes', 'Menghasilkan')} <b>${+out}</b> ${h(p ? p.base_unit : '')} ${T('من', 'from', 'daripada')}:</div>
         <div style="margin:6px 0">${items.map(it => { const x = P(it.product_id); return `<div>▫️ ${h(x ? x.name : '?')} — <b>${+it.qty}</b> ${h(x ? x.base_unit : '')}</div>`; }).join('')}</div>
         <div class="mut">${t('unit_cost')}: <b>${cost ? money(cost) : '—'}</b> ${h(cur())}</div>
         ${canEdit ? `<div class="row" style="margin-top:8px"><button class="pri auto" data-mk="${r.id}" ${r.is_active ? '' : 'disabled'}>🏭 ${t('do_produce')}</button><button class="auto" data-ed="${r.id}">✏️ ${t('edit')}</button><button class="auto" data-tg="${r.id}">${r.is_active ? '⏸ ' + T('إيقاف', 'Pause', 'Henti') : '▶ ' + T('تفعيل', 'Activate', 'Aktifkan')}</button></div>` : ''}</div>`;
      }).join('') || `<div class="card mut" style="margin-top:10px">${T('لا توجد معادلات بعد. اضغط «معادلة جديدة» وأدخل مكونات المنتج مرة واحدة.', 'No recipes yet. Press “New recipe” and enter the ingredients once.', 'Belum ada resipi. Tekan “Resipi baharu” dan masukkan bahan sekali.')}</div>`;
      const byId = id => recs.find(x => x.id === id);
      v.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => { const r = byId(b.dataset.ed); recipeForm(P(r.product_id), r, () => viewRecipes(v)); });
      v.querySelectorAll('[data-mk]').forEach(b => b.onclick = () => runForm(v, byId(b.dataset.mk).product_id));
      v.querySelectorAll('[data-tg]').forEach(b => b.onclick = async () => { const r = byId(b.dataset.tg); try { await rpc('save_recipe', { p_product: r.product_id, p_output_qty: Number(r.output_qty), p_items: r.recipe_items.map(i => ({ product_id: i.product_id, qty: Number(i.qty) })), p_notes: r.notes || null, p_active: !r.is_active }); toast('✓'); viewRecipes(v); } catch { } });
    };
    v.innerHTML = `<h2>📋 ${t('recipes')}</h2><div class="mut">${T('المعادلة = مكونات صنف مصنَّع. تُدخلها مرة واحدة ثم تُصنِّع منها متى شئت من صفحة «عمليات التصنيع».', 'A recipe lists what goes into a made item. Enter it once, then produce from “Production runs” whenever you like.', 'Resipi senaraikan bahan sesuatu item buatan. Masukkan sekali, kemudian keluarkan dari “Operasi pengeluaran”.')}</div>
     <div class="row" style="margin-top:8px"><input id="rs" placeholder="${t('search')}">${canEdit ? `<button class="pri auto" id="nr">+ ${T('معادلة جديدة', 'New recipe', 'Resipi baharu')}</button>` : ''}<button class="auto" id="gm">🏭 ${t('make')}</button></div><div id="rl"></div>`;
    v.querySelector('#rs').oninput = draw; draw();
    v.querySelector('#gm').onclick = () => { S.route = 'make'; location.hash = 'make'; render(); };
    const nr = v.querySelector('#nr'); if (nr) nr.onclick = () => newRecipe(v, recs);
  }
  function newRecipe(v, recs) {
    const have = new Set(recs.map(r => r.product_id)); const cands = S.products.filter(p => !have.has(p.id) && !p.track_expiry);
    const m = modal(`<h2>＋ ${T('معادلة جديدة', 'New recipe', 'Resipi baharu')}</h2><label>${T('ما الصنف الذي تُصنِّعه؟', 'Which item do you make?', 'Item apa yang anda buat?')}</label>
     <input id="pk" list="pl5" autocomplete="off" placeholder="🔎"><datalist id="pl5">${cands.map(p => `<option value="${h(p.name)}">`).join('')}</datalist>
     <div class="row" style="margin-top:8px"><button id="np" class="auto">＋ ${T('صنف جديد غير موجود', 'New item (not listed)', 'Item baharu (tiada dalam senarai)')}</button></div>
     <div class="row" style="margin-top:14px"><button class="pri" id="nx">${T('التالي', 'Next', 'Seterusnya')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    const go = p => { m.remove(); recipeForm(p, null, () => viewRecipes(v)); };
    m.querySelector('#np').onclick = () => quickProduct(p => go(p), val(m, '#pk').trim());
    m.querySelector('#nx').onclick = () => { const p = S.products.find(x => x.name === val(m, '#pk').trim()); if (!p) return toast(t('pick_one'), true); if (p.track_expiry) return toast(T('الأصناف ذات تاريخ الصلاحية غير مدعومة في التصنيع', 'Expiry-tracked items are not supported in production', 'Item jejak tamat tempoh tidak disokong'), true); const ex = recs.find(r => r.product_id === p.id); if (ex) { m.remove(); recipeForm(p, ex, () => viewRecipes(v)); } else go(p); };
  }

  /* ================= v27: تنقّل، طباعة، مطابقة بنكية، استشارة، تحديثات ================= */
  const APP_VER = 45;
  Object.assign(TX.ar, { recon: 'مطابقة البنوك', advice: 'استشارة مالية', aging: 'أعمار الديون', voids: 'سجل الملغيات' });
  Object.assign(TX.en, { recon: 'Bank reconciliation', advice: 'Financial advice', aging: 'Debt aging', voids: 'Cancelled log' });
  Object.assign(TX.ms, { recon: 'Penyesuaian bank', advice: 'Nasihat kewangan', aging: 'Umur hutang', voids: 'Log pembatalan' });

  const partyLink = (id, name) => id ? `<a href="#" class="lk" data-party="${h(id)}">${h(name || '')}</a>` : h(name || '');
  function bindLinks(root) {
    root.querySelectorAll('[data-party]').forEach(a => a.onclick = e => { e.preventDefault(); e.stopPropagation(); openParty(a.dataset.party); });
  }
  /* بعد أي تعديل نعيد رسم الصفحة الحالية */
  const refresh = () => { try { render(); } catch { } };
  async function openParty(id) {
    await loadParties(true);
    const p = S.parties.find(x => x.party_id === id); if (!p) return toast(T('الشخص غير موجود', 'Person not found', 'Orang tidak dijumpai'), true);
    if (p.is_customer || !canMoney()) return customerDetail(id);
    return personDetail(id, document.getElementById('view'));
  }
  /* فتح المستند الذي يقف خلف سطر في كشف حساب */
  async function openDoc(r) {
    try {
      const no = r.doc_no; const st = r.source_type;
      if (st === 'sale' && no != null) {
        const row = await q(sb.from('sales_invoices').select('id').eq('invoice_no', no).maybeSingle()); if (!row) return;
        return showSaleInvoice(await q(invDetailQ(row.id)), refresh);
      }
      if (st === 'purchase' && no != null) {
        if (!canMoney()) return;
        const row = await q(sb.from('purchase_invoices').select('id').eq('invoice_no', no).maybeSingle()); if (!row) return;
        return showPurchaseInvoice(await q(purDetailQ(row.id)), refresh);
      }
      const tbl_ = st === 'receipt' ? 'receipts' : st === 'payment_voucher' ? 'payment_vouchers' : null;
      if (tbl_ && no != null) {
        const col = st === 'receipt' ? 'receipt_no' : 'voucher_no';
        const d = await q(sb.from(tbl_).select('*, payment_accounts(name)').eq(col, no).maybeSingle()); if (!d) return;
        const m = modal(`<h2>${h(srcL(st))} #${no} ${d.status === 'void' ? `<span class="tag bad">${t('void_s')}</span>` : ''}</h2>
         <div class="mut">${h(dt(d[st === 'receipt' ? 'receipt_date' : 'voucher_date'], d.created_at))}</div>
         <div class="total">${money(d.amount)} ${h(cur())}</div>
         <div class="mut">${h(d.payment_accounts?.name || '')}${d.person_name ? ' · ' + h(d.person_name) : ''}${d.reference_no ? ' · ' + h(d.reference_no) : ''}</div>
         ${d.notes ? `<p>${h(d.notes)}</p>` : ''}<button id="cx" style="margin-top:12px">${t('close')}</button>`);
        m.querySelector('#cx').onclick = () => m.remove(); return;
      }
      toast(r.description || srcL(st) || '—');
    } catch { }
  }
  /* تحويل صفوف الكشف إلى صفوف قابلة للنقر */
  const rowAttr = r => ['sale', 'purchase', 'receipt', 'payment_voucher'].includes(r.source_type) && r.doc_no != null ? ` data-sr="${h(r.source_type)}" data-no="${h(r.doc_no)}" class="lkrow"` : '';
  function bindStatementRows(root, rows) {
    root.querySelectorAll('tr[data-sr]').forEach(tr_ => tr_.onclick = () => openDoc(rows.find(x => x.source_type === tr_.dataset.sr && String(x.doc_no) === tr_.dataset.no) || { source_type: tr_.dataset.sr, doc_no: tr_.dataset.no }));
  }

  /* ---------- الطباعة: عادية A4 أو حرارية 80 / 58 ملم ---------- */
  function printRaw(html, cls) {
    if (cls !== 'a4' && window.PRNDEV && PRNDEV.enabled()) { PRNDEV.print(html, cls).then(ok => { if (!ok) { toast('⚠ ' + T('تعذّرت الطباعة المباشرة — تأكد من الطابعة. سنفتح الطباعة العادية.', 'Direct print failed — opening normal print.', 'Cetakan terus gagal'), true); printRaw2(html, cls); } }); return; }
    printRaw2(html, cls);
  }
  function printRaw2(html, cls) {
    const p = document.getElementById('print'); p.className = cls; p.innerHTML = html;
    const st = document.createElement('style');
    st.textContent = cls === 'a4' ? '@page{size:A4;margin:12mm}' : cls === 'th58' ? '@page{size:58mm auto;margin:2mm}' : '@page{size:80mm auto;margin:2mm}';
    document.head.appendChild(st);
    const done = () => { p.className = ''; p.innerHTML = ''; st.remove(); window.removeEventListener('afterprint', done); }; window.addEventListener('afterprint', done);
    window.print();
  }
  /* a4: HTML جاهز، th: دالة (cls) => HTML حراري (أو null فلا يظهر الخياران) */
  function printTest(k) { const w = k === 'th58' ? 48 : 70; printRaw(`<div style="text-align:center"><b>${h(S.ctx.tenant.name)}</b><br>${T('طباعة تجريبية', 'Test print', 'Cetakan ujian')}<br>${k === 'a4' ? 'A4' : k === 'th58' ? '58mm' : '80mm'}<hr>${'—'.repeat(Math.floor(w / 2))}<br>${new Date().toLocaleString()}<br>✓</div>`, k); }
  function printChoose(a4, th) {
    const pf = (PRN.get() || {}).paper; if (th && window.PRNDEV && PRNDEV.enabled()) { const k = pf === 'th58' ? 'th58' : 'th80'; return setTimeout(() => printRaw(th(k), k), 0); } if (pf && pf !== 'ask') { const k = (pf !== 'a4' && th) ? pf : 'a4'; return setTimeout(() => printRaw(k === 'a4' ? a4 : th(k), k), 0); }
    const m = modal(`<h2>🖨 ${t('print')}</h2>
     <div class="row" style="flex-direction:column;gap:8px;align-items:stretch">
      <button class="pri" data-k="a4">📄 ${T('طباعة عادية (A4)', 'Normal print (A4)', 'Cetakan biasa (A4)')}</button>
      ${th ? `<button data-k="th80">🧾 ${T('طباعة حرارية 80 ملم', 'Thermal print 80mm', 'Cetakan terma 80mm')}</button><button data-k="th58">🧾 ${T('طباعة حرارية 58 ملم', 'Thermal print 58mm', 'Cetakan terma 58mm')}</button>` : ''}
      <label style="display:flex;gap:8px;align-items:center;margin-top:4px"><input type="checkbox" id="rmb" style="width:20px;min-height:0;height:20px"> ${T('اعتمد هذا الاختيار دائماً على هذا الجهاز', 'Always use this choice on this device', 'Guna pilihan ini sentiasa')}</label>
      <button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const rmb = m.querySelector('#rmb'); if (rmb && rmb.checked) PRN.set({ paper: b.dataset.k }); m.remove(); const k = b.dataset.k; setTimeout(() => printRaw(k === 'a4' ? a4 : th(k), k), 50); });
  }
  const thHead = (title, sub) => `<div style="text-align:center">${S.logoData ? `<img src="${S.logoData}" alt="" style="height:40px;margin-bottom:3px;filter:grayscale(1) contrast(1.6)"><br>` : ''}<b>${h(S.ctx.tenant.name)}</b>${POL().shop_address ? `<br><small>${h(POL().shop_address)}</small>` : ''}<br><b>${h(title)}</b>${sub ? `<br>${sub}` : ''}</div><hr>`;
  function invoiceThermal(inv) {
    return thHead(`${t('invoice_no')} ${inv.invoice_no}`, h(dt(inv.invoice_date, inv.created_at)) + (inv.order_type ? `<br><b>${h(Common.tx(LANG, inv.order_type))}${inv.table_no ? ' · ' + t('table_l') + ' ' + h(inv.table_no) : ''}</b>${inv.address ? '<br>' + h(inv.address) : ''}` : '') + (inv.parties?.name ? `<br>${h(inv.parties.name)}` : '')) +
      `<table style="width:100%">${inv.sales_invoice_lines.map(l => `<tr><td colspan="2">${h(l.products.name)}${l.note ? `<br><small>${h(l.note)}</small>` : ''}</td></tr><tr><td>${+l.qty} ${h(l.unit_name)} × ${money(l.unit_price)}</td><td style="text-align:end">${money(l.line_total)}</td></tr>`).join('')}</table><hr>
     ${Number(inv.discount) ? `<div>${t('discount')}: ${money(inv.discount)}</div>` : ''}${Number(inv.tax_amount) ? `<div>${t('tax')}: ${money(inv.tax_amount)}</div>` : ''}
     <div><b>${t('total')}: ${money(inv.total)} ${h(cur())}</b></div><div>${t('paid')}: ${money(inv.paid_amount)}</div>${Number(inv.due_amount) ? `<div>${t('remaining')}: ${money(inv.due_amount)}</div>` : ''}
     <hr><div style="text-align:center">${h(POL().invoice_footer || t('thanks'))}</div><div style="text-align:center;font-size:9px;margin-top:4px">${h(CFG.APP_NAME)}</div>`;
  }
  function invoiceA4(inv) {
    return docHtml(`${t('invoice_no')} ${inv.invoice_no}${inv.status === 'void' ? ' (' + t('void_s') + ')' : ''}`, dt(inv.invoice_date, inv.created_at) + (inv.parties?.name ? ' · ' + inv.parties.name : ''),
      tbl([t('name'), t('qty'), t('unit'), t('price'), t('total')], inv.sales_invoice_lines.map(l => [h(l.products.name) + (l.note ? `<br><small>${h(l.note)}</small>` : ''), +l.qty, h(l.unit_name), money(l.unit_price), money(l.line_total)]),
        ) +
      `<div class="dsum" style="margin-top:10px">${Number(inv.discount) ? `<div>${t('discount')}: <b>${money(inv.discount)}</b></div>` : ''}${Number(inv.tax_amount) ? `<div>${t('tax')}: <b>${money(inv.tax_amount)}</b></div>` : ''}<div>${t('total')}: <b>${money(inv.total)} ${h(cur())}</b></div><div>${t('paid')}: <b>${money(inv.paid_amount)}</b></div>${Number(inv.due_amount) ? `<div>${t('remaining')}: <b>${money(inv.due_amount)}</b></div>` : ''}</div>`);
  }
  function printInvoice(inv) { printChoose(invoiceA4(inv), () => invoiceThermal(inv)); }
  /* كشف شخص حراري: نجهّز الصفوف أولاً ثم نعيد دالة متزامنة */
  async function partyThermalFn(p, from, to) {
    const rows = await rpc('party_statement', { p_party: p.party_id }); const f = from || '0000-01-01', e = to || '9999-12-31';
    let open = 0; rows.forEach(r => { if (r.doc_date < f) open = Number(r.balance); });
    const part = rows.filter(r => r.doc_date >= f && r.doc_date <= e); const close = part.length ? Number(part[part.length - 1].balance) : open;
    return () => thHead(`${t('statement')}`, `${h(p.name)}<br>${t('period')}: ${h(from || '…')} → ${h(to || '…')}`) +
      `<div>${t('opening_bal')}: <b>${money(open)}</b></div><hr>` +
      part.map(r => `<div><b>${h(r.doc_date)}</b> ${h(srcL(r.source_type))} ${r.doc_no != null ? '#' + h(r.doc_no) : ''}</div><table style="width:100%"><tr><td>${Number(r.debit) ? 'مدين ' + money(r.debit) : ''}${Number(r.credit) ? 'دائن ' + money(r.credit) : ''}</td><td style="text-align:end">${money(r.balance)}</td></tr></table>`).join('') +
      `<hr><div><b>${t('balance')}: ${money(close)} ${h(cur())}</b></div><div style="text-align:center;font-size:9px;margin-top:4px">${h(CFG.APP_NAME)}</div>`;
  }
  /* نافذة معاينة كشف مع خيار الطباعة المزدوج */
  async function showStatement(p, from, to, withInv) {
    const html = await partyDoc(p, from, to, withInv); const th = await partyThermalFn(p, from, to);
    const m = modal(`<div class="docprev">${html}</div><div class="row" style="margin-top:10px;flex-wrap:wrap;align-items:center"><button class="pri" id="pp">🖨 ${t('print')}</button>${xlBtn()}<button id="cx">${t('close')}</button></div>`);
    m.querySelector('.box').style.maxWidth = '860px'; m.querySelector('#cx').onclick = () => m.remove(); m.querySelector('#pp').onclick = () => printChoose(html, th); docXlsxBtn(m);
  }

  /* ---------- مطابقة البنوك ---------- */
  /* ---------- أعمار الديون ---------- */
  async function viewAging(v) {
    if (!canMoney()) { v.innerHTML = ''; return; }
    const st = S.agingF || (S.agingF = { kind: 'customers', asof: '' });
    const today = new Date().toISOString().slice(0, 10);
    v.innerHTML = `<h2>📅 ${t('aging')}</h2><div class="mut" style="margin-bottom:8px">${T('كم مضى على كل دين؟ يُحتسب من الأقدم (ما يُسدَّد يُخصم من الأقدم أولاً). ابدأ بتحصيل الأعمدة الحمراء.', 'How old is each debt? Payments are applied to the oldest first. Collect the red columns first.', 'Berapa lama setiap hutang? Bayaran ditolak dari yang tertua dahulu.')}</div>
     <div class="row"><button id="ak1" class="${st.kind === 'customers' ? 'pri' : ''}">${T('ديون العملاء لنا', 'Customers owe us', 'Pelanggan berhutang')}</button><button id="ak2" class="${st.kind === 'suppliers' ? 'pri' : ''}">${T('ديون الموردين علينا', 'We owe suppliers', 'Kita berhutang')}</button></div>
     <div class="row"><div><label>${T('حتى تاريخ', 'As of', 'Sehingga')}</label><input type="date" id="ad" value="${st.asof || today}"></div><button class="auto" id="apr">🖨 ${t('print')}</button></div>
     <div id="al" class="card tw" style="margin-top:10px"><div class="mut">${t('loading')}</div></div>`;
    v.querySelector('#ak1').onclick = () => { st.kind = 'customers'; viewAging(v); };
    v.querySelector('#ak2').onclick = () => { st.kind = 'suppliers'; viewAging(v); };
    let rows = [];
    const H4 = [T('0–30 يوم', '0–30 d', '0–30 hari'), T('31–60', '31–60', '31–60'), T('61–90', '61–90', '61–90'), T('+90 يوم', '90+ d', '90+ hari')];
    const draw = () => {
      const f = x => money(x);
      const sum = k => rows.reduce((a, r) => a + Number(r[k]), 0);
      const head = `<tr><th>${T('الاسم', 'Name', 'Nama')}</th>${H4.map((x, i) => `<th>${x}</th>`).join('')}<th>${t('total')}</th>${st.kind === 'customers' ? '<th></th>' : ''}</tr>`;
      const body = rows.map((r, i) => `<tr><td>${partyLink(r.party_id, r.name)}${r.phone ? `<br><small class="mut" dir="ltr">${h(r.phone)}</small>` : ''}</td><td>${Number(r.b0) ? f(r.b0) : '·'}</td><td>${Number(r.b1) ? f(r.b1) : '·'}</td><td class="${Number(r.b2) ? 'bad' : ''}">${Number(r.b2) ? f(r.b2) : '·'}</td><td class="${Number(r.b3) ? 'bad' : ''}"><b>${Number(r.b3) ? f(r.b3) : '·'}</b></td><td><b>${f(r.total)}</b></td>${st.kind === 'customers' ? `<td><button class="auto sm" data-rm="${i}">📤</button></td>` : ''}</tr>`).join('');
      const foot = rows.length ? `<tr><td><b>${t('total')}</b></td><td>${f(sum('b0'))}</td><td>${f(sum('b1'))}</td><td>${f(sum('b2'))}</td><td>${f(sum('b3'))}</td><td><b>${f(sum('total'))} ${h(cur())}</b></td>${st.kind === 'customers' ? '<td></td>' : ''}</tr>` : '';
      v.querySelector('#al').innerHTML = rows.length ? `<table>${head}${body}${foot}</table>` : `<div class="mut">${T('لا توجد ديون مفتوحة 🎉', 'No open debts 🎉', 'Tiada hutang 🎉')}</div>`;
      bindLinks(v.querySelector('#al'));
      v.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { const r = rows[b.dataset.rm]; sendStatement({ party_id: r.party_id, id: r.party_id, name: r.name, phone: r.phone, balance: r.total, is_customer: true }); });
    };
    const load = async () => {
      st.asof = val(v, '#ad'); try { rows = await rpc('report_aging', { p_kind: st.kind, p_asof: st.asof || null }); } catch { v.querySelector('#al').innerHTML = ''; return; } draw();
    };
    v.querySelector('#ad').onchange = load;
    v.querySelector('#apr').onclick = () => {
      const f = x => money(x);
      const tb = `<table style="width:100%;border-collapse:collapse" border="1" cellpadding="4"><tr><th>${T('الاسم', 'Name', 'Nama')}</th>${H4.map(x => `<th>${x}</th>`).join('')}<th>${t('total')}</th></tr>${rows.map(r => `<tr><td>${h(r.name)}</td><td>${f(r.b0)}</td><td>${f(r.b1)}</td><td>${f(r.b2)}</td><td>${f(r.b3)}</td><td><b>${f(r.total)}</b></td></tr>`).join('')}<tr><td><b>${t('total')}</b></td><td>${f(rows.reduce((a, r) => a + Number(r.b0), 0))}</td><td>${f(rows.reduce((a, r) => a + Number(r.b1), 0))}</td><td>${f(rows.reduce((a, r) => a + Number(r.b2), 0))}</td><td>${f(rows.reduce((a, r) => a + Number(r.b3), 0))}</td><td><b>${f(rows.reduce((a, r) => a + Number(r.total), 0))}</b></td></tr></table>`;
      printChoose(`<div style="text-align:center"><b>${h(S.ctx.tenant.name)}</b><br>${t('aging')} — ${st.kind === 'customers' ? T('العملاء', 'Customers', 'Pelanggan') : T('الموردون', 'Suppliers', 'Pembekal')} — ${h(st.asof)}</div><hr>${tb}`, null);
    };
    load();
  }

  /* ---------- سجل الملغيات ---------- */
  async function viewVoids(v) {
    if (!canMoney()) { v.innerHTML = ''; return; }
    const today = new Date().toISOString().slice(0, 10), m1 = today.slice(0, 8) + '01';
    const st = S.voidF || (S.voidF = { from: m1, to: today, kind: 'all' });
    const K = { sale: T('فاتورة بيع', 'Sale invoice', 'Invois jualan'), purchase: T('فاتورة مشتريات', 'Purchase invoice', 'Invois pembelian'), gen_payment: T('سند قبض مولد', 'Generator receipt', 'Resit penjana'), receipt: T('سند قبض', 'Receipt', 'Resit'), voucher: T('سند دفع', 'Payment voucher', 'Baucar bayaran'), expense: T('مصروف', 'Expense', 'Perbelanjaan'), production: T('عملية تصنيع', 'Production run', 'Pengeluaran'), shift: T('إغلاق وردية', 'Shift closing', 'Penutupan syif'), product_off: T('صنف أُوقف', 'Product deactivated', 'Produk dinyahaktif'), party_off: T('حساب أُوقف', 'Account deactivated', 'Akaun dinyahaktif') };
    const SRC = { sale: 'sale', purchase: 'purchase', receipt: 'receipt', voucher: 'payment_voucher' };
    v.innerHTML = `<h2>🚫 ${t('voids')}</h2><div class="mut" style="margin-bottom:8px">${T('كل ما أُلغي أو أُوقف: من أنشأه، ومن ألغاه، ومتى، وما السبب. لا شيء يُحذف نهائياً — الإلغاء يُبقي أثره في الحسابات بقيد عكسي.', 'Everything cancelled or deactivated: who created it, who cancelled it, when and why. Nothing is permanently deleted.', 'Semua yang dibatalkan: siapa, bila dan kenapa. Tiada yang dipadam kekal.')}</div>
     <div class="row"><div><label>${t('from')}</label><input type="date" id="vf" value="${st.from}"></div><div><label>${t('to')}</label><input type="date" id="vt" value="${st.to}"></div></div>
     <div class="row"><select id="vk"><option value="all">${T('كل الأنواع', 'All types', 'Semua jenis')}</option>${Object.keys(K).map(k => `<option value="${k}" ${k === st.kind ? 'selected' : ''}>${K[k]}</option>`).join('')}</select><button class="auto" id="vp">🖨 ${t('print')}</button></div>
     <div id="vl" class="card tw" style="margin-top:10px"><div class="mut">${t('loading')}</div></div>`;
    let rows = [];
    const dtm = x => x ? dt(String(x).slice(0, 10), x) : '—';
    const draw = () => {
      const l = st.kind === 'all' ? rows : rows.filter(r => r.kind === st.kind);
      const cnt = l.length;
      v.querySelector('#vl').innerHTML = cnt ? `<div class="mut" style="margin-bottom:6px">${T('العدد', 'Count', 'Bilangan')}: <b>${cnt}</b></div>` + l.map((r, i) => `<div class="card" style="margin:0 0 8px;padding:10px" ${SRC[r.kind] && r.doc_no != null ? `data-i="${i}" style="cursor:pointer"` : ''}>
        <div class="row" style="flex-wrap:nowrap;justify-content:space-between"><div><b>${K[r.kind] || r.kind}${r.doc_no != null ? ' #' + r.doc_no : ''}</b>${r.party_name ? ' · ' + h(r.party_name) : ''}<div class="mut" style="font-size:13px">${h(r.doc_date || '')}</div></div>${r.amount != null ? `<b style="white-space:nowrap">${money(r.amount)} ${h(cur())}</b>` : ''}</div>
        ${r.reason ? `<div>📝 ${h(r.reason)}</div>` : ''}
        <div class="mut" style="font-size:13px">${r.created_by_name ? T('أنشأه', 'Created by', 'Dicipta oleh') + ': ' + h(r.created_by_name) + ' · ' : ''}${T('ألغاه', 'Cancelled by', 'Dibatalkan oleh')}: <b>${h(r.voided_by_name || '—')}</b> · ${h(dtm(r.voided_at))}</div></div>`).join('') : `<div class="mut">${T('لا توجد ملغيات في هذه الفترة 👌', 'Nothing cancelled in this period 👌', 'Tiada pembatalan 👌')}</div>`;
      v.querySelectorAll('#vl [data-i]').forEach(c => c.onclick = () => { const r = l[c.dataset.i]; openDoc({ doc_no: r.doc_no, source_type: SRC[r.kind] }); });
      v.__list = l;
    };
    const load = async () => {
      st.from = val(v, '#vf'); st.to = val(v, '#vt'); st.kind = val(v, '#vk');
      try { rows = await rpc('report_voids', { p_from: st.from, p_to: st.to }); } catch { v.querySelector('#vl').innerHTML = ''; return; } draw();
    };
    v.querySelector('#vf').onchange = load; v.querySelector('#vt').onchange = load; v.querySelector('#vk').onchange = () => { st.kind = val(v, '#vk'); draw(); };
    v.querySelector('#vp').onclick = () => {
      const l = v.__list || [];
      printChoose(`<div style="text-align:center"><b>${h(S.ctx.tenant.name)}</b><br>${t('voids')} — ${h(st.from)} → ${h(st.to)}</div><hr><table style="width:100%;border-collapse:collapse" border="1" cellpadding="4"><tr><th>${T('النوع', 'Type', 'Jenis')}</th><th>${T('المبلغ', 'Amount', 'Jumlah')}</th><th>${T('السبب', 'Reason', 'Sebab')}</th><th>${T('أنشأه', 'By', 'Oleh')}</th><th>${T('ألغاه', 'Cancelled by', 'Dibatalkan')}</th></tr>${l.map(r => `<tr><td>${K[r.kind] || ''}${r.doc_no != null ? ' #' + r.doc_no : ''}<br>${h(r.doc_date || '')}</td><td>${r.amount != null ? money(r.amount) : ''}</td><td>${h(r.reason || '')}</td><td>${h(r.created_by_name || '')}</td><td>${h(r.voided_by_name || '')}<br>${h(dtm(r.voided_at))}</td></tr>`).join('')}</table>`, null);
    };
    load();
  }

  async function viewRecon(v) {
    if (!canMoney()) { v.innerHTML = ''; return; }
    await loadAccounts(true); const banks = (S.accounts || []).filter(a => a.kind !== 'cash');
    const st = S.reconF || (S.reconF = { acc: '', status: 'pending', from: '', to: '' });
    const L_ = { pending: T('بانتظار المراجعة', 'Pending review', 'Menunggu semakan'), received: T('واصلة', 'Received', 'Diterima'), not_received: T('غير واصلة', 'Not received', 'Tidak diterima') };
    const TY = { sale_payment: T('دفعة فاتورة', 'Invoice payment', 'Bayaran invois'), receipt: T('سند قبض', 'Receipt', 'Resit'), voucher: T('سند دفع', 'Payment voucher', 'Baucar bayaran') };
    v.innerHTML = `<h2>🏦 ${t('recon')}</h2><div class="mut" style="margin-bottom:8px">${T('الدفعات والحوالات المسجلة على حسابات بنكية أو محافظ: راجعها واختر «واصلة» أو «غير واصلة». غير الواصلة تُسجَّل ديناً على صاحبها مع التفاصيل.', 'Payments recorded on bank or wallet accounts: review each and mark it Received or Not received. A not-received transfer is recorded back against its owner with details.', 'Bayaran pada akaun bank atau dompet: semak dan tandakan Diterima atau Tidak diterima. Yang tidak diterima dicatat semula pada pemiliknya dengan butiran.')}</div>
     ${banks.length ? '' : `<div class="card">${T('لا توجد حسابات بنكية أو محافظ. أضفها من صفحة الصناديق.', 'No bank or wallet accounts. Add one from the Cash page.', 'Tiada akaun bank atau dompet. Tambah dari halaman Tunai.')}</div>`}
     <div class="row"><select id="ra"><option value="">${T('كل الحسابات', 'All accounts', 'Semua akaun')}</option>${banks.map(a => `<option value="${a.id}" ${a.id === st.acc ? 'selected' : ''}>${h(a.name)}</option>`).join('')}</select>
      <select id="rs">${['pending', 'received', 'not_received', 'all'].map(k => `<option value="${k}" ${k === st.status ? 'selected' : ''}>${k === 'all' ? T('الكل', 'All', 'Semua') : L_[k]}</option>`).join('')}</select></div>
     <div class="row"><div><label>${t('from')}</label><input type="date" id="rf" value="${st.from}"></div><div><label>${t('to')}</label><input type="date" id="rt" value="${st.to}"></div></div>
     <div id="rl" class="card" style="margin-top:10px;padding:0"><div class="mut" style="padding:10px">${t('loading')}</div></div>`;
    const load = async () => {
      st.acc = val(v, '#ra'); st.status = val(v, '#rs'); st.from = val(v, '#rf'); st.to = val(v, '#rt');
      let rows; try { rows = await rpc('bank_recon_list', { p_account: st.acc || null, p_from: st.from || null, p_to: st.to || null, p_limit: 500 }); } catch { v.querySelector('#rl').innerHTML = `<div class="mut" style="padding:10px">${T('تحتاج هذه الصفحة إنترنت', 'This page needs internet', 'Halaman ini perlukan internet')}</div>`; return; }
      const all = rows; if (st.status !== 'all') rows = rows.filter(r => r.status === st.status);
      const cnt = k => all.filter(r => r.status === k).length;
      const sum = (k, d) => all.filter(r => r.status === k && r.direction === d).reduce((a, r) => a + Number(r.amount), 0);
      v.querySelector('#rl').innerHTML = `<div class="mut" style="padding:8px 10px">${L_.pending}: <b>${cnt('pending')}</b> · ${L_.received}: <b>${cnt('received')}</b> · ${L_.not_received}: <b>${cnt('not_received')}</b>${sum('not_received', 'in') ? ` · ${T('واردة لم تصل', 'Incoming not arrived', 'Masuk belum tiba')}: <b class="bad">${money(sum('not_received', 'in'))}</b>` : ''}</div>
       ${rows.map((r, i) => `<div class="rc" data-i="${i}" style="border-top:1px solid var(--line,#e3e8ee);padding:10px"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><div style="flex:1;min-width:0"><b>${h(TY[r.source_type] || r.source_type)} #${h(r.doc_no)}</b> <span class="tag ${r.status === 'not_received' ? 'bad' : ''}">${h(L_[r.status] || r.status)}</span>
        <div class="mut" style="font-size:13px">${h(dt(r.doc_date, r.created_at))} · ${h(r.account_name)}</div>
        <div>${r.party_id ? partyLink(r.party_id, r.party_name) : h(r.party_name || '')}${r.payer && r.payer !== r.party_name ? ` <small class="mut">(${h(r.payer)})</small>` : ''}</div>${r.note ? `<div class="mut" style="font-size:13px">${h(r.note)}</div>` : ''}</div>
        <b class="${r.direction === 'out' ? 'bad' : ''}" style="white-space:nowrap">${r.direction === 'out' ? '−' : '+'}${money(r.amount)}</b></div>
        <div class="row" style="margin-top:8px">${r.status !== 'received' ? `<button class="auto" data-ok="${i}">✓ ${L_.received}</button>` : ''}${r.status !== 'not_received' ? `<button class="auto bad" data-no="${i}">✗ ${L_.not_received}</button>` : ''}</div></div>`).join('') || `<div class="mut" style="text-align:center;padding:14px">${t('none')}</div>`}`;
      bindLinks(v);
      const mark = async (r, status, note, party) => { try { await rpc('bank_recon_mark', { p_source_type: r.source_type, p_source_id: r.source_id, p_status: status, p_note: note || null, p_party: party || null }); S.parties = null; S.accounts = null; toast('✓ ' + t('saved')); load(); } catch { } };
      v.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => mark(rows[+b.dataset.ok], 'received'));
      v.querySelectorAll('[data-no]').forEach(b => b.onclick = async () => {
        const r = rows[+b.dataset.no]; await loadParties();
        const needParty = !r.party_id;
        const m = modal(`<h2>✗ ${L_.not_received}</h2><div class="mut">${h(TY[r.source_type])} #${h(r.doc_no)} · ${money(r.amount)} ${h(cur())} · ${h(r.account_name)}</div>
         <div class="mut" style="margin:6px 0;font-size:13px">${r.source_type === 'gen_payment' ? T('سيُلغى السند ولا يُسجَّل، ويرجع المبلغ ديناً على المشترك وينقص من رصيد الحساب.', 'The receipt is cancelled (not recorded); the amount returns as a debt on the subscriber and is deducted from the account.', 'Resit dibatalkan; jumlah kembali menjadi hutang pelanggan.') : r.direction === 'in' ? T('سيعود المبلغ ديناً على صاحبه وينقص من رصيد الحساب.', 'The amount returns as a debt on its owner and is deducted from the account balance.', 'Jumlah kembali menjadi hutang pemiliknya dan ditolak dari baki akaun.') : T('سيعود المبلغ ديناً لصاحبه علينا ويزيد رصيد الحساب.', 'The amount returns as owed to him and is added back to the account balance.', 'Jumlah kembali menjadi hutang kita kepadanya dan ditambah ke baki akaun.')}</div>
         ${needParty ? `<label>${T('صاحب الحوالة', 'Owner of the transfer', 'Pemilik pindahan')}</label><select id="pp"><option value="">—</option>${S.parties.map(p => `<option value="${p.party_id}">${h(p.name)}</option>`).join('')}</select>` : ''}
         <label>${t('note')}</label><input id="nt" value="${h(T('حوالة غير واصلة', 'Transfer did not arrive', 'Pindahan tidak tiba'))}" maxlength="200">
         <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
        m.querySelector('#cx').onclick = () => m.remove();
        m.querySelector('#sv').onclick = async () => { const pa = needParty ? val(m, '#pp') : null; if (needParty && !pa) return toast(T('اختر صاحب الحوالة', 'Choose the owner', 'Pilih pemilik'), true); m.remove(); await mark(r, 'not_received', val(m, '#nt').trim(), pa); };
      });
    };
    ['#ra', '#rs', '#rf', '#rt'].forEach(s => v.querySelector(s).onchange = load); load();
  }

  /* ---------- الاستشارة المالية المجانية ---------- */
  const pick = (o) => (o && (o[LANG] || o.ar || o.en || o.ms)) || '';
  const fmtBody = s => h(s).replace(/\n/g, '<br>');
  async function viewAdvice(v) {
    v.innerHTML = `<h2>💡 ${t('advice')}</h2><div class="mut">${t('loading')}</div>`;
    let c; try { c = await rpc('get_advice'); } catch { v.innerHTML = `<h2>💡 ${t('advice')}</h2><div class="card mut">${T('تحتاج هذه الصفحة إنترنت', 'This page needs internet', 'Halaman ini perlukan internet')}</div>`; return; }
    const items = (c && c.items) || [];
    v.innerHTML = `<h2>💡 ${t('advice')}</h2><div class="mut" style="margin-bottom:8px">${T('نصائح مالية ومحاسبية مجانية دائمة لأصحاب المحال.', 'Free, permanent financial and accounting tips for shop owners.', 'Petua kewangan dan perakaunan percuma untuk pemilik kedai.')}</div>
     ${items.length ? `<input id="as" placeholder="${t('search')}">` : ''}<div id="al"></div>`;
    const draw = () => {
      const s = (v.querySelector('#as')?.value || '').toLowerCase();
      const list = items.filter(it => !s || (pick(it.title) + ' ' + pick(it.body)).toLowerCase().includes(s));
      v.querySelector('#al').innerHTML = list.map((it, i) => `<details class="card adv" ${list.length === 1 || i === 0 && !s ? 'open' : ''}><summary><b>${h(pick(it.title))}</b></summary><div style="margin-top:8px;line-height:1.8">${fmtBody(pick(it.body))}</div></details>`).join('') || `<div class="card mut" style="text-align:center">${T('لا توجد مواضيع بعد.', 'No topics yet.', 'Belum ada topik.')}</div>`;
    };
    const as = v.querySelector('#as'); if (as) as.oninput = draw; draw();
  }
  async function adviceEdit(el) {
    let c; try { c = await rpc('get_advice'); } catch { el.innerHTML = '<div class="card mut">—</div>'; return; }
    const items = ((c && c.items) || []).map(it => ({ title: { ar: '', en: '', ms: '', ...(it.title || {}) }, body: { ar: '', en: '', ms: '', ...(it.body || {}) } }));
    const draw = () => {
      el.innerHTML = `<div class="card"><h3>💡 ${T('الاستشارة المالية المجانية', 'Free financial advice', 'Nasihat kewangan percuma')}</h3><div class="mut" style="font-size:13px">${T('اكتب كل موضوع بالعربية والإنجليزية والملايوية (ما تتركه فارغاً يظهر بالعربية). يراها كل المشتركين في صفحة «استشارة مالية».', 'Write each topic in Arabic, English and Malay (an empty language falls back to Arabic). All subscribers see it on the Financial advice page.', 'Tulis setiap topik dalam Arab, Inggeris dan Melayu. Semua pelanggan melihatnya.')}</div>
       <div class="row" style="margin-top:8px"><button class="pri auto" id="ad">+ ${T('موضوع جديد', 'New topic', 'Topik baharu')}</button><button class="gold auto" id="sv">${t('save')}</button></div></div>
       ${items.map((it, i) => `<div class="card" data-i="${i}"><div class="row" style="flex-wrap:nowrap"><b style="flex:1">#${i + 1}</b><button class="auto" data-up="${i}">↑</button><button class="auto" data-dn="${i}">↓</button><button class="auto bad" data-rm="${i}">✕</button></div>
        ${['ar', 'en', 'ms'].map(l => `<label>${l === 'ar' ? 'العربية' : l === 'en' ? 'English' : 'Melayu'} — ${T('العنوان', 'Title', 'Tajuk')}</label><input data-f="title.${l}" value="${h(it.title[l])}" maxlength="200" dir="${l === 'ar' ? 'rtl' : 'ltr'}"><textarea data-f="body.${l}" rows="4" dir="${l === 'ar' ? 'rtl' : 'ltr'}" style="width:100%">${h(it.body[l])}</textarea>`).join('')}</div>`).join('')}`;
      const sync = () => el.querySelectorAll('[data-f]').forEach(inp => { const card = inp.closest('[data-i]'); const [k, l] = inp.dataset.f.split('.'); items[+card.dataset.i][k][l] = inp.value; });
      el.querySelector('#ad').onclick = () => { sync(); items.push({ title: { ar: '', en: '', ms: '' }, body: { ar: '', en: '', ms: '' } }); draw(); };
      el.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { sync(); items.splice(+b.dataset.rm, 1); draw(); });
      el.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { sync(); const i = +b.dataset.up; if (i > 0) { [items[i - 1], items[i]] = [items[i], items[i - 1]]; draw(); } });
      el.querySelectorAll('[data-dn]').forEach(b => b.onclick = () => { sync(); const i = +b.dataset.dn; if (i < items.length - 1) { [items[i + 1], items[i]] = [items[i], items[i + 1]]; draw(); } });
      el.querySelector('#sv').onclick = async () => { sync(); const clean = items.filter(it => Object.values(it.title).some(x => x.trim()) || Object.values(it.body).some(x => x.trim())); try { await rpc('save_advice', { p_content: { items: clean } }); toast('✓ ' + t('saved')); items.length = 0; items.push(...clean); draw(); } catch { } };
    };
    draw();
  }

  /* ---------- التحديثات: ما الجديد + شريط تحديث ---------- */
  const NEWS = () => [
    T('الفروع صارت كاملة: لكل فرع صناديقه ومصاريفه وتقريره، وكل مصروف يسألك «على من يُحمَّل؟» (فرع، عدة فروع بتقسيم، أو الشركة ككل)، وكل صندوق تحدد لمن يتبع. والتطبيق لا يتعلّق في وضع «بدون إنترنت» خطأً، وعمليات أكثر تُحفظ بدون نت.', 'Branches are now complete: each has its own cash, expenses and report; every expense asks who bears it (a branch, a split, or the whole company); each account has an owner. The app no longer gets stuck “offline”, and more actions save offline.', 'Cawangan kini lengkap.'),
    T('جديد: «عروض الأسعار» (زر في سلة البيع وتحويل لفاتورة بنقرة)، و«الأقساط» بجدول وتذكير واتساب، و«الفروع» مع تحويل المخزون بين الفروع. كلها اختيارية ولا تغيّر شغلك الحالي.', 'New: Quotations (button in the cart, one-tap convert to invoice), Installments with schedule and WhatsApp reminder, and Branches with stock transfers. All optional; your current work is unchanged.', 'Baharu: Sebut harga, Ansuran dan Cawangan dengan pindahan stok. Semua pilihan.'),
    T('جديد: «سجل الملغيات» — كل ما أُلغي أو أُوقف (فواتير، سندات، مصاريف، أصناف...) مع من أنشأه ومن ألغاه ومتى والسبب.', 'New: "Cancelled log" — everything cancelled or deactivated, with who created it, who cancelled it, when and why.', 'Baharu: "Log pembatalan" — siapa, bila dan kenapa.'),
    T('شريط «بدون إنترنت» صار كبسولة صغيرة هادئة لا تغطي القائمة؛ البرنامج يكمل عمله ويرسل لاحقاً.', 'The offline notice is now a small quiet pill that never covers the menu; the app keeps working and syncs later.', 'Notis luar talian kini kecil dan tidak menutup menu.'),
    T('جديد: «أعمار الديون» — ترى كم مضى على كل دين (عملاء وموردين) وترسل تذكيراً بنقرة.', 'New: "Debt aging" — see how old each debt is (customers & suppliers) and send a reminder in one tap.', 'Baharu: "Umur hutang" — lihat tempoh setiap hutang dan hantar peringatan.'),
    T('جديد: إغلاق اليوم صار لكل كاشير: استلمتُ / لسه بالصندوق / سجّله عليه / استلمتُ مبلغاً / سجّل العجز مصروفاً — بقيود محاسبية صحيحة.', 'New: daily close is per cashier: received / still in drawer / record on him / received an amount / shortage as expense — with correct entries.', 'Baharu: penutupan harian mengikut juruwang dengan catatan akaun yang betul.'),
    T('شريط الجوال السفلي أخف: 4 أيقونات + «المزيد»، وأيقونة التطبيق صارت بشعار أَبْصِر، واقتراح تثبيت التطبيق لكل زائر.', 'Lighter mobile bottom bar: 4 icons + "More"; the app icon now shows the Absir logo; install suggestion for every visitor.', 'Bar bawah mudah alih lebih ringkas, ikon aplikasi kini berlogo, dan cadangan pemasangan.'),
    T('الضغط على فاتورة داخل كشف الحساب يفتح تفاصيلها، والضغط على اسم العميل أو المورد يفتح حسابه. تنقّل سهل بين الكشوفات والفواتير.', 'Tap an invoice in a statement to see its details, and tap a customer/supplier name to open the account.', 'Tekan invois dalam penyata untuk melihat butiran, dan tekan nama pelanggan/pembekal untuk membuka akaun.'),
    T('طباعة عادية A4 أو حرارية 80 أو 58 ملم للفواتير وكشوفات الحساب، وكل واحدة منسّقة لحجمها.', 'Normal A4 or thermal 80/58 mm printing for invoices and statements, each laid out for its size.', 'Cetakan A4 biasa atau terma 80/58 mm untuk invois dan penyata, disusun ikut saiz.'),
    T('صفحة جديدة «مطابقة البنوك»: راجع الحوالات واختر واصلة أو غير واصلة؛ غير الواصلة تعود ديناً على صاحبها مع التفاصيل.', 'New "Bank reconciliation" page: review transfers and mark received or not; not-received ones return as a debt on the owner with details.', 'Halaman baharu "Penyesuaian bank": semak pindahan dan tandakan diterima atau tidak; yang tidak diterima kembali sebagai hutang pemilik.'),
    T('صفحة «استشارة مالية» مجانية دائمة بنصائح للمحال.', 'A permanent free "Financial advice" page with tips for shops.', 'Halaman "Nasihat kewangan" percuma dengan petua untuk kedai.'),
    T('تأكيد البريد الإلكتروني برمز من 6 أرقام عند إنشاء حساب جديد لحماية المنصة من الحسابات العشوائية.', 'New accounts now confirm their email with a 6-digit code, to keep random accounts out.', 'Akaun baharu kini mengesahkan e-mel dengan kod 6 digit untuk mengelakkan akaun rawak.'),
    T('«نسيت كلمة السر؟» في شاشة الدخول: رمز يصلك على البريد لتعيين كلمة سر جديدة.', '"Forgot password?" on the login screen: a code sent to your email lets you set a new password.', '"Lupa kata laluan?" pada skrin log masuk: kod dihantar ke e-mel untuk menetapkan kata laluan baharu.'),
    T('دور «سائق توصيل»: يرى طلبات التوصيل بكل تفاصيلها ويؤكد التسليم.', 'New "Delivery driver" role: sees delivery orders with all details and confirms delivery.', 'Peranan "Pemandu penghantaran": melihat pesanan penghantaran dan mengesahkan.'),
    T('«حذف الحساب» من الإعدادات: طلب تراجعه الإدارة، ثم أرشفة 4 أشهر، ثم نصوص فقط، ثم مسح بعد سنة.', '"Delete account" in Settings: a request reviewed by management, then 4 months archive, then text only, then purge after a year.', '"Padam akaun" dalam Tetapan: arkib 4 bulan, teks sahaja, kemudian padam selepas setahun.'),
    T('الطباعة: صار اسم أَبْصِر صغيراً بدل شعار البرنامج.', 'Printing: the small Absir name replaces the program logo.', 'Cetakan: nama Absir kecil menggantikan logo program.'),
    T('تنبيه عند صدور تحديث جديد مع قائمة بالميزات.', 'A notice when a new update is available, with the list of new features.', 'Pemberitahuan apabila kemas kini baharu tersedia, dengan senarai ciri.')
  ];
  function whatsNew() {
    let seen = null; try { seen = localStorage.getItem('absir_seen_ver'); } catch { }
    const set = () => { try { localStorage.setItem('absir_seen_ver', String(APP_VER)); } catch { } };
    set(); return;   // تم إيقاف نافذة «ما الجديد» بطلب المالك
    if (seen === null) return set();
    if (Number(seen) >= APP_VER) return;
    const m = modal(`<h2>🎉 ${T('تم تحديث البرنامج', 'The app was updated', 'Aplikasi telah dikemas kini')}</h2><div class="mut">${T('الميزات الجديدة:', 'What is new:', 'Ciri baharu:')}</div>
     <ul style="padding-inline-start:20px;line-height:1.8">${NEWS().map(x => `<li>${h(x)}</li>`).join('')}</ul><button class="pri" id="ok" style="margin-top:10px">${T('حسناً', 'OK', 'OK')}</button>`);
    m.querySelector('#ok').onclick = () => { set(); m.remove(); };
  }
  let updShown = false;
  function updateReady() {
    if (updShown) return; updShown = true;
    const b = document.createElement('div'); b.className = 'banner'; b.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;justify-content:center;gap:10px';
    b.innerHTML = `<span>🔄 ${T('يوجد تحديث جديد للبرنامج', 'A new update is available', 'Kemas kini baharu tersedia')}</span><button id="u1" class="pri auto">${T('تحديث الآن', 'Update now', 'Kemas kini')}</button><button id="u2" class="auto">${T('لاحقاً', 'Later', 'Nanti')}</button>`;
    document.body.appendChild(b);
    b.querySelector('#u1').onclick = () => location.reload(); b.querySelector('#u2').onclick = () => b.remove();
  }
  function watchUpdates() {
    if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return;
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) updateReady(); });
    const chk = () => navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => { });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) chk(); }); setInterval(chk, 3600000);
  }
  let _wn = false;
  function afterRender() { if (_wn || !S.ctx || S.ctx.support_session) return; _wn = true; try { whatsNew(); } catch { } }
  try { watchUpdates(); } catch { }


  /* ================= v30: ديلفري، وكلاء المبيعات، حذف الحساب ================= */
  Object.assign(TX.ar, { deliv: 'التوصيل', cashbox: 'الصندوق', agent: 'لوحة الوكيل', role_delivery: 'سائق توصيل', role_sales_agent: 'وكيل مبيعات', r_delivery: 'سائق توصيل — يرى طلبات التوصيل وتفاصيلها فقط ويؤكد التسليم' });
  Object.assign(TX.en, { deliv: 'Delivery', cashbox: 'Cash box', agent: 'Agent panel', role_delivery: 'Delivery driver', role_sales_agent: 'Sales agent', r_delivery: 'Delivery driver — sees delivery orders and their details only and confirms delivery' });
  Object.assign(TX.ms, { deliv: 'Penghantaran', cashbox: 'Tabung', agent: 'Panel ejen', role_delivery: 'Pemandu penghantaran', role_sales_agent: 'Ejen jualan', r_delivery: 'Pemandu penghantaran — hanya melihat pesanan penghantaran dan mengesahkan penghantaran' });
  const num = x => (Number(x) || 0).toFixed(2);

  /* ---------- الديلفري ---------- */
  async function viewDelivery(v) {
    const st = S.delF || (S.delF = 'open'); const canRevert = role() !== 'delivery';
    const L_ = { pending: T('بانتظار الاستلام', 'Waiting pickup', 'Menunggu ambil'), out: T('في الطريق', 'On the way', 'Dalam perjalanan'), delivered: T('تم التسليم', 'Delivered', 'Dihantar') };
    let rows = [];
    const logView = async () => {
      const f = S.delLog || (S.delLog = { from: new Date(Date.now() - 6 * 864e5).toLocaleDateString('en-CA'), to: new Date().toLocaleDateString('en-CA'), st: '' });
      const box = v.querySelector('#dl'); box.innerHTML = `<div class="mut">${t('loading')}</div>`; let r = [];
      try { r = await rpc('delivery_history', { p_from: f.from, p_to: f.to, p_status: f.st || null }); } catch { box.innerHTML = `<div class="card mut">${T('تحتاج هذه الصفحة إنترنت', 'This page needs internet', 'Halaman ini perlukan internet')}</div>`; return; }
      const L2 = { pending: T('بانتظار الاستلام', 'Waiting pickup'), out: T('في الطريق', 'On the way'), delivered: T('تم التسليم', 'Delivered') };
      const tm = x => x ? dt(String(x).slice(0, 10), x) : '—'; const sum = r.reduce((a, x) => a + (x.status === 'delivered' ? 1 : 0), 0);
      box.innerHTML = `<div class="row" style="flex-wrap:wrap;align-items:flex-end"><div><label>${T('من', 'From')}</label><input type="date" id="lf" value="${f.from}"></div><div><label>${T('إلى', 'To')}</label><input type="date" id="lt" value="${f.to}"></div>
        <div><label>${T('الحالة', 'Status')}</label><select id="ls"><option value="">${T('الكل', 'All')}</option>${Object.entries(L2).map(([k, x]) => `<option value="${k}" ${f.st === k ? 'selected' : ''}>${x}</option>`).join('')}</select></div><button class="auto" id="lx">⬇ CSV</button></div>
        <div class="mut" style="margin:8px 0">${r.length} ${T('توصيلة', 'deliveries')} · ${sum} ${T('مسلَّمة', 'delivered')}</div>
        <div class="card tw"><table><tr><th>#</th><th>${T('وقت الطلب', 'Ordered')}</th><th>${T('الزبون', 'Customer')}</th><th>${T('المكان', 'Place')}</th><th>${T('المبلغ', 'Total')}</th><th>${T('الاستلام (من/متى)', 'Picked up (who/when)')}</th><th>${T('التسليم (من/متى)', 'Delivered (who/when)')}</th><th>${T('المدة', 'Time')}</th><th>${T('الحالة', 'Status')}</th></tr>
        ${r.map(x => { const mp = x.geo_lat != null ? `https://www.google.com/maps?q=${x.geo_lat},${x.geo_lng}` : ''; return `<tr><td>${h(x.invoice_no)}</td><td>${h(tm(x.ordered_at))}</td><td>${h(x.customer || '')}<br><small class="mut">${h(x.phone || '')}</small></td><td>${h(x.address || '—')}${mp ? ` <a class="lk" target="_blank" rel="noopener" href="${h(mp)}">📍</a>` : ''}</td><td>${money(x.total)}${Number(x.due_amount) > 0 ? `<br><small class="bad">${T('للتحصيل', 'Due')} ${money(x.due_amount)}</small>` : ''}</td>
          <td>${x.taken_at ? `${h(x.taken_by || '')}<br><small class="mut">${h(tm(x.taken_at))}</small>` : '—'}</td><td>${x.delivered_at ? `${h(x.delivered_by || '')}<br><small class="mut">${h(tm(x.delivered_at))}</small>` : '—'}</td><td>${x.minutes != null ? x.minutes + ' ' + T('د', 'min') : ''}</td><td>${h(L2[x.status])}</td></tr>`; }).join('') || `<tr><td colspan="9" class="mut">${t('none')}</td></tr>`}</table></div>`;
      const chg = () => { f.from = val(box, '#lf') || f.from; f.to = val(box, '#lt') || f.to; f.st = val(box, '#ls'); logView(); };
      ['#lf', '#lt', '#ls'].forEach(s => box.querySelector(s).onchange = chg);
      box.querySelector('#lx').onclick = () => { const esc = z => '"' + String(z ?? '').replace(/"/g, '""') + '"'; const head = ['no', 'ordered_at', 'customer', 'phone', 'address', 'lat', 'lng', 'total', 'due', 'taken_by', 'taken_at', 'delivered_by', 'delivered_at', 'minutes', 'status'];
        const csv = '\ufeff' + head.join(',') + '\n' + r.map(x => [x.invoice_no, x.ordered_at, x.customer, x.phone, x.address, x.geo_lat, x.geo_lng, x.total, x.due_amount, x.taken_by, x.taken_at, x.delivered_by, x.delivered_at, x.minutes, x.status].map(esc).join(',')).join('\n');
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'deliveries-' + f.from + '_' + f.to + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
    };
    const load = async () => {
      if (st === 'log') return logView();
      try { rows = await rpc('delivery_orders', { p_days: 2 }); } catch { v.querySelector('#dl').innerHTML = `<div class="card mut">${T('تحتاج هذه الصفحة إنترنت', 'This page needs internet', 'Halaman ini perlukan internet')}</div>`; return; }
      draw();
    };
    const draw = () => {
      const list = rows.filter(r => st === 'all' || (st === 'open' ? r.status !== 'delivered' : r.status === 'delivered'));
      v.querySelector('#dl').innerHTML = list.map(r => {
        const map = r.geo_lat != null && r.geo_lng != null ? `https://www.google.com/maps?q=${r.geo_lat},${r.geo_lng}` : (r.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.address)}` : '');
        return `<div class="card" data-id="${h(r.invoice_id)}"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><div style="flex:1;min-width:0"><b>#${h(r.invoice_no)}</b> <span class="tag ${r.status === 'delivered' ? 'ok' : r.status === 'out' ? '' : 'bad'}">${h(L_[r.status])}</span>
          <div class="mut" style="font-size:13px">${h(dt(r.invoice_date, r.created_at))}</div></div><b style="white-space:nowrap">${money(r.total)} ${h(cur())}</b></div>
         <div style="margin-top:8px"><b>${h(r.customer || T('زبون', 'Customer', 'Pelanggan'))}</b>${r.phone ? ` · <a class="lk" href="tel:${h(r.phone)}" dir="ltr">${h(r.phone)}</a> · <a class="lk" target="_blank" rel="noopener" href="${waLink(r.phone, '')}">WhatsApp</a>` : ''}</div>
         ${r.address ? `<div style="margin-top:4px">📍 ${h(r.address)}${map ? ` · <a class="lk" target="_blank" rel="noopener" href="${h(map)}">${T('الخريطة', 'Map', 'Peta')}</a>` : ''}</div>` : map ? `<div style="margin-top:4px">📍 <a class="lk" target="_blank" rel="noopener" href="${h(map)}">${T('الخريطة', 'Map', 'Peta')}</a></div>` : ''}
         <ul style="margin:8px 0;padding-inline-start:20px">${(r.lines || []).map(l => `<li>${+l.qty} ${h(l.unit || '')} × ${h(l.name)}${l.note ? ` <small class="mut">(${h(l.note)})</small>` : ''}</li>`).join('')}</ul>
         <div class="row" style="align-items:center"><div class="mut">${T('مدفوع', 'Paid', 'Dibayar')}: ${money(r.paid_amount)}</div>${Number(r.due_amount) > 0 ? `<div><b class="bad">${T('للتحصيل', 'To collect', 'Untuk kutip')}: ${money(r.due_amount)} ${h(cur())}</b></div>` : `<div class="mut">${T('مدفوع بالكامل', 'Fully paid', 'Dibayar penuh')}</div>`}</div>
         <div class="row" style="margin-top:8px">${r.status === 'pending' ? `<button class="pri" data-s="out">🚚 ${T('استلمت الطلب', 'I took the order', 'Saya ambil pesanan')}</button>` : ''}${r.status !== 'delivered' ? `<button class="${r.status === 'out' ? 'pri' : ''}" data-s="delivered">✅ ${T('تم التسليم', 'Delivered', 'Dihantar')}</button>` : ''}${r.status !== 'pending' && canRevert ? `<button class="auto" data-s="pending">↩ ${T('إعادة للانتظار', 'Reset', 'Set semula')}</button>` : ''}</div></div>`;
      }).join('') || `<div class="card mut" style="text-align:center">${T('لا توجد طلبات توصيل.', 'No delivery orders.', 'Tiada pesanan penghantaran.')}</div>`;
      v.querySelectorAll('#dl [data-s]').forEach(b => b.onclick = async () => { const id = b.closest('[data-id]').dataset.id; try { await rpc('delivery_set', { p_invoice: id, p_status: b.dataset.s }); toast('✓'); load(); } catch { } });
    };
    v.innerHTML = `<h2>🚚 ${t('deliv')}</h2><div class="row" style="margin-bottom:8px">${[['open', T('قيد التوصيل', 'Open', 'Terbuka')], ['done', T('تم تسليمها', 'Delivered', 'Dihantar')], ['all', T('الكل', 'All', 'Semua')], ['log', '📜 ' + T('سجل التوصيلات', 'Delivery log', 'Log penghantaran')]].map(x => `<button data-f="${x[0]}" class="auto ${x[0] === st ? 'pri' : ''}">${x[1]}</button>`).join('')}<button class="auto" id="rf">🔄</button></div><div id="dl"><div class="mut">${t('loading')}</div></div>`;
    v.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { S.delF = b.dataset.f; viewDelivery(v); });
    v.querySelector('#rf').onclick = load; await load();
    const iv = setInterval(() => { if (!document.body.contains(v) || S.route !== 'deliv') return clearInterval(iv); if (!document.hidden) load(); }, 60000);
  }

  /* ---------- لوحة وكيل المبيعات ---------- */
  async function viewAgent(v) {
    if (S.ctx && S.ctx.role === 'agent_manager') return viewManager(v);
    if (S.ctx && S.ctx.role === 'cashbox_manager') return viewCashbox(v);
    v.innerHTML = `<h2>🤝 ${t('agent')}</h2><div class="mut">${t('loading')}</div>`;
    let d, cur_ = ''; try { d = await rpc('agent_dashboard'); } catch { v.innerHTML = `<h2>🤝 ${t('agent')}</h2><div class="card mut">${T('تحتاج هذه الصفحة إنترنت', 'This page needs internet', 'Halaman ini perlukan internet')}</div>`; return; }
    try { const r = await sb.from('platform_settings').select('price_currency').single(); cur_ = (r.data && r.data.price_currency) || ''; } catch { }
    d = d || {}; const a = d.agent || {}, b = d.balance || {}, c = d.counts || {}; const ST = { trial: T('تجريبي', 'Trial', 'Percubaan'), official: T('مشترك رسمي', 'Official', 'Rasmi'), ended: T('انتهت التجربة', 'Trial ended', 'Percubaan tamat') };
    const rate = a.commission_type === 'percent' ? a.commission_value + '%' : num(a.commission_value) + ' ' + cur_;
    const link = location.origin + '/?ref=' + encodeURIComponent(a.code || '');
    const msg = T(`جرّب برنامج أَبْصِر للمحاسبة والكاشير والمخزون. سجّل من هذا الرابط: ${link}`, `Try Absir accounting, POS and inventory. Sign up from this link: ${link}`, `Cuba Absir untuk perakaunan, POS dan stok. Daftar melalui pautan ini: ${link}`);
    const stat = (n, l) => `<div class="stat"><div style="flex:1"><span>${h(l)}</span><b>${n}</b></div></div>`;
    v.innerHTML = `<div class="hero"><h2>🤝 ${h(a.name)}</h2><div style="margin:2px 0 6px"><a class="lk" href="learn.html#agent" target="_blank" rel="noopener" style="color:#fff;font-weight:700">📘 ${T('الدليل التعليمي', 'Guide', 'Panduan')}</a></div><small>${T('رمزك', 'Your code', 'Kod anda')}</small><div class="total" dir="ltr" style="color:#fff;letter-spacing:2px">${h(a.code)}</div>
      <small>${T('رابطك الخاص: من يسجّل منه يُربط بك تلقائياً', 'Your link: whoever signs up from it is linked to you automatically', 'Pautan anda: pendaftar dipautkan secara automatik')}</small><div dir="ltr" style="font-size:.85rem;word-break:break-all;color:#fff">${h(link)}</div>
      <div class="row" style="margin-top:8px"><button class="gold auto" id="cp">${T('نسخ رسالة الدعوة (مع رابطك)', 'Copy invite message (with your link)', 'Salin mesej jemputan')}</button><a class="auto" target="_blank" rel="noopener" href="${waLink('', msg)}"><button class="auto">WhatsApp</button></a></div></div>
     <div class="mut" style="margin:8px 0">${T('حصتك', 'Your share', 'Bahagian anda')}: <b>${h(rate)}</b> ${T('من كل اشتراك رسمي', 'of each official subscription', 'daripada setiap langganan rasmi')}${a.on_renewals ? '' : ' (' + T('الاشتراك الأول فقط', 'first subscription only', 'langganan pertama sahaja') + ')'} · ${T('تُصبح متاحة للسحب بعد', 'Available to withdraw after', 'Boleh dikeluarkan selepas')} ${a.payout_after_days} ${t('days')}</div>
     <div class="grid">${stat(c.total, T('عدد من جلبتهم', 'Shops you brought', 'Kedai dibawa'))}${stat(c.trial, T('تجريبي', 'Trial', 'Percubaan'))}${stat(c.official, T('مشترك رسمي', 'Official', 'Rasmi'))}${stat(c.ended, T('انتهت تجربته', 'Trial ended', 'Percubaan tamat'))}</div>
     <h3>${T('حصتك', 'Your earnings', 'Pendapatan anda')} ${cur_ ? '(' + h(cur_) + ')' : ''}</h3>
     <div class="grid">${stat(num(b.earned), T('إجمالي الحصة', 'Total earned', 'Jumlah'))}${stat(num(b.available), T('متاح للسحب الآن', 'Available now', 'Boleh dikeluarkan'))}${stat(num(b.waiting), T('بانتظار انتهاء المدة', 'Waiting period', 'Dalam tempoh tunggu'))}${stat(num(b.paid), T('حُوِّل لك', 'Paid to you', 'Dibayar'))}</div>
     <div class="card" style="margin-top:10px">${b.pending > 0 ? `<div>${T('طلب سحب قيد المراجعة', 'Withdrawal request pending', 'Permintaan sedang disemak')}: <b>${num(b.pending)}</b></div>` : `<label>${T('اطلب تحويل حصتك', 'Request a payout', 'Minta pembayaran')}</label><div class="row"><input id="am" type="number" min="0" step="any" inputmode="decimal" value="${b.available > 0 ? num(b.available) : ''}" ${b.available > 0 ? '' : 'disabled'}><button class="pri auto" id="rq" ${b.available > 0 ? '' : 'disabled'}>${T('طلب سحب', 'Request payout', 'Minta bayaran')}</button></div>`}</div>
     <h3>${T('مشتركوك', 'Your shops', 'Kedai anda')}</h3><div class="card tw"><table><tr><th>${t('name')}</th><th>${t('date')}</th><th>${t('status')}</th><th>${T('الحصة', 'Share', 'Bahagian')}</th></tr>
      ${(d.shops || []).map(s => `<tr><td>${h(s.name)}</td><td>${h(dtm(s.created_at))}</td><td><span class="tag ${s.state === 'official' ? 'ok' : s.state === 'ended' ? 'bad' : ''}">${h(ST[s.state])}</span>${s.state === 'trial' && s.trial_ends ? `<br><small class="mut">${h(s.trial_ends)}</small>` : ''}</td><td>${s.commission > 0 ? num(s.commission) : '—'}</td></tr>`).join('') || `<tr><td colspan="4" class="mut" style="text-align:center">${t('none')}</td></tr>`}</table></div>
     <h3>${T('سجل الحصص', 'Earnings log', 'Log pendapatan')}</h3><div class="card tw"><table><tr><th>${t('date')}</th><th>${T('المشترك', 'Shop', 'Kedai')}</th><th>${t('amount')}</th><th>${t('status')}</th></tr>
      ${(d.commissions || []).map(x => `<tr><td>${h(dtm(x.earned_at))}</td><td>${h(x.tenant)}</td><td>${num(x.amount)}<br><small class="mut">${h(x.rate)}</small></td><td>${x.status === 'void' ? `<span class="tag bad">${t('void_s')}</span>` : new Date(x.available_at) <= new Date() ? `<span class="tag ok">${T('متاحة', 'Available', 'Ada')}</span>` : `<small class="mut">${T('تتاح', 'Available', 'Ada')} ${h((x.available_at || '').slice(0, 10))}</small>`}</td></tr>`).join('') || `<tr><td colspan="4" class="mut" style="text-align:center">${t('none')}</td></tr>`}</table></div>
     ${(d.payouts || []).length ? `<h3>${T('طلبات السحب', 'Payout requests', 'Permintaan bayaran')}</h3><div class="card tw"><table><tr><th>${t('date')}</th><th>${t('amount')}</th><th>${t('status')}</th></tr>${(d.payouts || []).map(x => `<tr><td>${h(dtm(x.requested_at))}</td><td>${num(x.amount)}</td><td><span class="tag ${x.status === 'approved' ? 'ok' : x.status === 'rejected' ? 'bad' : ''}">${h({ requested: T('قيد المراجعة', 'Pending', 'Menunggu'), approved: ((d.payout_state || {})[x.id] || {}).s === 'paid' ? T('تم الصرف', 'Paid out', 'Dibayar') : ((d.payout_state || {})[x.id] || {}).s === 'wait' ? T('تمت الموافقة — بانتظار الصرف', 'Approved — awaiting payout', 'Diluluskan — menunggu bayaran') : T('تم التحويل', 'Paid', 'Dibayar'), rejected: T('مرفوض', 'Rejected', 'Ditolak') }[x.status])}</span>${x.review_note ? `<br><small class="mut">${h(x.review_note)}</small>` : ''}</td></tr>`).join('')}</table></div>` : ''}`;
    v.querySelector('#cp').onclick = () => { try { navigator.clipboard.writeText(msg); toast(t('copied')); } catch { } };
    const rq = v.querySelector('#rq'); if (rq) rq.onclick = async () => { const amt = Number(val(v, '#am')); if (!(amt > 0)) return; try { await rpc('agent_request_payout', { p_amount: amt }); toast('✓ ' + T('أُرسل طلب السحب', 'Request sent', 'Permintaan dihantar')); viewAgent(v); } catch { } };
  }

  /* ---------- إدارة الوكلاء (لوحة المنصة) ---------- */
  async function adminAgents(tab) {
    const rows = await rpc('list_sales_agents'); const sup = S.ctx.role === 'super_admin'; let scp = {}, mgrs = [], mmap = {}, fomap = {}; if (sup) { try { fomap = (await rpc('agents_full_only_map')) || {}; } catch { } try { scp = (await rpc('admin_list_country_scopes')) || {}; } catch { } try { mgrs = (await rpc('list_agent_managers')) || []; mmap = (await rpc('admin_agent_manager_map')) || {}; } catch { } }
    tab.innerHTML = `<div class="card"><div class="row">${sup ? `<button class="pri auto" id="aa">+ ${T('إضافة وكيل', 'Add agent', 'Tambah ejen')}</button>` : ''}</div>
      <div class="tw" style="margin-top:8px"><table><tr><th>${t('name')}</th><th>${T('الرمز', 'Code', 'Kod')}</th><th>${T('الدولة', 'Country', 'Negara')}</th><th>${T('الحصة', 'Share', 'Bahagian')}</th><th>${T('مشتركون', 'Shops', 'Kedai')}</th><th>${T('رصيده', 'Owed', 'Baki')}</th><th></th></tr>
      ${rows.map(r => `<tr><td>${h(r.full_name)}${r.is_active ? '' : ` <span class="tag bad">${T('موقوف', 'Inactive', 'Tidak aktif')}</span>`}<br><small class="mut" dir="ltr">${h(r.email)}</small></td><td dir="ltr"><b>${h(r.code)}</b></td><td>${h(r.country || '')}</td><td>${r.commission_type === 'percent' ? r.commission_value + '%' : num(r.commission_value)}<br><small class="mut">${r.payout_after_days} ${t('days')}${r.on_renewals ? ' · ' + T('يشمل التجديد', 'incl. renewals', 'termasuk pembaharuan') : ''}</small></td>
       <td>${r.shops}<br><small class="mut">${T('تجريبي', 'trial', 'percubaan')} ${r.trial} · ${T('رسمي', 'official', 'rasmi')} ${r.official}</small></td><td>${num(Number(r.earned) - Number(r.paid))}${Number(r.pending) > 0 ? `<br><small class="bad">${T('طلب سحب', 'payout req.', 'minta')} ${num(r.pending)}</small>` : ''}</td>
       <td style="white-space:nowrap"><button class="auto" data-v="${h(r.user_id)}">👁</button>${sup ? `<button class="auto" data-e="${h(r.user_id)}">✏️</button><button class="auto" data-ctr="${h(r.user_id)}" title="${T('الدول', 'Countries', 'Negara')}">🌍</button>` : ''}<br>${sup ? AD.scopeTag(scp[r.user_id]) : ''}</td></tr>`).join('') || `<tr><td colspan="7" class="mut" style="text-align:center">${t('none')}</td></tr>`}</table></div></div>`;
    const form = (r) => {
      const m = modal(`<h2>${r ? '✏️ ' + h(r.full_name) : T('إضافة وكيل مبيعات', 'Add sales agent', 'Tambah ejen jualan')}</h2>
       <label>${t('name')}</label><input id="n" value="${h(r ? r.full_name : '')}">
       ${r ? '' : `<label>${t('login_email')}</label><input id="e" type="email" dir="ltr" autocomplete="off"><label>${t('password')}</label><input id="p" type="text" dir="ltr" autocomplete="off">${MX.capKey() ? '<div id="cap"></div>' : ''}<label>${T('رمز الوكيل (إنجليزي)', 'Agent code (Latin)', 'Kod ejen')}</label><input id="cd" dir="ltr" maxlength="24" style="text-transform:uppercase" placeholder="EG-AHMED">`}
       <label>${T('الدولة', 'Country', 'Negara')}</label><input id="ct" value="${h(r ? r.country || '' : '')}">
       <div class="row"><div><label>${T('نوع الحصة', 'Share type', 'Jenis bahagian')}</label><select id="ty"><option value="percent" ${!r || r.commission_type === 'percent' ? 'selected' : ''}>%</option><option value="fixed" ${r && r.commission_type === 'fixed' ? 'selected' : ''}>${T('مبلغ ثابت', 'Fixed amount', 'Jumlah tetap')}</option></select></div>
        <div><label>${T('القيمة', 'Value', 'Nilai')}</label><input id="vl" type="number" min="0" step="any" value="${r ? r.commission_value : 20}"></div></div>
       <label>${T('تُتاح للسحب بعد (أيام)', 'Available to withdraw after (days)', 'Boleh dikeluarkan selepas (hari)')}</label><input id="dy" type="number" min="0" max="365" value="${r ? r.payout_after_days : 30}">
       <label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="rn" style="width:auto;min-height:0" ${r && r.on_renewals ? 'checked' : ''}> ${T('تشمل حصته تجديد الاشتراكات (وليس الاشتراك الأول فقط)', 'Share also applies to renewals (not only the first subscription)', 'Bahagian juga untuk pembaharuan')}</label>
       ${r && sup ? `<label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="fo" style="width:auto;min-height:0" ${fomap[r.user_id] === false ? '' : 'checked'}> ${T('لا تُحسب حصته إلا بعد اكتمال دفع الاشتراك (أزل العلامة ليأخذها من أول دفعة)', 'Share only after the subscription is fully paid (untick = from the first payment)', 'Bahagian hanya selepas bayaran penuh')}</label>` : ''}
       ${r ? `<label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="ac" style="width:auto;min-height:0" ${r.is_active ? 'checked' : ''}> ${t('active')}</label>` : ''}
       ${r && mgrs.length ? `<label>${T('مدير الوكلاء', 'Agent manager', 'Pengurus ejen')}</label><select id="mg"><option value="">—</option>${mgrs.map(x => `<option value="${h(x.user_id)}" ${mmap[r.user_id] === x.user_id ? 'selected' : ''}>${h(x.name)}</option>`).join('')}</select>` : ''}
       <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button>${r ? `<button class="auto bad" id="dl">🗑 ${T('حذف', 'Delete', 'Padam')}</button>` : ''}</div>`);
      const dl = m.querySelector('#dl'); if (dl) dl.onclick = async () => { if (!confirm(T('حذف هذا الوكيل نهائياً؟ لا يمكن إن كان له مشتركون أو سجل مالي (أوقفه بدلاً من ذلك).', 'Delete this agent permanently? Not possible if he has shops or financial history (deactivate instead).', 'Padam ejen ini? Tidak boleh jika ada kedai/rekod kewangan.'))) return; try { await rpc('delete_sales_agent', { p_user: r.user_id }); m.remove(); toast('✓'); adminAgents(tab); } catch { } };
      const cap = !r && MX.capKey() ? MX.captcha(m) : null; m.querySelector('#cx').onclick = () => m.remove();
      m.querySelector('#sv').onclick = async e => {
        const name = val(m, '#n').trim(), type = val(m, '#ty'), value = Number(val(m, '#vl')), days = Number(val(m, '#dy')), ren = m.querySelector('#rn').checked, country = val(m, '#ct').trim();
        if (!name) return toast(T('اكتب الاسم', 'Enter the name', 'Masukkan nama'), true); e.target.disabled = true;
        try {
          if (r) { await rpc('update_sales_agent', { p_user: r.user_id, p_full_name: name, p_country: country, p_type: type, p_value: value, p_days: days, p_renewals: ren, p_active: m.querySelector('#ac').checked }); const mg = m.querySelector('#mg'); if (mg && (mg.value || '') !== (mmap[r.user_id] || '')) await rpc('set_agent_manager', { p_agent: r.user_id, p_manager: mg.value || null }); const fo = m.querySelector('#fo'); if (fo && fo.checked !== (fomap[r.user_id] !== false)) await rpc('set_agent_full_only', { p_user: r.user_id, p_full: fo.checked }); }
          else {
            const email = val(m, '#e').trim().toLowerCase(), pw = val(m, '#p'), code = val(m, '#cd').trim().toUpperCase();
            if (!email || !code) { e.target.disabled = false; return toast(T('اكتب البريد والرمز', 'Enter email and code', 'Masukkan e-mel dan kod'), true); } if (pw.length < 6) { e.target.disabled = false; return toast(t('pw_short'), true); } if (cap && !cap.ok()) { e.target.disabled = false; return; }
            const tmp = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
            const { error } = await tmp.auth.signUp({ email, password: pw, ...MX.capOpt(cap) });
            if (error) throw new Error(/registered|exists/i.test(error.message) ? T('هذا البريد مستخدم مسبقاً', 'This email is already used', 'E-mel sudah digunakan') : error.message);
            await rpc('add_sales_agent', { p_email: email, p_full_name: name, p_code: code, p_country: country, p_type: type, p_value: value, p_days: days, p_renewals: ren });
          }
          m.remove(); toast('✓ ' + t('saved')); adminAgents(tab);
        } catch (err) { if (!err.code) toast(err.message, true); e.target.disabled = false; }
      };
    };
    const aa = tab.querySelector('#aa'); if (aa) aa.onclick = () => form(null);
    tab.querySelectorAll('[data-e]').forEach(b => b.onclick = () => form(rows.find(x => x.user_id === b.dataset.e)));
    tab.querySelectorAll('[data-ctr]').forEach(b => b.onclick = () => { const r = rows.find(x => x.user_id === b.dataset.ctr); AD.countryDialog(r.user_id, r.full_name, scp[r.user_id], () => adminAgents(tab)); });
    tab.querySelectorAll('[data-v]').forEach(b => b.onclick = async () => {
      const d = await rpc('admin_agent_report', { p_agent: b.dataset.v }); const ST = { trial: T('تجريبي', 'Trial', 'Percubaan'), official: T('رسمي', 'Official', 'Rasmi'), ended: T('انتهت', 'Ended', 'Tamat') };
      const m = modal(`<h2>👁 ${h(d.agent.name)} <small dir="ltr">${h(d.agent.code)}</small></h2><div class="mut">${T('الإجمالي', 'Earned', 'Jumlah')}: ${num(d.balance.earned)} · ${T('حُوِّل', 'Paid', 'Dibayar')}: ${num(d.balance.paid)} · ${T('الرصيد', 'Owed', 'Baki')}: <b>${num(d.balance.owed)}</b> · ${T('متاح', 'Available', 'Ada')}: ${num(d.balance.available)}</div>
       <div class="tw"><table><tr><th>${t('name')}</th><th>${t('date')}</th><th>${t('status')}</th><th>${T('الحصة', 'Share', 'Bahagian')}</th></tr>${d.shops.map(s => `<tr><td>${h(s.name)}</td><td>${h(dtm(s.created_at))}</td><td>${h(ST[s.state])}</td><td>${s.commission > 0 ? num(s.commission) : '—'}</td></tr>`).join('') || `<tr><td colspan="4">${t('none')}</td></tr>`}</table></div><button id="cx" style="margin-top:10px">${t('close')}</button>`);
      m.querySelector('#cx').onclick = () => m.remove();
    });
  }

  async function adminPayouts(tab) {
    const rows = await rpc('list_agent_payouts', { p_status: 'all' }); let accs = []; try { accs = await rpc('plat_accounts_pick'); } catch { } const PD = {}; try { ((await rpc('payout_paid_map')) || []).forEach(x => { PD[x.id] = x; }); } catch { } const PDX = id => PD[id] ? `<br><small class="ok">💸 ${T('صرفه مدير الصندوق', 'Paid out by cash box manager', 'Dibayar')} ${h((PD[id].paid_at || '').slice(0, 10))}${PD[id].paid_by_name ? ' · ' + h(PD[id].paid_by_name) : ''}</small>` : '';
    tab.innerHTML = `<div class="card tw"><table><tr><th>${t('date')}</th><th>${T('الوكيل', 'Agent', 'Ejen')}</th><th>${t('amount')}</th><th>${t('status')}</th><th></th></tr>
     ${rows.map(r => `<tr><td>${h(dtm(r.requested_at))}</td><td>${h(r.agent_name)}<br><small class="mut" dir="ltr">${h(r.code)}</small></td><td>${num(r.amount)}<br><small class="mut">${T('رصيده', 'owed', 'baki')} ${num(r.available)}</small></td>
      <td><span class="tag ${r.status === 'approved' ? 'ok' : r.status === 'rejected' ? 'bad' : ''}">${h({ requested: T('قيد المراجعة', 'Pending', 'Menunggu'), approved: T('تم التحويل', 'Paid', 'Dibayar'), rejected: T('مرفوض', 'Rejected', 'Ditolak') }[r.status])}</span>${PDX(r.id)}${r.note ? `<br><small>${h(r.note)}</small>` : ''}</td>
      <td>${r.status === 'requested' ? `<button class="auto pri" data-ok="${h(r.id)}">✓ ${T('وافقت وحوّلت', 'Approve & paid', 'Lulus & bayar')}</button><button class="auto bad" data-no="${h(r.id)}">✗</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="5" class="mut" style="text-align:center">${t('none')}</td></tr>`}</table></div>`;
    tab.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => {
      const r = rows.find(x => x.id === b.dataset.ok);
      const m = modal(`<h2>${T('تأكيد تحويل حصة', 'Confirm payout', 'Sahkan bayaran')}: ${h(r.agent_name)}</h2><div class="total">${num(r.amount)}</div><div class="mut">${T('الموافقة تعني أنك حوّلت المبلغ للوكيل، وسيُخصم من رصيده.', 'Approving means you paid the agent; it is deducted from his balance.', 'Kelulusan bermaksud anda sudah bayar; ditolak dari bakinya.')}</div>
       <label>${T('سجّل كمصروف من حساب المنصة (اختياري)', 'Record as expense from a platform account (optional)', 'Rekod sebagai perbelanjaan (pilihan)')}</label><select id="ac"><option value="">—</option>${(accs || []).map(a => `<option value="${h(a.id)}">${h(a.name)}</option>`).join('')}</select><div class="mut" style="font-size:12px">${T('إذا كان لهذا الحساب مدير صندوق يصله أمر صرف وينفّذه.', 'If this account has a cash box manager he receives a payout order.', 'Jika akaun ada pengurus tabung, dia terima arahan bayaran.')}</div>
       <label>${t('note')}</label><input id="nt"><div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
      m.querySelector('#cx').onclick = () => m.remove();
      m.querySelector('#sv').onclick = async () => { try { await rpc('review_agent_payout', { p_id: r.id, p_approve: true, p_account: val(m, '#ac') || null, p_note: val(m, '#nt').trim() || null }); m.remove(); toast('✓'); adminPayouts(tab); } catch { } };
    });
    tab.querySelectorAll('[data-no]').forEach(b => b.onclick = async () => { const why = prompt(t('reason')); if (why === null) return; try { await rpc('review_agent_payout', { p_id: b.dataset.no, p_approve: false, p_account: null, p_note: why || null }); toast('✓'); adminPayouts(tab); } catch { } });
    let mrows = []; try { mrows = (await rpc('list_manager_payouts', { p_status: 'all' })) || []; } catch { }
    if (mrows.length) {
      const box = document.createElement('div'); tab.appendChild(box);
      box.innerHTML = `<h3>${T('سحوبات مدراء الوكلاء', 'Agent-manager payouts', 'Bayaran pengurus ejen')}</h3><div class="card tw"><table><tr><th>${t('date')}</th><th>${T('المدير', 'Manager', 'Pengurus')}</th><th>${t('amount')}</th><th>${t('status')}</th><th></th></tr>
       ${mrows.map(r => `<tr><td>${h(dtm(r.requested_at))}</td><td>${h(r.manager_name)}</td><td>${num(r.amount)}<br><small class="mut">${T('رصيده', 'owed', 'baki')} ${num(r.available)}</small></td><td><span class="tag ${r.status === 'approved' ? 'ok' : r.status === 'rejected' ? 'bad' : ''}">${h({ requested: T('قيد المراجعة', 'Pending', 'Menunggu'), approved: T('تم التحويل', 'Paid', 'Dibayar'), rejected: T('مرفوض', 'Rejected', 'Ditolak') }[r.status])}</span>${PDX(r.id)}${r.note ? `<br><small>${h(r.note)}</small>` : ''}</td>
       <td>${r.status === 'requested' ? `<button class="auto pri" data-mok="${h(r.id)}">✓</button><button class="auto bad" data-mno="${h(r.id)}">✗</button>` : ''}</td></tr>`).join('')}</table></div>`;
      box.querySelectorAll('[data-mok]').forEach(b => b.onclick = () => {
        const r = mrows.find(x => x.id === b.dataset.mok);
        const m = modal(`<h2>${T('تأكيد تحويل حصة مدير', 'Confirm manager payout', 'Sahkan bayaran pengurus')}: ${h(r.manager_name)}</h2><div class="total">${num(r.amount)}</div>
         <label>${T('سجّل كمصروف من حساب المنصة (اختياري)', 'Record as expense from a platform account (optional)', 'Rekod sebagai perbelanjaan (pilihan)')}</label><select id="ac"><option value="">—</option>${(accs || []).map(a => `<option value="${h(a.id)}">${h(a.name)}</option>`).join('')}</select>
         <label>${t('note')}</label><input id="nt"><div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
        m.querySelector('#cx').onclick = () => m.remove();
        m.querySelector('#sv').onclick = async () => { try { await rpc('review_manager_payout', { p_id: r.id, p_approve: true, p_account: val(m, '#ac') || null, p_note: val(m, '#nt').trim() || null }); m.remove(); toast('✓'); adminPayouts(tab); } catch { } };
      });
      box.querySelectorAll('[data-mno]').forEach(b => b.onclick = async () => { const why = prompt(t('reason')); if (why === null) return; try { await rpc('review_manager_payout', { p_id: b.dataset.mno, p_approve: false, p_account: null, p_note: why || null }); toast('✓'); adminPayouts(tab); } catch { } });
    }
  }

  /* ---------- الإدارة: إعلانات المنصة ---------- */
  async function adminNotices(tab) {
    const rows = (await rpc('admin_list_notices')) || []; const now = Date.now();
    const KN = { info: ['ℹ️', T('معلومة', 'Info', 'Maklumat')], warn: ['⚠️', T('تنبيه', 'Warning', 'Amaran')], maint: ['🛠️', T('صيانة', 'Maintenance', 'Penyelenggaraan')] };
    const st = r => !r.is_active ? ['', T('موقوف', 'Off', 'Mati')] : r.ends_at && new Date(r.ends_at) <= now ? ['', T('منتهٍ', 'Ended', 'Tamat')] : new Date(r.starts_at) > now ? ['', T('مجدول', 'Scheduled', 'Dijadual')] : ['ok', T('ظاهر الآن', 'Live', 'Aktif')];
    const loc = d => d ? new Date(d).toLocaleString(LANG === 'ar' ? 'ar' : LANG === 'ms' ? 'ms' : 'en', { dateStyle: 'short', timeStyle: 'short' }) : '—';
    tab.innerHTML = `<div class="card"><div class="row"><button class="pri auto" id="aa">+ ${T('إعلان جديد', 'New notice', 'Notis baharu')}</button></div>
     <div class="mut" style="margin:8px 0">${T('يظهر شريط ملون أعلى الصفحة لكل المستخدمين (حتى قبل تسجيل الدخول) خلال المدة التي تحددها.', 'A colored bar appears at the top of the page for everyone (even before sign-in) during the time you set.', 'Bar berwarna dipaparkan kepada semua pengguna.')}</div>
     <div class="tw"><table><tr><th></th><th>${T('النص', 'Text', 'Teks')}</th><th>${T('من', 'From', 'Dari')}</th><th>${T('إلى', 'To', 'Hingga')}</th><th>${t('status')}</th><th></th></tr>
     ${rows.map(r => { const s = st(r); return `<tr><td title="${h(KN[r.kind][1])}">${KN[r.kind][0]}</td><td style="max-width:260px">${h(r.message)}</td><td><small>${h(loc(r.starts_at))}</small></td><td><small>${h(loc(r.ends_at))}</small></td><td><span class="tag ${s[0]}">${h(s[1])}</span></td>
      <td style="white-space:nowrap"><button class="auto" data-e="${h(r.id)}">✏️</button><button class="auto bad" data-d="${h(r.id)}">🗑</button></td></tr>`; }).join('') || `<tr><td colspan="6" class="mut" style="text-align:center">${t('none')}</td></tr>`}</table></div></div>`;
    const loc2 = d => { if (!d) return ''; const x = new Date(d), p = n => String(n).padStart(2, '0'); return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}T${p(x.getHours())}:${p(x.getMinutes())}`; };
    const form = r => {
      const m = modal(`<h2>${r ? '✏️' : '+'} ${T('إعلان للمستخدمين', 'Notice to users', 'Notis kepada pengguna')}</h2>
       <label>${T('النوع', 'Type', 'Jenis')}</label><select id="k">${Object.keys(KN).map(k => `<option value="${k}" ${(r ? r.kind : 'maint') === k ? 'selected' : ''}>${KN[k][0]} ${h(KN[k][1])}</option>`).join('')}</select>
       <label>${T('النص (بالعربي)', 'Text (Arabic)', 'Teks (Arab)')}</label><textarea id="m" rows="3" maxlength="600" placeholder="${T('مثال: سيتم تحديث البرنامج اليوم الساعة 10 مساءً وقد يتوقف العمل لمدة 15 دقيقة', 'e.g. maintenance today at 10 PM', '')}">${h(r ? r.message : '')}</textarea>
       <label>${T('النص بالإنجليزي (اختياري)', 'English text (optional)', 'Teks Inggeris (pilihan)')}</label><textarea id="me" rows="2" maxlength="600">${h(r ? r.message_en || '' : '')}</textarea>
       <label>${T('النص بالماليزي (اختياري)', 'Malay text (optional)', 'Teks Melayu (pilihan)')}</label><textarea id="mm" rows="2" maxlength="600">${h(r ? r.message_ms || '' : '')}</textarea>
       <div class="row"><div><label>${T('يبدأ (فارغ = الآن)', 'Starts (empty = now)', 'Mula (kosong = sekarang)')}</label><input id="s" type="datetime-local" value="${r ? loc2(r.starts_at) : ''}"></div>
        <div><label>${T('ينتهي (فارغ = حتى أوقفه)', 'Ends (empty = until I stop it)', 'Tamat (kosong = hingga dihentikan)')}</label><input id="e" type="datetime-local" value="${r ? loc2(r.ends_at) : ''}"></div></div>
       <label>${T('أو: يستمر لمدة (دقائق) من البداية', 'Or: lasts (minutes) from the start', 'Atau: tempoh (minit)')}</label><input id="du" type="number" min="1" inputmode="numeric" placeholder="60">
       <label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="ac" style="width:auto;min-height:0" ${!r || r.is_active ? 'checked' : ''}> ${T('مفعّل', 'Active', 'Aktif')}</label>
       <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
      m.querySelector('#cx').onclick = () => m.remove();
      m.querySelector('#sv').onclick = async e => {
        const msg = val(m, '#m').trim(); if (!msg) return toast(T('اكتب نص الإعلان', 'Enter the text', 'Masukkan teks'), true);
        const sv = val(m, '#s'), ev = val(m, '#e'), du = Number(val(m, '#du'));
        const starts = sv ? new Date(sv) : new Date(); let ends = ev ? new Date(ev) : null; if (du > 0) ends = new Date(starts.getTime() + du * 60000);
        if (ends && ends <= starts) return toast(T('وقت النهاية يجب أن يكون بعد البداية', 'End must be after start', 'Tamat mesti selepas mula'), true);
        e.target.disabled = true;
        try { await rpc('admin_save_notice', { p_id: r ? r.id : null, p_kind: val(m, '#k'), p_message: msg, p_en: val(m, '#me').trim() || null, p_ms: val(m, '#mm').trim() || null, p_starts: sv || du > 0 ? starts.toISOString() : null, p_ends: ends ? ends.toISOString() : null, p_active: m.querySelector('#ac').checked }); m.remove(); toast('✓ ' + t('saved')); try { window.NoticeBar && NoticeBar.refresh(); } catch { } adminNotices(tab); } catch { e.target.disabled = false; }
      };
    };
    tab.querySelector('#aa').onclick = () => form(null);
    tab.querySelectorAll('[data-e]').forEach(b => b.onclick = () => form(rows.find(x => x.id === b.dataset.e)));
    tab.querySelectorAll('[data-d]').forEach(b => b.onclick = async () => { if (!confirm(T('حذف هذا الإعلان؟', 'Delete this notice?', 'Padam notis ini?'))) return; try { await rpc('admin_delete_notice', { p_id: b.dataset.d }); toast('✓'); try { window.NoticeBar && NoticeBar.refresh(); } catch { } adminNotices(tab); } catch { } });
  }

  /* ---------- مدير الوكلاء: شاشته (للعرض فقط) ---------- */
  async function viewManager(v) {
    v.innerHTML = `<h2>👔 ${T('مدير الوكلاء', 'Agent manager', 'Pengurus ejen')}</h2><div class="mut">${t('loading')}</div>`;
    let d, cur_ = ''; try { d = await rpc('manager_dashboard'); } catch { v.innerHTML = `<h2>👔 ${T('مدير الوكلاء', 'Agent manager', 'Pengurus ejen')}</h2><div class="card mut">${T('تحتاج هذه الصفحة إنترنت', 'This page needs internet', 'Halaman ini perlukan internet')}</div>`; return; }
    try { const r = await sb.from('platform_settings').select('price_currency').single(); cur_ = (r.data && r.data.price_currency) || ''; } catch { }
    d = d || {}; const a = d.manager || {}, b = d.balance || {}, c = d.counts || {};
    const ST = { trial: T('تجريبي', 'Trial', 'Percubaan'), official: T('مشترك رسمي', 'Official', 'Rasmi'), ended: T('انتهت التجربة', 'Trial ended', 'Percubaan tamat') };
    const rate = a.override_type === 'percent' ? a.override_value + '%' : num(a.override_value) + ' ' + cur_;
    const stat = (n, l) => `<div class="stat"><div style="flex:1"><span>${h(l)}</span><b>${n}</b></div></div>`;
    v.innerHTML = `<div class="hero"><h2>👔 ${h(a.name)}</h2><small>${T('عرض فقط — لا يمكنك تعديل أي بيانات', 'View only — you cannot change any data', 'Lihat sahaja')}</small><div style="margin-top:6px"><a class="lk" href="learn.html#manager" target="_blank" rel="noopener" style="color:#fff;font-weight:700">📘 ${T('الدليل التعليمي', 'Guide', 'Panduan')}</a></div></div>
     <div class="mut" style="margin:8px 0">${T('حصتك', 'Your share', 'Bahagian anda')}: <b>${h(rate)}</b> ${T('من كل اشتراك رسمي يجلبه وكلاؤك', 'of each official subscription your agents bring', 'daripada setiap langganan rasmi ejen anda')}${a.on_renewals ? '' : ' (' + T('الاشتراك الأول فقط', 'first subscription only', 'langganan pertama sahaja') + ')'} · ${T('تُتاح بعد', 'Available after', 'Boleh dikeluarkan selepas')} ${a.payout_after_days} ${t('days')}${Number(a.salary_amount) > 0 ? ' · ' + T('راتب شهري', 'Monthly salary', 'Gaji bulanan') + ': ' + num(a.salary_amount) : ''}</div>
     <div class="grid">${stat(c.agents, T('وكلاؤك', 'Your agents', 'Ejen anda'))}${stat(c.shops, T('مشتركو وكلائك', 'Shops', 'Kedai'))}${stat(c.trial, T('تجريبي', 'Trial', 'Percubaan'))}${stat(c.official, T('مشترك رسمي', 'Official', 'Rasmi'))}</div>
     <h3>${T('حصتك', 'Your earnings', 'Pendapatan anda')} ${cur_ ? '(' + h(cur_) + ')' : ''}</h3>
     <div class="grid">${stat(num(b.earned), T('إجمالي الحصة', 'Total earned', 'Jumlah'))}${stat(num(b.available), T('متاح للسحب الآن', 'Available now', 'Boleh dikeluarkan'))}${stat(num(b.waiting), T('بانتظار انتهاء المدة', 'Waiting period', 'Dalam tempoh tunggu'))}${stat(num(b.paid), T('حُوِّل لك', 'Paid to you', 'Dibayar'))}</div>
     <div class="card" style="margin-top:10px">${b.pending > 0 ? `<div>${T('طلب سحب قيد المراجعة', 'Withdrawal request pending', 'Permintaan sedang disemak')}: <b>${num(b.pending)}</b></div>` : `<label>${T('اطلب تحويل حصتك', 'Request a payout', 'Minta pembayaran')}</label><div class="row"><input id="am" type="number" min="0" step="any" inputmode="decimal" value="${b.available > 0 ? num(b.available) : ''}" ${b.available > 0 ? '' : 'disabled'}><button class="pri auto" id="rq" ${b.available > 0 ? '' : 'disabled'}>${T('طلب سحب', 'Request payout', 'Minta bayaran')}</button></div>`}</div>
     <h3>${T('وكلاؤك', 'Your agents', 'Ejen anda')} ${a.can_add_agents ? `<button class="auto pri" id="aa" style="margin-inline-start:8px">+ ${T('إضافة وكيل', 'Add agent', 'Tambah ejen')}</button>` : ''}</h3>
     <div class="card tw"><table><tr><th>${t('name')}</th><th>${T('الرمز', 'Code', 'Kod')}</th><th>${T('مشتركون', 'Shops', 'Kedai')}</th><th>${t('status')}</th></tr>
      ${(d.agents || []).map(x => `<tr><td>${h(x.name)}</td><td dir="ltr"><b>${h(x.code)}</b></td><td>${(x.counts || {}).total || 0}<br><small class="mut">${T('رسمي', 'official', 'rasmi')} ${(x.counts || {}).official || 0}</small></td><td>${x.is_active ? `<span class="tag ok">${t('active')}</span>` : `<span class="tag bad">${T('موقوف', 'Inactive', 'Tidak aktif')}</span>`}</td></tr>`).join('') || `<tr><td colspan="4" class="mut" style="text-align:center">${t('none')}</td></tr>`}</table></div>
     <h3>${T('مشتركو وكلائك', 'Your agents\' shops', 'Kedai ejen anda')}</h3><div class="card tw"><table><tr><th>${t('name')}</th><th>${T('الوكيل', 'Agent', 'Ejen')}</th><th>${t('status')}</th><th>${T('حصتك', 'Your share', 'Bahagian')}</th></tr>
      ${(d.shops || []).map(s => `<tr><td>${h(s.name)}<br><small class="mut">${h(dtm(s.created_at))}</small></td><td>${h(s.agent)}</td><td><span class="tag ${s.state === 'official' ? 'ok' : s.state === 'ended' ? 'bad' : ''}">${h(ST[s.state])}</span></td><td>${s.my_share > 0 ? num(s.my_share) : '—'}</td></tr>`).join('') || `<tr><td colspan="4" class="mut" style="text-align:center">${t('none')}</td></tr>`}</table></div>
     <h3>${T('سجل الحصص', 'Earnings log', 'Log pendapatan')}</h3><div class="card tw"><table><tr><th>${t('date')}</th><th>${T('البند', 'Item', 'Perkara')}</th><th>${t('amount')}</th><th>${t('status')}</th></tr>
      ${(d.earnings || []).map(x => `<tr><td>${h(dtm(x.earned_at))}</td><td>${x.kind === 'salary' ? T('راتب', 'Salary', 'Gaji') + ' ' + h((x.period || '').slice(0, 7)) : h(x.tenant || '') + (x.agent ? '<br><small class="mut">' + h(x.agent) + '</small>' : '')}</td><td>${num(x.amount)}<br><small class="mut">${h(x.rate)}</small></td><td>${x.status === 'void' ? `<span class="tag bad">${t('void_s')}</span>` : new Date(x.available_at) <= new Date() ? `<span class="tag ok">${T('متاحة', 'Available', 'Ada')}</span>` : `<small class="mut">${T('تتاح', 'Available', 'Ada')} ${h((x.available_at || '').slice(0, 10))}</small>`}</td></tr>`).join('') || `<tr><td colspan="4" class="mut" style="text-align:center">${t('none')}</td></tr>`}</table></div>
     ${(d.payouts || []).length ? `<h3>${T('طلبات السحب', 'Payout requests', 'Permintaan bayaran')}</h3><div class="card tw"><table><tr><th>${t('date')}</th><th>${t('amount')}</th><th>${t('status')}</th></tr>${d.payouts.map(x => `<tr><td>${h(dtm(x.requested_at))}</td><td>${num(x.amount)}</td><td><span class="tag ${x.status === 'approved' ? 'ok' : x.status === 'rejected' ? 'bad' : ''}">${h({ requested: T('قيد المراجعة', 'Pending', 'Menunggu'), approved: ((d.payout_state || {})[x.id] || {}).s === 'paid' ? T('تم الصرف', 'Paid out', 'Dibayar') : ((d.payout_state || {})[x.id] || {}).s === 'wait' ? T('تمت الموافقة — بانتظار الصرف', 'Approved — awaiting payout', 'Diluluskan — menunggu bayaran') : T('تم التحويل', 'Paid', 'Dibayar'), rejected: T('مرفوض', 'Rejected', 'Ditolak') }[x.status])}</span>${x.review_note ? `<br><small class="mut">${h(x.review_note)}</small>` : ''}</td></tr>`).join('')}</table></div>` : ''}`;
    const rq = v.querySelector('#rq'); if (rq) rq.onclick = async () => { const amt = Number(val(v, '#am')); if (!(amt > 0)) return; try { await rpc('manager_request_payout', { p_amount: amt }); toast('✓ ' + T('أُرسل طلب السحب', 'Request sent', 'Permintaan dihantar')); viewManager(v); } catch { } };
    const aa = v.querySelector('#aa'); if (aa) aa.onclick = () => {
      const m = modal(`<h2>${T('إضافة وكيل', 'Add agent', 'Tambah ejen')}</h2><label>${t('name')}</label><input id="n"><label>${t('login_email')}</label><input id="e" type="email" dir="ltr" autocomplete="off"><label>${t('password')}</label><input id="p" type="text" dir="ltr" autocomplete="off">${MX.capKey() ? '<div id="cap"></div>' : ''}
       <label>${T('رمز الوكيل (إنجليزي)', 'Agent code (Latin)', 'Kod ejen')}</label><input id="cd" dir="ltr" maxlength="24" style="text-transform:uppercase">
       <div class="mut" style="margin-top:8px">${T('الحصة والمدة تحددها الإدارة تلقائياً.', 'Share and terms are set by the administration.', 'Bahagian ditetapkan oleh pentadbir.')}</div>
       <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
      const cap = MX.capKey() ? MX.captcha(m) : null; m.querySelector('#cx').onclick = () => m.remove();
      m.querySelector('#sv').onclick = async e => {
        const name = val(m, '#n').trim(), email = val(m, '#e').trim().toLowerCase(), pw = val(m, '#p'), code = val(m, '#cd').trim().toUpperCase();
        if (!name || !email || !code) return toast(T('أكمل الحقول', 'Fill all fields', 'Lengkapkan medan'), true); if (pw.length < 6) return toast(t('pw_short'), true); if (cap && !cap.ok()) return; e.target.disabled = true;
        try {
          const tmp = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
          const { error } = await tmp.auth.signUp({ email, password: pw, ...MX.capOpt(cap) });
          if (error) throw new Error(/registered|exists/i.test(error.message) ? T('هذا البريد مستخدم مسبقاً', 'This email is already used', 'E-mel sudah digunakan') : error.message);
          await rpc('manager_add_agent', { p_email: email, p_full_name: name, p_code: code, p_country: null });
          m.remove(); toast('✓ ' + t('saved')); viewManager(v);
        } catch (err) { if (!err.code) toast(err.message, true); e.target.disabled = false; }
      };
    };
  }

  /* ---------- مدير الصندوق ---------- */
  async function viewCashbox(v) {
    v.innerHTML = `<h2>🏦 ${T('مدير الصندوق', 'Cash box manager', 'Pengurus tabung')}</h2><div class="mut">${t('loading')}</div>`;
    let o, pin = [], ord = [], paid = [], mv = [];
    try { [o, pin, ord, paid, mv] = await Promise.all([rpc('cb_overview'), rpc('cb_pending_in'), rpc('cb_orders', { p_paid: false }), rpc('cb_orders', { p_paid: true }), rpc('cb_movements', { p_limit: 60 })]); }
    catch { v.innerHTML = `<h2>🏦 ${T('مدير الصندوق', 'Cash box manager', 'Pengurus tabung')}</h2><div class="card mut">${T('تحتاج هذه الصفحة إنترنت', 'This page needs internet', 'Halaman ini perlukan internet')}</div>`; return; }
    pin = pin || []; ord = ord || []; paid = paid || []; mv = mv || [];
    const kindL = { in: T('وارد', 'In', 'Masuk'), out: T('صرف', 'Out', 'Keluar'), transfer_in: T('تحويل وارد', 'Transfer in', 'Pindah masuk'), transfer_out: T('تحويل صادر', 'Transfer out', 'Pindah keluar') };
    const share = o.share_type === 'fixed' ? `${num(o.share_value)} ${T('لكل اشتراك مكتمل', 'per completed subscription', 'setiap langganan')}` : o.share_type === 'percent' ? `${num(o.share_value)}% ${T('من الاشتراكات المكتملة', 'of completed subscriptions', 'daripada langganan')}` : '';
    v.innerHTML = `<div class="hero"><h2>🏦 ${h(o.name)}</h2><div style="margin:4px 0"><a href="learn.html#cashbox" target="_blank" rel="noopener" style="color:#fff;font-weight:700">📘 ${T('الدليل التعليمي', 'Guide', 'Panduan')}</a></div><small>${T('رصيد الصندوق (المؤكَّد فقط)', 'Box balance (confirmed only)', 'Baki (disahkan sahaja)')}</small><div class="total" dir="ltr" style="color:#fff">${num(o.balance)}</div></div>
     <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px">
      <div class="card"><small class="mut">${T('وارد بانتظار تأكيدك', 'Waiting for your confirmation', 'Menunggu pengesahan')}</small><div class="total">${num(o.pending_in_sum)}</div><small>${o.pending_in_count} ${T('دفعة', 'payments', 'bayaran')}</small></div>
      <div class="card"><small class="mut">${T('أوامر صرف مطلوبة', 'Payout orders to pay', 'Arahan bayaran')}</small><div class="total">${num(o.orders_sum)}</div><small>${o.orders_count} ${T('أمر', 'orders', 'arahan')}</small></div>
      ${share ? `<div class="card"><small class="mut">${T('حصتك', 'Your share', 'Bahagian anda')}</small><div class="total">${num(o.share_earned)}</div><small>${h(share)} · ${o.share_units} ${T('اشتراك مكتمل', 'completed', 'selesai')}</small></div>` : ''}</div>
     <div class="card tw" style="margin-top:12px"><h3 style="margin-top:0">📥 ${T('وارد بانتظار التأكيد', 'Incoming to confirm', 'Masuk untuk disahkan')}</h3><table>
      ${pin.map(r => `<tr><td>${h(r.income_date || '')}</td><td><b>${num(r.net)}</b>${r.note ? `<br><small class="mut">${h(r.note)}</small>` : ''}</td><td><button class="auto pri" data-cf="${h(r.id)}">✓ ${T('تم الاستلام', 'Received', 'Diterima')}</button></td></tr>`).join('') || `<tr><td class="mut" style="text-align:center">${t('none')}</td></tr>`}</table></div>
     <div class="card tw"><h3 style="margin-top:0">💸 ${T('أوامر الصرف', 'Payout orders', 'Arahan bayaran')}</h3><table>
      ${ord.map(r => `<tr><td>${r.otype === 'manager' ? '👔' : '🤝'} <b>${h(r.person)}</b>${r.note ? `<br><small class="mut">${h(r.note)}</small>` : ''}</td><td><b>${num(r.amount)}</b></td><td><button class="auto pri" data-pd="${h(r.otype)}:${h(r.id)}">✓ ${T('تم الصرف', 'Paid', 'Dibayar')}</button></td></tr>`).join('') || `<tr><td class="mut" style="text-align:center">${t('none')}</td></tr>`}</table></div>
     <div class="card tw"><h3 style="margin-top:0">🧾 ${T('الحركات', 'Movements', 'Pergerakan')}</h3><table>
      ${mv.map(r => `<tr><td>${h(dtm(r.at))}</td><td>${h(kindL[r.kind] || r.kind)}${r.status === 'pending' ? ` <span class="tag">${T('بانتظار', 'pending', 'menunggu')}</span>` : ''}${r.note ? `<br><small class="mut">${h(r.note)}</small>` : ''}</td><td dir="ltr"><b class="${/out/.test(r.kind) ? 'bad' : ''}">${/out/.test(r.kind) ? '−' : '+'}${num(r.amount)}</b></td></tr>`).join('') || `<tr><td class="mut" style="text-align:center">${t('none')}</td></tr>`}</table>
      ${paid.length ? `<div class="mut" style="margin-top:8px">${T('آخر ما صُرف', 'Recently paid', 'Terkini dibayar')}: ${paid.slice(0, 10).map(r => `${h(r.person)} ${num(r.amount)}`).join(' · ')}</div>` : ''}</div>`;
    v.querySelectorAll('[data-cf]').forEach(b => b.onclick = async () => { if (!confirm(T('تأكيد أنك استلمت هذا المبلغ فعلاً في الصندوق؟', 'Confirm you really received this amount?', 'Sahkan anda terima jumlah ini?'))) return; b.disabled = true; try { await rpc('cb_confirm_receipt', { p_id: b.dataset.cf }); toast('✓'); viewCashbox(v); } catch { b.disabled = false; } });
    v.querySelectorAll('[data-pd]').forEach(b => b.onclick = async () => { if (!confirm(T('تأكيد أنك صرفت هذا المبلغ فعلاً؟', 'Confirm you really paid this amount?', 'Sahkan anda sudah bayar?'))) return; b.disabled = true; const [ty, id] = b.dataset.pd.split(':'); try { await rpc('cb_mark_paid', { p_type: ty, p_id: id }); toast('✓'); viewCashbox(v); } catch { b.disabled = false; } });
  }

  /* ---------- الإدارة: مدراء الصناديق ---------- */
  async function adminCashboxes(tab) {
    let rows = [], accs = []; try { rows = (await rpc('list_cashbox_managers')) || []; accs = (await rpc('plat_accounts_pick')) || []; } catch { tab.innerHTML = `<div class="card mut">${t('none')}</div>`; return; }
    const stL = { none: T('بدون حصة', 'No share', 'Tiada'), fixed: T('مبلغ ثابت', 'Fixed', 'Tetap'), percent: '%' };
    tab.innerHTML = `<div class="card"><div class="row"><h3 style="margin:0;flex:1">🏦 ${T('مدراء الصناديق', 'Cash box managers', 'Pengurus tabung')}</h3><button class="auto pri" id="ab">＋ ${T('إضافة', 'Add', 'Tambah')}</button></div>
      <div class="mut" style="font-size:13px;margin-top:6px">${T('كل مدير مسؤول عن حساب واحد (مثلاً انستا باي أو فودافون كاش). الدفعات المسجَّلة على حسابه تنتظر تأكيده، وأوامر الصرف التي توافق عليها واخترت فيها حسابه تصله. يدخل من رابط الوكلاء.', 'Each manager owns one account. Payments recorded on it wait for his confirmation; approved payouts that use his account reach him. He signs in from the agents link.', 'Setiap pengurus bertanggungjawab ke atas satu akaun.')}</div></div>
      <div class="card tw"><table><tr><th>${t('name')}</th><th>${T('الحساب', 'Account', 'Akaun')}</th><th>${T('الحصة', 'Share', 'Bahagian')}</th><th>${t('status')}</th><th></th></tr>
      ${rows.map(r => `<tr><td>${h(r.full_name)}</td><td>${h(r.account_name)}</td><td>${h(stL[r.share_type])}${r.share_type !== 'none' ? ' ' + num(r.share_value) : ''}</td><td>${r.is_active ? '' : `<span class="tag bad">${T('موقوف', 'Stopped', 'Henti')}</span> `}${r.pending_in ? `📥 ${r.pending_in} ` : ''}${r.orders_open ? `💸 ${r.orders_open}` : ''}</td><td><button class="auto" data-e="${h(r.user_id)}">✏️</button></td></tr>`).join('') || `<tr><td colspan="5" class="mut" style="text-align:center">${t('none')}</td></tr>`}</table></div>`;
    const form = r => {
      const m = modal(`<h2>${r ? '✏️ ' + h(r.full_name) : T('إضافة مدير صندوق', 'Add cash box manager', 'Tambah pengurus tabung')}</h2>
       ${r ? '' : `<label>${t('name')}</label><input id="n"><label>${t('login_email')}</label><input id="e" type="email" dir="ltr" autocomplete="off"><label>${t('password')}</label><input id="p" type="text" dir="ltr" autocomplete="off">${MX.capKey() ? '<div id="cap"></div>' : ''}
       <label>${T('الصندوق (الحساب)', 'Account', 'Akaun')}</label><select id="ac">${accs.map(a => `<option value="${h(a.id)}">${h(a.name)}</option>`).join('')}</select>`}
       <div class="row"><div><label>${T('نوع الحصة', 'Share type', 'Jenis')}</label><select id="ty"><option value="none" ${r && r.share_type === 'none' ? 'selected' : ''}>${stL.none}</option><option value="fixed" ${r && r.share_type === 'fixed' ? 'selected' : ''}>${T('مبلغ ثابت لكل اشتراك مكتمل', 'Fixed per completed subscription', 'Tetap')}</option><option value="percent" ${r && r.share_type === 'percent' ? 'selected' : ''}>${T('نسبة % من الاشتراك المكتمل', '% of completed subscription', '%')}</option></select></div>
        <div><label>${T('القيمة', 'Value', 'Nilai')}</label><input id="vl" type="number" min="0" step="any" value="${r ? r.share_value : 0}"></div></div>
       ${r ? `<label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="act" style="width:auto;min-height:0" ${r.is_active ? 'checked' : ''}> ${t('active')}</label>` : ''}
       <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
      const cap = !r && MX.capKey() ? MX.captcha(m) : null; m.querySelector('#cx').onclick = () => m.remove();
      m.querySelector('#sv').onclick = async e => {
        const ty = val(m, '#ty'), vl = Number(val(m, '#vl') || 0); e.target.disabled = true;
        try {
          if (r) await rpc('set_cashbox_manager', { p_user: r.user_id, p_share_type: ty, p_share_value: vl, p_active: m.querySelector('#act').checked });
          else {
            const name = val(m, '#n').trim(), email = val(m, '#e').trim().toLowerCase(), pw = val(m, '#p');
            if (!name || !email) { e.target.disabled = false; return toast(T('اكتب الاسم والبريد', 'Enter name and email', 'Isi nama dan e-mel'), true); } if (pw.length < 6) { e.target.disabled = false; return toast(t('pw_short'), true); } if (cap && !cap.ok()) { e.target.disabled = false; return; }
            const tmp = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
            const { error } = await tmp.auth.signUp({ email, password: pw, ...MX.capOpt(cap) });
            if (error) throw new Error(/registered|exists/i.test(error.message) ? T('هذا البريد مستخدم مسبقاً', 'This email is already used', 'E-mel sudah digunakan') : error.message);
            await rpc('add_cashbox_manager', { p_email: email, p_full_name: name, p_account: val(m, '#ac'), p_share_type: ty, p_share_value: vl });
          }
          m.remove(); toast('✓ ' + t('saved')); adminCashboxes(tab);
        } catch (err) { if (!err.code) toast(err.message, true); e.target.disabled = false; }
      };
    };
    tab.querySelector('#ab').onclick = () => form(null);
    tab.querySelectorAll('[data-e]').forEach(b => b.onclick = () => form(rows.find(x => x.user_id === b.dataset.e)));
  }

  /* ---------- الإدارة: مدراء الوكلاء ---------- */
  async function adminManagers(tab) {
    const rows = (await rpc('list_agent_managers')) || []; const sup = S.ctx.role === 'super_admin'; let scp = {}; if (sup) { try { scp = (await rpc('admin_list_country_scopes')) || {}; } catch { } }
    if (sup) { try { await rpc('admin_accrue_manager_salaries'); } catch { } }
    tab.innerHTML = `<div class="card"><div class="row">${sup ? `<button class="pri auto" id="aa">+ ${T('إضافة مدير وكلاء', 'Add agent manager', 'Tambah pengurus ejen')}</button>` : ''}</div>
      <div class="tw" style="margin-top:8px"><table><tr><th>${t('name')}</th><th>${T('الدولة', 'Country', 'Negara')}</th><th>${T('الحصة', 'Share', 'Bahagian')}</th><th>${T('وكلاء', 'Agents', 'Ejen')}</th><th>${T('رصيده', 'Owed', 'Baki')}</th><th></th></tr>
      ${rows.map(r => `<tr><td>${h(r.name)}${r.is_active ? '' : ` <span class="tag bad">${T('موقوف', 'Inactive', 'Tidak aktif')}</span>`}<br><small class="mut" dir="ltr">${h(r.email)}</small></td><td>${h(r.country || '')}</td>
       <td>${r.override_type === 'percent' ? r.override_value + '%' : num(r.override_value)}<br><small class="mut">${r.payout_after_days} ${t('days')}${r.on_renewals ? ' · ' + T('يشمل التجديد', 'incl. renewals', 'termasuk pembaharuan') : ''}${Number(r.salary_amount) > 0 ? ' · ' + T('راتب', 'salary', 'gaji') + ' ' + num(r.salary_amount) : ''}${r.can_add_agents ? ' · ' + T('يضيف وكلاء', 'can add agents', 'boleh tambah ejen') : ''}</small></td>
       <td>${(r.counts || {}).agents || 0}<br><small class="mut">${T('محلات', 'shops', 'kedai')} ${(r.counts || {}).shops || 0}</small></td><td>${num((r.balance || {}).owed)}${Number((r.balance || {}).pending) > 0 ? `<br><small class="bad">${T('طلب سحب', 'payout req.', 'minta')} ${num(r.balance.pending)}</small>` : ''}</td>
       <td style="white-space:nowrap"><button class="auto" data-v="${h(r.user_id)}">👁</button>${sup ? `<button class="auto" data-e="${h(r.user_id)}">✏️</button><button class="auto" data-ctr="${h(r.user_id)}">🌍</button>` : ''}<br>${sup ? AD.scopeTag(scp[r.user_id]) : ''}</td></tr>`).join('') || `<tr><td colspan="6" class="mut" style="text-align:center">${t('none')}</td></tr>`}</table></div></div>`;
    const chk = (id, on, txt) => `<label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="${id}" style="width:auto;min-height:0" ${on ? 'checked' : ''}> ${txt}</label>`;
    const form = (r) => {
      const m = modal(`<h2>${r ? '✏️ ' + h(r.name) : T('إضافة مدير وكلاء', 'Add agent manager', 'Tambah pengurus ejen')}</h2>
       <label>${t('name')}</label><input id="n" value="${h(r ? r.name : '')}">
       ${r ? '' : `<label>${t('login_email')}</label><input id="e" type="email" dir="ltr" autocomplete="off"><label>${t('password')}</label><input id="p" type="text" dir="ltr" autocomplete="off">${MX.capKey() ? '<div id="cap"></div>' : ''}`}
       <label>${T('الدولة', 'Country', 'Negara')}</label><input id="ct" value="${h(r ? r.country || '' : '')}">
       <div class="row"><div><label>${T('نوع حصته من اشتراكات وكلائه', 'Share type (on his agents\' subscriptions)', 'Jenis bahagian')}</label><select id="ty"><option value="percent" ${!r || r.override_type === 'percent' ? 'selected' : ''}>%</option><option value="fixed" ${r && r.override_type === 'fixed' ? 'selected' : ''}>${T('مبلغ ثابت', 'Fixed amount', 'Jumlah tetap')}</option></select></div>
        <div><label>${T('القيمة', 'Value', 'Nilai')}</label><input id="vl" type="number" min="0" step="any" value="${r ? r.override_value : 5}"></div></div>
       <label>${T('تُتاح للسحب بعد (أيام)', 'Available after (days)', 'Boleh dikeluarkan selepas (hari)')}</label><input id="dy" type="number" min="0" max="365" value="${r ? r.payout_after_days : 30}">
       ${chk('rn', r && r.on_renewals, T('تشمل حصته التجديدات', 'Share also applies to renewals', 'Termasuk pembaharuan'))}
       <label>${T('راتب شهري ثابت (0 = بدون راتب)', 'Fixed monthly salary (0 = none)', 'Gaji bulanan (0 = tiada)')}</label><input id="sl" type="number" min="0" step="any" value="${r ? r.salary_amount : 0}">
       ${chk('ca', r && r.can_add_agents, T('يُسمح له بإضافة وكلاء', 'Allowed to add agents', 'Boleh tambah ejen'))}
       <div id="nb" style="margin-top:8px"><div class="mut">${T('شروط الوكلاء الذين يضيفهم', 'Terms for agents he adds', 'Terma ejen yang ditambah')}</div>
        <div class="row"><select id="nt_"><option value="percent" ${!r || r.new_agent_type === 'percent' ? 'selected' : ''}>%</option><option value="fixed" ${r && r.new_agent_type === 'fixed' ? 'selected' : ''}>${T('مبلغ ثابت', 'Fixed', 'Tetap')}</option></select><input id="nv" type="number" min="0" step="any" value="${r ? r.new_agent_value : 10}"><input id="nd" type="number" min="0" max="365" value="${r ? r.new_agent_days : 30}" title="${T('أيام', 'days', 'hari')}"></div>${chk('nr', r && r.new_agent_renewals, T('تشمل التجديدات', 'incl. renewals', 'termasuk pembaharuan'))}</div>
       ${r ? chk('ac', r.is_active, t('active')) : ''}
       <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button>${r ? `<button class="auto bad" id="dl">🗑 ${T('حذف', 'Delete', 'Padam')}</button>` : ''}</div>`);
      const cap = !r && MX.capKey() ? MX.captcha(m) : null; m.querySelector('#cx').onclick = () => m.remove();
      const dl = m.querySelector('#dl'); if (dl) dl.onclick = async () => { if (!confirm(T('حذف هذا المدير نهائياً؟ لا يمكن إن كان له سجل مالي (أوقفه بدلاً من ذلك).', 'Delete this manager permanently? Not possible with financial history (deactivate instead).', 'Padam pengurus ini?'))) return; try { await rpc('delete_agent_manager', { p_user: r.user_id }); m.remove(); toast('✓'); adminManagers(tab); } catch { } };
      m.querySelector('#sv').onclick = async e => {
        const name = val(m, '#n').trim(); if (!name) return toast(T('اكتب الاسم', 'Enter the name', 'Masukkan nama'), true);
        const patch = { country: val(m, '#ct').trim(), override_type: val(m, '#ty'), override_value: Number(val(m, '#vl')), payout_after_days: Number(val(m, '#dy')), on_renewals: m.querySelector('#rn').checked, salary_amount: Number(val(m, '#sl')), can_add_agents: m.querySelector('#ca').checked, new_agent_type: val(m, '#nt_'), new_agent_value: Number(val(m, '#nv')), new_agent_days: Number(val(m, '#nd')), new_agent_renewals: m.querySelector('#nr').checked };
        e.target.disabled = true;
        try {
          if (r) { patch.full_name = name; patch.is_active = m.querySelector('#ac').checked; await rpc('update_agent_manager', { p_user: r.user_id, p_patch: patch }); }
          else {
            const email = val(m, '#e').trim().toLowerCase(), pw = val(m, '#p');
            if (!email) { e.target.disabled = false; return toast(T('اكتب البريد', 'Enter email', 'Masukkan e-mel'), true); } if (pw.length < 6) { e.target.disabled = false; return toast(t('pw_short'), true); } if (cap && !cap.ok()) { e.target.disabled = false; return; }
            const tmp = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
            const { error } = await tmp.auth.signUp({ email, password: pw, ...MX.capOpt(cap) });
            if (error) throw new Error(/registered|exists/i.test(error.message) ? T('هذا البريد مستخدم مسبقاً', 'This email is already used', 'E-mel sudah digunakan') : error.message);
            await rpc('add_agent_manager', { p_email: email, p_full_name: name, p_patch: patch });
          }
          m.remove(); toast('✓ ' + t('saved')); adminManagers(tab);
        } catch (err) { if (!err.code) toast(err.message, true); e.target.disabled = false; }
      };
    };
    const aa = tab.querySelector('#aa'); if (aa) aa.onclick = () => form(null);
    tab.querySelectorAll('[data-e]').forEach(b => b.onclick = () => form(rows.find(x => x.user_id === b.dataset.e)));
    tab.querySelectorAll('[data-ctr]').forEach(b => b.onclick = () => { const r = rows.find(x => x.user_id === b.dataset.ctr); AD.countryDialog(r.user_id, r.name, scp[r.user_id], () => adminManagers(tab)); });
    tab.querySelectorAll('[data-v]').forEach(b => b.onclick = async () => {
      const d = await rpc('admin_manager_report', { p_mgr: b.dataset.v }); const bl = d.balance || {};
      const m = modal(`<h2>👁 ${h(d.manager.name)}</h2><div class="mut">${T('الإجمالي', 'Earned', 'Jumlah')}: ${num(bl.earned)} · ${T('حُوِّل', 'Paid', 'Dibayar')}: ${num(bl.paid)} · ${T('الرصيد', 'Owed', 'Baki')}: <b>${num(bl.owed)}</b> · ${T('متاح', 'Available', 'Ada')}: ${num(bl.available)}</div>
       <h3>${T('وكلاؤه', 'His agents', 'Ejen')}</h3><div class="tw"><table><tr><th>${t('name')}</th><th>${T('الرمز', 'Code', 'Kod')}</th><th>${T('مشتركون', 'Shops', 'Kedai')}</th></tr>${(d.agents || []).map(x => `<tr><td>${h(x.name)}</td><td dir="ltr">${h(x.code)}</td><td>${(x.counts || {}).total || 0}</td></tr>`).join('') || `<tr><td colspan="3">${t('none')}</td></tr>`}</table></div><button id="cx" style="margin-top:10px">${t('close')}</button>`);
      m.querySelector('#cx').onclick = () => m.remove();
    });
  }

  /* ---------- حذف الحساب: عند المالك ---------- */
  async function settingsExtra(v) {
    if (role() !== 'owner' || (S.ctx && S.ctx.support_session)) return;
    let rq = null; try { rq = await rpc('my_deletion_request'); } catch { }
    const pending = rq && rq.status === 'pending';
    const box = document.createElement('div'); box.className = 'card'; box.style.borderColor = 'var(--bad,#c0392b)';
    box.innerHTML = `<h3 style="margin-top:0">🗑️ ${T('حذف الحساب', 'Delete account', 'Padam akaun')}</h3>
     ${pending ? `<div class="mut">${T('طلب حذف حسابك قيد المراجعة من الإدارة منذ', 'Your deletion request is under review since', 'Permintaan padam sedang disemak sejak')} ${h(dtm(rq.created_at))}.</div><button id="cd" style="margin-top:8px">${T('إلغاء طلب الحذف', 'Cancel the request', 'Batal permintaan')}</button>`
      : `<div class="mut">${T('يمكنك طلب حذف حسابك ومحلّك. الحذف لا يتم فوراً؛ اضغط الزر لتعرف التفاصيل.', 'You can ask to delete your account and shop. It does not happen instantly; tap to see the details.', 'Anda boleh minta padam akaun. Tidak serta-merta; tekan untuk butiran.')}</div>${rq && rq.status === 'rejected' ? `<div class="mut" style="margin-top:4px">${T('آخر طلب رُفض', 'Last request was declined', 'Permintaan terakhir ditolak')}${rq.review_note ? ': ' + h(rq.review_note) : ''}</div>` : ''}<button id="rd" class="bad" style="margin-top:8px">${T('طلب حذف الحساب', 'Request account deletion', 'Minta padam akaun')}</button>`}`;
    v.appendChild(box);
    const cd = box.querySelector('#cd'); if (cd) cd.onclick = async () => { try { await rpc('cancel_account_deletion'); toast('✓'); viewSettings(v); } catch { } };
    const rd = box.querySelector('#rd'); if (rd) rd.onclick = () => {
      const m = modal(`<h2>🗑️ ${T('قبل أن تحذف حسابك', 'Before you delete your account', 'Sebelum anda padam akaun')}</h2>
       <ol style="padding-inline-start:20px;line-height:1.9">
        <li>${T('يُراجَع طلبك من إدارة أَبْصِر ويحتاج موافقتها.', 'Absir management reviews and must approve your request.', 'Pengurusan Absir menyemak dan perlu meluluskan.')}</li>
        <li>${T('بعد الموافقة يُغلق حسابك فوراً ولا يستطيع أي مستخدم في محلك الدخول، وتُؤرشف بياناتك لمدة <b>4 أشهر</b> يمكن خلالها التراجع بالتواصل مع الإدارة.', 'After approval your account closes immediately and nobody in your shop can log in. Your data is archived for <b>4 months</b>, during which you can ask us to restore it.', 'Selepas kelulusan akaun ditutup serta-merta. Data diarkibkan <b>4 bulan</b>; anda boleh minta pemulihan dalam tempoh ini.')}</li>
        <li>${T('بعد 4 أشهر تبقى <b>البيانات النصية فقط</b> (الفواتير والأرقام) وتُحذف الصور والإيصالات والملفات، ولا يمكن إرجاع الحساب.', 'After 4 months only <b>text data</b> remains (invoices and figures); images, receipts and files are deleted and the account cannot be restored.', 'Selepas 4 bulan hanya <b>data teks</b> kekal; gambar dan fail dipadam dan akaun tidak boleh dipulihkan.')}</li>
        <li>${T('وبعد سنة إضافية <b>يُحذف كل شيء نهائياً</b> بما فيه حسابات المستخدمين.', 'After one more year <b>everything is permanently deleted</b>, including user accounts.', 'Selepas setahun lagi <b>semuanya dipadam kekal</b> termasuk akaun pengguna.')}</li></ol>
       <div class="mut">${T('نصيحة: حمّل نسخة احتياطية من بياناتك قبل الطلب (صفحة النسخ الاحتياطي).', 'Tip: download a backup of your data first (Backup page).', 'Petua: muat turun sandaran data dahulu (halaman Sandaran).')}</div>
       <label>${T('سبب الحذف (اختياري)', 'Reason (optional)', 'Sebab (pilihan)')}</label><input id="rs" maxlength="300">
       <label>${T('للتأكيد اكتب اسم المحل:', 'To confirm, type the shop name:', 'Untuk sahkan, taip nama kedai:')} <b>${h(S.ctx.tenant.name)}</b></label><input id="cf" autocomplete="off">
       <div class="row" style="margin-top:14px"><button class="bad" id="go">${T('إرسال طلب الحذف', 'Send deletion request', 'Hantar permintaan')}</button><button id="cx">${t('cancel')}</button></div>`);
      m.querySelector('#cx').onclick = () => m.remove();
      m.querySelector('#go').onclick = async () => { try { await rpc('request_account_deletion', { p_reason: val(m, '#rs').trim() || null, p_confirm: val(m, '#cf').trim() }); m.remove(); toast('✓ ' + T('أُرسل الطلب للإدارة', 'Request sent', 'Permintaan dihantar')); viewSettings(v); } catch { } };
    };
  }

  /* ---------- أدوات الإدارة: تصدير بيانات المحلات + نسخ مشروع تجريبي ---------- */
  async function adminTools(tab) {
    let shops = []; try { shops = (await q(sb.from('tenants').select('id,name,slug,is_demo,deleted_at').order('name').limit(1000))).filter(x => !x.deleted_at); } catch { }
    const COLS = {
      customers: [['tenant_name', T('المحل', 'Shop', 'Kedai'), 1], ['name', T('الاسم', 'Name', 'Nama'), 1], ['phone', T('الجوال', 'Phone', 'Telefon'), 1], ['kinds', T('النوع', 'Type', 'Jenis'), 0], ['balance', T('الرصيد', 'Balance', 'Baki'), 0], ['credit_limit', T('حد الدين', 'Credit limit', 'Had kredit'), 0], ['party_no', T('الرقم', 'No.', 'No.'), 0], ['is_active', T('فعّال', 'Active', 'Aktif'), 0], ['created_at', T('تاريخ الإضافة', 'Added on', 'Tarikh'), 0]],
      products: [['tenant_name', T('المحل', 'Shop', 'Kedai'), 1], ['name', T('الصنف', 'Product', 'Produk'), 1], ['barcode', T('الباركود', 'Barcode', 'Kod bar'), 1], ['unit_name', T('الوحدة', 'Unit', 'Unit'), 1], ['sale_price', T('سعر البيع', 'Sale price', 'Harga jual'), 1], ['wholesale_price', T('سعر الجملة', 'Wholesale', 'Borong'), 0], ['avg_cost', T('التكلفة', 'Cost', 'Kos'), 0], ['qty_on_hand', T('الكمية', 'Qty', 'Kuantiti'), 0], ['category', T('الفئة', 'Category', 'Kategori'), 0], ['factor', T('معامل الوحدة', 'Unit factor', 'Faktor'), 0], ['base_unit', T('الوحدة الأساسية', 'Base unit', 'Unit asas'), 0], ['product_no', T('الرقم', 'No.', 'No.'), 0], ['is_active', T('فعّال', 'Active', 'Aktif'), 0]],
      users: [['user_name', T('الاسم', 'Name', 'Nama'), 1], ['email', T('الإيميل', 'Email', 'E-mel'), 1], ['shop_phone', T('جوال المحل', 'Shop phone', 'Telefon'), 1], ['tenant_name', T('المحل', 'Shop', 'Kedai'), 1], ['role', T('الدور', 'Role', 'Peranan'), 1], ['business_type', T('نوع النشاط', 'Business type', 'Jenis'), 0], ['city', T('المدينة', 'City', 'Bandar'), 1], ['governorate', T('المحافظة', 'Governorate', 'Wilayah'), 0], ['neighborhood', T('الحي', 'Neighborhood', 'Kawasan'), 0], ['street', T('الشارع', 'Street', 'Jalan'), 0], ['landmark', T('معلم قريب', 'Landmark', 'Mercu'), 0], ['plan', T('الباقة', 'Plan', 'Pelan'), 0], ['plan_ends', T('انتهاء الاشتراك', 'Plan ends', 'Tamat'), 0], ['sub_status', T('حالة الاشتراك', 'Sub. status', 'Status'), 0], ['is_demo', T('تجريبي', 'Demo', 'Demo'), 0], ['user_active', T('فعّال', 'Active', 'Aktif'), 0], ['country', T('الدولة', 'Country', 'Negara'), 0], ['signup_source', T('مصدر التسجيل', 'Signup source', 'Sumber'), 0], ['tenant_created', T('تاريخ فتح المحل', 'Shop created', 'Dibuat'), 0], ['user_created', T('تاريخ المستخدم', 'User created', 'Pengguna'), 0], ['last_sign_in', T('آخر دخول', 'Last sign-in', 'Log masuk akhir'), 0], ['tenant_slug', T('الرابط', 'Slug', 'Slug'), 0]]
    };
    const opts = shops.map(x => `<option value="${x.id}">${h(x.name)}${x.is_demo ? ' 🧪' : ''} (${h(x.slug)})</option>`).join('');
    tab.innerHTML = `<div class="card"><h3>📤 ${T('تصدير بيانات المحلات', 'Export shops data', 'Eksport data kedai')}</h3>
      <div class="mut" style="font-size:13px;margin-bottom:6px">${T('بيانات حساسة تخص عملاء المحلات: يُسجَّل كل تصدير في سجل العمليات. استخدمها لعملك فقط.', 'Sensitive data of shops’ customers: every export is logged. Use it for your own business only.', 'Data sensitif: setiap eksport direkodkan.')}</div>
      <label>${T('المحل', 'Shop', 'Kedai')}</label><select id="xs"><option value="">${T('كل المحلات', 'All shops', 'Semua kedai')}</option>${opts}</select>
      <label>${T('ماذا تريد؟', 'What to export?', 'Apa yang dieksport?')}</label><div class="row"><button id="xk1" class="pri">${T('العملاء والموردون', 'Customers & suppliers', 'Pelanggan')}</button><button id="xk2">${T('الأصناف والباركود والأسعار', 'Products, barcodes, prices', 'Produk')}</button><button id="xk3">${T('المشتركون والمستخدمون (إيميلات وعناوين)', 'Subscribers & users (emails, addresses)', 'Pengguna')}</button></div>
      <label>${T('الأعمدة المطلوبة', 'Columns', 'Lajur')}</label><div id="xc" class="row" style="flex-wrap:wrap"></div>
      <div class="row" style="margin-top:10px"><button class="pri auto" id="xg">⬇ Excel</button><button class="auto" id="xv">⬇ CSV</button></div></div>
     <div class="card"><h3>🧪 ${T('نسخ مشروع كنسخة تجريبية', 'Clone a shop as a demo', 'Klon kedai sebagai demo')}</h3>
      <div class="mut" style="font-size:13px;margin-bottom:6px">${T('تُنسخ الأصناف والفئات والباركود والأسعار والوصفات والمخزون (بتكلفته) إلى مشروع جديد مستقل تماماً. لا تُنسخ الفواتير ولا المستخدمون، والعملاء يُنسخون بأسماء تجريبية بلا أرقام جوال. الأصل لا يتأثر أبداً.', 'Products, categories, barcodes, prices, recipes and stock are copied into a new independent shop. Invoices and users are not copied; customers are copied with fake names and no phones. The original is never touched.', 'Produk, kategori, kod bar, harga dan stok disalin ke kedai baharu yang bebas.')}</div>
      <label>${T('المحل الأصلي', 'Source shop', 'Kedai asal')}</label><select id="cs">${opts}</select>
      <label>${T('اسم النسخة التجريبية', 'Demo name', 'Nama demo')}</label><input id="cn" placeholder="${T('مثال: متجر تجريبي', 'e.g. Demo shop', 'cth: Kedai demo')}">
      <label>${T('الرابط (إنجليزي صغير)', 'Slug', 'Slug')}</label><input id="cg" dir="ltr" placeholder="demo-shop">
      <label>${T('العملاء والموردون', 'Customers & suppliers', 'Pelanggan')}</label><select id="cp"><option value="anon">${T('نعم بأسماء تجريبية بلا جوالات', 'Yes — fake names, no phones', 'Ya — nama palsu')}</option><option value="none">${T('بدون عملاء', 'None', 'Tiada')}</option></select>
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="cb" checked style="width:auto;min-height:0"> ${T('نسخ أرصدة العملاء والموردين (ديون للعرض)', 'Copy debts balances (for showcase)', 'Salin baki hutang')}</label>
      <button class="pri" id="cgo" style="margin-top:10px">🧪 ${T('إنشاء النسخة', 'Create demo', 'Cipta demo')}</button><div id="co" class="mut" style="margin-top:8px"></div></div>`;
    let kind = 'customers'; const picked = { customers: null, products: null, users: null };
    const drawCols = () => {
      if (!picked[kind]) picked[kind] = COLS[kind].filter(c => c[2]).map(c => c[0]);
      tab.querySelector('#xc').innerHTML = COLS[kind].map(c => `<label style="display:flex;gap:6px;align-items:center;margin:0 10px 6px 0"><input type="checkbox" data-c="${c[0]}" ${picked[kind].includes(c[0]) ? 'checked' : ''} style="width:auto;min-height:0">${c[1]}</label>`).join('');
      tab.querySelectorAll('[data-c]').forEach(b => b.onchange = () => { picked[kind] = [...tab.querySelectorAll('[data-c]')].filter(x => x.checked).map(x => x.dataset.c); });
      tab.querySelector('#xk1').className = kind === 'customers' ? 'pri' : ''; tab.querySelector('#xk2').className = kind === 'products' ? 'pri' : ''; tab.querySelector('#xk3').className = kind === 'users' ? 'pri' : '';
    };
    tab.querySelector('#xk1').onclick = () => { kind = 'customers'; drawCols(); }; tab.querySelector('#xk2').onclick = () => { kind = 'products'; drawCols(); }; tab.querySelector('#xk3').onclick = () => { kind = 'users'; drawCols(); }; drawCols();
    const fetchRows = async () => {
      const cols = COLS[kind].filter(c => (picked[kind] || []).includes(c[0]));
      if (!cols.length) { toast(T('اختر عموداً واحداً على الأقل', 'Pick at least one column', 'Pilih satu lajur'), true); return null; }
      const d = await rpc(kind === 'customers' ? 'admin_export_customers' : kind === 'users' ? 'admin_export_users' : 'admin_export_products', { p_tenant: val(tab, '#xs') || null });
      if (!d.length) { toast(T('لا توجد بيانات', 'No data', 'Tiada data'), true); return null; }
      const cell = (r, k) => { let x = r[k]; if (typeof x === 'boolean') x = x ? '✓' : '✗'; else if (['created_at', 'tenant_created', 'user_created', 'last_sign_in', 'plan_ends'].includes(k) && x) x = String(x).slice(0, 10); else if (x == null) x = ''; return x; };
      return { head: cols.map(c => c[1]), body: d.map(r => cols.map(c => cell(r, c[0]))) };
    };
    const save = (blob, ext) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `absir-${kind}-${new Date().toISOString().slice(0, 10)}.${ext}`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); };
    tab.querySelector('#xg').onclick = async () => { try { const x = await fetchRows(); if (!x) return; save(XL.build([{ name: kind === 'customers' ? 'Customers' : kind === 'users' ? 'Users' : 'Products', rows: [x.head, ...x.body] }]), 'xlsx'); toast('✔ ' + x.body.length); } catch { } };
    tab.querySelector('#xv').onclick = async () => { try { const x = await fetchRows(); if (!x) return; const e = c => '"' + String(c).replace(/"/g, '""') + '"'; save(new Blob(['﻿' + [x.head, ...x.body].map(r => r.map(e).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }), 'csv'); toast('✔ ' + x.body.length); } catch { } };
    tab.querySelector('#cgo').onclick = async () => {
      const name = val(tab, '#cn').trim(), slug = val(tab, '#cg').trim().toLowerCase();
      if (!name || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return toast(T('اكتب اسماً ورابطاً إنجليزياً صحيحاً (حروف صغيرة وأرقام وشرطة)', 'Enter a name and a valid slug (a-z, 0-9, dash)', 'Masukkan nama dan slug yang sah'), true);
      if (!val(tab, '#cs')) return;
      const b = tab.querySelector('#cgo'); b.disabled = true;
      try { await rpc('admin_clone_tenant', { p_source: val(tab, '#cs'), p_name: name, p_slug: slug, p_parties: val(tab, '#cp'), p_balances: tab.querySelector('#cb').checked }); tab.querySelector('#co').innerHTML = `✅ ${T('تم إنشاء النسخة. ستجدها في «المشتركون» (🧪). ادخل عليها بجلسة الدعم لتعرضها، أو اربط مستخدماً كمالك من تفاصيلها ليجرّب الزبون بنفسه.', 'Demo created. Find it under Subscribers (🧪). Enter it via a support session to present, or assign a user as owner so the client can try it.', 'Demo dicipta.')}`; S.adminTab = 'tools'; }
      catch { } finally { b.disabled = false; }
    };
  }

  /* ---------- طلبات الحذف (لوحة المنصة) ---------- */
  async function adminDeletions(tab) {
    const rows = await rpc('list_deletion_requests', { p_status: 'all' });
    const SL = { pending: T('بانتظار القرار', 'Pending', 'Menunggu'), approved: T('موافَق عليه', 'Approved', 'Lulus'), rejected: T('مرفوض', 'Rejected', 'Ditolak'), cancelled: T('ألغاه المالك', 'Cancelled', 'Dibatalkan') };
    const DS = { archived: T('مؤرشف', 'Archived', 'Diarkib'), text_only: T('نصوص فقط', 'Text only', 'Teks sahaja'), purged: T('مُسح', 'Purged', 'Dipadam') };
    tab.innerHTML = `<div class="card"><div class="mut" style="font-size:13px">${T('الدورة: أرشفة 4 أشهر ← نصوص فقط ← مسح كامل بعد سنة. تعمل تلقائياً كل يوم إن كان pg_cron متاحاً، أو شغّلها يدوياً.', 'Cycle: archive 4 months → text only → full purge after one year. Runs daily if pg_cron is available, or run it manually.', 'Kitaran: arkib 4 bulan → teks sahaja → padam penuh selepas setahun.')}</div>
      <div class="row" style="margin-top:8px"><button class="auto" id="lc">⚙️ ${T('تشغيل دورة الحذف الآن', 'Run lifecycle now', 'Jalankan kitaran')}</button></div></div>
     <div class="card tw"><table><tr><th>${t('date')}</th><th>${T('المحل', 'Shop', 'Kedai')}</th><th>${T('السبب', 'Reason', 'Sebab')}</th><th>${t('status')}</th><th></th></tr>
      ${rows.map(r => `<tr><td>${h(dtm(r.created_at))}</td><td>${h(r.tenant_name)}<br><small class="mut">${h(r.requested_by_name || '')} <span dir="ltr">${h(r.requested_by_email || '')}</span></small></td><td>${h(r.reason || '')}</td>
       <td><span class="tag ${r.status === 'approved' ? 'bad' : ''}">${h(SL[r.status])}</span>${r.deletion_state ? `<br><small>${h(DS[r.deletion_state])} ${h(dtm(r.archived_at))}</small>` : ''}${r.review_note ? `<br><small class="mut">${h(r.review_note)}</small>` : ''}</td>
       <td style="white-space:nowrap">${r.status === 'pending' ? `<button class="auto bad" data-ok="${h(r.id)}">✓ ${T('موافقة وأرشفة', 'Approve & archive', 'Lulus & arkib')}</button><button class="auto" data-no="${h(r.id)}">✗</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="5" class="mut" style="text-align:center">${t('none')}</td></tr>`}</table></div>`;
    tab.querySelector('#lc').onclick = async () => { try { const r = await rpc('run_account_lifecycle'); toast(`✓ ${T('نصوص فقط', 'text only', 'teks sahaja')}: ${r.text_only} · ${T('مسح', 'purged', 'dipadam')}: ${r.purged}`); adminDeletions(tab); } catch { } };
    tab.querySelectorAll('[data-ok]').forEach(b => b.onclick = async () => { if (!confirm(T('سيُغلق المحل فوراً ويدخل مسار الحذف. متابعة؟', 'The shop will close immediately and enter the deletion path. Continue?', 'Kedai akan ditutup serta-merta. Teruskan?'))) return; try { await rpc('review_account_deletion', { p_id: b.dataset.ok, p_approve: true, p_note: null }); toast('✓'); adminDeletions(tab); } catch { } });
    tab.querySelectorAll('[data-no]').forEach(b => b.onclick = async () => { const why = prompt(t('reason')); if (why === null) return; try { await rpc('review_account_deletion', { p_id: b.dataset.no, p_approve: false, p_note: why || null }); toast('✓'); adminDeletions(tab); } catch { } });
  }


  return { smsLink, kindBadge: p => kindsOf(p).filter(k => k !== 'customer').map(k => `<small class="mut">(${h(KIND[k]())})</small>`).join(' '), time, dt, quickParty, quickProduct, payeeOptions, personDetail, buyPeople, sendStatement, debtReminders, collectCard, collectQueue, viewRecipes, T, partyLink, bindLinks, openParty, openDoc, rowAttr, bindStatementRows, printChoose, printTest, printInvoice, showStatement, viewRecon, viewAging, viewVoids, viewAdvice, adviceEdit, afterRender, refresh, viewDelivery, viewAgent, viewManager, viewCashbox, adminCashboxes, adminAgents, adminManagers, adminNotices, adminPayouts, adminDeletions, adminTools, settingsExtra };
})();
