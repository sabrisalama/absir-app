/* تاريخ + وقت موحّد: YYYY-MM-DD HH:mm بتوقيت الجهاز */
window.dtm=function(x){if(!x)return '';const s=String(x);if(!/[T ]\d\d:\d\d/.test(s))return s.slice(0,10);const d=new Date(s);if(isNaN(d))return s.slice(0,10);const p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes());};
/* مكوّنات مشتركة: مفتاح الدولة للجوال + اختيار الموقع على الخريطة + نوع الطلب (طاولة/سفري/توصيل) */
(function () {
  const M = {
    ar: { dine_in: '🍽️ داخل المطعم', takeaway: '🥡 سفري', instore: '🏪 في المحل', saved_places: 'أماكن سابقة لهذا الزبون (اضغط للاختيار):', pickup: '🏪 استلام من المحل (سأرسل أحداً ليأخذ الطلب)', delivery: '🛵 توصيل', table_no: 'رقم الطاولة', address: 'عنوان التسليم (المنطقة، الشارع، أقرب معلم)', share_loc: '📍 مشاركة موقعي', pick_map: '🗺️ تحديد على الخريطة', loc_set: 'تم تحديد الموقع ✓', loc_clear: 'إزالة', open_map: 'فتح في الخريطة', fee_incl: 'التوصيل شامل في السعر', fee_extra: 'رسوم التوصيل', confirm: 'تأكيد الموقع', cancel: 'إلغاء', my_loc: '📍 موقعي', tap_map: 'اضغط على الخريطة لتحديد المكان أو اسحب الدبوس', no_gps: 'تعذّر تحديد موقعك. فعّل خدمة الموقع أو اختر من الخريطة', otype: 'نوع الطلب', need_table: 'اكتب رقم الطاولة', need_addr: 'اكتب عنوان التوصيل أو شارك موقعك', country: 'الدولة', loading_map: 'جاري تحميل الخريطة...', map_fail: 'الخريطة تحتاج اتصالاً بالإنترنت. يمكنك مشاركة موقعك أو كتابة العنوان', locating: 'جاري تحديد موقعك...' },
    en: { dine_in: '🍽️ Dine in', takeaway: '🥡 Takeaway', instore: '🏪 In shop', saved_places: 'Previous places for this customer (tap to use):', pickup: '🏪 Pick up from the shop (I will send someone to collect it)', delivery: '🛵 Delivery', table_no: 'Table number', address: 'Delivery address (area, street, landmark)', share_loc: '📍 Share my location', pick_map: '🗺️ Pick on map', loc_set: 'Location set ✓', loc_clear: 'Remove', open_map: 'Open in maps', fee_incl: 'Delivery is included in the price', fee_extra: 'Delivery fee', confirm: 'Confirm location', cancel: 'Cancel', my_loc: '📍 My location', tap_map: 'Tap the map to set the place or drag the pin', no_gps: 'Could not get your location. Enable location or pick on the map', otype: 'Order type', need_table: 'Enter the table number', need_addr: 'Enter the delivery address or share your location', country: 'Country', loading_map: 'Loading map...', map_fail: 'The map needs an internet connection. You can share your location or type the address', locating: 'Locating you...' },
    ms: { dine_in: '🍽️ Makan di sini', takeaway: '🥡 Bungkus', instore: '🏪 Di kedai', saved_places: 'Tempat terdahulu pelanggan ini:', pickup: '🏪 Ambil di kedai (saya akan hantar seseorang)', delivery: '🛵 Penghantaran', table_no: 'Nombor meja', address: 'Alamat penghantaran (kawasan, jalan, mercu tanda)', share_loc: '📍 Kongsi lokasi saya', pick_map: '🗺️ Pilih pada peta', loc_set: 'Lokasi ditetapkan ✓', loc_clear: 'Buang', open_map: 'Buka dalam peta', fee_incl: 'Penghantaran termasuk dalam harga', fee_extra: 'Caj penghantaran', confirm: 'Sahkan lokasi', cancel: 'Batal', my_loc: '📍 Lokasi saya', tap_map: 'Ketik pada peta untuk menetapkan tempat atau seret pin', no_gps: 'Tidak dapat mengesan lokasi anda. Hidupkan lokasi atau pilih pada peta', otype: 'Jenis pesanan', need_table: 'Masukkan nombor meja', need_addr: 'Masukkan alamat penghantaran atau kongsi lokasi anda', country: 'Negara', loading_map: 'Memuatkan peta...', map_fail: 'Peta memerlukan sambungan internet. Anda boleh kongsi lokasi atau taip alamat', locating: 'Mengesan lokasi anda...' }
  };
  const tx = (l, k) => ((M[l] || M.en)[k]) || M.en[k] || k;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* ---------- الدول ---------- */
  const C = [['PS', '970', 'فلسطين', 'Palestine', 'Palestin'], ['IL', '972', 'الداخل (+972)', 'Israel (+972)', 'Israel (+972)'], ['JO', '962', 'الأردن', 'Jordan', 'Jordan'], ['EG', '20', 'مصر', 'Egypt', 'Mesir'], ['MY', '60', 'ماليزيا', 'Malaysia', 'Malaysia'],
    ['SA', '966', 'السعودية', 'Saudi Arabia', 'Arab Saudi'], ['AE', '971', 'الإمارات', 'UAE', 'UAE'], ['KW', '965', 'الكويت', 'Kuwait', 'Kuwait'], ['QA', '974', 'قطر', 'Qatar', 'Qatar'], ['BH', '973', 'البحرين', 'Bahrain', 'Bahrain'], ['OM', '968', 'عُمان', 'Oman', 'Oman'],
    ['LB', '961', 'لبنان', 'Lebanon', 'Lubnan'], ['SY', '963', 'سوريا', 'Syria', 'Syria'], ['IQ', '964', 'العراق', 'Iraq', 'Iraq'], ['YE', '967', 'اليمن', 'Yemen', 'Yaman'], ['LY', '218', 'ليبيا', 'Libya', 'Libya'], ['DZ', '213', 'الجزائر', 'Algeria', 'Algeria'],
    ['MA', '212', 'المغرب', 'Morocco', 'Maghribi'], ['TN', '216', 'تونس', 'Tunisia', 'Tunisia'], ['SD', '249', 'السودان', 'Sudan', 'Sudan'], ['TR', '90', 'تركيا', 'Turkey', 'Turki'], ['SG', '65', 'سنغافورة', 'Singapore', 'Singapura'],
    ['ID', '62', 'إندونيسيا', 'Indonesia', 'Indonesia'], ['BN', '673', 'بروناي', 'Brunei', 'Brunei'], ['TH', '66', 'تايلاند', 'Thailand', 'Thailand'], ['PK', '92', 'باكستان', 'Pakistan', 'Pakistan'], ['IN', '91', 'الهند', 'India', 'India'], ['BD', '880', 'بنغلاديش', 'Bangladesh', 'Bangladesh'],
    ['US', '1', 'أمريكا/كندا', 'USA/Canada', 'AS/Kanada'], ['GB', '44', 'بريطانيا', 'UK', 'UK'], ['DE', '49', 'ألمانيا', 'Germany', 'Jerman']];
  const flag = iso => String.fromCodePoint(...[...iso].map(ch => 127397 + ch.charCodeAt(0)));
  const CUR_CC = { ILS: '970', JOD: '962', EGP: '20', MYR: '60', SAR: '966', AED: '971', KWD: '965', QAR: '974', LBP: '961', IQD: '964', SYP: '963', YER: '967', LYD: '218', DZD: '213', MAD: '212', TND: '216', TRY: '90', SGD: '65', IDR: '62', PKR: '92', INR: '91' };
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };
  function defaultCC(cur, cfgCC) { return store.get('cc') || CUR_CC[cur] || cfgCC || '970'; }
  /* تفكيك رقم محفوظ إلى (مفتاح، رقم محلي) */
  function splitPhone(v, def) {
    v = String(v || '').trim(); if (!v) return { cc: def, local: '' };
    let d = v.replace(/[^\d+]/g, '');
    if (d.startsWith('00')) d = '+' + d.slice(2);
    if (d.startsWith('+')) { const ds = d.slice(1); const best = C.map(c => c[1]).sort((a, b) => b.length - a.length).find(c => ds.startsWith(c)); if (best) return { cc: best, local: ds.slice(best.length) }; return { cc: def, local: ds }; }
    return { cc: def, local: d.replace(/^0+/, '') };
  }
  function phoneField(id, value, lang, def) {
    const p = splitPhone(value, def || '970');
    return `<div class="phf" dir="ltr"><select id="${id}_cc" aria-label="${esc(tx(lang, 'country'))}">${C.map(c => `<option value="${c[1]}" ${c[1] === p.cc ? 'selected' : ''}>${flag(c[0])} +${c[1]} ${esc(lang === 'ar' ? c[2] : lang === 'ms' ? c[4] : c[3])}</option>`).join('')}</select><input id="${id}" inputmode="tel" autocomplete="tel-national" value="${esc(p.local)}" placeholder="59 123 4567"></div>`;
  }
  function phoneValue(root, id) {
    const i = root.querySelector('#' + id), s = root.querySelector('#' + id + '_cc'); if (!i) return '';
    let d = i.value.replace(/\D/g, ''); if (!d) return '';
    const cc = s.value;
    if (i.value.trim().startsWith('+') || i.value.trim().startsWith('00')) { return '+' + d.replace(/^00/, ''); }
    d = d.replace(/^0+/, ''); store.set('cc', cc); return '+' + cc + d;
  }
  /* ---------- الخريطة ---------- */
  function loadLeaflet() {
    if (window.L && window.L.map) return Promise.resolve();
    if (window.__leafP) return window.__leafP;
    window.__leafP = new Promise((res, rej) => {
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(l);
      const s = document.createElement('script'); s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; s.onload = () => res(); s.onerror = () => { window.__leafP = null; rej(new Error('leaflet')); }; document.head.appendChild(s);
    });
    return window.__leafP;
  }
  function geoNow() {
    return new Promise((res, rej) => { if (!navigator.geolocation) return rej(new Error('nogeo')); navigator.geolocation.getCurrentPosition(p => res({ lat: p.coords.latitude, lng: p.coords.longitude }), e => rej(e), { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }); });
  }
  const mapsLink = (lat, lng) => `https://www.google.com/maps?q=${Number(lat).toFixed(6)},${Number(lng).toFixed(6)}`;
  function pickLocation(o) {
    const lang = o.lang || 'ar'; const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:2000;background:rgba(8,20,34,.6);display:flex;align-items:center;justify-content:center;padding:12px';
    ov.innerHTML = `<div style="background:#fff;border-radius:18px;max-width:560px;width:100%;padding:14px;max-height:94vh;overflow:auto;color:#12283b" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"><div id="gm" style="height:min(52vh,360px);border-radius:12px;background:#e8eef3;display:grid;place-items:center;font-size:14px">${esc(tx(lang, 'loading_map'))}</div><p id="gh" style="font-size:13px;color:#5b7083;margin:8px 0">${esc(tx(lang, 'tap_map'))}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" id="gme" style="flex:1;min-height:44px;border-radius:12px;border:1px solid #cfd9e2;background:#fff;font-weight:700">${esc(tx(lang, 'my_loc'))}</button><button type="button" id="gok" style="flex:1;min-height:44px;border-radius:12px;border:0;background:#0b6e6e;color:#fff;font-weight:700" disabled>${esc(tx(lang, 'confirm'))}</button><button type="button" id="gcx" style="min-height:44px;border-radius:12px;border:1px solid #cfd9e2;background:#fff;padding:0 16px">${esc(tx(lang, 'cancel'))}</button></div></div>`;
    document.body.appendChild(ov);
    let pos = o.lat != null && o.lng != null ? { lat: Number(o.lat), lng: Number(o.lng) } : null, map = null, mk = null;
    const q = s => ov.querySelector(s); const close = () => { try { map && map.remove(); } catch { } ov.remove(); };
    const setPos = (lat, lng, pan) => { pos = { lat, lng }; q('#gok').disabled = false; if (map) { if (!mk) { mk = L.marker([lat, lng], { draggable: true }).addTo(map); mk.on('dragend', () => { const p = mk.getLatLng(); pos = { lat: p.lat, lng: p.lng }; }); } else mk.setLatLng([lat, lng]); if (pan) map.setView([lat, lng], Math.max(map.getZoom(), 16)); } };
    q('#gcx').onclick = close; q('#gok').onclick = () => { if (pos) { const p = pos; close(); o.onPick(p); } };
    q('#gme').onclick = async () => { q('#gh').textContent = tx(lang, 'locating'); try { const p = await geoNow(); setPos(p.lat, p.lng, true); q('#gh').textContent = tx(lang, 'tap_map'); } catch { q('#gh').textContent = tx(lang, 'no_gps'); } };
    loadLeaflet().then(() => {
      const el = q('#gm'); el.innerHTML = ''; el.style.display = 'block';
      map = L.map(el).setView(pos ? [pos.lat, pos.lng] : [31.5, 34.45], pos ? 16 : 11);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
      map.on('click', e => setPos(e.latlng.lat, e.latlng.lng, false));
      if (pos) setPos(pos.lat, pos.lng, false); else geoNow().then(p => { if (!pos) { map.setView([p.lat, p.lng], 15); } }).catch(() => { });
      setTimeout(() => map.invalidateSize(), 200);
    }).catch(() => { q('#gm').textContent = tx(lang, 'map_fail'); });
  }
  /* ---------- نوع الطلب: طاولة / سفري / توصيل ---------- */
  function metaHtml(st, o) {
    const l = o.lang || 'ar'; const types = o.types || ['dine_in', 'takeaway', 'delivery'];
    const fee = o.delivery_included ? tx(l, 'fee_incl') : (Number(o.delivery_fee) > 0 ? `${tx(l, 'fee_extra')}: <b>${o.money(o.delivery_fee)}</b>` : '');
    return `<div class="omt"><label>${esc(tx(l, 'otype'))}</label><div class="otabs">${o.shop ? `<button type="button" data-ot="${o.shopNone ? '' : 'takeaway'}" class="${(o.shopNone ? !st.type : st.type === 'takeaway') ? 'pri on' : ''}">${esc(tx(l, o.pickup ? 'pickup' : 'instore'))}</button>` : ''}${types.map(k => `<button type="button" data-ot="${k}" class="${st.type === k ? 'pri on' : ''}">${esc(tx(l, k))}</button>`).join('')}</div>
      ${st.type === 'dine_in' ? `<label>${esc(tx(l, 'table_no'))}</label><input data-ot-table value="${esc(st.table || '')}" maxlength="20">` : ''}
      ${st.type === 'delivery' ? `<label>${esc(tx(l, 'address'))}</label><textarea data-ot-addr rows="2" maxlength="300">${esc(st.address || '')}</textarea>
        ${(o.suggest && o.suggest.length) ? `<div class="mut" style="font-size:12.5px;margin-top:4px">${esc(tx(l, 'saved_places'))}</div><div class="otabs">${o.suggest.map((s, i) => `<button type="button" data-ot-sug="${i}">📍 ${esc(String(s.address).slice(0, 40))}</button>`).join('')}</div>` : ''}
        <div class="otabs"><button type="button" data-ot-gps>${esc(tx(l, 'share_loc'))}</button><button type="button" data-ot-map>${esc(tx(l, 'pick_map'))}</button></div>
        ${st.lat != null ? `<div class="omsg ok">${esc(tx(l, 'loc_set'))} <a href="${mapsLink(st.lat, st.lng)}" target="_blank" rel="noopener">${esc(tx(l, 'open_map'))}</a> · <a href="#" data-ot-clr>${esc(tx(l, 'loc_clear'))}</a></div>` : ''}
        ${fee ? `<div class="omsg">🛵 ${fee}</div>` : ''}` : ''}</div>`;
  }
  function metaBind(root, st, o) {
    const l = o.lang || 'ar'; const redraw = () => { o.redraw(); };
    root.querySelectorAll('[data-ot]').forEach(b => b.onclick = () => { st.type = st.type === b.dataset.ot && o.allowNone && b.dataset.ot ? '' : b.dataset.ot; if (o.onType) o.onType(st.type); redraw(); });
    root.querySelectorAll('[data-ot-sug]').forEach(b => b.onclick = () => { const s = (o.suggest || [])[+b.dataset.otSug]; if (!s) return; st.address = s.address; st.lat = s.geo_lat != null ? Number(s.geo_lat) : null; st.lng = s.geo_lng != null ? Number(s.geo_lng) : null; redraw(); });
    const tb = root.querySelector('[data-ot-table]'); if (tb) tb.oninput = () => { st.table = tb.value; };
    const ad = root.querySelector('[data-ot-addr]'); if (ad) ad.oninput = () => { st.address = ad.value; };
    const gp = root.querySelector('[data-ot-gps]'); if (gp) gp.onclick = async () => { try { const p = await geoNow(); st.lat = p.lat; st.lng = p.lng; redraw(); } catch { (o.toast || alert)(tx(l, 'no_gps')); } };
    const mp = root.querySelector('[data-ot-map]'); if (mp) mp.onclick = () => pickLocation({ lang: l, lat: st.lat, lng: st.lng, onPick: p => { st.lat = p.lat; st.lng = p.lng; redraw(); } });
    const cl = root.querySelector('[data-ot-clr]'); if (cl) cl.onclick = e => { e.preventDefault(); st.lat = null; st.lng = null; redraw(); };
  }
  /* يتحقق ويُرجع {type,table,address,lat,lng} أو يرمي رسالة */
  function metaGet(st, lang) {
    if (!st.type) return null;
    if (st.type === 'dine_in' && !String(st.table || '').trim()) throw new Error(tx(lang, 'need_table'));
    if (st.type === 'delivery' && !String(st.address || '').trim() && st.lat == null) throw new Error(tx(lang, 'need_addr'));
    return { type: st.type, table: st.type === 'dine_in' ? String(st.table).trim() : null, address: st.type === 'delivery' ? (String(st.address || '').trim() || null) : null, lat: st.type === 'delivery' ? st.lat : null, lng: st.type === 'delivery' ? st.lng : null };
  }
  const css = `.phf{display:flex;gap:6px}.phf select{flex:0 0 46%;min-width:0}.phf input{flex:1;min-width:0}.otabs{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.otabs button{flex:1;min-width:90px}.omsg{font-size:13px;margin:4px 0;color:#5b7083}.omsg.ok{color:#0b7a4b}.omt{margin:8px 0;padding:8px;border:1px dashed #cfd9e2;border-radius:14px}.leaflet-container{font-family:inherit}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* رمز تعبيري تلقائي للصنف من اسمه (يعمل بدون إنترنت؛ الصورة المرفوعة تبقى الأولى وتعديلها متاح) */
  const EMO = [["🥔", ["بطاطا", "بطاطس", "potato"]], ["🍅", ["بندوره", "طماطم", "tomato"]], ["🥒", ["خيار", "cucumber"]], ["🧅", ["بصل", "onion"]], ["🧄", ["ثوم", "garlic"]], ["🥕", ["جزر", "carrot"]], ["🥬", ["خس", "ملفوف", "زهره", "supر", "cabbage", "lettuce", "سلق", "سبانخ"]], ["🥦", ["بروكلي", "قرنبيط", "broccoli"]], ["🌽", ["ذره", "corn"]], ["🌶️", ["فلفل", "حار", "chili"]], ["🫑", ["فلفل", "اخضر", "capsicum"]], ["🍆", ["باذنجان", "eggplant"]], ["🥑", ["افوكادو", "avocado"]], ["🍋", ["ليمون", "lemon"]], ["🍊", ["برتقال", "يوسفي", "كليمنتينا", "orange", "mandarin"]], ["🍎", ["تفاح", "apple"]], ["🍐", ["كمثري", "اجاص", "pear"]], ["🍌", ["موز", "banana"]], ["🍇", ["عنب", "grape"]], ["🍉", ["بطيخ", "watermelon"]], ["🍈", ["شمام", "rockmelon", "melon"]], ["🍓", ["فراوله", "strawberry"]], ["🍑", ["خوخ", "دراق", "مشمش", "peach", "apricot"]], ["🍒", ["كرز", "cherry"]], ["🍍", ["اناناس", "pineapple"]], ["🥭", ["مانجو", "mango"]], ["🥥", ["جوز", "الهند", "coconut"]], ["🥝", ["كيوي", "kiwi"]], ["🫒", ["زيتون", "olive"]], ["🍄", ["فطر", "مشروم", "mushroom"]], ["🍞", ["خبز", "toast", "bread"]], ["🥖", ["باجيت", "baguette"]], ["🥐", ["كرواسون", "croissant"]], ["🥯", ["كعك", "bagel"]], ["🥨", ["بسكويت", "مملح", "pretzel"]], ["🍪", ["بسكويت", "كوكيز", "biscuit", "cookie"]], ["🍰", ["كيك", "كعكه", "cake"]], ["🧁", ["كب", "كيك", "cupcake"]], ["🍩", ["دونات", "donut"]], ["🍫", ["شوكولاتة", "شوكلاته", "شوكولا", "chocolate"]], ["🍬", ["حلوى", "سكاكر", "علكه", "candy"]], ["🍭", ["مصاصه", "lollipop"]], ["🍦", ["ايس", "كريم", "بوظه", "ice", "cream"]], ["🍯", ["عسل", "honey"]], ["🥜", ["فستق", "فول", "سوداني", "لوز", "مكسرات", "nuts", "peanut"]], ["🥛", ["حليب", "لبن", "milk"]], ["🧀", ["جبنه", "جبن", "cheese"]], ["🧈", ["زبده", "butter", "سمنه"]], ["🥚", ["بيض", "egg"]], ["🍗", ["دجاج", "فراخ", "chicken"]], ["🥩", ["لحم", "لحمه", "بقر", "غنم", "خروف", "meat", "beef"]], ["🥓", ["لحم", "مقدد", "bacon"]], ["🌭", ["نقانق", "سوسيس", "sausage"]], ["🐟", ["سمك", "سمكه", "fish"]], ["🦐", ["جمبري", "روبيان", "shrimp"]], ["🍚", ["رز", "ارز", "rice"]], ["🍝", ["معكرونه", "مكرونه", "اسباغيتي", "pasta", "spaghetti"]], ["🍜", ["شعرييه", "نودلز", "noodle"]], ["🥫", ["معلبات", "تونه", "فول", "حمص", "معلب", "canned"]], ["🫘", ["عدس", "فاصوليا", "حمص", "فول", "lentil", "beans"]], ["🧂", ["ملح", "salt"]], ["🌾", ["طحين", "دقيق", "قمح", "برغل", "فريكه", "flour", "wheat"]], ["🍳", ["زيت", "نباتي", "oil"]], ["☕", ["قهوه", "نسكافيه", "coffee"]], ["🍵", ["شاي", "tea"]], ["🧃", ["عصير", "juice"]], ["🥤", ["كولا", "بيبسي", "سفن", "اب", "مشروب", "غازي", "cola", "soda", "بيبسي"]], ["💧", ["ماء", "مياه", "water"]], ["🍺", ["مشروب", "شعير", "beer"]], ["🧼", ["صابون", "soap"]], ["🧴", ["شامبو", "كريم", "لوشن", "shampoo", "lotion"]], ["🪥", ["فرشاة", "اسنان", "معجون", "toothbrush", "toothpaste"]], ["🧻", ["مناديل", "ورق", "تواليت", "tissue"]], ["🧽", ["اسفنج", "sponge"]], ["🧹", ["مكنسه", "broom"]], ["🧺", ["مسحوق", "غسيل", "سائل", "جلي", "detergent"]], ["🕯️", ["شمع", "candle"]], ["🔋", ["بطاريه", "battery"]], ["💡", ["لمبه", "lamp", "bulb"]], ["📱", ["جوال", "موبايل", "هاتف", "phone", "mobile", "iphone"]], ["🎧", ["سماعه", "headphone", "earphone"]], ["🔌", ["شاحن", "كيبل", "charger", "cable"]], ["💻", ["لابتوب", "laptop", "حاسوب"]], ["⌚", ["ساعه", "watch"]], ["👕", ["قميص", "تيشرت", "تيشيرت", "shirt", "tshirt"]], ["👖", ["بنطلون", "جينز", "pants", "jeans"]], ["👗", ["فستان", "dress"]], ["👟", ["حذاء", "جزمه", "شوز", "shoe", "sneaker"]], ["🧦", ["جوارب", "شراب", "socks"]], ["🧢", ["قبعه", "كاب", "cap"]], ["🧥", ["جاكيت", "معطف", "jacket", "coat"]], ["👜", ["شنطه", "حقيبه", "bag"]], ["🚬", ["دخان", "سجائر", "cigarette"]], ["🍼", ["رضاعه", "حفاضات", "pampers", "baby"]], ["🐱", ["طعام", "قطط", "cat"]], ["🐶", ["طعام", "كلاب", "dog"]], ["✏️", ["قلم", "pencil", "pen"]], ["📓", ["دفتر", "notebook"]], ["🎈", ["بالون", "balloon"]], ["🧸", ["لعبه", "toy"]]];
  const nrm = s => String(s || '').toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
  const EMO_IDX = EMO.map(([e, ks]) => [e, ks.map(nrm)]);
  function emojiFor(name) {
    const toks = nrm(name).split(/[^a-z0-9\u0621-\u064A]+/).filter(Boolean).map(t => t.replace(/^(ال|وال|بال|لل)/, ''));
    if (!toks.length) return '';
    for (const tk of toks) for (const [e, ks] of EMO_IDX) for (const k of ks) if ((k.length >= 3 || tk === k) && (tk === k || (tk.length > k.length && tk.startsWith(k) && tk.length - k.length <= 2))) return e;
    return '';
  }
  /* قراءة موقع من أي رابط/نص: جوجل، آبل، OSM، واز، geo:، أو أرقام مباشرة */
  function parseLoc(str) {
    let u = String(str || ''); try { u = decodeURIComponent(u); } catch { }
    const N = '(-?\\d{1,3}\\.\\d{3,})';
    const pats = [new RegExp('@' + N + ',\\s*' + N), new RegExp('!3d' + N + '!4d' + N), new RegExp('[?&](?:q|ll|query|destination|center|sll|coordinate|daddr|saddr)=' + N + ',\\s*' + N), new RegExp('[?&]mlat=' + N + '&mlon=' + N), new RegExp('#map=\\d+/' + N + '/' + N), new RegExp('geo:' + N + ',\\s*' + N), new RegExp('/(?:place|dir|search)/[^/]*?' + N + ',\\s*' + N), new RegExp(N + ',\\s*' + N)];
    for (const p of pats) { const m = u.match(p); if (m) { const la = +m[1], ln = +m[2]; if (Math.abs(la) <= 90 && Math.abs(ln) <= 180) return { lat: la, lng: ln }; } }
    return null;
  }
  /* رابط خريطة يعمل دائماً: بالإحداثيات إن وُجدت، وإلا بحثاً بنص العنوان */
  function mapHref(lat, lng, addr) {
    if (lat != null && lng != null && lat !== '' && lng !== '') return `https://www.google.com/maps?q=${lat},${lng}`;
    const a = String(addr || '').trim(); return a ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a)}` : '';
  }
  window.Common = { parseLoc, mapHref, emojiFor, tx, C, flag, defaultCC, splitPhone, phoneField, phoneValue, loadLeaflet, geoNow, mapsLink, pickLocation, metaHtml, metaBind, metaGet };
})();
