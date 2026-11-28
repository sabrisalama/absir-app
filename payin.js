/* إشعارات دفع العملاء: العميل يبلّغ بحوالة بنكية من صفحته، والمتجر يؤكّدها كسند قبض أو يرفضها */
const PAYIN = (() => {
  const T = PP.T;
  const can = () => ['owner', 'manager', 'accountant', 'cashier'].includes(role()) && !isRO();
  async function view(v) {
    if (!S.payTab) S.payTab = 'new';
    v.innerHTML = `<h2>💳 ${T('إشعارات دفع العملاء', 'Customer payment notices', 'Notis bayaran pelanggan')}</h2><div class="mut">${t('loading')}</div>`;
    let rows = [];
    try { rows = (await rpc('payment_notices_list', { p_status: 'all' })) || []; } catch { v.innerHTML = `<h2>💳 ${T('إشعارات دفع العملاء', 'Customer payment notices', 'Notis bayaran pelanggan')}</h2><div class="card mut">${T('تحتاج هذه الصفحة إنترنت', 'This page needs internet', 'Halaman ini perlukan internet')}</div>`; return; }
    const nNew = rows.filter(r => r.status === 'new').length;
    const shown = rows.filter(r => S.payTab === 'hist' ? r.status !== 'new' : r.status === 'new');
    const ST = { new: T('بانتظار التأكيد', 'Waiting', 'Menunggu'), confirmed: T('تم التأكيد', 'Confirmed', 'Disahkan'), rejected: T('مرفوض', 'Rejected', 'Ditolak') };
    v.innerHTML = `<h2>💳 ${T('إشعارات دفع العملاء', 'Customer payment notices', 'Notis bayaran pelanggan')}</h2>
      <p class="mut">${T('يبلّغ العميل من صفحته أنه حوّل مبلغاً إلى البنك. تأكّد من وصول الحوالة ثم أكّدها لتُسجَّل سند قبض في حسابه تلقائياً.', 'Customers report bank transfers from their page. Check the transfer arrived, then confirm to record a receipt automatically.', 'Pelanggan melaporkan pemindahan bank dari halaman mereka. Sahkan untuk merekod resit.')}</p>
      <div class="row" style="margin-bottom:10px"><button data-pt="new" class="${S.payTab === 'new' ? 'pri' : ''}">${T('بانتظار التأكيد', 'Waiting', 'Menunggu')}${nNew ? ` (${nNew})` : ''}</button><button data-pt="hist" class="${S.payTab === 'hist' ? 'pri' : ''}">${T('السجل', 'History', 'Sejarah')}</button></div>
      ${shown.map(n => `<div class="card"><div class="row"><div><b>${h(n.party)}</b> <small class="mut" dir="ltr">${h(n.phone || '')}</small><br><small class="mut">#${n.notice_no} · <span dir="ltr">${h(String(n.created_at).slice(0, 16).replace('T', ' '))}</span></small></div><div class="auto"><span class="tag ${n.status === 'confirmed' ? 'ok' : n.status === 'rejected' ? 'bad' : ''}">${ST[n.status]}</span></div></div>
        <div class="total" style="font-size:24px">${money(n.amount)} ${h(cur())}</div>
        <div>🏦 ${h(n.bank)} · ${T('باسم', 'by', 'oleh')} <b>${h(n.payer)}</b> · <span dir="ltr" style="white-space:nowrap">${h(String(n.paid_on).slice(0, 10))}</span></div>
        ${n.reference ? `<div class="mut" dir="ltr">${T('رقم العملية', 'Ref', 'Rujukan')}: ${h(n.reference)}</div>` : ''}${n.note ? `<div class="mut">${h(n.note)}</div>` : ''}
        ${n.status === 'rejected' && n.reject_reason ? `<div class="bad">${h(n.reject_reason)}</div>` : ''}
        ${n.status === 'confirmed' ? `<div class="ok">${T('سُجّل سند قبض بمبلغ', 'Receipt recorded for', 'Resit direkodkan')} ${money(n.confirmed_amount)}</div>` : ''}
        <div class="row" style="margin-top:8px">${n.has_receipt ? `<button data-im="${n.id}">🖼️ ${T('صورة الإشعار', 'Receipt photo', 'Foto resit')}</button>` : ''}${n.status === 'new' && can() ? `<button class="pri" data-ok="${n.id}">✓ ${T('تأكيد (سند قبض)', 'Confirm (receipt)', 'Sahkan')}</button><button data-no="${n.id}">✗ ${T('رفض', 'Reject', 'Tolak')}</button>` : ''}</div></div>`).join('') || `<div class="card mut">${T('لا توجد إشعارات', 'No notices', 'Tiada notis')}</div>`}`;
    v.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => { S.payTab = b.dataset.pt; view(v); });
    v.querySelectorAll('[data-im]').forEach(b => b.onclick = async () => {
      try { const img = await rpc('payment_notice_image', { p_id: b.dataset.im }); modal(`<img src="${h(img || '')}" style="max-width:100%;border-radius:10px"><button class="auto" onclick="this.closest('.modal').remove()" style="margin-top:8px">${t('close') || 'x'}</button>`); } catch { }
    });
    v.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => confirmDlg(rows.find(x => x.id === b.dataset.ok), v));
    v.querySelectorAll('[data-no]').forEach(b => b.onclick = () => rejectDlg(rows.find(x => x.id === b.dataset.no), v));
  }
  async function confirmDlg(n, v) {
    const accts = await q(sb.from('payment_accounts').select('id,name,kind').eq('is_active', true).order('name'));
    const pick = accts.find(a => a.kind === 'bank' && String(n.bank).toLowerCase().includes(String(a.name).toLowerCase())) || accts.find(a => a.kind === 'bank') || accts[0];
    const m = modal(`<h2>✓ ${T('تأكيد وصول الحوالة', 'Confirm transfer received', 'Sahkan penerimaan')}</h2>
      <p>${h(n.party)} — ${h(n.bank)} — ${h(n.payer)}</p>
      <label>${T('أودِع في حساب', 'Deposit to account', 'Akaun')}</label><select id="pa">${accts.map(a => `<option value="${a.id}" ${pick && pick.id === a.id ? 'selected' : ''}>${h(a.name)}</option>`).join('')}</select>
      <label>${T('المبلغ الذي وصل فعلاً', 'Amount actually received', 'Jumlah diterima')}</label><input id="am" type="number" step="any" min="0" value="${n.amount}" inputmode="decimal">
      <label>${T('تاريخ السند', 'Receipt date', 'Tarikh')}</label><input id="dt" type="date" value="${String(n.paid_on).slice(0, 10)}">
      <label>${T('ملاحظة (اختياري)', 'Note (optional)', 'Nota')}</label><input id="nt">
      <div class="row" style="margin-top:12px"><button class="pri" id="go">${T('تأكيد وتسجيل سند القبض', 'Confirm & record receipt', 'Sahkan')}</button><button class="auto" id="cx">${t('cancel') || 'x'}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#go').onclick = async e => {
      const amt = Number(val(m, '#am')); if (!(amt > 0)) return toast(T('اكتب المبلغ', 'Enter amount', 'Masukkan jumlah'), 1);
      e.target.disabled = true;
      try { await rpc('payment_notice_confirm', { p_id: n.id, p_account: val(m, '#pa'), p_amount: amt, p_date: val(m, '#dt') || null, p_note: val(m, '#nt') || null }); m.remove(); toast('✓ ' + T('سُجّل سند القبض في حساب العميل', 'Receipt recorded on the customer account', 'Resit direkodkan')); view(v); }
      catch (er) { e.target.disabled = false; }
    };
  }
  function rejectDlg(n, v) {
    const m = modal(`<h2>✗ ${T('رفض الإبلاغ', 'Reject notice', 'Tolak notis')}</h2><p>${h(n.party)} — ${money(n.amount)} ${h(cur())}</p>
      <label>${T('السبب (يراه العميل)', 'Reason (the customer sees it)', 'Sebab')}</label><input id="rs" maxlength="200" placeholder="${T('مثال: لم تصل الحوالة', 'e.g. not received', '')}">
      <div class="row" style="margin-top:12px"><button class="pri" id="go">${T('رفض', 'Reject', 'Tolak')}</button><button class="auto" id="cx">${t('cancel') || 'x'}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#go').onclick = async e => { e.target.disabled = true; try { await rpc('payment_notice_reject', { p_id: n.id, p_reason: val(m, '#rs') || null }); m.remove(); toast('✓'); view(v); } catch { e.target.disabled = false; } };
  }
  return { view };
})();
