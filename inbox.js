/* صندوق الرسائل: محادثات بين صاحب المحل وإدارة المنصة (داخل البرنامج) */
const IB = (() => {
  const T = PP.T;
  const isAdminSide = () => ['super_admin', 'platform_staff'].includes(S.ctx && S.ctx.role);
  const canUse = () => isAdminSide() || ['owner', 'manager', 'accountant'].includes(S.ctx && S.ctx.role);
  let last = 0, timer = null, count = 0;
  const st = () => (S.ibF || (S.ibF = { f: 'open', id: null }));
  const when = x => { try { return new Date(x).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch { return ''; } };

  function paint() {
    document.querySelectorAll('a[data-r="inbox"] .ic, button[data-tab="inbox"]').forEach(el => {
      let b = el.querySelector(':scope > .ibd'); if (!count) { if (b) b.remove(); return; }
      if (!b) { b = document.createElement('span'); b.className = 'bd ibd'; b.style.cssText = 'display:inline-block;margin-inline-start:4px'; el.appendChild(b); } b.textContent = count;
    });
  }
  async function refresh(force) {
    if (!S.ctx || !canUse() || S.offline || !navigator.onLine || (S.ctx.support_session)) return;
    if (document.hidden && !force) return; if (!force && Date.now() - last < 240000) return; last = Date.now();
    try { const q0 = S.quiet; S.quiet = true; try { count = Number(await rpc('msg_unread')) || 0; } finally { S.quiet = q0; } } catch { return; }
    paint();
  }
  function afterRender() { paint(); refresh(); if (!timer) timer = setInterval(() => refresh(), 300000); }

  /* mount: يرسم الصندوق داخل العنصر box (صفحة المستخدم أو تبويب الإدارة) */
  async function mount(box) {
    if (S.offline || !navigator.onLine) { box.innerHTML = `<div class="card"><div class="warnx">📴 ${T('الرسائل تحتاج اتصالاً بالإنترنت.', 'Messages need internet.', 'Mesej perlukan internet.')}</div></div>`; return; }
    const s = st(); if (s.id) return thread(box, s.id);
    let rows; try { rows = await rpc('msg_list', { p_status: s.f }); } catch (e) { box.innerHTML = `<div class="card"><div class="warnx">${T('هذه الشاشة تحتاج تحديث قاعدة البيانات (ملف 52). تواصل مع الدعم.', 'This page needs the database update (file 52).', 'Perlu kemas kini pangkalan data (fail 52).')}</div></div>`; return; }
    const adm = isAdminSide();
    box.innerHTML = `<div class="row" style="align-items:center"><div style="flex:1" class="row">${[['open', T('المفتوحة', 'Open', 'Terbuka')], ['closed', T('المغلقة', 'Closed', 'Ditutup')], ['all', T('الكل', 'All', 'Semua')]].map(([k, n]) => `<button class="auto ${s.f === k ? 'pri' : ''}" data-f="${k}">${n}</button>`).join('')}</div><button class="auto pri" id="nm">✉️ ${T('رسالة جديدة', 'New message', 'Mesej baharu')}</button></div>
     <div style="margin-top:10px">${rows.map(r => `<div class="card" data-id="${r.id}" style="margin:0 0 8px;padding:10px;cursor:pointer;${r.unread ? 'border-color:var(--pri)' : ''}"><div class="row" style="flex-wrap:nowrap;justify-content:space-between"><b>${r.unread ? '● ' : ''}${h(r.subject)}</b><small class="mut">${h(when(r.last_at))}</small></div>${adm ? `<div class="mut" style="font-size:12px">🏪 ${h(r.tenant)}</div>` : ''}<div class="mut" style="font-size:13px">${r.last_sender === 'admin' ? T('الإدارة: ', 'Admin: ', 'Admin: ') : ''}${h(r.last_body || '')}</div>${r.status === 'closed' ? `<span class="tag">${T('مغلقة', 'Closed', 'Ditutup')}</span>` : ''}</div>`).join('') || `<div class="card mut">${T('لا توجد رسائل', 'No messages', 'Tiada mesej')}</div>`}</div>`;
    box.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { s.f = b.dataset.f; mount(box); });
    box.querySelectorAll('[data-id]').forEach(c => c.onclick = () => { s.id = c.dataset.id; mount(box); });
    box.querySelector('#nm').onclick = () => compose(box);
  }
  async function compose(box) {
    const adm = isAdminSide(); let tenants = [];
    if (adm) { try { tenants = await q(sb.from('tenants').select('id,name').is('deleted_at', null).order('name').limit(500)); } catch { } }
    const m = modal(`<h2>✉️ ${T('رسالة جديدة', 'New message', 'Mesej baharu')}</h2>
     ${adm ? `<label>${T('المحل', 'Shop', 'Kedai')}</label><select id="tn">${tenants.map(x => `<option value="${x.id}">${h(x.name)}</option>`).join('')}</select>` : `<div class="mut">${T('تصل رسالتك لإدارة أَبْصِر وسيردّون عليك هنا.', 'Your message goes to the Absir team; replies appear here.', 'Mesej dihantar kepada pasukan Absir.')}</div>`}
     <label>${T('العنوان', 'Subject', 'Subjek')}</label><input id="sb" maxlength="120"><label>${T('الرسالة', 'Message', 'Mesej')}</label><textarea id="bd" rows="6" maxlength="4000"></textarea>
     <div class="row" style="margin-top:12px"><button class="pri" id="sv">${T('إرسال', 'Send', 'Hantar')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => {
      if (!val(m, '#sb').trim()) return toast(T('اكتب العنوان', 'Enter a subject', 'Masukkan subjek'), true); if (!val(m, '#bd').trim()) return toast(T('اكتب الرسالة', 'Enter the message', 'Masukkan mesej'), true);
      try { const id = await rpc('msg_send', { p_thread: null, p_subject: val(m, '#sb').trim(), p_body: val(m, '#bd').trim(), p_tenant: adm ? val(m, '#tn') : null }); m.remove(); toast('✓'); st().id = id; mount(box); } catch { }
    };
  }
  async function thread(box, id) {
    const s = st(); let d; try { d = await rpc('msg_thread', { p_id: id }); } catch { s.id = null; return mount(box); }
    count = Math.max(0, count - 1); paint(); last = 0;
    const adm = isAdminSide();
    box.innerHTML = `<div class="row" style="align-items:center"><button class="auto" id="bk">‹ ${T('رجوع', 'Back', 'Kembali')}</button><div style="flex:1"><b>${h(d.subject)}</b>${adm ? `<div class="mut" style="font-size:12px">🏪 ${h(d.tenant)}</div>` : ''}</div><button class="auto" id="cl">${d.status === 'open' ? T('إغلاق', 'Close', 'Tutup') : T('إعادة فتح', 'Reopen', 'Buka semula')}</button></div>
     <div style="margin:10px 0">${d.messages.map(x => `<div class="card" style="margin:0 0 8px;padding:10px;${x.sender === (adm ? 'admin' : 'tenant') ? 'background:var(--bg);margin-inline-start:24px' : 'margin-inline-end:24px'}"><div class="row" style="flex-wrap:nowrap;justify-content:space-between"><b style="font-size:13px">${h(x.name || (x.sender === 'admin' ? 'إدارة أَبْصِر' : ''))}</b><small class="mut">${h(when(x.at))}</small></div><div style="white-space:pre-wrap;margin-top:4px">${h(x.body)}</div></div>`).join('')}</div>
     ${d.status === 'open' || adm ? `<textarea id="rp" rows="3" maxlength="4000" placeholder="${T('اكتب ردّك...', 'Write a reply...', 'Tulis balasan...')}"></textarea><button class="pri" id="sd" style="margin-top:8px">${T('إرسال', 'Send', 'Hantar')}</button>` : `<div class="mut">${T('المحادثة مغلقة. ابدأ رسالة جديدة إن احتجت.', 'Closed. Start a new message if needed.', 'Ditutup.')}</div>`}`;
    box.querySelector('#bk').onclick = () => { s.id = null; mount(box); };
    box.querySelector('#cl').onclick = async () => { try { await rpc('msg_close', { p_id: id, p_closed: d.status === 'open' }); s.id = null; mount(box); } catch { } };
    const sd = box.querySelector('#sd'); if (sd) sd.onclick = async () => { const b = val(box, '#rp').trim(); if (!b) return toast(T('اكتب الرد', 'Write a reply', 'Tulis balasan'), true); try { await rpc('msg_send', { p_thread: id, p_subject: null, p_body: b, p_tenant: null }); thread(box, id); } catch { } };
  }
  async function view(v) { v.innerHTML = `<h2>✉️ ${T('الرسائل', 'Messages', 'Mesej')}</h2><div id="ib"></div>`; st().id = null; await mount(v.querySelector('#ib')); }

  Object.assign(TX.ar, { inbox: 'الرسائل' }); Object.assign(TX.en, { inbox: 'Messages' }); Object.assign(TX.ms, { inbox: 'Mesej' });
  return { view, mount, afterRender, refresh, canUse };
})();
