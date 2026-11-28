/* العيادات: مواعيد + أوقات متاحة + ملف المريض + زيارات + إعدادات الدوام */
const CL = (() => {
  const T = PP.T;
  const isBarber = () => ((S.ctx && S.ctx.tenant) || {}).business_type === 'barber';
  const isMgr = () => ['owner', 'manager'].includes(S.ctx && S.ctx.role);
  const isDoc = () => isMgr() || (isBarber() && (S.ctx && S.ctx.role) === 'cashier');
  const title = () => isBarber() ? `✂️ ${T('الصالون', 'Salon', 'Salun')}` : `🩺 ${T('العيادة', 'Clinic', 'Klinik')}`;
  const ymd = d => d.toLocaleDateString('en-CA');
  const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
  const st = () => (S.clF || (S.clF = { tab: 'today', day: ymd(new Date()), q: '' }));
  const SL = { booked: ['محجوز', 'Booked', 'Ditempah'], arrived: ['وصل', 'Arrived', 'Tiba'], done: ['تمت', 'Done', 'Selesai'], cancelled: ['ملغي', 'Cancelled', 'Dibatalkan'], no_show: ['لم يحضر', 'No-show', 'Tidak hadir'] };
  const stLabel = s => T(...(SL[s] || [s, s, s]));
  const DAYS = [['الأحد', 'Sun', 'Ahd'], ['الاثنين', 'Mon', 'Isn'], ['الثلاثاء', 'Tue', 'Sel'], ['الأربعاء', 'Wed', 'Rab'], ['الخميس', 'Thu', 'Kha'], ['الجمعة', 'Fri', 'Jum'], ['السبت', 'Sat', 'Sab']];
  const TZS = ['Asia/Hebron', 'Asia/Gaza', 'Asia/Amman', 'Asia/Riyadh', 'Asia/Dubai', 'Africa/Cairo', 'Asia/Baghdad', 'Asia/Beirut', 'Asia/Kuala_Lumpur', 'Europe/Istanbul', 'UTC'];
  const dayName = s => T(...DAYS[new Date(s + 'T12:00:00').getDay()]);
  const link = () => `${location.origin}${location.pathname.replace(/[^/]*$/, '')}portal.html#/${S.ctx.tenant.slug}/`;

  async function view(v) {
    if (S.offline || !navigator.onLine) { v.innerHTML = `<h2>${title()}</h2><div class="card"><div class="warnx">📴 ${T('شاشة العيادة تحتاج اتصالاً بالإنترنت. ستعمل تلقائياً عند عودته.', 'The clinic page needs internet.', 'Halaman klinik perlukan internet.')}</div></div>`; return; }
    const s = st(); if (!isMgr() && s.tab === 'settings') s.tab = 'today';
    v.innerHTML = `<h2>${title()}</h2>
     <div class="row" style="margin-bottom:10px"><button class="auto ${s.tab === 'today' ? 'pri' : ''}" data-tb="today">📅 ${T('المواعيد', 'Appointments', 'Temujanji')}</button><button class="auto ${s.tab === 'pat' ? 'pri' : ''}" data-tb="pat">👥 ${isBarber() ? T('الزبائن', 'Customers', 'Pelanggan') : T('المرضى', 'Patients', 'Pesakit')}</button><button class="auto ${s.tab === 'due' ? 'pri' : ''}" data-tb="due">🔔 ${isBarber() ? T('حان موعدهم', 'Due', 'Tiba masa') : T('مراجعات', 'Follow-ups', 'Susulan')}</button>${isMgr() ? `<button class="auto ${s.tab === 'settings' ? 'pri' : ''}" data-tb="settings">⚙️ ${T('الإعدادات', 'Settings', 'Tetapan')}</button>` : ''}</div><div id="cb"><div class="mut">${t('loading')}</div></div>`;
    v.querySelectorAll('[data-tb]').forEach(b => b.onclick = () => { s.tab = b.dataset.tb; view(v); });
    const box = v.querySelector('#cb');
    try { await ({ today: day, pat: patients, due: dueList, settings: settings }[s.tab] || day)(box, v); } catch (e) { if (!navigator.onLine) { box.innerHTML = `<div class="card"><div class="warnx">📴 ${T('انقطع الإنترنت', 'Connection lost', 'Sambungan terputus')}</div></div>`; return; } box.innerHTML = `<div class="card"><div class="warnx">${T('هذه الشاشة تحتاج تحديث قاعدة البيانات (ملف 50). تواصل مع الدعم.', 'This page needs the database update (file 50).', 'Halaman ini memerlukan kemas kini pangkalan data (fail 50).')}</div><div class="mut" style="font-size:11px;direction:ltr">${h(String((e && e.message) || '').slice(0, 100))}</div></div>`; }
  }

  /* ---------- المواعيد (يوم) ---------- */
  async function day(box, v) {
    const s = st(); await loadParties();
    const rows = await rpc('clinic_appts', { p_from: s.day, p_to: s.day });
    const next = rows.filter(r => r.status === 'booked' || r.status === 'arrived').length;
    box.innerHTML = `<div class="row" style="align-items:center;flex-wrap:nowrap"><button class="auto" id="pv">‹</button><div style="flex:1;text-align:center"><b>${dayName(s.day)} ${h(s.day)}</b>${s.day === ymd(new Date()) ? ` <span class="tag">${T('اليوم', 'Today', 'Hari ini')}</span>` : ''}<div class="mut" style="font-size:13px">${rows.length} ${T('موعد', 'appointments', 'temujanji')} · ${next} ${T('قائم', 'active', 'aktif')}</div></div><button class="auto" id="nx">›</button></div>
     <div class="row" style="margin:8px 0"><button class="auto" id="td">${T('اليوم', 'Today', 'Hari ini')}</button><input type="date" id="dp" value="${s.day}" style="width:auto"><button class="auto pri" id="nb">＋ ${T('موعد', 'Appointment', 'Temujanji')}</button><button class="auto" id="sh">🖨 ${T('كشف المواعيد', 'Appointment sheet', 'Senarai temujanji')}</button></div>
     <div id="al">${rows.map(r => card(r)).join('') || `<div class="card mut">${T('لا توجد مواعيد في هذا اليوم', 'No appointments this day', 'Tiada temujanji hari ini')}</div>`}</div>`;
    box.querySelector('#pv').onclick = () => { s.day = addDays(s.day, -1); view(v); }; box.querySelector('#nx').onclick = () => { s.day = addDays(s.day, 1); view(v); };
    box.querySelector('#td').onclick = () => { s.day = ymd(new Date()); view(v); }; box.querySelector('#dp').onchange = e => { if (e.target.value) { s.day = e.target.value; view(v); } };
    box.querySelector('#nb').onclick = () => bookForm(() => view(v), s.day); box.querySelector('#sh').onclick = () => sheet();
    const byId = id => rows.find(x => x.id === id);
    const setSt = async (id, status) => { try { await rpc('clinic_appt_status', { p_id: id, p_status: status }); view(v); } catch { } };
    box.querySelectorAll('[data-as]').forEach(b => b.onclick = () => setSt(b.dataset.id, b.dataset.as));
    box.querySelectorAll('[data-pf]').forEach(b => b.onclick = () => { const r = byId(b.dataset.pf); if (r.party_id) patientFile(r.party_id, () => view(v)); else toast(T('هذا موعد بلا ملف. سجّله كمريض أولاً', 'No file for this walk-in. Register him as a patient first', 'Tiada fail'), true); });
    box.querySelectorAll('[data-vs]').forEach(b => b.onclick = () => { const r = byId(b.dataset.vs); if (!r.party_id) return toast(T('سجّل المريض أولاً من تبويب المرضى', 'Register the patient first', 'Daftar pesakit dahulu'), true); visitForm({ party_id: r.party_id, name: r.name }, null, r.id, () => view(v)); });
    box.querySelectorAll('[data-wa]').forEach(b => b.onclick = () => { const r = byId(b.dataset.wa); window.open(waLink(r.phone, remind(r)), '_blank', 'noopener'); });
  }
  const remind = r => `🌹 ${T('السلام عليكم', 'Hello', 'Salam')} ${r.name}\n${T('نذكّركم بموعدكم في', 'Reminder of your appointment at', 'Peringatan temujanji di')} *${S.ctx.tenant.name}*\n📅 ${dayName(r.day)} ${r.day}\n🕐 ${r.time}\n${T('للإلغاء أو التعديل يرجى التواصل معنا. نتمنى لكم السلامة.', 'To cancel or change please contact us. Get well soon.', 'Sila hubungi kami untuk batal/ubah.')}`;
  function card(r) {
    const act = r.status === 'booked' || r.status === 'arrived';
    return `<div class="card" style="margin:0 0 8px;padding:10px;${r.status === 'arrived' ? 'border-color:var(--gold)' : ''}${!act ? ';opacity:.7' : ''}"><div class="row" style="flex-wrap:nowrap;align-items:center"><div style="font-size:22px;font-weight:800;min-width:64px" dir="ltr">${h(r.time)}</div><div style="flex:1"><b>${h(r.name)}</b> ${r.source === 'portal' ? `<span class="tag">🔗 ${T('من الرابط', 'online', 'dalam talian')}</span>` : ''}<div class="mut" style="font-size:13px">${r.phone ? `<span dir="ltr">${h(r.phone)}</span>` : ''}${r.reason ? ' · ' + h(r.reason) : ''}${r.party_id ? ` · ${Number(r.visits) ? T('زيارات', 'visits', 'lawatan') + ' ' + r.visits : T('مريض جديد', 'new patient', 'pesakit baru')}` : ` · ${T('بلا ملف', 'no file', 'tiada fail')}`}</div></div><span class="tag ${r.status === 'cancelled' || r.status === 'no_show' ? 'bad' : ''}">${stLabel(r.status)}</span></div>
     <div class="row" style="margin-top:8px">${r.status === 'booked' ? `<button class="auto pri" data-as="arrived" data-id="${r.id}">✔ ${T('وصل', 'Arrived', 'Tiba')}</button>` : ''}${act && isDoc() ? `<button class="auto pri" data-vs="${r.id}">🩺 ${T('زيارة', 'Visit', 'Lawatan')}</button>` : ''}${r.party_id ? `<button class="auto" data-pf="${r.id}">📋 ${T('الملف', 'File', 'Fail')}</button>` : ''}${act && r.phone ? `<button class="auto" data-wa="${r.id}">💬 ${T('تذكير', 'Remind', 'Ingatkan')}</button>` : ''}${r.status === 'booked' ? `<button class="auto" data-as="no_show" data-id="${r.id}">${T('لم يحضر', 'No-show', 'Tidak hadir')}</button>` : ''}${act ? `<button class="auto bad" data-as="cancelled" data-id="${r.id}">${T('إلغاء', 'Cancel', 'Batal')}</button>` : `<button class="auto" data-as="booked" data-id="${r.id}">↩ ${T('إعادة', 'Restore', 'Pulih')}</button>`}</div></div>`;
  }
  /* ---------- كشف المواعيد (طباعة / CSV) ---------- */
  function sheet() {
    const s = st(); const m = modal(`<h2>🖨 ${T('كشف المواعيد', 'Appointment sheet', 'Senarai temujanji')}</h2><div class="row"><div><label>${T('من', 'From', 'Dari')}</label><input type="date" id="f" value="${s.day}"></div><div><label>${T('إلى', 'To', 'Hingga')}</label><input type="date" id="t" value="${s.day}"></div></div>
     <div class="row" style="margin-top:12px"><button class="pri" id="pr">🖨 ${t('print')}</button><button id="cs">⬇ CSV</button><button id="cx">${t('close')}</button></div>`);
    const get = async () => { const r = await rpc('clinic_appts', { p_from: val(m, '#f'), p_to: val(m, '#t') }); return r.filter(x => x.status !== 'cancelled'); };
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#cs').onclick = async () => { try { const r = await get(); downloadCSV('appointments', [[T('التاريخ', 'Date', 'Tarikh'), T('الوقت', 'Time', 'Masa'), t('name'), t('phone'), T('السبب', 'Reason', 'Sebab'), T('الحالة', 'Status', 'Status')], ...r.map(x => [x.day, x.time, x.name, x.phone || '', x.reason || '', stLabel(x.status)])]); } catch { } };
    m.querySelector('#pr').onclick = async () => { try { const r = await get(); const w = window.open('', '_blank'); if (!w) return toast(T('اسمح بالنوافذ المنبثقة للطباعة', 'Allow pop-ups to print', 'Benarkan pop-up'), true);
      w.document.write(`<html dir="rtl"><head><meta charset="utf-8"><title>${h(S.ctx.tenant.name)}</title><style>body{font-family:Tahoma,Arial;padding:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #444;padding:6px 8px;text-align:right}h2{margin:0 0 4px}</style></head><body><h2>${h(S.ctx.tenant.name)} — ${T('كشف المواعيد', 'Appointments', 'Temujanji')}</h2><div>${h(val(m, '#f'))} → ${h(val(m, '#t'))}</div><br><table><tr><th>${T('التاريخ', 'Date', 'Tarikh')}</th><th>${T('الوقت', 'Time', 'Masa')}</th><th>${t('name')}</th><th>${t('phone')}</th><th>${T('السبب', 'Reason', 'Sebab')}</th><th>${T('الحالة', 'Status', 'Status')}</th></tr>${r.map(x => `<tr><td>${h(x.day)}</td><td>${h(x.time)}</td><td>${h(x.name)}</td><td dir="ltr">${h(x.phone || '')}</td><td>${h(x.reason || '')}</td><td>${stLabel(x.status)}</td></tr>`).join('')}</table></body></html>`); w.document.close(); w.focus(); setTimeout(() => w.print(), 300); } catch { } };
  }
  /* ---------- حجز موعد ---------- */
  function bookForm(done, day0, party) {
    const cust = (S.parties || []).filter(p => p.is_customer); let slot = null;
    const m = modal(`<h2>＋ ${T('موعد جديد', 'New appointment', 'Temujanji baharu')}</h2>
     <label>${T('المريض', 'Patient', 'Pesakit')}</label><select id="pp"><option value="">— ${T('مريض جديد / بدون ملف', 'New / walk-in', 'Baharu')} —</option>${cust.map(p => `<option value="${p.party_id}" ${party === p.party_id ? 'selected' : ''}>${h(p.name)}${p.phone ? ' - ' + h(p.phone) : ''}</option>`).join('')}</select>
     <div id="nw" class="row"><div><label>${t('name')}</label><input id="nm"></div><div><label>${t('phone')}</label><input id="ph" dir="ltr" inputmode="tel"></div></div>
     <label id="rg" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="rgc" checked style="width:auto;min-height:0"> ${T('سجّله كمريض في الملفات', 'Register as a patient', 'Daftar sebagai pesakit')}</label>
     <label>${T('اليوم', 'Day', 'Hari')}</label><input type="date" id="dd" value="${day0 || ymd(new Date())}">
     <label>${T('الأوقات المتاحة', 'Available times', 'Masa kosong')}</label><div id="sl" class="chips"><span class="mut">${t('loading')}</span></div>
     ${isDoc() ? `<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="fc" style="width:auto;min-height:0"> ${T('حجز خارج الدوام (بوقت أكتبه)', 'Outside hours (custom time)', 'Luar waktu')}</label><div id="cu" style="display:none"><input type="time" id="ct"></div>` : ''}
     <label>${T('سبب الزيارة', 'Reason', 'Sebab')}</label><input id="rs">
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    const sync = () => { const has = !!val(m, '#pp'); m.querySelector('#nw').style.display = has ? 'none' : ''; m.querySelector('#rg').style.display = has ? 'none' : ''; }; m.querySelector('#pp').onchange = sync; sync();
    const loadSlots = async () => { slot = null; const box = m.querySelector('#sl'); box.innerHTML = `<span class="mut">${t('loading')}</span>`; try { const r = await rpc('clinic_slots', { p_date: val(m, '#dd') }); box.innerHTML = r.length ? r.map(x => `<button type="button" class="chip" data-t="${h(x.t)}">${h(x.label)}</button>`).join('') : `<span class="mut">${T('لا توجد أوقات متاحة في هذا اليوم (راجع الإعدادات)', 'No free times this day (check settings)', 'Tiada masa kosong')}</span>`; box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { slot = b.dataset.t; box.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === b)); }); } catch { box.innerHTML = ''; } };
    m.querySelector('#dd').onchange = loadSlots; loadSlots();
    const fc = m.querySelector('#fc'); if (fc) fc.onchange = () => { m.querySelector('#cu').style.display = fc.checked ? '' : 'none'; };
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => {
      let pid = val(m, '#pp') || null, name = val(m, '#nm').trim(), phone = val(m, '#ph').trim(); let starts = slot, force = false;
      if (fc && fc.checked) { const tm = val(m, '#ct'); if (!tm) return toast(T('اكتب الوقت', 'Enter the time', 'Masukkan masa'), true); starts = new Date(val(m, '#dd') + 'T' + tm).toISOString(); force = true; }
      if (!starts) return toast(T('اختر وقتاً', 'Pick a time', 'Pilih masa'), true);
      if (!pid && !name) return toast(T('اكتب اسم المريض', 'Enter the patient name', 'Masukkan nama'), true);
      try {
        if (!pid && m.querySelector('#rgc').checked) { pid = await rpc('create_party', { p_name: name, p_phone: phone || null, p_is_customer: true, p_is_supplier: false, p_is_employee: false, p_credit_limit: 0, p_opening: 0, p_notes: null }); S.parties = null; }
        await rpc('clinic_book', { p_party: pid, p_name: pid ? null : name, p_phone: phone || null, p_starts: starts, p_duration: null, p_reason: val(m, '#rs').trim() || null, p_force: force });
        m.remove(); toast('✓'); done();
      } catch { }
    };
  }
  /* ---------- المرضى ---------- */
  async function patients(box, v) {
    const s = st(); await loadParties(true);
    const draw = () => {
      const q = (s.q || '').toLowerCase(); const list = S.parties.filter(p => p.is_customer && (!q || p.name.toLowerCase().includes(q) || (p.phone || '').includes(q))).slice(0, 150);
      box.querySelector('#pl').innerHTML = list.map(p => `<div class="card" data-p="${p.party_id}" style="margin:0 0 8px;padding:10px;cursor:pointer"><div class="row" style="flex-wrap:nowrap;justify-content:space-between"><div><b>${h(p.name)}</b> <small class="mut">#${p.party_no}</small><div class="mut" style="font-size:13px" dir="ltr">${h(p.phone || '')}</div></div>${Number(p.balance) > 0 ? `<span class="tag bad">${T('عليه', 'owes', 'hutang')} ${money(p.balance)}</span>` : ''}</div></div>`).join('') || `<div class="card mut">${t('none')}</div>`;
      box.querySelectorAll('[data-p]').forEach(c => c.onclick = () => patientFile(c.dataset.p, () => view(v)));
    };
    box.innerHTML = `<div class="row"><input id="pq" placeholder="${t('search')}" value="${h(s.q || '')}"><button class="auto pri" id="np">＋ ${T('مريض', 'Patient', 'Pesakit')}</button></div><div id="pl" style="margin-top:10px"></div>`;
    box.querySelector('#pq').oninput = e => { s.q = e.target.value; draw(); };
    box.querySelector('#np').onclick = () => PP.quickParty(['customer'], id => patientFile(id, () => view(v))); draw();
  }
  /* ---------- ملف المريض ---------- */
  async function patientFile(pid, done) {
    let d; try { d = await rpc('clinic_patient', { p_party: pid }); } catch { return; }
    const p = d.party, i = d.info || {}; const doc = isDoc(); const med = !isBarber() && isMgr();
    const age = i.birth_date ? Math.floor((Date.now() - new Date(i.birth_date).getTime()) / 31557600000) : null;
    const m = modal(`<h2>👤 ${h(p.name)} <small class="mut">#${p.party_no}</small></h2>
     <div class="mut" dir="ltr">${h(p.phone || '')}</div>
     ${Number(d.balance) > 0 ? `<div class="card" style="padding:8px;border-color:#c0392b"><b class="bad">${T('عليه', 'Owes', 'Hutang')}: ${money(d.balance)} ${h(cur())}</b></div>` : ''}
     ${med ? `<div class="card" style="padding:10px;margin:8px 0">${i.allergies ? `<div class="bad"><b>⚠ ${T('حساسية', 'Allergies', 'Alahan')}:</b> ${h(i.allergies)}</div>` : ''}${i.chronic ? `<div><b>${T('أمراض مزمنة', 'Chronic', 'Kronik')}:</b> ${h(i.chronic)}</div>` : ''}<div class="mut" style="font-size:13px">${age !== null ? age + ' ' + T('سنة', 'y', 'thn') + ' · ' : ''}${i.gender ? (i.gender === 'm' ? T('ذكر', 'Male', 'Lelaki') : T('أنثى', 'Female', 'Perempuan')) + ' · ' : ''}${i.blood ? h(i.blood) + ' · ' : ''}${i.notes ? h(i.notes) : ''}</div></div>` : ''}
     <div class="row"><button class="auto pri" id="bk">📅 ${T('موعد', 'Appointment', 'Temujanji')}</button>${doc ? `<button class="auto pri" id="nv">${isBarber() ? '✂️ ' + T('خدمة جديدة', 'New service', 'Perkhidmatan baharu') : '🩺 ' + T('زيارة جديدة', 'New visit', 'Lawatan baharu')}</button>` : ''}${med ? `<button class="auto" id="ed">✏️ ${T('ملف المريض', 'Edit file', 'Sunting fail')}</button>` : ''}<button class="auto" id="pl">🔗 ${T('رابط المريض', 'Patient link', 'Pautan pesakit')}</button>${Number(d.balance) > 0 ? `<button class="auto" id="co">${t('collect')}</button>` : ''}</div>
     ${(d.appts || []).length ? `<h3 style="margin:12px 0 4px">📅 ${T('المواعيد', 'Appointments', 'Temujanji')}</h3>${d.appts.slice(0, 6).map(a => `<div class="mut">${h(a.day)} ${h(a.time)} · ${stLabel(a.status)}${a.reason ? ' · ' + h(a.reason) : ''}</div>`).join('')}` : ''}
     ${doc ? `<h3 style="margin:12px 0 4px">🩺 ${T('الزيارات', 'Visits', 'Lawatan')} (${(d.visits || []).length})</h3>${(d.visits || []).map(x => `<div class="card" style="padding:8px;margin:0 0 8px;${x.status === 'void' ? 'opacity:.55' : ''}"><div class="row" style="flex-wrap:nowrap;justify-content:space-between"><b>${h(x.visit_date)} <small class="mut">#${x.visit_no}</small></b>${x.status === 'void' ? `<span class="tag bad">${T('ملغاة', 'Void', 'Batal')}</span>` : Number(x.fee) > 0 ? `<span class="tag">${money(x.fee)}</span>` : ''}</div>
       ${x.complaint ? `<div><b>${T('الشكوى', 'Complaint', 'Aduan')}:</b> ${h(x.complaint)}</div>` : ''}${x.diagnosis ? `<div><b>${T('التشخيص', 'Diagnosis', 'Diagnosis')}:</b> ${h(x.diagnosis)}</div>` : ''}${x.treatment ? `<div><b>${T('العلاج', 'Treatment', 'Rawatan')}:</b> ${h(x.treatment)}</div>` : ''}${x.prescription ? `<div><b>℞</b> ${h(x.prescription)}</div>` : ''}${x.notes ? `<div class="mut">📝 ${h(x.notes)}</div>` : ''}${x.follow_up ? `<div class="mut">🔁 ${T('مراجعة', 'Follow-up', 'Susulan')}: ${h(x.follow_up)}</div>` : ''}${x.void_reason ? `<div class="bad">${h(x.void_reason)}</div>` : ''}
       ${x.status === 'done' ? `<div class="row" style="margin-top:6px"><button class="auto" data-ev="${x.id}" style="display:${isMgr() ? '' : 'none'}">✏️</button>${isBarber() ? '' : `<button class="auto" data-rx="${x.id}">🖨 ℞</button>`}${isMgr() ? `<button class="auto bad" data-vv="${x.id}">${T('إلغاء', 'Void', 'Batal')}</button>` : ''}</div>` : ''}</div>`).join('') || `<div class="mut">${t('none')}</div>`}` : ''}
     <button id="cx" style="margin-top:10px">${t('close')}</button>`);
    const again = () => { m.remove(); patientFile(pid, done); };
    m.querySelector('#cx').onclick = () => { m.remove(); if (done) done(); };
    m.querySelector('#bk').onclick = () => { m.remove(); bookForm(() => { if (done) done(); }, null, pid); };
    const nv = m.querySelector('#nv'); if (nv) nv.onclick = () => visitForm({ party_id: pid, name: p.name }, null, null, again);
    const ed = m.querySelector('#ed'); if (ed) ed.onclick = () => infoForm(pid, i, again);
    m.querySelector('#pl').onclick = () => portalForm({ party_id: pid, party_no: p.party_no, name: p.name, phone: p.phone });
    const co = m.querySelector('#co'); if (co) co.onclick = () => { m.remove(); collectForm({ party_id: pid, name: p.name, balance: Number(d.balance) }); };
    m.querySelectorAll('[data-ev]').forEach(b => b.onclick = () => visitForm({ party_id: pid, name: p.name }, (d.visits || []).find(x => x.id === b.dataset.ev), null, again));
    m.querySelectorAll('[data-rx]').forEach(b => b.onclick = () => printRx(p, (d.visits || []).find(x => x.id === b.dataset.rx)));
    m.querySelectorAll('[data-vv]').forEach(b => b.onclick = async () => { const why = prompt(T('سبب إلغاء الزيارة؟', 'Reason for voiding?', 'Sebab batal?')); if (!why) return; try { await rpc('clinic_visit_void', { p_id: b.dataset.vv, p_reason: why }); toast('✓'); S.parties = null; again(); } catch { } });
  }
  function infoForm(pid, i, done) {
    const m = modal(`<h2>✏️ ${T('ملف المريض', 'Patient file', 'Fail pesakit')}</h2>
     <div class="row"><div><label>${T('تاريخ الميلاد', 'Birth date', 'Tarikh lahir')}</label><input type="date" id="bd" value="${h(i.birth_date || '')}"></div><div><label>${T('الجنس', 'Gender', 'Jantina')}</label><select id="gd"><option value="">—</option><option value="m" ${i.gender === 'm' ? 'selected' : ''}>${T('ذكر', 'Male', 'Lelaki')}</option><option value="f" ${i.gender === 'f' ? 'selected' : ''}>${T('أنثى', 'Female', 'Perempuan')}</option></select></div><div><label>${T('فصيلة الدم', 'Blood', 'Darah')}</label><input id="bl" value="${h(i.blood || '')}" style="width:90px" dir="ltr"></div></div>
     <label>⚠ ${T('الحساسية', 'Allergies', 'Alahan')}</label><input id="al" value="${h(i.allergies || '')}"><label>${T('أمراض مزمنة', 'Chronic conditions', 'Penyakit kronik')}</label><input id="ch" value="${h(i.chronic || '')}">
     <label>${t('note')}</label><textarea id="nt" rows="3">${h(i.notes || '')}</textarea>
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { try { await rpc('clinic_patient_save', { p_party: pid, p_birth: val(m, '#bd') || null, p_gender: val(m, '#gd') || null, p_blood: val(m, '#bl'), p_allergies: val(m, '#al'), p_chronic: val(m, '#ch'), p_notes: val(m, '#nt') }); m.remove(); toast('✓'); done(); } catch { } };
  }
  /* ---------- زيارة ---------- */
  async function visitForm(p, x, apptId, done) {
    if (isBarber()) return barberVisit(p, x, apptId, done);
    await loadAccounts(); const edit = !!x; x = x || {};
    const m = modal(`<h2>🩺 ${edit ? T('تعديل زيارة', 'Edit visit', 'Sunting lawatan') : T('زيارة جديدة', 'New visit', 'Lawatan baharu')}: ${h(p.name)}</h2>
     <div class="row"><div><label>${T('التاريخ', 'Date', 'Tarikh')}</label><input type="date" id="vd" value="${h(x.visit_date || ymd(new Date()))}"></div><div><label>${T('موعد المراجعة', 'Follow-up date', 'Tarikh susulan')}</label><input type="date" id="fu" value="${h(x.follow_up || '')}"></div></div>
     <label>${T('الشكوى', 'Complaint', 'Aduan')}</label><textarea id="cp" rows="2">${h(x.complaint || '')}</textarea>
     <label>${T('التشخيص', 'Diagnosis', 'Diagnosis')}</label><textarea id="dg" rows="2">${h(x.diagnosis || '')}</textarea>
     <label>${T('العلاج / الإجراء', 'Treatment', 'Rawatan')}</label><textarea id="tr" rows="2">${h(x.treatment || '')}</textarea>
     <label>℞ ${T('الوصفة الطبية', 'Prescription', 'Preskripsi')}</label><textarea id="rx" rows="3">${h(x.prescription || '')}</textarea>
     <label>📝 ${T('ملاحظات داخلية (لا تظهر للمريض)', 'Private notes (hidden from patient)', 'Nota peribadi')}</label><textarea id="nt" rows="2">${h(x.notes || '')}</textarea>
     ${edit ? `<div class="mut" style="margin-top:6px">${T('الكشفية لا تُعدَّل بعد الحفظ. للتصحيح ألغِ الزيارة وسجّلها من جديد.', 'The fee cannot be edited after saving. Void and re-enter to correct.', 'Yuran tidak boleh diubah.')}</div>` : `<div class="row"><div><label>${T('الكشفية', 'Fee', 'Yuran')}</label><input type="number" min="0" step="any" id="fe" inputmode="decimal"></div><div><label>${T('المدفوع الآن', 'Paid now', 'Dibayar')}</label><input type="number" min="0" step="any" id="pd" inputmode="decimal"></div></div>
     <div id="ac" style="display:none"><label>${t('pay_method')}</label><select id="pa">${S.accounts.map(a => `<option value="${a.id}">${h(a.name)}</option>`).join('')}</select></div><div class="mut" id="rm"></div>`}
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    if (!edit) { const upd = () => { const f = Number(val(m, '#fe')) || 0, pd = Number(val(m, '#pd')) || 0; m.querySelector('#ac').style.display = pd > 0 ? '' : 'none'; m.querySelector('#rm').innerHTML = f > pd ? `${T('يبقى دين على المريض', 'Remains as patient debt', 'Baki hutang')}: <b class="bad">${money(f - pd)}</b>` : ''; }; m.querySelector('#fe').oninput = upd; m.querySelector('#pd').oninput = upd; }
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => {
      const fee = edit ? 0 : Number(val(m, '#fe')) || 0, paid = edit ? 0 : Number(val(m, '#pd')) || 0;
      if (paid > fee) return toast(T('المدفوع يزيد عن الكشفية', 'Paid exceeds the fee', 'Bayaran melebihi yuran'), true);
      try { await rpc('clinic_visit_save', { p_id: x.id || null, p_party: p.party_id, p_date: val(m, '#vd'), p_complaint: val(m, '#cp'), p_diagnosis: val(m, '#dg'), p_treatment: val(m, '#tr'), p_prescription: val(m, '#rx'), p_notes: val(m, '#nt'), p_follow_up: val(m, '#fu') || null, p_fee: fee, p_paid: paid, p_account: paid > 0 ? val(m, '#pa') : null, p_appt: apptId || null }); m.remove(); toast('✓'); S.parties = null; if (done) done(); } catch { }
    };
  }
  function printRx(p, x) {
    const w = window.open('', '_blank'); if (!w) return toast(T('اسمح بالنوافذ المنبثقة للطباعة', 'Allow pop-ups to print', 'Benarkan pop-up'), true);
    w.document.write(`<html dir="rtl"><head><meta charset="utf-8"><title>℞</title><style>body{font-family:Tahoma,Arial;padding:30px;max-width:640px;margin:auto}h2{margin:0}hr{margin:14px 0}.rx{font-size:20px;white-space:pre-wrap;min-height:160px}</style></head><body><h2>${h(S.ctx.tenant.name)}</h2><div>${h(x.visit_date)}</div><hr><div><b>${T('المريض', 'Patient', 'Pesakit')}:</b> ${h(p.name)}</div>${x.diagnosis ? `<div><b>${T('التشخيص', 'Diagnosis', 'Diagnosis')}:</b> ${h(x.diagnosis)}</div>` : ''}<hr><div class="rx">℞\n${h(x.prescription || '')}</div>${x.follow_up ? `<hr><div>${T('موعد المراجعة', 'Follow-up', 'Susulan')}: ${h(x.follow_up)}</div>` : ''}</body></html>`);
    w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
  }

  /* ---------- الحلاق: خدمة + دفع + موعد الحلاقة القادمة ---------- */
  async function barberVisit(p, x, apptId, done) {
    await loadAccounts(); const edit = !!x; x = x || {};
    let svc = []; try { svc = await rpc('clinic_services_get'); } catch { }
    const chosen = new Set();
    const m = modal(`<h2>✂️ ${edit ? T('تعديل خدمة', 'Edit service', 'Sunting') : T('خدمة جديدة', 'New service', 'Perkhidmatan baharu')}: ${h(p.name)}</h2>
     ${edit ? '' : `<div class="chips" style="flex-wrap:wrap;overflow:visible">${svc.map((v, k) => `<button type="button" class="chip" data-sv="${k}">${h(v.name)} · ${money(v.price)}</button>`).join('') || `<span class="mut">${T('أضف خدماتك وأسعارها من الإعدادات لتسجّلها بضغطة', 'Add services and prices in Settings', 'Tambah perkhidmatan dalam Tetapan')}</span>`}</div>`}
     <label>${T('الخدمة', 'Service', 'Perkhidmatan')}</label><input id="tr" value="${h(x.treatment || '')}" maxlength="200">
     ${edit ? `<div class="mut" style="margin-top:6px">${T('المبلغ لا يُعدَّل بعد الحفظ. للتصحيح ألغِ الخدمة وسجّلها من جديد.', 'The amount cannot be edited. Void and re-enter.', 'Jumlah tidak boleh diubah.')}</div>` : `<div class="row"><div><label>${T('المبلغ', 'Amount', 'Jumlah')}</label><input type="number" min="0" step="any" id="fe" inputmode="decimal"></div><div><label>${T('المدفوع', 'Paid', 'Dibayar')}</label><input type="number" min="0" step="any" id="pd" inputmode="decimal"></div></div>
     <div id="ac" style="display:none"><label>${t('pay_method')}</label><select id="pa">${S.accounts.map(a => `<option value="${a.id}">${h(a.name)}</option>`).join('')}</select></div><div class="mut" id="rm"></div>`}
     <label>${T('موعد الحلاقة القادمة', 'Next visit', 'Lawatan seterusnya')}</label><div class="chips" style="flex-wrap:wrap;overflow:visible">${[[14, T('أسبوعان', '2 weeks', '2 minggu')], [21, T('3 أسابيع', '3 weeks', '3 minggu')], [28, T('4 أسابيع', '4 weeks', '4 minggu')], [42, T('6 أسابيع', '6 weeks', '6 minggu')], [0, T('بدون', 'None', 'Tiada')]].map(([d, n]) => `<button type="button" class="chip" data-nx="${d}">${n}</button>`).join('')}</div>
     <input type="date" id="fu" value="${h(x.follow_up || '')}" style="margin-top:6px"><div class="mut" style="font-size:12px">${T('سنذكّرك بالواتساب بمن حان موعده من تبويب «حان موعدهم».', 'You will see who is due in the “Due” tab.', 'Lihat dalam tab “Tiba masa”.')}</div>
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    const upd = () => { if (edit) return; const f = Number(val(m, '#fe')) || 0, pd = Number(val(m, '#pd')) || 0; m.querySelector('#ac').style.display = pd > 0 ? '' : 'none'; m.querySelector('#rm').innerHTML = f > pd ? `${T('يبقى دين', 'Remains as debt', 'Baki hutang')}: <b class="bad">${money(f - pd)}</b>` : ''; };
    if (!edit) { m.querySelector('#fe').oninput = () => { m.querySelector('#pd').value = m.querySelector('#fe').value; upd(); }; m.querySelector('#pd').oninput = upd; }
    m.querySelectorAll('[data-sv]').forEach(b => b.onclick = () => { const k = Number(b.dataset.sv); if (chosen.has(k)) chosen.delete(k); else chosen.add(k); b.classList.toggle('on', chosen.has(k));
      const sel = [...chosen].map(i => svc[i]); m.querySelector('#tr').value = sel.map(v => v.name).join(' + '); const tot = sel.reduce((a, v) => a + Number(v.price), 0); m.querySelector('#fe').value = tot || ''; m.querySelector('#pd').value = tot || ''; upd(); });
    m.querySelectorAll('[data-nx]').forEach(b => b.onclick = () => { const d = Number(b.dataset.nx); m.querySelectorAll('[data-nx]').forEach(c => c.classList.toggle('on', c === b)); const f = m.querySelector('#fu'); if (!d) f.value = ''; else { const dt = new Date(); dt.setDate(dt.getDate() + d); f.value = ymd(dt); } });
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => {
      const fee = edit ? 0 : Number(val(m, '#fe')) || 0, paid = edit ? 0 : Number(val(m, '#pd')) || 0;
      if (!val(m, '#tr').trim()) return toast(T('اكتب الخدمة', 'Enter the service', 'Masukkan perkhidmatan'), true);
      if (paid > fee) return toast(T('المدفوع يزيد عن المبلغ', 'Paid exceeds the amount', 'Bayaran melebihi jumlah'), true);
      try { await rpc('clinic_visit_save', { p_id: x.id || null, p_party: p.party_id, p_date: x.visit_date || ymd(new Date()), p_complaint: '', p_diagnosis: '', p_treatment: val(m, '#tr').trim(), p_prescription: '', p_notes: x.notes || '', p_follow_up: val(m, '#fu') || null, p_fee: fee, p_paid: paid, p_account: paid > 0 ? val(m, '#pa') : null, p_appt: apptId || null });
        m.remove(); toast('✓'); S.parties = null; if (done) done(); } catch { }
    };
  }
  /* ---------- حان موعدهم (تذكير بالواتساب) ---------- */
  async function dueList(box, v) {
    const s = st(); const from = addDays(ymd(new Date()), -30), to = addDays(ymd(new Date()), s.dueTo || 14);
    const rows = await rpc('clinic_due', { p_from: from, p_to: to }); const today = ymd(new Date());
    const msg = r => isBarber()
      ? `✂️ ${T('السلام عليكم', 'Hello', 'Salam')} ${r.name}\n${T('حان موعد حلاقتك القادمة في', 'It is time for your next haircut at', 'Tiba masa untuk gunting rambut di')} *${S.ctx.tenant.name}*\n${T('احجز دورك من رابطك:', 'Book your turn here:', 'Tempah di sini:')} ${link()}${r.party_no}`
      : `🌹 ${T('السلام عليكم', 'Hello', 'Salam')} ${r.name}\n${T('نذكّركم بموعد المراجعة في', 'Reminder of your follow-up at', 'Peringatan susulan di')} *${S.ctx.tenant.name}*\n${T('يمكنكم الحجز من رابطكم:', 'Book here:', 'Tempah di sini:')} ${link()}${r.party_no}`;
    box.innerHTML = `<div class="row" style="align-items:center"><div class="mut" style="flex:1">${rows.length} ${T('بانتظار التذكير', 'to remind', 'untuk diingatkan')}</div><select id="dt" style="width:auto">${[7, 14, 30].map(n => `<option value="${n}" ${n === (s.dueTo || 14) ? 'selected' : ''}>${T('حتى', 'Next', 'Hingga')} ${n} ${T('يوم', 'days', 'hari')}</option>`).join('')}</select></div>
     ${rows.map((r, k) => `<div class="card" style="margin:8px 0;padding:10px"><div class="row" style="flex-wrap:nowrap;justify-content:space-between;align-items:center"><div><b>${h(r.name)}</b><div class="mut" style="font-size:13px"><span dir="ltr">${h(r.phone || '')}</span> · ${T('آخر مرة', 'last', 'terakhir')} ${h(r.last_visit)}</div></div><span class="tag ${r.due < today ? 'bad' : ''}">${r.due < today ? T('متأخر', 'overdue', 'lewat') + ' · ' : ''}${h(r.due)}</span></div>
       <div class="row" style="margin-top:6px">${r.phone ? `<button class="auto pri" data-w="${k}">💬 ${T('ذكّره بالواتساب', 'Remind on WhatsApp', 'Ingatkan')}</button>` : ''}<button class="auto" data-b="${k}">📅 ${T('احجز له', 'Book', 'Tempah')}</button></div></div>`).join('') || `<div class="card mut">${T('لا أحد بانتظار التذكير 🎉', 'Nobody is due 🎉', 'Tiada 🎉')}</div>`}`;
    box.querySelector('#dt').onchange = e => { s.dueTo = Number(e.target.value); view(v); };
    box.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const r = rows[+b.dataset.w]; window.open(waLink(r.phone, msg(r)), '_blank', 'noopener'); });
    box.querySelectorAll('[data-b]').forEach(b => b.onclick = async () => { await loadParties(); bookForm(() => view(v), null, rows[+b.dataset.b].party_id); });
  }
  /* ---------- الإعدادات ---------- */
  async function settings(box, v) {
    const c = await rpc('clinic_settings_get'); const byDay = d => (c.hours || []).filter(x => Number(x.d) === d);
    box.innerHTML = `<div class="card"><h3 style="margin-top:0">🕘 ${T('أوقات الدوام', 'Working hours', 'Waktu bekerja')}</h3>
      ${DAYS.map((n, d) => { const a = byDay(d); const p1 = a[0] || {}, p2 = a[1] || {}; return `<div class="row" style="flex-wrap:nowrap;align-items:center;margin-top:6px" data-d="${d}"><label style="min-width:70px;margin:0;display:flex;gap:6px;align-items:center"><input type="checkbox" data-on style="width:auto;min-height:0" ${a.length ? 'checked' : ''}> ${T(...n)}</label><input type="time" data-f1 value="${h(p1.from || '09:00')}"><input type="time" data-t1 value="${h(p1.to || '14:00')}"><span class="mut">+</span><input type="time" data-f2 value="${h(p2.from || '')}"><input type="time" data-t2 value="${h(p2.to || '')}"></div>`; }).join('')}
      <div class="mut" style="font-size:12px;margin-top:6px">${T('الفترة الثانية اختيارية (بعد الاستراحة).', 'The second period is optional (after a break).', 'Tempoh kedua pilihan.')}</div></div>
     <div class="card"><div class="row"><div><label>${T('مدة الموعد (دقيقة)', 'Slot length (min)', 'Tempoh (min)')}</label><select id="sm">${[10, 15, 20, 30, 45, 60].map(n => `<option ${n === Number(c.slot_min) ? 'selected' : ''}>${n}</option>`).join('')}</select></div><div><label>${T('الحجز حتى (يوم)', 'Book up to (days)', 'Tempah hingga (hari)')}</label><input type="number" id="da" min="1" max="365" value="${Number(c.days_ahead)}" style="width:90px"></div><div><label>${T('المنطقة الزمنية', 'Time zone', 'Zon masa')}</label><select id="tz">${TZS.map(z => `<option ${z === c.tz ? 'selected' : ''}>${z}</option>`).join('')}</select></div></div>
      <label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="pb" style="width:auto;min-height:0" ${c.portal_booking ? 'checked' : ''}> 🔗 ${T('السماح للمريض بالحجز من رابطه الخاص', 'Let patients book from their link', 'Benarkan tempahan dari pautan')}</label>
      <label>${T('أيام الإجازة (تواريخ)', 'Closed dates', 'Tarikh cuti')}</label><div id="cd" class="chips">${(c.closed_dates || []).map(x => `<button type="button" class="chip on" data-cd="${h(x)}">${h(x)} ✕</button>`).join('')}</div><div class="row"><input type="date" id="nd" style="width:auto"><button class="auto" id="ad">＋ ${T('إجازة', 'Add', 'Tambah')}</button></div></div>
     <div class="card mut" style="font-size:13px">${T('رابط المريض: افتح ملف أي مريض ← «رابط المريض» لتحديد كلمة السر وإرسال الرابط له بالواتساب. يدخل برقم جواله وكلمة السر التي تحددها.', 'Patient link: open a patient file → “Patient link” to set the password and send it by WhatsApp. He signs in with his phone number and that password.', 'Pautan pesakit: buka fail pesakit → “Pautan pesakit”.')}</div>
     ${isBarber() ? `<div class="card"><h3 style="margin-top:0">✂️ ${T('الخدمات والأسعار', 'Services & prices', 'Perkhidmatan & harga')}</h3><div id="sl"></div><button class="auto" id="as">＋ ${T('خدمة', 'Service', 'Perkhidmatan')}</button></div>` : ''}
     <button class="pri" id="sv" style="width:100%">${t('save')}</button>`;
    let svcs = []; if (isBarber()) { try { svcs = await rpc('clinic_services_get'); } catch { } const dr = () => { box.querySelector('#sl').innerHTML = svcs.map((x, k) => `<div class="row" style="flex-wrap:nowrap;margin-top:6px"><input data-sn="${k}" value="${h(x.name)}" placeholder="${T('الخدمة', 'Service', 'Perkhidmatan')}" maxlength="40"><input data-sp="${k}" type="number" min="0" step="any" value="${x.price}" style="width:90px" inputmode="decimal"><button class="auto bad" data-sd="${k}">✕</button></div>`).join('');
      box.querySelectorAll('[data-sn]').forEach(e => e.oninput = () => { svcs[+e.dataset.sn].name = e.value; }); box.querySelectorAll('[data-sp]').forEach(e => e.oninput = () => { svcs[+e.dataset.sp].price = Number(e.value) || 0; }); box.querySelectorAll('[data-sd]').forEach(e => e.onclick = () => { svcs.splice(+e.dataset.sd, 1); dr(); }); };
      box.querySelector('#as').onclick = () => { svcs.push({ name: '', price: 0 }); dr(); }; dr(); }
    let closed = [...(c.closed_dates || [])];
    const drawC = () => { const b = box.querySelector('#cd'); b.innerHTML = closed.map(x => `<button type="button" class="chip on" data-cd="${h(x)}">${h(x)} ✕</button>`).join(''); b.querySelectorAll('[data-cd]').forEach(e => e.onclick = () => { closed = closed.filter(y => y !== e.dataset.cd); drawC(); }); }; drawC();
    box.querySelector('#ad').onclick = () => { const d = val(box, '#nd'); if (d && !closed.includes(d)) { closed.push(d); closed.sort(); drawC(); } };
    box.querySelector('#sv').onclick = async () => {
      const hours = []; box.querySelectorAll('[data-d]').forEach(r => { if (!r.querySelector('[data-on]').checked) return; const d = Number(r.dataset.d); const f1 = r.querySelector('[data-f1]').value, t1 = r.querySelector('[data-t1]').value, f2 = r.querySelector('[data-f2]').value, t2 = r.querySelector('[data-t2]').value; if (f1 && t1) hours.push({ d, from: f1, to: t1 }); if (f2 && t2) hours.push({ d, from: f2, to: t2 }); });
      try { if (isBarber()) await rpc('clinic_services_save', { p_services: svcs.filter(x => String(x.name).trim()).map(x => ({ name: String(x.name).trim(), price: Number(x.price) || 0 })) }); await rpc('clinic_settings_save', { p_hours: hours, p_slot: Number(val(box, '#sm')), p_days: Number(val(box, '#da')) || 30, p_portal: box.querySelector('#pb').checked, p_tz: val(box, '#tz'), p_closed: closed }); toast('✓ ' + t('saved')); } catch { }
    };
  }
  Object.assign(TX.ar, { clinic: 'العيادة' }); Object.assign(TX.en, { clinic: 'Clinic' }); Object.assign(TX.ms, { clinic: 'Klinik' });
  return { view, patientFile, bookForm };
})();
