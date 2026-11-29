/* roledemo.js — تجربة صفحات الوكيل ومدير الوكلاء ومدير الصندوق ببيانات وهمية (لا اتصال بالخادم، لا شيء يُحفظ) */
(() => {
  const DAY = 864e5, iso = d => new Date(Date.now() + d * DAY).toISOString();
  const mk = () => {
    const mkShop = (n, ag, st, ago, com, my) => ({ name: n, agent: ag, state: st, created_at: iso(-ago), trial_ends: st === 'trial' ? iso(10 - ago).slice(0, 10) : null, commission: com, my_share: my });
    const shops = [mkShop('سوبر ماركت النور', 'أحمد', 'official', 40, 500, 200), mkShop('صيدلية الشفاء', 'أحمد', 'official', 12, 500, 200), mkShop('بقالة السلام', 'أحمد', 'trial', 3, 0, 0), mkShop('مطعم الأصيل', 'سارة', 'trial', 5, 0, 0), mkShop('ملابس الأناقة', 'سارة', 'ended', 20, 0, 0)];
    const A = { earned: 1000, available: 500, waiting: 500, paid: 0, pending: 0 };
    return {
      agent: { d: { agent: { name: 'أحمد (حساب تجريبي)', code: 'AHMAD1', commission_type: 'fixed', commission_value: 500, on_renewals: false, payout_after_days: 30 }, balance: A, counts: { total: 3, trial: 1, official: 2, ended: 0 },
        shops: shops.filter(s => s.agent === 'أحمد'), commissions: [{ earned_at: iso(-40), tenant: 'سوبر ماركت النور', amount: 500, rate: '500', status: 'ok', available_at: iso(-10) }, { earned_at: iso(-12), tenant: 'صيدلية الشفاء', amount: 500, rate: '500', status: 'ok', available_at: iso(18) }], payouts: [], payout_state: {} } },
      manager: { d: { manager: { name: 'خالد (مدير تجريبي)', override_type: 'fixed', override_value: 200, on_renewals: false, payout_after_days: 30, salary_amount: 0, can_add_agents: false }, balance: { earned: 400, available: 200, waiting: 200, paid: 0, pending: 0 }, counts: { agents: 2, shops: 5, trial: 2, official: 2 },
        agents: [{ name: 'أحمد', code: 'AHMAD1', is_active: true, counts: { total: 3, official: 2 } }, { name: 'سارة', code: 'SARA2', is_active: true, counts: { total: 2, official: 0 } }], shops,
        earnings: [{ earned_at: iso(-40), tenant: 'سوبر ماركت النور', agent: 'أحمد', kind: 'override', amount: 200, rate: '200', status: 'ok', available_at: iso(-10) }, { earned_at: iso(-12), tenant: 'صيدلية الشفاء', agent: 'أحمد', kind: 'override', amount: 200, rate: '200', status: 'ok', available_at: iso(18) }], payouts: [], payout_state: {} } },
      cb: { pin: [{ id: 'p1', income_date: iso(-1).slice(0, 10), amount: 350, net: 350, note: 'اشتراك سنوي — محل الأمل', created_at: iso(-1) }, { id: 'p2', income_date: iso(0).slice(0, 10), amount: 3500, net: 3500, note: 'اشتراك سنوي — مطعم الفرح', created_at: iso(0) }],
        orders: [{ id: 'o1', otype: 'agent', person: 'أحمد', amount: 500, note: 'محفظة فودافون كاش 010xxxxxxxx', approved_at: iso(-1), paid_at: null }, { id: 'o2', otype: 'manager', person: 'خالد', amount: 200, note: 'انستا باي khaled@instapay', approved_at: iso(0), paid_at: null }],
        paid: [], conf: [{ at: iso(-5), amount: 350, note: 'اشتراك سنوي — سوبر ماركت النور' }], out: [], share: { type: 'fixed', value: 100 }, units: 1 }
    };
  };
  let ST = mk();
  const fakeRpc = async (name, a) => {
    a = a || {}; const sum = l => l.reduce((x, y) => x + Number(y.amount || 0), 0);
    switch (name) {
      case 'agent_dashboard': return JSON.parse(JSON.stringify(ST.agent.d));
      case 'manager_dashboard': return JSON.parse(JSON.stringify(ST.manager.d));
      case 'agent_request_payout': case 'manager_request_payout': { const d = (name === 'agent_request_payout' ? ST.agent : ST.manager).d; if (!(a.p_amount > 0) || a.p_amount > d.balance.available) throw new Error('المبلغ أكبر من المتاح'); d.balance.available -= a.p_amount; d.balance.pending = a.p_amount; d.payouts.unshift({ requested_at: iso(0), amount: a.p_amount, status: 'requested' }); return null; }
      case 'cb_overview': { const c = ST.cb; const conf = sum(c.conf), outS = sum(c.out), pin = sum(c.pin), ord = c.orders; return { name: 'انستا باي — حساب تجريبي', kind: 'wallet', balance: conf - outS, pending_in_count: c.pin.length, pending_in_sum: pin, orders_count: ord.length, orders_sum: sum(ord), share_type: c.share.type, share_value: c.share.value, share_units: c.units, share_earned: c.units * c.share.value }; }
      case 'cb_pending_in': return ST.cb.pin.slice();
      case 'cb_confirm_receipt': { const i = ST.cb.pin.findIndex(x => x.id === a.p_id); if (i < 0) throw new Error('غير موجود'); const x = ST.cb.pin.splice(i, 1)[0]; ST.cb.conf.unshift({ at: iso(0), amount: x.net, note: x.note }); if (x.amount >= 350) ST.cb.units++; return null; }
      case 'cb_orders': return a.p_paid ? ST.cb.paid.slice() : ST.cb.orders.slice();
      case 'cb_mark_paid': { const i = ST.cb.orders.findIndex(x => x.id === a.p_id); if (i < 0) throw new Error('غير موجود'); const x = ST.cb.orders.splice(i, 1)[0]; x.paid_at = iso(0); ST.cb.paid.unshift(x); ST.cb.out.unshift({ at: iso(0), amount: x.amount, note: 'صرف: ' + x.person }); return null; }
      case 'cb_movements': return [...ST.cb.conf.map(x => ({ kind: 'in', at: x.at, amount: x.amount, status: 'confirmed', note: x.note })), ...ST.cb.pin.map(x => ({ kind: 'in', at: x.created_at, amount: x.net, status: 'pending', note: x.note })), ...ST.cb.out.map(x => ({ kind: 'out', at: x.at, amount: x.amount, status: 'posted', note: x.note }))].sort((p, q) => String(q.at).localeCompare(String(p.at)));
      default: return null;
    }
  };
  window.__runRoleDemo = function run() {
    const role = (location.hash.slice(1) || 'agent'); const ok = ['agent', 'manager', 'cashbox'].includes(role) ? role : 'agent';
    try { window.rpc = fakeRpc; rpc = fakeRpc; } catch { }
    try { sb.from = () => ({ select: () => ({ single: async () => ({ data: { price_currency: 'EGP' } }) }) }); } catch { }
    S.ctx = { role: { agent: 'sales_agent', manager: 'agent_manager', cashbox: 'cashbox_manager' }[ok], full_name: 'تجربة' };
    const tabs = [['agent', '🤝 الوكيل'], ['manager', '👔 مدير الوكلاء'], ['cashbox', '🏦 مدير الصندوق']];
    $app.innerHTML = `<div style="background:#fff7e0;color:#7a5200;padding:10px 14px;text-align:center;font-weight:700;border-bottom:1px solid #f0d58a">🧪 هذه صفحة تجريبية ببيانات وهمية — جرّب الأزرار بحرية، لا شيء يُحفظ ولا يُرسل لأحد</div>
      <div class="row" style="justify-content:center;gap:8px;padding:10px;flex-wrap:wrap">${tabs.map(x => `<a href="#${x[0]}" class="auto"><button class="${x[0] === ok ? 'pri' : ''} auto">${x[1]}</button></a>`).join('')}<button class="auto" id="rs">🔄 إعادة ضبط</button></div>
      <main id="dv" style="padding:12px;max-width:900px;margin:auto"></main>`;
    document.getElementById('rs').onclick = () => { ST = mk(); run(); };
    ({ agent: PP.viewAgent, manager: PP.viewAgent, cashbox: PP.viewCashbox })[ok](document.getElementById('dv'));
  };
  window.addEventListener('hashchange', () => { if (window.ABSIR_ROLEDEMO) window.__runRoleDemo(); });
})();
