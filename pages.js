/* ====== أَبْصِر — صفحات: النسخ الاحتياطي والاستيراد، رأس المال والأصول، الملاحظات ====== */
const PG = (() => {
  const L = (a, e) => tr(a, e);
  const today = () => new Date().toISOString().slice(0, 10);
  const num = x => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
  const dnow = () => new Date().toLocaleString();
  const stars = n => n ? '★'.repeat(n) + '☆'.repeat(5 - n) : '';

  /* نافذة سؤال نصي (بدل prompt) */
  function askText(title, label, ok) {
    return new Promise(res => {
      const m = modal(`<h3>${h(title)}</h3><label>${h(label)}</label><textarea id="tx" rows="3" maxlength="300"></textarea><div class="row" style="margin-top:12px"><button class="pri" id="y">${h(ok || t('save'))}</button><button id="n">${h(t('cancel'))}</button></div>`);
      let done = false; const fin = v => { if (done) return; done = true; m.remove(); res(v); };
      m.querySelector('#y').onclick = () => { const v = val(m, '#tx').trim(); if (v.length < 2) return toast(L('اكتب السبب', 'Enter a reason'), true); fin(v); };
      m.querySelector('#n').onclick = () => fin(null); m.addEventListener('click', e => { if (e.target === m) fin(null); }); m.querySelector('#tx').focus();
    });
  }

  /* ================== النسخ الاحتياطي والاستيراد ================== */
  const BK_KEY = () => 'absir_lastbackup_' + (S.ctx.tenant_id || '');
  async function pageAll(table, select, order, onProg) {
    const out = []; const step = 1000; const MAX = 300000;
    for (let from = 0; from < MAX; from += step) {
      const { data, error } = await sb.from(table).select(select).order(order).range(from, from + step - 1);
      if (error) throw error; out.push(...data); if (onProg) onProg(table, out.length);
      if (data.length < step) break;
    }
    return out;
  }
  const BK_TABLES = [
    ['accounts', '*', 'code'], ['payment_accounts', '*', 'id'], ['categories', '*', 'id'], ['products', '*, product_units(*)', 'id'], ['party_balances', '*', 'party_id'],
    ['sales_invoices', '*, sales_invoice_lines(*), sales_payments(*)', 'id'], ['purchase_invoices', '*, purchase_invoice_lines(*)', 'id'], ['receipts', '*', 'id'], ['payment_vouchers', '*', 'id'],
    ['expense_bills', '*', 'id'], ['partners', '*', 'id'], ['partner_tx', '*', 'id'], ['fixed_assets', '*', 'id'], ['journal_entries', '*', 'id'], ['journal_lines', '*', 'id']
  ];
  async function fullBackup(btn) {
    if (isOff()) return needNet();
    const m = modal(`<h3>💾 ${h(L('جارٍ تجهيز النسخة الاحتياطية…', 'Preparing backup…'))}</h3><div id="pg" class="mut">…</div><p class="mut" style="font-size:13px">${h(L('لا تغلق الصفحة. قد تستغرق دقائق إذا كانت بياناتك كبيرة.', 'Do not close the page. Large data may take minutes.'))}</p>`);
    const data = {}; const skipped = [];
    try {
      for (const [tb, sel, ord] of BK_TABLES) {
        try { data[tb] = await pageAll(tb, sel, ord, (n, c) => { const e = m.querySelector('#pg'); if (e) e.textContent = `${n}: ${c}`; }); }
        catch (e) { if (['accounts', 'products', 'party_balances', 'sales_invoices'].includes(tb)) throw e; skipped.push(tb); }
      }
      const pack = { app: 'absir', format: 1, exported_at: new Date().toISOString(), tenant: { id: S.ctx.tenant_id, name: S.ctx.tenant.name, currency: cur() }, skipped, tables: data };
      const blob = new Blob([JSON.stringify(pack)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `absir-backup-${(S.ctx.tenant.slug || 'shop')}-${today()}.json`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      try { localStorage.setItem(BK_KEY(), String(Date.now())); } catch {}
      m.remove(); toast('✓ ' + L('تم تنزيل النسخة الاحتياطية', 'Backup downloaded')); if (btn) viewBackup($app.querySelector('#view'));
    } catch (e) { m.remove(); toast(L('تعذر إكمال النسخة: ', 'Backup failed: ') + (e.message || e), true); }
  }

  /* ===== نسخة Excel كاملة: ملف واحد بعدة أوراق ===== */
  const AR = { party_no: 'رقم', name: 'الاسم', phone: 'الجوال', credit_limit: 'سقف الدين', balance: 'الرصيد', invoice_no: 'رقم الفاتورة', invoice_date: 'التاريخ', subtotal: 'المجموع', discount: 'الخصم', tax_amount: 'الضريبة', total: 'الإجمالي', paid_amount: 'المدفوع', due_amount: 'المتبقي', status: 'الحالة', void_reason: 'سبب الإلغاء', notes: 'ملاحظات', created_at: 'وقت الإنشاء', product_no: 'رقم الصنف', base_unit: 'الوحدة', qty_on_hand: 'الكمية', barcode: 'الباركود', qty: 'الكمية', unit_price: 'سعر الوحدة', line_total: 'إجمالي البند', entry_date: 'التاريخ', memo: 'البيان', debit: 'مدين', credit: 'دائن', code: 'الرقم', type: 'النوع', amount: 'المبلغ', category: 'الفئة', description: 'الوصف', kind: 'النوع', method: 'الطريقة', _units: 'الوحدات والأسعار', description: 'الوصف', source_type: 'المصدر', entry_no: 'رقم القيد' };
  const scalar = (rows, skip) => { const keys = []; rows.forEach(r => Object.keys(r).forEach(k => { if (!keys.includes(k) && (r[k] === null || typeof r[k] !== 'object') && !['tenant_id', 'journal_entry_id', 'void_entry_id', 'voided_by', 'created_by'].includes(k) && !(skip || []).includes(k)) keys.push(k); })); return keys; };
  const tableSheet = (name, rows, extra) => { const ks = scalar(rows); const ex = extra || []; return { name, rows: [[...ex.map(e => e[0]), ...ks.map(k => AR[k] || k)], ...rows.map(r => [...ex.map(e => e[1](r)), ...ks.map(k => { const v = r[k]; return typeof v === 'boolean' ? (v ? 'نعم' : 'لا') : v; })])] }; };
  async function fullExcel(btn) {
    if (isOff()) return needNet();
    const m = modal(`<h3>📗 ${h(L('جارٍ تجهيز ملف Excel…', 'Preparing Excel file…'))}</h3><div id="pg" class="mut">…</div><p class="mut" style="font-size:13px">${h(L('لا تغلق الصفحة.', 'Do not close the page.'))}</p>`);
    const D = {}; const miss = [];
    try {
      for (const [tb, sel, ord] of BK_TABLES) { try { D[tb] = await pageAll(tb, sel, ord, (n, c) => { const e = m.querySelector('#pg'); if (e) e.textContent = `${n}: ${c}`; }); } catch (e) { if (['products', 'party_balances', 'sales_invoices'].includes(tb)) throw e; D[tb] = []; miss.push(tb); } }
      const pn = {}; (D.party_balances || []).forEach(p => { pn[p.party_id] = p.name; }); const prn = {}; (D.products || []).forEach(p => { prn[p.id] = p.name; });
      const acc = {}; (D.accounts || []).forEach(a => { acc[a.id] = a; }); const ent = {}; (D.journal_entries || []).forEach(e => { ent[e.id] = e; });
      const inv = {}; (D.sales_invoices || []).forEach(i => { inv[i.id] = i; });
      const bal = {}; (D.journal_lines || []).forEach(l => { bal[l.account_id] = (bal[l.account_id] || 0) + num(l.debit) - num(l.credit); });
      const stl = s => ({ posted: 'مرحّلة', void: 'ملغاة' }[s] || s);
      const sheets = [];
      const custs = (D.party_balances || []).filter(p => p.is_customer), sups = (D.party_balances || []).filter(p => p.is_supplier);
      const sum = [[L('البند', 'Item'), L('القيمة', 'Value')], [L('المحل', 'Shop'), S.ctx.tenant.name], [L('تاريخ النسخة', 'Backup date'), new Date().toLocaleString()], [L('العملة', 'Currency'), cur()],
        [L('عدد الفواتير (غير الملغاة)', 'Invoices'), (D.sales_invoices || []).filter(i => i.status !== 'void').length], [L('عدد الفواتير الملغاة', 'Voided'), (D.sales_invoices || []).filter(i => i.status === 'void').length], [L('إجمالي المبيعات', 'Total sales'), (D.sales_invoices || []).filter(i => i.status !== 'void').reduce((a, i) => a + num(i.total), 0)],
        [L('عدد العملاء', 'Customers'), custs.length], [L('مجموع ما على العملاء', 'Customers owe us'), custs.reduce((a, p) => a + Math.max(0, num(p.balance)), 0)], [L('عدد الموردين', 'Suppliers'), sups.length], [L('مجموع ما علينا للموردين', 'We owe suppliers'), sups.reduce((a, p) => a + Math.max(0, -num(p.balance)), 0)], [L('عدد الأصناف', 'Products'), (D.products || []).length], [L('عدد القيود المحاسبية', 'Journal entries'), (D.journal_entries || []).length]];
      sheets.push({ name: L('ملخص', 'Summary'), rows: sum });
      sheets.push(tableSheet(L('الفواتير', 'Invoices'), (D.sales_invoices || []).slice().sort((a, b) => num(a.invoice_no) - num(b.invoice_no)).map(i => ({ ...i, status: stl(i.status) })), [[L('العميل', 'Customer'), r => pn[r.party_id] || L('زبون عادي', 'Walk-in')]]));
      const lines = []; (D.sales_invoices || []).forEach(i => (i.sales_invoice_lines || []).forEach(l => lines.push({ ...l, _inv: i })));
      sheets.push({ name: L('بنود الفواتير', 'Invoice lines'), rows: (() => { const ks = scalar(lines.map(l => { const { _inv, ...r } = l; return r; }), ['invoice_id', 'id', 'product_id', 'unit_id']); return [[L('رقم الفاتورة', 'Invoice'), L('التاريخ', 'Date'), L('العميل', 'Customer'), L('الصنف', 'Product'), ...ks.map(k => AR[k] || k)], ...lines.map(l => [l._inv.invoice_no, l._inv.invoice_date, pn[l._inv.party_id] || L('زبون عادي', 'Walk-in'), prn[l.product_id] || '', ...ks.map(k => l[k])])]; })() });
      sheets.push({ name: L('العملاء وأرصدتهم', 'Customers & balances'), rows: [[L('رقم', 'No.'), L('الاسم', 'Name'), L('الجوال', 'Phone'), L('سقف الدين', 'Credit limit'), L('الرصيد', 'Balance'), L('الحالة', 'State'), L('فعّال', 'Active')], ...custs.map(p => [p.party_no, p.name, p.phone, num(p.credit_limit), Math.abs(num(p.balance)), num(p.balance) > 0 ? L('عليه', 'Owes us') : (num(p.balance) < 0 ? L('له', 'Credit') : ''), p.is_active ? L('نعم', 'Yes') : L('لا', 'No')])] });
      sheets.push({ name: L('الموردون', 'Suppliers'), rows: [[L('رقم', 'No.'), L('الاسم', 'Name'), L('الجوال', 'Phone'), L('الرصيد', 'Balance'), L('الحالة', 'State')], ...sups.map(p => [p.party_no, p.name, p.phone, Math.abs(num(p.balance)), num(p.balance) < 0 ? L('علينا له', 'We owe') : (num(p.balance) > 0 ? L('له علينا', 'Owes us') : '')])] });
      sheets.push(tableSheet(L('الأصناف', 'Products'), (D.products || []).map(p => { const { product_units, ...r } = p; return { ...r, _units: (product_units || []).map(u => `${u.unit_name}:${u.sale_price}`).join(' | ') }; }), []));
      sheets.push(tableSheet(L('المشتريات', 'Purchases'), (D.purchase_invoices || []).map(p => { const { purchase_invoice_lines, ...r } = p; return r; }), [[L('المورد', 'Supplier'), r => pn[r.party_id] || '']]));
      sheets.push(tableSheet(L('المصاريف', 'Expenses'), D.expense_bills || []));
      sheets.push(tableSheet(L('سندات القبض', 'Receipts'), D.receipts || [], [[L('الجهة', 'Party'), r => pn[r.party_id] || '']]));
      sheets.push(tableSheet(L('سندات الدفع', 'Payment vouchers'), D.payment_vouchers || [], [[L('الجهة', 'Party'), r => pn[r.party_id] || '']]));
      sheets.push({ name: L('كل الحركات المالية', 'All financial movements'), rows: [[L('التاريخ', 'Date'), L('رقم القيد', 'Entry'), L('البيان', 'Memo'), L('الحساب', 'Account'), L('الجهة', 'Party'), L('مدين', 'Debit'), L('دائن', 'Credit'), L('ملاحظة', 'Note'), L('الحالة', 'State')], ...(D.journal_lines || []).map(l => { const e = ent[l.entry_id] || {}; return [e.entry_date, e.entry_no ?? '', e.memo || e.description || '', (acc[l.account_id] || {}).name_ar || '', pn[l.party_id] || '', num(l.debit), num(l.credit), l.memo || '', e.reverses_entry_id ? L('قيد عكسي (إلغاء)', 'Reversal') : '']; }).sort((a, b) => String(a[0]).localeCompare(String(b[0])))] });
      sheets.push({ name: L('الحسابات والأرصدة', 'Accounts & balances'), rows: [[L('الرقم', 'Code'), L('الحساب', 'Account'), L('النوع', 'Type'), L('الرصيد (مدين − دائن)', 'Balance (Dr−Cr)')], ...(D.accounts || []).map(a => [a.code, a.name_ar, a.type || '', Math.round((bal[a.id] || 0) * 10000) / 10000])] });
      sheets.push(tableSheet(L('الصناديق والبنوك', 'Cash & banks'), D.payment_accounts || []));
      sheets.push(tableSheet(L('الشركاء', 'Partners'), D.partners || [])); sheets.push(tableSheet(L('حركة الشركاء', 'Partner transactions'), D.partner_tx || [], [[L('الشريك', 'Partner'), r => ((D.partners || []).find(x => x.id === r.partner_id) || {}).name || '']]));
      sheets.push(tableSheet(L('الأصول الثابتة', 'Fixed assets'), D.fixed_assets || []));
      const blob = XL.build(sheets); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `absir-${(S.ctx.tenant.slug || 'shop')}-${today()}.xlsx`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      try { localStorage.setItem(BK_KEY(), String(Date.now())); } catch { }
      m.remove(); toast('✓ ' + L('تم تنزيل ملف Excel الكامل', 'Full Excel downloaded')); if (btn) viewBackup($app.querySelector('#view'));
    } catch (e) { m.remove(); toast(L('تعذر إكمال الملف: ', 'Export failed: ') + (e.message || e), true); }
  }
  const flat = v => v == null ? '' : (typeof v === 'object' ? JSON.stringify(v) : v);
  async function csvExport(name, table, select, order) {
    if (isOff()) return needNet();
    try {
      const rows = await pageAll(table, select, order); if (!rows.length) return toast(t('none'), 'w');
      const keys = []; rows.forEach(r => Object.keys(r).forEach(k => { if (!keys.includes(k) && typeof r[k] !== 'object') keys.push(k); }));
      downloadCSV(name, [keys, ...rows.map(r => keys.map(k => flat(r[k])))]);
    } catch (e) { toast(e.message || String(e), true); }
  }

  function parseCSV(text) {
    text = String(text).replace(/^﻿/, ''); const first = text.split(/\r?\n/)[0] || '';
    const delim = [',', ';', '\t'].map(d => [d, first.split(d).length]).sort((a, b) => b[1] - a[1])[0][0];
    const rows = []; let row = [], cur = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true; else if (c === delim) { row.push(cur); cur = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some(x => String(x).trim() !== '')) rows.push(row); row = []; }
      else cur += c;
    }
    row.push(cur); if (row.some(x => String(x).trim() !== '')) rows.push(row);
    return rows;
  }
  const norm = s => String(s ?? '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[‎‏]/g, '').trim();
  const numStr = s => { let x = norm(s).replace(/\s/g, ''); if (x === '') return ''; if (x.includes('.') && x.includes(',')) x = x.replace(/,/g, ''); else if (/^\d{1,3}(,\d{3})+$/.test(x)) x = x.replace(/,/g, ''); else x = x.replace(',', '.'); return /^[-+]?\d*\.?\d+$/.test(x) ? x : 'NaN'; };
  const FIELDS = {
    products: { name: ['name', 'الاسم', 'اسم الصنف', 'الصنف', 'اسم المنتج', 'المنتج', 'product'], unit: ['unit', 'الوحدة', 'وحدة'], barcode: ['barcode', 'الباركود', 'باركود'], price: ['price', 'sale_price', 'سعر البيع', 'السعر', 'سعر المفرق', 'سعر'], wholesale: ['wholesale', 'سعر الجملة', 'جملة'], cost: ['cost', 'التكلفة', 'سعر التكلفة', 'سعر الشراء', 'تكلفة'], qty: ['qty', 'quantity', 'الكمية', 'المخزون', 'كمية'], min_alert: ['min_alert', 'حد التنبيه', 'الحد الأدنى'], category: ['category', 'الفئة', 'التصنيف', 'فئة'] },
    parties: { name: ['name', 'الاسم', 'اسم'], phone: ['phone', 'الهاتف', 'الجوال', 'رقم الهاتف', 'موبايل', 'تلفون'], type: ['type', 'النوع'], opening: ['opening', 'opening_balance', 'الرصيد', 'رصيد', 'الرصيد الافتتاحي', 'رصيد افتتاحي'] }
  };
  const NUMF = new Set(['price', 'wholesale', 'cost', 'qty', 'min_alert', 'opening']);
  function mapRows(kind, rows) {
    const head = rows[0].map(x => norm(x).toLowerCase()); const map = {}; const unknown = [];
    head.forEach((hd, i) => { const f = Object.keys(FIELDS[kind]).find(k => FIELDS[kind][k].some(a => a.toLowerCase() === hd)); if (f && map[f] == null) map[f] = i; else if (hd) unknown.push(rows[0][i]); });
    const out = []; const bad = [];
    rows.slice(1).forEach((r, ix) => {
      const o = {}; Object.keys(map).forEach(f => { let v = r[map[f]]; v = NUMF.has(f) ? numStr(v) : norm(v); o[f] = v; });
      if (!o.name) { bad.push({ row: ix + 2, msg: L('الاسم فارغ', 'Name empty') }); return; }
      const nanf = Object.keys(o).find(f => o[f] === 'NaN'); if (nanf) { bad.push({ row: ix + 2, name: o.name, msg: L('رقم غير صحيح في عمود ', 'Invalid number in column ') + nanf }); return; }
      if (kind === 'parties' && o.type) { const tp = o.type.toLowerCase(); o.type = /مورد|supplier|vendor/.test(tp) ? 'supplier' : 'customer'; }
      out.push(o);
    });
    return { map, unknown, rows: out, bad };
  }
  const TEMPLATES = {
    products: [['الاسم', 'الوحدة', 'الباركود', 'سعر البيع', 'سعر الجملة', 'التكلفة', 'الكمية', 'حد التنبيه', 'الفئة'], ['حليب 1 لتر', 'علبة', '', '6.5', '6', '5', '24', '5', 'ألبان'], ['أرز 5 كيلو', 'كيس', '', '32', '30', '26', '10', '3', 'مواد غذائية']],
    customers: [['الاسم', 'الهاتف', 'الرصيد'], ['أحمد محمد', '0599123456', '150'], ['محل النور', '', '0']],
    suppliers: [['الاسم', 'الهاتف', 'الرصيد'], ['شركة الأمل للتوزيع', '0599000000', '1200']]
  };
  function importBox(v) {
    const can = { products: ['owner', 'manager', 'storekeeper'].includes(role()), customers: ['owner', 'manager', 'accountant'].includes(role()), suppliers: ['owner', 'manager', 'accountant'].includes(role()) };
    const kinds = ['products', 'customers', 'suppliers'].filter(k => can[k]);
    const c = document.createElement('div'); c.className = 'card'; c.style.marginTop = '12px';
    if (!kinds.length || isRO()) { return null; }
    const KL = { products: L('الأصناف', 'Products'), customers: L('العملاء', 'Customers'), suppliers: L('الموردين', 'Suppliers') };
    c.innerHTML = `<h3>⬆ ${h(L('استيراد بيانات من ملف (Excel / CSV)', 'Import from a file (Excel / CSV)'))}</h3>
     <p class="mut">${h(L('جهّز ملفك في Excel ثم احفظه بصيغة CSV (ملف ‹ حفظ باسم ‹ CSV UTF-8). الصف الأول عناوين الأعمدة.', 'Prepare in Excel then save as CSV (UTF-8). First row = column headers.'))}</p>
     <div class="row"><select id="ik">${kinds.map(k => `<option value="${k}">${h(KL[k])}</option>`).join('')}</select><button class="auto" id="itp">📄 ${h(L('تنزيل ملف نموذجي', 'Download template'))}</button></div>
     <input id="if" type="file" accept=".csv,text/csv,.txt" style="margin-top:8px"><div id="ip" style="margin-top:10px"></div>`;
    const getKind = () => c.querySelector('#ik').value;
    c.querySelector('#itp').onclick = () => downloadCSV('template-' + getKind(), TEMPLATES[getKind()]);
    c.querySelector('#if').onchange = async e => {
      const f = e.target.files[0]; const box = c.querySelector('#ip'); if (!f) return; if (f.size > 8 * 1024 * 1024) { box.innerHTML = `<div class="warnx">${h(L('الملف كبير (أكبر من 8 ميغابايت)', 'File too large'))}</div>`; return; }
      const rows = parseCSV(await f.text()); const kind = getKind(); const k2 = kind === 'products' ? 'products' : 'parties';
      if (rows.length < 2) { box.innerHTML = `<div class="warnx">${h(L('الملف فارغ أو بدون صفوف', 'Empty file'))}</div>`; return; }
      const r = mapRows(k2, rows);
      if (r.map.name == null) { box.innerHTML = `<div class="warnx">${h(L('لم أجد عمود "الاسم". حمّل الملف النموذجي واستخدم نفس العناوين.', 'No "name" column. Use the template headers.'))}</div>`; return; }
      const sample = r.rows.slice(0, 5); const cols = Object.keys(r.map);
      box.innerHTML = `<div class="tag ok">${h(L('جاهز للاستيراد', 'Ready'))}: <b>${r.rows.length}</b></div> ${r.bad.length ? `<div class="tag bad">${h(L('صفوف بها أخطاء ستُتخطى', 'Rows skipped'))}: ${r.bad.length}</div>` : ''}
       ${r.unknown.length ? `<div class="mut" style="font-size:13px;margin-top:6px">${h(L('أعمدة غير معروفة تم تجاهلها: ', 'Ignored columns: '))}${h(r.unknown.join('، '))}</div>` : ''}
       <div class="tw" style="margin-top:8px"><table data-nosort="1"><tr>${cols.map(k => `<th>${h(k)}</th>`).join('')}</tr>${sample.map(o => `<tr>${cols.map(k => `<td>${h(o[k] ?? '')}</td>`).join('')}</tr>`).join('')}</table></div>
       <div class="warnx" style="margin-top:8px">⚠ ${h(L('الاستيراد يضيف عناصر جديدة ولا يحدّث الموجود. لا تستورد نفس الملف مرتين حتى لا يتكرر.', 'Import adds NEW records and does not update existing ones. Do not import the same file twice.'))}</div>
       ${kind !== 'products' ? `<div class="mut" style="font-size:13px;margin-top:4px">${h(kind === 'customers' ? L('عمود "الرصيد": المبلغ الذي على العميل لك (دين افتتاحي).', 'Balance column: amount the customer owes you.') : L('عمود "الرصيد": المبلغ الذي عليك للمورد.', 'Balance column: amount you owe the supplier.'))}</div>` : ''}
       <button class="pri" id="go" style="margin-top:10px">⬆ ${h(L('ابدأ الاستيراد', 'Start import'))} (${r.rows.length})</button><div id="rs"></div>`;
      box.querySelector('#go').onclick = async () => {
        if (!(await confirmBox(L('تأكيد الاستيراد', 'Confirm import'), L(`سيتم إضافة ${r.rows.length} سجل إلى ${KL[kind]}. متابعة؟`, `${r.rows.length} records will be added. Continue?`), L('نعم، استورد', 'Yes, import'), t('cancel')))) return;
        const go = box.querySelector('#go'); go.disabled = true; const rs = box.querySelector('#rs'); let okN = 0; const failed = r.bad.map(b => ({ row: b.row, name: b.name || '', msg: b.msg }));
        const list = r.rows.map(o => kind === 'suppliers' ? { ...o, type: 'supplier' } : (kind === 'customers' ? { ...o, type: 'customer' } : o));
        try {
          for (let i = 0; i < list.length; i += 200) {
            rs.innerHTML = `<div class="mut">${h(L('جارٍ الاستيراد…', 'Importing…'))} ${Math.min(i + 200, list.length)} / ${list.length}</div>`;
            const res = await rpc(kind === 'products' ? 'import_products' : 'import_parties', { p_rows: list.slice(i, i + 200) });
            okN += res.ok || 0; (res.failed || []).forEach(x => failed.push({ row: '—', name: x.name || '', msg: x.msg }));
          }
        } catch (e) { rs.innerHTML = `<div class="warnx">${h(e.message || String(e))}</div>`; }
        S.products = null; S.parties = null; S.cats = null;
        rs.innerHTML = `<div class="tag ok" style="margin-top:8px">✓ ${h(L('تم استيراد', 'Imported'))}: <b>${okN}</b></div> ${failed.length ? `<div class="tag bad">${h(L('لم يُستورد', 'Failed'))}: ${failed.length}</div><div class="tw" style="margin-top:6px;max-height:200px;overflow:auto"><table data-nosort="1"><tr><th>${h(L('الصف', 'Row'))}</th><th>${h(t('name'))}</th><th>${h(L('السبب', 'Reason'))}</th></tr>${failed.slice(0, 100).map(x => `<tr><td>${x.row}</td><td>${h(x.name)}</td><td>${h(x.msg)}</td></tr>`).join('')}</table></div><button id="fd" class="auto" style="margin-top:6px">⬇ ${h(L('تنزيل الأخطاء', 'Download errors'))}</button>` : ''}`;
        const fd = rs.querySelector('#fd'); if (fd) fd.onclick = () => downloadCSV('import-errors', [['row', 'name', 'reason'], ...failed.map(x => [x.row, x.name, x.msg])]);
        go.disabled = false;
      };
    };
    return c;
  }
  async function viewBackup(v) {
    const last = Number((() => { try { return localStorage.getItem(BK_KEY()); } catch { return 0; } })() || 0); const days = last ? Math.floor((Date.now() - last) / 864e5) : null;
    const canBk = ['owner', 'manager', 'accountant'].includes(role());
    v.innerHTML = `<h2>💾 ${h(t('backup'))}</h2>
     <div class="card"><h3>⬇ ${h(L('نسخة احتياطية كاملة', 'Full backup'))}</h3>
      <p class="mut">${h(L('ملف واحد يحوي كل بياناتك: الأصناف، العملاء، الفواتير، المشتريات، السندات، المصاريف، الأصول، رأس المال والقيود المحاسبية. احفظه في مكان آمن (فلاشة / بريدك / درايف).', 'One file with all your data. Keep it somewhere safe.'))}</p>
      <div class="${days == null || days > 7 ? 'warnx' : 'tag ok'}" style="margin-bottom:8px">${last ? h(L('آخر نسخة: ', 'Last backup: ')) + new Date(last).toLocaleString() + (days > 7 ? ' — ' + h(L('مضى أكثر من أسبوع، خذ نسخة جديدة', 'over a week ago')) : '') : h(L('لم تأخذ أي نسخة من هذا الجهاز بعد', 'No backup taken from this device yet'))}</div>
      ${canBk ? `<button class="pri" id="bkx" style="background:#1d6f42;margin-bottom:8px">📗 ${h(L('تنزيل نسخة Excel كاملة (ملف واحد بعدة أوراق)', 'Download full Excel (one file, many sheets)'))}</button><button class="pri" id="bk">💾 ${h(L('تنزيل نسخة احتياطية الآن', 'Download backup now'))}</button>` : `<div class="mut">${h(L('النسخة الكاملة لصاحب المحل أو المحاسب أو المدير.', 'Full backup is for owner/manager/accountant.'))}</div>`}
      <p class="mut" style="font-size:13px;margin-top:10px">🔒 ${h(L('بياناتك محفوظة أيضاً تلقائياً على الخادم. هذه النسخة إضافية لراحتك. للاستعادة الكاملة (قيود وفواتير) تواصل مع الدعم عبر واتساب ليتم ذلك بشكل آمن يحافظ على سلامة الحسابات.', 'Your data is also kept on the server. For a full restore contact support so accounting integrity is preserved.'))}</p></div>
     ${canBk ? `<div class="card" style="margin-top:12px"><h3>📊 ${h(L('تصدير جداول (Excel / CSV)', 'Export tables (Excel / CSV)'))}</h3><div class="row">
      <button data-ex="products">${h(t('products'))}</button><button data-ex="customers">${h(t('customers'))}</button><button data-ex="suppliers">${h(L('الموردين', 'Suppliers'))}</button><button data-ex="sales">${h(L('فواتير البيع', 'Sales invoices'))}</button><button data-ex="purchases">${h(L('فواتير الشراء', 'Purchase invoices'))}</button><button data-ex="expenses">${h(L('المصاريف', 'Expenses'))}</button><button data-ex="receipts">${h(L('سندات القبض', 'Receipts'))}</button><button data-ex="vouchers">${h(L('سندات الصرف', 'Payment vouchers'))}</button></div></div>` : ''}`;
    const bk = v.querySelector('#bk'); if (bk) bk.onclick = () => fullBackup(bk); const bkx = v.querySelector('#bkx'); if (bkx) bkx.onclick = () => fullExcel(bkx);
    const EXP = {
      products: () => csvExport('products', 'products', '*', 'id'), sales: () => csvExport('sales-invoices', 'sales_invoices', '*', 'invoice_no'), purchases: () => csvExport('purchase-invoices', 'purchase_invoices', '*', 'id'),
      expenses: () => csvExport('expenses', 'expense_bills', '*', 'id'), receipts: () => csvExport('receipts', 'receipts', '*', 'id'), vouchers: () => csvExport('vouchers', 'payment_vouchers', '*', 'id'),
      customers: async () => { await loadParties(true); downloadCSV('customers', [[t('num'), t('name'), t('phone'), t('balance')], ...S.parties.filter(p => p.is_customer).map(p => [p.party_no, p.name, p.phone, p.balance])]); },
      suppliers: async () => { await loadParties(true); downloadCSV('suppliers', [[t('num'), t('name'), t('phone'), t('balance')], ...S.parties.filter(p => p.is_supplier).map(p => [p.party_no, p.name, p.phone, p.balance])]); }
    };
    v.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => EXP[b.dataset.ex]());
    const ib = importBox(v); if (ib) v.appendChild(ib);
  }

  /* ================== رأس المال والأصول ================== */
  const ASSET_CATS = [['أثاث وتجهيزات', 'Furniture & fittings'], ['أجهزة وحواسيب', 'Computers & devices'], ['معدات وآلات', 'Machinery & equipment'], ['سيارات ومركبات', 'Vehicles'], ['مباني ومحلات', 'Buildings & premises'], ['ثلاجات وأجهزة تبريد', 'Refrigeration'], ['أخرى', 'Other']];
  const LIVES = [[0, 'لا إهلاك (أرض مثلاً)', 'No depreciation'], [12, 'سنة', '1 year'], [24, 'سنتان', '2 years'], [36, '3 سنوات', '3 years'], [60, '5 سنوات', '5 years'], [84, '7 سنوات', '7 years'], [120, '10 سنوات', '10 years'], [240, '20 سنة', '20 years']];
  const ST = { active: ['فعّال', 'Active'], disposed: ['مباع / مُخرَج', 'Disposed'], void: ['ملغى', 'Void'] };
  async function viewCapital(v) {
    const canW = ['owner', 'accountant'].includes(role()) && !isRO();
    await loadAccounts();
    const [partners, txs, assets] = await Promise.all([q(sb.from('partners').select('*').order('created_at')), q(sb.from('partner_tx').select('*').order('tx_no', { ascending: false }).limit(300)), q(sb.from('fixed_assets').select('*').order('asset_no', { ascending: false }))]);
    const pname = id => (partners.find(p => p.id === id) || {}).name || '—'; const aname = id => (S.accounts.find(a => a.id === id) || {}).name || '—';
    const live = txs.filter(x => x.status === 'posted'); const P = partners.map(p => { const c = live.filter(x => x.partner_id === p.id && x.kind === 'contribution').reduce((a, x) => a + num(x.amount), 0), w = live.filter(x => x.partner_id === p.id && x.kind === 'withdrawal').reduce((a, x) => a + num(x.amount), 0); return { ...p, c, w, net: c - w }; });
    const totalNet = P.reduce((a, p) => a + p.net, 0); const act = assets.filter(a => a.status === 'active'); const cost = act.reduce((a, x) => a + num(x.cost), 0), acc = act.reduce((a, x) => a + num(x.accumulated), 0);
    const st = (ic, l, x, c) => `<div class="stat"><div class="si">${ic}</div><div><span>${h(l)}</span><b class="${c || ''}">${x}</b></div></div>`;
    v.innerHTML = `<h2>🏛 ${h(t('capital'))}</h2><div class="grid">${st('🤝', L('رأس المال (صافي)', 'Net capital'), money(totalNet) + ' ' + h(cur()))}${st('🏗', L('تكلفة الأصول', 'Assets cost'), money(cost))}${st('📉', L('مجمع الإهلاك', 'Accum. depreciation'), money(acc))}${st('📘', L('القيمة الدفترية', 'Book value'), money(cost - acc), 'ok')}</div>
     <div class="row" style="margin:12px 0"><button data-tb="p" class="${(S.capTab || 'p') === 'p' ? 'pri' : ''}">🤝 ${h(L('الشركاء ورأس المال', 'Partners & capital'))}</button><button data-tb="a" class="${S.capTab === 'a' ? 'pri' : ''}">🏗 ${h(L('الأصول الثابتة', 'Fixed assets'))}</button><button class="auto" id="pdf">📄 PDF</button></div><div id="tab"></div>`;
    v.querySelectorAll('[data-tb]').forEach(b => b.onclick = () => { S.capTab = b.dataset.tb; viewCapital(v); });
    const tab = v.querySelector('#tab');
    v.querySelector('#pdf').onclick = () => {
      const pt = tbl([t('name'), L('النسبة %', 'Share %'), L('إيداعات', 'Contributions'), L('مسحوبات', 'Withdrawals'), L('صافي رأس المال', 'Net capital'), L('النسبة الفعلية', 'Actual %')], P.filter(p => p.is_active || p.net).map(p => [h(p.name), num(p.share_pct), money(p.c), money(p.w), money(p.net), totalNet ? (p.net / totalNet * 100).toFixed(1) + '%' : '—']), ['', '', '', '', money(totalNet), '']);
      const at = tbl(['#', t('name'), L('الفئة', 'Category'), L('تاريخ الشراء', 'Acquired'), L('التكلفة', 'Cost'), L('مجمع الإهلاك', 'Accum.'), L('القيمة الدفترية', 'Book value'), t('status')], assets.filter(a => a.status !== 'void').map(a => [a.asset_no, h(a.name), h(a.category || ''), a.acquired_on, money(a.cost), money(a.accumulated), a.status === 'active' ? money(num(a.cost) - num(a.accumulated)) : '0', L(...ST[a.status])]), ['', '', '', '', money(cost), money(acc), money(cost - acc), '']);
      showDoc(docHtml(L('رأس المال والأصول الثابتة', 'Capital & fixed assets'), dnow(), `<h3>${h(L('الشركاء', 'Partners'))}</h3>${pt}<h3 style="margin-top:14px">${h(L('الأصول الثابتة', 'Fixed assets'))}</h3>${at}`));
    };
    if ((S.capTab || 'p') === 'p') {
      tab.innerHTML = `${canW ? `<div class="row"><button class="pri auto" id="np">+ ${h(L('شريك جديد', 'New partner'))}</button><button class="auto" id="nt">💰 ${h(L('إيداع / سحب شريك', 'Partner deposit / withdrawal'))}</button></div>` : ''}
       <div class="card tw" style="margin-top:10px"><table><tr><th>${h(t('name'))}</th><th>${h(L('النسبة %', 'Share %'))}</th><th>${h(L('إيداعات', 'Contributions'))}</th><th>${h(L('مسحوبات', 'Withdrawals'))}</th><th>${h(L('صافي رأس المال', 'Net capital'))}</th><th>${h(L('النسبة الفعلية', 'Actual %'))}</th><th></th></tr>
       ${P.map(p => `<tr class="${p.is_active ? '' : 'mut'}"><td>${h(p.name)}${p.is_active ? '' : ' ✕'}<br><small class="mut" dir="ltr">${h(p.phone || '')}</small></td><td>${num(p.share_pct)}</td><td>${money(p.c)}</td><td>${money(p.w)}</td><td><b>${money(p.net)}</b></td><td>${totalNet ? (p.net / totalNet * 100).toFixed(1) + '%' : '—'}</td><td>${canW ? `<button class="auto" data-pe="${p.id}">✏️</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="7" class="mut">${h(t('none'))}</td></tr>`}</table></div>
       <h3 style="margin-top:14px">${h(L('حركات رأس المال والمسحوبات', 'Capital movements'))}</h3>
       <div class="card tw"><table><tr><th>#</th><th>${h(t('date'))}</th><th>${h(t('name'))}</th><th>${h(L('النوع', 'Type'))}</th><th>${h(t('amount'))}</th><th>${h(L('الحساب', 'Account'))}</th><th>${h(t('status'))}</th><th></th></tr>
       ${txs.map(x => `<tr class="${x.status === 'void' ? 'mut' : ''}"><td>${x.tx_no}</td><td>${x.tx_date}</td><td>${h(pname(x.partner_id))}</td><td>${h(x.kind === 'contribution' ? (x.asset_id ? L('أصل مقدَّم', 'Asset contributed') : L('إيداع رأس مال', 'Contribution')) : L('مسحوبات', 'Withdrawal'))}</td><td>${money(x.amount)}</td><td>${h(x.asset_id ? '—' : aname(x.payment_account_id))}</td><td>${x.status === 'void' ? `<span class="tag bad">${h(L('ملغى', 'Void'))}</span>` : '<span class="tag ok">✓</span>'}</td><td>${canW && x.status === 'posted' && !x.asset_id ? `<button class="auto bad" data-vt="${x.id}">${h(L('إلغاء', 'Void'))}</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="8" class="mut">${h(t('none'))}</td></tr>`}</table></div>
       <p class="mut" style="font-size:13px">${h(L('كل إيداع/سحب يُسجَّل قيداً محاسبياً تلقائياً (النقدية ↔ رأس المال / المسحوبات). الإلغاء يعكس القيد ولا يحذفه.', 'Every deposit/withdrawal posts a journal entry automatically; voiding reverses it.'))}</p>`;
      const np = tab.querySelector('#np'); if (np) np.onclick = () => partnerForm(null, v);
      const nt = tab.querySelector('#nt'); if (nt) nt.onclick = () => partnerTxForm(P.filter(p => p.is_active), v);
      tab.querySelectorAll('[data-pe]').forEach(b => b.onclick = () => partnerForm(partners.find(p => p.id === b.dataset.pe), v));
      tab.querySelectorAll('[data-vt]').forEach(b => b.onclick = async () => { const r = await askText(L('إلغاء الحركة', 'Void movement'), L('سبب الإلغاء', 'Reason'), L('إلغاء الحركة', 'Void')); if (!r) return; try { await rpc('void_partner_tx', { p_id: b.dataset.vt, p_reason: r }); toast('✓'); viewCapital(v); } catch {} });
    } else {
      tab.innerHTML = `${canW ? `<div class="row"><button class="pri auto" id="na">+ ${h(L('أصل جديد', 'New asset'))}</button><button class="auto" id="dp">📉 ${h(L('احتساب الإهلاك حتى اليوم', 'Post depreciation to date'))}</button></div>` : ''}
       <div class="card tw" style="margin-top:10px"><table><tr><th>#</th><th>${h(t('name'))}</th><th>${h(L('الفئة', 'Category'))}</th><th>${h(L('تاريخ الشراء', 'Acquired'))}</th><th>${h(L('التكلفة', 'Cost'))}</th><th>${h(L('مجمع الإهلاك', 'Accum.'))}</th><th>${h(L('القيمة الدفترية', 'Book value'))}</th><th>${h(t('status'))}</th><th></th></tr>
       ${assets.map(a => { const bv = a.status === 'active' ? num(a.cost) - num(a.accumulated) : 0; return `<tr class="${a.status === 'void' ? 'mut' : ''}"><td>${a.asset_no}</td><td>${h(a.name)}<br><small class="mut">${h(a.note || '')}</small></td><td>${h(a.category || '')}</td><td>${a.acquired_on}</td><td>${money(a.cost)}</td><td>${money(a.accumulated)}</td><td data-v="${bv}"><b>${money(bv)}</b></td><td><span class="tag ${a.status === 'active' ? 'ok' : 'bad'}">${h(L(...ST[a.status]))}</span></td>
        <td>${canW && a.status === 'active' ? `<div class="row" style="flex-wrap:nowrap"><button class="auto" data-ds="${a.id}">${h(L('بيع / إخراج', 'Dispose'))}</button>${num(a.accumulated) === 0 ? `<button class="auto bad" data-va="${a.id}">${h(L('إلغاء', 'Void'))}</button>` : ''}</div>` : ''}</td></tr>`; }).join('') || `<tr><td colspan="9" class="mut">${h(t('none'))}</td></tr>`}</table></div>
       <p class="mut" style="font-size:13px">${h(L('الإهلاك بالقسط الثابت شهرياً: (التكلفة − قيمة الخردة) ÷ عدد الأشهر. اضغط "احتساب الإهلاك" مرة كل شهر. لا يمكن إلغاء أصل بعد احتساب إهلاك له — يمكن بيعه/إخراجه.', 'Straight-line monthly depreciation. Run it monthly. An asset with depreciation cannot be voided; dispose it instead.'))}</p>`;
      const na = tab.querySelector('#na'); if (na) na.onclick = () => assetForm(partners.filter(p => p.is_active), v);
      const dp = tab.querySelector('#dp'); if (dp) dp.onclick = async () => { try { const r = await rpc('post_depreciation', { p_upto: null }); toast(r && r.entries ? '✓ ' + L(`تم احتساب إهلاك ${r.entries} أصل بقيمة ${money(r.total)}`, `Depreciation posted: ${r.entries} asset(s), ${money(r.total)}`) : L('لا يوجد إهلاك مستحق حتى اليوم', 'No depreciation due'), r && r.entries ? false : 'w'); viewCapital(v); } catch {} };
      tab.querySelectorAll('[data-ds]').forEach(b => b.onclick = () => disposeForm(assets.find(a => a.id === b.dataset.ds), v));
      tab.querySelectorAll('[data-va]').forEach(b => b.onclick = async () => { const r = await askText(L('إلغاء الأصل', 'Void asset'), L('سبب الإلغاء', 'Reason'), L('إلغاء الأصل', 'Void')); if (!r) return; try { await rpc('void_asset', { p_id: b.dataset.va, p_reason: r }); toast('✓'); viewCapital(v); } catch {} });
    }
  }
  function partnerForm(p, v) {
    const m = modal(`<h2>${h(p ? L('تعديل شريك', 'Edit partner') : L('شريك جديد', 'New partner'))}</h2><label>${h(t('name'))}</label><input id="n" value="${h(p ? p.name : '')}" maxlength="80"><label>${h(t('phone'))}</label><input id="ph" dir="ltr" value="${h(p ? p.phone || '' : '')}" inputmode="tel">
     <label>${h(L('نسبة الشراكة %', 'Share %'))}</label><input id="sh" type="number" min="0" max="100" step="any" value="${p ? num(p.share_pct) : ''}" inputmode="decimal"><div class="mut" style="font-size:13px">${h(L('مجموع نسب الشركاء الفعّالين لا يزيد عن 100%.', 'Active shares must not exceed 100%.'))}</div>
     ${p ? `<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="ac" style="width:auto;min-height:0" ${p.is_active ? 'checked' : ''}> ${h(t('active'))}</label>` : ''}
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${h(t('save'))}</button><button id="cx">${h(t('cancel'))}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { try { await rpc('save_partner', { p_name: val(m, '#n').trim(), p_phone: val(m, '#ph').trim() || null, p_share: num(val(m, '#sh')), p_id: p ? p.id : null, p_active: p ? m.querySelector('#ac').checked : true }); m.remove(); toast('✓ ' + t('saved')); viewCapital(v); } catch {} };
  }
  function partnerTxForm(ps, v) {
    if (!ps.length) return toast(L('أضف شريكاً أولاً', 'Add a partner first'), 'w');
    const m = modal(`<h2>💰 ${h(L('إيداع / سحب شريك', 'Partner deposit / withdrawal'))}</h2>
     <label>${h(L('الشريك', 'Partner'))}</label><select id="pt">${ps.map(p => `<option value="${p.id}">${h(p.name)}</option>`).join('')}</select>
     <div class="otabs" style="margin-top:8px"><button data-k="contribution" class="pri">${h(L('إيداع رأس مال', 'Contribution'))}</button><button data-k="withdrawal">${h(L('مسحوبات شخصية', 'Withdrawal'))}</button></div>
     <label>${h(t('amount'))}</label><input id="am" type="number" min="0" step="any" inputmode="decimal"><label>${h(L('الحساب (صندوق / بنك)', 'Account'))}</label><select id="ac">${S.accounts.map(a => `<option value="${a.id}">${h(a.name)}</option>`).join('')}</select>
     <label>${h(t('date'))}</label><input id="dt" type="date" value="${today()}"><label>${h(L('ملاحظة', 'Note'))}</label><input id="nt" maxlength="200">
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${h(t('save'))}</button><button id="cx">${h(t('cancel'))}</button></div>`);
    let kind = 'contribution'; m.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { kind = b.dataset.k; m.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('pri', x === b)); });
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { const a = num(val(m, '#am')); if (!(a > 0)) return toast(t('amount') + ' ?', true); try { await rpc('partner_transaction', { p_partner: val(m, '#pt'), p_kind: kind, p_amount: a, p_payment_account: val(m, '#ac'), p_date: val(m, '#dt') || null, p_note: val(m, '#nt').trim() || null }); m.remove(); toast('✓ ' + t('saved')); viewCapital(v); } catch {} };
  }
  async function assetForm(ps, v) {
    await loadParties();
    const sups = S.parties.filter(p => p.is_supplier);
    const m = modal(`<h2>🏗 ${h(L('أصل جديد', 'New asset'))}</h2><label>${h(L('اسم الأصل', 'Asset name'))}</label><input id="n" maxlength="120" placeholder="${h(L('مثال: ثلاجة عرض، سيارة توصيل', 'e.g. display fridge'))}">
     <div class="row"><div><label>${h(L('التكلفة', 'Cost'))}</label><input id="co" type="number" min="0" step="any" inputmode="decimal"></div><div><label>${h(L('تاريخ الشراء', 'Acquired'))}</label><input id="dt" type="date" value="${today()}"></div></div>
     <label>${h(L('من أين دُفع ثمنه؟', 'How was it paid?'))}</label><select id="fu"><option value="cash">${h(L('دفعتُه من الصندوق / البنك', 'Paid from cash / bank'))}</option><option value="partner">${h(L('قدّمه شريك كحصة رأس مال (بدون دفع نقدي)', 'Contributed by a partner as capital'))}</option><option value="credit">${h(L('اشتريته بالدين من مورد', 'Bought on credit from a supplier'))}</option></select>
     <div id="f_cash"><label>${h(L('الحساب', 'Account'))}</label><select id="ac">${S.accounts.map(a => `<option value="${a.id}">${h(a.name)}</option>`).join('')}</select></div>
     <div id="f_partner" style="display:none"><label>${h(L('الشريك', 'Partner'))}</label><select id="pt">${ps.map(p => `<option value="${p.id}">${h(p.name)}</option>`).join('')}</select></div>
     <div id="f_credit" style="display:none"><label>${h(L('المورد', 'Supplier'))}</label><select id="sp">${sups.map(p => `<option value="${p.party_id}">${h(p.name)}</option>`).join('')}</select></div>
     <div class="row"><div><label>${h(L('عمره الإنتاجي', 'Useful life'))}</label><select id="lf">${LIVES.map(x => `<option value="${x[0]}" ${x[0] === 60 ? 'selected' : ''}>${h(L(x[1], x[2]))}</option>`).join('')}</select></div><div><label>${h(L('قيمة الخردة (اختياري)', 'Salvage (optional)'))}</label><input id="sv2" type="number" min="0" step="any" value="0" inputmode="decimal"></div></div>
     <label>${h(L('الفئة', 'Category'))}</label><select id="ct">${ASSET_CATS.map(x => `<option value="${h(x[0])}">${h(L(x[0], x[1]))}</option>`).join('')}</select>
     <label>${h(L('ملاحظة', 'Note'))}</label><input id="nt" maxlength="200">
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${h(t('save'))}</button><button id="cx">${h(t('cancel'))}</button></div>`);
    const fu = m.querySelector('#fu'); const sync = () => { ['cash', 'partner', 'credit'].forEach(k => m.querySelector('#f_' + k).style.display = fu.value === k ? '' : 'none'); }; fu.onchange = sync; sync();
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => {
      const f = fu.value; const cost = num(val(m, '#co')); if (!val(m, '#n').trim()) return toast(L('اكتب اسم الأصل', 'Enter a name'), true); if (!(cost > 0)) return toast(L('اكتب التكلفة', 'Enter cost'), true);
      if (f === 'partner' && !ps.length) return toast(L('أضف شريكاً أولاً', 'Add a partner first'), true); if (f === 'credit' && !sups.length) return toast(L('أضف مورداً أولاً', 'Add a supplier first'), true);
      try { await rpc('create_asset', { p_name: val(m, '#n').trim(), p_cost: cost, p_date: val(m, '#dt') || today(), p_funding: f, p_payment_account: f === 'cash' ? val(m, '#ac') : null, p_partner: f === 'partner' ? val(m, '#pt') : null, p_party: f === 'credit' ? val(m, '#sp') : null, p_life_months: Number(val(m, '#lf')) || 0, p_salvage: num(val(m, '#sv2')), p_category: val(m, '#ct') || null, p_note: val(m, '#nt').trim() || null }); m.remove(); toast('✓ ' + t('saved')); S.capTab = 'a'; viewCapital(v); } catch {}
    };
  }
  function disposeForm(a, v) {
    const bv = num(a.cost) - num(a.accumulated);
    const m = modal(`<h2>${h(L('بيع / إخراج أصل', 'Dispose asset'))}: ${h(a.name)}</h2><div class="card" style="background:var(--bg)">${h(L('القيمة الدفترية الحالية', 'Current book value'))}: <b>${money(bv)} ${h(cur())}</b></div>
     <label>${h(L('المبلغ المقبوض من البيع (0 إذا أُتلف أو أُهدي)', 'Sale proceeds (0 if scrapped)'))}</label><input id="pr" type="number" min="0" step="any" value="0" inputmode="decimal">
     <label>${h(L('الحساب الذي دخل إليه المبلغ', 'Account received into'))}</label><select id="ac">${S.accounts.map(a2 => `<option value="${a2.id}">${h(a2.name)}</option>`).join('')}</select>
     <label>${h(t('date'))}</label><input id="dt" type="date" value="${today()}"><div class="mut" style="font-size:13px;margin-top:6px">${h(L('الفرق بين المبلغ والقيمة الدفترية يُسجَّل تلقائياً ربحاً أو خسارة بيع أصل.', 'The difference is posted automatically as gain/loss on disposal.'))}</div>
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${h(L('تأكيد', 'Confirm'))}</button><button id="cx">${h(t('cancel'))}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { try { await rpc('dispose_asset', { p_id: a.id, p_proceeds: num(val(m, '#pr')), p_payment_account: num(val(m, '#pr')) > 0 ? val(m, '#ac') : null, p_date: val(m, '#dt') || null }); m.remove(); toast('✓'); viewCapital(v); } catch {} };
  }

  /* ================== الملاحظات (Feedback) ================== */
  const stTag = s => `<span class="tag ${s === 'new' ? 'bad' : s === 'done' ? 'ok' : ''}">${h(s === 'new' ? L('جديد', 'New') : s === 'read' ? L('مقروء', 'Read') : L('تم', 'Done'))}</span>`;
  function ratingPick(m) { let r = 0; const box = m.querySelector('#rt'); const draw = () => { box.innerHTML = [1, 2, 3, 4, 5].map(i => `<button type="button" class="auto" data-r="${i}" style="font-size:22px;min-height:40px;padding:0 6px;background:none;border:0;color:${i <= r ? '#e0a526' : 'var(--mut)'}">${i <= r ? '★' : '☆'}</button>`).join(''); box.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { r = Number(b.dataset.r) === r ? 0 : Number(b.dataset.r); draw(); }); }; draw(); return () => r || null; }
  async function viewFeedback(v) {
    const canReply = ['owner', 'manager'].includes(role());
    const rows = await q(sb.from('feedback').select('*').order('created_at', { ascending: false }).limit(300));
    const inbox = rows.filter(x => x.to_kind === 'shop'), mine = rows.filter(x => x.to_kind === 'platform'); const nn = inbox.filter(x => x.status === 'new').length;
    const tab = S.fbTab || 'in';
    v.innerHTML = `<h2>💬 ${h(t('feedback'))}</h2><div class="row" style="margin-bottom:10px"><button data-tb="in" class="${tab === 'in' ? 'pri' : ''}">📥 ${h(L('آراء عملائي', 'Customer feedback'))} ${nn ? `(${nn})` : ''}</button><button data-tb="out" class="${tab === 'out' ? 'pri' : ''}">📤 ${h(L('شكوى أو اقتراح لإدارة أَبْصِر', 'Complaint or suggestion to Absir'))}</button></div><div id="tb"></div>`;
    v.querySelectorAll('[data-tb]').forEach(b => b.onclick = () => { S.fbTab = b.dataset.tb; viewFeedback(v); });
    const box = v.querySelector('#tb');
    if (tab === 'in') {
      const link = `${location.origin}${location.pathname.replace(/[^/]*$/, '')}store.html#/${S.ctx.tenant.slug}`;
      box.innerHTML = `<div class="card mut" style="font-size:14px">${h(L('يصلك هنا ما يكتبه عملاؤك من صفحة متجرك / صفحة حسابهم. رابط متجرك: ', 'Feedback written by your customers on your store / account page. Your store: '))}<span dir="ltr">${h(link)}</span></div>
       ${inbox.map(x => `<div class="card" style="margin-top:10px"><div class="row" style="flex-wrap:nowrap;align-items:center"><div style="flex:1"><b>${h(x.name || L('عميل', 'Customer'))}</b> ${x.phone ? `<small class="mut" dir="ltr">${h(x.phone)}</small>` : ''}<br><small class="mut">${dtm(x.created_at)}</small></div><div style="color:#e0a526">${stars(x.rating)}</div>${stTag(x.status)}</div>
        <p style="white-space:pre-wrap;margin:8px 0">${h(x.message)}</p>${x.reply ? `<div class="card" style="background:var(--bg);font-size:14px">↩ ${h(x.reply)}</div>` : ''}
        ${canReply ? `<div class="row" style="margin-top:6px">${x.status === 'new' ? `<button class="auto" data-s="read" data-id="${x.id}">${h(L('تمت القراءة', 'Mark read'))}</button>` : ''}${x.status !== 'done' ? `<button class="auto" data-s="done" data-id="${x.id}">✓ ${h(L('تمت المعالجة', 'Done'))}</button>` : ''}<button class="auto" data-rp="${x.id}">↩ ${h(L('ملاحظة / رد', 'Note / reply'))}</button>${x.phone ? `<a class="auto" target="_blank" rel="noopener" href="${waLink(x.phone, '')}"><button>${h(t('whatsapp'))}</button></a>` : ''}</div>` : ''}</div>`).join('') || `<div class="card mut" style="margin-top:10px">${h(t('none'))}</div>`}`;
      box.querySelectorAll('[data-s]').forEach(b => b.onclick = async () => { try { await rpc('set_feedback_status', { p_id: b.dataset.id, p_status: b.dataset.s }); viewFeedback(v); } catch {} });
      box.querySelectorAll('[data-rp]').forEach(b => b.onclick = async () => { const r = await askText(L('ملاحظة / رد', 'Note / reply'), L('اكتب ملاحظتك (تبقى عندك، ويمكنك إرسالها للعميل واتساب)', 'Your note'), t('save')); if (!r) return; try { await rpc('set_feedback_status', { p_id: b.dataset.rp, p_status: 'read', p_reply: r }); viewFeedback(v); } catch {} });
    } else {
      box.innerHTML = `<div class="card"><p class="mut">${h(L('اكتب شكواك أو مشكلتك أو اقتراحك لإدارة أَبْصِر، ونردّ عليك بأسرع وقت.', 'Send your complaint, problem or suggestion to the Absir team. We reply as soon as possible.'))}</p><div id="rt"></div><textarea id="ms" rows="4" maxlength="1000" placeholder="${h(L('رسالتك…', 'Your message…'))}"></textarea><button class="pri" id="sd" style="margin-top:10px">📤 ${h(L('إرسال', 'Send'))}</button></div>
       <h3 style="margin-top:14px">${h(L('رسائلي السابقة', 'My previous messages'))}</h3>${mine.map(x => `<div class="card" style="margin-top:8px"><div class="row" style="flex-wrap:nowrap"><small class="mut" style="flex:1">${dtm(x.created_at)}</small><span style="color:#e0a526">${stars(x.rating)}</span>${stTag(x.status)}</div><p style="white-space:pre-wrap;margin:6px 0">${h(x.message)}</p>${x.reply ? `<div class="card" style="background:var(--bg);font-size:14px">↩ ${h(x.reply)}</div>` : ''}</div>`).join('') || `<div class="mut">${h(t('none'))}</div>`}`;
      const getR = ratingPick(box);
      box.querySelector('#sd').onclick = async () => { const msg = val(box, '#ms').trim(); if (msg.length < 3) return toast(L('اكتب رسالتك', 'Write your message'), true); try { await rpc('owner_submit_feedback', { p_rating: getR(), p_message: msg }); toast('✓ ' + L('وصلت رسالتك. شكراً لك', 'Sent. Thank you')); viewFeedback(v); } catch {} };
    }
  }
  /* تبويب لوحة المشرف العام */
  async function adminPublicComplaints(box) {
    let rows = []; try { rows = await rpc('admin_list_public_complaints'); } catch { return; }
    if (!box.isConnected) return;
    const stl = { new: L('جديدة', 'New'), read: L('قيد المعالجة', 'In progress'), done: L('تمت', 'Done') };
    box.innerHTML = `<div class="mut" style="margin:6px 0 8px">${h(L('شكاوى من صفحة الشكاوى العامة (absir.app/complaint)', 'Complaints from the public page (absir.app/complaint)'))} · ${rows.filter(x => x.status === 'new').length} ${h(L('جديدة', 'new'))}</div>
     ${rows.map(x => `<div class="card" style="margin-top:10px"><div class="row" style="flex-wrap:nowrap;align-items:center"><div style="flex:1"><b>${h(x.shop_name || '—')}</b> · <span dir="ltr">${h(x.phone)}</span><br><small class="mut">${dtm(x.created_at)} · #${h(x.code)}</small></div><span class="tag ${x.status === 'done' ? 'ok' : x.status === 'new' ? 'bad' : ''}">${h(stl[x.status] || x.status)}</span></div>
      <p style="white-space:pre-wrap;margin:8px 0">${h(x.message)}</p>${x.reply ? `<div class="card" style="background:var(--bg);font-size:14px">↩ ${h(x.reply)}</div>` : ''}
      <div class="row">${x.status === 'new' ? `<button class="auto" data-ps="read" data-id="${x.id}">${h(L('تمت القراءة', 'Read'))}</button>` : ''}${x.status !== 'done' ? `<button class="auto" data-ps="done" data-id="${x.id}">✓ ${h(L('تمت المعالجة', 'Done'))}</button>` : ''}<button class="auto" data-pr="${x.id}">↩ ${h(L('رد', 'Reply'))}</button><a class="auto" target="_blank" rel="noopener" href="${waLink(x.phone, '')}"><button>${h(t('whatsapp'))}</button></a></div></div>`).join('') || `<div class="card mut">${h(t('none'))}</div>`}`;
    box.querySelectorAll('[data-ps]').forEach(b => b.onclick = async () => { try { await rpc('admin_set_public_complaint', { p_id: b.dataset.id, p_status: b.dataset.ps }); adminPublicComplaints(box); } catch { } });
    box.querySelectorAll('[data-pr]').forEach(b => b.onclick = async () => { const r = await askText(L('الرد', 'Reply'), L('اكتب الرد (يراه العميل في صفحة المتابعة)', 'Reply (visible to the customer on the follow-up page)'), L('إرسال', 'Send')); if (!r) return; try { await rpc('admin_set_public_complaint', { p_id: b.dataset.pr, p_status: 'read', p_reply: r }); adminPublicComplaints(box); } catch { } });
  }
  async function adminFeedback(tab) {
    const rows = await q(sb.from('feedback').select('*').eq('to_kind', 'platform').order('created_at', { ascending: false }).limit(300));
    const ids = [...new Set(rows.map(x => x.tenant_id).filter(Boolean))]; let names = {};
    if (ids.length) { const ts = await q(sb.from('tenants').select('id,name,phone').in('id', ids)); ts.forEach(x => { names[x.id] = x; }); }
    tab.innerHTML = `<div class="mut" style="margin-bottom:8px">${h(L('شكاوي واقتراحات أصحاب المحلات', 'Shop owners complaints & suggestions'))}</div>
     ${rows.map(x => { const tn = names[x.tenant_id] || {}; return `<div class="card" style="margin-top:10px"><div class="row" style="flex-wrap:nowrap;align-items:center"><div style="flex:1"><b>${h(tn.name || '—')}</b> · ${h(x.name || '')}<br><small class="mut">${dtm(x.created_at)}</small></div><div style="color:#e0a526">${stars(x.rating)}</div>${stTag(x.status)}</div>
      <p style="white-space:pre-wrap;margin:8px 0">${h(x.message)}</p>${x.reply ? `<div class="card" style="background:var(--bg);font-size:14px">↩ ${h(x.reply)}</div>` : ''}
      <div class="row">${x.status === 'new' ? `<button class="auto" data-s="read" data-id="${x.id}">${h(L('تمت القراءة', 'Read'))}</button>` : ''}${x.status !== 'done' ? `<button class="auto" data-s="done" data-id="${x.id}">✓ ${h(L('تمت المعالجة', 'Done'))}</button>` : ''}<button class="auto" data-rp="${x.id}">↩ ${h(L('رد', 'Reply'))}</button>${tn.phone ? `<a class="auto" target="_blank" rel="noopener" href="${waLink(tn.phone, '')}"><button>${h(t('whatsapp'))}</button></a>` : ''}</div></div>`; }).join('') || `<div class="card mut">${h(t('none'))}</div>`}`;
    tab.querySelectorAll('[data-s]').forEach(b => b.onclick = async () => { try { await rpc('set_feedback_status', { p_id: b.dataset.id, p_status: b.dataset.s }); adminFeedback(tab); } catch {} });
    tab.querySelectorAll('[data-rp]').forEach(b => b.onclick = async () => { const r = await askText(L('الرد', 'Reply'), L('اكتب الرد (يظهر لصاحب المحل)', 'Reply (visible to the owner)'), L('إرسال', 'Send')); if (!r) return; try { await rpc('set_feedback_status', { p_id: b.dataset.rp, p_status: 'read', p_reply: r }); adminFeedback(tab); } catch {} });
    const pb = document.createElement('div'); tab.prepend(pb); adminPublicComplaints(pb);
  }

  async function adminWaBot(tab) {
    let rows = []; try { rows = await rpc('admin_wa_chats'); } catch { }
    const ago = x => x ? dtm(x) : '';
    tab.innerHTML = `<div class="mut" style="margin-bottom:8px">${h(L('محادثات بوت واتساب مع الزبائن', 'WhatsApp bot conversations'))}</div>
     ${(rows || []).map(x => `<div class="card" style="margin-top:10px" data-wa="${h(x.wa_id)}"><div class="row" style="flex-wrap:nowrap;align-items:center"><div style="flex:1"><b>${h(x.profile_name || '—')}</b> · <span dir="ltr">+${h(x.wa_id)}</span><br><small class="mut">${ago(x.last_at)} · ${x.msgs} ${h(L('رسالة', 'msgs'))}</small></div>${x.human_takeover ? `<span class="tag" style="background:#fdecc8;color:#8a5a00">${h(L('أنت متولّي', 'Human'))}</span>` : `<span class="tag">${h(L('البوت', 'Bot'))}</span>`}${x.handoff ? '<span title="handoff"> 🔔</span>' : ''}</div>
      <p class="mut" style="margin:6px 0">${x.last_dir === 'out' ? '🤖 ' : '👤 '}${h(String(x.last_body || '').slice(0, 120))}</p>
      <div class="row"><button class="auto" data-open="${h(x.wa_id)}">${h(L('عرض المحادثة', 'Open'))}</button><button class="auto" data-tk="${h(x.wa_id)}" data-on="${x.human_takeover ? 0 : 1}">${x.human_takeover ? h(L('رجّع البوت', 'Resume bot')) : h(L('أنا بتولى (وقف البوت)', 'Take over (stop bot)'))}</button><a class="auto" target="_blank" rel="noopener" href="${waLink(x.wa_id, '')}"><button>${h(t('whatsapp'))}</button></a></div><div class="wabody"></div></div>`).join('') || `<div class="card mut">${h(t('none'))}</div>`}`;
    tab.querySelectorAll('[data-tk]').forEach(b => b.onclick = async () => { try { await rpc('admin_wa_takeover', { p_wa: b.dataset.tk, p_on: b.dataset.on === '1' }); adminWaBot(tab); } catch { } });
    const showChat = async (box, wa) => {
      let ms = []; try { ms = await rpc('admin_wa_messages', { p_wa: wa }); } catch { }
      box.innerHTML = `<div class="wamsgs" style="margin-top:8px;max-height:380px;overflow:auto;background:var(--bg);border-radius:10px;padding:8px">${(ms || []).map(m => `<div style="margin:6px 0;text-align:${m.direction === 'out' ? 'left' : 'right'}"><span style="display:inline-block;max-width:85%;padding:7px 10px;border-radius:10px;white-space:pre-wrap;background:${m.direction === 'out' ? '#1f6f4a' : '#2b3a55'};color:#fff;border:1px solid #fff2">${h(m.body || '')}</span><br><small class="mut">${m.direction === 'out' ? '🤖 ' : ''}${dtm(m.created_at)}</small></div>`).join('')}</div>
       <div style="margin-top:8px"><textarea class="wain" rows="2" style="width:100%" placeholder="${h(L('اكتب ردّك للزبون…', 'Type your reply…'))}"></textarea><button class="auto wasend" style="margin-top:6px">${h(L('إرسال للزبون', 'Send to customer'))}</button> <small class="mut wast"></small></div>`;
      const m_ = box.querySelector('.wamsgs'); if (m_) m_.scrollTop = m_.scrollHeight;
      box.querySelector('.wasend').onclick = async () => {
        const ta = box.querySelector('.wain'), st = box.querySelector('.wast'), txt = ta.value.trim(); if (!txt) return;
        st.textContent = L('جاري الإرسال…', 'Sending…');
        try {
          await rpc('admin_wa_send', { p_wa: wa, p_body: txt });
          try { await fetch(window.APP_CONFIG.SUPABASE_URL + '/functions/v1/wa-flush', { mode: 'no-cors' }); } catch { }
          await new Promise(r => setTimeout(r, 1500));
          await showChat(box, wa);
        } catch { st.textContent = L('فشل الإرسال', 'Failed'); }
      };
    };
    tab.querySelectorAll('[data-open]').forEach(b => b.onclick = async () => {
      const box = b.closest('[data-wa]').querySelector('.wabody'); if (box.innerHTML) { box.innerHTML = ''; return; }
      await showChat(box, b.dataset.open);
    });
  }
  return { viewBackup, viewCapital, viewFeedback, adminFeedback, adminWaBot };
})();
