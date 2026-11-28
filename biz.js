/* عروض الأسعار + الأقساط + الفروع وتحويل المخزون */
const BIZ = (() => {
  const T = PP.T;
  Object.assign(TX.ar, { quotes: 'عروض الأسعار', installments: 'الأقساط', branches: 'الفروع والتحويل' });
  Object.assign(TX.en, { quotes: 'Quotations', installments: 'Installments', branches: 'Branches & transfers' });
  Object.assign(TX.ms, { quotes: 'Sebut harga', installments: 'Ansuran', branches: 'Cawangan & pindahan' });
  const today = () => new Date().toISOString().slice(0, 10);
  const addDays = (d, n) => { const x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  const canMoney = () => ['owner', 'manager', 'accountant'].includes(S.ctx.role) || S.ctx.role === 'support_readonly';
  const isOwner = () => S.ctx.role === 'owner' && !isRO();
  const waLink = (phone, text) => { let p = String(phone || '').replace(/[^\d]/g, ''); if (p.startsWith('00')) p = p.slice(2); else if (p.startsWith('0')) p = '970' + p.slice(1); return 'https://wa.me/' + p + '?text=' + encodeURIComponent(text); };
  const docHead = title => `<div style="text-align:center">${S.logoData ? `<img src="${S.logoData}" alt="" style="height:50px"><br>` : ''}<b style="font-size:18px">${h(S.ctx.tenant.name)}</b><br><span style="font-size:15px">${title}</span></div><hr>`;

  /* ================= عروض الأسعار ================= */
  async function quoteFromCart() {
    if (!S.cart.length) return;
    if (S.offline || !navigator.onLine) return toast(T('عرض السعر يحتاج اتصالاً بالإنترنت', 'Quotations need an internet connection', 'Sebut harga perlu internet'), true);
    const cust = (S.parties || []).filter(p => p.is_customer);
    const m = modal(`<h2>📝 ${T('حفظ كعرض سعر', 'Save as quotation', 'Simpan sebagai sebut harga')}</h2>
      <div class="mut" style="font-size:13px">${T('لن يُخصم شيء من المخزون ولا تُسجَّل مبيعات. يمكنك تحويله لفاتورة لاحقاً بنقرة.', 'Nothing is deducted from stock and no sale is recorded. Convert it to an invoice later in one tap.', 'Tiada stok ditolak. Tukar kepada invois kemudian.')}</div>
      <label>${T('العميل', 'Customer', 'Pelanggan')}</label><select id="qc"><option value="">${T('— زبون عابر —', '— Walk-in —', '— Pelanggan biasa —')}</option>${cust.map(c => `<option value="${c.party_id}" ${c.party_id === S.partyId ? 'selected' : ''}>${h(c.name)}</option>`).join('')}</select>
      <label>${T('اسم الزبون (إن لم يكن مسجّلاً)', 'Customer name (if not registered)', 'Nama pelanggan')}</label><input id="qn">
      <label>${T('صلاحية العرض (أيام)', 'Valid for (days)', 'Sah (hari)')}</label><input id="qd" type="number" min="1" max="365" value="14">
      <label>${t('notes')}</label><input id="qo" placeholder="${T('مثال: السعر شامل التوصيل', 'e.g. delivery included', 'cth: termasuk penghantaran')}">
      <div class="row" style="margin-top:12px"><button class="pri" id="ok">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#ok').onclick = async () => {
      const lines = S.cart.map(l => ({ product_id: l.p.id, unit: l.u.unit_name, unit_factor: Number(l.u.factor) || 1, qty: l.qty, price: l.price }));
      try {
        const id = await rpc('create_quotation', { p_party: val(m, '#qc') || null, p_name: val(m, '#qn') || null, p_valid_days: Number(val(m, '#qd')) || 14, p_lines: lines, p_discount: Number(S.discount) || 0, p_notes: val(m, '#qo') || null });
        m.remove(); S.cart = []; S.pay = []; S.discount = 0; S.partyId = ''; S.payDirty = false; toast('✔ ' + T('حُفظ عرض السعر', 'Quotation saved', 'Disimpan'));
        const row = await q(sb.from('quotations').select('*').eq('id', id).single()); showQuote(row);
      } catch { }
    };
  }

  const quoteHtml = r => {
    const rows = (r.lines || []).map(l => `<tr><td>${h(l.name)}${l.unit ? ' <small>(' + h(l.unit) + ')</small>' : ''}</td><td>${+l.qty}</td><td>${money(l.price)}</td><td>${money(round(l.qty * l.price))}</td></tr>`).join('');
    return `${docHead(T('عرض سعر رقم', 'Quotation No.', 'Sebut harga No.') + ' ' + r.quote_no)}
     <div>${T('التاريخ', 'Date', 'Tarikh')}: ${h(r.quote_date)} · ${T('صالح حتى', 'Valid until', 'Sah sehingga')}: <b>${h(r.valid_until)}</b></div>
     ${r.customer_name ? `<div>${T('السادة', 'To', 'Kepada')}: <b>${h(r.customer_name)}</b></div>` : ''}
     <table style="width:100%;border-collapse:collapse;margin-top:8px" border="1" cellpadding="5"><tr><th>${T('الصنف', 'Item', 'Item')}</th><th>${T('الكمية', 'Qty', 'Kuantiti')}</th><th>${T('السعر', 'Price', 'Harga')}</th><th>${T('المجموع', 'Total', 'Jumlah')}</th></tr>${rows}</table>
     ${Number(r.discount) ? `<div style="margin-top:6px">${T('الخصم', 'Discount', 'Diskaun')}: ${money(r.discount)} ${h(cur())}</div>` : ''}
     <div style="font-size:18px;margin-top:6px"><b>${t('total')}: ${money(r.total)} ${h(cur())}</b></div>
     ${r.notes ? `<p>${h(r.notes)}</p>` : ''}<p style="font-size:12px;color:#555">${T('هذا العرض غير ملزم بعد انتهاء صلاحيته، والأسعار قابلة للتغيير بعده.', 'This quotation is not binding after its expiry; prices may change afterwards.', 'Sebut harga ini tidak mengikat selepas tamat tempoh.')}</p>`;
  };
  const quoteText = r => `📝 *${S.ctx.tenant.name}* — ${T('عرض سعر', 'Quotation', 'Sebut harga')} #${r.quote_no}\n` + (r.lines || []).map(l => `▫️ ${l.name} × ${+l.qty} = ${money(round(l.qty * l.price))}`).join('\n') + `\n━━━━━━━━━━\n💰 ${t('total')}: *${money(r.total)} ${cur()}*\n⏳ ${T('صالح حتى', 'Valid until', 'Sah sehingga')} ${r.valid_until}`;
  const qState = r => r.status === 'open' && r.valid_until < today() ? 'expired' : r.status;

  async function convertQuote(r, close) {
    await loadProducts(true); await loadParties();
    const cart = []; const miss = [];
    for (const l of r.lines) {
      const p = S.products.find(x => x.id === l.product_id && x.is_active !== false); if (!p) { miss.push(l.name); continue; }
      const u = p.product_units.find(x => x.unit_name === l.unit && x.is_active !== false) || p.product_units.find(x => x.is_base) || p.product_units[0];
      cart.push({ p, u, qty: Number(l.qty), price: Number(l.price) });
    }
    if (!cart.length) return toast(T('أصناف العرض لم تعد موجودة', 'The quotation items no longer exist', 'Item tiada'), true);
    S.cart = cart; S.partyId = r.party_id || ''; S.discount = Number(r.discount) || 0; S.payDirty = false; S.pendingQuote = r.id; S.pay = [];
    if (miss.length) toast(T('أصناف لم تعد موجودة وتم تجاهلها: ', 'Items skipped (no longer exist): ', 'Item diabaikan: ') + miss.join('، '), 'w');
    if (close) close(); S.route = 'sell'; location.hash = 'sell'; render();
  }
  function showQuote(r) {
    const st = qState(r);
    const m = modal(`<h2>📝 ${T('عرض سعر', 'Quotation', 'Sebut harga')} #${r.quote_no} <span class="tag ${st === 'open' ? '' : 'bad'}">${h(T({ open: 'مفتوح', invoiced: 'تحوّل لفاتورة', cancelled: 'ملغى', expired: 'منتهي الصلاحية' }[st], { open: 'Open', invoiced: 'Invoiced', cancelled: 'Cancelled', expired: 'Expired' }[st], st))}</span></h2>
      <div id="qp" style="background:#fff;color:#000;padding:10px;border-radius:10px;max-height:46vh;overflow:auto">${quoteHtml(r)}</div>
      ${r.cancel_reason ? `<div class="mut">📝 ${h(r.cancel_reason)}</div>` : ''}
      <div class="row" style="margin-top:10px"><button class="auto" id="pr">🖨 ${t('print')}</button><button class="auto" id="wa">📤 ${T('إرسال', 'Send', 'Hantar')}</button>
      ${st !== 'invoiced' && st !== 'cancelled' && !isRO() ? `<button class="pri auto" id="cv">🧾 ${T('تحويل لفاتورة', 'Make invoice', 'Jadikan invois')}</button>` : ''}
      ${st === 'open' && !isRO() ? `<button class="auto" id="cn">${T('إلغاء العرض', 'Cancel', 'Batal')}</button>` : ''}<button id="cx">${t('close')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#pr').onclick = () => PP.printChoose(quoteHtml(r), null);
    m.querySelector('#wa').onclick = async () => { let ph = ''; if (r.party_id) { await loadParties(); ph = (S.parties.find(x => x.party_id === r.party_id) || {}).phone || ''; } if (ph) window.open(waLink(ph, quoteText(r)), '_blank'); else if (navigator.share) navigator.share({ text: quoteText(r) }).catch(() => { }); else { navigator.clipboard?.writeText(quoteText(r)); toast(T('نُسخ النص', 'Text copied', 'Disalin')); } };
    const cv = m.querySelector('#cv'); if (cv) cv.onclick = () => convertQuote(r, () => m.remove());
    const cn = m.querySelector('#cn'); if (cn) cn.onclick = async () => { const why = prompt(T('سبب الإلغاء؟ (اختياري)', 'Reason? (optional)', 'Sebab?')); if (why === null) return; try { await rpc('cancel_quotation', { p_id: r.id, p_reason: why }); m.remove(); toast('✔'); render(); } catch { } };
  }
  async function viewQuotes(v) {
    if (!['owner', 'manager', 'accountant', 'cashier', 'support_readonly'].includes(S.ctx.role)) { v.innerHTML = ''; return; }
    v.innerHTML = `<h2>📝 ${t('quotes')}</h2><div class="mut" style="margin-bottom:8px">${T('من صفحة «بيع»: أضف الأصناف ثم اضغط «حفظ كعرض سعر». لا يؤثر على المخزون ولا الحسابات حتى يتحوّل لفاتورة.', 'From the Sell page: add items then tap “Save as quotation”. It affects neither stock nor accounts until converted to an invoice.', 'Dari halaman Jual: tambah item dan tekan “Simpan sebagai sebut harga”.')}</div>
      <div class="row"><select id="qf"><option value="all">${T('الكل', 'All', 'Semua')}</option><option value="open">${T('مفتوحة', 'Open', 'Terbuka')}</option><option value="expired">${T('منتهية', 'Expired', 'Tamat')}</option><option value="invoiced">${T('تحوّلت لفاتورة', 'Invoiced', 'Diinvois')}</option><option value="cancelled">${T('ملغاة', 'Cancelled', 'Dibatal')}</option></select></div><div id="ql" style="margin-top:8px"><div class="mut">${t('loading')}</div></div>`;
    let rows = []; try { rows = (await q(sb.from('quotations').select('*').order('created_at', { ascending: false }).limit(300))) || []; } catch { }
    const draw = () => {
      const f = val(v, '#qf'); const l = rows.filter(r => f === 'all' || qState(r) === f);
      v.querySelector('#ql').innerHTML = l.length ? l.map((r, i) => { const st = qState(r); return `<div class="card" style="margin:0 0 8px;padding:10px;cursor:pointer" data-i="${i}"><div class="row" style="flex-wrap:nowrap;justify-content:space-between"><div><b>#${r.quote_no}</b> ${r.customer_name ? '· ' + h(r.customer_name) : ''}<div class="mut" style="font-size:13px">${h(r.quote_date)} → ${h(r.valid_until)}</div></div><div style="text-align:end"><b>${money(r.total)} ${h(cur())}</b><div><span class="tag ${st === 'open' ? '' : 'bad'}">${h(T({ open: 'مفتوح', invoiced: 'تحوّل لفاتورة', cancelled: 'ملغى', expired: 'منتهي' }[st], { open: 'Open', invoiced: 'Invoiced', cancelled: 'Cancelled', expired: 'Expired' }[st], st))}</span></div></div></div></div>`; }).join('') : `<div class="mut">${T('لا توجد عروض', 'No quotations', 'Tiada sebut harga')}</div>`;
      v.querySelectorAll('#ql [data-i]').forEach(c => c.onclick = () => showQuote(l[c.dataset.i]));
    };
    v.querySelector('#qf').onchange = draw; draw();
  }

  /* ================= الأقساط ================= */
  async function viewInstallments(v) {
    if (!canMoney()) { v.innerHTML = ''; return; }
    v.innerHTML = `<h2>🗓 ${t('installments')}</h2><div class="mut" style="margin-bottom:8px">${T('جدولة دين العميل على أقساط بتواريخ محددة. الدفعة تُسجَّل كسند قبض عادي وتُخصم من الدين.', 'Schedule a customer’s debt into dated installments. A payment is recorded as a normal receipt and reduces the debt.', 'Jadualkan hutang pelanggan kepada ansuran.')}</div>
      ${isRO() ? '' : `<button class="pri" id="np">＋ ${T('خطة تقسيط جديدة', 'New installment plan', 'Pelan ansuran baharu')}</button>`}<div id="il" style="margin-top:10px"><div class="mut">${t('loading')}</div></div>`;
    let rows = []; try { rows = (await rpc('list_installment_plans')) || []; } catch { }
    const od = rows.filter(r => r.status === 'active' && Number(r.overdue) > 0);
    v.querySelector('#il').innerHTML = (od.length ? `<div class="card" style="border:1px solid #c0392b;margin-bottom:10px"><b>⚠ ${T('أقساط متأخرة', 'Overdue installments', 'Ansuran tertunggak')}: ${od.length}</b> · ${money(od.reduce((a, r) => a + Number(r.overdue), 0))} ${h(cur())}</div>` : '') +
      (rows.length ? rows.map((r, i) => `<div class="card" style="margin:0 0 8px;padding:10px;cursor:pointer" data-i="${i}"><div class="row" style="flex-wrap:nowrap;justify-content:space-between"><div><b>${h(r.party_name)}</b> <small class="mut">#${r.plan_no}</small><div class="mut" style="font-size:13px">${r.status === 'active' ? T('القسط القادم', 'Next due', 'Seterusnya') + ': ' + h(r.next_due || '—') : ''}</div></div><div style="text-align:end"><b>${money(r.remaining)} ${h(cur())}</b><div class="mut" style="font-size:12px">${T('من', 'of', 'dari')} ${money(r.total)}</div>${Number(r.overdue) > 0 && r.status === 'active' ? `<span class="tag bad">${T('متأخر', 'Overdue', 'Tertunggak')} ${money(r.overdue)}</span>` : r.status !== 'active' ? `<span class="tag ${r.status === 'done' ? '' : 'bad'}">${h(T({ done: 'مكتملة', void: 'ملغاة' }[r.status], { done: 'Done', void: 'Cancelled' }[r.status], r.status))}</span>` : ''}</div></div></div>`).join('') : `<div class="mut">${T('لا توجد خطط تقسيط', 'No installment plans', 'Tiada pelan')}</div>`);
    v.querySelectorAll('#il [data-i]').forEach(c => c.onclick = () => planDetail(rows[c.dataset.i]));
    const np = v.querySelector('#np'); if (np) np.onclick = newPlan;
  }
  async function newPlan() {
    await loadParties(true);
    const cust = S.parties.filter(p => p.is_customer && Number(p.balance) > 0);
    if (!cust.length) return toast(T('لا يوجد عملاء عليهم ديون', 'No customers with debts', 'Tiada pelanggan berhutang'), true);
    const m = modal(`<h2>🗓 ${T('خطة تقسيط جديدة', 'New installment plan', 'Pelan baharu')}</h2>
      <label>${T('العميل (عليه دين)', 'Customer (with debt)', 'Pelanggan')}</label><select id="pc">${cust.map(c => `<option value="${c.party_id}" data-b="${c.balance}">${h(c.name)} — ${money(c.balance)}</option>`).join('')}</select>
      <label>${T('المبلغ المراد تقسيطه', 'Amount to split', 'Jumlah')}</label><input id="pt" type="number" step="any" min="0">
      <div class="row"><div><label>${T('عدد الأقساط', 'Installments', 'Bilangan')}</label><input id="pn" type="number" min="1" max="60" value="3"></div><div><label>${T('كل (يوم)', 'Every (days)', 'Setiap (hari)')}</label><input id="pe" type="number" min="1" max="365" value="30"></div></div>
      <label>${T('تاريخ أول قسط', 'First due date', 'Tarikh pertama')}</label><input id="ps" type="date" value="${addDays(today(), 30)}">
      <label>${t('notes')}</label><input id="po"><div id="pv" class="mut" style="margin-top:6px"></div>
      <div class="row" style="margin-top:12px"><button class="pri" id="ok">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    const sync = () => { const b = Number(m.querySelector('#pc').selectedOptions[0].dataset.b); m.querySelector('#pt').value = b; prev(); };
    const prev = () => { const tot = Number(val(m, '#pt')), n = Number(val(m, '#pn')); m.querySelector('#pv').textContent = tot > 0 && n > 0 ? `${n} × ${money(round(tot / n))} ${cur()}` : ''; };
    m.querySelector('#pc').onchange = sync; m.querySelector('#pt').oninput = prev; m.querySelector('#pn').oninput = prev; sync();
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#ok').onclick = async () => {
      try { await rpc('create_installment_plan', { p_party: val(m, '#pc'), p_total: Number(val(m, '#pt')), p_count: Number(val(m, '#pn')), p_start: val(m, '#ps'), p_every_days: Number(val(m, '#pe')), p_notes: val(m, '#po') || null }); m.remove(); toast('✔'); render(); } catch { }
    };
  }
  async function planDetail(r) {
    let ins = []; try { ins = (await q(sb.from('installments').select('seq,due_date,amount,paid').eq('plan_id', r.id).order('seq'))) || []; } catch { }
    await loadAccounts();
    const t0 = today(); const next = ins.find(x => Number(x.paid) < Number(x.amount));
    const m = modal(`<h2>🗓 ${h(r.party_name)} <small class="mut">#${r.plan_no}</small></h2>
      <div class="mut">${T('المتبقي', 'Remaining', 'Baki')}: <b>${money(r.remaining)} ${h(cur())}</b> ${T('من', 'of', 'dari')} ${money(r.total)}</div>
      <table style="margin-top:6px"><tr><th>#</th><th>${T('الاستحقاق', 'Due', 'Tarikh')}</th><th>${T('المبلغ', 'Amount', 'Jumlah')}</th><th>${T('المدفوع', 'Paid', 'Dibayar')}</th></tr>${ins.map(x => { const done = Number(x.paid) >= Number(x.amount), late = !done && x.due_date < t0; return `<tr class="${late ? 'bad' : ''}"><td>${x.seq}</td><td>${h(x.due_date)}${late ? ' ⚠' : ''}</td><td>${money(x.amount)}</td><td>${done ? '✔ ' : ''}${money(x.paid)}</td></tr>`; }).join('')}</table>
      ${r.status === 'active' && !isRO() ? `<label>${T('دفعة جديدة', 'New payment', 'Bayaran baharu')}</label><div class="row"><input id="pa" type="number" step="any" min="0" value="${next ? round(Number(next.amount) - Number(next.paid)) : ''}"><select id="pk">${S.accounts.map(a => `<option value="${a.id}">${h(a.name)}</option>`).join('')}</select></div><button class="pri" id="pp" style="margin-top:6px">${T('تسجيل الدفعة', 'Record payment', 'Rekod')}</button>` : ''}
      <div class="row" style="margin-top:10px">${r.phone ? `<button class="auto" id="wa">📤 ${T('تذكير', 'Remind', 'Peringatan')}</button>` : ''}${r.status === 'active' && !isRO() ? `<button class="auto" id="vd">${T('إلغاء الخطة', 'Cancel plan', 'Batal pelan')}</button>` : ''}<button id="cx">${t('close')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    const pp = m.querySelector('#pp'); if (pp) pp.onclick = async () => { const a = Number(val(m, '#pa')); if (!(a > 0)) return toast(T('اكتب مبلغاً صحيحاً', 'Enter a valid amount', 'Masukkan jumlah'), true); pp.disabled = true; try { await rpc('pay_installment', { p_plan: r.id, p_amount: a, p_payment_account: val(m, '#pk') }); S.parties = null; m.remove(); toast('✔'); render(); } catch { pp.disabled = false; } };
    const wa = m.querySelector('#wa'); if (wa) wa.onclick = () => { const nx = next ? `${next.due_date} (${money(round(Number(next.amount) - Number(next.paid)))} ${cur()})` : ''; window.open(waLink(r.phone, `${T('السلام عليكم', 'Hello', 'Salam')} ${r.party_name}\n${T('تذكير بقسطكم لدى', 'A reminder of your installment at', 'Peringatan ansuran di')} ${S.ctx.tenant.name}\n${T('القسط القادم', 'Next due', 'Seterusnya')}: ${nx}\n${T('المتبقي', 'Remaining', 'Baki')}: ${money(r.remaining)} ${cur()}`), '_blank'); };
    const vd = m.querySelector('#vd'); if (vd) vd.onclick = async () => { const why = prompt(T('سبب إلغاء الخطة؟', 'Reason?', 'Sebab?')); if (!why || why.trim().length < 3) return; try { await rpc('void_installment_plan', { p_plan: r.id, p_reason: why }); m.remove(); toast('✔'); render(); } catch { } };
  }

  /* ================= الفروع والتحويل ================= */
  async function viewBranches(v) {
    if (!['owner', 'manager', 'accountant', 'storekeeper', 'support_readonly'].includes(S.ctx.role)) { v.innerHTML = ''; return; }
    const tab = S.brTab || (S.brTab = 'br');
    v.innerHTML = `<h2>🏬 ${t('branches')}</h2><div class="row"><button id="b1" class="${tab === 'br' ? 'pri' : ''}">${T('الفروع', 'Branches', 'Cawangan')}</button><button id="b2" class="${tab === 'tr' ? 'pri' : ''}">${T('تحويلات المخزون', 'Stock transfers', 'Pindahan stok')}</button>${canMoney() ? `<button id="b3" class="${tab === 'rp' ? 'pri' : ''}">${T('تقرير الفروع', 'Branch report', 'Laporan')}</button>` : ''}</div><div id="bb" style="margin-top:10px"><div class="mut">${t('loading')}</div></div>`;
    v.querySelector('#b1').onclick = () => { S.brTab = 'br'; viewBranches(v); }; v.querySelector('#b2').onclick = () => { S.brTab = 'tr'; viewBranches(v); };
    const b3 = v.querySelector('#b3'); if (b3) b3.onclick = () => { S.brTab = 'rp'; viewBranches(v); };
    const box = v.querySelector('#bb'); let br = []; try { br = (await rpc('list_branches')) || []; } catch { }
    if (tab === 'br') return branchesTab(box, br, v);
    if (tab === 'tr') return transfersTab(box, br);
    return reportTab(box);
  }
  async function branchesTab(box, br, v) {
    let staff = []; if (isOwner()) { try { staff = (await q(sb.from('profiles').select('user_id,full_name,role,branch_id').order('full_name'))) || []; } catch { } }
    const main = br.find(b => b.is_main);
    box.innerHTML = `<div class="mut" style="margin-bottom:8px">${T('الفرع الرئيسي موجود دائماً. أضف فروعاً ثم اربط كل موظف بفرعه: مبيعاته ومشترياته ومخزونه تُحسب على فرعه. من صفحة «الصناديق» حدّد لمن يتبع كل صندوق (فرع، عدة فروع، أو الشركة ككل)، وكل مصروف يسألك على من يُحمَّل. من لا فرع له يتبع الرئيسي.', 'The main branch always exists. Add branches and assign each employee: their sales/purchases count for their branch and stock is deducted from it. No branch = main.', 'Cawangan utama sentiasa wujud.')}</div>
      ${isOwner() ? `<div class="row"><input id="bn" placeholder="${T('اسم الفرع الجديد', 'New branch name', 'Nama cawangan')}"><button class="pri auto" id="ba">＋ ${T('إضافة', 'Add', 'Tambah')}</button></div>` : ''}
      ${br.map(b => `<div class="card" style="margin:8px 0;padding:10px"><div class="row" style="flex-wrap:nowrap;justify-content:space-between"><div><b>${h(b.name)}</b> ${b.is_main ? '<span class="tag">★</span>' : ''} ${b.is_active ? '' : `<span class="tag bad">${T('موقوف', 'Inactive', 'Tidak aktif')}</span>`}<div class="mut" style="font-size:13px">${T('موظفون', 'Staff', 'Staf')}: ${b.staff_count} · ${T('إجمالي الكميات', 'Total qty', 'Jumlah')}: ${+Number(b.stock_qty).toFixed(2)}</div></div>
      <div class="row" style="flex-wrap:nowrap"><button class="auto sm" data-st="${b.id}">📦</button>${isOwner() && !b.is_main ? `<button class="auto sm" data-rn="${b.id}">✏</button><button class="auto sm" data-tg="${b.id}" data-a="${b.is_active}">${b.is_active ? '⏸' : '▶'}</button>` : ''}</div></div></div>`).join('')}
      ${isOwner() ? `<h3 style="margin-top:14px">${T('موظفو المحل وفروعهم', 'Staff & their branch', 'Staf dan cawangan')}</h3>${staff.map(s => `<div class="row" style="flex-wrap:nowrap;align-items:center;margin:4px 0"><span style="flex:1">${h(s.full_name || '—')} <small class="mut">${h(s.role)}</small></span><select data-su="${s.user_id}">${br.filter(b => b.is_active).map(b => `<option value="${b.id}" ${(s.branch_id === b.id || (!s.branch_id && b.is_main)) ? 'selected' : ''}>${h(b.name)}</option>`).join('')}</select></div>`).join('')}` : ''}`;
    const ba = box.querySelector('#ba'); if (ba) ba.onclick = async () => { const n = val(box, '#bn').trim(); if (!n) return; try { await rpc('save_branch', { p_id: null, p_name: n, p_active: true }); toast('✔'); viewBranches(v); } catch { } };
    box.querySelectorAll('[data-rn]').forEach(b => b.onclick = async () => { const cur0 = br.find(x => x.id === b.dataset.rn); const n = prompt(T('الاسم الجديد', 'New name', 'Nama baharu'), cur0.name); if (!n) return; try { await rpc('save_branch', { p_id: cur0.id, p_name: n, p_active: cur0.is_active }); viewBranches(v); } catch { } });
    box.querySelectorAll('[data-tg]').forEach(b => b.onclick = async () => { const cur0 = br.find(x => x.id === b.dataset.tg); try { await rpc('save_branch', { p_id: cur0.id, p_name: cur0.name, p_active: !cur0.is_active }); viewBranches(v); } catch { } });
    box.querySelectorAll('[data-su]').forEach(s => s.onchange = async () => { try { await rpc('set_user_branch', { p_user: s.dataset.su, p_branch: s.value }); toast('✔'); } catch { viewBranches(v); } });
    box.querySelectorAll('[data-st]').forEach(b => b.onclick = async () => {
      let rows = []; try { rows = (await rpc('branch_stock', { p_branch: b.dataset.st })) || []; } catch { return; }
      const nm = br.find(x => x.id === b.dataset.st).name;
      const m = modal(`<h2>📦 ${h(nm)}</h2>${rows.length ? `<table><tr><th>${T('الصنف', 'Item', 'Item')}</th><th>${T('الكمية', 'Qty', 'Kuantiti')}</th></tr>${rows.map(r => `<tr class="${Number(r.qty) < 0 ? 'bad' : ''}"><td>${h(r.name)}</td><td>${+Number(r.qty).toFixed(3)} ${h(r.base_unit || '')}${Number(r.qty) < 0 ? ' ⚠' : ''}</td></tr>`).join('')}</table>` : `<div class="mut">${T('لا يوجد مخزون', 'No stock', 'Tiada stok')}</div>`}<div class="mut" style="font-size:12px;margin-top:6px">${T('⚠ سالب = بيع من هذا الفرع أكثر مما حُوّل إليه. حوّل بضاعة له لتصحيحه.', '⚠ negative = sold here more than transferred in. Transfer stock to fix.', '⚠ negatif = jualan melebihi pindahan.')}</div><button id="cx" style="margin-top:10px">${t('close')}</button>`);
      m.querySelector('#cx').onclick = () => m.remove();
    });
  }
  async function transfersTab(box, br) {
    const act = br.filter(b => b.is_active); const name = id => (br.find(b => b.id === id) || {}).name || '—';
    let rows = []; try { rows = (await q(sb.from('stock_transfers').select('*').order('created_at', { ascending: false }).limit(200))) || []; } catch { }
    const can = ['owner', 'manager', 'storekeeper'].includes(S.ctx.role) && !isRO();
    box.innerHTML = `${can ? `<button class="pri" id="nt" ${act.length < 2 ? 'disabled' : ''}>＋ ${T('تحويل جديد', 'New transfer', 'Pindahan baharu')}</button>${act.length < 2 ? `<div class="mut" style="font-size:13px">${T('أضف فرعاً ثانياً أولاً', 'Add a second branch first', 'Tambah cawangan kedua')}</div>` : ''}` : ''}
      <div style="margin-top:8px">${rows.length ? rows.map((r, i) => `<div class="card" style="margin:0 0 8px;padding:10px;cursor:pointer" data-i="${i}"><b>#${r.transfer_no}</b> ${h(name(r.from_branch))} ➜ ${h(name(r.to_branch))} ${r.status === 'void' ? `<span class="tag bad">${t('void_s')}</span>` : ''}<div class="mut" style="font-size:13px">${h(r.transfer_date)} · ${r.lines.length} ${T('صنف', 'items', 'item')}</div></div>`).join('') : `<div class="mut">${T('لا توجد تحويلات', 'No transfers', 'Tiada pindahan')}</div>`}</div>`;
    box.querySelectorAll('[data-i]').forEach(c => c.onclick = () => {
      const r = rows[c.dataset.i]; const html = `${docHead(T('تحويل مخزون رقم', 'Stock transfer No.', 'Pindahan stok No.') + ' ' + r.transfer_no)}<div>${h(r.transfer_date)}</div><div>${T('من', 'From', 'Dari')}: <b>${h(name(r.from_branch))}</b> ➜ ${T('إلى', 'To', 'Ke')}: <b>${h(name(r.to_branch))}</b></div><table style="width:100%;border-collapse:collapse;margin-top:8px" border="1" cellpadding="5"><tr><th>${T('الصنف', 'Item', 'Item')}</th><th>${T('الكمية', 'Qty', 'Kuantiti')}</th></tr>${r.lines.map(l => `<tr><td>${h(l.name)}</td><td>${+l.qty}</td></tr>`).join('')}</table>${r.notes ? `<p>${h(r.notes)}</p>` : ''}<p style="margin-top:30px">${T('المُسلِّم', 'Sender', 'Penghantar')}: ________ &nbsp; ${T('المستلم', 'Receiver', 'Penerima')}: ________</p>`;
      const m = modal(`<h2>#${r.transfer_no} ${r.status === 'void' ? `<span class="tag bad">${t('void_s')}</span>` : ''}</h2><div style="background:#fff;color:#000;padding:10px;border-radius:10px;max-height:46vh;overflow:auto">${html}</div>${r.void_reason ? `<div class="mut">📝 ${h(r.void_reason)}</div>` : ''}<div class="row" style="margin-top:10px"><button class="auto" id="pr">🖨 ${t('print')}</button>${r.status === 'posted' && ['owner', 'manager'].includes(S.ctx.role) && !isRO() ? `<button class="auto" id="vd">${T('إلغاء التحويل', 'Cancel transfer', 'Batal')}</button>` : ''}<button id="cx">${t('close')}</button></div>`);
      m.querySelector('#cx').onclick = () => m.remove(); m.querySelector('#pr').onclick = () => PP.printChoose(html, null);
      const vd = m.querySelector('#vd'); if (vd) vd.onclick = async () => { const why = prompt(T('سبب الإلغاء؟', 'Reason?', 'Sebab?')); if (!why || why.trim().length < 3) return; try { await rpc('void_stock_transfer', { p_id: r.id, p_reason: why }); S.products = null; m.remove(); toast('✔'); viewBranches($app.querySelector('#view')); } catch { } };
    });
    const nt = box.querySelector('#nt'); if (nt) nt.onclick = () => newTransfer(act);
  }
  async function newTransfer(act) {
    await loadProducts(true); const prods = S.products.filter(p => p.is_active !== false);
    const lines = []; const stockCache = {};
    const m = modal(`<h2>🔁 ${T('تحويل مخزون', 'Stock transfer', 'Pindahan stok')}</h2>
      <div class="row"><div><label>${T('من فرع', 'From', 'Dari')}</label><select id="tf">${act.map(b => `<option value="${b.id}">${h(b.name)}</option>`).join('')}</select></div><div><label>${T('إلى فرع', 'To', 'Ke')}</label><select id="tt">${act.map((b, i) => `<option value="${b.id}" ${i === 1 ? 'selected' : ''}>${h(b.name)}</option>`).join('')}</select></div></div>
      <label>${T('إضافة صنف', 'Add item', 'Tambah item')}</label><input id="ts" placeholder="${t('search')}" autocomplete="off"><div id="tr" style="max-height:120px;overflow:auto"></div>
      <div id="tl" style="margin-top:8px"></div><label>${t('notes')}</label><input id="tn">
      <div class="row" style="margin-top:12px"><button class="pri" id="ok">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    const avail = async id => { if (!stockCache[id]) { stockCache[id] = {}; try { (await rpc('branch_stock', { p_branch: id })).forEach(r => stockCache[id][r.product_id] = Number(r.qty)); } catch { } } return stockCache[id]; };
    const drawL = async () => { const a = await avail(val(m, '#tf')); m.querySelector('#tl').innerHTML = lines.length ? `<table>${lines.map((l, i) => `<tr><td>${h(l.p.name)}<br><small class="mut">${T('المتوفر', 'Available', 'Ada')}: ${+(a[l.p.id] || 0).toFixed(3)} ${h(l.p.base_unit || '')}</small></td><td><input type="number" step="any" min="0" data-q="${i}" value="${l.qty}" style="width:90px"></td><td><button class="auto sm" data-d="${i}">✕</button></td></tr>`).join('')}</table>` : '';
      m.querySelectorAll('[data-q]').forEach(e => e.onchange = () => { lines[+e.dataset.q].qty = Number(e.value); }); m.querySelectorAll('[data-d]').forEach(e => e.onclick = () => { lines.splice(+e.dataset.d, 1); drawL(); }); };
    const drawR = () => { const s = val(m, '#ts').trim().toLowerCase(); const l = s ? prods.filter(p => p.name.toLowerCase().includes(s)).slice(0, 12) : []; m.querySelector('#tr').innerHTML = l.map(p => `<button class="auto sm" data-p="${p.id}" style="margin:2px">${h(p.name)}</button>`).join(''); m.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const p = prods.find(x => x.id === b.dataset.p); if (!lines.find(x => x.p.id === p.id)) lines.push({ p, qty: 1 }); m.querySelector('#ts').value = ''; drawR(); drawL(); }); };
    m.querySelector('#ts').oninput = drawR; m.querySelector('#tf').onchange = drawL;
    m.querySelector('#ok').onclick = async () => {
      if (val(m, '#tf') === val(m, '#tt')) return toast(T('اختر فرعين مختلفين', 'Pick two different branches', 'Pilih dua cawangan'), true);
      if (!lines.length || lines.some(l => !(l.qty > 0))) return toast(T('أضف أصنافاً بكميات صحيحة', 'Add items with valid quantities', 'Tambah item'), true);
      const b = m.querySelector('#ok'); b.disabled = true;
      try { await rpc('create_stock_transfer', { p_from: val(m, '#tf'), p_to: val(m, '#tt'), p_date: today(), p_notes: val(m, '#tn') || null, p_lines: lines.map(l => ({ product_id: l.p.id, qty: l.qty })) }); S.products = null; m.remove(); toast('✔'); viewBranches($app.querySelector('#view')); } catch { b.disabled = false; }
    };
    drawL();
  }
  async function reportTab(box) {
    const d1 = today().slice(0, 8) + '01';
    box.innerHTML = `<div class="mut" style="margin-bottom:6px">${T('أرباح كل فرع على حدة، ثم بنود الشركة العامة (رواتب الإدارة وغيرها)، ثم إجمالي الشركة. اضغط اسم الفرع لرؤية تفاصيله.', 'Profit per branch, then company-level items, then the company total. Tap a row for details.', 'Untung setiap cawangan.')}</div><div class="row"><div><label>${t('from')}</label><input type="date" id="rf" value="${d1}"></div><div><label>${t('to')}</label><input type="date" id="rt" value="${today()}"></div></div><div id="rr" class="card tw" style="margin-top:8px"></div>`;
    const nm = r => r.k === 'company' ? '🏢 ' + T('بنود الشركة العامة', 'Company-level items', 'Perkara syarikat') : r.k === 'total' ? T('إجمالي الشركة', 'Company total', 'Jumlah syarikat') : r.name;
    const go = async () => { let rows = []; try { rows = (await rpc('report_branch_pnl', { p_from: val(box, '#rf'), p_to: val(box, '#rt') })) || []; } catch { return; }
      box.querySelector('#rr').innerHTML = `<table><tr><th>${T('الجهة', 'Unit', 'Unit')}</th><th>${T('الإيراد', 'Revenue', 'Hasil')}</th><th>${T('تكلفة البضاعة', 'COGS', 'Kos')}</th><th>${T('المصاريف', 'Expenses', 'Perbelanjaan')}</th><th>${T('الصافي', 'Net', 'Bersih')}</th><th>${T('الصناديق', 'Cash', 'Tunai')}</th></tr>${rows.map(r => `<tr data-k="${r.k}" style="${r.k === 'total' ? 'font-weight:700' : 'cursor:pointer'}"><td>${h(nm(r))}</td><td>${money(r.revenue)}</td><td>${money(r.cogs)}</td><td>${money(r.expenses)}</td><td class="${Number(r.net) < 0 ? 'bad' : ''}">${money(r.net)}</td><td>${money(r.cash)}</td></tr>`).join('')}</table><div class="mut" style="font-size:12px;margin-top:6px">${T('الصناديق: تُنسب للفرع إذا خُصّصت له وحده؛ المشتركة تظهر في سطر الشركة.', 'Cash: counted under a branch only if assigned to it alone; shared accounts show on the company line.', 'Tunai: akaun kongsi di baris syarikat.')}</div>`;
      box.querySelectorAll('tr[data-k]').forEach(tr => { const k = tr.dataset.k; if (k === 'total') return; tr.onclick = async () => {
        let d = []; try { d = (await rpc('report_profit_loss_scoped', { p_from: val(box, '#rf'), p_to: val(box, '#rt'), p_branch: k === 'company' ? null : k, p_company_only: k === 'company' })) || []; } catch { return; }
        const row = (r) => `<tr><td>${h(r.account_name || '')}</td><td>${money(r.amount)}</td></tr>`;
        const sec = (n, l) => { const x = d.filter(r => r.section === n); return x.length ? `<tr><th colspan="2">${l}</th></tr>${x.map(row).join('')}` : ''; };
        const np = d.find(r => r.section === 'net_profit'); const mm = modal(`<h2>${h(nm(rows.find(r => r.k === k)))}</h2><table>${sec('revenue', T('الإيرادات', 'Revenue', 'Hasil'))}${sec('cogs', T('تكلفة البضاعة', 'Cost of goods', 'Kos'))}${sec('expense', T('المصاريف', 'Expenses', 'Perbelanjaan'))}<tr><td><b>${T('الصافي', 'Net', 'Bersih')}</b></td><td><b>${money(np ? np.amount : 0)}</b></td></tr></table><button id="cx" style="margin-top:10px">${t('close')}</button>`); mm.querySelector('#cx').onclick = () => mm.remove(); }; });
    };
    box.querySelector('#rf').onchange = go; box.querySelector('#rt').onchange = go; go();
  }

  /* ================= سياق الفرع: «لمن؟» للمصروف والصندوق ================= */
  async function branchCtx(force) {
    if (S.br && S.brList && !force) return S.br;
    if (S.brMissing && !force) return S.br;
    const q0 = S.quiet; S.quiet = true;
    try { S.br = await rpc('my_branch'); S.brList = (await rpc('list_branches')) || []; } catch (e) { S.br = S.br || null; S.brList = S.brList || []; if (/my_branch|list_branches|schema cache|does not exist/i.test(String(e && e.message || e))) S.brMissing = true; } finally { S.quiet = q0; }
    return S.br;
  }
  const multi = () => !!(S.br && Number(S.br.active_count) > 1);
  /* هل الصندوق متاح لفرعي؟ (فارغ = للشركة ككل) */
  const acctOk = a => !multi() || !a.branch_ids || !a.branch_ids.length || a.branch_ids.includes(S.br.id);
  const brName = id => ((S.brList || []).find(b => b.id === id) || {}).name || '—';
  const acctTag = a => !a.branch_ids || !a.branch_ids.length ? '🏢 ' + T('الشركة ككل', 'Whole company', 'Seluruh syarikat') : '🏬 ' + a.branch_ids.map(brName).join('، ');

  /* كتلة «على من يُحمَّل؟» داخل نافذة المصروف. تعيد دالة get() تُرجع وسائط الـ RPC */
  function scopeBlock(m, holder, getAmt, opt) {
    opt = opt || {};
    const el = typeof holder === 'string' ? m.querySelector(holder) : holder; if (!el || !multi() || !['owner', 'manager', 'accountant'].includes(S.ctx.role)) return () => ({});
    const act = (S.brList || []).filter(b => b.is_active);
    el.innerHTML = `<label>🏬 ${T('على من يُحمَّل هذا المصروف؟', 'Who bears this expense?', 'Siapa menanggung perbelanjaan ini?')}</label>
      <select id="scs"><option value="mine">${T('فرعي', 'My branch', 'Cawangan saya')}: ${h(S.br.name)}</option>${act.filter(b => b.id !== S.br.id).map(b => `<option value="b:${b.id}">${h(b.name)}</option>`).join('')}<option value="company">🏢 ${T('الشركة ككل', 'Whole company', 'Seluruh syarikat')}</option>${opt.noSplit ? '' : `<option value="split">➗ ${T('تقسيم على عدة فروع / الشركة…', 'Split across branches / company…', 'Bahagikan…')}</option>`}</select>
      <div id="scx" style="display:none;margin-top:6px"></div>`;
    const sel = el.querySelector('#scs'), box = el.querySelector('#scx');
    const parts = [...act.map(b => ({ k: b.id, n: b.name })), { k: 'company', n: '🏢 ' + T('الشركة ككل', 'Whole company', 'Seluruh syarikat') }];
    const drawSplit = () => {
      box.innerHTML = parts.map(p => `<div class="row" style="flex-wrap:nowrap;align-items:center;margin:3px 0"><span style="flex:1">${h(p.n)}</span><input type="number" step="any" min="0" data-sp="${p.k}" style="width:110px" inputmode="decimal"></div>`).join('') + `<div class="mut" id="spt" style="margin-top:4px"></div><button type="button" class="auto sm" id="speq">${T('قسّم بالتساوي على الفروع', 'Split equally across branches', 'Bahagi sama rata')}</button>`;
      const upd = () => { const tot = [...box.querySelectorAll('[data-sp]')].reduce((a, i) => a + (Number(i.value) || 0), 0); const am = Number(getAmt()) || 0; box.querySelector('#spt').innerHTML = `${T('المجموع', 'Total', 'Jumlah')}: <b class="${Math.abs(tot - am) < 0.005 ? '' : 'bad'}">${money(tot)}</b> / ${money(am)}`; };
      box.querySelectorAll('[data-sp]').forEach(i => i.oninput = upd);
      box.querySelector('#speq').onclick = () => { const am = Number(getAmt()) || 0; const bs = [...box.querySelectorAll('[data-sp]')].filter(i => i.dataset.sp !== 'company'); const each = Math.floor(am / bs.length * 100) / 100; let rest = round(am - each * bs.length); bs.forEach((i, ix) => { i.value = ix === 0 ? round(each + rest) : each; }); box.querySelector('[data-sp=company]').value = ''; upd(); };
      upd();
    };
    sel.onchange = () => { box.style.display = sel.value === 'split' ? '' : 'none'; if (sel.value === 'split') drawSplit(); };
    return () => {
      const v = sel.value;
      if (v === 'mine') return {};
      if (v === 'company') return { p_scope: 'company' };
      if (v.startsWith('b:')) return { p_scope: 'branch', p_branch: v.slice(2) };
      const sp = [...box.querySelectorAll('[data-sp]')].map(i => ({ branch: i.dataset.sp, amount: Number(i.value) || 0 })).filter(x => x.amount > 0);
      const tot = sp.reduce((a, x) => a + x.amount, 0); const am = Number(getAmt()) || 0;
      if (!sp.length || Math.abs(tot - am) >= 0.005) { const e = new Error(T('مجموع التقسيم يجب أن يساوي مبلغ المصروف', 'Split total must equal the expense amount', 'Jumlah bahagian mesti sama')); e.scope = true; throw e; }
      return { p_split: sp.map(x => ({ branch: x.branch, amount: round(x.amount) })) };
    };
  }

  /* نافذة: لأي فروع يتبع هذا الصندوق؟ */
  async function accountBranchesDialog(acc, done) {
    await branchCtx(); const act = (S.brList || []).filter(b => b.is_active); const cur0 = acc.branch_ids || [];
    const m = modal(`<h2>🏬 ${h(acc.name)}</h2><div class="mut" style="font-size:13px">${T('اختر لمن يتبع هذا الصندوق/الحساب: الشركة ككل (متاح لكل الفروع)، أو فرع واحد، أو عدة فروع.', 'Choose who owns this account: the whole company (all branches), one branch, or several.', 'Pilih pemilik akaun.')}</div>
      <label class="row" style="flex-wrap:nowrap;align-items:center;margin-top:8px"><input type="radio" name="sc" value="all" ${cur0.length ? '' : 'checked'} style="width:auto"> <span>🏢 ${T('الشركة ككل', 'Whole company', 'Seluruh syarikat')}</span></label>
      <label class="row" style="flex-wrap:nowrap;align-items:center"><input type="radio" name="sc" value="some" ${cur0.length ? 'checked' : ''} style="width:auto"> <span>🏬 ${T('فرع أو أكثر:', 'Branch(es):', 'Cawangan:')}</span></label>
      <div id="bl" style="margin-inline-start:24px">${act.map(b => `<label class="row" style="flex-wrap:nowrap;align-items:center"><input type="checkbox" data-b="${b.id}" ${cur0.includes(b.id) ? 'checked' : ''} style="width:auto"> <span>${h(b.name)}</span></label>`).join('')}</div>
      <div class="row" style="margin-top:12px"><button class="pri" id="ok">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelectorAll('[data-b]').forEach(c => c.onchange = () => { m.querySelector('[value=some]').checked = true; });
    m.querySelector('#ok').onclick = async () => {
      const all = m.querySelector('[value=all]').checked; const ids = all ? [] : [...m.querySelectorAll('[data-b]:checked')].map(c => c.dataset.b);
      if (!all && !ids.length) return toast(T('اختر فرعاً واحداً على الأقل أو «الشركة ككل»', 'Pick at least one branch or “Whole company”', 'Pilih sekurang-kurangnya satu'), true);
      try { await rpc('set_account_branches', { p_account: acc.id, p_branches: ids }); S.accounts = null; m.remove(); toast('✔'); if (done) done(); } catch { }
    };
  }

  /* مبدّل الفرع (للمالك والمدير) يظهر في الشريط العلوي */
  async function switchBranch() {
    await branchCtx(true); if (!multi()) return toast(T('لا يوجد إلا فرع واحد', 'Only one branch exists', 'Hanya satu cawangan'), true);
    if ((await outbox.list()).length) return toast(T('زامِن العمليات المعلّقة أولاً ثم بدّل الفرع', 'Sync pending items first, then switch branch', 'Segerakkan dahulu'), true);
    const act = S.brList.filter(b => b.is_active);
    const m = modal(`<h2>🏬 ${T('أنا أعمل الآن في فرع', 'I am working in branch', 'Saya bekerja di cawangan')}</h2><div class="mut" style="font-size:13px">${T('مبيعاتك ومشترياتك ومصاريفك وحركة مخزونك تُسجَّل على هذا الفرع.', 'Your sales, purchases, expenses and stock moves are recorded under this branch.', 'Rekod anda di bawah cawangan ini.')}</div>${act.map(b => `<button class="${b.id === S.br.id ? 'pri' : ''}" data-b="${b.id}" style="width:100%;margin-top:6px">${h(b.name)} ${b.id === S.br.id ? '✔' : ''}</button>`).join('')}<button id="cx" style="width:100%;margin-top:10px">${t('close')}</button>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelectorAll('[data-b]').forEach(b => b.onclick = async () => { if (b.dataset.b === S.br.id) return m.remove(); try { await rpc('switch_my_branch', { p_branch: b.dataset.b }); S.br = null; S.accounts = null; S.products = null; await branchCtx(true); m.remove(); toast('✔'); render(); } catch { } });
  }
  return { viewQuotes, viewInstallments, viewBranches, quoteFromCart, branchCtx, multi, acctOk, acctTag, scopeBlock, accountBranchesDialog, switchBranch };
})();
