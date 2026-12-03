/* ====== أَبْصِر — لوحة الإدارة الموسّعة: المشتركون، الدفعات، المحاسبة، الأسعار، الفريق والصلاحيات، السجل، الأجهزة، الدعم الفني ====== */
const AD = (() => {
  const L = (a, e) => tr(a, e);
  const isSup = () => S.ctx && S.ctx.role === 'super_admin';
  const pcan = k => isSup() || (S.ctx && S.ctx.role === 'platform_staff' && !!(S.ctx.perms && S.ctx.perms[k]));
  const pany = ks => ks.some(pcan);
  const num = x => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
  const fmt = n => num(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const day = d => d ? String(d).slice(0, 10) : '—';
  const pad = (n, l = 2) => String(n).padStart(l, '0');
  const stamp = d => { if (!d) return '—'; const x = new Date(d); if (isNaN(x)) return '—'; return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())} ${pad(x.getHours())}:${pad(x.getMinutes())}:${pad(x.getSeconds())}.${pad(x.getMilliseconds(), 3)}`; };
  const ago = d => { if (!d) return L('لم يستخدم بعد', 'Never'); const s = (Date.now() - new Date(d)) / 1000; if (s < 90) return L('الآن', 'now'); if (s < 3600) return Math.round(s / 60) + L(' دقيقة', ' min'); if (s < 86400) return Math.round(s / 3600) + L(' ساعة', ' h'); return Math.round(s / 86400) + L(' يوم', ' d'); };
  const kb = b => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB';
  const sel = (id, opts, cur) => `<select id="${id}">${opts.map(o => `<option value="${h(o[0])}" ${String(o[0]) === String(cur) ? 'selected' : ''}>${h(o[1])}</option>`).join('')}</select>`;
  const itemName = it => (LANG === 'ar' ? it.name_ar : LANG === 'ms' ? (it.name_ms || it.name_en) : it.name_en) || it.name_ar;

  /* ---------- صلاحيات فريق الإدارة ---------- */
  const PERMS = [
    ['view', 'عرض المشتركين', 'View subscribers'],
    ['usage', 'تفاصيل الاستخدام والأجهزة', 'Usage & devices details'],
    ['payments', 'قبول/رفض الدفعات', 'Approve/reject payments'],
    ['subs', 'تجديد وتعديل الاشتراكات والباقات', 'Renew/edit subscriptions'],
    ['trial', 'منح نسخة تجريبية', 'Grant trials'],
    ['users', 'إدارة مستخدمي المشتركين وكلمات السر', 'Manage users & passwords'],
    ['tenants_edit', 'إيقاف/أرشفة المشتركين', 'Suspend/archive subscribers'],
    ['devices', 'الأجهزة وحظرها', 'Devices & blocking'],
    ['support', 'أدوات الإصلاح (إلغاء فواتير…)', 'Repair tools (void invoices…)'],
    ['accounting', 'محاسبة المنصة (إيراد/مصاريف)', 'Platform accounting'],
    ['feedback', 'الملاحظات', 'Feedback']];
  const PRESETS = [
    ['support', 'فني دعم', 'Tech support', ['view', 'usage', 'users', 'devices', 'support', 'subs', 'trial', 'feedback']],
    ['acct', 'محاسب (دفعات وتجديد)', 'Accountant (payments & renewals)', ['view', 'payments', 'subs']],
    ['acct2', 'محاسب + محاسبة المنصة', 'Accountant + platform books', ['view', 'payments', 'subs', 'accounting']],
    ['watch', 'مراقب (عرض فقط)', 'Viewer (read only)', ['view', 'usage']],
    ['all', 'كل شيء عدا الأسعار والفريق', 'Everything except prices/team', PERMS.map(p => p[0])]];

  function permBoxes(cur) {
    return `<div class="row" style="gap:6px;margin:6px 0">${PRESETS.map(p => `<button type="button" class="auto" data-pre="${p[0]}">${h(L(p[1], p[2]))}</button>`).join('')}<button type="button" class="auto" data-pre="none">${L('بدون', 'None')}</button></div>
    <div id="pbox">${PERMS.map(p => `<label style="display:flex;gap:8px;align-items:center;margin:4px 0"><input type="checkbox" data-pk="${p[0]}" style="width:auto;min-height:0" ${cur && cur[p[0]] ? 'checked' : ''}> ${h(L(p[1], p[2]))}</label>`).join('')}</div>`;
  }
  function permWire(m) {
    m.querySelectorAll('[data-pre]').forEach(b => b.onclick = () => { const pr = PRESETS.find(x => x[0] === b.dataset.pre); const keys = pr ? pr[3] : []; m.querySelectorAll('[data-pk]').forEach(c => { c.checked = keys.includes(c.dataset.pk); }); });
  }
  const permRead = m => { const o = {}; m.querySelectorAll('[data-pk]').forEach(c => { if (c.checked) o[c.dataset.pk] = true; }); return o; };
  const permSummary = p => { const ks = PERMS.filter(x => p && p[x[0]]); return ks.length ? ks.map(x => `<span class="tag">${h(L(x[1], x[2]))}</span>`).join(' ') : `<span class="mut">${L('بدون صلاحيات بعد', 'No permissions yet')}</span>`; };

  /* ---------- التبويبات ---------- */
  function tabs() {
    const t_ = []; const rs = S.scope && S.scope.restricted;
    if (pany(['view', 'usage'])) t_.push(['overview', '📊 ' + PP.T('نظرة المالك', 'Overview', 'Gambaran')]);
    if (pcan('view')) t_.push(['subs', '👥 ' + L('المشتركون', 'Subscribers')]);
    if (pcan('payments')) t_.push(['pays', '💳 ' + L('الدفعات', 'Payments')]);
    if (!rs && (pcan('accounting'))) t_.push(['acc', '📒 ' + L('المحاسبة', 'Accounting')]);
    if (!rs && (isSup() || pcan('payments'))) t_.push(['agents', '🤝 ' + PP.T('الوكلاء', 'Agents', 'Ejen')]);
    if (!rs && (isSup() || pcan('payments'))) t_.push(['managers', '👔 ' + PP.T('مدراء الوكلاء', 'Agent managers', 'Pengurus ejen')]);
    if (!rs && (isSup() || pcan('accounting'))) t_.push(['payouts', '💸 ' + PP.T('سحوبات الوكلاء', 'Agent payouts', 'Pengeluaran ejen')]);
    if (isSup()) t_.push(['notice', '📣 ' + PP.T('إعلان للمستخدمين', 'Notices', 'Notis')]);
    if (isSup()) t_.push(['aiq', '🤖 ' + L('أسئلة المساعد', 'Assistant questions')]);
    if (isSup()) t_.push(['visits', '👥 ' + L('الزوار', 'Visitors')]);
    if (isSup()) t_.push(['links', '🔗 ' + L('روابط الدخول', 'Login links')]);
    if (isSup()) t_.push(['demos', '🧪 ' + PP.T('جرّب النماذج', 'Try templates', 'Cuba templat')]);
    if (isSup()) t_.push(['tools', '📤 ' + PP.T('تصدير ونسخ تجريبي', 'Export & demo', 'Eksport & demo')]);
    if (isSup()) t_.push(['dels', '🗑️ ' + PP.T('طلبات الحذف', 'Deletions', 'Padam akaun')]);
    if (isSup()) t_.push(['advice', '💡 ' + L('الاستشارة المالية', 'Advice')]);
    if (isSup()) t_.push(['prices', '🏷️ ' + L('الأسعار', 'Prices')]);
    if (isSup()) t_.push(['countries', '🌍 ' + PP.T('الدول', 'Countries', 'Negara')]);
    if (pcan('support')) t_.push(['support', '🛠️ ' + L('الدعم الفني', 'Support tools')]);
    if (!rs && (pany(['devices', 'usage']))) t_.push(['sec', '🛡️ ' + L('الأجهزة والحظر', 'Devices & bans')]);
    t_.push(['log', '🧾 ' + L('سجل العمليات', 'Activity log')]);
    if (pcan('feedback')) t_.push(['inbox', '✉️ ' + PP.T('الرسائل', 'Messages', 'Mesej')]);
    if (isSup()) t_.push(['mail', '📧 ' + PP.T('الإيميلات', 'Emails', 'E-mel')]);
    if (pcan('feedback')) t_.push(['fb', '💬 ' + L('الشكاوي', 'Complaints')]);
    if (isSup()) t_.push(['wabot', '🤖 ' + L('بوت واتساب', 'WhatsApp bot')]);
    if (isSup()) t_.push(['site', '📰 ' + L('الموقع التعريفي', 'Website')]);
    if (isSup()) { t_.push(['team', '🔐 ' + L('فريق الإدارة', 'Team')]); t_.push(['set', '⚙️ ' + t('settings')]); }
    return t_;
  }
  async function render(v) {
    S.adminV = v; const T = tabs(); if (!T.find(x => x[0] === S.adminTab)) S.adminTab = T[0][0];
    let pend = 0;
    v.innerHTML = `<div class="row" style="margin-bottom:10px;flex-wrap:wrap">${T.map(x => `<button data-tab="${x[0]}" class="${S.adminTab === x[0] ? 'pri' : ''}">${x[1]}${x[0] === 'pays' && pend ? ` (${pend})` : ''}</button>`).join('')}<button class="auto" id="lg2">${LNAME[nextLang(LANG)]}</button></div><div id="tab"></div>`;
    v.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { S.adminTab = b.dataset.tab; S.adminTenant = null; render(v); });
    try { if (isSup() && typeof MAIL !== 'undefined') MAIL.badge(); } catch (e) { }
    v.querySelector('#lg2').onclick = () => { setLang(nextLang(LANG)); window.render(); };
    const tab = v.querySelector('#tab'); tab.innerHTML = `<div class="card mut">${t('loading')}</div>`;
    if (pcan('payments')) { const myTab = S.adminTab; (() => { let qq = sb.from('payment_requests').select('id').eq('status', 'pending'); try { if (qq.abortSignal) qq = qq.abortSignal(AbortSignal.timeout(8000)); } catch { } return qq; })().then(r => { const n = (r.data || []).length; const bt = v.querySelector('[data-tab="pays"]'); if (bt && n && S.adminTab === myTab && !bt.textContent.includes('(')) bt.textContent += ` (${n})`; }, () => { }); }
    const wd = setTimeout(() => { const el = v.querySelector('#tab'); if (el && el.querySelector('.card.mut') && el.textContent.trim() === String(t('loading')).trim()) el.innerHTML = `<div class="card"><div class="warnx">${L('الخادم لا يردّ منذ أكثر من 12 ثانية. غالباً هناك عملية معلّقة في قاعدة البيانات (ملف SQL لم يكتمل). شغّل diagnose_locks.sql في Supabase، أو أعد تشغيل المشروع من Settings ثم أعد المحاولة.', 'The server has not answered for 12 seconds. A database lock is likely. Run diagnose_locks.sql or restart the project, then retry.')}</div><button class="pri auto" id="rtyt" style="margin-top:8px">${L('إعادة المحاولة', 'Retry')}</button></div>`; const rb = v.querySelector('#rtyt'); if (rb) rb.onclick = () => render(v); }, 12000);
    try {
      if (S.adminTab === 'overview') return overview(tab);
      if (S.adminTab === 'subs') return S.adminTenant ? detail(tab, S.adminTenant, v) : subsList(tab, v);
      if (S.adminTab === 'pays') return payments(tab, v);
      if (S.adminTab === 'acc') return accounting(tab);
      if (S.adminTab === 'demos') return demos(tab);
      if (S.adminTab === 'links') return linksTab(tab);
      if (S.adminTab === 'aiq') return aiqTab(tab);
      if (S.adminTab === 'visits') return visitsTab(tab);
      if (S.adminTab === 'prices') return prices(tab);
      if (S.adminTab === 'countries') return countries(tab);
      if (S.adminTab === 'advice') return PP.adviceEdit(tab);
      if (S.adminTab === 'agents') return PP.adminAgents(tab);
      if (S.adminTab === 'notice') return PP.adminNotices(tab);
      if (S.adminTab === 'managers') return PP.adminManagers(tab);
      if (S.adminTab === 'payouts') return PP.adminPayouts(tab);
      if (S.adminTab === 'dels') return PP.adminDeletions(tab);
      if (S.adminTab === 'tools') return PP.adminTools(tab);
      if (S.adminTab === 'support') return supportTab(tab);
      if (S.adminTab === 'sec') return security(tab);
      if (S.adminTab === 'log') return logTab(tab);
      if (S.adminTab === 'inbox') { S.ibF = null; return IB.mount(tab); }
      if (S.adminTab === 'mail') { S.mailF = null; return MAIL.mount(tab); }
      if (S.adminTab === 'fb') return PG.adminFeedback(tab);
      if (S.adminTab === 'wabot') return PG.adminWaBot(tab);
      if (S.adminTab === 'site') return SITE.edit(tab);
      if (S.adminTab === 'team') return team(tab);
      if (S.adminTab === 'set') return adminSettings(tab);
    } catch (e) { tab.innerHTML = `<div class="card warnx">${h(e.message || e)}</div>`; }
  }

  /* ---------- المشتركون ---------- */
  async function subsList(tab, v) {
    let rows = await q(sb.from('tenants').select('id,name,slug,business_type,staff_quota,portal_allowed,online_store_allowed,is_active,is_demo,deleted_at,deletion_state,phone,created_at,subscriptions(plan,ends_on,status),profiles(full_name,role)').order('created_at', { ascending: false }));
    rows = rows.filter(r => r.deletion_state !== 'purged'); const sel_ = new Set();
    let flt = S.adminFlt || 'all', qs = S.adminQ || '';
    const draw = () => {
      const list = rows.filter(r => { const st = tenantState(r); if (flt !== 'all' && st !== flt) return false; const s = qs.trim().toLowerCase(); if (!s) return true; const ow = (r.profiles || []).find(p => p.role === 'owner'); return [r.name, r.slug, r.phone, ow && ow.full_name].some(x => String(x || '').toLowerCase().includes(s)); });
      const cnt = k => rows.filter(r => tenantState(r) === k).length;
      tab.querySelector('#lst').innerHTML = `<div class="tw card"><table><tr>${isSup() ? '<th></th>' : ''}<th>${t('name')}</th><th>${t('owner_name')}</th><th>${t('status')}</th><th>${t('ends')}</th><th>${L('الخدمات', 'Services')}</th><th></th></tr>
       ${list.map(r => { const st = tenantState(r); const end = (r.subscriptions || []).filter(s => s.status === 'active').map(s => s.ends_on).sort().pop(); const ow = (r.profiles || []).find(p => p.role === 'owner');
        return `<tr>${isSup() ? `<td><input type="checkbox" data-pg="${r.id}" ${sel_.has(r.id) ? 'checked' : ''} style="width:auto;min-height:0"></td>` : ''}<td><b>${h(r.name)}</b>${r.is_demo ? " 🧪" : ""}<br>${({ generator: '<span class="tag" style="background:#fef3c7;color:#92400e">⚡ مولد</span> ', delivery_company: '<span class="tag" style="background:#ffedd5;color:#9a3412">🛵 توصيل</span> ', restaurant: '🍽️ ', wholesale: '🏬 ', pharmacy: '💊 ' })[r.business_type] || ''}<small class="mut">${h(r.slug)}</small></td><td>${h(ow ? ow.full_name : '')}<br><small class="mut">${h(r.phone || '')}</small></td><td><span class="tag ${st === 'active' || st === 'trial' ? 'ok' : 'bad'}">${stLabel(st)}</span></td><td>${day(end)}</td>
         <td><small>👥 ${r.staff_quota}${r.portal_allowed ? ' · 🌐' : ''}${r.online_store_allowed ? ' · 🛍️' : ''}</small></td><td><button class="auto pri" data-d="${r.id}">${L('تفاصيل', 'Details')}</button></td></tr>`; }).join('') || `<tr><td class="mut">${t('none')}</td></tr>`}</table></div>
       <small class="mut">${L('المجموع', 'Total')}: ${list.length} / ${rows.length} · ${L('فعال', 'Active')}: ${cnt('active')} · ${L('تجريبي', 'Trial')}: ${cnt('trial')} · ${L('منتهي', 'Expired')}: ${cnt('expired')}</small>`;
      tab.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { S.adminTenant = b.dataset.d; render(v); });
      tab.querySelectorAll('[data-pg]').forEach(b => b.onchange = () => { if (b.checked) sel_.add(b.dataset.pg); else sel_.delete(b.dataset.pg); const pb = tab.querySelector('#pgb'); if (pb) { pb.style.display = sel_.size ? '' : 'none'; pb.textContent = '🗑️ ' + L('حذف نهائي للمحدد', 'Permanently delete selected') + ' (' + sel_.size + ')'; } });
    };
    tab.innerHTML = `<div class="row" style="margin-bottom:10px"><input id="sq" placeholder="🔎 ${L('ابحث بالاسم أو الهاتف', 'Search name or phone')}" value="${h(qs)}" style="flex:2">${sel('fl', [['all', L('الكل', 'All')], ['active', L('فعال', 'Active')], ['trial', L('تجريبي', 'Trial')], ['expired', L('منتهي', 'Expired')], ['susp', L('موقوف', 'Suspended')], ['arch', L('مؤرشف', 'Archived')]], flt)}${isSup() ? `<button class="pri auto" id="nt">+ ${t('new_tenant')}</button><button class="auto bad" id="pgb" style="display:none"></button>` : ''}</div><div id="lst"></div>`;
    tab.querySelector('#sq').oninput = e => { S.adminQ = e.target.value; qs = e.target.value; draw(); };
    tab.querySelector('#fl').onchange = e => { S.adminFlt = e.target.value; flt = e.target.value; draw(); };
    if (isSup()) tab.querySelector('#nt').onclick = () => newTenant(v);
    if (isSup()) tab.querySelector('#pgb').onclick = () => {
      const ids = [...sel_]; const names = rows.filter(r => sel_.has(r.id)).map(r => r.name);
      const m = modal(`<h2>🗑️ ${L('حذف نهائي', 'Permanent delete')}</h2><div class="warnx" style="margin:8px 0">⚠ ${L('سيُمسح كل شيء في هذه الحسابات: الفواتير والقيود والأصناف والعملاء وكل المستخدمين وإيميلاتهم. لا يمكن التراجع ولا استرجاع أي شيء.', 'Everything in these accounts is erased: invoices, ledger, products, customers, all users and their emails. This cannot be undone.')}</div>
        <div style="max-height:25vh;overflow:auto" class="mut">${names.map(n => '• ' + h(n)).join('<br>')}</div>
        <label>${L('للتأكيد اكتب', 'To confirm type')}: <b>حذف نهائي</b></label><input id="cf" autocomplete="off">
        <div class="row" style="margin-top:12px"><button class="pri bad" id="ok">${L('احذف نهائياً', 'Delete forever')}</button><button id="cx">${t('cancel')}</button></div><div id="rs" class="mut" style="margin-top:8px"></div>`);
      m.querySelector('#cx').onclick = () => m.remove();
      m.querySelector('#ok').onclick = async () => { m.querySelector('#ok').disabled = true; try { const r = await rpc('admin_purge_accounts', { p_ids: ids, p_confirm: val(m, '#cf') }); m.remove(); toast(`✓ ${L('تم حذف', 'Deleted')} ${r.purged}${r.failed.length ? ' — ' + L('تعذّر', 'failed') + ' ' + r.failed.length + ': ' + r.failed.map(x => (x.name || '') + ' ' + x.error).join('، ') : ''}`, r.failed.length > 0); render(v); } catch { m.querySelector('#ok').disabled = false; } };
    };
    draw();
  }
  function newTenant(v) {
    const m = modal(`<h2>${t('new_tenant')}</h2><label>${t('shop_name')}</label><input id="n"><label>${L('الرابط (إنجليزي صغير)', 'Slug')}</label><input id="s" dir="ltr"><div class="row"><div><label>${t('currency')}</label><input id="c" value="ILS" dir="ltr"></div><div><label>${L('سنوات', 'Years')}</label><input id="y" type="number" min="1" max="10" value="1"></div></div>
     <label>${L('نوع النشاط', 'Business type')}</label><select id="b"><option value="general">${L('عام', 'General')}</option><option value="restaurant">${L('مطعم', 'Restaurant')}</option><option value="pharmacy">${L('صيدلية', 'Pharmacy')}</option><option value="online_store">${L('متجر أونلاين', 'Online store')}</option></select><div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { try { await rpc('create_tenant', { p_name: val(m, '#n').trim(), p_slug: val(m, '#s').trim().toLowerCase(), p_currency: val(m, '#c').trim().toUpperCase(), p_decimals: decOf(val(m, '#c')), p_language: 'ar', p_business_type: val(m, '#b'), p_years: Number(val(m, '#y')) }); m.remove(); render(v); } catch { } };
  }

  /* ---------- صفحة تفاصيل المشترك ---------- */
  const stat = (k, v_, sub) => `<div class="card" style="margin:0;padding:12px"><div class="mut" style="font-size:12px">${k}</div><div style="font-size:22px;font-weight:800">${v_}</div>${sub ? `<small class="mut">${sub}</small>` : ''}</div>`;
  async function detail(tab, id, v) {
    const [o, ses] = await Promise.all([rpc('admin_tenant_overview', { p_tenant: id }), pany(['usage', 'devices']) ? rpc('admin_tenant_sessions', { p_tenant: id }).catch(() => []) : []]);
    const T = o.tenant, c = o.counts, a = o.activity, s = o.storage, sub = o.subscription;
    const items = o.payments.find(p => p.status === 'approved' && p.items);
    const maxD = Math.max(1, ...o.daily.map(d => d.invoices));
    tab.innerHTML = `<div class="row"><button class="auto" id="bk">← ${L('رجوع', 'Back')}</button><h2 style="flex:1;margin:0">${h(T.name)}</h2></div>
     <div class="card" style="margin-top:10px"><div class="row" style="flex-wrap:wrap;gap:8px">
       <span class="tag ${T.is_active && !T.deleted_at ? 'ok' : 'bad'}">${T.deleted_at ? t('st_arch') : T.is_active ? L('فعال', 'Active') : t('st_susp')}</span>
       <span class="tag">${sub.plan === 'trial' ? t('st_trial') : sub.plan ? t('st_active') : t('st_expired')}</span>
       <span>${t('ends')}: <b>${day(sub.ends_on)}</b>${sub.days_left != null ? ` (${sub.days_left >= 0 ? sub.days_left + L(' يوم متبقي', ' days left') : L('منتهي منذ ', 'expired ') + (-sub.days_left) + L(' يوم', ' d')})` : ''}</span>
       <span class="mut">${L('تاريخ الاشتراك بالنظام', 'Joined')}: ${day(T.created_at)}</span></div>
      <div style="margin-top:8px">${L('اشترك في', 'Subscribed to')}: <span class="tag">👥 ${T.staff_quota} ${L('مستخدم إضافي', 'extra users')}</span> <span class="tag ${T.portal_allowed ? 'ok' : ''}">🌐 ${L('موقع العميل', 'Customer site')}: ${T.portal_allowed ? L('مفعّل', 'on') : L('مغلق', 'off')}</span> <span class="tag ${T.online_store_allowed ? 'ok' : ''}">🛍️ ${L('المتجر', 'Store')}: ${T.online_store_allowed ? L('مفعّل', 'on') : L('مغلق', 'off')}</span> <span class="tag">${L('إجمالي ما دفعه', 'Total paid')}: ${fmt(o.paid_total)}</span></div>
      ${T.phone ? `<a target="_blank" rel="noopener" href="${waLink(T.phone, '')}"><button style="margin-top:8px">${t('whatsapp')} ${h(T.phone)}</button></a>` : ''}</div>
     <h3>${L('الاستخدام', 'Usage')}</h3>
     <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">
      ${stat(L('آخر استخدام', 'Last seen'), ago(a.last_seen_at || a.last_login_at), stamp(a.last_seen_at || a.last_login_at))}
      ${stat(L('آخر فاتورة', 'Last invoice'), ago(a.last_invoice_at), stamp(a.last_invoice_at))}
      ${stat(L('العملاء', 'Customers'), c.customers)}${stat(L('الموردون', 'Suppliers'), c.suppliers)}${stat(L('الأصناف', 'Products'), c.products)}
      ${stat(L('فواتير البيع', 'Sales invoices'), c.sales_invoices, `${L('ملغاة', 'void')}: ${c.sales_void}`)}${stat(L('فواتير الشراء', 'Purchases'), c.purchase_invoices)}${stat(L('المصاريف', 'Expenses'), c.expense_bills)}
      ${stat(L('فواتير آخر 7 أيام', 'Invoices 7d'), a.invoices_7d)}${stat(L('فواتير آخر 30 يوم', 'Invoices 30d'), a.invoices_30d)}${stat(L('مبيعات 30 يوم', 'Sales 30d'), fmt(a.sales_30d))}${stat(L('أيام عمل (30 يوم)', 'Active days (30d)'), a.active_days_30)}
      ${stat(L('حجم البيانات (تقريبي)', 'Data size (approx.)'), kb(s.approx_db_bytes), `${s.rows} ${L('سجل', 'rows')}`)}${stat(L('الملفات المرفوعة', 'Uploaded files'), s.files, kb(s.files_bytes))}${stat(L('مرات الاستخدام', 'Sessions'), a.sessions_hits)}</div>
     ${o.daily.length ? `<div class="card" style="margin-top:10px"><div class="mut" style="margin-bottom:6px">${L('الفواتير يومياً (30 يوم)', 'Invoices per day (30d)')}</div><div style="display:flex;align-items:flex-end;gap:3px;height:70px">${o.daily.map(d => `<div title="${day(d.day)}: ${d.invoices}" style="flex:1;min-width:4px;background:var(--pri,#0b2239);border-radius:3px 3px 0 0;height:${Math.max(6, d.invoices / maxD * 100)}%"></div>`).join('')}</div></div>` : ''}
     <div class="mut" style="font-size:12px;margin-top:4px">${L('ملاحظة: حجم البيانات تقديري من عدد السجلات؛ لا يمكن قياس «كم سحب» بدقة، فيُستخدم عدد السجلات والملفات ومرات الاستخدام.', 'Note: data size is estimated from row counts; exact "data pulled" cannot be measured, so rows, files and sessions are used.')}</div>
     <h3>${L('المستخدمون', 'Users')}</h3><div class="card tw"><table><tr><th>${t('name')}</th><th>${L('الدور', 'Role')}</th><th>${L('آخر دخول', 'Last sign-in')}</th><th>${L('آخر نشاط', 'Last seen')}</th><th>${L('أجهزة', 'Devices')}</th><th></th></tr>
      ${o.users.map(u => `<tr><td>${h(u.full_name)}${u.is_active ? '' : ' ✕'}<br><small class="mut" dir="ltr">${h(u.email)}</small></td><td>${t('role_' + u.role)}</td><td>${stamp(u.last_sign_in_at)}</td><td>${ago(u.last_seen)}</td><td>${u.devices}${u.bound_label ? `<br><small class="mut">📱 ${h(u.bound_label)}</small>` : ''}</td>
       <td><div class="row">${pcan('users') ? `<button class="auto" data-ue="${u.user_id}">✏️</button><button class="auto" data-sp="reset_password" data-u="${u.user_id}">🔑</button>` : ''}${pcan('devices') && u.bound_label ? `<button class="auto" data-sp="release_device" data-u="${u.user_id}">📱 ${L('تحرير', 'Release')}</button>` : ''}</div></td></tr>`).join('')}</table></div>
     ${pany(['usage', 'devices']) ? `<h3>${L('من أين يفتح (الأجهزة والعناوين)', 'Where they sign in from')}</h3><div class="card tw"><table><tr><th>${t('name')}</th><th>${L('الجهاز', 'Device')}</th><th>IP</th><th>${L('الدولة', 'Country')}</th><th>${L('أول مرة', 'First')}</th><th>${L('آخر مرة', 'Last')}</th><th></th></tr>
      ${(ses || []).map(x => `<tr><td>${h(x.full_name)}</td><td>${h(x.label || '')}<br><small class="mut" dir="ltr">${h(String(x.device_id).slice(0, 10))}…</small></td><td dir="ltr">${h(x.ip || '—')}</td><td>${h(x.country || '—')}</td><td>${stamp(x.first_seen)}</td><td>${stamp(x.last_seen)}<br><small>${x.hits}×</small></td>
       <td>${x.blocked ? `<span class="tag bad">${L('محظور', 'Blocked')}</span>` : (pcan('devices') ? `<button class="auto bad" data-bl="${h(x.device_id)}">⛔ ${L('حظر', 'Block')}</button>` : '')}</td></tr>`).join('') || `<tr><td class="mut">${L('لم تُسجَّل جلسات بعد (تُسجَّل عند الدخول بعد هذا التحديث)', 'No sessions yet (recorded at next sign-in)')}</td></tr>`}</table></div>` : ''}
     <h3>${L('الدفعات والاشتراكات', 'Payments & subscriptions')}</h3><div class="card tw"><table><tr><th>${t('date')}</th><th>${t('amount')}</th><th>${t('status')}</th><th>${L('التفاصيل', 'Items')}</th><th>${L('راجعها', 'By')}</th></tr>
      ${o.payments.map(p => `<tr><td>${stamp(p.created_at).slice(0, 16)}</td><td>${p.amount ? fmt(p.amount) : '—'}</td><td>${stLabel(p.status)}</td><td><small>${p.items ? p.items.lines.map(l => h(itemName(l)) + ' ×' + l.qty).join('<br>') : '—'}</small></td><td>${h(p.reviewed_by || '')}</td></tr>`).join('') || `<tr><td class="mut">${t('none')}</td></tr>`}</table></div>
     <h3>${L('أدوات الإدارة والإصلاح', 'Management & repair')}</h3><div class="row" style="flex-wrap:wrap;gap:6px" id="tools"></div>`;
    tab.querySelector('#bk').onclick = () => { S.adminTenant = null; render(v); };
    const again = () => render(v);
    tools(tab.querySelector('#tools'), id, T, again);
    tab.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => runTool(b.dataset.sp, id, { user_id: b.dataset.u }, again, o.users.find(u => u.user_id === b.dataset.u)));
    tab.querySelectorAll('[data-ue]').forEach(b => b.onclick = () => { const u = o.users.find(z => z.user_id === b.dataset.ue); if (!u) return;
      const m = modal(`<h2>✏️ ${h(u.full_name)} <small class="mut">(${t('role_' + u.role)})</small></h2><label>${t('name')}</label><input id="un" value="${h(u.full_name)}"><label>${t('login_email')}</label><input id="ue" type="email" dir="ltr" autocomplete="off" value="${h(u.email)}"><div class="mut" style="font-size:12px;margin-top:6px">${L('تغيير الإيميل يسجّل خروج المستخدم من أجهزته، ويدخل بالإيميل الجديد وبنفس كلمة السر. يُسجَّل باسمك.', 'Changing the email signs the user out; he signs in with the new email and the same password. Logged under your name.')}</div><div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
      m.querySelector('#cx').onclick = () => m.remove();
      m.querySelector('#sv').onclick = async e => { const nn = val(m, '#un').trim(), ee = val(m, '#ue').trim().toLowerCase(); if (!nn) return toast(L('اكتب الاسم', 'Enter the name'), true); e.target.disabled = true; try { await rpc('admin_set_user_profile', { p_user_id: u.user_id, p_name: nn !== u.full_name ? nn : null, p_email: ee && ee !== String(u.email).toLowerCase() ? ee : null }); m.remove(); toast('✓ ' + L('تم الحفظ', 'Saved')); again(); } catch { e.target.disabled = false; } }; });
    tab.querySelectorAll('[data-bl]').forEach(b => b.onclick = async () => { const r = prompt(L('سبب الحظر', 'Reason')); if (r === null) return; try { await rpc('block_device', { p_device: b.dataset.bl, p_reason: r }); toast('✓'); again(); } catch { } });
  }
  
  /* ---------- أدوات الدعم: معاينة ← تأكيد ← تنفيذ + تسجيل ---------- */
  function tools(box, id, T, done) {
    const B = [
      ['extend_subscription', pcan('subs'), '📅 ' + L('تمديد اشتراك', 'Extend'), { days: [L('عدد الأيام', 'Days'), 30] }],
      ['grant_trial', pcan('trial'), '🎁 ' + L('تجديد نسخة تجريبية', 'Renew trial'), { days: [L('عدد الأيام', 'Days'), 14] }],
      ['set_quota', pcan('subs'), '👥 ' + L('عدد المستخدمين الإضافيين', 'Extra users'), { users: [L('العدد', 'Count'), T.staff_quota] }],
      ['set_features', pcan('subs'), '🌐 ' + L('موقع العميل / المتجر', 'Site / store'), { portal: [L('موقع العميل', 'Customer site'), T.portal_allowed, 'bool'], store: [L('المتجر الإلكتروني', 'Online store'), T.online_store_allowed, 'bool'] }],
      ['set_device_limit', pcan('devices'), '📱 ' + L('عدد الأجهزة المسموحة لكل مستخدم', 'Devices allowed per user'), { limit: [L('عدد الأجهزة (1 إلى 20)', 'Devices (1–20)'), T.device_limit || 1] }],
      ['release_all_devices', pcan('devices'), '🔓 ' + L('تحرير كل أجهزة المحل', 'Release all shop devices'), {}],
      ['void_last_invoices', pcan('support'), '↩️ ' + L('إلغاء آخر فواتير', 'Void last invoices'), { n: [L('عدد الفواتير', 'How many'), 1] }]];
    box.innerHTML = B.filter(b => b[1]).map(b => `<button class="auto" data-t="${b[0]}">${b[2]}</button>`).join('') +
      (pcan('subs') ? `<button class="auto" id="rn">🔄 ${t('renew')} (${L('بعد استلام دفعة', 'after payment')})</button>` : '') + (pcan('tenants_edit') ? `<button class="auto" id="tg">${T.is_active ? t('suspend') : t('resume')}</button><button class="auto bad" id="ar">${T.deleted_at ? t('restore') : t('archive')}</button>` : '') +
      (isSup() ? `<button class="auto" id="en">${t('enter')}</button><button class="auto" id="as">${t('assign')}</button>` : '');
    box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => runTool(b.dataset.t, id, null, done, null, B.find(x => x[0] === b.dataset.t)[3]));
    const on = (i, f) => { const e = box.querySelector(i); if (e) e.onclick = f; };
    on('#rn', () => { const y = prompt(t('years_q'), '1'); if (!y) return; rpc('renew_subscription', { p_tenant: id, p_years: Number(y) }).then(() => { toast('✓'); done(); }).catch(() => { }); });
    on('#tg', () => rpc('set_tenant_active', { p_tenant: id, p_active: !T.is_active }).then(done).catch(() => { }));
    on('#ar', () => { if (!T.deleted_at && !confirm(t('archive') + '? (' + L('البيانات تبقى محفوظة', 'data is kept') + ')')) return; rpc('archive_tenant', { p_tenant: id, p_archived: !T.deleted_at }).then(done).catch(() => { }); });
    on('#en', () => { const m = modal(`<h2>${t('enter')}</h2><label>${t('reason')} (${L('اختياري', 'optional')})</label><input id="r"><label>Mode</label><select id="md"><option value="read">read</option><option value="write">write</option></select><div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('enter')}</button><button id="cx">${t('cancel')}</button></div>`); m.querySelector('#cx').onclick = () => m.remove(); m.querySelector('#sv').onclick = async () => { try { await rpc('start_support_session', { p_tenant: id, p_reason: val(m, '#r').trim() || 'دعم فني', p_mode: val(m, '#md'), p_minutes: 60 }); m.remove(); S.route = 'home'; await loadCtx(); } catch (e) { toast((e && e.message) || L('تعذّر الدخول', 'Could not enter')); } }; });
    on('#as', () => { const m = modal(`<h2>${t('assign')}</h2><label>User UUID</label><input id="u" dir="ltr"><label>${t('name')}</label><input id="n"><div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`); m.querySelector('#cx').onclick = () => m.remove(); m.querySelector('#sv').onclick = async () => { try { await rpc('assign_user', { p_user_id: val(m, '#u').trim(), p_tenant: id, p_role: 'owner', p_full_name: val(m, '#n').trim() }); m.remove(); toast('✓'); done(); } catch { } }; });
    if (pcan('subs') || isSup()) {
      const bt = document.createElement('button'); bt.className = 'auto'; bt.id = 'brx'; bt.textContent = '🏬 ' + L('الفروع', 'Branches'); box.appendChild(bt); const st = { v: false };
      sb.from('tenants').select('branches_allowed').eq('id', id).single().then(r => { st.v = !!(r.data && r.data.branches_allowed); bt.textContent = '🏬 ' + L('الفروع: ', 'Branches: ') + (st.v ? L('مسموحة ✓', 'allowed ✓') : L('غير مسموحة', 'not allowed')); }).catch(() => { });
      bt.onclick = () => { if (!confirm(st.v ? L('إيقاف ميزة الفروع لهذا المحل؟ (البيانات تبقى محفوظة)', 'Turn branches off for this shop? (data is kept)') : L('السماح لهذا المحل بإنشاء فروع؟', 'Allow this shop to create branches?'))) return; rpc('admin_set_branches', { p_tenant: id, p_allowed: !st.v }).then(() => { toast('✓'); done(); }).catch(() => { }); };
    }
  }
  async function runTool(action, tenant, preset, done, user, fields) {
    const RPN = (action === 'set_device_limit' || action === 'release_all_devices') ? ['device_tool_preview', 'device_tool_apply'] : ['support_preview', 'support_apply'];
    const F = fields || (action === 'reset_password' ? { password: [L('كلمة السر الجديدة', 'New password'), '', 'text'] } : {});
    if (action === 'set_device_limit' && F.limit) { try { F.limit[1] = await rpc('tenant_device_limit', { p_tenant: tenant }); } catch { } }
    const form = Object.entries(F).map(([k, f]) => f[2] === 'bool' ? `<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-a="${k}" style="width:auto;min-height:0" ${f[1] ? 'checked' : ''}> ${h(f[0])}</label>` : `<label>${h(f[0])}</label><input data-a="${k}" ${f[2] === 'text' ? 'type="text" dir="ltr" autocomplete="off"' : 'type="number" min="0"'} value="${h(f[1])}">`).join('');
    const m = modal(`<h2>${user ? h(user.full_name) : L('تنفيذ عملية', 'Run action')}</h2>${form}<div class="row" style="margin-top:14px"><button class="pri" id="pv">👁️ ${L('معاينة ما سيحدث', 'Preview')}</button><button id="cx">${t('cancel')}</button></div><div id="out"></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    const args = () => { const o = Object.assign({}, preset || {}); m.querySelectorAll('[data-a]').forEach(e => { o[e.dataset.a] = e.type === 'checkbox' ? e.checked : (e.type === 'number' ? Number(e.value) : e.value); }); return o; };
    if (isSup()) {
      const pv = m.querySelector('#pv'); pv.textContent = '✅ ' + L('تنفيذ', 'Run');
      pv.onclick = async () => {
        const a = args(); if (action === 'reset_password' && String(a.password || '').length < 6) return toast(t('pw_short'), true);
        pv.disabled = true; try { await rpc(RPN[1], { p_action: action, p_tenant: tenant, p_args: a, p_reason: '' }); m.remove(); toast('✓ ' + L('تم التنفيذ وسُجّل باسمك', 'Done and logged')); done && done(); } catch { pv.disabled = false; }
      };
      return;
    }
    m.querySelector('#pv').onclick = async () => {
      const a = args(); if (action === 'reset_password' && String(a.password || '').length < 6) return toast(t('pw_short'), true);
      let pl; try { pl = await rpc(RPN[0], { p_action: action, p_tenant: tenant, p_args: a }); } catch { return; }
      const out = m.querySelector('#out');
      out.innerHTML = `<div class="card" style="margin-top:12px;border:2px solid var(--warn,#c80)"><h3 style="margin-top:0">${h(pl.title)}</h3>
       ${pl.items && pl.items.length ? `<div class="tw"><table>${pl.items.map(it => `<tr>${Object.entries(it).filter(([k]) => k !== 'id').map(([k, x]) => `<td>${h(typeof x === 'object' ? JSON.stringify(x) : String(x ?? '—'))}</td>`).join('')}</tr>`).join('')}</table></div>` : ''}
       <ul>${(pl.effects || []).map(e => `<li>${h(e)}</li>`).join('')}</ul>
       ${pl.needs_support_access && !pl.support_access ? `<div class="warnx">${L('صاحب المحل أوقف دخول الدعم؛ لن ينفّذ الإلغاء حتى يفعّله.', 'Owner disabled support access; this will be refused.')}</div>` : ''}
       ${pl.count === 0 ? `<div class="warnx">${L('لا توجد فواتير لإلغائها.', 'Nothing to void.')}</div>` : `<label>${L('سبب العملية (يُسجَّل باسمك)', 'Reason (logged under your name)')}</label><input id="rs"><div class="row" style="margin-top:10px"><button class="pri" id="ok">✅ ${L('تأكيد وتنفيذ', 'Confirm & run')}</button></div>`}</div>`;
      const ok = out.querySelector('#ok'); if (ok) ok.onclick = async () => {
        const rs = val(out, '#rs').trim(); if (rs.length < 3) return toast(L('اكتب سبب العملية', 'Enter a reason'), true);
        ok.disabled = true; try { await rpc(RPN[1], { p_action: action, p_tenant: tenant, p_args: a, p_reason: rs }); m.remove(); toast('✓ ' + L('تم التنفيذ وسُجّل باسمك', 'Done and logged')); done && done(); } catch { ok.disabled = false; }
      };
    };
  }
  async function supportTab(tab) {
    const rows = await q(sb.from('tenants').select('id,name,slug').order('name'));
    tab.innerHTML = `<div class="card"><p class="mut">${L('اختر المشترك ثم نفّذ العملية: يُعرض لك أولاً ما سيتغير ثم تؤكد، وتُسجَّل باسمك.', 'Pick a subscriber; you will see exactly what changes before confirming. Logged under your name.')}</p>
     <input id="f" placeholder="🔎 ${L('ابحث', 'Search')}"><select id="tn" size="8" style="margin-top:8px;width:100%">${rows.map(r => `<option value="${r.id}">${h(r.name)} (${h(r.slug)})</option>`).join('')}</select><div id="tl" style="margin-top:12px"></div></div>`;
    const f = tab.querySelector('#f'), s = tab.querySelector('#tn');
    f.oninput = () => { const x = f.value.toLowerCase(); [...s.options].forEach(o => { o.hidden = !!x && !o.textContent.toLowerCase().includes(x); }); };
    s.onchange = async () => { const id = s.value; const o = await rpc('admin_tenant_overview', { p_tenant: id }).catch(() => null); if (!o) return; tools(tab.querySelector('#tl'), id, o.tenant, () => supportTab(tab)); };
  }

  /* ---------- الدفعات ---------- */
  async function payments(tab, v) {
    const rows = await q(sb.from('payment_requests').select('*, tenants(name,phone)').order('created_at', { ascending: false }).limit(150));
    const order = { pending: 0, later: 1, approved: 2, rejected: 3 }; rows.sort((a, b) => order[a.status] - order[b.status]);
    let insts = []; { const q0 = S.quiet; S.quiet = true; try { insts = await rpc('admin_installments') || []; } catch { } S.quiet = q0; }
    const instHtml = insts.length ? `<div class="card tw" style="margin-bottom:10px"><h3 style="margin-top:0">🗓️ ${L('أقساط الاشتراكات المستحقة', 'Subscription installments due')}</h3><table>${insts.map(x => `<tr><td>${h(x.tenant)}<br><small class="mut">${h(x.phone || '')}</small></td><td>${x.seq}/${x.of_count}</td><td>${day(x.due_on)}</td><td>${fmt(x.amount)} ${h(x.currency || '')}</td><td>${x.status === 'pending' ? '⏳ ' + L('بانتظار المراجعة', 'Awaiting review') : (x.late_days > 0 ? `<span class="tag bad">${L('متأخر', 'Late')} ${x.late_days} ${L('يوم', 'd')}</span>` : L('قادم', 'Upcoming'))}</td></tr>`).join('')}</table></div>` : '';
    tab.innerHTML = instHtml + `<div class="card tw"><table><tr><th>${t('shop_name')}</th><th>${t('amount')}</th><th>${L('ماذا اشترك', 'Subscribed to')}</th><th>${t('payer')}</th><th>${t('status')}</th><th></th></tr>
     ${rows.map(r => `<tr><td>${h(r.tenants && r.tenants.name)}<br><small class="mut">${stamp(r.created_at).slice(0, 16)}</small></td><td>${r.amount ? fmt(r.amount) + ' ' + h(r.currency || '') : '—'}<br><small>${t(r.method === 'later' ? 'pay_later' : 'method_' + r.method)}</small></td>
      <td><small>${r.items ? r.items.lines.map(l => h(itemName(l)) + ' ×' + l.qty).join('<br>') + `<br><b>${L('المطلوب', 'Due')}: ${fmt(r.items.total)}</b>` : `${r.years} ${L('سنة', 'yr')}`}</small></td>
      <td>${h(r.payer_name || '')}<br><small class="mut">${h(r.paid_to || '')} ${h(r.note || '')}</small></td><td><span class="tag">${stLabel(r.status)}</span><br><small class="mut">${h(r.review_note || '')}</small></td>
      <td><div class="row">${r.receipt_path ? `<button class="auto" data-pf="${h(r.receipt_path)}">📎</button>` : ''}${r.status === 'pending' && pcan('payments') ? `<button class="auto pri" data-ok="${r.id}">${t('approve')}</button><button class="auto bad" data-no="${r.id}">${t('reject')}</button>` : ''}${r.tenants && r.tenants.phone ? `<a class="auto" target="_blank" rel="noopener" href="${waLink(r.tenants.phone, '')}"><button>${t('whatsapp')}</button></a>` : ''}</div></td></tr>`).join('') || `<tr><td class="mut">${t('none_pending')}</td></tr>`}</table></div>`;
    tab.querySelectorAll('[data-pf]').forEach(b => b.onclick = () => signedProof(b.dataset.pf));
    tab.querySelectorAll('[data-no]').forEach(b => b.onclick = async () => { const n = prompt(t('reason')); if (n === null) return; try { await rpc('review_payment', { p_id: b.dataset.no, p_approve: false, p_years: null, p_note: n || null }); render(v); } catch { } });
    tab.querySelectorAll('[data-ok]').forEach(b => b.onclick = async () => {
      const r = rows.find(x => x.id === b.dataset.ok); let accs = []; try { accs = await rpc('plat_accounts_pick'); } catch { return; }
      const m = modal(`<h2>${t('approve')}: ${h(r.tenants && r.tenants.name)}</h2>
       ${r.items ? `<div class="card" style="margin:0 0 10px"><small>${r.items.lines.map(l => h(itemName(l)) + ' ×' + l.qty + ' = ' + fmt(l.total)).join('<br>')}</small><div><b>${L('المطلوب', 'Due')}: ${fmt(r.items.total)}</b></div></div>` : ''}
       <label>${L('المبلغ المستلم فعلياً', 'Amount actually received')}</label><input id="am" type="number" step="any" min="0" value="${r.amount || ''}" inputmode="decimal">
       <label>${L('وين استلمت المبلغ؟', 'Where did you receive it?')}</label>${sel('ac', accs.map(a => [a.id, a.name]), '')}
       <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="hc" style="width:auto;min-height:0"> ${L('كان في عمولة؟', 'Was there a commission?')}</label>
       <div id="cm" style="display:none"><label>${L('مبلغ العمولة', 'Commission amount')}</label><input id="cv" type="number" step="any" min="0" value="0"><label>${L('ملاحظة العمولة (مثلاً: عمولة تطبيق البنك)', 'Commission note')}</label><input id="cn"></div>
       <label>${L('مدة الاشتراك (سنوات)', 'Years')}</label><input id="yr" type="number" min="1" max="10" value="${r.years || 1}"><label>${t('note')}</label><input id="nt">
       <div class="row" style="margin-top:14px"><button class="pri" id="sv">✅ ${t('approve')}</button><button id="cx">${t('cancel')}</button></div>`);
      m.querySelector('#cx').onclick = () => m.remove(); m.querySelector('#hc').onchange = e => { m.querySelector('#cm').style.display = e.target.checked ? 'block' : 'none'; if (!e.target.checked) m.querySelector('#cv').value = 0; };
      m.querySelector('#sv').onclick = async e => {
        const am = Number(val(m, '#am')); if (!(am > 0)) return toast(L('اكتب المبلغ المستلم', 'Enter the amount received'), true); if (!val(m, '#ac')) return toast(L('اختر الحساب', 'Pick an account'), true);
        e.target.disabled = true; try { await rpc('approve_payment_full', { p_id: r.id, p_account: val(m, '#ac'), p_received: am, p_commission: Number(val(m, '#cv')) || 0, p_commission_note: val(m, '#cn').trim() || null, p_years: Number(val(m, '#yr')) || 1, p_note: val(m, '#nt').trim() || null }); m.remove(); toast('✓ ' + L('قُبلت الدفعة وسُجّلت كإيراد', 'Approved and recorded as income')); render(v); } catch { e.target.disabled = false; }
      };
    });
  }

  /* ---------- المحاسبة ---------- */
  async function accounting(tab) {
    const sub = S.accSub || 'sum'; const today = new Date().toISOString().slice(0, 10); const f0 = S.accFrom || today.slice(0, 8) + '01', t0 = S.accTo || today;
    tab.innerHTML = `<div class="row" style="flex-wrap:wrap;margin-bottom:10px">${[['sum', L('الملخص والأرباح', 'Summary')], ['ent', L('كل الحركات', 'All entries')], ['acc', L('الحسابات', 'Accounts')]].map(x => `<button data-s="${x[0]}" class="${sub === x[0] ? 'pri' : ''}">${x[1]}</button>`).join('')}
     <input type="date" id="f" value="${f0}" style="max-width:150px"><input type="date" id="t" value="${t0}" style="max-width:150px"></div><div id="ac"></div>`;
    tab.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { S.accSub = b.dataset.s; accounting(tab); });
    tab.querySelector('#f').onchange = e => { S.accFrom = e.target.value; accounting(tab); }; tab.querySelector('#t').onchange = e => { S.accTo = e.target.value; accounting(tab); };
    const ac = tab.querySelector('#ac'); const again = () => accounting(tab);
    if (sub === 'sum') {
      const s = await rpc('plat_accounting_summary', { p_from: f0, p_to: t0 }); const accs = await accsCur(); let bc = []; try { bc = (await rpc('plat_summary_by_currency', { p_from: f0, p_to: t0 })) || []; } catch { } bc = bc.filter(x => num(x.income) || num(x.expenses));
      ac.innerHTML = `<div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(160px,1fr))">${stat(L('إجمالي الإيرادات', 'Gross income'), fmt(s.income), s.income_count + ' ' + L('عملية', 'entries'))}${stat(L('العمولات', 'Commissions'), fmt(s.commission))}${stat(L('صافي الإيراد', 'Net income'), fmt(s.net_income))}${stat(L('المصاريف', 'Expenses'), fmt(s.expenses))}${stat(L('الربح', 'Profit'), `<span style="color:var(--${s.profit >= 0 ? 'ok' : 'bad'})">${fmt(s.profit)}</span>`)}</div>
       <div class="row" style="margin:12px 0;flex-wrap:wrap"><button class="pri auto" id="ai">+ ${L('إيراد', 'Income')}</button><button class="auto" id="ae">− ${L('مصروف', 'Expense')}</button><button class="auto" id="at">⇄ ${L('تحويل بين الحسابات', 'Transfer')}</button></div>
       <h3>${L('أرصدة الحسابات', 'Account balances')}</h3><div class="card tw"><table>${accs.map(a => `<tr><td>${h(a.name)}</td><td><b>${fmt(a.balance)}</b> <small class="mut">${h(a.currency)}</small></td></tr>`).join('')}${[...new Set(accs.map(a => a.currency))].map(c => `<tr><td><b>${L('المجموع', 'Total')} ${h(c)}</b></td><td><b>${fmt(accs.filter(a => a.currency === c).reduce((x, a) => x + num(a.balance), 0))}</b> <small class="mut">${h(c)}</small></td></tr>`).join('')}</table></div>${bc.length > 1 ? `<h3>${L('الفترة حسب العملة', 'Period by currency')}</h3><div class="card tw"><table><tr><th></th><th>${L('إيراد', 'Income')}</th><th>${L('عمولة', 'Comm.')}</th><th>${L('مصاريف', 'Expenses')}</th><th>${L('ربح', 'Profit')}</th></tr>${bc.map(x => `<tr><td><b>${h(x.currency)}</b></td><td>${fmt(x.income)}</td><td>${fmt(x.commission)}</td><td>${fmt(x.expenses)}</td><td><b>${fmt(x.profit)}</b></td></tr>`).join('')}</table></div>` : ''}
       <h3>${L('حسب الشهر', 'By month')}</h3><div class="card tw"><table><tr><th>${L('الشهر', 'Month')}</th><th>${L('إيراد', 'Income')}</th><th>${L('عمولة', 'Comm.')}</th><th>${L('مصاريف', 'Expenses')}</th><th>${L('ربح', 'Profit')}</th></tr>${s.by_month.map(m => `<tr><td>${m.month}</td><td>${fmt(m.income)}</td><td>${fmt(m.commission)}</td><td>${fmt(m.expenses)}</td><td><b>${fmt(m.profit)}</b></td></tr>`).join('') || `<tr><td class="mut">${t('none')}</td></tr>`}</table></div>
       <div class="row" style="align-items:flex-start;flex-wrap:wrap"><div style="flex:1;min-width:240px"><h3>${L('المصاريف حسب النوع', 'Expenses by type')}</h3><div class="card tw"><table>${s.by_category.map(c => `<tr><td>${h(c.category)}</td><td>${fmt(c.total)}</td></tr>`).join('') || `<tr><td class="mut">${t('none')}</td></tr>`}</table></div></div>
       <div style="flex:1;min-width:240px"><h3>${L('أكثر المشتركين دفعاً', 'Top payers')}</h3><div class="card tw"><table>${s.by_tenant.map(c => `<tr><td>${h(c.tenant)}</td><td>${fmt(c.total)}</td></tr>`).join('') || `<tr><td class="mut">${t('none')}</td></tr>`}</table></div></div></div>`;
      ac.querySelector('#ai').onclick = () => entryForm('income', accs, again); ac.querySelector('#ae').onclick = () => entryForm('expense', accs, again); ac.querySelector('#at').onclick = () => entryForm('transfer', accs, again);
    } else if (sub === 'ent') {
      const rows = await rpc('plat_entries', { p_from: f0, p_to: t0 }); const K = { income: L('إيراد', 'Income'), expense: L('مصروف', 'Expense'), transfer: L('تحويل', 'Transfer') };
      ac.innerHTML = `<div class="card tw"><table><tr><th>${t('date')}</th><th>${L('النوع', 'Type')}</th><th>${t('amount')}</th><th>${L('الحساب', 'Account')}</th><th>${L('التفاصيل', 'Details')}</th><th>${L('بواسطة', 'By')}</th><th></th></tr>
       ${rows.map(r => `<tr style="${r.status === 'void' ? 'opacity:.5;text-decoration:line-through' : ''}"><td>${day(r.entry_date)}</td><td>${K[r.kind]}</td><td>${fmt(r.amount)}${r.commission > 0 ? `<br><small>${L('عمولة', 'comm.')} ${fmt(r.commission)}</small>` : ''}</td><td>${h(r.account)}${r.account2 ? ' → ' + h(r.account2) : ''}</td><td><small>${h([r.tenant_name, r.category, r.note].filter(Boolean).join(' · '))}${r.void_reason ? `<br>${L('ملغى', 'void')}: ${h(r.void_reason)}` : ''}</small></td><td><small>${h(r.by_name || '')}<br>${stamp(r.created_at).slice(0, 19)}</small></td>
        <td>${r.status === 'posted' ? `<button class="auto bad" data-v="${r.kind}|${r.id}">${L('إلغاء', 'Void')}</button>` : ''}</td></tr>`).join('') || `<tr><td class="mut">${t('none')}</td></tr>`}</table></div>`;
      ac.querySelectorAll('[data-v]').forEach(b => b.onclick = async () => { const [k, id] = b.dataset.v.split('|'); const r = prompt(L('سبب الإلغاء (لا يُحذف السجل، يبقى ظاهراً كملغى)', 'Reason (entry stays visible as void)')); if (!r) return; try { await rpc('void_plat_entry', { p_kind: k, p_id: id, p_reason: r }); again(); } catch { } });
    } else {
      const accs = await accsCur();
      ac.innerHTML = `<div class="row" style="margin-bottom:10px"><button class="pri auto" id="na">+ ${L('حساب جديد', 'New account')}</button></div><div class="card tw"><table><tr><th>${t('name')}</th><th>${L('النوع', 'Type')}</th><th>${t('currency')}</th><th>${L('رصيد افتتاحي', 'Opening')}</th><th>${L('الرصيد الحالي', 'Balance')}</th><th></th></tr>${accs.map(a => `<tr><td>${h(a.name)}${a.is_active ? '' : ' ✕'}</td><td>${h(a.kind)}</td><td>${h(a.currency)}</td><td>${fmt(a.opening_balance)}</td><td><b>${fmt(a.balance)}</b></td><td><button class="auto" data-e="${a.id}">${t('edit')}</button></td></tr>`).join('')}</table></div>`;
      const form = a => { a = a || { name: '', kind: 'cash', opening_balance: 0, is_active: true, currency: 'ILS' }; const m = modal(`<h2>${a.id ? t('edit') : L('حساب جديد', 'New account')}</h2><label>${t('name')} (${L('مثلاً: بنك فلسطين، محفظة جوال بي', 'e.g. Bank, wallet')})</label><input id="n" value="${h(a.name)}"><label>${L('النوع', 'Type')}</label>${sel('k', [['cash', L('صندوق نقدي', 'Cash')], ['bank', L('بنك', 'Bank')], ['wallet', L('محفظة إلكترونية', 'Wallet')]], a.kind)}<label>${t('currency')} (${L('لا تتغير بعد وجود حركات', 'locked once it has entries')})</label><input id="cu" value="${h(a.currency || 'ILS')}" dir="ltr" maxlength="3" style="text-transform:uppercase"><label>${L('رصيد افتتاحي', 'Opening balance')}</label><input id="o" type="number" step="any" value="${a.opening_balance}"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="a" style="width:auto;min-height:0" ${a.is_active ? 'checked' : ''}> ${t('active')}</label><div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`); m.querySelector('#cx').onclick = () => m.remove(); m.querySelector('#sv').onclick = async () => { try { const sid = await rpc('save_plat_account', { p_id: a.id || null, p_name: val(m, '#n').trim(), p_kind: val(m, '#k'), p_opening: Number(val(m, '#o')) || 0, p_active: m.querySelector('#a').checked }); const cu = val(m, '#cu').trim().toUpperCase(); if (cu && cu !== (a.currency || 'ILS') || (!a.id && cu && cu !== 'ILS')) await rpc('set_plat_account_currency', { p_id: a.id || sid, p_currency: cu }); m.remove(); again(); } catch { } }; };
      ac.querySelector('#na').onclick = () => form(); ac.querySelectorAll('[data-e]').forEach(b => b.onclick = () => form(accs.find(x => x.id === b.dataset.e)));
    }
  }
  async function accsCur() { const a = await rpc('plat_accounts_list'); let cm = {}; try { ((await rpc('plat_account_currencies')) || []).forEach(x => { cm[x.id] = x.currency; }); } catch { } a.forEach(x => { x.currency = cm[x.id] || 'ILS'; }); return a; }
  function entryForm(kind, accs, done) {
    const act = accs.filter(a => a.is_active); const opts = act.map(a => [a.id, a.name + (a.currency ? ' (' + a.currency + ')' : '')]);
    const title = { income: L('تسجيل إيراد', 'Record income'), expense: L('تسجيل مصروف', 'Record expense'), transfer: L('تحويل بين حسابين', 'Transfer') }[kind];
    const m = modal(`<h2>${title}</h2><label>${t('amount')}</label><input id="am" type="number" step="any" min="0" inputmode="decimal">
     ${kind === 'transfer' ? `<label>${L('من حساب', 'From')}</label>${sel('a1', opts, '')}<label>${L('إلى حساب', 'To')}</label>${sel('a2', opts, opts[1] ? opts[1][0] : '')}` : `<label>${kind === 'income' ? L('وين استلمت؟', 'Received in') : L('من أي حساب دفعت؟', 'Paid from')}</label>${sel('a1', opts, '')}`}
     ${kind === 'expense' ? `<label>${L('نوع المصروف (اكتب أي اسم: استضافة، إعلانات، راتب…)', 'Expense type')}</label><input id="cat" list="cl"><datalist id="cl">${['استضافة', 'إعلانات', 'رواتب', 'اتصالات', 'برمجة', 'أخرى'].map(x => `<option value="${x}">`).join('')}</datalist>` : ''}
     ${kind === 'income' ? `<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="hc" style="width:auto;min-height:0"> ${L('كان في عمولة؟', 'Commission?')}</label><div id="cm" style="display:none"><label>${L('مبلغ العمولة', 'Commission')}</label><input id="cv" type="number" step="any" min="0" value="0"><label>${L('ملاحظة', 'Note')}</label><input id="cn"></div>` : ''}
     <label>${t('date')}</label><input id="dt" type="date" value="${new Date().toISOString().slice(0, 10)}"><label>${t('note')}</label><input id="nt"><div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove(); const hc = m.querySelector('#hc'); if (hc) hc.onchange = e => { m.querySelector('#cm').style.display = e.target.checked ? 'block' : 'none'; };
    m.querySelector('#sv').onclick = async e => {
      const am = Number(val(m, '#am')); if (!(am > 0)) return toast(L('اكتب المبلغ', 'Enter amount'), true); e.target.disabled = true;
      try {
        if (kind === 'income') await rpc('record_plat_income', { p_amount: am, p_account: val(m, '#a1'), p_commission: Number(val(m, '#cv')) || 0, p_commission_note: val(m, '#cn').trim() || null, p_tenant: null, p_kind: 'other', p_note: val(m, '#nt').trim() || null, p_date: val(m, '#dt') || null });
        else if (kind === 'expense') await rpc('record_plat_expense', { p_amount: am, p_account: val(m, '#a1'), p_category: val(m, '#cat').trim(), p_note: val(m, '#nt').trim() || null, p_date: val(m, '#dt') || null });
        else await rpc('transfer_plat_funds', { p_from: val(m, '#a1'), p_to: val(m, '#a2'), p_amount: am, p_note: val(m, '#nt').trim() || null, p_date: val(m, '#dt') || null });
        m.remove(); toast('✓'); done();
      } catch { e.target.disabled = false; }
    };
  }



  /* ---------- نطاق الدول لموظف/وكيل: كل الدول أو دول محددة ---------- */
  async function countryDialog(userId, name, current, done) {
    const cs = (await rpc('admin_list_countries')) || []; const cur = new Set(current || []);
    const m = modal(`<h2>🌍 ${h(name)}</h2><p class="mut">${PP.T('اختر الدول التي يعمل عليها. بدون أي اختيار = كل الدول. الموظف المقيّد لا يرى ولا يعدّل إلا محلات دوله، والأدوات العامة (حسابات المنصة، الأجهزة المحظورة، الوكلاء) تبقى للإدارة العامة فقط.', 'Choose the countries this person works on. None selected = all countries. A restricted person only sees and edits shops of their countries; platform-wide tools stay for global admins.', 'Pilih negara. Kosong = semua negara.')}</p>
      <div style="max-height:50vh;overflow:auto">${cs.map(c => `<label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" data-cc="${h(c.code)}" style="width:auto;min-height:0" ${cur.has(c.code) ? 'checked' : ''}> ${h(c.name_ar)} <span class="mut" dir="ltr">(${h(c.code)})</span></label>`).join('')}</div>
      <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="all">${PP.T('كل الدول', 'All countries', 'Semua negara')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#all').onclick = () => m.querySelectorAll('[data-cc]').forEach(x => { x.checked = false; });
    m.querySelector('#sv').onclick = async () => { try { await rpc('admin_set_user_countries', { p_user: userId, p_codes: [...m.querySelectorAll('[data-cc]')].filter(x => x.checked).map(x => x.dataset.cc) }); m.remove(); toast('✓ ' + t('saved')); done && done(); } catch { } };
  }
  const scopeTag = (codes) => (codes && codes.length) ? `<span class="tag">🌍 ${h(codes.join('، '))}</span>` : `<span class="tag ok">🌍 ${PP.T('كل الدول', 'All countries', 'Semua negara')}</span>`;


  /* ---------- نظرة المالك: كل أرقام البرنامج في صفحة واحدة ---------- */
  async function overview(tab) {
    const o = await rpc('admin_overview'); if (!o) return;
    const T = PP.T, tt = o.totals || {}, N = x => Number(x || 0).toLocaleString('en-US');
    const MB = b => (Number(b || 0) / 1048576).toFixed(1) + ' MB';
    const ago = ts => { if (!ts) return T('لم يفتح أبداً', 'Never', 'Tidak pernah'); const s = (Date.now() - new Date(ts).getTime()) / 1000; if (s < 300) return '🟢 ' + T('الآن', 'now', 'sekarang'); if (s < 3600) return Math.round(s / 60) + ' ' + T('د', 'm', 'm'); if (s < 86400) return Math.round(s / 3600) + ' ' + T('س', 'h', 'j'); return Math.round(s / 86400) + ' ' + T('يوم', 'd', 'h'); };
    const ST = { official: [T('مدفوع', 'Paid', 'Berbayar'), 'ok'], trial: [T('تجريبي', 'Trial', 'Percubaan'), ''], expired: [T('منتهي', 'Expired', 'Tamat'), 'bad'], suspended: [T('موقوف', 'Suspended', 'Digantung'), 'bad'] };
    const card = (n, l, c) => `<div class="card" style="flex:1;min-width:130px;margin:0"><div style="font-size:1.6rem;font-weight:800" ${c ? `class="${c}"` : ''}>${N(n)}</div><div class="mut">${h(l)}</div></div>`;
    const bar = (v, max, l, sub) => { const p = Math.min(100, max ? v / max * 100 : 0); return `<div style="margin:10px 0"><div class="row" style="justify-content:space-between"><b>${h(l)}</b><span class="mut" dir="ltr">${h(sub)} · ${p.toFixed(1)}%</span></div><div style="background:var(--bg);border-radius:6px;height:10px;overflow:hidden"><div style="width:${p}%;height:10px;background:${p > 85 ? '#c0392b' : p > 60 ? '#d9a21b' : '#27ae60'}"></div></div></div>`; };
    const r = o.resources;
    tab.innerHTML = `<div class="card"><b>📊 ${T('نظرة المالك', 'Owner overview', 'Gambaran pemilik')}</b><span class="mut"> · ${T('محدّثة', 'updated', 'dikemas kini')} ${new Date(o.generated_at).toLocaleTimeString()}</span> <button class="auto" id="rf">↻</button>
       ${o.global ? '' : `<p class="mut">${T('هذه أرقام الدول المسموحة لك فقط.', 'Numbers for your countries only.', 'Negara anda sahaja.')}</p>`}</div>
      <div class="row" style="flex-wrap:wrap;gap:8px">${card(tt.tenants, T('إجمالي المحلات', 'Total shops', 'Jumlah kedai'))}${card(tt.official, T('مدفوعة', 'Paid', 'Berbayar'), 'ok')}${card(tt.trial, T('تجريبية', 'Trial', 'Percubaan'))}${card(tt.expired, T('منتهية', 'Expired', 'Tamat'), 'bad')}${card(tt.suspended, T('موقوفة', 'Suspended', 'Digantung'), 'bad')}</div>
      <div class="card"><b>🟢 ${T('النشاط', 'Activity', 'Aktiviti')}</b><div class="row" style="flex-wrap:wrap;gap:8px;margin-top:8px">${card(tt.open_now, T('محلات فاتحة الآن (آخر 5 د)', 'Open now (5 min)', 'Buka sekarang'), 'ok')}${card(tt.active_24h, T('نشطة آخر 24 ساعة', 'Active 24h', 'Aktif 24j'))}${card(tt.active_7d, T('نشطة آخر 7 أيام', 'Active 7 days', 'Aktif 7 hari'))}${card(tt.active_30d, T('نشطة آخر 30 يوم', 'Active 30 days', 'Aktif 30 hari'))}${card(tt.dormant_30d, T('نائمة (مدفوعة/تجريبية بلا فتح 30 يوم)', 'Dormant 30d', 'Tidur 30 hari'), 'bad')}${card(tt.never_used, T('لم تفتح أبداً', 'Never opened', 'Tidak pernah'), 'bad')}</div></div>
      <div class="card"><b>👥 ${T('المستخدمون والعمل', 'Users & work', 'Pengguna')}</b><div class="row" style="flex-wrap:wrap;gap:8px;margin-top:8px">${card(tt.users, T('كل مستخدمي المحلات', 'All shop users', 'Semua pengguna'))}${card(tt.users_online, T('مستخدمون الآن', 'Users now', 'Pengguna sekarang'), 'ok')}${card(tt.users_24h, T('مستخدمون آخر 24 س', 'Users 24h', 'Pengguna 24j'))}${card(tt.users_7d, T('مستخدمون آخر 7 أيام', 'Users 7d', 'Pengguna 7h'))}${card(tt.invoices_30d, T('فواتير بيع آخر 30 يوم', 'Sales invoices 30d', 'Invois 30 hari'))}${card(tt.new_7d, T('مشتركون جدد 7 أيام', 'New 7d', 'Baru 7h'))}${card(tt.new_30d, T('مشتركون جدد 30 يوم', 'New 30d', 'Baru 30h'))}</div>
       ${o.staff ? `<p class="mut" style="margin-top:8px">${T('الإدارة', 'Team', 'Pasukan')}: ${o.staff.platform_staff_active}/${o.staff.platform_staff} · ${T('الوكلاء', 'Agents', 'Ejen')}: ${o.staff.agents_active}/${o.staff.agents}</p>` : ''}</div>
      <div class="card"><b>🌍 ${T('حسب الدولة', 'By country', 'Mengikut negara')}</b><div class="tw"><table><tr><th>${T('الدولة', 'Country', 'Negara')}</th><th>${T('الكل', 'All', 'Semua')}</th><th>${T('مدفوع', 'Paid', 'Berbayar')}</th><th>${T('تجريبي', 'Trial', 'Percubaan')}</th><th>${T('منتهي', 'Expired', 'Tamat')}</th><th>${T('موقوف', 'Susp.', 'Gantung')}</th><th>${T('نشط 7 أيام', 'Active 7d', 'Aktif 7h')}</th><th>${T('فاتح الآن', 'Open now', 'Buka')}</th><th>${T('مستخدمون', 'Users', 'Pengguna')}</th></tr>
        ${(o.by_country || []).map(c => `<tr><td><b>${h(c.name)}</b> <small class="mut" dir="ltr">${h(c.code)}</small></td><td>${c.tenants}</td><td>${c.official}</td><td>${c.trial}</td><td>${c.expired}</td><td>${c.suspended}</td><td>${c.active_7d}</td><td>${c.open_now}</td><td>${c.users}</td></tr>`).join('') || `<tr><td colspan="9" class="mut">${t('none')}</td></tr>`}</table></div></div>
      <div class="card"><b>💰 ${T('الدفعات المعتمدة', 'Approved payments', 'Bayaran diluluskan')}</b>${(o.payments || []).map(p => `<div>${h(p.currency || '')}: ${T('هذا الشهر', 'this month', 'bulan ini')} <b>${N(p.month)}</b> (${p.count_month}) · ${T('هذه السنة', 'this year', 'tahun ini')} <b>${N(p.year)}</b></div>`).join('') || `<div class="mut">${t('none')}</div>`}<div class="mut" style="margin-top:6px">${T('طلبات دفع تنتظر المراجعة', 'Pending payment requests', 'Menunggu semakan')}: <b>${o.pending_payments || 0}</b></div></div>
      ${r ? `<div class="card"><b>🧮 ${T('استهلاك الموارد (الخطة المجانية)', 'Resource usage (free plan)', 'Penggunaan sumber (pelan percuma)')}</b>
        ${bar(Number(r.db_bytes), 500 * 1048576, T('قاعدة البيانات', 'Database', 'Pangkalan data'), MB(r.db_bytes) + ' / 500 MB')}${bar(Number(r.storage_bytes), 1024 * 1048576, T('التخزين (الصور والملفات)', 'File storage', 'Storan'), MB(r.storage_bytes) + ' / 1 GB')}${bar(Number(r.mau), 50000, T('المستخدمون النشطون شهرياً', 'Monthly active users', 'MAU'), N(r.mau) + ' / 50,000')}
        <p class="mut">${T('حدود الخطة المجانية تقريبية وقد تتغير؛ تأكد منها من لوحة Supabase. حسابات المصادقة الكلية', 'Free-plan limits are approximate; check the Supabase dashboard. Total auth accounts', 'Had pelan percuma anggaran; semak Supabase. Jumlah akaun')}: ${N(r.auth_users)}</p>
        <details><summary>${T('أكبر الجداول', 'Largest tables', 'Jadual terbesar')}</summary><div class="tw"><table>${(r.rows || []).map(x => `<tr><td dir="ltr">${h(x.table)}</td><td>${N(x.rows)} ${T('صف', 'rows', 'baris')}</td><td>${MB(x.bytes)}</td></tr>`).join('')}</table></div></details></div>` : ''}
      <div class="card"><b>🏪 ${T('المحلات: من فاتح ومن مسكّر', 'Shops: who is open / closed', 'Kedai')}</b>
        <div class="row" style="margin-top:8px"><div><select id="ofl"><option value="all">${T('الكل', 'All', 'Semua')}</option><option value="now">${T('فاتح الآن', 'Open now', 'Buka sekarang')}</option><option value="d1">${T('نشط آخر 24 ساعة', 'Active 24h', 'Aktif 24j')}</option><option value="d7">${T('نشط آخر 7 أيام', 'Active 7 days', 'Aktif 7 hari')}</option><option value="sleep">${T('نائم (30 يوم+) أو لم يفتح', 'Dormant / never', 'Tidur')}</option><option value="official">${T('مدفوع', 'Paid', 'Berbayar')}</option><option value="trial">${T('تجريبي', 'Trial', 'Percubaan')}</option><option value="expired">${T('منتهي', 'Expired', 'Tamat')}</option><option value="suspended">${T('موقوف', 'Suspended', 'Digantung')}</option></select></div>
         <div><select id="ocn"><option value="*">${T('كل الدول', 'All countries', 'Semua negara')}</option>${(o.by_country || []).map(c => `<option value="${h(c.code)}">${h(c.name)}</option>`).join('')}</select></div><div><input id="oq" placeholder="${t('search')}"></div></div>
        <div class="tw" style="margin-top:8px"><table id="otb"></table></div></div>`;
    const drawList = () => {
      const f = tab.querySelector('#ofl').value, cn = tab.querySelector('#ocn').value, qs = tab.querySelector('#oq').value.trim().toLowerCase(), now = Date.now();
      const rows = (o.tenants || []).filter(x => {
        const ls = x.last_seen ? new Date(x.last_seen).getTime() : 0;
        if (cn !== '*' && x.country !== cn) return false;
        if (qs && ![x.name, x.phone].some(v => String(v || '').toLowerCase().includes(qs))) return false;
        if (f === 'now') return Number(x.online) > 0; if (f === 'd1') return ls > now - 864e5; if (f === 'd7') return ls > now - 7 * 864e5;
        if (f === 'sleep') return ls < now - 30 * 864e5 && ['official', 'trial'].includes(x.state); if (f !== 'all') return x.state === f; return true;
      });
      tab.querySelector('#otb').innerHTML = `<tr><th>${T('المحل', 'Shop', 'Kedai')} (${rows.length})</th><th>${T('الحالة', 'State', 'Status')}</th><th>${T('آخر فتح', 'Last seen', 'Terakhir')}</th><th>${T('ينتهي', 'Ends', 'Tamat')}</th><th>${T('مستخدمون', 'Users', 'Pengguna')}</th><th>${T('فواتير 30 يوم', 'Inv. 30d', 'Invois')}</th><th>${T('نشاط 7 أيام', 'Hits 7d', 'Hit')}</th></tr>` +
        rows.map(x => { const s = ST[x.state] || [x.state, '']; return `<tr><td><b>${h(x.name)}</b><br><small class="mut" dir="ltr">${h(x.country || '—')} · ${h(x.phone || '')}</small></td><td><span class="tag ${s[1]}">${h(s[0])}</span></td><td>${ago(x.last_seen)}</td><td dir="ltr">${h(x.ends_on || '')}</td><td>${x.users} <small class="mut">(${x.users_7d} ${T('أسبوع', 'wk', 'mg')})</small></td><td>${x.invoices_30d}</td><td>${x.hits_7d}</td></tr>`; }).join('');
    };
    ['#ofl', '#ocn'].forEach(s => tab.querySelector(s).onchange = drawList); tab.querySelector('#oq').oninput = drawList; tab.querySelector('#rf').onclick = () => overview(tab); drawList();
  }

  /* ---------- الدول: رقم الدعم والأسعار والعملة واللغة لكل دولة (يحددها مدير النظام) ---------- */
  async function countries(tab) {
    const rows = (await rpc('admin_list_countries')) || [];
    const tn = (await q(sb.from('tenants').select('id,name,country_code').order('name'))) || [];
    const PK = [['base', L('الاشتراك السنوي الأساسي', 'Yearly base')], ['user_first', L('أول مستخدم إضافي', 'First extra user')], ['user_next', L('كل مستخدم بعد الأول', 'Each next user')], ['portal', L('موقع الزبائن', 'Customer portal')], ['store', L('المتجر الإلكتروني', 'Online store')]];
    const base = location.origin;
    const card = (r, isNew) => `<div class="card" data-c="${h(r.code || '')}" ${isNew ? 'data-new="1"' : ''}>
      <div class="row" style="align-items:end"><div><label>${PP.T('رمز الدولة (حروف إنجليزية صغيرة)', 'Country code (lowercase letters)', 'Kod negara')}</label><input data-f="code" dir="ltr" value="${h(r.code || '')}" ${isNew ? '' : 'readonly'} placeholder="eg"></div>
       <div><label>${PP.T('الاسم بالعربي', 'Arabic name', 'Nama Arab')}</label><input data-f="name_ar" value="${h(r.name_ar || '')}"></div><div><label>English</label><input data-f="name_en" dir="ltr" value="${h(r.name_en || '')}"></div><div><label>Melayu</label><input data-f="name_ms" dir="ltr" value="${h(r.name_ms || '')}"></div></div>
      ${isNew ? '' : `<p class="mut" style="margin:4px 0"><span dir="ltr">${h(base)}/?c=${h(r.code)}</span> · ${r.tenants || 0} ${PP.T('محل', 'shops', 'kedai')}</p>`}
      <div class="row"><div><label>${PP.T('رقم واتس الدعم (دولي، أرقام فقط)', 'Support WhatsApp (international, digits)', 'WhatsApp sokongan')}</label><input data-f="support_whatsapp" dir="ltr" inputmode="numeric" value="${h(r.support_whatsapp || '')}" placeholder="2010xxxxxxxx"></div>
       <div><label>${PP.T('الشكل الظاهر للرقم', 'Displayed number', 'Nombor dipaparkan')}</label><input data-f="support_show" dir="ltr" value="${h(r.support_show || '')}" placeholder="+20 10 xxxx xxxx"></div></div>
      <div class="row"><div><label>${PP.T('مفتاح الدولة للهاتف', 'Phone code', 'Kod telefon')}</label><input data-f="phone_cc" dir="ltr" inputmode="numeric" value="${h(r.phone_cc || '')}" placeholder="20"></div>
       <div><label>${PP.T('عملة المحل الافتراضية', 'Default shop currency', 'Mata wang kedai')}</label><input data-f="currency" dir="ltr" maxlength="3" value="${h(r.currency || '')}" placeholder="EGP"></div>
       <div><label>${PP.T('رمز الكشف التلقائي من الموقع (مثل EG)', 'Auto-detect country code (e.g. EG)', 'Kod pengesanan automatik')}</label><input data-f="geo_iso" dir="ltr" maxlength="2" value="${h(r.geo_iso || '')}" placeholder="EG"></div>
       <div><label>${PP.T('اللغة الافتراضية', 'Default language', 'Bahasa')}</label><select data-f="language">${[['ar', 'العربية'], ['en', 'English'], ['ms', 'Melayu']].map(x => `<option value="${x[0]}" ${r.language === x[0] ? 'selected' : ''}>${x[1]}</option>`).join('')}</select></div></div>
      <b style="display:block;margin-top:8px">${PP.T('أسعار الاشتراك لهذه الدولة (اتركها فارغة لاستخدام السعر العام)', 'Subscription prices for this country (blank = global price)', 'Harga langganan (kosong = harga umum)')}</b>
      <div class="row"><div><label>${PP.T('عملة الأسعار', 'Price currency', 'Mata wang harga')}</label><input data-f="price_currency" dir="ltr" maxlength="3" value="${h(r.price_currency || '')}" placeholder="EGP"></div>
       ${PK.map(p => `<div><label>${h(p[1])}</label><input data-p="${p[0]}" type="number" step="any" min="0" value="${(r.prices || {})[p[0]] ?? ''}"></div>`).join('')}</div>
      <label>${PP.T('ملاحظة (لك فقط)', 'Note (for you only)', 'Nota')}</label><input data-f="note" value="${h(r.note || '')}">
      <div class="row" style="align-items:center;margin-top:8px"><label style="display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" data-f="is_active" style="width:auto;min-height:0" ${r.is_active === false ? '' : 'checked'}> ${PP.T('مفعّلة', 'Active', 'Aktif')}</label>
       <div style="max-width:90px"><input data-f="sort_no" type="number" value="${r.sort_no ?? 100}" title="${PP.T('الترتيب', 'Order', 'Susunan')}"></div>
       <button class="pri auto" data-sv>${t('save')}</button>${isNew ? '' : `<button class="auto" data-dl style="color:var(--bad,#c0392b)">${PP.T('حذف', 'Delete', 'Padam')}</button>`}</div></div>`;
    tab.innerHTML = `<div class="card"><p class="mut">${PP.T('هنا تحدد لكل دولة: رقم الدعم، العملة، اللغة، مفتاح الهاتف، وأسعار الاشتراك. رابط كل دولة: الموقع/?c=رمز-الدولة. ومن يفتح الموقع بدون رابط تُكشف دولته تلقائياً من موقعه إن وضعت لها «رمز الكشف التلقائي». المحل الذي يسجّل من رابط دولة يُربط بها تلقائياً فتظهر له أسعارها ورقم دعمها. الأسعار الفارغة تأخذ السعر العام من تبويب «الأسعار».', 'Set support number, currency, language, phone code and subscription prices per country. A shop that signs up from a country link is linked to it automatically. Blank prices use the global price.', 'Tetapkan nombor sokongan, mata wang, bahasa dan harga bagi setiap negara.')}</p></div>
      <div class="card"><b>➕ ${PP.T('إضافة دولة جديدة', 'Add a country', 'Tambah negara')}</b></div>${card({ language: 'ar', sort_no: 200 }, true)}
      ${rows.map(r => card(r, false)).join('')}
      <div class="card"><b>🧹 ${PP.T('المحلات غير المربوطة بدولة', 'Shops without a country', 'Kedai tanpa negara')}: ${tn.filter(x => !x.country_code).length}</b>
       <div class="row"><div><select id="bc">${rows.map(r => `<option value="${h(r.code)}">${h(r.name_ar)} (${h(r.code)})</option>`).join('')}</select></div><button class="pri auto" id="bk">${PP.T('اربط كل غير المربوطة بهذه الدولة', 'Link all unassigned to this country', 'Pautkan semua')}</button></div></div>
      <div class="card"><b>🔗 ${PP.T('ربط محل بدولة', 'Link a shop to a country', 'Pautkan kedai')}</b><div class="row"><div><select id="ct">${tn.map(x => `<option value="${x.id}">${h(x.name)} ${x.country_code ? '— ' + h(x.country_code) : ''}</option>`).join('')}</select></div>
       <div><select id="cc"><option value="">— ${PP.T('بدون دولة', 'No country', 'Tiada')} —</option>${rows.map(r => `<option value="${h(r.code)}">${h(r.name_ar)} (${h(r.code)})</option>`).join('')}</select></div><button class="pri auto" id="cl">${t('save')}</button></div></div>`;
    tab.querySelectorAll('[data-sv]').forEach(b => b.onclick = async () => {
      const c = b.closest('[data-c]'); const g = f => { const e = c.querySelector(`[data-f="${f}"]`); return e.type === 'checkbox' ? e.checked : e.value.trim(); };
      const prices = {}; c.querySelectorAll('[data-p]').forEach(i => { prices[i.dataset.p] = i.value.trim(); });
      try {
        await rpc('admin_save_country', { p_code: g('code').toLowerCase(), p_name_ar: g('name_ar'), p_name_en: g('name_en'), p_name_ms: g('name_ms'), p_phone_cc: g('phone_cc'), p_currency: g('currency').toUpperCase(), p_language: g('language'),
          p_support_whatsapp: g('support_whatsapp'), p_support_show: g('support_show'), p_price_currency: g('price_currency').toUpperCase(), p_prices: prices, p_note: g('note'), p_active: g('is_active'), p_sort: Number(g('sort_no')) || 100, p_geo_iso: g('geo_iso').toUpperCase() });
        toast('✓'); countries(tab);
      } catch { }
    });
    tab.querySelectorAll('[data-dl]').forEach(b => b.onclick = async () => { const c = b.closest('[data-c]'); if (!confirm(PP.T('حذف هذه الدولة؟', 'Delete this country?', 'Padam negara ini?'))) return; try { await rpc('admin_delete_country', { p_code: c.dataset.c }); toast('✓'); countries(tab); } catch { } });
    tab.querySelector('#bk').onclick = async () => { const c = tab.querySelector('#bc').value; if (!c || !confirm(PP.T('ربط كل المحلات غير المربوطة بهذه الدولة؟', 'Link all unassigned shops to this country?', 'Pautkan semua kedai?'))) return; try { await rpc('admin_bulk_set_country', { p_code: c, p_only_unassigned: true }); toast('✓'); countries(tab); } catch { } };
    tab.querySelector('#cl').onclick = async () => { try { await rpc('admin_set_tenant_country', { p_tenant: tab.querySelector('#ct').value, p_code: tab.querySelector('#cc').value || null }); toast('✓'); countries(tab); } catch { } };
  }

  /* ---------- الأسعار ---------- */
  async function prices(tab) {
    const rows = await q(sb.from('pricing_items').select('*').order('sort_no'));
    const hint = { base: L('سعر الاشتراك السنوي الأساسي', 'Yearly base'), user_first: L('أول مستخدم إضافي', 'First extra user'), user_next: L('كل مستخدم بعد الأول', 'Each next user'), portal: L('موقع العميل (كشف حساب)، 0 = مجاني', 'Customer site, 0 = free'), store: L('المتجر الإلكتروني', 'Online store') };
    tab.innerHTML = `<div class="card"><p class="mut">${L('غيّر الأسعار والأسماء متى شئت. التغيير يسري على الطلبات الجديدة فقط، والطلبات السابقة تحتفظ بسعرها وقت الطلب. كل تغيير يُسجَّل باسمك.', 'Change prices and names anytime. New requests only; old requests keep their price. Every change is logged.')}</p></div>
     ${rows.map(r => `<div class="card" data-k="${r.key}"><b>${h(hint[r.key] || r.key)}</b><div class="row"><div><label>${L('السعر', 'Price')}</label><input data-f="price" type="number" step="any" min="0" value="${r.price}"></div></div>
      <div class="row"><div><label>${L('الاسم بالعربي', 'Arabic name')}</label><input data-f="name_ar" value="${h(r.name_ar)}"></div><div><label>English</label><input data-f="name_en" dir="ltr" value="${h(r.name_en)}"></div><div><label>Melayu</label><input data-f="name_ms" dir="ltr" value="${h(r.name_ms)}"></div></div>
      <button class="pri auto" data-sv="${r.key}" style="margin-top:8px">${t('save')}</button></div>`).join('')}`;
    tab.querySelectorAll('[data-sv]').forEach(b => b.onclick = async () => { const c = b.closest('[data-k]'); const g = f => c.querySelector(`[data-f="${f}"]`).value.trim(); try { await rpc('save_pricing_item', { p_key: b.dataset.sv, p_name_ar: g('name_ar'), p_name_en: g('name_en'), p_name_ms: g('name_ms'), p_price: Number(g('price')) }); toast('✓ ' + t('saved')); } catch { } });
  }

  /* ---------- فريق الإدارة ---------- */
  async function team(tab) {
    const [rows, dm, scp] = await Promise.all([rpc('list_platform_staff'), devMap(null), isSup() ? rpc('admin_list_country_scopes').catch(() => ({})) : Promise.resolve({})]);
    tab.innerHTML = `<div class="card"><p class="mut">${L('أضف أعضاء الإدارة ثم حدّد لكل واحد صلاحياته بالضغط على المربعات أو باختيار دور جاهز (فني دعم، محاسب…). يمكنك تغييرها في أي وقت وتسري فوراً. كل ما يفعله كل عضو يظهر في «سجل العمليات» باسمه.', 'Add team members and tick what each may do, or pick a preset. Change anytime; effective immediately. Everything they do shows in the Activity log under their name.')}</p><button class="pri auto" id="at">+ ${L('إضافة عضو', 'Add member')}</button></div>
     ${rows.map(r => `<div class="card"><div class="row"><div style="flex:1;min-width:0"><b>${h(r.full_name)}</b> <span class="tag ${r.is_active ? 'ok' : 'bad'}">${t('role_platform_staff')}${r.is_active ? '' : ' · ✕'}</span> ${scopeTag((scp || {})[r.user_id])}<div class="mut" dir="ltr" style="text-align:start">${h(r.email)}</div><small class="mut">${L('آخر دخول', 'Last sign-in')}: ${stamp(r.last_sign_in_at).slice(0, 19)} · ${devTxt(dm[r.user_id])}</small><div style="margin-top:6px">${permSummary(r.perms)}</div></div>
      <button class="auto pri" data-p="${r.user_id}">🔐 ${L('الصلاحيات', 'Permissions')}</button><button class="auto" data-e="${r.user_id}">✏️</button>${isSup() ? `<button class="auto" data-ctr="${r.user_id}" title="${PP.T('الدول', 'Countries', 'Negara')}">🌍</button>` : ''}<button class="auto" data-pw="${r.user_id}">🔑</button>${dm[r.user_id] ? `<button class="auto" data-rd="${r.user_id}">📱</button>` : ''}<button class="auto" data-lg="${r.user_id}" data-nm="${h(r.full_name)}">🧾</button></div></div>`).join('') || `<div class="card mut">${t('none')}</div>`}`;
    tab.querySelectorAll('[data-ctr]').forEach(b => b.onclick = () => { const r = rows.find(x => x.user_id === b.dataset.ctr); countryDialog(r.user_id, r.full_name, (scp || {})[r.user_id], () => team(tab)); });
    tab.querySelectorAll('[data-pw]').forEach(b => b.onclick = () => resetPwForm(rows.find(x => x.user_id === b.dataset.pw)));
    tab.querySelectorAll('[data-rd]').forEach(b => b.onclick = () => releaseDev(b.dataset.rd, () => team(tab)));
    tab.querySelectorAll('[data-lg]').forEach(b => b.onclick = () => { S.logActor = b.dataset.lg; S.adminTab = 'log'; render(S.adminV); });
    tab.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
      const r = rows.find(x => x.user_id === b.dataset.p);
      const m = modal(`<h2>🔐 ${h(r.full_name)}</h2>${permBoxes(r.perms)}<div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
      permWire(m); m.querySelector('#cx').onclick = () => m.remove();
      m.querySelector('#sv').onclick = async () => { try { await rpc('set_platform_staff_perms', { p_user_id: r.user_id, p_perms: permRead(m) }); m.remove(); toast('✓ ' + t('saved')); team(tab); } catch { } };
    });
    tab.querySelectorAll('[data-e]').forEach(b => b.onclick = () => {
      const r = rows.find(x => x.user_id === b.dataset.e);
      const m = modal(`<h2>✏️ ${h(r.full_name)}</h2><label>${t('name')}</label><input id="n" value="${h(r.full_name)}"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="a" style="width:auto;min-height:0" ${r.is_active ? 'checked' : ''}> ${t('active')}</label><div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
      m.querySelector('#cx').onclick = () => m.remove();
      m.querySelector('#sv').onclick = async () => { try { await rpc('update_platform_staff', { p_user_id: r.user_id, p_full_name: val(m, '#n').trim(), p_active: m.querySelector('#a').checked }); m.remove(); toast('✓ ' + t('saved')); team(tab); } catch { } };
    });
    tab.querySelector('#at').onclick = () => {
      const m = modal(`<h2>${L('إضافة عضو إدارة', 'Add team member')}</h2><label>${t('name')}</label><input id="n"><label>${t('login_email')}</label><input id="e" type="email" dir="ltr" autocomplete="off"><label>${t('password')}</label><input id="p" type="text" dir="ltr" autocomplete="off" placeholder="6+">
       ${MX.capKey() ? '<div id="cap"></div>' : ''}<label>${L('الصلاحيات (يمكن تغييرها لاحقاً)', 'Permissions (changeable later)')}</label>${permBoxes({})}<div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
      permWire(m); m.querySelector('#cx').onclick = () => m.remove(); const cap = MX.capKey() ? MX.captcha(m) : null;
      m.querySelector('#sv').onclick = async e => {
        const name = val(m, '#n').trim(), email = val(m, '#e').trim().toLowerCase(), pw = val(m, '#p');
        if (!name || !email) return toast(L('اكتب الاسم والبريد', 'Enter name and email'), true); if (pw.length < 6) return toast(t('pw_short'), true); if (cap && !cap.ok()) return;
        e.target.disabled = true;
        try {
          const tmp = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
          const { data, error } = await tmp.auth.signUp({ email, password: pw, ...MX.capOpt(cap) });
          if (error) throw new Error(/registered|exists/i.test(error.message) ? L('هذا البريد مستخدم مسبقاً', 'This email is already used') : error.message);
          await rpc('add_platform_staff', { p_email: email, p_full_name: name });
          const uid = data.user && data.user.id; const pk = permRead(m); if (uid && Object.keys(pk).length) await rpc('set_platform_staff_perms', { p_user_id: uid, p_perms: pk });
          m.remove(); toast('✓ ' + t('user_added')); team(tab);
        } catch (err) { if (!err.code) toast(err.message, true); e.target.disabled = false; }
      };
    };
    if (isSup()) { const cb = document.createElement('div'); cb.style.marginTop = '14px'; tab.appendChild(cb); PP.adminCashboxes(cb); }
  }

  /* ---------- سجل العمليات ---------- */
  async function logTab(tab) {
    let staff = []; if (isSup()) { try { staff = await rpc('list_platform_staff'); } catch { } }
    const tn = isSup() || pcan('view') ? await q(sb.from('tenants').select('id,name').order('name')).catch(() => []) : [];
    const today = new Date().toISOString().slice(0, 10); const f0 = S.logFrom || new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10), t0 = S.logTo || today;
    tab.innerHTML = `<div class="row" style="flex-wrap:wrap;margin-bottom:10px"><input type="date" id="f" value="${f0}" style="max-width:150px"><input type="date" id="t" value="${t0}" style="max-width:150px">
     ${isSup() ? sel('ac', [['', L('كل الأشخاص', 'Everyone')]].concat(staff.map(s => [s.user_id, s.full_name])).concat([[S.ctx.user_id, L('أنا (المدير)', 'Me')]]), S.logActor || '') : ''}${sel('tn', [['', L('كل المشتركين', 'All subscribers')]].concat(tn.map(x => [x.id, x.name])), S.logTenant || '')}<button class="pri auto" id="go">${L('عرض', 'Show')}</button></div><div id="lg"></div>`;
    const go = async () => {
      S.logFrom = val(tab, '#f'); S.logTo = val(tab, '#t'); S.logActor = tab.querySelector('#ac') ? val(tab, '#ac') : null; S.logTenant = val(tab, '#tn');
      const rows = await rpc('admin_log_list', { p_from: new Date(S.logFrom + 'T00:00:00').toISOString(), p_to: new Date(S.logTo + 'T23:59:59.999').toISOString(), p_actor: S.logActor || null, p_tenant: S.logTenant || null, p_limit: 500 });
      tab.querySelector('#lg').innerHTML = `<div class="card tw"><table><tr><th>${L('الوقت (بالملي ثانية)', 'Time (ms)')}</th><th>${L('من', 'Who')}</th><th>${L('المشترك', 'Subscriber')}</th><th>${L('ماذا فعل', 'What')}</th></tr>
       ${rows.map(r => `<tr><td dir="ltr" style="white-space:nowrap"><small>${stamp(r.at)}</small></td><td><b>${h(r.actor_name || '')}</b><br><small class="mut">${h(r.actor_role || '')}</small></td><td>${h(r.tenant_name || '—')}</td><td>${h(r.summary || r.action)}<br><small class="mut">${h(r.area)} · ${h(r.action)}</small>${r.details ? `<details><summary class="mut" style="cursor:pointer">${L('التفاصيل', 'Details')}</summary><pre dir="ltr" style="white-space:pre-wrap;font-size:11px;text-align:left">${h(JSON.stringify(r.details, null, 1))}</pre></details>` : ''}</td></tr>`).join('') || `<tr><td class="mut">${t('none')}</td></tr>`}</table></div><small class="mut">${rows.length} ${L('عملية (الأحدث أولاً، حتى 500)', 'entries (newest first, max 500)')}</small>`;
    };
    tab.querySelector('#go').onclick = go; go();
  }

  /* ---------- الأجهزة والحظر ---------- */
  async function security(tab) {
    const rows = await rpc('list_device_blocks');
    tab.innerHTML = `<div class="card"><p class="mut">${L('أي جهاز يُنشئ أكثر من 3 حسابات يُحظر تلقائياً. الجهاز المحظور لا يستطيع استخدام النظام. يمكنك رفع الحظر هنا. لحظر جهاز مشترك معيّن: افتح تفاصيل المشترك ← «من أين يفتح» ← حظر.', 'A device creating more than 3 accounts is auto-blocked. Lift bans here. To block a subscriber’s device: Subscribers → Details → Where they sign in from → Block.')}</p>
     ${pcan('devices') ? `<div class="row"><input id="dv" dir="ltr" placeholder="${L('معرّف الجهاز (اختياري، للحظر اليدوي)', 'Device ID (manual block)')}"><input id="rs" placeholder="${L('السبب', 'Reason')}"><button class="auto bad" id="bk">⛔ ${L('حظر', 'Block')}</button></div>` : ''}</div>
     <div class="card tw"><table><tr><th>${L('الجهاز', 'Device')}</th><th>${L('السبب', 'Reason')}</th><th>${L('النوع', 'Type')}</th><th>${L('آخر مستخدم', 'Last user')}</th><th>${t('date')}</th><th></th></tr>
     ${rows.map(r => `<tr><td dir="ltr"><small>${h(r.device_id.slice(0, 12))}…</small></td><td>${h(r.reason || '')}</td><td><span class="tag ${r.auto ? 'warn' : 'bad'}">${r.auto ? L('تلقائي', 'Auto') : L('يدوي', 'Manual')}</span>${r.blocked_by_name && !r.auto ? `<br><small>${h(r.blocked_by_name)}</small>` : ''}</td><td>${h(r.last_user || '—')}<br><small class="mut">${h(r.last_tenant || '')}</small></td><td><small>${stamp(r.blocked_at).slice(0, 16)}</small></td>
      <td>${pcan('devices') ? `<button class="auto pri" data-u="${h(r.device_id)}">✅ ${L('رفع الحظر', 'Lift ban')}</button>` : ''}</td></tr>`).join('') || `<tr><td class="mut">${L('لا توجد أجهزة محظورة', 'No blocked devices')}</td></tr>`}</table></div>`;
    tab.querySelectorAll('[data-u]').forEach(b => b.onclick = async () => { if (!confirm(L('رفع الحظر عن هذا الجهاز؟', 'Lift ban?'))) return; try { await rpc('unblock_device', { p_device: b.dataset.u }); security(tab); } catch { } });
    const bk = tab.querySelector('#bk'); if (bk) bk.onclick = async () => { const d = val(tab, '#dv').trim(); if (!d) return toast(L('اكتب معرّف الجهاز', 'Enter device id'), true); try { await rpc('block_device', { p_device: d, p_reason: val(tab, '#rs').trim() || null }); security(tab); } catch { } };
  }

  /* ---------- صفحة اشتراك العميل: مولّد عرض السعر ---------- */
  /* ---------- أقساط الاشتراك ---------- */
  async function offerExpense(amount, note) {
    if (!(amount > 0) || !confirm(L('هل تسجّل هذا المبلغ كمصروف من مصاريف محلك؟', 'Record this amount as an expense of your shop?'))) return;
    try {
      await loadAccounts(); const types = await q(sb.from('accounts').select('system_key,name_ar').eq('type', 'expense').eq('is_active', true));
      let key = (types.find(x => x.name_ar === 'اشتراك البرنامج') || {}).system_key; if (!key) key = await rpc('add_expense_type', { p_name: 'اشتراك البرنامج' });
      const m = modal(`<h2>${L('تسجيل كمصروف', 'Record as expense')}</h2><div class="mut">${h(note)}</div><label>${L('المبلغ', 'Amount')}</label><input id="xa" type="number" step="any" min="0" value="${amount}"><label>${L('من أي حساب دفعت؟', 'Paid from')}</label><select id="xc">${S.accounts.map(a => `<option value="${a.id}">${h(a.name)}</option>`).join('')}</select><div class="row" style="margin-top:14px"><button class="pri" id="xs">${L('تسجيل', 'Record')}</button><button id="xx">${L('لا، شكراً', 'No thanks')}</button></div>`);
      m.querySelector('#xx').onclick = () => m.remove();
      m.querySelector('#xs').onclick = async e => { const a = Number(val(m, '#xa')); if (!(a > 0)) return toast(L('اكتب المبلغ', 'Enter the amount'), true); e.target.disabled = true; try { await rpc('create_expense_bill', { p_account: key, p_amount: a, p_paid: a, p_payment_account: val(m, '#xc'), p_note: note }); m.remove(); toast('✓ ' + L('سُجّل كمصروف', 'Recorded as expense')); } catch { e.target.disabled = false; } };
    } catch { }
  }
  function payInst(id, x, done) {
    const m = modal(`<h2>${L('دفع قسط', 'Pay installment')} ${x.seq}/${x.of_count}</h2><div class="mut">${day(x.due_on)}</div>
     <label>${t('how_pay')}</label><select id="mt"><option value="bank">${t('method_bank')}</option><option value="wallet">${t('method_wallet')}</option><option value="cash">${t('method_cash')}</option></select>
     <label>${t('amount')}</label><input id="am" type="number" step="any" min="0" value="${x.amount}"><label>${t('payer')}</label><input id="pn"><label>${t('photo')} <span id="ok"></span></label><input id="pf" type="file" accept="image/*" capture="environment"><label>${t('note')}</label><input id="nt">
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('send_pay')}</button><button id="cx">${t('cancel')}</button></div>`);
    let path = null; m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#pf').onchange = async e => { if (e.target.files[0]) { try { path = await uploadProof(e.target.files[0]); m.querySelector('#ok').textContent = '✓'; } catch { } } };
    m.querySelector('#sv').onclick = async e => { e.target.disabled = true; const am = Number(val(m, '#am')); try { await rpc('pay_installment', { p_id: id, p_method: val(m, '#mt'), p_amount: am, p_payer_name: val(m, '#pn').trim() || null, p_paid_to: null, p_receipt_path: path, p_note: val(m, '#nt').trim() || null }); m.remove(); toast('✓'); await offerExpense(am, L('قسط اشتراك البرنامج ' + x.seq + ' من ' + x.of_count, 'Software subscription installment ' + x.seq + ' of ' + x.of_count)); done(); } catch { e.target.disabled = false; } };
  }
  /* ---------- جرّب النماذج (محلات تجريبية جاهزة لكل نوع) ---------- */
  const DEMO_TYPES = [
    ['supermarket', '🛒', 'سوبرماركت', 'Supermarket', 'بيع سريع وباركود ومخزون وديون'], ['pharmacy', '💊', 'صيدلية', 'Pharmacy', 'تواريخ صلاحية ودفعات'],
    ['restaurant', '🍔', 'مطعم / كافيه', 'Restaurant', 'وجبات وطاولات وسفري وتوصيل'], ['mobile_shop', '📱', 'جوالات وصيانة', 'Mobile shop & repair', 'بيع بالسيريال وأوامر صيانة'],
    ['clothing', '👕', 'ملابس وأحذية', 'Clothing & shoes', 'أصناف ملابس وأحذية'], ['online_store', '🛍️', 'متجر أونلاين', 'Online store', 'طلبات من المتجر ودفع عند الاستلام'],
    ['wholesale', '📦', 'جملة', 'Wholesale', 'أسعار جملة وكراتين'], ['produce', '🥬', 'خضار وبهارات', 'Produce', 'بيع بالوزن'], ['factory', '🏭', 'مصنع', 'Factory', 'مواد خام وتصنيع'],
    ['spare_parts', '🔧', 'قطع غيار', 'Spare parts', 'قطع وفئات'], ['general', '🏪', 'محل عام', 'General shop', 'نموذج عام'],
    ['delivery_company', '🛵', 'شركة توصيل', 'Delivery company', 'طيارون وطلبات ومتاجر مربوطة وتسويات'], ['generator', '⚡', 'صاحب مولد', 'Generator owner', 'مشتركون وقراءات وفواتير بالكيلوواط ومحروقات'], ['clinic', '🩺', 'عيادة', 'Clinic', 'مرضى ومواعيد وفواتير']
  ];
  /* ---------- الزوار: عدد الزوار + وقت ودولة كل زيارة (SQL 73) ---------- */
  async function visitsTab(tab) {
    const days = S.vDays || 30, vc = S.vCountry || '', vp = S.vPage || '', PAGE = 25; let off = 0;
    const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone) || 'Asia/Jerusalem';
    let sm; try { sm = await rpc('admin_visits_summary', { p_days: days, p_tz: tz }); } catch { tab.innerHTML = `<div class="card mut">${L('شغّل ملف 73 أولاً', 'Run SQL file 73 first')}</div>`; return; }
    if (!sm) return;
    const dn = (() => { try { return new Intl.DisplayNames([LANG === 'ms' ? 'ms' : LANG === 'en' ? 'en' : 'ar'], { type: 'region' }); } catch { return null; } })();
    const cname = c => !c || c === '??' ? L('غير معروفة', 'Unknown') : ((dn && (() => { try { return dn.of(c); } catch { return null; } })()) || c);
    const cflag = c => c && c !== '??' && /^[A-Z]{2}$/.test(c) ? String.fromCodePoint(...[...c].map(ch => 127397 + ch.charCodeAt(0))) : '🏳️';
    const PGN = { app: L('التطبيق', 'App'), store: L('المتجر الأونلاين', 'Online store'), portal: L('صفحة العميل', 'Customer page'), delivery: L('صفحة التوصيل', 'Delivery page'), generator: L('صفحة المولدات', 'Generators page'), about: L('التعريفي', 'About'), legal: L('الشروط', 'Legal') };
    const DEV = { mobile: '📱', tablet: '📟', desktop: '💻' };
    const n = x => Number(x || 0).toLocaleString('en');
    const mx = Math.max(1, ...sm.daily.map(d => d.visitors));
    const cmx = Math.max(1, ...sm.countries.map(c => c.visitors));
    const stat = (lbl, o) => `<div class="card" style="flex:1;min-width:140px;text-align:center"><div class="mut">${lbl}</div><div style="font-size:26px;font-weight:800">${n(o.visitors)}</div><small class="mut">${n(o.visits)} ${L('زيارة', 'visits')}</small></div>`;
    tab.innerHTML = `<div class="card"><h3 style="margin-top:0">👥 ${L('زوار الموقع', 'Site visitors')}</h3>
      <div class="mut" style="margin-bottom:8px">${L('الزائر = متصفح واحد (معرّف عشوائي بلا أي بيانات شخصية). الدولة من شبكة الزائر. لا يُخزَّن IP.', 'A visitor = one browser (random id, no personal data). Country comes from the visitor network. No IP is stored.')}</div>
      <div class="row" style="flex-wrap:wrap">${[7, 30, 90].map(d => `<button class="auto ${days === d ? 'pri' : ''}" data-d="${d}">${d} ${L('يوم', 'days')}</button>`).join('')}</div></div>
     <div class="row" style="flex-wrap:wrap;gap:8px;margin-top:8px">${stat(L('اليوم', 'Today'), sm.today)}${stat(L('آخر 7 أيام', 'Last 7 days'), sm.week)}${stat(L('الفترة', 'Period') + ' (' + days + ')', sm.period)}</div>
     <div class="mut" style="margin:6px 4px">${L('زوار جدد في الفترة', 'New visitors in the period')}: <b>${n(sm.period.new_visitors)}</b> · ${L('عائدون', 'returning')}: <b>${n(sm.period.visitors - sm.period.new_visitors)}</b></div>
     <div id="vx"></div>
     <div class="card" style="margin-top:8px"><b>${L('الزوار حسب اليوم', 'Visitors per day')}</b>
       <div style="display:flex;align-items:flex-end;gap:2px;height:90px;margin-top:8px;direction:ltr">${sm.daily.map(d => `<div title="${d.day}: ${d.visitors} ${L('زائر', 'visitors')} / ${d.visits} ${L('زيارة', 'visits')}" style="flex:1;min-width:2px;background:var(--pri,#0b2239);opacity:.85;border-radius:2px 2px 0 0;height:${Math.max(d.visitors ? 4 : 1, Math.round(d.visitors / mx * 100))}%"></div>`).join('')}</div>
       <div class="row" style="justify-content:space-between;direction:ltr"><small class="mut">${sm.daily[0] ? sm.daily[0].day : ''}</small><small class="mut">${sm.daily.length ? sm.daily[sm.daily.length - 1].day : ''}</small></div></div>
     <div class="card" style="margin-top:8px"><b>🌍 ${L('الدول', 'Countries')}</b>
       ${sm.countries.length ? sm.countries.map(c => `<div class="row" style="align-items:center;gap:8px;margin-top:6px;flex-wrap:nowrap"><span style="width:26px;font-size:20px">${cflag(c.country)}</span><div style="flex:1;min-width:0"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><span>${h(cname(c.country))}</span><b>${n(c.visitors)}</b></div><div style="height:6px;background:var(--line,#e5e7eb);border-radius:4px"><div style="height:6px;border-radius:4px;background:var(--pri,#0b2239);width:${Math.round(c.visitors / cmx * 100)}%"></div></div></div></div>`).join('') : `<div class="mut">${L('لا زيارات بعد', 'No visits yet')}</div>`}</div>
     <div class="card" style="margin-top:8px"><b>${L('الصفحات والأجهزة', 'Pages & devices')}</b>
       <div style="margin-top:6px">${sm.pages.map(p => `<span class="tag">${h(PGN[p.page] || p.page)}: ${n(p.visitors)}</span>`).join(' ') || '<span class="mut">—</span>'}</div>
       <div style="margin-top:6px">${sm.devices.map(p => `<span class="tag">${DEV[p.device] || ''} ${n(p.visitors)}</span>`).join(' ')}</div></div>
     <div class="card" style="margin-top:8px"><b>${L('سجل الزيارات', 'Visit log')}</b>
       <div class="row" style="margin-top:6px;flex-wrap:wrap"><select id="vcf"><option value="">${L('كل الدول', 'All countries')}</option>${sm.countries.map(c => `<option value="${c.country}" ${vc === c.country ? 'selected' : ''}>${cflag(c.country)} ${h(cname(c.country))} (${n(c.visitors)})</option>`).join('')}</select>
         <select id="vpf"><option value="">${L('كل الصفحات', 'All pages')}</option>${Object.keys(PGN).map(k => `<option value="${k}" ${vp === k ? 'selected' : ''}>${h(PGN[k])}</option>`).join('')}</select></div>
       <div id="vl" style="margin-top:8px"></div><div id="vm" style="text-align:center;margin-top:8px"></div></div>`;
    (async () => {
      const box = tab.querySelector('#vx'); if (!box) return;
      let ins = null, ex = null;
      try { ins = await rpc('admin_installs_summary', { p_days: days, p_tz: tz }); } catch { }
      try { ex = await rpc('admin_visits_extra', { p_days: days, p_tz: tz }); } catch { }
      let fn = null; try { fn = await rpc('admin_funnel_summary', { p_days: days }); } catch { }
      if (!box.isConnected) return;
      const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '—';
      const tags = (arr, f) => (arr || []).length ? arr.map(x => `<span class="tag">${f ? f(x.k) : h(x.k)}: ${n(x.n)}</span>`).join(' ') : '<span class="mut">—</span>';
      let html = '';
      if (fn) {
        const E = fn.events || {}, V = Number(fn.visitors) || 0;
        const steps = [[L('زوار الموقع', 'Site visitors'), V], [L('شاهدوا صفحة التعريف', 'Saw the intro page'), fn.about_visitors], [L('ضغطوا «ابدأ تجربتك»', 'Clicked Start'), E.cta_start], [L('ضغطوا «جرّب بدون تسجيل»', 'Clicked Try demo'), E.cta_demo], [L('ضغطوا زر واتساب', 'Clicked WhatsApp'), E.cta_whatsapp], [L('بدأوا ديمو فعلاً', 'Started a demo'), E.demo_started], [L('فتحوا شاشة التسجيل', 'Opened sign-up'), E.signup_view], [L('ضغطوا إنشاء الحساب', 'Submitted sign-up'), E.signup_submit], [L('أنشأوا الحساب', 'Account created'), E.signup_done], [L('أكملوا بيانات المحل', 'Finished shop setup'), E.shop_created], [L('ضغطوا «ابدأ الفاتورة»', 'Clicked first invoice'), E.first_invoice_cta]];
        html += `<div class="card" style="margin-top:8px;border-color:var(--gold)"><b>🧭 ${L('أين يخسر الزوار؟ (قمع التحويل)', 'Where visitors drop off (funnel)')}</b>
         <div class="mut" style="font-size:12px;margin:4px 0">${L('كل رقم = عدد الزوار المختلفين الذين وصلوا الخطوة. التتبع بدأ اليوم فالأرقام تبدأ من الصفر.', 'Each number = distinct visitors who reached the step. Tracking started today, so numbers start from zero.')}</div>
         ${steps.map(([l, v]) => { v = Number(v) || 0; return `<div style="margin-top:6px"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><span>${l}</span><b>${n(v)}${V ? ' · ' + Math.round(v / V * 100) + '%' : ''}</b></div><div style="height:6px;background:var(--line,#e5e7eb);border-radius:4px"><div style="height:6px;border-radius:4px;background:var(--gold,#e2b84d);width:${V ? Math.min(100, Math.round(v / V * 100)) : 0}%"></div></div></div>`; }).join('')}</div>`;
      }
      if (ins) {
        const dmx = Math.max(1, ...ins.daily.map(d => d.new));
        html += `<div class="card" style="margin-top:8px;border-color:var(--gold)"><b>📲 ${L('تثبيت التطبيق', 'App installs')}</b>
         <div class="mut" style="font-size:12px;margin:4px 0">${L('المثبّت = من فتح البرنامج كتطبيق من الشاشة الرئيسية أو سجّل حدث التثبيت. (التتبع بدأ من اليوم، الأرقام تكبر مع الأيام.)', 'Installed = opened the app from the home screen or fired the install event. Tracking started today; numbers grow over time.')}</div>
         <div class="row" style="flex-wrap:wrap;gap:8px">
          <div class="card" style="flex:1;min-width:120px;text-align:center"><div class="mut">${L('إجمالي المثبّتين', 'Total installed')}</div><div style="font-size:26px;font-weight:800">${n(ins.installed_total)}</div></div>
          <div class="card" style="flex:1;min-width:120px;text-align:center"><div class="mut">${L('جدد في الفترة', 'New in period')}</div><div style="font-size:26px;font-weight:800">${n(ins.installed_period)}</div></div>
          <div class="card" style="flex:1;min-width:120px;text-align:center"><div class="mut">${L('نشطون 7 أيام', 'Active 7d')}</div><div style="font-size:26px;font-weight:800">${n(ins.active_7d)}</div><small class="mut">${L('30 يوم', '30d')}: ${n(ins.active_30d)}</small></div>
          <div class="card" style="flex:1;min-width:120px;text-align:center"><div class="mut">${L('مرات الفتح', 'App opens')}</div><div style="font-size:26px;font-weight:800">${n(ins.opens_period)}</div></div></div>
         <div style="margin-top:8px">${L('اقتراح التثبيت', 'Install prompt')}: ${L('ظهر لـ', 'shown to')} <b>${n(ins.prompt_shown)}</b> · ${L('قبلوا', 'accepted')} <b>${n(ins.prompt_accepted)}</b> (${pct(ins.prompt_accepted, ins.prompt_shown)}) · ${L('أغلقوه', 'dismissed')} <b>${n(ins.prompt_dismissed)}</b></div>
         <div style="margin-top:6px">${L('حسب النظام', 'By OS')}: ${tags(ins.by_os)}</div>
         <div style="margin-top:6px">${L('حسب الدولة', 'By country')}: ${tags(ins.by_country, c => cflag(c) + ' ' + h(cname(c)))}</div>
         <div style="display:flex;align-items:flex-end;gap:2px;height:60px;margin-top:8px;direction:ltr">${ins.daily.map(d => `<div title="${d.day}: ${d.new}" style="flex:1;min-width:2px;background:var(--gold,#e2b84d);border-radius:2px 2px 0 0;height:${Math.max(d.new ? 6 : 1, Math.round(d.new / dmx * 100))}%"></div>`).join('')}</div></div>`;
      }
      if (ex) {
        const hmx = Math.max(1, ...ex.hours.map(x => x.n));
        const hrs = Array.from({ length: 24 }, (_, i) => (ex.hours.find(x => x.h === i) || { n: 0 }).n);
        html += `<div class="card" style="margin-top:8px"><b>🔎 ${L('تفاصيل أكثر', 'More details')}</b>
         <div style="margin-top:6px">${L('عادوا أكثر من يوم', 'Came back on 2+ days')}: <b>${n(ex.returning)}</b> · ${L('فتحوا كتطبيق مثبّت', 'visited as installed app')}: <b>${n(ex.standalone_visitors)}</b></div>
         <div style="margin-top:6px">${L('النظام', 'OS')}: ${tags(ex.os)}</div>
         <div style="margin-top:6px">${L('المتصفح', 'Browser')}: ${tags(ex.browser)}</div>
         <div style="margin-top:6px">${L('اللغة', 'Language')}: ${tags(ex.lang)}</div>
         <div style="margin-top:6px">${L('جاؤوا من', 'Came from')}: ${tags(ex.ref)}</div>
         <div style="margin-top:6px">${L('أكثر المتاجر/الصفحات زيارة', 'Most visited shops')}: ${(ex.top_slugs || []).length ? ex.top_slugs.map(x => `<span class="tag">${h(x.k)}: ${n(x.v)} ${L('زائر', 'visitors')}</span>`).join(' ') : '<span class="mut">—</span>'}</div>
         <div style="margin-top:8px"><small class="mut">${L('أوقات الزيارة (ساعات اليوم بتوقيتك)', 'Visit hours (your time)')}</small>
         <div style="display:flex;align-items:flex-end;gap:2px;height:60px;direction:ltr">${hrs.map((v, i) => `<div title="${i}:00 — ${v}" style="flex:1;background:var(--pri,#0b2239);opacity:.8;border-radius:2px 2px 0 0;height:${Math.max(v ? 6 : 1, Math.round(v / hmx * 100))}%"></div>`).join('')}</div>
         <div class="row" style="justify-content:space-between;direction:ltr"><small class="mut">0</small><small class="mut">12</small><small class="mut">23</small></div></div></div>`;
      }
      box.innerHTML = html;
    })();
    tab.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { S.vDays = +b.dataset.d; visitsTab(tab); });
    tab.querySelector('#vcf').onchange = e => { S.vCountry = e.target.value; visitsTab(tab); };
    tab.querySelector('#vpf').onchange = e => { S.vPage = e.target.value; visitsTab(tab); };
    const vl = tab.querySelector('#vl'), vm = tab.querySelector('#vm');
    const row = r => { const d = new Date(r.at);
      return `<div class="row" style="align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--line,#e5e7eb);flex-wrap:nowrap"><span style="font-size:22px">${cflag(r.country || '??')}</span>
        <div style="flex:1;min-width:0"><b>${h(cname(r.country || '??'))}</b> <small class="mut">${DEV[r.device] || ''} #${h(r.code)} ${r.returning ? '· ' + L('عائد', 'returning') : '· ' + L('جديد', 'new')}</small><br><small class="mut">${h(PGN[r.page] || r.page)}${r.shop ? ' — ' + h(r.shop) : (r.slug ? ' — ' + h(r.slug) : '')}</small></div>
        <small class="mut" style="text-align:end;white-space:nowrap" dir="ltr">${d.toLocaleDateString('en-CA')}<br>${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</small></div>`; };
    const more = async () => {
      let r; try { r = await rpc('admin_visits_list', { p_days: days, p_country: vc || null, p_page: vp || null, p_limit: PAGE, p_offset: off }); } catch { return; }
      if (!r) return; if (off === 0) vl.innerHTML = r.total ? '' : `<div class="mut">${L('لا زيارات مطابقة', 'No matching visits')}</div>`;
      vl.insertAdjacentHTML('beforeend', r.rows.map(row).join('')); off += r.rows.length;
      vm.innerHTML = off < r.total ? `<button class="auto" id="mr">${L('عرض المزيد', 'Show more')} (${n(r.total - off)})</button>` : (r.total ? `<small class="mut">${n(r.total)} ${L('زيارة', 'visits')}</small>` : '');
      const b = vm.querySelector('#mr'); if (b) b.onclick = more; };
    more();
  }

  async function aiqTab(tab) {
    const f = S.aiqf || 'new'; let list = [];
    try { list = await rpc('admin_assistant_questions', { p_status: f }) || []; } catch { tab.innerHTML = `<div class="card mut">${L('شغّل ملف 64 أولاً', 'Run SQL file 64 first')}</div>`; return; }
    tab.innerHTML = `<div class="card"><h3 style="margin-top:0">🤖 ${L('أسئلة لم يعرف المساعد جوابها', 'Questions the assistant could not answer')}</h3><div class="mut">${L('هذه أسئلة كتبها المستخدمون ولم يجد لها المساعد جواباً. الأكثر تكراراً أولاً. أرسلها لي وأعلّمها للمساعد، ثم اضغط «تمت».', 'Ranked by how often asked. Send them to be taught, then mark done.')}</div>
      <div class="row" style="margin-top:8px">${[['new', L('جديدة', 'New')], ['done', L('تمت', 'Done')], ['ignored', L('متجاهلة', 'Ignored')], ['all', L('الكل', 'All')]].map(x => `<button class="auto ${f === x[0] ? 'pri' : ''}" data-f="${x[0]}">${x[1]}</button>`).join('')}</div></div>
     ${list.map(x => `<div class="card" style="margin-top:8px"><div class="row" style="align-items:center"><div style="flex:1"><b>${h(x.q)}</b><br><small class="mut">${h(x.mode || '')} · ${h(x.route || '')} · ${new Date(x.last_at).toLocaleDateString('en-CA')}</small></div><span class="tag">×${x.cnt}</span>${x.status === 'new' ? `<button class="auto pri" data-m="${x.id}:done">✓ ${L('تمت', 'Done')}</button><button class="auto" data-m="${x.id}:ignored">🚫</button>` : `<button class="auto" data-m="${x.id}:new">↩</button>`}</div></div>`).join('') || `<div class="card mut" style="margin-top:8px">${L('لا أسئلة', 'No questions')}</div>`}`;
    tab.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { S.aiqf = b.dataset.f; aiqTab(tab); });
    tab.querySelectorAll('[data-m]').forEach(b => b.onclick = async () => { const [id, st] = b.dataset.m.split(':'); try { await rpc('admin_assistant_mark', { p_id: id, p_status: st }); } catch { return; } aiqTab(tab); });
  }

  function linksTab(tab) {
    const O = location.origin.replace(/\/$/, '');
    const G = [
      [L('صفحات الدخول للعملاء', 'Customer sign-in pages'), [
        ['🏪', L('المحلات والمتاجر', 'Shops & stores'), L('سوبرماركت، صيدلية، مطعم، جوالات، ملابس، جملة، مصنع، متجر أونلاين، عيادة…', 'All shop types'), '/', 0],
        ['🇪🇬', L('نسخة مصر', 'Egypt edition'), L('جنيه مصري — للإعلانات والعملاء في مصر', 'EGP edition'), '/eg', 0],
        ['🛵', L('شركات التوصيل', 'Delivery companies'), L('دخول وتسجيل شركات التوصيل', 'Delivery companies'), '/delivery.html', 0],
        ['🍽', L('المطاعم والكافيهات', 'Restaurants & cafes'), L('دخول وتسجيل المطاعم، منيو QR، مطبخ وقرصون', 'Restaurants & cafes'), '/restaurant.html', 0],
        ['🏬', L('تجارة الجملة والتوزيع', 'Wholesale & distribution'), L('دخول وتسجيل الجملة، مندوبو مبيعات وتحصيل وعمولات', 'Wholesale & distribution'), '/wholesale.html', 0],
        ['⚡', L('أصحاب المولدات', 'Generator owners'), L('دخول وتسجيل أصحاب المولدات', 'Generator owners'), '/generator.html', 0]]],
      [L('دخول فريقك (سرّي — لا تشاركه علناً)', 'Your team sign-in (secret)'), [
        ['🛡️', L('دخول الإدارة', 'Admin'), L('للإدارة والمساعدين فقط', 'Admin & staff only'), '/admin-8e35975a84.html', 1],
        ['👔', L('دخول مدراء الوكلاء', 'Agent managers'), L('أرسله لمدراء الوكلاء فقط', 'Agent managers only'), '/agentmgr-3f9a6b1e52.html', 1],
        ['🤝', L('دخول الوكلاء', 'Agents'), L('أرسله للوكلاء فقط', 'Agents only'), '/agent-b037ce1bae.html', 1],
        ['🏦', L('دخول مدراء الصناديق', 'Cash box managers'), L('أرسله لمدراء الصناديق فقط', 'Cash box managers only'), '/cashbox-7c41e9d2a8.html', 1]]],
      [L('الأدلة التعليمية', 'Guides'), [
        ['📘', L('دليل مدير الوكلاء', 'Manager guide'), L('يرى كل الأدلة: المدير والوكيل وصاحب المحل والعميل', 'Sees all guides'), '/learn.html#manager', 1],
        ['📘', L('دليل مدير الصندوق', 'Cash box manager guide'), L('خاص بمدراء الصناديق فقط', 'Cash box managers only'), '/learn.html#cashbox', 0],
        ['📘', L('دليل صاحب المولد', 'Generator owner guide'), L('لأصحاب المولدات ومشتركيهم', 'For generator owners and their subscribers'), '/learn.html#gen', 0],
        ['🔌', L('تجربة صفحة مشترك المولد', 'Generator subscriber page demo'), L('بيانات وهمية للعرض', 'Demo data'), '/gensub.html#demo', 0],
        ['📗', L('دليل الوكيل', 'Agent guide'), L('الوكيل + صاحب المحل + العميل (بدون دليل المدير)', 'Agent, shop, customer'), '/learn.html#agent', 1],
        ['📙', L('دليل صاحب المحل', 'Shop owner guide'), L('صاحب المحل + العميل', 'Shop + customer'), '/learn.html#shop', 0],
        ['📕', L('دليل العميل', 'Customer guide'), L('دليل العميل فقط', 'Customer only'), '/learn.html#customer', 0]]],
      [L('للزوار والإعلانات', 'Visitors & ads'), [
        ['🌐', L('الموقع التعريفي', 'Public website'), L('التعريف بأبصر والأسعار', 'Intro & pricing'), '/about', 0],
        ['🧪', L('تجربة أبصر بدون حساب', 'Live demo'), L('محل تجريبي جاهز', 'Demo shop'), '/?demo=1', 0],
        ['📝', L('صفحة الشكاوى', 'Complaint page'), L('احتياطي عندما لا تكون متصلاً (الواتساب هو الأساس)', 'Fallback'), '/complaint.html', 0]]],
      [L('أقسام الموقع التعريفي (رابط لكل قسم)', 'Intro site sections (one link each)'), [
        ['🗂', L('الأنشطة', 'Business types'), L('كل أنواع الأنشطة التي يخدمها أبصر', 'All business types'), '/about#types', 0],
        ['🏪', L('قسم المحلات والمتاجر', 'Shops section'), L('نقطة بيع ومخازن ومحاسبة — بالصور والميزات', 'POS, stock, accounting'), '/about#shops', 0],
        ['🍽', L('قسم المطاعم والكافيهات', 'Restaurants section'), L('منيو QR ومطبخ وقرصون — بالصور والميزات وزر التجربة', 'QR menu, kitchen, waiter'), '/about#restaurants', 0],
        ['🏬', L('قسم الجملة والتوزيع', 'Wholesale section'), L('مندوبون وتحصيل وعمولات — بالصور والميزات وزر التجربة', 'Reps, collection, commissions'), '/about#wholesale', 0],
        ['⚡', L('قسم المولدات', 'Generators section'), L('قراءات وفواتير ومحروقات — بالصور والميزات', 'Readings, bills, fuel'), '/about#generators', 0],
        ['🛵', L('قسم التوصيل', 'Delivery section'), L('طلبات وطيارون ومتاجر مربوطة — بالصور والميزات', 'Orders, couriers'), '/about#delivery', 0],
        ['✨', L('قسم الميزات', 'Features section'), L('كل ميزات أبصر', 'All features'), '/about#features', 0],
        ['💰', L('قسم الأسعار', 'Pricing section'), L('الأسعار والفترة التجريبية', 'Pricing & trial'), '/about#pricing', 0],
        ['❓', L('الأسئلة الشائعة', 'FAQ'), L('أجوبة أهم الأسئلة', 'FAQ'), '/about#faq', 0],
        ['📞', L('قسم التواصل', 'Contact section'), L('واتساب والإيميل وزر البدء', 'WhatsApp, email'), '/about#contact', 0]]],
    ];
    const LK = G.flatMap(g => g[1]);

    const card = (x, i) => `<div class="card" style="margin-top:10px"><div class="row" style="align-items:center;flex-wrap:wrap"><div style="font-size:28px">${x[0]}</div><div style="flex:1;min-width:200px"><b>${h(x[1])}</b>${x[4] ? ` <span class="tag bad">${L('سري', 'Secret')}</span>` : ''}<br><small class="mut">${h(x[2])}</small><div dir="ltr" style="font-size:13px;margin-top:4px;word-break:break-all">${h(O + x[3])}</div></div>
      <div class="row" style="gap:6px"><a class="auto" href="${h(O + x[3])}" target="_blank" rel="noopener">↗ ${L('فتح', 'Open')}</a><button class="auto" data-cp="${i}">📋 ${L('نسخ', 'Copy')}</button>${x[4] ? '' : `<a class="auto" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(x[1] + ': ' + O + x[3])}">💬</a>`}</div></div></div>`;
    tab.innerHTML = `<div class="card"><h3 style="margin-top:0">🔗 ${L('روابط الدخول', 'Login links')}</h3><div class="mut">${L('كل نوع نشاط له صفحة دخول وتسجيل خاصة. أرسل لكل عميل الرابط المناسب له. رابط المحلات للمتاجر، رابط التوصيل لشركات التوصيل، رابط المولدات لأصحاب المولدات. روابط الإدارة والوكلاء سرية فلا تظهر لأي مستخدم.', 'Each business type has its own sign-in page.')}</div></div>
     ${G.map(g => `<h3 style="margin:20px 0 2px">${g[0]}</h3>` + g[1].map(x => card(x, LK.indexOf(x))).join('')).join('')}`;
    tab.querySelectorAll('[data-cp]').forEach(b => b.onclick = async () => { const u = O + LK[b.dataset.cp][3]; try { await navigator.clipboard.writeText(u); toast(L('تم النسخ', 'Copied')); } catch { window.prompt(L('انسخ الرابط', 'Copy link'), u); } });
  }

  async function demos(tab) {
    let ex = []; try { ex = await rpc('admin_demo_list') || []; } catch { tab.innerHTML = `<div class="card mut">${L('شغّل ملف 48 أولاً', 'Run SQL file 48 first')}</div>`; return; }
    const have = {}; ex.forEach(x => { if (!have[x.type]) have[x.type] = x; });
    tab.innerHTML = `<div class="card"><h3 style="margin-top:0">🧪 ${L('جرّب كل نموذج بدون ما تعمل حساب', 'Try every template without creating an account')}</h3>
      <div class="mut">${L('كل نموذج محل تجريبي جاهز فيه أصناف وزبائن وموردين وديون تجريبية. تدخله بصلاحية صاحب المحل (جلسة تجربة 4 ساعات)، وتجرّب البيع والشراء والتقارير. للخروج اضغط «خروج» بالشريط الأعلى. لا يظهر في إحصائيات المشتركين.', 'Each template is a ready demo shop with sample items, customers, suppliers and debts. You enter as the shop owner for a 4-hour test session. It is excluded from subscriber statistics.')}</div></div>
     <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;margin-top:10px">${DEMO_TYPES.map(d => `<div class="card" style="margin:0"><div style="font-size:30px">${d[1]}</div><b>${h(L(d[2], d[3]))}</b><div class="mut" style="font-size:13px;margin:4px 0 10px">${h(d[4])}</div>
       <div class="row"><button class="pri" data-d="${d[0]}">${have[d[0]] ? '▶ ' + L('ادخل وجرّب', 'Enter & try') : '＋ ' + L('أنشئ وجرّب', 'Create & try')}</button>${have[d[0]] ? `<button class="auto" data-f="${d[0]}" title="${L('نسخة جديدة نظيفة', 'Fresh copy')}">🔄</button>` : ''}</div></div>`).join('')}</div>`;
    const go = async (type, fresh) => {
      const n0 = S.quiet; try { const id = await rpc('admin_demo_enter', { p_type: type, p_fresh: !!fresh }); await rpc('start_support_session', { p_tenant: id, p_reason: 'تجربة نموذج ' + type, p_mode: 'write', p_minutes: 240 }); S.route = 'home'; await loadCtx(); } catch (e) { toast((e && e.message) || L('تعذّر الدخول للتجربة. شغّل ملف 48 وتأكد من ملف 45', 'Could not enter demo. Run SQL 48 and check 45')); document.querySelectorAll('[data-d],[data-f]').forEach(x => x.disabled = false); } S.quiet = n0;
    };
    tab.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { b.disabled = true; go(b.dataset.d, false); });
    tab.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { if (confirm(L('إنشاء نسخة جديدة نظيفة؟ النسخة القديمة تبقى محفوظة ومخفية.', 'Create a fresh copy? The old one stays archived.'))) { b.disabled = true; go(b.dataset.f, true); } });
  }

  async function billing(v) {
    const [ps0, reqs0] = await Promise.all([q(sb.from('platform_settings').select('*').eq('id', 1).single()), q(sb.from('payment_requests').select('*').order('created_at', { ascending: false }).limit(20))]);
    const ps = ps0 || {}, reqs = reqs0 || [];
    let inst = [], instOk = true; { const q0 = S.quiet; S.quiet = true; try { inst = await rpc('my_installments') || []; } catch { instOk = false; } try { if (instOk && !inst.length && (await rpc('installments_allowed')) === false) instOk = false; } catch { } S.quiet = q0; }
    const openInst = inst.filter(x => x.status === 'due' || x.status === 'pending');
    const T0 = S.ctx.tenant || {}; const sub = S.sub; const endsOn = (sub && sub.ends_on) || S.ctx.subscription_ends_on;
    const state = S.ctx.subscription_active === false ? t('st_expired') : (sub && sub.plan === 'trial' ? t('st_trial') : t('st_active'));
    let path = null, quote = null, tm = null; const st = { users: Number(T0.staff_quota) || 0, portal: !!T0.portal_allowed, store: !!T0.online_store_allowed, years: 1 };
    v.innerHTML = `<h2>${t('billing')}</h2><div class="card"><div>${t('plan_state')}: <b>${state}</b> ${endsOn ? `· ${t('ends')}: ${day(endsOn)}` : ''}</div>
      <div class="mut" style="margin-top:4px">${L('اشتراكك الحالي', 'Your current plan')}: 👥 ${T0.staff_quota || 0} ${L('مستخدم إضافي', 'extra users')}${T0.portal_allowed ? ' · 🌐 ' + L('موقع العميل', 'Customer site') : ''}${T0.online_store_allowed ? ' · 🛍️ ' + L('متجر', 'Store') : ''}</div></div>
${inst.length ? `<div class="card tw"><h3 style="margin-top:0">🗓️ ${L('أقساط اشتراكك', 'Your installments')}</h3>${openInst.some(x => x.late_days > 0 && x.status === 'due') ? `<div class="omsg" style="color:var(--bad,#c0392b);font-weight:700">⚠️ ${L('عندك قسط متأخر. ادفعه لتجنّب إيقاف الخدمة.', 'You have an overdue installment. Please pay it to avoid suspension.')}</div>` : ''}<table>${inst.map(x => `<tr><td>${x.seq}/${x.of_count}</td><td>${day(x.due_on)}</td><td><b>${fmt(x.amount)}</b> ${h(x.currency || '')}</td><td>${x.status === 'paid' ? '✅ ' + L('مدفوع', 'Paid') : x.status === 'pending' ? '⏳ ' + L('قيد المراجعة', 'Under review') : (x.late_days > 0 ? `<span class="bad">${L('متأخر', 'Late')} ${x.late_days} ${L('يوم', 'd')}</span>` : L('قادم', 'Upcoming'))}</td><td>${x.status === 'due' ? `<button class="auto pri" data-pi="${x.id}">${L('ادفع الآن', 'Pay now')}</button>` : ''}</td></tr>`).join('')}</table><div class="mut" style="margin-top:6px">${L('تستطيع دفع أي قسط قادم مبكراً.', 'You can pay any upcoming installment early.')}</div></div>` : ''}
     <div class="card"><h3 style="margin-top:0">${L('اختر اشتراكك', 'Build your subscription')}</h3>
      <div class="row"><div><label>👥 ${L('عدد المستخدمين الإضافيين (غير المالك)', 'Extra users (besides owner)')}</label><input id="us" type="number" min="0" max="100" value="${st.users}"></div><div><label>${L('المدة (سنوات)', 'Years')}</label><input id="yr" type="number" min="1" max="10" value="1"></div></div>
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="po" style="width:auto;min-height:0" ${st.portal ? 'checked' : ''}> 🌐 ${L('موقع إلكتروني لكل عميل (كشف حساب)', 'Customer account site')}</label>
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="so" style="width:auto;min-height:0" ${st.store ? 'checked' : ''}> 🛍️ ${L('متجر إلكتروني أونلاين', 'Online store')}</label>
      <div id="qt" class="card" style="margin:12px 0 0;background:var(--bg)"></div></div>
     ${ps.payment_instructions ? `<div class="card"><pre style="white-space:pre-wrap;font:inherit;margin:0">${h(ps.payment_instructions)}</pre>${ps.contact_whatsapp ? `<a target="_blank" rel="noopener" href="${waLink(ps.contact_whatsapp, '')}"><button style="margin-top:8px">${t('contact')} (${t('whatsapp')})</button></a>` : ''}</div>` : ''}
     ${instOk && !openInst.length ? `<div class="card"><label style="font-weight:700">${L('طريقة الدفع للاشتراك', 'Subscription payment plan')}</label><div class="otabs" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" class="pri" data-pm="full">${L('دفعة واحدة', 'Pay in full')}</button><button type="button" data-pm="inst">${L('تقسيط', 'Installments')}</button></div><div id="ip" style="display:none;margin-top:10px"><label>${L('عدد الدفعات', 'Number of payments')}</label><select id="ic"><option>2</option><option selected>3</option><option>4</option></select><div id="ipv" class="mut" style="margin-top:8px"></div></div></div>` : ''}
     <div class="card"><label>${t('how_pay')}</label><select id="mt"><option value="bank">${t('method_bank')}</option><option value="wallet">${t('method_wallet')}</option><option value="cash">${t('method_cash')}</option></select>
      <label>${t('amount')} (${L('المبلغ الذي دفعته', 'amount you paid')})</label><input id="am" type="number" step="any" min="0" inputmode="decimal">
      <label>${t('payer')}</label><input id="pn"><label>${t('paid_to')}</label><input id="pt"><label>${t('photo')} <span id="ok"></span></label><input id="pf" type="file" accept="image/*" capture="environment"><label>${t('note')}</label><input id="nt">
      <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('send_pay')}</button><button id="lt">${t('pay_later')}</button></div></div>
     <div class="card tw"><h3>${t('history')}</h3><table>${reqs.map(r => `<tr><td>${day(r.created_at)}</td><td>${r.amount ? money(r.amount) : ''}</td><td>${stLabel(r.status)}</td><td>${h(r.review_note || '')}</td></tr>`).join('') || `<tr><td class="mut">${t('none')}</td></tr>`}</table></div>`;
    const read = () => { st.users = Math.max(0, Math.min(100, Math.floor(Number(val(v, '#us')) || 0))); st.years = Math.max(1, Math.min(10, Math.floor(Number(val(v, '#yr')) || 1))); st.portal = v.querySelector('#po').checked; st.store = v.querySelector('#so').checked; };
    const recalc = async () => {
      read(); try { quote = await rpc('quote_subscription', { p_users: st.users, p_portal: st.portal, p_store: st.store, p_years: st.years }); } catch { return; }
      v.querySelector('#qt').innerHTML = `<table>${(quote.lines || []).map(l => `<tr><td>${h(itemName(l))}${l.qty > 1 ? ` × ${l.qty}` : ''}</td><td style="text-align:end">${fmt(l.total)}</td></tr>`).join('')}<tr><td><b>${L('الإجمالي', 'Total')}</b></td><td style="text-align:end;font-size:20px"><b>${fmt(quote.total)} ${h(quote.currency)}</b></td></tr></table>`;
      v.querySelector('#am').value = st.mode === 'inst' ? plan().amts[0] : quote.total; drawPlan();
    };
    ['#us', '#yr'].forEach(s => v.querySelector(s).oninput = () => { clearTimeout(tm); tm = setTimeout(recalc, 300); }); ['#po', '#so'].forEach(s => v.querySelector(s).onchange = recalc);
    v.querySelector('#pf').onchange = async e => { if (e.target.files[0]) { try { path = await uploadProof(e.target.files[0]); v.querySelector('#ok').textContent = '✓'; } catch { } } };
    const plan = () => { const n = Number(val(v, '#ic')) || 3, tot = quote ? Number(quote.total) : 0, each = Math.round(tot / n * 100) / 100, step = Math.max(1, Math.floor(12 * st.years / n)); const amts = [], dts = []; for (let i = 0; i < n; i++) { amts.push(i < n - 1 ? each : Math.round((tot - each * (n - 1)) * 100) / 100); const d = new Date(); d.setMonth(d.getMonth() + step * i); dts.push(d.toLocaleDateString('en-CA')); } return { n, amts, dts }; };
    const drawPlan = () => { const box = v.querySelector('#ipv'); if (!box || !quote) return; const p = plan(); box.innerHTML = (p.amts || []).map((a, i) => `<div>${i + 1}. ${p.dts[i]} — <b>${fmt(a)}</b> ${h(quote.currency || '')}${i === 0 ? ' (' + L('الآن', 'now') + ')' : ''}</div>`).join(''); };
    v.querySelectorAll('[data-pm]').forEach(b => b.onclick = () => { st.mode = b.dataset.pm; v.querySelectorAll('[data-pm]').forEach(x => x.classList.toggle('pri', x === b)); v.querySelector('#ip').style.display = st.mode === 'inst' ? '' : 'none'; const lt = v.querySelector('#lt'); if (lt) lt.style.display = st.mode === 'inst' ? 'none' : ''; if (quote) { v.querySelector('#am').value = st.mode === 'inst' ? plan().amts[0] : quote.total; drawPlan(); } });
    const ic = v.querySelector('#ic'); if (ic) ic.onchange = () => { if (st.mode === 'inst') v.querySelector('#am').value = plan().amts[0]; drawPlan(); };
    v.querySelectorAll('[data-pi]').forEach(b => b.onclick = () => payInst(b.dataset.pi, inst.find(x => x.id === b.dataset.pi), () => viewBilling(v)));
    const sendInst = async method => { read(); const pn = plan(); try { await rpc('submit_payment_installments', { p_method: method, p_amount: Number(val(v, '#am')), p_payer_name: val(v, '#pn').trim() || null, p_paid_to: val(v, '#pt').trim() || null, p_receipt_path: path, p_note: val(v, '#nt').trim() || null, p_years: st.years, p_users: st.users, p_portal: st.portal, p_store: st.store, p_count: pn.n }); toast('✓'); const am = Number(val(v, '#am')); await offerExpense(am, L('دفعة اشتراك البرنامج (1 من ' + pn.n + ')', 'Software subscription payment (1 of ' + pn.n + ')')); viewBilling(v); } catch { } };
    const send = async method => { read(); try { await rpc('submit_payment_quote', { p_method: method, p_amount: method === 'later' ? null : Number(val(v, '#am')), p_payer_name: val(v, '#pn').trim() || null, p_paid_to: val(v, '#pt').trim() || null, p_receipt_path: path, p_note: val(v, '#nt').trim() || null, p_years: st.years, p_users: st.users, p_portal: st.portal, p_store: st.store }); toast('✓'); viewBilling(v); } catch { } };
    v.querySelector('#sv').onclick = () => st.mode === 'inst' ? sendInst(val(v, '#mt')) : send(val(v, '#mt')); v.querySelector('#lt').onclick = () => send('later');
    recalc();
  }

  /* ---------- تسجيل الجلسة (من أين يفتح) ---------- */
  let lastTouch = 0;
  function touch(force) {
    if (!S.ctx || S.offline || !S.ctx.tenant_id || !navigator.onLine) return;
    if (!force && Date.now() - lastTouch < 600000) return; lastTouch = Date.now();
    try { sb.rpc('touch_session', { p_label: devLabel() }).then(() => { }, () => { }); } catch { }
  }
  setInterval(() => touch(false), 120000);

  return { render, billing, touch, pcan, pany, stamp, tabs, countryDialog, scopeTag };
})();

boot();
