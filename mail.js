/* الإيميلات الواردة على admin@absir.app (للمدير العام فقط) — تُعرض كنص آمن */
const MAIL = (() => {
  const T = (...a) => PP.T(...a);
  const st = () => (S.mailF || (S.mailF = { f: 'new', id: null }));
  const when = x => { try { return new Date(x).toLocaleString([], { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch { return ''; } };
  const plain = m => m.body_text || String(m.body_html || '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<br\s*\/?>|<\/p>|<\/div>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');
  async function mount(box) {
    const s = st(); if (s.id) return view(box, s.id);
    let rows; try { rows = s.f === 'sent' ? await rpc('mail_sent_list') : await rpc('mail_list', { p_status: s.f }); } catch (e) { box.innerHTML = `<div class="card"><div class="warnx">${h(e.message || e)}</div></div>`; return; }
    const sent = s.f === 'sent';
    box.innerHTML = `<div class="row" style="align-items:center"><div style="flex:1" class="row">${[['new', T('الواردة', 'Inbox', 'Peti masuk')], ['sent', T('المرسلة', 'Sent', 'Dihantar')], ['archived', T('المؤرشفة', 'Archived', 'Arkib')], ['all', T('الكل', 'All', 'Semua')]].map(([k, v]) => `<button class="btn ${s.f === k ? 'pri' : ''}" data-f="${k}">${v}</button>`).join('')}</div><button class="btn pri" id="mn">✏️ ${T('رسالة جديدة', 'New', 'Baharu')}</button><button class="btn" id="mr">🔄</button></div>
     <div class="mut" style="margin:6px 0" dir="ltr">admin@absir.app</div>
     <div>${rows.length ? rows.map(r => sent ? `<div class="card" style="margin:0 0 8px;padding:10px"><div class="row" style="justify-content:space-between"><b dir="ltr">→ ${h(r.to_addr || '')}</b><span class="mut" style="font-size:12px">${when(r.sent_at)}</span></div><div dir="auto">${h(r.subject || '')}</div><div class="mut" dir="auto" style="font-size:13px;white-space:pre-wrap">${h(String(r.body_text || '').slice(0, 160))}</div></div>` : `<div class="card" data-id="${r.id}" style="margin:0 0 8px;padding:10px;cursor:pointer;${r.is_read ? '' : 'border-color:var(--pri)'}"><div class="row" style="justify-content:space-between"><b dir="auto">${h(r.from_name || r.from_addr || '')}</b><span class="mut" style="font-size:12px">${when(r.received_at)}</span></div><div dir="auto" style="${r.is_read ? '' : 'font-weight:700'}">${h(r.subject || T('(بدون عنوان)', '(no subject)', '(tiada tajuk)'))}</div><div class="mut" dir="auto" style="font-size:13px">${h(r.preview || '')}</div></div>`).join('') : `<div class="mut" style="padding:20px;text-align:center">${T('لا توجد رسائل', 'No messages', 'Tiada mesej')}</div>`}</div>`;
    box.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { s.f = b.dataset.f; mount(box); });
    box.querySelectorAll('[data-id]').forEach(c => c.onclick = () => { s.id = c.dataset.id; mount(box); });
    box.querySelector('#mr').onclick = () => mount(box);
    box.querySelector('#mn').onclick = () => compose(box, {});
  }
  async function view(box, id) {
    const s = st(); let m; try { m = await rpc('mail_get', { p_id: Number(id) }); } catch (e) { s.id = null; return mount(box); }
    if (!m) { s.id = null; return mount(box); }
    const subj = /^re:/i.test(m.subject || '') ? m.subject : 'Re: ' + (m.subject || '');
    box.innerHTML = `<button class="btn" id="bk">← ${T('رجوع', 'Back', 'Kembali')}</button>
     <div class="card" style="margin-top:8px"><div class="row" style="justify-content:space-between"><b dir="auto">${h(m.subject || '')}</b><span class="mut" style="font-size:12px">${when(m.received_at)}</span></div>
      <div class="mut" dir="ltr" style="margin:6px 0">${h(m.from_name || '')} &lt;${h(m.from_addr || '')}&gt; → ${h(m.to_addr || '')}</div>
      <div dir="auto" style="white-space:pre-wrap;word-break:break-word;line-height:1.7">${h(plain(m))}</div>
      <div class="row" style="margin-top:12px"><button class="btn pri" id="rp">↩️ ${T('رد', 'Reply', 'Balas')}</button><button class="btn" id="ar">${m.is_archived ? T('إلغاء الأرشفة', 'Unarchive', 'Nyahaarkib') : '🗄️ ' + T('أرشفة', 'Archive', 'Arkib')}</button></div></div>`;
    box.querySelector('#bk').onclick = () => { s.id = null; mount(box); };
    box.querySelector('#rp').onclick = () => compose(box, { to: m.from_addr, subject: subj, reply_to: m.id, back: id, quote: '\n\n--- ' + (m.from_addr || '') + ' ---\n' + plain(m).split('\n').slice(0, 40).map(l => '> ' + l).join('\n') });
    box.querySelector('#ar').onclick = async () => { await rpc('mail_set', { p_id: Number(id), p_archived: !m.is_archived }); s.id = null; mount(box); };
  }
  function compose(box, o) {
    const s = st();
    box.innerHTML = `<button class="btn" id="bk">← ${T('رجوع', 'Back', 'Kembali')}</button>
     <div class="card" style="margin-top:8px"><div class="mut" dir="ltr" style="margin-bottom:6px">From: أبصر &lt;admin@absir.app&gt;</div>
      <label>${T('إلى', 'To', 'Kepada')}</label><input id="mto" dir="ltr" type="email" value="${h(o.to || '')}" style="width:100%">
      <label>${T('العنوان', 'Subject', 'Tajuk')}</label><input id="msb" dir="auto" value="${h(o.subject || '')}" style="width:100%">
      <label>${T('الرسالة', 'Message', 'Mesej')}</label><textarea id="mtx" dir="auto" rows="10" style="width:100%">${h(o.quote || '')}</textarea>
      <div class="row" style="margin-top:10px"><button class="btn pri" id="msd">📤 ${T('إرسال', 'Send', 'Hantar')}</button></div><div id="mer" class="warnx" style="display:none;margin-top:8px"></div></div>`;
    const tx = box.querySelector('#mtx'); tx.focus(); try { tx.setSelectionRange(0, 0); } catch (e) { }
    box.querySelector('#bk').onclick = () => { s.id = o.back || null; mount(box); };
    box.querySelector('#msd').onclick = async ev => {
      const b = ev.currentTarget, er = box.querySelector('#mer'); er.style.display = 'none'; b.disabled = true;
      try {
        const r = await sb.functions.invoke('send_mail', { body: { to: box.querySelector('#mto').value.trim(), subject: box.querySelector('#msb').value.trim(), text: tx.value, reply_to: o.reply_to || null } });
        let msg = r.error && r.error.message; try { if (r.error && r.error.context && r.error.context.json) { const j = await r.error.context.json(); if (j && j.error) msg = j.error; } } catch (e) { }
        if (msg || (r.data && r.data.error)) throw new Error(msg || r.data.error);
        s.id = null; s.f = 'sent'; mount(box);
      } catch (e) { er.textContent = '⚠️ ' + (e.message || e); er.style.display = ''; b.disabled = false; }
    };
  }
  /* عدّاد الرسائل غير المقروءة بجانب التبويب */
  async function badge() {
    const btn = document.querySelector('button[data-tab="mail"]'); if (!btn || S.offline || !navigator.onLine) return;
    let n = 0; try { const q0 = S.quiet; S.quiet = true; try { n = Number(await rpc('mail_unread')) || 0; } finally { S.quiet = q0; } } catch (e) { return; }
    let b = btn.querySelector(':scope > .mbd');
    if (!n) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('span'); b.className = 'bd mbd'; b.style.cssText = 'display:inline-block;margin-inline-start:4px'; btn.appendChild(b); }
    b.textContent = n;
  }
  return { mount, badge };
})();
