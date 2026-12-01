/* ====== أَبْصِر — شاشة المطبخ والصالة للمطاعم: نفس رقم الطلب عند الكاشير والشيف والقرصون ====== */
const KT = (() => {
  const L = (a, e) => tr(a, e);
  const ST = { null: ['🆕', L('جديد', 'New')], preparing: ['🔥', L('قيد التحضير', 'Preparing')], ready: ['✅', L('جاهز', 'Ready')] };
  const tag = k => { if (k === 'served') return ` <span class="tag ok">🍽 ${L('تم التقديم', 'Served')}</span>`; const x = ST[k || null]; return ` <span class="tag ${k === 'ready' ? 'ok' : ''}">${x[0]} ${x[1]}</span>`; };
  const typeLbl = o => o.order_type === 'dine_in' ? '🍽 ' + L('طاولة ', 'Table ') + (o.table_no || '') : o.order_type === 'delivery' ? '🛵 ' + L('توصيل', 'Delivery') : '🥡 ' + L('سفري', 'Takeaway');
  const mins = d => Math.max(0, Math.round((Date.now() - new Date(d)) / 60000));
  const seenKey = () => 'absir_kt_seen_' + (S.ctx?.tenant_id || '');
  let timer = null, busy = false;
  const beep = () => { try { const c = new (window.AudioContext || window.webkitAudioContext)(); const o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = 880; g.gain.value = .2; o.start(); setTimeout(() => { o.stop(); c.close(); }, 350); } catch { } try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch { } };
  const isRest = () => S.ctx && S.ctx.tenant && S.ctx.tenant.business_type === 'restaurant' && ['owner', 'manager', 'cashier', 'storekeeper'].includes(S.ctx.role);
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
         ${o.note ? `<div class="mut" style="margin-bottom:6px">📝 ${h(o.note)}</div>` : ''}
         <div class="row">${!o.kitchen_status ? `<button class="auto pri" data-go="${o.id}|preparing">🔥 ${L('ابدأ التحضير', 'Start preparing')}</button>` : ''}${o.kitchen_status !== 'ready' ? `<button class="auto ${o.kitchen_status ? 'pri' : ''}" data-go="${o.id}|ready">✅ ${L('جاهز', 'Ready')}</button>` : `<button class="auto pri" data-go="${o.id}|served">🍽 ${L('تم التقديم', 'Served')}</button>`}</div></div>`).join('') || `<div class="card mut" style="text-align:center">${L('لا توجد طلبات هنا', 'No orders here')}</div>`}`;
      v.querySelectorAll('[data-kt]').forEach(b => b.onclick = () => { S.ktTab = b.dataset.kt === 'null' || b.dataset.kt === '' ? null : b.dataset.kt; draw(); });
      v.querySelectorAll('[data-go]').forEach(b => b.onclick = async () => { const [id, st] = b.dataset.go.split('|'); b.disabled = true; try { await rpc('kitchen_set', { p_order: id, p_status: st }); if (st === 'preparing') S.ktTab = 'preparing'; else if (st === 'ready' && role0() === 'storekeeper') S.ktTab = null; toast('✓'); } catch (e) { toast(e.message || 'error', true); } draw(); });
    };
    await draw(true); timer = setInterval(() => { if (S.route !== 'kitchen' || !v.isConnected) return clearInterval(timer); if (!document.hidden) draw(); }, 8000);
  }
  return { view, tag };
})();
