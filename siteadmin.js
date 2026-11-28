/* ====== أَبْصِر — محرر الموقع التعريفي العام (مدير النظام فقط): نصوص وصور وأقسام بالعربي/الإنجليزي/الملايو ====== */
const SITE = (() => {
  const L = (a, e) => tr(a, e);
  const LN = { ar: 'العربية', en: 'English', ms: 'Melayu' };
  const TYPES = { hero: ['🌟', 'الواجهة الرئيسية', 'Hero'], text: ['📝', 'نص (من نحن)', 'Text'], features: ['✨', 'مزايا (بطاقات)', 'Features'], gallery: ['🖼️', 'معرض صور', 'Gallery'], pricing: ['🏷️', 'الأسعار (تلقائي)', 'Pricing (auto)'], contact: ['💬', 'تواصل', 'Contact'], faq: ['❓', 'أسئلة شائعة', 'FAQ'] };
  let D = null, EL = 'ar', dirty = false, box = null;
  const pubUrl = p => `${CFG.SUPABASE_URL}/storage/v1/object/public/site-media/${encodeURI(p)}`;
  const uid = () => 'x' + Math.random().toString(36).slice(2, 9);
  const get = (o, l) => (o && typeof o === 'object' ? o[l] : '') || '';
  const set = (o, l, v) => { if (!o || typeof o !== 'object') o = {}; o[l] = v; return o; };
  const mark = () => { dirty = true; const b = box && box.querySelector('#sv'); if (b) { b.classList.add('gold'); b.textContent = '💾 ' + L('حفظ التعديلات *', 'Save changes *'); } };

  async function compress(file) {
    const bmp = await createImageBitmap(file); const r = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * r); c.height = Math.round(bmp.height * r);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return new Promise(res => c.toBlob(res, 'image/jpeg', 0.82));
  }
  async function upload(file) {
    const blob = await compress(file); const path = `${crypto.randomUUID()}.jpg`;
    const { error } = await sb.storage.from('site-media').upload(path, blob, { contentType: 'image/jpeg' });
    if (error) { toast(error.message, true); throw error; } return path;
  }

  function sectionCard(s, i, n) {
    const T = TYPES[s.type] || ['📄', s.type, s.type];
    const multi = s.type === 'gallery', oneImg = s.type === 'hero' || s.type === 'text', imgs = s.images || [];
    const imgBlock = (multi || oneImg) ? `<label>${L('الصور', 'Images')}${oneImg ? ' (' + L('صورة واحدة بجانب النص', 'one image beside the text') + ')' : ''}</label>
      <div class="row" style="flex-wrap:wrap;gap:8px;align-items:flex-start">${imgs.map((p, k) => `<div style="position:relative"><img src="${h(pubUrl(p))}" alt="" style="width:96px;height:72px;object-fit:cover;border-radius:10px;border:1px solid var(--line)"><button data-rmimg="${k}" class="bad" style="position:absolute;top:2px;inset-inline-end:2px;min-height:0;padding:0 7px;border-radius:8px" title="${L('إزالة', 'Remove')}">✕</button></div>`).join('')}
      ${(multi || !imgs.length) ? `<button data-addimg class="auto" style="min-height:72px">➕ ${L('رفع صورة', 'Upload image')}</button>` : ''}</div>` : '';
    const items = (s.type === 'features' || s.type === 'faq') ? `<label>${L('البطاقات', 'Cards')}</label>${(s.items || []).map((it, k) => `<div class="card" data-it="${k}" style="margin:6px 0;padding:10px"><div class="row" style="gap:8px"><input data-if="icon" value="${h(it.icon || '')}" style="max-width:70px;text-align:center" placeholder="🙂"><input data-if="title" value="${h(get(it.title, EL))}" placeholder="${L('العنوان', 'Title')}"><button data-itdel="${k}" class="bad auto">🗑</button></div><textarea data-if="body" rows="2" style="margin-top:6px" placeholder="${L('الوصف', 'Description')}">${h(get(it.body, EL))}</textarea></div>`).join('')}<button data-itadd class="auto">➕ ${L('بطاقة جديدة', 'Add card')}</button>` : '';
    return `<div class="card" data-i="${i}" style="margin:12px 0;${s.hidden ? 'opacity:.6;' : ''}border-inline-start:4px solid var(--gold)">
      <div class="row" style="flex-wrap:wrap;gap:8px"><b>${T[0]} ${L(T[1], T[2])}</b><span class="auto"></span>
       <label style="display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" data-hid style="width:auto;min-height:0" ${s.hidden ? 'checked' : ''}> ${L('مخفي', 'Hidden')}</label>
       <button data-up class="auto" ${i === 0 ? 'disabled' : ''}>↑</button><button data-dn class="auto" ${i === n - 1 ? 'disabled' : ''}>↓</button><button data-del class="bad auto">🗑</button></div>
      <label>${L('العنوان', 'Title')} (${LN[EL]})</label><input data-f="title" value="${h(get(s.title, EL))}">
      ${s.type === 'gallery' || s.type === 'features' || s.type === 'pricing' || s.type === 'contact' || s.type === 'text' || s.type === 'hero' ? `<label>${L('النص', 'Text')} (${LN[EL]})</label><textarea data-f="body" rows="${s.type === 'text' ? 7 : 3}">${h(get(s.body, EL))}</textarea>` : ''}
      ${imgBlock}${items}</div>`;
  }

  function draw() {
    const ss = D.sections;
    box.innerHTML = `<div class="card" style="border-color:var(--gold)">
      <h3 style="margin-top:0">📰 ${L('الموقع التعريفي (من نحن)', 'Public website (About)')}</h3>
      <p class="mut">${L('الصفحة التي يراها الزوار قبل التسجيل. عدّل النصوص والصور والأقسام كما تشاء ثم اضغط حفظ. التغيير يظهر فوراً.', 'The page visitors see before signing up. Edit texts, images and sections, then Save. Changes appear instantly.')}</p>
      <div class="row" style="flex-wrap:wrap;gap:8px"><input readonly dir="ltr" id="lk" value="${h(location.origin + '/about')}" style="max-width:320px"><button id="cp" class="auto">📋</button><a href="/about" target="_blank" rel="noopener"><button class="auto">👁️ ${L('معاينة الموقع', 'Open website')}</button></a><span class="auto"></span><button id="sv" class="${dirty ? 'gold' : 'pri'}">${dirty ? '💾 ' + L('حفظ التعديلات *', 'Save changes *') : '💾 ' + L('حفظ', 'Save')}</button></div>
      <div class="row" style="margin-top:12px;flex-wrap:wrap;gap:8px"><b>${L('لغة التحرير:', 'Editing language:')}</b>${['ar', 'en', 'ms'].map(l => `<button data-el="${l}" class="auto ${EL === l ? 'pri' : ''}">${LN[l]}</button>`).join('')}</div>
      <p class="mut" style="font-size:13px">${L('اكتب كل نص بكل لغة. إن تركت لغة فارغة يظهر النص العربي بدلها.', 'Write each text in every language. If a language is empty, the Arabic text is shown instead.')}</p>
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="sp" style="width:auto;min-height:0" ${D.settings.show_pricing === false ? '' : 'checked'}> ${L('إظهار قسم الأسعار', 'Show pricing section')}</label>
      <label>${L('نص أسفل الصفحة', 'Footer text')} (${LN[EL]})</label><input id="ft" value="${h(get(D.settings.footer, EL))}">
    </div>
    ${ss.map((s, i) => sectionCard(s, i, ss.length)).join('')}
    <div class="card"><div class="row" style="flex-wrap:wrap;gap:8px"><select id="nt" style="max-width:260px">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}">${v[0]} ${L(v[1], v[2])}</option>`).join('')}</select><button id="ad" class="auto">➕ ${L('إضافة قسم', 'Add section')}</button><span class="auto"></span><button id="rs" class="bad auto">↺ ${L('إعادة النص الافتراضي', 'Restore default')}</button></div></div>`;
    wire();
  }

  function wire() {
    const $ = s => box.querySelector(s), ss = D.sections;
    $('#cp').onclick = () => { $('#lk').select(); try { navigator.clipboard.writeText($('#lk').value); toast('✓'); } catch { document.execCommand('copy'); } };
    $('#sv').onclick = save;
    box.querySelectorAll('[data-el]').forEach(b => b.onclick = () => { EL = b.dataset.el; draw(); });
    $('#sp').onchange = e => { D.settings.show_pricing = e.target.checked; mark(); };
    $('#ft').oninput = e => { D.settings.footer = set(D.settings.footer, EL, e.target.value); mark(); };
    $('#ad').onclick = () => { const type = $('#nt').value; ss.push({ id: uid(), type, hidden: false, title: { ar: '' }, body: { ar: '' }, images: [], items: [] }); mark(); draw(); };
    $('#rs').onclick = async () => { if (!confirm(L('سيُستبدل كل المحتوى الحالي بالنص الافتراضي. متأكد؟', 'This replaces all current content with the default. Sure?'))) return; try { await rpc('reset_site_content'); D = await rpc('get_site_content'); normalize(); dirty = false; toast('✓'); draw(); } catch { } };
    box.querySelectorAll('[data-i]').forEach(c => {
      const i = Number(c.dataset.i), s = ss[i];
      c.querySelectorAll('[data-f]').forEach(inp => inp.oninput = () => { s[inp.dataset.f] = set(s[inp.dataset.f], EL, inp.value); mark(); });
      c.querySelector('[data-hid]').onchange = e => { s.hidden = e.target.checked; mark(); draw(); };
      c.querySelector('[data-up]').onclick = () => { [ss[i - 1], ss[i]] = [ss[i], ss[i - 1]]; mark(); draw(); };
      c.querySelector('[data-dn]').onclick = () => { [ss[i + 1], ss[i]] = [ss[i], ss[i + 1]]; mark(); draw(); };
      c.querySelector('[data-del]').onclick = () => { if (!confirm(L('حذف هذا القسم من الموقع؟', 'Remove this section from the website?'))) return; ss.splice(i, 1); mark(); draw(); };
      c.querySelectorAll('[data-rmimg]').forEach(b => b.onclick = () => { s.images.splice(Number(b.dataset.rmimg), 1); mark(); draw(); });
      const ai = c.querySelector('[data-addimg]');
      if (ai) ai.onclick = () => { const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.multiple = s.type === 'gallery'; f.onchange = async () => { ai.disabled = true; try { for (const file of [...f.files].slice(0, 12)) { s.images = s.images || []; s.images.push(await upload(file)); } mark(); toast('✓'); } catch { } draw(); }; f.click(); };
      c.querySelectorAll('[data-it]').forEach(r => {
        const k = Number(r.dataset.it), it = s.items[k];
        r.querySelectorAll('[data-if]').forEach(inp => inp.oninput = () => { const f = inp.dataset.if; if (f === 'icon') it.icon = inp.value; else it[f] = set(it[f], EL, inp.value); mark(); });
      });
      c.querySelectorAll('[data-itdel]').forEach(b => b.onclick = () => { s.items.splice(Number(b.dataset.itdel), 1); mark(); draw(); });
      const ia = c.querySelector('[data-itadd]'); if (ia) ia.onclick = () => { s.items = s.items || []; s.items.push({ icon: '✨', title: { ar: '' }, body: { ar: '' } }); mark(); draw(); };
    });
  }

  async function save() {
    const b = box.querySelector('#sv'); b.disabled = true;
    try { await rpc('save_site_content', { p_content: D }); dirty = false; toast('✓ ' + L('تم الحفظ — التغيير ظاهر الآن في الموقع', 'Saved — now live on the website')); b.classList.remove('gold'); b.classList.add('pri'); b.textContent = '💾 ' + L('حفظ', 'Save'); }
    catch { } finally { b.disabled = false; }
  }
  function normalize() { D = D && typeof D === 'object' ? D : {}; D.settings = D.settings || {}; D.sections = Array.isArray(D.sections) ? D.sections : []; D.sections.forEach(s => { s.images = s.images || []; s.items = s.items || []; s.title = s.title || {}; s.body = s.body || {}; }); }

  async function edit(tab) {
    box = tab;
    if (!D || !dirty) { D = await rpc('get_site_content'); normalize(); dirty = false; }
    draw();
    if (dirty) toast(L('لديك تعديلات سابقة غير محفوظة', 'You have earlier unsaved changes'), 'w');
  }
  return { edit };
})();
