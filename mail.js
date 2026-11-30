/* الإيميلات الواردة على admin@absir.app (للمدير العام فقط) — تُعرض كنص آمن */
const MAIL = (() => {
  const T = (...a) => PP.T(...a);
  const st = () => (S.mailF || (S.mailF = { f: 'new', id: null }));
  const when = x => { try { return new Date(x).toLocaleString([], { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch { return ''; } };
  const plain = m => m.body_text || String(m.body_html || '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<br\s*\/?>|<\/p>|<\/div>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');
  async function mount(box) {
    const s = st(); if (s.id) return view(box, s.id);
    let rows; try { rows = await rpc('mail_list', { p_status: s.f }); } catch (e) { box.innerHTML = `<div class="card"><div class="warnx">${h(e.message || e)}</div></div>`; return; }
    box.innerHTML = `<div class="row" style="align-items:center"><div style="flex:1" class="row">${[['new', T('الواردة', 'Inbox', 'Peti masuk')], ['archived', T('المؤرشفة', 'Archived', 'Arkib')], ['all', T('الكل', 'All', 'Semua')]].map(([k, v]) => `<button class="btn ${s.f === k ? 'pri' : ''}" data-f="${k}">${v}</button>`).join('')}</div><button class="btn" id="mr">🔄</button></div>
     <div class="mut" style="margin:6px 0" dir="ltr">admin@absir.app</div>
     <div>${rows.length ? rows.map(r => `<div class="card" data-id="${r.id}" style="margin:0 0 8px;padding:10px;cursor:pointer;${r.is_read ? '' : 'border-color:var(--pri)'}"><div class="row" style="justify-content:space-between"><b dir="auto">${h(r.from_name || r.from_addr || '')}</b><span class="mut" style="font-size:12px">${when(r.received_at)}</span></div><div dir="auto" style="${r.is_read ? '' : 'font-weight:700'}">${h(r.subject || T('(بدون عنوان)', '(no subject)', '(tiada tajuk)'))}</div><div class="mut" dir="auto" style="font-size:13px">${h(r.preview || '')}</div></div>`).join('') : `<div class="mut" style="padding:20px;text-align:center">${T('لا توجد رسائل', 'No messages', 'Tiada mesej')}</div>`}</div>`;
    box.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { s.f = b.dataset.f; mount(box); });
    box.querySelectorAll('[data-id]').forEach(c => c.onclick = () => { s.id = c.dataset.id; mount(box); });
    box.querySelector('#mr').onclick = () => mount(box);
  }
  async function view(box, id) {
    const s = st(); let m; try { m = await rpc('mail_get', { p_id: Number(id) }); } catch (e) { s.id = null; return mount(box); }
    if (!m) { s.id = null; return mount(box); }
    const subj = /^re:/i.test(m.subject || '') ? m.subject : 'Re: ' + (m.subject || '');
    box.innerHTML = `<button class="btn" id="bk">← ${T('رجوع', 'Back', 'Kembali')}</button>
     <div class="card" style="margin-top:8px"><div class="row" style="justify-content:space-between"><b dir="auto">${h(m.subject || '')}</b><span class="mut" style="font-size:12px">${when(m.received_at)}</span></div>
      <div class="mut" dir="ltr" style="margin:6px 0">${h(m.from_name || '')} &lt;${h(m.from_addr || '')}&gt; → ${h(m.to_addr || '')}</div>
      <div dir="auto" style="white-space:pre-wrap;word-break:break-word;line-height:1.7">${h(plain(m))}</div>
      <div class="row" style="margin-top:12px"><a class="btn pri" href="mailto:${encodeURIComponent(m.from_addr || '')}?subject=${encodeURIComponent(subj)}">↩️ ${T('رد', 'Reply', 'Balas')}</a><button class="btn" id="ar">${m.is_archived ? T('إلغاء الأرشفة', 'Unarchive', 'Nyahaarkib') : '🗄️ ' + T('أرشفة', 'Archive', 'Arkib')}</button></div></div>`;
    box.querySelector('#bk').onclick = () => { s.id = null; mount(box); };
    box.querySelector('#ar').onclick = async () => { await rpc('mail_set', { p_id: Number(id), p_archived: !m.is_archived }); s.id = null; mount(box); };
  }
  return { mount };
})();
