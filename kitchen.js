/* ====== أَبْصِر — شاشة المطبخ والصالة للمطاعم: نفس رقم الطلب عند الكاشير والشيف والقرصون ====== */
const KT = (() => {
  const L = (a, e) => tr(a, e);
  const ST = { null: ['🆕', L('جديد', 'New')], preparing: ['🔥', L('قيد التحضير', 'Preparing')], ready: ['✅', L('جاهز', 'Ready')] };
  const tag = k => { if (k === 'served') return ` <span class="tag ok">🍽 ${L('تم التقديم', 'Served')}</span>`; const x = ST[k || null]; return ` <span class="tag ${k === 'ready' ? 'ok' : ''}">${x[0]} ${x[1]}</span>`; };
  const typeLbl = o => o.order_type === 'dine_in' ? '🍽 ' + L('طاولة ', 'Table ') + (o.table_no || '') : o.order_type === 'delivery' ? '🛵 ' + L('توصيل', 'Delivery') : '🥡 ' + L('سفري', 'Takeaway');
  Object.assign(TX.ar, { role_waiter: 'قرصون / نادل', r_waiter: 'قرصون — يرسل طلبات الطاولات للمطبخ والكاشير ويستلم تنبيه الجاهز' }); Object.assign(TX.en, { role_waiter: 'Waiter', r_waiter: 'Waiter — sends table orders to kitchen & cashier, gets ready alerts' }); Object.assign(TX.ms, { role_waiter: 'Pelayan', r_waiter: 'Pelayan — hantar pesanan meja ke dapur & juruwang' });
  const STN = { preparing: L('بدأ التحضير', 'Started'), ready: L('جاهز', 'Ready'), served: L('قدّم', 'Served') };
  const who = o => { const lg = Array.isArray(o.kitchen_log) ? o.kitchen_log : []; const parts = []; if (o.created_by_name) parts.push('👤 ' + L('أرسله: ', 'Sent by: ') + h(o.created_by_name)); lg.forEach(x => parts.push(STN[x.st] + ': ' + h(x.by || '') + ' ' + new Date(x.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))); return parts.length ? `<div class="mut" style="font-size:12px;margin:4px 0">${parts.join(' · ')}</div>` : ''; };
  const mins = d => Math.max(0, Math.round((Date.now() - new Date(d)) / 60000));
  const seenKey = () => 'absir_kt_seen_' + (S.ctx?.tenant_id || '');
  let timer = null, busy = false;
  const beep = () => { try { const c = new (window.AudioContext || window.webkitAudioContext)(); const o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = 880; g.gain.value = .2; o.start(); setTimeout(() => { o.stop(); c.close(); }, 350); } catch { } try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch { } };
  const isRest = () => S.ctx && S.ctx.tenant && S.ctx.tenant.business_type === 'restaurant' && ['owner', 'manager', 'cashier', 'storekeeper', 'waiter'].includes(S.ctx.role);
  async function fetchList() { const r = await rpc('kitchen_list'); return Array.isArray(r) ? r : []; }
  // تنبيه الصالة: كل 20 ثانية نفحص الطلبات الجاهزة الجديدة
  async function watch() {
    if (!isRest() || document.hidden || S.offline || busy) return; busy = true;
    try {
      const rows = await fetchList(); let seen = []; try { seen = JSON.parse(localStorage.getItem(seenKey()) || '[]'); } catch { }
      const ready = rows.filter(o => o.kitchen_status === 'ready'); const fresh = ready.filter(o => !seen.includes(o.id));
      if (fresh.length) { beep(); fresh.forEach(o => toast('✅ ' + L('طلب جاهز #', 'Order ready #') + o.order_no + ' · ' + typeLbl(o))); try { localStorage.setItem(seenKey(), JSON.stringify(ready.map(o => o.id).slice(-80))); } catch { } }
      const n = role0() === 'storekeeper' ? rows.filter(o => !o.kitchen_status).length : ready.length;
      const a = document.querySelector('a[data-r="kitchen"]'); if (a) { let b = a.querySelector('.bd'); if (!b) { b = document.createElement('span'); b.className = 'bd'; a.appendChild(b); } b.textContent = n; b.style.display = n ? '' : 'none'; }
    } catch { } busy = false;
  }
  const role0 = () => S.ctx && S.ctx.role;
  setInterval(watch, 20000); setTimeout(watch, 4000);
  async function view(v) {
    clearInterval(timer);
    const tabs = [[null, '🆕'], ['preparing', '🔥'], ['ready', '✅']];
    if (!S.ktTab && S.ktTab !== null) S.ktTab = role0() === 'storekeeper' ? null : 'ready';
    const draw = async first => {
      let rows; try { rows = await fetchList(); } catch (e) { if (first) v.innerHTML = `<div class="card warnx">${h(e.message || '')}</div>`; return; }
      const cnt = k => rows.filter(o => (o.kitchen_status || null) === k).length; const cur = S.ktTab === undefined ? null : S.ktTab;
      const list = rows.filter(o => (o.kitchen_status || null) === cur);
      v.innerHTML = `<h2>🍳 ${L('المطبخ والصالة', 'Kitchen & hall')}</h2>
       <div class="row" style="margin-bottom:10px">${tabs.map(t => `<button data-kt="${t[0]}" class="${cur === t[0] ? 'pri ' : ''}auto">${t[1]} ${ST[t[0]][1]} (${cnt(t[0])})</button>`).join('')}</div>
       ${list.map(o => `<div class="card" style="border-inline-start:5px solid ${o.kitchen_status === 'ready' ? '#16a34a' : o.kitchen_status === 'preparing' ? '#f59e0b' : '#3b82f6'}">
         <div class="row"><div><b style="font-size:20px">#${o.order_no}</b> · <b>${h(typeLbl(o))}</b><div class="mut">${L('منذ', 'Since')} ${mins(o.created_at)} ${L('دقيقة', 'min')}${o.guest_name ? ' · ' + h(o.guest_name) : ''}</div></div></div>
         <ul style="margin:8px 0;padding-inline-start:20px">${(o.lines || []).map(l => `<li><b>${Number(l.qty)}×</b> ${h(l.name)}${(l.addons || []).length ? ` <small class="mut">(${h(l.addons.join('، '))})</small>` : ''}${l.note ? ` <small style="color:#b45309">📝 ${h(l.note)}</small>` : ''}</li>`).join('')}</ul>
         ${o.note ? `<div class="mut" style="margin-bottom:6px">📝 ${h(o.note)}</div>` : ''}${who(o)}
         <div class="row">${!o.kitchen_status ? `<button class="auto pri" data-go="${o.id}|preparing">🔥 ${L('ابدأ التحضير', 'Start preparing')}</button>` : ''}${o.kitchen_status !== 'ready' ? `<button class="auto ${o.kitchen_status ? 'pri' : ''}" data-go="${o.id}|ready">✅ ${L('جاهز', 'Ready')}</button>` : `<button class="auto pri" data-go="${o.id}|served">🍽 ${L('تم التقديم', 'Served')}</button>`}</div></div>`).join('') || `<div class="card mut" style="text-align:center">${L('لا توجد طلبات هنا', 'No orders here')}</div>`}`;
      v.querySelectorAll('[data-kt]').forEach(b => b.onclick = () => { S.ktTab = b.dataset.kt === 'null' || b.dataset.kt === '' ? null : b.dataset.kt; draw(); });
      v.querySelectorAll('[data-go]').forEach(b => b.onclick = async () => { const [id, st] = b.dataset.go.split('|'); b.disabled = true; try { await rpc('kitchen_set', { p_order: id, p_status: st }); if (st === 'preparing') S.ktTab = 'preparing'; else if (st === 'ready' && role0() === 'storekeeper') S.ktTab = null; toast('✓'); } catch (e) { toast(e.message || 'error', true); } draw(); });
    };
    await draw(true); timer = setInterval(() => { if (S.route !== 'kitchen' || !v.isConnected) return clearInterval(timer); if (!document.hidden) draw(); }, 8000);
  }
  // شاشة القرصون: يختار الطاولة والأصناف ويرسل للمطبخ والكاشير مباشرة
  let CAT = null; const WS = { table: '', cart: [], q: '' };
  async function waiter(v) {
    if (!CAT) { const r = await sb.rpc('public_store_catalog', { p_slug: S.ctx.tenant.slug }); if (!r.data || !r.data.ok) { v.innerHTML = `<div class="card warnx">${L('فعّل المتجر الإلكتروني للمطعم أولاً (من الدعم) ليظهر المنيو هنا', 'Enable the online store first so the menu shows here')}</div>`; return; } CAT = r.data; }
    const cur = CAT.shop && CAT.shop.currency_code || '';
    const total = () => WS.cart.reduce((a, x) => a + x.qty * x.price, 0);
    const draw = () => {
      const q = WS.q.trim().toLowerCase(); const ps = CAT.products.filter(p => p.units && p.units[0] && (!q || p.name.toLowerCase().includes(q)));
      v.innerHTML = `<h2>🧾 ${L('طلب طاولة', 'Table order')}</h2><div class="card"><label>${L('رقم الطاولة', 'Table no.')}</label><input id="wt" value="${h(WS.table)}" maxlength="20" inputmode="numeric"><input id="wq" placeholder="🔎 ${L('بحث', 'Search')}" value="${h(WS.q)}" style="margin-top:8px"></div>
       <div id="wl">${ps.map(p => `<div class="card" style="display:flex;gap:10px;align-items:center;padding:10px" data-p="${p.id}"><div style="flex:1"><b>${h(p.name)}</b><div class="mut">${money(p.units[0].price)} ${h(cur)}</div></div><button class="pri auto">＋</button></div>`).join('')}</div>
       ${WS.cart.length ? `<div class="card" style="position:sticky;bottom:8px;border-color:var(--gold)"><b>${L('الطلب', 'Order')}</b>${WS.cart.map((x, i) => `<div class="row" style="margin:4px 0"><div style="flex:1">${x.qty}× ${h(x.name)}${x.adds.length ? ` <small class="mut">(${h(x.adds.map(a => a.name).join('، '))})</small>` : ''}${x.note ? ` <small>📝 ${h(x.note)}</small>` : ''}</div><b>${money(x.qty * x.price)}</b><button class="auto" data-rm="${i}">✕</button></div>`).join('')}<div class="total" style="font-size:20px">${money(total())} ${h(cur)}</div><button class="pri" id="ws" style="width:100%">📤 ${L('أرسل للمطبخ والكاشير', 'Send to kitchen & cashier')}</button></div>` : ''}`;
      v.querySelector('#wt').oninput = e => { WS.table = e.target.value; };
      v.querySelector('#wq').oninput = e => { WS.q = e.target.value; const pos = e.target.selectionStart; draw(); const n = v.querySelector('#wq'); n.focus(); n.setSelectionRange(pos, pos); };
      v.querySelectorAll('[data-p]').forEach(c => c.onclick = () => sheet(CAT.products.find(p => p.id === c.dataset.p)));
      v.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { WS.cart.splice(Number(b.dataset.rm), 1); draw(); });
      const sb2 = v.querySelector('#ws'); if (sb2) sb2.onclick = async () => {
        if (!WS.table.trim()) return toast(L('اكتب رقم الطاولة', 'Enter table number'), true); sb2.disabled = true;
        try { const r = await rpc('waiter_place_order', { p_table: WS.table.trim(), p_lines: WS.cart.map(x => ({ unit_id: x.unit, qty: x.qty, addons: x.adds.map(a => a.id), note: x.note || null })), p_note: null }); toast('✓ ' + L('أُرسل الطلب #', 'Order sent #') + r.order_no); WS.cart = []; WS.table = ''; } catch (e) { toast(e.message || 'error', true); }
        draw();
      };
    };
    const sheet = p => {
      const u = p.units[0]; let qty = 1; const sel = new Set();
      const m = document.createElement('div'); m.className = 'modal'; m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:80;display:flex;align-items:flex-end;justify-content:center';
      const paint = () => { const ad = (p.addons || []).filter(a => sel.has(a.id) && a.kind === 'add').reduce((s, a) => s + Number(a.price), 0);
        m.innerHTML = `<div class="card" style="width:min(520px,100%);max-height:85vh;overflow:auto;margin:0;border-radius:18px 18px 0 0"><h3>${h(p.name)}</h3>
         ${(p.addons || []).length ? `<div>${p.addons.map(a => `<label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" data-a="${a.id}" ${sel.has(a.id) ? 'checked' : ''} style="width:auto"> ${a.kind === 'add' ? '＋' : '✖'} ${h(a.name)}${a.kind === 'add' && Number(a.price) ? ` <small class="mut">+${money(a.price)}</small>` : ''}</label>`).join('')}</div>` : ''}
         <input id="nt" placeholder="📝 ${L('ملاحظة', 'Note')}" maxlength="120" style="margin:8px 0"><div class="row"><button class="auto" id="mi">−</button><b style="font-size:20px;min-width:34px;text-align:center">${qty}</b><button class="auto" id="pl">＋</button><div style="flex:1;text-align:end"><b>${money((Number(u.price) + ad) * qty)} ${h(cur)}</b></div></div>
         <div class="row" style="margin-top:10px"><button class="pri" id="ad" style="flex:1">${L('إضافة للطلب', 'Add to order')}</button><button class="auto" id="cx">${L('إلغاء', 'Cancel')}</button></div></div>`;
        const nt = m.querySelector('#nt'); nt.value = paint.note || ''; nt.oninput = () => { paint.note = nt.value; };
        m.querySelectorAll('[data-a]').forEach(c => c.onchange = () => { c.checked ? sel.add(c.dataset.a) : sel.delete(c.dataset.a); paint(); });
        m.querySelector('#mi').onclick = () => { qty = Math.max(1, qty - 1); paint(); }; m.querySelector('#pl').onclick = () => { qty = Math.min(99, qty + 1); paint(); };
        m.querySelector('#cx').onclick = () => { paint.note = ''; m.remove(); };
        m.querySelector('#ad').onclick = () => { const adds = (p.addons || []).filter(a => sel.has(a.id)); WS.cart.push({ unit: u.id, name: p.name, qty, adds, note: (paint.note || '').trim(), price: Number(u.price) + adds.filter(a => a.kind === 'add').reduce((s, a) => s + Number(a.price), 0) }); paint.note = ''; m.remove(); draw(); };
      };
      paint.note = ''; paint(); document.body.appendChild(m);
    };
    draw();
  }
  return { view, tag, who, waiter };
})();
