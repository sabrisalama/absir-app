'use strict';
/* ====== أَبْصِر — الواجهة (نسخة 2) ====== */
const CFG = window.APP_CONFIG;
/* معرّف الجهاز: يُنشأ مرة واحدة ويُحفظ، ويُرسل مع كل طلب ليُثبَّت المستخدم على جهاز واحد */
let DEVICE_ID = (() => { try { let d = localStorage.getItem('absir_dev'); if (!d || !/^[A-Za-z0-9_-]{16,64}$/.test(d)) { const a = new Uint8Array(24); crypto.getRandomValues(a); d = Array.from(a, x => 'abcdefghijklmnopqrstuvwxyz0123456789'[x % 36]).join(''); localStorage.setItem('absir_dev', d); localStorage.setItem('absir_dev_new', '1'); } return d; } catch { return 'tmp' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36); } })();
const devLabel = () => { const u = navigator.userAgent || ''; const os = /Android/i.test(u) ? 'Android' : /iPhone|iPad|iPod/i.test(u) ? 'iOS' : /Windows/i.test(u) ? 'Windows' : /Mac/i.test(u) ? 'Mac' : /Linux/i.test(u) ? 'Linux' : '?'; const br = /Edg\//.test(u) ? 'Edge' : /Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : /Firefox\//.test(u) ? 'Firefox' : 'Browser'; return os + ' · ' + br + (window.matchMedia && matchMedia('(display-mode: standalone)').matches ? ' · App' : ''); };
const sbFetch = (u, o) => {
  if (!navigator.onLine) return Promise.reject(new TypeError('Failed to fetch'));
  try { if (String(u).startsWith(CFG.SUPABASE_URL)) { const hd = new Headers((o && o.headers) || {}); const ci = hd.get('X-Client-Info') || 'supabase-js-web'; if (!/ d\//.test(ci)) hd.set('X-Client-Info', ci + ' d/' + DEVICE_ID); o = { ...(o || {}), headers: hd }; } } catch { }
  const c = new AbortController(); const ms = /\/(rest|auth)\/v1\//.test(String(u)) ? 20000 : 90000; const tm = setTimeout(() => c.abort(), ms);
  if (o && o.signal) { if (o.signal.aborted) c.abort(); else o.signal.addEventListener('abort', () => c.abort()); }
  return fetch(u, { ...o, signal: c.signal }).finally(() => clearTimeout(tm));
};
const AMODE = ['delivery', 'generator', 'restaurant', 'wholesale', 'admin', 'agent', 'cashbox', 'agentmgr'].includes(window.ABSIR_MODE) ? window.ABSIR_MODE : 'shop';
const AUTHKEY = AMODE === 'shop' ? undefined : 'sb-absir-' + AMODE + '-auth-token';
const isMyAuthKey = k => AMODE === 'shop' ? (/^sb-.*-auth-token$/.test(k) && !/^sb-absir-/.test(k)) : k === AUTHKEY;
const UIDK = 'absir_uid' + (AMODE === 'shop' ? '' : '_' + AMODE), TIDK = 'absir_tid' + (AMODE === 'shop' ? '' : '_' + AMODE);
const sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, ...(AUTHKEY ? { storageKey: AUTHKEY } : {}) }, global: { fetch: sbFetch } });
const $app = document.getElementById('app');
const LOGO = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1MTIgNTEyIiB3aWR0aD0iNTEyIiBoZWlnaHQ9IjUxMiI+CjxkZWZzPgo8bGluZWFyR3JhZGllbnQgaWQ9ImJnIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjMTYzOTVjIi8+PHN0b3Agb2Zmc2V0PSIuNTUiIHN0b3AtY29sb3I9IiMwYjIyMzkiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwNjEzMWYiLz48L2xpbmVhckdyYWRpZW50Pgo8bGluZWFyR3JhZGllbnQgaWQ9ImdkIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZjhlM2ExIi8+PHN0b3Agb2Zmc2V0PSIuMzUiIHN0b3AtY29sb3I9IiNlMmI4NGQiLz48c3RvcCBvZmZzZXQ9Ii43IiBzdG9wLWNvbG9yPSIjYjk4YTIyIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjZjFkMjdhIi8+PC9saW5lYXJHcmFkaWVudD4KPGxpbmVhckdyYWRpZW50IGlkPSJnZDIiIHgxPSIwIiB5MT0iMSIgeDI9IjAiIHkyPSIwIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNhOTdjMWMiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNmYmU5YjAiLz48L2xpbmVhckdyYWRpZW50Pgo8cmFkaWFsR3JhZGllbnQgaWQ9ImlyIiBjeD0iLjUiIGN5PSIuNCIgcj0iLjciPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzFkNGE3MyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzA3MWEyYiIvPjwvcmFkaWFsR3JhZGllbnQ+CjxyYWRpYWxHcmFkaWVudCBpZD0iZ2wiIGN4PSIuMyIgY3k9Ii4xIiByPSIuOSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmZmZmIiBzdG9wLW9wYWNpdHk9Ii4yMiIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNmZmZmZmYiIHN0b3Atb3BhY2l0eT0iMCIvPjwvcmFkaWFsR3JhZGllbnQ+CjxjbGlwUGF0aCBpZD0iaXJpcyI+PGNpcmNsZSBjeD0iMjU2IiBjeT0iMjcwIiByPSI4OCIvPjwvY2xpcFBhdGg+PGNsaXBQYXRoIGlkPSJleWUiPjxwYXRoIGQ9Ik01NiAyNzBDMTI4IDE2OCAyMDAgMTI4IDI1NiAxMjhzMTI4IDQwIDIwMCAxNDJjLTcyIDEwMi0xNDQgMTQyLTIwMCAxNDJTMTI4IDM3MiA1NiAyNzB6Ii8+PC9jbGlwUGF0aD4KPC9kZWZzPgo8cmVjdCB4PSI4IiB5PSI4IiB3aWR0aD0iNDk2IiBoZWlnaHQ9IjQ5NiIgcng9IjExMiIgZmlsbD0idXJsKCNiZykiLz4KPHJlY3QgeD0iOCIgeT0iOCIgd2lkdGg9IjQ5NiIgaGVpZ2h0PSI0OTYiIHJ4PSIxMTIiIGZpbGw9InVybCgjZ2wpIi8+CjxyZWN0IHg9IjIyIiB5PSIyMiIgd2lkdGg9IjQ2OCIgaGVpZ2h0PSI0NjgiIHJ4PSI5OCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ1cmwoI2dkKSIgc3Ryb2tlLXdpZHRoPSI1IiBvcGFjaXR5PSIuOSIvPgo8ZyBmaWxsPSJub25lIiBzdHJva2U9InVybCgjZ2QpIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS13aWR0aD0iOSI+CjxwYXRoIGQ9Ik0xNTAgMTEyUTI1NiA0NCAzNjIgMTEyIiBvcGFjaXR5PSIuOTUiLz48cGF0aCBkPSJNMTk2IDkyUTI1NiA2MiAzMTYgOTIiIG9wYWNpdHk9Ii42IiBzdHJva2Utd2lkdGg9IjYiLz48L2c+CjxwYXRoIGQ9Ik01NiAyNzBDMTI4IDE2OCAyMDAgMTI4IDI1NiAxMjhzMTI4IDQwIDIwMCAxNDJjLTcyIDEwMi0xNDQgMTQyLTIwMCAxNDJTMTI4IDM3MiA1NiAyNzB6IiBmaWxsPSJ1cmwoI2dkKSIvPgo8cGF0aCBkPSJNNzggMjcwQzE0MCAxODggMjA0IDE1MiAyNTYgMTUyczExNiAzNiAxNzggMTE4Yy02MiA4Mi0xMjYgMTE4LTE3OCAxMThTMTQwIDM1MiA3OCAyNzB6IiBmaWxsPSIjMGIyMjM5Ii8+CjxjaXJjbGUgY3g9IjI1NiIgY3k9IjI3MCIgcj0iOTIiIGZpbGw9InVybCgjaXIpIi8+CjxnIGNsaXAtcGF0aD0idXJsKCNpcmlzKSIgZmlsbD0idXJsKCNnZDIpIj48cmVjdCB4PSIxOTYiIHk9IjI5MiIgd2lkdGg9IjI0IiBoZWlnaHQ9IjYwIiByeD0iNiIvPjxyZWN0IHg9IjIzMCIgeT0iMjY4IiB3aWR0aD0iMjQiIGhlaWdodD0iODQiIHJ4PSI2Ii8+PHJlY3QgeD0iMjY0IiB5PSIyNDYiIHdpZHRoPSIyNCIgaGVpZ2h0PSIxMDYiIHJ4PSI2Ii8+PHJlY3QgeD0iMjk4IiB5PSIyMjAiIHdpZHRoPSIyNCIgaGVpZ2h0PSIxMzIiIHJ4PSI2Ii8+PC9nPgo8Y2lyY2xlIGN4PSIyNTYiIGN5PSIyNzAiIHI9IjkyIiBmaWxsPSJub25lIiBzdHJva2U9InVybCgjZ2QpIiBzdHJva2Utd2lkdGg9IjkiLz4KPGNpcmNsZSBjeD0iMjU2IiBjeT0iMjcwIiByPSI3NCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZTJiODRkIiBzdHJva2Utb3BhY2l0eT0iLjM1IiBzdHJva2Utd2lkdGg9IjIiLz4KPC9zdmc+Cg==';
const LOGO_BW = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1MTIgMzQwIj48cGF0aCBkPSJNMjQgMTcwQzExMiA1MiAxOTAgMTIgMjU2IDEyczE0NCA0MCAyMzIgMTU4Yy04OCAxMTgtMTY2IDE1OC0yMzIgMTU4UzExMiAyODggMjQgMTcweiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMDAwIiBzdHJva2Utd2lkdGg9IjIyIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PGNpcmNsZSBjeD0iMjU2IiBjeT0iMTcwIiByPSI5NiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMDAwIiBzdHJva2Utd2lkdGg9IjE4Ii8+PGNsaXBQYXRoIGlkPSJjIj48Y2lyY2xlIGN4PSIyNTYiIGN5PSIxNzAiIHI9Ijg0Ii8+PC9jbGlwUGF0aD48ZyBjbGlwLXBhdGg9InVybCgjYykiIGZpbGw9IiMwMDAiPjxyZWN0IHg9IjE5NCIgeT0iMTk2IiB3aWR0aD0iMjgiIGhlaWdodD0iODAiIHJ4PSI2Ii8+PHJlY3QgeD0iMjMwIiB5PSIxNjYiIHdpZHRoPSIyOCIgaGVpZ2h0PSIxMTAiIHJ4PSI2Ii8+PHJlY3QgeD0iMjY2IiB5PSIxNDAiIHdpZHRoPSIyOCIgaGVpZ2h0PSIxMzYiIHJ4PSI2Ii8+PHJlY3QgeD0iMzAyIiB5PSIxMDYiIHdpZHRoPSIyOCIgaGVpZ2h0PSIxNzAiIHJ4PSI2Ii8+PC9nPjwvc3ZnPg==';
const lgImg = (cls, sz) => `<img class="${cls || 'lg'}" src="${LOGO}" alt="" ${sz ? `style="width:${sz}px;height:${sz}px"` : ''}>`;

/* ---------- نصوص ---------- */
const TX = {
 ar: { app:'حسابي', login:'تسجيل الدخول', email:'البريد الإلكتروني', password:'كلمة السر', logout:'خروج', loading:'جاري التحميل...',
  home:'الرئيسية', sell:'بيع', products:'الأصناف', customers:'العملاء', invoices:'الفواتير', reports:'التقارير', admin:'الإدارة',
  welcome:'أهلاً بك! لنجهّز محلك', q_lang:'ما لغة البرنامج؟', q_vat:'هل عندك ضريبة قيمة مضافة؟', yes:'نعم', no:'لا', q_rate:'كم نسبتها؟ (مثلاً 16)',
  q_incl:'الأسعار التي تكتبها للأصناف:', incl_yes:'شاملة الضريبة', incl_no:'بدون ضريبة (تُضاف عند البيع)', start:'ابدأ', save:'حفظ', cancel:'إلغاء', close:'إغلاق', add:'إضافة', search:'ابحث بالاسم أو الباركود', scan:'كاميرا',
  cart_empty:'اختر صنفاً لبدء الفاتورة', subtotal:'المجموع', discount:'الخصم', tax:'الضريبة', total:'الإجمالي', customer:'العميل', walkin:'زبون عادي (بدون حساب)',
  pay_method:'طريقة الدفع', amount:'المبلغ', payer:'اسم المحوِّل (اختياري)', photo:'صورة الحوالة (اختياري)', add_pay:'+ دفعة أخرى', remaining:'المتبقي (دين على العميل)', paid:'المدفوع',
  confirm_sale:'تأكيد البيع', sale_done:'تم البيع', print:'طباعة', whatsapp:'واتساب', new_sale:'فاتورة جديدة', name:'الاسم', phone:'الجوال', balance:'الرصيد', owes:'عليه', we_owe:'له',
  opening_q:'هل عليه دين في الدفتر قبل ما نبدأ؟', opening_amt:'كم المبلغ؟', credit_limit:'حد الدين المسموح (0 = لا دين)', statement:'كشف الحساب', collect:'قبض دفعة', portal:'بوابة العميل',
  portal_pw:'كلمة سر البوابة (فارغ = رقم الجوال)', link:'رابط العميل', copied:'تم النسخ', barcode:'الباركود', base_unit:'الوحدة الأساسية', sale_price:'سعر البيع', wholesale:'سعر الجملة', qty:'الكمية',
  open_qty:'الكمية الحالية', open_cost:'تكلفة الوحدة', min_alert:'تنبيه عند أقل من', extra_unit:'وحدة أكبر (اختياري)', unit_name:'اسمها (مثل كرتونة)', factor:'تحتوي كم من الوحدة الأساسية؟',
  void:'إلغاء الفاتورة', reason:'السبب', date:'التاريخ', num:'الرقم', status:'الحالة', void_s:'ملغاة', posted:'سارية', cash_bank:'النقد والبنك', sales_today:'مبيعات اليوم', sales_month:'مبيعات الشهر',
  profit_month:'ربح الشهر', cust_owe:'ديون العملاء', we_owe_sup:'علينا للموردين', stock_val:'قيمة المخزون', low:'أصناف ناقصة', expiring:'دفعات قريبة الانتهاء', from:'من', to:'إلى', show:'عرض',
  revenue:'الإيرادات', cogs:'تكلفة البضاعة', expense:'المصاريف', gross_profit:'مجمل الربح', net_profit:'صافي الربح', tenants:'المشتركون', new_tenant:'مشترك جديد', shop_name:'اسم المحل', slug:'الاسم في الرابط (إنجليزي)',
  currency:'العملة', decimals:'الخانات العشرية', btype:'نوع النشاط', years:'سنوات الاشتراك', renew:'تجديد', enter:'دخول للدعم', exit_support:'إنهاء جلسة الدعم', support_on:'أنت الآن في وضع الدعم لمحل', user_id:'معرّف المستخدم (UUID)', assign:'تعيين مالك',
  stock:'المخزون', actions:'إجراءات', none:'لا يوجد', no_cash:'لا توجد حسابات دفع', cash:'نقد', bank:'بنك', wallet:'محفظة', price:'السعر', unit:'الوحدة', invoice:'فاتورة', ends:'ينتهي',
  expired:'انتهى اشتراكك. يمكنك الاطلاع فقط حتى التجديد', invoice_no:'رقم الفاتورة', thanks:'شكراً لزيارتكم', receipt_no:'سند', pay_now:'تسجيل', note:'ملاحظة', wholesale_tier:'بيع جملة', soon:'قريباً' },
 en: { app:'Hesabi', login:'Sign in', email:'Email', password:'Password', logout:'Sign out', loading:'Loading...',
  home:'Home', sell:'Sell', products:'Products', customers:'Customers', invoices:'Invoices', reports:'Reports', admin:'Admin',
  welcome:'Welcome! Let’s set up your shop', q_lang:'Program language?', q_vat:'Do you charge VAT?', yes:'Yes', no:'No', q_rate:'What rate? (e.g. 16)',
  q_incl:'The prices you enter for products are:', incl_yes:'VAT included', incl_no:'Without VAT (added at sale)', start:'Start', save:'Save', cancel:'Cancel', close:'Close', add:'Add', search:'Search name or barcode', scan:'Camera',
  cart_empty:'Pick a product to start', subtotal:'Subtotal', discount:'Discount', tax:'Tax', total:'Total', customer:'Customer', walkin:'Walk-in (no account)',
  pay_method:'Payment method', amount:'Amount', payer:'Payer name (optional)', photo:'Transfer photo (optional)', add_pay:'+ Another payment', remaining:'Remaining (customer debt)', paid:'Paid',
  confirm_sale:'Confirm sale', sale_done:'Sale completed', print:'Print', whatsapp:'WhatsApp', new_sale:'New sale', name:'Name', phone:'Phone', balance:'Balance', owes:'Owes', we_owe:'We owe',
  opening_q:'Does this person owe anything from before?', opening_amt:'How much?', credit_limit:'Credit limit (0 = no credit)', statement:'Statement', collect:'Receive payment', portal:'Customer portal',
  portal_pw:'Portal password (empty = phone number)', link:'Customer link', copied:'Copied', barcode:'Barcode', base_unit:'Base unit', sale_price:'Sale price', wholesale:'Wholesale price', qty:'Qty',
  open_qty:'Current quantity', open_cost:'Unit cost', min_alert:'Alert below', extra_unit:'Larger unit (optional)', unit_name:'Name (e.g. carton)', factor:'Contains how many base units?',
  void:'Void invoice', reason:'Reason', date:'Date', num:'No.', status:'Status', void_s:'Void', posted:'Posted', cash_bank:'Cash & bank', sales_today:'Sales today', sales_month:'Sales this month',
  profit_month:'Profit this month', cust_owe:'Customers owe', we_owe_sup:'We owe suppliers', stock_val:'Stock value', low:'Low stock', expiring:'Expiring batches', from:'From', to:'To', show:'Show',
  revenue:'Revenue', cogs:'Cost of goods', expense:'Expenses', gross_profit:'Gross profit', net_profit:'Net profit', tenants:'Subscribers', new_tenant:'New subscriber', shop_name:'Shop name', slug:'URL name (english)',
  currency:'Currency', decimals:'Decimals', btype:'Business type', years:'Subscription years', renew:'Renew', enter:'Support access', exit_support:'End support session', support_on:'You are in support mode for', user_id:'User id (UUID)', assign:'Assign owner',
  stock:'Stock', actions:'Actions', none:'None', no_cash:'No payment accounts', cash:'Cash', bank:'Bank', wallet:'Wallet', price:'Price', unit:'Unit', invoice:'Invoice', ends:'Ends',
  expired:'Your subscription has expired. Read-only until renewed', invoice_no:'Invoice no.', thanks:'Thank you', receipt_no:'Voucher', pay_now:'Record', note:'Note', wholesale_tier:'Wholesale', soon:'Soon' }
};

Object.assign(TX.ar, { payin:'إشعارات الدفع', signup:'إنشاء حساب جديد', have_acc:'لديّ حساب', confirm_pw:'تأكيد كلمة السر', pw_mismatch:'كلمتا السر غير متطابقتين', pw_short:'كلمة السر 6 أحرف على الأقل',
 full_name:'اسمك الكامل', create_shop:'بيانات محلك', shop_phone:'جوال المحل', fin:'إنشاء الحساب وبدء التجربة', lang_l:'اللغة', billing:'الاشتراك', subs:'المشتركون', payments:'الدفعات', settings:'الإعدادات',
 trial_left:'تجربة مجانية: باقي', days:'يوم', subscribe_now:'اشترك الآن', ends_soon:'ينتهي اشتراكك خلال', blocked:'حسابك موقوف أو مؤرشف. تواصل مع الإدارة', confirm_email:'تم إنشاء الحساب. افتح بريدك وفعّله ثم سجّل الدخول',
 plan_state:'حالة الاشتراك', price_year:'سعر الاشتراك السنوي', how_pay:'طريقة الدفع', paid_to:'دفعت إلى (اسم البنك أو الرقم)', pay_later:'سأدفع لاحقاً', send_pay:'إرسال إشعار الدفع', history:'طلباتك السابقة',
 st_trial:'تجريبي', st_active:'نشط', st_expired:'منتهي', st_susp:'موقوف', st_arch:'مؤرشف', st_pending:'قيد المراجعة', st_later:'سيدفع لاحقاً', st_approved:'مقبول', st_rejected:'مرفوض',
 approve:'قبول وتجديد', reject:'رفض', trial_days:'أيام التجربة', trial_btn:'تجربة', archive:'أرشفة', restore:'إرجاع', suspend:'إيقاف', resume:'تشغيل', pay_instr:'تعليمات الدفع (أرقام الحسابات…)', wa_contact:'واتساب الإدارة',
 receipt:'الإشعار', method_bank:'بنك', method_wallet:'محفظة', method_cash:'نقداً', years_q:'كم سنة؟', none_pending:'لا توجد طلبات', owner_name:'صاحب المحل', created:'التسجيل', contact:'تواصل' });
Object.assign(TX.en, { payin:'Payment notices', signup:'Create account', have_acc:'I have an account', confirm_pw:'Confirm password', pw_mismatch:'Passwords do not match', pw_short:'Password must be 6+ characters',
 full_name:'Your full name', create_shop:'Your shop details', shop_phone:'Shop phone', fin:'Create account & start trial', lang_l:'Language', billing:'Subscription', subs:'Subscribers', payments:'Payments', settings:'Settings',
 trial_left:'Free trial: remaining', days:'days', subscribe_now:'Subscribe now', ends_soon:'Your subscription ends in', blocked:'Your account is suspended or archived. Contact support', confirm_email:'Account created. Check your email to confirm, then sign in',
 plan_state:'Subscription status', price_year:'Yearly price', how_pay:'Payment method', paid_to:'Paid to (bank name or number)', pay_later:'Pay later', send_pay:'Send payment notice', history:'Your previous requests',
 st_trial:'Trial', st_active:'Active', st_expired:'Expired', st_susp:'Suspended', st_arch:'Archived', st_pending:'Pending review', st_later:'Will pay later', st_approved:'Approved', st_rejected:'Rejected',
 approve:'Approve & renew', reject:'Reject', trial_days:'Trial days', trial_btn:'Trial', archive:'Archive', restore:'Restore', suspend:'Suspend', resume:'Resume', pay_instr:'Payment instructions (account numbers…)', wa_contact:'Support WhatsApp',
 receipt:'Receipt', method_bank:'Bank', method_wallet:'Wallet', method_cash:'Cash', years_q:'How many years?', none_pending:'No requests', owner_name:'Owner', created:'Signed up', contact:'Contact' });
Object.assign(TX.ar, { cash:'الصناديق', docs:'كشوفات PDF', d_party:'كشف حساب عميل / مورد', d_prod:'حركة صنف', d_stock:'كشف المخزون', d_cash:'كشف الكاشير', d_debts:'ديون العملاء', d_acc:'كشف حركة صندوق / بنك', with_inv:'مع تفاصيل الفواتير', pdf_hint:'اضغط طباعة ثم اختر «حفظ كـ PDF»', opening_bal:'رصيد سابق', in_:'دخول', out_:'خروج', qty_bal:'الرصيد', transfer:'تحويل بين الصناديق', from_acc:'من', to_acc:'إلى', add_acc:'إضافة صندوق / بنك / محفظة', acc_name:'اسم الحساب', acc_kind:'النوع', total_all:'الإجمالي', store_link:'رابط متجرك العام (لأي شخص)', store_off:'خدمة المتجر الأونلاين غير مفعّلة لحسابك. هي خدمة إضافية، تواصل مع الإدارة لتفعيلها', guest:'زائر', save_cust:'احفظه كعميل جديد', cod:'الدفع عند الاستلام', store_on:'المتجر الأونلاين', allowed:'مسموح', not_allowed:'غير مسموح', share:'مشاركة الرابط', guest_pay_note:'طلب زائر: يجب تسجيل دفعه كاملاً', cashier_l:'الكاشير', gen:'تاريخ الإصدار', period:'الفترة', buy:'المشتريات', tab_inv:'فواتير الشراء', tab_sup:'الموردون', tab_exp:'المصاريف', new_purchase:'فاتورة شراء جديدة', supplier:'المورد', sup_inv_no:'رقم فاتورة المورد', cost:'سعر الشراء', batch:'الدفعة', expiry:'الصلاحية', we_owe:'نحن مدينون له', pay_sup:'دفع للمورد', add_sup:'إضافة مورد', exp_type:'نوع المصروف', add_exp:'تسجيل مصروف', e_rent:'إيجار', e_sal:'رواتب وأجور', e_util:'كهرباء وماء واتصالات', e_other:'مصاريف أخرى', sup_prev:'هل له علينا مبلغ من قبل؟', paid_now:'المدفوع الآن', due_sup:'المتبقي (دين للمورد)', pick_prod:'اكتب اسم الصنف واخترْه', reset_pw:'تغيير كلمة السر', new_pw:'كلمة السر الجديدة', pw_done:'تم تغيير كلمة السر', all_users:'المستخدمون', last_login:'آخر دخول', never:'لم يدخل بعد', close_day:'إغلاق اليوم', debts:'تذكير بالديون', labels:'ملصق باركود', export:'تصدير Excel', top_sell:'الأكثر مبيعاً هذا الشهر', low_list:'أصناف تحتاج شراء', no_debts:'لا توجد ديون', remind:'تذكير', invoices_n:'عدد الفواتير', sales_by:'المبيعات حسب طريقة الدفع', balances_now:'أرصدة الصناديق والبنوك الآن', staff:'المستخدمون', quota_of:'المستخدمون المسموح لك', add_user:'إضافة مستخدم', login_email:'البريد (للدخول)', user_role:'الصلاحية', r_cashier:'كاشير — بيع وقبض وعرض العملاء', r_accountant:'محاسب — كل العمل المالي والتقارير', r_manager:'مدير — مثل المحاسب مع الأصناف', r_storekeeper:'أمين مخزن — الأصناف والمخزون فقط', quota_full:'وصلت للحد المسموح. اطلب من الإدارة زيادة العدد', ask_more:'اطلب زيادة', user_added:'تمت إضافة المستخدم. أعطه البريد وكلمة السر ليدخل', users_quota:'عدد المستخدمين', orders:'الطلبات', settings:'إعدادات المحل', edit:'تعديل', sure:'متأكد؟', yes_sell:'نعم، بِع', credit_warn:'العميل تجاوز حد الدين', sure_sell:'متأكد بدك تبيعه؟', need_mgr:'تجاوز حد الدين يحتاج موافقة المدير',
 low_stock_short:'الكمية أقل من المخزون (مسموح)', low_stock_w:'تنبيه: الكمية في المخزون أقل من المطلوب (البيع مسموح)', out_stock:'نفد', auto_bc:'تلقائي', bc_own:'عندي باركود جاهز (اختياري)', other:'أخرى…', none_opt:'— بدون —', provider:'مقدّم الخدمة', pick:'اختر',
 allow_neg:'السماح بالبيع حتى لو الكمية خلصت (مع تنبيه)', portal_orders:'تفعيل الطلب الأونلاين للعملاء من رابطهم', portal_info:'تعليمات الحوالة تظهر للعميل (أرقام الحساب...)', new_orders:'طلبات جديدة', approve_order:'قبول وتحويل لفاتورة', reject_order:'رفض',
 order_from:'طلب من', receipt_img:'صورة الحوالة', claimed:'المبلغ المحوَّل', pm_bank:'حوالة بنكية', pm_later:'دفع لاحقاً (دين)', st_new:'جديد', saved:'تم الحفظ', wa_msg_btn:'إرسال الرابط بواتساب', sale_online:'بيع أونلاين', no_orders:'لا توجد طلبات', cust_edit:'تعديل بيانات العميل', active:'فعّال', quick:'اختصارات',
 role_owner:'مالك', role_partner:'شريك', role_full:'إدارة كاملة', r_partner:'شريك — يشوف كل شي (تقارير، أرباح، صناديق، عملاء) بدون تعديل', r_full:'إدارة كاملة — كل شي زيه زي صاحب المحل', role_manager:'مدير', role_accountant:'محاسب', role_cashier:'كاشير', role_storekeeper:'أمين مخزن / شيف المطبخ', role_super_admin:'إدارة النظام', role_platform_staff:'مساعد الإدارة', role_support_readonly:'دعم (قراءة)', week:'آخر 7 أيام', hello:'مرحباً', today:'اليوم', reason_ph:'السبب (اختياري)', barcode_note:'الباركود يُنشأ تلقائياً', min_alert_h:'نبّهني عند وصول الكمية إلى' });
Object.assign(TX.en, { cash:'Cash & banks', docs:'PDF statements', d_party:'Customer / supplier statement', d_prod:'Product movement', d_stock:'Stock report', d_cash:'Cashier report', d_debts:'Customer debts', d_acc:'Cash / bank statement', with_inv:'With invoice details', pdf_hint:'Press Print then choose “Save as PDF”', opening_bal:'Opening balance', in_:'In', out_:'Out', qty_bal:'Balance', transfer:'Transfer between accounts', from_acc:'From', to_acc:'To', add_acc:'Add cash / bank / wallet', acc_name:'Account name', acc_kind:'Type', total_all:'Total', store_link:'Your public store link (anyone)', store_off:'Online store is not enabled for your account. It is an add-on service, contact admin to enable it', guest:'Guest', save_cust:'Save as new customer', cod:'Cash on delivery', store_on:'Online store', allowed:'Allowed', not_allowed:'Not allowed', share:'Share link', guest_pay_note:'Guest order: must be paid in full', cashier_l:'Cashier', gen:'Generated', period:'Period', buy:'Purchases', tab_inv:'Purchase invoices', tab_sup:'Suppliers', tab_exp:'Expenses', new_purchase:'New purchase invoice', supplier:'Supplier', sup_inv_no:'Supplier invoice no.', cost:'Cost price', batch:'Batch', expiry:'Expiry', we_owe:'We owe', pay_sup:'Pay supplier', add_sup:'Add supplier', exp_type:'Expense type', add_exp:'Record expense', e_rent:'Rent', e_sal:'Salaries', e_util:'Utilities', e_other:'Other expenses', sup_prev:'Do we owe them from before?', paid_now:'Paid now', due_sup:'Remaining (supplier debt)', pick_prod:'Type a product name and pick it', reset_pw:'Change password', new_pw:'New password', pw_done:'Password changed', all_users:'Users', last_login:'Last login', never:'Never', close_day:'Close the day', debts:'Debt reminders', labels:'Barcode label', export:'Export Excel', top_sell:'Top sellers this month', low_list:'Items to restock', no_debts:'No debts', remind:'Remind', invoices_n:'Invoices', sales_by:'Sales by payment method', balances_now:'Cash & bank balances now', staff:'Users', quota_of:'Users allowed', add_user:'Add user', login_email:'Login email', user_role:'Permission', r_cashier:'Cashier — sell, collect, view customers', r_accountant:'Accountant — all financial work & reports', r_manager:'Manager — like accountant plus products', r_storekeeper:'Storekeeper — products & stock only', quota_full:'Limit reached. Ask admin to raise it', ask_more:'Request more', user_added:'User added. Give them the email and password', users_quota:'Users quota', orders:'Orders', settings:'Shop settings', edit:'Edit', sure:'Sure?', yes_sell:'Yes, sell', credit_warn:'Customer exceeded the credit limit', sure_sell:'Are you sure you want to sell?', need_mgr:'Exceeding the credit limit needs a manager',
 low_stock_short:'Above stock (allowed)', low_stock_w:'Heads-up: stock is lower than requested (sale allowed)', out_stock:'Out', auto_bc:'Auto', bc_own:'I have my own barcode (optional)', other:'Other…', none_opt:'— None —', provider:'Service provider', pick:'Choose',
 allow_neg:'Allow selling when stock is zero (with a warning)', portal_orders:'Enable online ordering from customer link', portal_info:'Transfer instructions shown to customer', new_orders:'New orders', approve_order:'Approve → invoice', reject_order:'Reject',
 order_from:'Order from', receipt_img:'Transfer photo', claimed:'Transferred amount', pm_bank:'Bank transfer', pm_later:'Pay later (credit)', st_new:'New', saved:'Saved', wa_msg_btn:'Send link via WhatsApp', sale_online:'Online sale', no_orders:'No orders', cust_edit:'Edit customer', active:'Active', quick:'Shortcuts',
 role_owner:'Owner', role_partner:'Partner', role_full:'Full admin', r_partner:'Partner — views everything, no editing', r_full:'Full admin — everything, same as the owner', role_manager:'Manager', role_accountant:'Accountant', role_cashier:'Cashier', role_storekeeper:'Storekeeper', role_super_admin:'Platform admin', role_platform_staff:'Platform assistant', role_support_readonly:'Support (read)', week:'Last 7 days', hello:'Hello', today:'Today', reason_ph:'Reason (optional)', barcode_note:'Barcode is generated automatically', min_alert_h:'Alert me when quantity reaches' });
TX.ar.app='أَبْصِر'; TX.en.app='Absir';
TX.ms = { app:'Absir', login:'Log masuk', email:'E-mel', password:'Kata laluan', logout:'Log keluar', loading:'Memuatkan...', home:'Utama', sell:'Jual', products:'Produk', customers:'Pelanggan', invoices:'Invois', reports:'Laporan', admin:'Pentadbir',
 welcome:'Selamat datang! Mari sediakan kedai anda', q_lang:'Bahasa program?', q_vat:'Adakah anda mengenakan cukai (VAT)?', yes:'Ya', no:'Tidak', q_rate:'Berapa kadarnya? (cth. 16)', q_incl:'Harga yang anda masukkan untuk produk:', incl_yes:'Termasuk cukai', incl_no:'Tanpa cukai (ditambah semasa jualan)', start:'Mula', save:'Simpan', cancel:'Batal', close:'Tutup', add:'Tambah', search:'Cari nama atau kod bar', scan:'Kamera',
 cart_empty:'Pilih produk untuk bermula', subtotal:'Jumlah kecil', discount:'Diskaun', tax:'Cukai', total:'Jumlah', customer:'Pelanggan', walkin:'Pelanggan biasa (tanpa akaun)', pay_method:'Kaedah bayaran', amount:'Jumlah wang', payer:'Nama pembayar (pilihan)', photo:'Foto', add_pay:'+ Bayaran lain', remaining:'Baki (hutang pelanggan)', paid:'Dibayar', confirm_sale:'Sahkan jualan', sale_done:'Jualan selesai', print:'Cetak', whatsapp:'WhatsApp', new_sale:'Jualan baharu',
 name:'Nama', phone:'Telefon', balance:'Baki', owes:'Berhutang', we_owe:'Kita berhutang', opening_q:'Adakah dia berhutang sebelum ini?', opening_amt:'Berapa banyak?', credit_limit:'Had kredit (0 = tiada kredit)', statement:'Penyata', collect:'Terima bayaran', portal:'Portal pelanggan', portal_pw:'Kata laluan portal (kosong = nombor telefon)', link:'Pautan pelanggan', copied:'Disalin',
 barcode:'Kod bar', base_unit:'Unit asas', sale_price:'Harga jualan', wholesale:'Harga borong', qty:'Kuantiti', open_qty:'Kuantiti semasa', open_cost:'Kos seunit', min_alert:'Amaran di bawah', extra_unit:'Unit lebih besar (pilihan)', unit_name:'Nama (cth. karton)', factor:'Mengandungi berapa unit asas?',
 void:'Batalkan invois', reason:'Sebab', date:'Tarikh', num:'No.', status:'Status', void_s:'Dibatalkan', posted:'Direkod', cash_bank:'Tunai & bank', sales_today:'Jualan hari ini', sales_month:'Jualan bulan ini', profit_month:'Untung bulan ini', cust_owe:'Pelanggan berhutang', we_owe_sup:'Kita berhutang pembekal', stock_val:'Nilai stok', low:'Stok rendah', expiring:'Kelompok hampir tamat', from:'Dari', to:'Hingga', show:'Papar',
 revenue:'Hasil', cogs:'Kos barang', expense:'Perbelanjaan', gross_profit:'Untung kasar', net_profit:'Untung bersih', tenants:'Pelanggan langganan', new_tenant:'Pelanggan baharu', shop_name:'Nama kedai', slug:'Nama URL (Inggeris)', currency:'Mata wang', decimals:'Perpuluhan', btype:'Jenis perniagaan', years:'Tahun langganan', renew:'Perbaharui', enter:'Akses sokongan', exit_support:'Tamat sesi sokongan', support_on:'Anda dalam mod sokongan untuk', user_id:'ID pengguna (UUID)', assign:'Tetapkan pemilik',
 stock:'Stok', actions:'Tindakan', none:'Tiada', no_cash:'Tiada akaun bayaran', cash:'Tunai & bank', bank:'Bank', wallet:'Dompet', price:'Harga', unit:'Unit', invoice:'Invois', ends:'Tamat', expired:'Langganan anda telah tamat. Baca sahaja sehingga diperbaharui', invoice_no:'No. invois', thanks:'Terima kasih', receipt_no:'Baucar', pay_now:'Rekod', note:'Nota', wholesale_tier:'Borong', soon:'Tidak lama lagi',
 signup:'Buat akaun', have_acc:'Saya sudah ada akaun', confirm_pw:'Sahkan kata laluan', pw_mismatch:'Kata laluan tidak sama', pw_short:'Kata laluan mesti 6 aksara atau lebih', full_name:'Nama penuh anda', create_shop:'Butiran kedai anda', shop_phone:'Telefon kedai', fin:'Buat akaun & mula percubaan', lang_l:'Bahasa',
 billing:'Langganan', subs:'Pelanggan langganan', payments:'Bayaran', settings:'Tetapan kedai', trial_left:'Percubaan percuma: berbaki', days:'hari', subscribe_now:'Langgan sekarang', ends_soon:'Langganan anda tamat dalam', blocked:'Akaun anda digantung atau diarkibkan. Hubungi sokongan', confirm_email:'Akaun dibuat. Semak e-mel untuk mengesahkan, kemudian log masuk',
 plan_state:'Status langganan', price_year:'Harga tahunan', how_pay:'Kaedah bayaran', paid_to:'Dibayar kepada (nama bank atau nombor)', pay_later:'Bayar kemudian', send_pay:'Hantar notis bayaran', history:'Permintaan terdahulu', st_trial:'Percubaan', st_active:'Aktif', st_expired:'Tamat', st_susp:'Digantung', st_arch:'Diarkibkan', st_pending:'Menunggu semakan', st_later:'Akan bayar kemudian', st_approved:'Diluluskan', st_rejected:'Ditolak',
 approve:'Luluskan & perbaharui', reject:'Tolak', trial_days:'Hari percubaan', trial_btn:'Percubaan', archive:'Arkib', restore:'Pulihkan', suspend:'Gantung', resume:'Sambung', pay_instr:'Arahan bayaran (nombor akaun…)', wa_contact:'WhatsApp sokongan', receipt:'Resit', method_bank:'Bank', method_wallet:'Dompet', method_cash:'Tunai', years_q:'Berapa tahun?', none_pending:'Tiada permintaan', owner_name:'Pemilik', created:'Mendaftar', contact:'Hubungi',
 docs:'Penyata PDF', d_party:'Penyata pelanggan / pembekal', d_prod:'Pergerakan produk', d_stock:'Laporan stok', d_cash:'Laporan juruwang', d_debts:'Hutang pelanggan', d_acc:'Penyata tunai / bank', with_inv:'Dengan butiran invois', pdf_hint:'Tekan Cetak kemudian pilih “Simpan sebagai PDF”', opening_bal:'Baki awal', in_:'Masuk', out_:'Keluar', qty_bal:'Baki', transfer:'Pindahan antara akaun', from_acc:'Dari', to_acc:'Ke', add_acc:'Tambah tunai / bank / dompet', acc_name:'Nama akaun', acc_kind:'Jenis', total_all:'Jumlah keseluruhan',
 store_link:'Pautan kedai awam anda (untuk sesiapa)', store_off:'Kedai dalam talian tidak diaktifkan untuk akaun anda. Ia perkhidmatan tambahan, hubungi pentadbir untuk mengaktifkan', guest:'Pelawat', save_cust:'Simpan sebagai pelanggan baharu', cod:'Bayar semasa terima', store_on:'Kedai dalam talian', allowed:'Dibenarkan', not_allowed:'Tidak dibenarkan', share:'Kongsi pautan', guest_pay_note:'Pesanan pelawat: mesti dibayar penuh', cashier_l:'Juruwang', gen:'Dijana', period:'Tempoh',
 buy:'Pembelian', tab_inv:'Invois pembelian', tab_sup:'Pembekal', tab_exp:'Perbelanjaan', new_purchase:'Invois pembelian baharu', supplier:'Pembekal', sup_inv_no:'No. invois pembekal', cost:'Harga kos', batch:'Kelompok', expiry:'Tarikh luput', pay_sup:'Bayar pembekal', add_sup:'Tambah pembekal', exp_type:'Jenis perbelanjaan', add_exp:'Rekod perbelanjaan', e_rent:'Sewa', e_sal:'Gaji', e_util:'Utiliti', e_other:'Perbelanjaan lain', sup_prev:'Adakah kita berhutang kepadanya sebelum ini?', paid_now:'Dibayar sekarang', due_sup:'Baki (hutang pembekal)', pick_prod:'Taip nama produk dan pilih',
 reset_pw:'Tukar kata laluan', new_pw:'Kata laluan baharu', pw_done:'Kata laluan ditukar', all_users:'Pengguna', last_login:'Log masuk terakhir', never:'Tidak pernah', close_day:'Tutup hari', debts:'Peringatan hutang', labels:'Label kod bar', export:'Eksport Excel', top_sell:'Jualan terbaik bulan ini', low_list:'Barang perlu dibeli', no_debts:'Tiada hutang', remind:'Ingatkan', invoices_n:'Bilangan invois', sales_by:'Jualan mengikut kaedah bayaran', balances_now:'Baki tunai & bank sekarang',
 staff:'Pengguna', quota_of:'Pengguna dibenarkan', add_user:'Tambah pengguna', login_email:'E-mel log masuk', user_role:'Kebenaran', r_cashier:'Juruwang — jual, terima bayaran, lihat pelanggan', r_accountant:'Akauntan — semua kerja kewangan & laporan', r_manager:'Pengurus — seperti akauntan serta produk', r_storekeeper:'Penjaga stor — produk & stok sahaja', quota_full:'Had dicapai. Minta pentadbir menambah', ask_more:'Minta tambahan', user_added:'Pengguna ditambah. Beri e-mel dan kata laluan kepadanya', users_quota:'Kuota pengguna',
 orders:'Pesanan', edit:'Ubah', sure:'Pasti?', yes_sell:'Ya, jual', credit_warn:'Pelanggan melebihi had kredit', sure_sell:'Adakah anda pasti mahu menjual?', need_mgr:'Melebihi had kredit memerlukan pengurus', low_stock_short:'Melebihi stok (dibenarkan)', low_stock_w:'Perhatian: stok kurang daripada diminta (jualan dibenarkan)', out_stock:'Habis', auto_bc:'Auto', bc_own:'Saya ada kod bar sendiri (pilihan)', other:'Lain-lain…', none_opt:'— Tiada —', provider:'Pembekal perkhidmatan', pick:'Pilih',
 allow_neg:'Benarkan jualan apabila stok sifar (dengan amaran)', portal_orders:'Aktifkan pesanan dalam talian dari pautan pelanggan', portal_info:'Arahan pindahan yang dipaparkan kepada pelanggan', new_orders:'Pesanan baharu', approve_order:'Luluskan → invois', reject_order:'Tolak', order_from:'Pesanan daripada', receipt_img:'Foto pindahan', claimed:'Jumlah dipindahkan', pm_bank:'Pindahan bank', pm_later:'Bayar kemudian (kredit)', st_new:'Baharu', saved:'Disimpan', wa_msg_btn:'Hantar pautan melalui WhatsApp', sale_online:'Jualan dalam talian', no_orders:'Tiada pesanan', cust_edit:'Ubah pelanggan', active:'Aktif', quick:'Pintasan',
 role_owner:'Pemilik', role_partner:'Rakan kongsi', role_full:'Pentadbir penuh', r_partner:'Rakan kongsi — lihat semua, tanpa ubah', r_full:'Pentadbir penuh — sama seperti pemilik', role_manager:'Pengurus', role_accountant:'Akauntan', role_cashier:'Juruwang', role_storekeeper:'Penjaga stor', role_super_admin:'Pentadbir platform', role_platform_staff:'Pembantu platform', role_support_readonly:'Sokongan (baca)', week:'7 hari lepas', hello:'Helo', today:'Hari ini', reason_ph:'Sebab (pilihan)', barcode_note:'Kod bar dijana secara automatik', min_alert_h:'Beritahu saya apabila kuantiti mencapai' };

Object.assign(TX.ar, { plans:'الباقات', plan_name:'اسم الباقة', plan_price:'السعر', plan_months:'المدة (شهور)', plan_staff:'عدد المستخدمين', plan_store:'المتجر الأونلاين مضمّن', plan_desc:'وصف (اختياري)', add_plan:'إضافة باقة', assign_plan:'تطبيق باقة', choose_plan:'اختر الباقة', periods:'عدد الفترات', plan_hide:'مخفية', plan_total:'المبلغ المطلوب', no_plans:'لا توجد باقات بعد', subscribe_plan:'اشترك بهذه الباقة', cur_plan:'باقتك الحالية', img:'صورة الصنف', img_set:'اختر صورة', img_rm:'حذف الصورة', copies:'عدد النسخ', label_size:'مقاس الملصق', show_price:'إظهار السعر', print_labels:'طباعة الملصقات', labels_many:'طباعة باركودات عدة أصناف', sel_all:'تحديد الكل', users_n:'مستخدمين', months_s:'شهر' });
Object.assign(TX.en, { plans:'Plans', plan_name:'Plan name', plan_price:'Price', plan_months:'Duration (months)', plan_staff:'Users allowed', plan_store:'Online store included', plan_desc:'Description (optional)', add_plan:'Add plan', assign_plan:'Apply plan', choose_plan:'Choose a plan', periods:'Number of periods', plan_hide:'Hidden', plan_total:'Amount due', no_plans:'No plans yet', subscribe_plan:'Subscribe to this plan', cur_plan:'Your current plan', img:'Product image', img_set:'Choose image', img_rm:'Remove image', copies:'Copies', label_size:'Label size', show_price:'Show price', print_labels:'Print labels', labels_many:'Print barcodes for several items', sel_all:'Select all', users_n:'users', months_s:'months' });
Object.assign(TX.ms, { payin:'Notis bayaran', plans:'Pakej', plan_name:'Nama pakej', plan_price:'Harga', plan_months:'Tempoh (bulan)', plan_staff:'Pengguna dibenarkan', plan_store:'Kedai dalam talian disertakan', plan_desc:'Penerangan (pilihan)', add_plan:'Tambah pakej', assign_plan:'Guna pakej', choose_plan:'Pilih pakej', periods:'Bilangan tempoh', plan_hide:'Tersembunyi', plan_total:'Jumlah perlu dibayar', no_plans:'Belum ada pakej', subscribe_plan:'Langgan pakej ini', cur_plan:'Pakej semasa anda', img:'Imej produk', img_set:'Pilih imej', img_rm:'Buang imej', copies:'Salinan', label_size:'Saiz label', show_price:'Papar harga', print_labels:'Cetak label', labels_many:'Cetak kod bar beberapa produk', sel_all:'Pilih semua', users_n:'pengguna', months_s:'bulan' });

Object.assign(TX.ar, { make:'التصنيع', notes:'ملاحظات', new_run:'تصنيع جديد', recipe:'المعادلة', recipes:'المعادلات', ingredients:'المواد الخام', produce_qty:'كمية التصنيع', need:'المطلوب', avail:'المتوفر', short_:'ناقص', est_cost:'التكلفة التقديرية', unit_cost:'تكلفة الوحدة', no_recipe:'لا توجد معادلة لهذا الصنف. أدخل المعادلة مرة واحدة وسيحفظها البرنامج', recipe_q:'لتصنيع', recipe_of:'كم تستهلك من كل مادة؟', add_ing:'+ مادة خام', run_no:'رقم', runs:'سجل التصنيع', do_produce:'نفّذ التصنيع', produced:'تم التصنيع', edit_recipe:'تعديل المعادلة', out_product:'المنتج المصنّع', pick_one:'اختر صنفاً', bt_factory:'مصنع / تصنيع', no_runs:'لا توجد عمليات تصنيع' });
Object.assign(TX.en, { make:'Manufacturing', notes:'Notes', new_run:'New production', recipe:'Recipe', recipes:'Recipes', ingredients:'Raw materials', produce_qty:'Quantity to make', need:'Needed', avail:'Available', short_:'Short', est_cost:'Estimated cost', unit_cost:'Unit cost', no_recipe:'No recipe for this item. Enter it once and it will be saved', recipe_q:'To make', recipe_of:'how much of each material is used?', add_ing:'+ Raw material', run_no:'No.', runs:'Production log', do_produce:'Produce now', produced:'Production done', edit_recipe:'Edit recipe', out_product:'Finished product', pick_one:'Choose an item', bt_factory:'Factory / manufacturing', no_runs:'No production yet' });
Object.assign(TX.ms, { make:'Pembuatan', notes:'Catatan', new_run:'Pengeluaran baharu', recipe:'Resipi', recipes:'Resipi', ingredients:'Bahan mentah', produce_qty:'Kuantiti untuk dibuat', need:'Diperlukan', avail:'Tersedia', short_:'Kurang', est_cost:'Anggaran kos', unit_cost:'Kos seunit', no_recipe:'Tiada resipi untuk item ini. Masukkan sekali dan ia akan disimpan', recipe_q:'Untuk membuat', recipe_of:'berapa banyak setiap bahan digunakan?', add_ing:'+ Bahan mentah', run_no:'No.', runs:'Log pengeluaran', do_produce:'Buat sekarang', produced:'Pengeluaran selesai', edit_recipe:'Edit resipi', out_product:'Produk siap', pick_one:'Pilih item', bt_factory:'Kilang / pembuatan', no_runs:'Belum ada pengeluaran' });
Object.assign(TX.ar, { bt_restaurant:'مطعم / كافيه', bt_produce:'خضار وبهارات (بالوزن)', weigh:'الوزن', by_weight:'بالوزن', by_amount:'بالمبلغ', gram:'غرام', kgram:'كيلو', weight_l:'الوزن', amount_l:'المبلغ', price_per:'السعر للكيلو', add_to_order:'أضف للطلب', addons:'الإضافات', addons_manage:'إضافات الصنف', addon_name:'اسم الإضافة (مثل: بصل)', addon_add:'إضافة (+)', addon_remove:'إزالة (−)', addon_price:'السعر (0 = مجاني)', free:'مجاني', kitchen:'طلب المطبخ', delivery_set:'إعدادات التوصيل', del_fee:'رسوم التوصيل', del_incl:'التوصيل شامل في الأسعار (لا تُضاف رسوم)', line_note:'ملاحظة للمطبخ (اختياري)', order_info:'بيانات الطلب', table_l:'طاولة', hide:'إخفاء', qty_l:'الكمية' });
Object.assign(TX.en, { bt_restaurant:'Restaurant / café', bt_produce:'Vegetables & spices (by weight)', weigh:'Weight', by_weight:'By weight', by_amount:'By amount', gram:'g', kgram:'kg', weight_l:'Weight', amount_l:'Amount', price_per:'Price per kg', add_to_order:'Add to order', addons:'Extras', addons_manage:'Item extras', addon_name:'Extra name (e.g. onion)', addon_add:'Add (+)', addon_remove:'Remove (−)', addon_price:'Price (0 = free)', free:'Free', kitchen:'Kitchen ticket', delivery_set:'Delivery settings', del_fee:'Delivery fee', del_incl:'Delivery is included in prices (no fee added)', line_note:'Note for the kitchen (optional)', order_info:'Order details', table_l:'Table', hide:'Hide', qty_l:'Qty' });
Object.assign(TX.ms, { bt_restaurant:'Restoran / kafe', bt_produce:'Sayur & rempah (mengikut berat)', weigh:'Berat', by_weight:'Ikut berat', by_amount:'Ikut jumlah', gram:'g', kgram:'kg', weight_l:'Berat', amount_l:'Jumlah', price_per:'Harga sekilogram', add_to_order:'Tambah ke pesanan', addons:'Tambahan', addons_manage:'Tambahan item', addon_name:'Nama tambahan (cth. bawang)', addon_add:'Tambah (+)', addon_remove:'Buang (−)', addon_price:'Harga (0 = percuma)', free:'Percuma', kitchen:'Tiket dapur', delivery_set:'Tetapan penghantaran', del_fee:'Caj penghantaran', del_incl:'Penghantaran termasuk dalam harga (tiada caj tambahan)', line_note:'Nota untuk dapur (pilihan)', order_info:'Butiran pesanan', table_l:'Meja', hide:'Sembunyi', qty_l:'Kuantiti' });
Object.assign(TX.ar, { fin: 'الحركات المالية', capital: 'رأس المال والأصول', backup: 'النسخ الاحتياطي', feedback: 'الشكاوي والملاحظات' });
Object.assign(TX.en, { fin: 'Transactions', capital: 'Capital & assets', backup: 'Backup & import', feedback: 'Complaints & feedback' });
Object.assign(TX.ms, { fin: 'Transaksi', capital: 'Modal & aset', backup: 'Sandaran & import', feedback: 'Maklum balas' });
Object.assign(TX.ar, { role_agent_manager: 'مدير وكلاء', role_cashbox_manager: 'مدير صندوق', role_sales_agent: 'وكيل' }); Object.assign(TX.en, { role_agent_manager: 'Agent manager', role_sales_agent: 'Agent' }); Object.assign(TX.ms, { role_agent_manager: 'Pengurus ejen', role_sales_agent: 'Ejen' });
const LNAME = { ar: 'عربي', en: 'English', ms: 'Melayu' }; const nextLang = l => l === 'ar' ? 'en' : l === 'en' ? 'ms' : 'ar';
Object.assign(TX.ar, { warehouse: 'المخزن' }); Object.assign(TX.en, { warehouse: 'Warehouse' }); Object.assign(TX.ms, { warehouse: 'Gudang' });
const MSX = {"Barcode not found": "Kod bar tidak ditemui", "Batch no.": "No. kelompok", "Camera scanning not supported in this browser": "Pelayar ini tidak menyokong imbasan kamera. Gunakan Chrome Android atau pengimbas kod bar", "Create the user in Supabase → Authentication → Users first, then paste the UID here.": "Buat pengguna di Supabase → Authentication → Users dahulu, kemudian tampal UID di sini.", "Description": "Perihalan", "Edit date": "Ubah tarikh", "Edit subscription end date": "Ubah tarikh tamat langganan", "End date": "Tarikh tamat", "Enter name and email": "Masukkan nama dan e-mel", "Enter qty and cost for every item": "Masukkan kuantiti dan kos bagi setiap item", "Expiry": "Tarikh luput", "Final price uses today’s prices. Enter what the customer transferred; the rest becomes debt.": "Harga akhir menggunakan harga hari ini. Masukkan jumlah yang dipindahkan pelanggan; bakinya menjadi hutang.", "Has expiry date": "Ada tarikh luput", "Hello, I would like more users for shop: ": "Helo, saya mahu tambah pengguna untuk kedai: ", "Note: disable email confirmation in Supabase": "Nota: matikan pengesahan e-mel di Supabase", "Per-cashier invoices:": "Invois mengikut juruwang:", "Show password": "Tunjuk kata laluan", "This email is already used": "E-mel ini telah digunakan", "Trial": "Percubaan", "Type": "Jenis", "Wrong email or password": "E-mel atau kata laluan salah", "Yearly": "Tahunan", "data is kept": "data kekal disimpan", " d": " h", " days left": " hari berbaki", " h": " j", " min": " min", "Account": "Akaun", "Account balances": "Baki akaun", "Accounting": "Perakaunan", "Accounts": "Akaun", "Active": "Aktif", "Active days (30d)": "Hari aktif (30h)", "Activity log": "Log aktiviti", "Add member": "Tambah ahli", "Add team member": "Tambah ahli pasukan", "A device creating more than 3 accounts is auto-blocked. Lift bans here. To block a subscriber’s device: Subscribers → Details → Where they sign in from → Block.": "Peranti yang mencipta lebih 3 akaun disekat secara automatik. Buka sekatan di sini. Untuk menyekat peranti pelanggan: Pelanggan → Butiran → Dari mana mereka log masuk → Sekat.", "Add team members and tick what each may do, or pick a preset. Change anytime; effective immediately. Everything they do shows in the Activity log under their name.": "Tambah ahli pasukan dan tandakan apa yang dibenarkan, atau pilih set sedia ada. Boleh ditukar bila-bila masa dan berkuat kuasa serta-merta. Semua tindakan mereka dipaparkan dalam Log aktiviti atas nama mereka.", "All": "Semua", "All entries": "Semua catatan", "All subscribers": "Semua pelanggan", "Amount actually received": "Jumlah sebenar diterima", "Approved and recorded as income": "Diluluskan dan direkod sebagai pendapatan", "Arabic name": "Nama Arab", "Archived": "Diarkib", "Auto": "Auto", "Back": "Kembali", "Balance": "Baki", "Bank": "Bank", "Block": "Sekat", "Blocked": "Disekat", "Build your subscription": "Bina langganan anda", "By": "Oleh", "By month": "Mengikut bulan", "Cash": "Tunai", "Change prices and names anytime. New requests only; old requests keep their price. Every change is logged.": "Tukar harga dan nama bila-bila masa. Untuk permintaan baharu sahaja; permintaan lama kekal harganya. Setiap perubahan dilog.", "Comm.": "Kom.", "Commission": "Komisen", "Commission amount": "Jumlah komisen", "Commission note": "Nota komisen", "Commission?": "Komisen?", "Commissions": "Komisen", "Confirm & run": "Sahkan & jalankan", "Count": "Bilangan", "Country": "Negara", "Customer account site": "Laman akaun pelanggan", "Customer site": "Laman pelanggan", "Customer site, 0 = free": "Laman pelanggan, 0 = percuma", "Customers": "Pelanggan", "Data size (approx.)": "Saiz data (anggaran)", "Days": "Hari", "Details": "Butiran", "Device": "Peranti", "Device ID (manual block)": "ID peranti (sekat manual)", "Devices": "Peranti", "Devices & bans": "Peranti & sekatan", "Done and logged": "Selesai dan dilog", "Due": "Perlu dibayar", "Each next user": "Setiap pengguna seterusnya", "Enter a reason": "Masukkan sebab", "Enter amount": "Masukkan jumlah", "Enter device id": "Masukkan ID peranti", "Enter the amount received": "Masukkan jumlah diterima", "Everyone": "Semua orang", "Expense": "Perbelanjaan", "Expense type": "Jenis perbelanjaan", "Expenses": "Perbelanjaan", "Expenses by type": "Perbelanjaan mengikut jenis", "Expired": "Tamat", "Extend": "Lanjutkan", "Extra users": "Pengguna tambahan", "Extra users (besides owner)": "Pengguna tambahan (selain pemilik)", "Feedback": "Maklum balas", "First": "Pertama", "First extra user": "Pengguna tambahan pertama", "From": "Dari", "General": "Am", "Gross income": "Pendapatan kasar", "How many": "Berapa banyak", "Income": "Pendapatan", "Invoices 30d": "Invois 30h", "Invoices 7d": "Invois 7h", "Invoices per day (30d)": "Invois sehari (30h)", "Items": "Item", "Joined": "Menyertai", "Last": "Terakhir", "Last invoice": "Invois terakhir", "Last seen": "Terakhir dilihat", "Last sign-in": "Log masuk terakhir", "Last user": "Pengguna terakhir", "Lift ban": "Buka sekatan", "Lift ban?": "Buka sekatan?", "Management & repair": "Pengurusan & pembaikan", "Manual": "Manual", "Me": "Saya", "Month": "Bulan", "Net income": "Pendapatan bersih", "Never": "Belum pernah", "New account": "Akaun baharu", "New password": "Kata laluan baharu", "No blocked devices": "Tiada peranti disekat", "No permissions yet": "Belum ada kebenaran", "No sessions yet (recorded at next sign-in)": "Belum ada sesi (direkod pada log masuk seterusnya)", "None": "Tiada", "Note": "Nota", "Note: data size is estimated from row counts; exact \"data pulled\" cannot be measured, so rows, files and sessions are used.": "Nota: saiz data dianggar daripada bilangan rekod; \"data ditarik\" tepat tidak dapat diukur, jadi rekod, fail dan sesi digunakan.", "Nothing to void.": "Tiada untuk dibatalkan.", "Online store": "Kedai dalam talian", "Opening": "Awal", "Opening balance": "Baki awal", "Owner disabled support access; this will be refused.": "Pemilik melumpuhkan akses sokongan; ini akan ditolak.", "Paid from": "Dibayar dari", "Payments": "Pembayaran", "Payments & subscriptions": "Pembayaran & langganan", "Permissions": "Kebenaran", "Permissions (changeable later)": "Kebenaran (boleh ditukar kemudian)", "Pharmacy": "Farmasi", "Pick a subscriber; you will see exactly what changes before confirming. Logged under your name.": "Pilih pelanggan; anda akan melihat dengan tepat apa yang berubah sebelum mengesahkan. Dilog atas nama anda.", "Pick an account": "Pilih akaun", "Preview": "Pratonton", "Price": "Harga", "Prices": "Harga", "Products": "Produk", "Profit": "Untung", "Purchases": "Pembelian", "Reason": "Sebab", "Reason (entry stays visible as void)": "Sebab (catatan kekal kelihatan sebagai batal)", "Reason (logged under your name)": "Sebab (dilog atas nama anda)", "Received in": "Diterima di", "Record expense": "Rekod perbelanjaan", "Record income": "Rekod pendapatan", "Release": "Lepaskan", "Renew trial": "Baharui percubaan", "Restaurant": "Restoran", "Run action": "Jalankan tindakan", "Sales 30d": "Jualan 30h", "Sales invoices": "Invois jualan", "Search": "Cari", "Search name or phone": "Cari nama atau telefon", "Services": "Perkhidmatan", "Sessions": "Sesi", "Show": "Papar", "Site / store": "Laman / kedai", "Slug": "Slug", "Store": "Kedai", "Subscribed to": "Melanggan", "Subscriber": "Pelanggan", "Subscribers": "Pelanggan", "Summary": "Ringkasan", "Suppliers": "Pembekal", "Support tools": "Alat sokongan", "Suspended": "Digantung", "Team": "Pasukan", "Time (ms)": "Masa (ms)", "To": "Kepada", "Top payers": "Pembayar teratas", "Total": "Jumlah", "Total paid": "Jumlah dibayar", "Transfer": "Pindahan", "Uploaded files": "Fail dimuat naik", "Usage": "Penggunaan", "Users": "Pengguna", "Void": "Batal", "Void last invoices": "Batalkan invois terakhir", "Wallet": "Dompet", "Was there a commission?": "Adakah ada komisen?", "What": "Apa", "Where did you receive it?": "Di mana anda menerimanya?", "Where they sign in from": "Dari mana mereka log masuk", "Who": "Siapa", "Yearly base": "Asas tahunan", "Years": "Tahun", "Your current plan": "Pelan semasa anda", "after payment": "selepas pembayaran", "amount you paid": "jumlah yang anda bayar", "comm.": "kom.", "e.g. Bank, wallet": "cth. Bank, dompet", "entries": "catatan", "entries (newest first, max 500)": "catatan (terkini dahulu, maks 500)", "expired ": "tamat ", "extra users": "pengguna tambahan", "now": "sekarang", "off": "mati", "on": "hidup", "rows": "rekod", "void": "batal", "This device is blocked": "Peranti ini disekat", "Use of the system from this device was stopped. If you think this is a mistake, contact support.": "Penggunaan sistem dari peranti ini dihentikan. Jika anda rasa ini satu kesilapan, hubungi sokongan.", "Hello, my device is blocked, please review": "Helo, peranti saya disekat, sila semak", "Account is linked to another device": "Akaun dipautkan ke peranti lain", "Role": "Peranan", "yr": "thn", "Business type": "Jenis perniagaan"};
Object.assign(MSX, {"Account": "Akaun", "Account received into": "Akaun penerima", "Accum.": "Terkumpul", "Accum. depreciation": "Susut nilai terkumpul", "Acquired": "Tarikh perolehan", "Active shares must not exceed 100%.": "Jumlah peratus rakan kongsi aktif tidak boleh melebihi 100%.", "Actual %": "% sebenar", "Add a partner first": "Tambah rakan kongsi dahulu", "Add a supplier first": "Tambah pembekal dahulu", "Asset contributed": "Aset disumbangkan", "Asset name": "Nama aset", "Assets cost": "Kos aset", "Auto-generate": "Jana automatik", "Backup downloaded": "Sandaran dimuat turun", "Backup failed: ": "Sandaran gagal: ", "Balance column: amount the customer owes you.": "Lajur baki: jumlah yang pelanggan berhutang kepada anda.", "Balance column: amount you owe the supplier.": "Lajur baki: jumlah yang anda berhutang kepada pembekal.", "Barcode": "Kod bar", "Barcode not found": "Kod bar tidak ditemui", "Book value": "Nilai buku", "Bought on credit from a supplier": "Dibeli secara kredit daripada pembekal", "Camera permission denied. Allow it in the browser site settings": "Kebenaran kamera ditolak. Benarkan dalam tetapan laman pelayar", "Camera scanner could not start in this browser. Try Chrome, a barcode reader, or type the code": "Pengimbas kamera tidak dapat dimulakan. Cuba Chrome, pengimbas kod bar, atau taip kod", "Camera unavailable": "Kamera tidak tersedia", "Capital & fixed assets": "Modal & aset tetap", "Capital movements": "Pergerakan modal", "Categories for your business type were added. Edit them from the Categories button": "Kategori untuk jenis perniagaan anda telah ditambah. Ubah melalui butang Kategori", "Category": "Kategori", "Confirm": "Sahkan", "Confirm import": "Sahkan import", "Contributed by a partner as capital": "Disumbangkan oleh rakan kongsi sebagai modal", "Contribution": "Sumbangan modal", "Contributions": "Sumbangan modal", "Cost": "Kos", "Current book value": "Nilai buku semasa", "Customer": "Pelanggan", "Customer feedback": "Maklum balas pelanggan", "Customer owes you": "Baki ke atas pelanggan", "Customers": "Pelanggan", "Dispose": "Lupus", "Dispose asset": "Lupus aset", "Do not close the page. Large data may take minutes.": "Jangan tutup halaman. Data besar mungkin mengambil masa beberapa minit.", "Done": "Selesai", "Download backup now": "Muat turun sandaran sekarang", "Download errors": "Muat turun ralat", "Download template": "Muat turun templat", "Edit partner": "Edit rakan kongsi", "Empty file": "Fail kosong", "Enter a name": "Masukkan nama", "Enter a reason": "Masukkan sebab", "Enter cost": "Masukkan kos", "Every deposit/withdrawal posts a journal entry automatically; voiding reverses it.": "Setiap deposit/pengeluaran merekod catatan jurnal secara automatik; pembatalan membalikkannya.", "Expenses": "Perbelanjaan", "Export tables (Excel / CSV)": "Eksport jadual (Excel / CSV)", "Failed": "Gagal", "Feedback written by your customers on your store / account page. Your store: ": "Maklum balas daripada pelanggan di halaman kedai / akaun anda. Kedai anda: ", "File too large": "Fail terlalu besar", "Fixed assets": "Aset tetap", "Full backup": "Sandaran penuh", "Full backup is for owner/manager/accountant.": "Sandaran penuh untuk pemilik/pengurus/akauntan.", "Hide": "Sembunyi", "Hide category": "Sembunyikan kategori", "Hiding a category does not delete its products. Continue?": "Menyembunyikan kategori tidak memadam produknya. Teruskan?", "How was it paid?": "Bagaimana dibayar?", "Ignored columns: ": "Lajur diabaikan: ", "Image too large": "Imej terlalu besar", "Import adds NEW records and does not update existing ones. Do not import the same file twice.": "Import menambah rekod BARU dan tidak mengemas kini yang sedia ada. Jangan import fail yang sama dua kali.", "Import from a file (Excel / CSV)": "Import daripada fail (Excel / CSV)", "Imported": "Diimport", "Importing…": "Mengimport…", "Invalid number in column ": "Nombor tidak sah dalam lajur ", "Last backup: ": "Sandaran terakhir: ", "Mark read": "Tandakan dibaca", "Message to Absir": "Mesej kepada Absir", "Messages from shop owners": "Mesej daripada pemilik kedai", "My previous messages": "Mesej saya sebelum ini", "Name empty": "Nama kosong", "Net capital": "Modal bersih", "New": "Baharu", "New asset": "Aset baharu", "New category name": "Nama kategori baharu", "New invoice": "Invois baharu", "New partner": "Rakan kongsi baharu", "No \"name\" column. Use the template headers.": "Tiada lajur \"nama\". Gunakan pengepala templat.", "No backup taken from this device yet": "Belum ada sandaran dari peranti ini", "No balance": "Tiada baki", "No depreciation due": "Tiada susut nilai perlu direkod", "Not found": "Tidak ditemui", "Note": "Nota", "Note / reply": "Nota / balasan", "One file with all your data. Keep it somewhere safe.": "Satu fail dengan semua data anda. Simpan di tempat selamat.", "Paid from cash / bank": "Dibayar dari tunai / bank", "Partner": "Rakan kongsi", "Partner deposit / withdrawal": "Deposit / pengeluaran rakan kongsi", "Partners": "Rakan kongsi", "Partners & capital": "Rakan kongsi & modal", "Payment vouchers": "Baucar bayaran", "Point at a barcode — added automatically": "Halakan ke kod bar — ditambah secara automatik", "Point the camera at the barcode": "Halakan kamera ke kod bar", "Post depreciation to date": "Rekod susut nilai hingga hari ini", "Prepaid to supplier": "Bayaran pendahuluan kepada pembekal", "Prepare in Excel then save as CSV (UTF-8). First row = column headers.": "Sediakan dalam Excel kemudian simpan sebagai CSV (UTF-8). Baris pertama = pengepala lajur.", "Preparing backup…": "Menyediakan sandaran…", "Product categories": "Kategori produk", "Products": "Produk", "Purchase invoices": "Invois pembelian", "Read": "Dibaca", "Ready": "Sedia", "Reason": "Sebab", "Receipts": "Resit", "Remove": "Buang", "Reply": "Balas", "Reply (visible to the owner)": "Balasan (dilihat oleh pemilik)", "Row": "Baris", "Rows skipped": "Baris dilangkau", "Sale proceeds (0 if scrapped)": "Hasil jualan (0 jika dibuang)", "Sales invoices": "Invois jualan", "Salvage (optional)": "Nilai sisa (pilihan)", "Scan with camera": "Imbas dengan kamera", "Send": "Hantar", "Send a suggestion, problem or thanks to the Absir team.": "Hantar cadangan, masalah atau terima kasih kepada pasukan Absir.", "Sent. Thank you": "Dihantar. Terima kasih", "Share %": "Peratus %", "Shop logo": "Logo kedai", "Start import": "Mulakan import", "Straight-line monthly depreciation. Run it monthly. An asset with depreciation cannot be voided; dispose it instead.": "Susut nilai garis lurus bulanan. Jalankan setiap bulan. Aset yang telah disusutnilai tidak boleh dibatalkan; lupuskan sahaja.", "Suggest categories for my business": "Cadangkan kategori untuk perniagaan saya", "Supplier": "Pembekal", "Suppliers": "Pembekal", "The current invoice will be cleared. Continue?": "Invois semasa akan dikosongkan. Teruskan?", "The difference is posted automatically as gain/loss on disposal.": "Perbezaan direkod automatik sebagai untung/rugi pelupusan.", "Type": "Jenis", "Type / hardware scanner": "Taip / pengimbas kod bar", "Useful life": "Hayat berguna", "Void": "Batal", "Void asset": "Batal aset", "Void movement": "Batal pergerakan", "Withdrawal": "Pengeluaran", "Withdrawals": "Pengeluaran", "Write your message": "Tulis mesej anda", "Yes, import": "Ya, import", "Yes, new invoice": "Ya, invois baharu", "You owe customer": "Baki untuk pelanggan", "You owe supplier": "Baki untuk pembekal (anda berhutang)", "Your data is also kept on the server. For a full restore contact support so accounting integrity is preserved.": "Data anda juga disimpan di pelayan. Untuk pemulihan penuh, hubungi sokongan supaya integriti perakaunan terpelihara.", "Your logo appears on invoices, statements, your customers' page and online store.": "Logo anda dipaparkan pada invois, penyata, halaman pelanggan dan kedai dalam talian.", "Your message…": "Mesej anda…", "Your note": "Nota anda", "e.g. display fridge": "cth. peti sejuk paparan", "over a week ago": "lebih seminggu lalu", "— No category —": "— Tiada kategori —", "All categories": "Semua kategori", "No category": "Tiada kategori", "All": "Semua", "Categories": "Kategori", "Message to Absir team": "Mesej kepada pasukan Absir"});
Object.assign(MSX, {"Held by": "Dipegang oleh", "Shared (whole shop)": "Dikongsi (seluruh kedai)", "In the name of": "Atas nama", "Wallet no.": "No. dompet", "Account no.": "No. akaun", "Edit details": "Edit butiran", "e.g. Palestine Bank": "cth: Bank Palestin", "Who is in charge of it?": "Siapa yang bertanggungjawab?", "Shared — whole shop (no specific employee)": "Dikongsi — seluruh kedai (bukan pekerja tertentu)", "Bank name": "Nama bank", "Account in whose name?": "Akaun atas nama siapa?", "Account no. / IBAN": "No. akaun / IBAN", "Wallet number (phone)": "Nombor dompet (telefon)", "Wallet owner (optional)": "Pemilik dompet (pilihan)", "Enter the account name": "Masukkan nama akaun", "For a bank account enter the account holder and the account number": "Untuk akaun bank, masukkan nama pemegang akaun dan nombor akaun", "Enter the wallet number": "Masukkan nombor dompet", "You decide: every option here applies instantly to your shop and staff cannot bypass it.": "Anda yang menentukan: setiap pilihan di sini berkuat kuasa serta-merta dan pekerja tidak boleh mengelaknya.", "Shop & stock": "Kedai & stok", "Allows selling even when stock is zero or less.": "Membenarkan jualan walaupun stok sifar atau kurang.", "Selling on credit (credit limit)": "Jualan secara hutang (had hutang)", "Each customer’s limit is set on their card. Choose what happens when it is exceeded:": "Had setiap pelanggan ditetapkan pada kadnya. Pilih apa yang berlaku apabila melebihinya:", "Warn me and ask first": "Beri amaran dan tanya dahulu", "If a customer is over the credit limit you get a warning and decide: sell or cancel.": "Jika pelanggan melebihi had hutang, anda dapat amaran dan memutuskan: jual atau batal.", "Block credit above the limit": "Halang hutang melebihi had", "No credit sale to a customer over the limit; nobody can override it at the till.": "Tiada jualan hutang kepada pelanggan yang melebihi had; tiada sesiapa boleh mengatasinya di kaunter.", "Do not check the limit — sell freely": "Jangan semak had — jual bebas", "Credit sales go through with no warning (the invoice is still flagged as over the limit).": "Jualan hutang diteruskan tanpa amaran (invois masih ditandakan melebihi had).", "No limit": "Tiada had", "No discounts": "Tiada diskaun", "Cashier limits": "Had juruwang", "Let cashiers change an item’s price while selling": "Benarkan juruwang menukar harga barang semasa jualan", "When off, they sell at the listed price only.": "Jika ditutup, mereka hanya menjual pada harga tersenarai.", "Highest discount a cashier may give on an invoice": "Diskaun tertinggi yang boleh diberi juruwang pada invois", "To switch discounts off for one cashier only, use their permissions on the Users page.": "Untuk menutup diskaun bagi seorang juruwang sahaja, guna kebenarannya di halaman Pengguna.", "Tax / VAT": "Cukai", "Charge tax on sales invoices": "Kenakan cukai pada invois jualan", "Tax rate %": "Kadar cukai %", "My prices already include tax": "Harga saya sudah termasuk cukai", "Invoice": "Invois", "Shop address (shown on the invoice)": "Alamat kedai (dipaparkan pada invois)", "Invoice footer message": "Mesej bawah invois", "Thank you for visiting": "Terima kasih kerana berkunjung", "Store & delivery": "Kedai & penghantaran", "Enter a tax rate between 0 and 100 (e.g. 16)": "Masukkan kadar cukai antara 0 dan 100 (cth: 16)", "max ": "maks ", "credit above the limit is not allowed by shop settings": "hutang melebihi had tidak dibenarkan oleh tetapan kedai"});
Object.assign(MSX, {"This page is not stored on this device yet. Open it once while online": "Halaman ini belum disimpan pada peranti. Buka sekali semasa dalam talian", "This needs an internet connection": "Tindakan ini memerlukan sambungan internet", "Saved on device, will be sent when online": "Disimpan pada peranti, akan dihantar apabila dalam talian", "Pending invoice": "Invois belum dihantar", "Pending receipt": "Resit belum dihantar", "Pending payment": "Bayaran belum dihantar", "Pending expense": "Perbelanjaan belum dihantar", "Depends on an earlier failed operation": "Bergantung pada operasi terdahulu yang gagal", "Offline — you can keep selling, it will sync later": "Luar talian — anda boleh terus menjual, ia akan disegerakkan kemudian", "Pending": "Belum dihantar", "Items waiting to sync": "Item menunggu penyegerakan", "Retry": "Cuba lagi", "Discard": "Buang", "Sync now": "Segerak sekarang", "Discard this sale permanently? It will not be recorded.": "Buang jualan ini secara kekal? Ia tidak akan direkodkan.", "Back online": "Kembali dalam talian", "Account is linked to another device": "Akaun dipautkan pada peranti lain", "For your security each user works from one device only. This account is bound to another device.": "Untuk keselamatan anda, setiap pengguna hanya boleh menggunakan satu peranti. Akaun ini terikat pada peranti lain.", "If you changed your device: ask the shop owner (or the platform team if you are the owner) to press “Release device”, then sign in from the new device.": "Jika anda menukar peranti: minta pemilik kedai (atau pasukan platform jika anda pemilik) menekan “Lepaskan peranti”, kemudian log masuk dari peranti baharu.", "Hello, my account is bound to another device, please release it": "Helo, akaun saya terikat pada peranti lain, sila lepaskannya", "You are offline. If you log out you cannot log in until internet returns. Sure?": "Anda luar talian. Jika log keluar, anda tidak boleh log masuk sehingga internet kembali. Pasti?", "Device date went backwards. The app uses the last trusted date — please fix your device clock": "Tarikh peranti berundur ke belakang. Aplikasi menggunakan tarikh dipercayai terakhir — sila betulkan jam peranti", "Sync & refresh": "Segerak & muat semula", "Password": "Kata laluan", "No connection right now": "Tiada sambungan sekarang", "Syncing...": "Menyegerak...", "Updated and stored on this device": "Dikemas kini dan disimpan pada peranti", "This page needs internet or is not stored on this device yet. Open it once while online.": "Halaman ini memerlukan internet atau belum disimpan pada peranti. Buka sekali semasa dalam talian.", "New sale": "Jualan baharu", "Purchases": "Pembelian", "Product photo needs internet — add it later by editing": "Foto produk memerlukan internet — tambah kemudian melalui suntingan", "Period summary": "Ringkasan tempoh", "Bought": "Dibeli", "Paid": "Dibayar", "Left on credit": "Baki hutang", "Sales": "Jualan", "Sold": "Dijual", "Collected": "Dikutip", "Total expenses (accrued)": "Jumlah perbelanjaan (terakru)", "Includes salaries etc. even if unpaid": "Termasuk gaji dll. walaupun belum dibayar", "Still unpaid": "Belum dibayar", "Profit (accounting basis)": "Untung (asas perakaunan)", "− Cost of goods sold": "− Kos barang dijual", "Only what was actually sold, not everything bought": "Hanya yang benar-benar dijual, bukan semua yang dibeli", "= Gross profit": "= Untung kasar", "− Expenses": "− Perbelanjaan", "= Net profit": "= Untung bersih", "Stock-count method (restaurants etc.)": "Kaedah kiraan stok (restoran dll.)", "Opening stock": "Stok awal", "+ Purchases into stock": "+ Pembelian ke dalam stok", "− Closing stock": "− Stok akhir", "= Materials used": "= Bahan digunakan", "Matches cost above except stock adjustments/production": "Sepadan dengan kos di atas kecuali pelarasan stok/pengeluaran", "Cash movement (actual in/out)": "Pergerakan tunai (masuk/keluar sebenar)", "In": "Masuk", "Cash sales + debt collections": "Jualan tunai + kutipan hutang", "Out": "Keluar", "Purchases + supplier payments + paid expenses": "Pembelian + bayaran pembekal + perbelanjaan dibayar", "Net cash": "Tunai bersih", "May differ from profit because credit and stock are not in it": "Mungkin berbeza daripada untung kerana hutang dan stok tidak termasuk", "Balances now": "Baki sekarang", "Owed to us": "Terhutang kepada kita", "We owe": "Kita berhutang", "Feedback": "Maklum balas", "Team": "Pasukan", "No device yet": "Belum ada peranti", "Releasing lets the user sign in from a new device (the first device is bound). Continue?": "Melepaskan membolehkan pengguna log masuk dari peranti baharu (peranti pertama akan diikat). Teruskan?", "Device released": "Peranti dilepaskan", "An assistant can review payments and manage subscriptions only. No access to shops’ financial data, plans, settings or users.": "Pembantu hanya boleh menyemak bayaran dan mengurus langganan. Tiada akses kepada data kewangan kedai, pelan, tetapan atau pengguna.", "Add assistant": "Tambah pembantu", "Release device": "Lepaskan peranti", "We still owe": "Kita masih berhutang", "Unpaid": "Belum dibayar", "Paid now (0 = fully on credit)": "Dibayar sekarang (0 = sepenuhnya hutang)", "Payee (employee, landlord, supplier) — the remainder is recorded as owed to them": "Penerima (pekerja, tuan rumah, pembekal) — baki direkodkan sebagai terhutang kepada mereka", "Remaining owed": "Baki terhutang", "Expense type name (e.g. gas, maintenance)": "Nama jenis perbelanjaan (cth. gas, penyelenggaraan)", "Loading verification...": "Memuatkan pengesahan...", "Could not load verification": "Tidak dapat memuatkan pengesahan", "Please complete the verification": "Sila lengkapkan pengesahan", "Quick check": "Semakan pantas", "Verification failed": "Pengesahan gagal", "Please try again in a moment": "Sila cuba lagi sebentar lagi", "Wrong answer": "Jawapan salah", "Change password": "Tukar kata laluan", "Current password": "Kata laluan semasa", "New password": "Kata laluan baharu", "Enter current password": "Masukkan kata laluan semasa", "New password is the same": "Kata laluan baharu sama dengan yang lama", "Cannot read account": "Tidak dapat membaca akaun", "Current password is wrong": "Kata laluan semasa salah", "Password changed": "Kata laluan ditukar", "Permissions": "Kebenaran", "Everything is allowed by role. Untick to block a permission for this user.": "Semua dibenarkan mengikut peranan. Nyahtanda untuk menyekat kebenaran bagi pengguna ini.", "Items": "Item", "Stock value": "Nilai stok", "Running low": "Hampir habis", "Out of stock": "Kehabisan stok", "Expiring soon": "Hampir tamat tempoh", "Stocktake": "Kira stok", "Purchase": "Pembelian", "Low": "Rendah", "Batch": "Kelompok", "Expired": "Tamat tempoh", "Min": "Min", "Counted": "Dikira", "Movement": "Pergerakan", "Adjust": "Laras", "Stocktake note": "Catatan kira stok", "Apply counts": "Sahkan kiraan", "No differences entered": "Tiada perbezaan dimasukkan", "Apply stocktake": "Sahkan kira stok", "Adjust quantity": "Laras kuantiti", "In system": "Dalam sistem", "Actual counted quantity": "Kuantiti sebenar dikira", "Invalid quantity": "Kuantiti tidak sah", "Last 90 days": "90 hari lepas", "Opening": "Pembukaan", "Qty": "Kuantiti", "Close": "Tutup", "View reports & profit": "Lihat laporan & keuntungan", "Void invoices & vouchers": "Batalkan invois & baucar", "Give discounts": "Beri diskaun", "Add / edit products": "Tambah / sunting produk", "Transfer funds & payment accounts": "Pindahan wang & akaun bayaran"});
const tr = (a, b) => LANG === 'ar' ? a : (LANG === 'ms' ? (MSX[b] || b) : b);
let LANG = localStorage.getItem('lang') || 'ar';
const t = k => (TX[LANG] && TX[LANG][k]) || (LANG === 'ms' && TX.en[k]) || TX.ar[k] || k;
function setLang(l, user) { if (user) localStorage.setItem('lang_user', '1'); LANG = l; localStorage.setItem('lang', l); document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'; }

/* ---------- أدوات ---------- */
const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const S = { ctx: null, route: 'home', products: null, parties: null, accounts: null, cart: [], pay: [], partyId: '', discount: 0, tier: 'retail', busy: false };
const dec = () => (S.ctx?.tenant?.currency_decimals ?? 2);
const money = n => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: dec(), maximumFractionDigits: dec() });
const cur = () => S.ctx?.tenant?.currency_code || '';
const round = (n, d = dec()) => Math.round((Number(n) + Number.EPSILON) * 10 ** d) / 10 ** d;
const role = () => S.ctx?.role;
const isRO = () => role() === 'support_readonly' || (S.ctx && S.ctx.subscription_active === false);
function toast(msg, err) {
  const box = document.getElementById('toast'); const d = document.createElement('div');
  if (err === 'w') d.className = 'w'; else if (err) d.className = 'e'; d.textContent = msg; box.appendChild(d); setTimeout(() => d.remove(), err === true ? 6000 : (err === 'w' ? 4500 : 2500));
}
const READ_RPC = /^(gen_(dashboard|get_settings|list_subscribers|requests_list|notices_list|pay_info_get|cycles_list|cycle_detail|statement|overdue|tickets_list|fuel_overview|month_report)$|get_shop_policies$|payment_account_info$|list_staff_pick$|report_|party_statement$|account_statement$|stock_movement_report$|list_staff$|list_devices$|list_platform_staff$|list_staff_perms$|get_delivery_product$|get_order_receipt$|report_cashiers$|my_branch$|list_branches$|branch_stock$|list_installment_plans$|serial_cfg_list$|variant_matrix$|list_store_offers$|list_couriers$|get_advice$|delivery_orders$|delivery_summary$|delivery_history$|my_installments$|my_alerts$|fx_overview$|fx_statement$|bank_recon_list$|variant_groups$|agent_dashboard$|msg_list$|msg_unread$|my_deletion_request$)/;
const REPORT_RPC = /^report_/;
const QUEUE_RPC = { gen_submit_reading: 'قراءة عداد', gen_send_cycle: 'إرسال القراءات للمحاسب', gen_ticket_save: 'طلب دعم فني', gen_ticket_update: 'تحديث طلب دعم', gen_collect: 'تحصيل من مشترك', gen_add_charge: 'رسم على مشترك', create_party: 'عميل/مورد جديد', create_expense_bill: 'مصروف', create_payment_voucher: 'سند صرف', create_receipt: 'سند قبض', create_purchase: 'فاتورة شراء',
  create_product_full: 'صنف جديد', save_category: 'فئة', set_product_category: 'تصنيف صنف', set_product_unit: 'وحدة صنف', update_party: 'تعديل عميل/مورد', transfer_funds: 'تحويل أموال',
  add_expense_type: 'نوع مصروف', create_payment_account: 'حساب مالي', save_recipe: 'وصفة', produce: 'تصنيع', save_addon: 'إضافة صنف', save_partner: 'شريك', partner_transaction: 'حركة شريك', create_asset: 'أصل ثابت',
  adjust_stock: 'تسوية مخزون', close_shift: 'إغلاق صندوق كاشير', void_sale: 'إلغاء فاتورة بيع', void_purchase: 'إلغاء فاتورة شراء', void_expense_bill: 'إلغاء مصروف', void_payment_voucher: 'إلغاء سند صرف', create_stock_transfer: 'تحويل مخزون', create_quotation: 'عرض سعر', cancel_quotation: 'إلغاء عرض سعر', update_payment_account_info: 'بيانات حساب', post_depreciation: 'إهلاك' };
const uid = () => crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
function makeTemp(name, a) {   // معرّفات مؤقتة لما يُنشأ بدون إنترنت؛ تُستبدل بالحقيقية عند المزامنة
  if (name === 'create_party' || name === 'set_product_unit') { const id = uid(); return { temp: { id }, ret: id }; }
  if (name === 'save_category') { if (a.p_id) return { temp: null, ret: a.p_id }; const id = uid(); return { temp: { id }, ret: id }; }
  if (name === 'create_product_full') { const p = uid(), u = [uid()]; if (a.p_extra_unit && Number(a.p_extra_factor) >= 2) u.push(uid()); return { temp: { p, u }, ret: { id: p, units: u } }; }
  return { temp: null, ret: null };
}
const isOff = () => S.offline || !navigator.onLine;
const needNet = (p) => { toast(p ? tr('هذه الصفحة لم تُحمَّل بعد على الجهاز. افتحها مرة وأنت متصل بالإنترنت', 'This page is not stored on this device yet. Open it once while online') : tr('هذه العملية تحتاج إنترنت', 'This needs an internet connection'), true); throw new Error('offline'); };
async function rpc(name, args) { const r = await rpcCore(name, args); return name === 'party_statement' && Array.isArray(r) ? overlayStatement(r, (args || {}).p_party) : r; }
async function queueRpc(name, args) {
  const amt = Number((args || {}).p_amount) || Number((args || {}).p_total) || 0;
  const l = await outbox.list(); const mt = makeTemp(name, args || {});
  l.push({ ref: uid(), kind: 'rpc', fn: name, args: { ...(args || {}), p_at: new Date().toISOString() }, temp: mt.temp, total: amt, at: new Date().toISOString(), summary: QUEUE_RPC[name] + ((args || {}).p_name ? ': ' + args.p_name : '') });
  S.parties = null; S.products = null; S.cats = null; S.accounts = null; await outbox.save(l); drawOffBar(); toast('📴 ' + tr('حُفظ على الجهاز وسيُرسل عند عودة الإنترنت', 'Saved on device, will be sent when online'), 'w'); return mt.ret;
}
/* الجلسة ضاعت (انتهت/سُحبت) والصفحة ما زالت مفتوحة: الطلبات تصل كـ«مجهول» فتظهر أخطاء permission denied. نعلمه ونعيده لشاشة الدخول بدل أخطاء متتالية */
let __authLostShown = false;
async function authLost(error) {
  try {
    if (!error || !/permission denied for (function|table)/i.test(String(error.message || ''))) return false;
    const r = await sb.auth.getSession(); if (r && r.data && r.data.session) return false;
    if (!__authLostShown) { __authLostShown = true; toast('🔒 ' + tr('انتهت جلسة الدخول. سجّل الدخول من جديد.', 'Your session ended. Please sign in again.'), true); setTimeout(() => location.reload(), 2200); }
    return true;
  } catch { return false; }
}
/* S.offline مجرد «تلميح»: لا يمنع أبداً محاولة الشبكة إذا كان الجهاز متصلاً؛ أي نجاح يعيد الاتصال تلقائياً */
async function rpcCore(name, args) {
  const isRead = READ_RPC.test(name); const ckey = isRead ? okey('r:' + name + ':' + JSON.stringify(args || {})) : null; const mkey = name === 'stock_movement_report' && args ? okey('rl:smr:' + args.p_product) : null;
  if (!navigator.onLine) {
    if (isRead) { const c = await Off.get(ckey); if (c !== undefined) return c; const st = mkey ? await Off.get(mkey) : (REPORT_RPC.test(name) ? await Off.get(okey('rl:' + name)) : undefined); if (st !== undefined) { toast('⚠ ' + tr('أرقام من آخر مزامنة وقد لا تطابق الفترة المختارة. تتحدّث عند عودة الإنترنت', 'Figures from the last sync; may not match the selected period. Updates when online'), 'w'); return st; } return needNet(true); }
    if (QUEUE_RPC[name]) return queueRpc(name, args);
    return needNet(false);
  }
  if (S.offline) {
    if (isRead) { const c = await Off.get(ckey); if (c !== undefined) { probeOnline(); return c; } }
    else if (QUEUE_RPC[name] && (await outbox.list()).length) return queueRpc(name, args);
  }
  let rr;
  if (isRead && ckey) {
    const c0 = await Off.get(ckey);
    if (c0 !== undefined) { const slow = Symbol(); const p0 = Promise.resolve(sb.rpc(name, args || {})); const r0 = await Promise.race([p0, new Promise(rs => setTimeout(() => rs(slow), 7000))]); if (r0 === slow) { S.offline = true; drawOffBar(); p0.then(r => { if (r && !r.error) { Off.set(ckey, r.data ?? null); probeOnline(); } }).catch(() => { }); return c0; } rr = r0; }
  }
  const { data, error } = rr || await sb.rpc(name, args || {});
  if (error) {
    if (isNetErr(error)) { if (isRead) { const c = await Off.get(ckey); if (c !== undefined) { S.offline = true; drawOffBar(); return c; } const st = REPORT_RPC.test(name) ? await Off.get(okey('rl:' + name)) : undefined; if (st !== undefined) { S.offline = true; drawOffBar(); toast('⚠ ' + tr('أرقام من آخر مزامنة وقد لا تطابق الفترة المختارة', 'Figures from the last sync; may not match the selected period'), 'w'); return st; } } if (QUEUE_RPC[name]) { S.offline = true; return queueRpc(name, args); } }
    if (await authLost(error)) throw error;
    if (!S.quiet) toast(error.message || String(error), true); throw error;
  }
  if (S.offline) probeOnline();
  if (isRead) { Off.set(ckey, data ?? null); if (mkey) Off.set(mkey, data ?? null); if (REPORT_RPC.test(name)) Off.set(okey('rl:' + name), data ?? null); }
  return data;
}
function qkey(p) { try { if (!p || !p.url) return null; let hd = ''; const h_ = p.headers; if (h_) hd = (typeof h_.get === 'function' ? (h_.get('Accept') || '') : (h_.Accept || h_.accept || '')); return okey('q:' + (p.method || 'GET') + ' ' + p.url.href + ' ' + hd); } catch { return null; } }
async function q(promise) {
  const key = qkey(promise);
  if (!navigator.onLine) { if (key) { const c = await Off.get(key); if (c !== undefined) return c; } return needNet(true); }
  if (S.offline && key) { const c = await Off.get(key); if (c !== undefined) { probeOnline(); return c; } }
  let res;
  try {
    if (key && (!promise.method || promise.method === 'GET')) {
      const c0 = await Off.get(key);
      if (c0 !== undefined) { const slow = Symbol(); const r0 = await Promise.race([Promise.resolve(promise), new Promise(rs => setTimeout(() => rs(slow), 7000))]); if (r0 === slow) { S.offline = true; drawOffBar(); Promise.resolve(promise).then(r => { if (r && !r.error) { Off.set(key, r.data ?? null); probeOnline(); } }).catch(() => { }); return c0; } res = r0; }
      else res = await promise;
    } else res = await promise;
  } catch (e) { res = { error: e }; }
  const { data, error } = res;
  if (error) {
    if (isNetErr(error) && key) { const c = await Off.get(key); if (c !== undefined) { S.offline = true; drawOffBar(); return c; } }
    if (await authLost(error)) throw error;
    if (!S.quiet) toast(error.message || String(error), true); throw error;
  }
  if (S.offline) probeOnline();
  if (key) Off.set(key, data ?? null); return data;
}
function modal(html, onMount) {
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="box">${html}</div>`;
  m.addEventListener('click', e => { if (e.target === m) m.remove(); });
  document.body.appendChild(m); if (onMount) onMount(m); return m;
}
const val = (root, sel) => root.querySelector(sel)?.value ?? '';
const POL = () => S.pol || {};
const WA_SVG = '<svg viewBox="0 0 32 32" width="18" height="18" fill="#fff" aria-hidden="true"><path d="M16.04 3C9.4 3 4 8.33 4 14.9c0 2.3.67 4.45 1.83 6.27L4 28l7.1-1.8a12.1 12.1 0 0 0 4.94 1.05C22.68 27.25 28 21.92 28 15.35S22.68 3 16.04 3zm0 22.2c-1.6 0-3.1-.43-4.4-1.2l-.32-.19-4.2 1.07 1.12-4.04-.2-.33a9.3 9.3 0 0 1-1.4-4.9c0-5.1 4.2-9.25 9.4-9.25s9.4 4.15 9.4 9.25-4.2 9.59-9.4 9.59zm5.2-6.9c-.28-.14-1.7-.83-1.95-.93-.27-.1-.46-.14-.65.14-.2.28-.74.93-.9 1.12-.17.2-.33.2-.62.07-.28-.14-1.2-.43-2.28-1.4-.85-.74-1.42-1.65-1.58-1.93-.17-.28 0-.43.12-.57.13-.13.28-.33.42-.5.14-.16.2-.28.28-.47.1-.2.05-.35-.02-.5-.07-.14-.65-1.55-.9-2.12-.23-.55-.47-.48-.65-.48h-.55c-.2 0-.5.07-.77.35-.27.28-1 .97-1 2.37s1.03 2.75 1.17 2.94c.14.2 2.02 3.05 4.9 4.28.68.3 1.22.47 1.64.6.7.2 1.32.18 1.82.1.55-.08 1.7-.7 1.94-1.37.24-.67.24-1.25.17-1.37-.07-.12-.26-.2-.55-.33z"/></svg>';
const waSupportLink = () => `https://wa.me/${waNumber(CFG.SUPPORT_WHATSAPP)}`;
function brandFoot() {
  return `<div class="foot"><div class="nm">${h(CFG.APP_TAGLINE)}</div>
   <a class="wa" href="${waSupportLink()}" target="_blank" rel="noopener"><i>${WA_SVG}</i><span dir="ltr" style="unicode-bidi:isolate">${h(CFG.SUPPORT_WHATSAPP_SHOW)}</span></a><div class="ver" dir="ltr">v${h(CFG.APP_VERSION)}</div></div>`;
}
const MODE = ['delivery', 'generator', 'restaurant', 'wholesale', 'admin', 'agent', 'cashbox', 'agentmgr'].includes(window.ABSIR_MODE) ? window.ABSIR_MODE : 'shop';
try { document.documentElement.dataset.mode = MODE; } catch { }
const modeBanner = () => ({ delivery: `<div style="text-align:center;margin:6px 0 10px;font-weight:700;color:#c2570c">🛵 ${tr('بوابة شركات التوصيل', 'Delivery companies portal')}</div>`, generator: `<div class="modetag">⚡ ${tr('بوابة أصحاب المولدات', 'Generator owners portal')}</div>`, restaurant: `<div class="modetag">🍽 ${tr('بوابة المطاعم والكافيهات', 'Restaurants & cafes portal')}</div>`, wholesale: `<div class="modetag">🏬 ${tr('بوابة تجارة الجملة والتوزيع', 'Wholesale & distribution portal')}</div>`, admin: `<div class="modetag">🛡️ ${tr('دخول إدارة المنصة', 'Platform administration')}</div>`, agent: `<div class="modetag">🤝 ${tr('دخول الوكلاء', 'Sales agents sign-in')}</div>`, cashbox: `<div class="modetag">🏦 ${tr('دخول مدراء الصناديق', 'Cash box managers sign-in')}</div>`, agentmgr: `<div class="modetag">👔 ${tr('دخول مدراء الوكلاء', 'Agent managers sign-in')}</div>` }[MODE] || '');
const modeLink = () => { if (['admin', 'agent', 'cashbox', 'agentmgr'].includes(MODE)) return ''; const chips = [['shop', 'index.html', '🏪', tr('محل / سوبرماركت', 'Shop'), 'Kedai'], ['delivery', 'delivery.html', '🛵', tr('شركة توصيل', 'Delivery company')], ['restaurant', 'restaurant.html', '🍽', tr('مطعم أو كافيه', 'Restaurant / café')], ['wholesale', 'wholesale.html', '🏬', tr('تجارة جملة', 'Wholesale')], ['generator', 'generator.html', '⚡', tr('صاحب مولد', 'Generator')]]; return `<div style="text-align:center;margin:14px 0 0"><div class="mut" style="font-size:.78rem;margin-bottom:6px">${tr('نوع نشاطك؟ ادخل من صفحتك:', 'Your business type? Sign in from your page:')}</div><div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center">${chips.map(c => `<a href="${c[1]}" style="text-decoration:none;font-size:.8rem;padding:5px 11px;border-radius:999px;border:1px solid ${c[0] === MODE ? '#2dd4bf' : 'rgba(148,163,184,.45)'};background:${c[0] === MODE ? 'rgba(45,212,191,.16)' : 'transparent'};color:inherit;white-space:nowrap">${c[2]} ${c[3]}</a>`).join('')}</div></div>`; };
function authShell(inner) {
  return `<div class="login card"><div class="splash">${lgImg()}<b>${h(CFG.APP_NAME)}</b><small style="display:block;opacity:.7;margin-top:2px" dir="ltr">v${h(CFG.APP_VERSION)}</small></div>${modeBanner()}${inner}${modeLink()}</div><p style="text-align:center;margin:14px 0 0"><a href="/about" style="color:var(--gold2,#e7c978);font-weight:700;text-decoration:none">ℹ️ ${tr('عن أَبْصِر وما يقدّمه لك', 'About Absir and what it offers')}</a></p>${brandFoot()}`;
}
const CURRENCIES = [['ILS', 'شيكل إسرائيلي ₪'], ['JOD', 'دينار أردني'], ['USD', 'دولار أمريكي $'], ['EGP', 'جنيه مصري'], ['SAR', 'ريال سعودي'], ['AED', 'درهم إماراتي'], ['EUR', 'يورو €'], ['TRY', 'ليرة تركية'], ['KWD', 'دينار كويتي'], ['QAR', 'ريال قطري'], ['LBP', 'ليرة لبنانية'], ['IQD', 'دينار عراقي'], ['SYP', 'ليرة سورية'], ['YER', 'ريال يمني'], ['LYD', 'دينار ليبي'], ['DZD', 'دينار جزائري'], ['MAD', 'درهم مغربي'], ['TND', 'دينار تونسي'], ['MYR', 'رينغيت ماليزي RM'], ['SGD', 'دولار سنغافوري'], ['IDR', 'روبية إندونيسية'], ['BND', 'دولار بروناي'], ['PKR', 'روبية باكستانية'], ['INR', 'روبية هندية'], ['GBP', 'جنيه إسترليني £'], ['BHD', 'دينار بحريني'], ['OMR', 'ريال عماني']];
const decOf = c => ['KWD', 'IQD', 'LYD', 'TND', 'JOD', 'BHD', 'OMR'].includes(c) ? 3 : (['SYP', 'YER', 'LBP', 'IDR'].includes(c) ? 0 : 2);
const UNITS = ['حبة', 'كرتونة', 'علبة', 'باكيت', 'كيس', 'زجاجة', 'شريط', 'عبوة', 'دزينة', 'كيلو', 'غرام', 'لتر', 'متر', 'طرد'];
const CREDITS = [0, 500, 1000, 2000, 3000, 5000, 10000, 20000];
const FACTORS = [2, 3, 4, 5, 6, 10, 12, 20, 24, 30, 36, 48, 50, 100];
/* حقل اختيار مع خيار "أخرى" — يرجع نص HTML، وgetChoice يقرأ القيمة */
function choice(id, opts, sel, o = {}) {
  const has = sel == null || sel === '' || opts.map(String).includes(String(sel));
  return `<select id="${id}" data-choice="1">${o.none ? `<option value="">${t('none_opt')}</option>` : ''}${opts.map(x => `<option value="${h(x)}" ${String(x) === String(sel) ? 'selected' : ''}>${h(x)}${o.suffix || ''}</option>`).join('')}<option value="__o" ${has ? '' : 'selected'}>${t('other')}</option></select>
   <input id="${id}_o" ${o.num ? 'type="number" step="any" min="0" inputmode="decimal"' : ''} placeholder="${t('other')}" style="display:none;margin-top:6px" value="${has ? '' : h(sel)}">`;
}
function bindChoices(root) {
  root.querySelectorAll('select[data-choice]').forEach(sl => { const o = root.querySelector('#' + sl.id + '_o'); const f = () => { o.style.display = sl.value === '__o' ? '' : 'none'; }; sl.onchange = f; f(); });
}
const getChoice = (root, id) => { const sl = root.querySelector('#' + id); return sl.value === '__o' ? root.querySelector('#' + id + '_o').value.trim() : sl.value; };
function confirmBox(title, text, yes, no) {
  return new Promise(res => {
    const m = modal(`<h2 style="color:var(--warn)">⚠ ${h(title)}</h2><p style="font-size:17px">${h(text)}</p><div class="row" style="margin-top:14px"><button class="gold" id="y">${h(yes)}</button><button id="n">${h(no || t('cancel'))}</button></div>`);
    m.querySelector('#y').onclick = () => { m.remove(); res(true); }; m.querySelector('#n').onclick = () => { m.remove(); res(false); };
    m.addEventListener('click', e => { if (e.target === m) res(false); });
  });
}
function downloadCSV(name, rows) {
  const esc = x => { const v = String(x ?? ''); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const blob = new Blob(['\ufeff' + rows.map(r => r.map(esc).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name + '.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
let _ac; function beep() { try { _ac = _ac || new (window.AudioContext || window.webkitAudioContext)(); const o = _ac.createOscillator(), g = _ac.createGain(); o.frequency.value = 1100; g.gain.value = 0.08; o.connect(g); g.connect(_ac.destination); o.start(); o.stop(_ac.currentTime + 0.09); navigator.vibrate && navigator.vibrate(30); } catch {} }
/* EAN-13 كـ SVG */
function ean13svg(code) {
  if (!/^\d{13}$/.test(code)) return '';
  const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'], G = ['0100111', '0110011', '0011011', '0100001', '0011101', '0111001', '0000101', '0010001', '0001001', '0010111'], R = ['1110010', '1100110', '1101100', '1000010', '1011100', '1001110', '1010000', '1000100', '1001000', '1110100'];
  const P = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
  const d = [...code].map(Number); let b = '101'; const par = P[d[0]];
  for (let i = 0; i < 6; i++) b += (par[i] === 'L' ? L : G)[d[i + 1]]; b += '01010'; for (let i = 7; i < 13; i++) b += R[d[i]]; b += '101';
  const bars = [...b].map((c, i) => c === '1' ? `<rect x="${i + 9}" y="0" width="1" height="${[0, 1, 2, 46, 47, 48, 49, 92, 93, 94].includes(i) ? 56 : 50}"/>` : '').join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 113 64" width="100%" style="max-width:190px"><rect width="113" height="64" fill="#fff"/>${bars}<text x="2" y="62" font-size="9" font-family="monospace">${d[0]}</text><text x="13" y="62" font-size="9" font-family="monospace" textLength="42">${code.slice(1, 7)}</text><text x="60" y="62" font-size="9" font-family="monospace" textLength="42">${code.slice(7)}</text></svg>`;
}
const avColor = n => { let x = 0; for (const c of String(n)) x = (x * 31 + c.charCodeAt(0)) % 360; return `hsl(${x} 45% 42%)`; };
function waNumber(p) { let d = String(p || '').replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); else if (d.startsWith('0')) d = CFG.DEFAULT_COUNTRY_CODE + d.slice(1); return d; }
function waLink(phone, text) { return `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(text)}`; }
const portalOn = () => !!(S.ctx && S.ctx.tenant && S.ctx.tenant.portal_allowed);
const portalLinkOf = no => `${location.origin}${location.pathname.replace(/[^/]*$/, '')}portal.html#/${S.ctx.tenant.slug}/${no}`;
const partyNoOf = p => { if (!p) return ''; if (p.party_no) return p.party_no; const x = (S.parties || []).find(y => y.party_id === (p.party_id || p.id)); return (x && x.party_no) || ''; };
/* رابط صفحة العميل الأونلاين داخل الرسائل (إذا كانت الخدمة مفعّلة للمحل) */
const portalNote = (p, short) => { const no = partyNoOf(p); if (!portalOn() || !no) return ''; const l = portalLinkOf(no);
  return short ? `\n${tr('كشف حسابك كاملاً:', 'Your full statement:')} ${l}` : `\n\n🔗 ${tr('هذه صفحتك الخاصة عندنا، تشوف منها كشف حسابك وفواتيرك ودفعاتك بأي وقت وبكل سهولة 👇', 'This is your own page with us — see your statement, invoices and payments anytime, easily 👇')}\n${l}`; };
function stockText(p) {
  const units = (p.product_units || []).filter(u => !u.is_base && u.is_active).sort((a, b) => b.factor - a.factor);
  let rest = Number(p.qty_on_hand), parts = [];
  for (const u of units) { const n = Math.floor(rest / u.factor + 1e-9); if (n > 0) { parts.push(`${n} ${u.unit_name}`); rest = round(rest - n * u.factor, 4); } }
  if (rest > 0 || !parts.length) parts.push(`${+rest.toFixed(4)} ${p.base_unit}`);
  return parts.join(' + ');
}
async function compressImage(file) {
  const bmp = await createImageBitmap(file); const max = 1400; const r = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * r); c.height = Math.round(bmp.height * r);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise(res => c.toBlob(res, 'image/jpeg', 0.72));
}
async function uploadReceipt(file) {
  const blob = await compressImage(file);
  const path = `${S.ctx.tenant_id}/${crypto.randomUUID()}.jpg`;
  const { error } = await sb.storage.from('receipts').upload(path, blob, { contentType: 'image/jpeg' });
  if (error) { toast('تعذّر رفع الصورة: ' + error.message, true); throw error; }
  return path;
}


/* زر اللغة الدائم */
function langSwitch() {
  let el = document.getElementById('langsw'); if (!el) { el = document.createElement('div'); el.id = 'langsw'; document.body.appendChild(el); }
  el.innerHTML = ['ar', 'en', 'ms'].map(l => `<button data-lg="${l}" class="${l === LANG ? 'on' : ''}">${l === 'ar' ? 'ع' : l === 'en' ? 'EN' : 'MY'}</button>`).join('');
  if (window.Theme) Theme.button(el, LANG);
  el.querySelectorAll('[data-lg]').forEach(b => b.onclick = () => { if (b.dataset.lg === LANG) return; setLang(b.dataset.lg, true); if (S.ctx && S.ctx.tenant_id !== undefined && S.route) { render(); } else location.reload(); langSwitch(); });
}
/* ---------- الأوفلاين: تخزين محلي + طابور مبيعات + مزامنة ---------- */
const Off = (() => {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((res, rej) => { try { const r = indexedDB.open('absir', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } }));
  const tx = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t_ = db.transaction('kv', mode); const st = t_.objectStore('kv'); const rq = fn(st); t_.oncomplete = () => res(rq && rq.result); t_.onerror = () => rej(t_.error); }); };
  return {
    get: async k => { try { return await tx('readonly', st => st.get(k)); } catch { return undefined; } },
    set: async (k, v) => { try { await tx('readwrite', st => st.put(v, k)); } catch {} },
    del: async k => { try { await tx('readwrite', st => st.delete(k)); } catch {} }
  };
})();
const isNetErr = e => !navigator.onLine || /failed to fetch|fetch failed|networkerror|network request failed|load failed|timed? ?out|due to timeout|signal is aborted/i.test(String((e && (e.message || e)) || ''));
const okey = k => (S.ctx?.tenant_id || localStorage.getItem(TIDK) || 'x') + ':' + k;
// جلب مع حفظ نسخة محلية؛ عند انقطاع الشبكة نستعمل النسخة المحفوظة
async function cq(key, build) {
  if (S.offline || !navigator.onLine) { const c = await Off.get(okey(key)); if (c) return c; }
  try {
    const { data, error } = await build();
    if (error) { if (isNetErr(error)) throw error; toast(error.message, true); throw error; }
    Off.set(okey(key), data); return data;
  } catch (e) {
    if (isNetErr(e)) { const c = await Off.get(okey(key)); if (c) { S.offline = true; return c; } }
    throw e;
  }
}
const outbox = { list: async () => (await Off.get(okey('outbox'))) || [], save: async l => Off.set(okey('outbox'), l) };

/* ---------- عمليات معلّقة تظهر فوراً في القوائم والأرصدة والكشوف ---------- */
async function pendList() { try { return S.ctx && S.ctx.tenant_id ? await outbox.list() : []; } catch { return []; } }
const pDelta = it => {   // أثر العملية على رصيد الشخص (موجب = عليه لنا، سالب = علينا له)
  if (it.kind !== 'rpc') return it.pid ? { id: it.pid, d: Number(it.due) || 0, label: tr('فاتورة معلّقة', 'Pending invoice'), type: 'sale', no: it.inv && it.inv.invoice_no } : null;
  const a = it.args || {}; const am = Number(a.p_amount) || 0;
  if (it.fn === 'create_receipt' && a.p_party && (a.p_kind || 'customer_payment') === 'customer_payment') return { id: a.p_party, d: -am, label: tr('سند قبض معلّق', 'Pending receipt'), type: 'receipt' };
  if (it.fn === 'create_payment_voucher' && a.p_kind === 'customer_refund' && a.p_party) return { id: a.p_party, d: am, label: tr('إرجاع معلّق للعميل', 'Pending customer refund'), type: 'payment_voucher' };
  if (it.fn === 'create_payment_voucher' && a.p_kind === 'supplier_payment' && a.p_party) return { id: a.p_party, d: am, label: tr('سند صرف معلّق', 'Pending payment'), type: 'payment_voucher' };
  if (it.fn === 'create_expense_bill' && a.p_party) { const due = am - (a.p_paid === undefined || a.p_paid === null ? am : Number(a.p_paid) || 0); return due > 0 ? { id: a.p_party, d: -due, label: tr('مصروف آجل معلّق', 'Pending expense'), type: 'expense_bill' } : null; }
  return null;
};
async function overlayParties(list) {
  const pl = await pendList(); if (!pl.length) return list; const m = {};
  list = list.slice();
  pl.forEach(it => { if (it.kind === 'rpc' && it.fn === 'create_party' && it.temp) { const a = it.args; const op = Number(a.p_opening) || 0; list.push({ party_id: it.temp.id, party_no: '⏳', name: a.p_name, phone: a.p_phone || null, is_customer: !!a.p_is_customer, is_supplier: !!a.p_is_supplier, credit_limit: a.p_credit_limit || 0, balance: a.p_is_supplier && !a.p_is_customer ? -op : op, is_active: true, _pending: true }); } });
  pl.forEach(it => { if (it.kind === 'rpc' && it.fn === 'update_party' && it.args && it.args.p_id) { const i = list.findIndex(x => x.party_id === it.args.p_id); if (i >= 0) list[i] = { ...list[i], ...(it.args.p_name ? { name: it.args.p_name } : {}), ...(it.args.p_phone !== undefined ? { phone: it.args.p_phone } : {}) }; } });
  list.sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));
  pl.forEach(it => { const d = pDelta(it); if (d) m[d.id] = (m[d.id] || 0) + d.d; });
  return list.map(p => m[p.party_id] ? { ...p, balance: Number(p.balance) + m[p.party_id] } : p);
}
async function overlayProducts(list) {
  const pl = await pendList(); const m = {};
  if (pl.some(it => it.kind === 'rpc' && ['create_product_full', 'set_product_unit', 'set_product_category'].includes(it.fn))) {
    list = list.map(p => ({ ...p, product_units: (p.product_units || []).slice() }));
    pl.forEach(it => {
      if (it.kind !== 'rpc') return; const a = it.args || {};
      if (it.fn === 'create_product_full' && it.temp) {
        const pu = [{ id: it.temp.u[0], unit_name: a.p_base_unit || 'حبة', factor: 1, is_base: true, barcode: a.p_barcode || null, sale_price: a.p_sale_price || 0, wholesale_price: a.p_wholesale_price ?? null, is_active: true }];
        if (it.temp.u[1]) pu.push({ id: it.temp.u[1], unit_name: a.p_extra_unit, factor: Number(a.p_extra_factor), is_base: false, barcode: null, sale_price: a.p_extra_price || 0, wholesale_price: a.p_extra_wholesale ?? null, is_active: true });
        list.push({ id: it.temp.p, name: a.p_name, category_id: a.p_category || null, base_unit: a.p_base_unit || 'حبة', qty_on_hand: Number(a.p_opening_qty) || 0, track_expiry: !!a.p_track_expiry, is_active: true, min_qty_alert: a.p_min_alert || 0, image_path: null, product_units: pu, product_addons: [], _pending: true });
      } else if (it.fn === 'set_product_category') { const p = list.find(x => x.id === a.p_product); if (p) p.category_id = a.p_category || null; }
      else if (it.fn === 'set_product_unit') { const p = list.find(x => x.id === a.p_product); if (p) { const nu = { id: (it.temp && it.temp.id) || uid(), unit_name: a.p_unit_name, factor: Number(a.p_factor), is_base: false, barcode: a.p_barcode || null, sale_price: a.p_sale_price || 0, wholesale_price: a.p_wholesale_price ?? null, is_active: a.p_active !== false }; const i = p.product_units.findIndex(u => !u.is_base && u.unit_name === a.p_unit_name); if (i >= 0) p.product_units[i] = { ...nu, id: p.product_units[i].id }; else p.product_units.push(nu); } }
    });
    list.sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));
  }
  pl.forEach(it => (it.stock || []).forEach(x => { m[x.id] = (m[x.id] || 0) + x.base; }));
  return Object.keys(m).length ? list.map(p => m[p.id] ? { ...p, qty_on_hand: Number(p.qty_on_hand) - m[p.id] } : p) : list;
}
async function overlayStatement(rows, pid) {
  const pl = await pendList(); const ex = pl.map(it => ({ it, d: pDelta(it) })).filter(x => x.d && x.d.id === pid && x.d.d !== 0); if (!ex.length) return rows;
  let bal = rows.length ? Number(rows[rows.length - 1].balance) : 0; const out = rows.slice();
  ex.forEach(({ it, d }) => { bal += d.d; out.push({ doc_date: dtm(it.at) || new Date().toLocaleDateString('en-CA'), entry_no: 0, source_type: d.type, doc_no: d.no || '⏳', description: '⏳ ' + d.label, debit: d.d > 0 ? d.d : 0, credit: d.d < 0 ? -d.d : 0, balance: bal, pending: true }); });
  return out;
}
let syncing = false;
async function syncOutbox(manual) {
  if (syncing || !S.ctx || !S.ctx.tenant_id || !navigator.onLine || S.offline) return; syncing = true;
  try {
    let l = await outbox.list(); let did = 0; const idmap = (await Off.get(okey('idmap'))) || {}; const bad = new Set();
    const remap = (x, map) => { let j = JSON.stringify(x); Object.keys(map).forEach(k => { j = j.split(k).join(map[k]); }); return JSON.parse(j); };
    for (let i = 0; i < l.length; i++) {
      let it = l[i];
      if (Object.keys(idmap).length) { it = l[i] = remap(it, idmap); }
      if (it.failed && !manual) { if (it.temp) Object.values(it.temp).flat().forEach(k => bad.add(k)); continue; }
      const js = JSON.stringify(it.args || {}); if ([...bad].some(k => js.includes(k))) { it.failed = tr('تعتمد على عملية سابقة فشلت', 'Depends on an earlier failed operation'); if (it.temp) Object.values(it.temp).flat().forEach(k => bad.add(k)); continue; }
      if (it.kind !== 'rpc' && it.args && Array.isArray(it.args.p_payments) && Number(it.total) > 0 && !it.extras) {   // فواتير قديمة عالقة: دفع أكبر من الإجمالي
        let over = round(it.args.p_payments.reduce((a, x) => a + Number(x.amount), 0) - Number(it.total)); const ex = [];
        if (over > 0.004) { const ps = it.args.p_payments.map(x => ({ ...x })); for (let k = ps.length - 1; k >= 0 && over > 0.004; k--) { const cut = Math.min(over, Number(ps[k].amount)); if (it.args.p_party) ex.push({ p_amount: cut, p_payment_account: ps[k].payment_account_id, p_kind: 'customer_payment', p_party: it.args.p_party, p_person_name: ps[k].person_name || null, p_receipt_path: ps[k].receipt_path || null, p_note: 'زيادة عن الفاتورة (سداد من الحساب)', p_at: it.at }); ps[k].amount = round(Number(ps[k].amount) - cut); over = round(over - cut); } it.args.p_payments = ps.filter(x => Number(x.amount) > 0); }
        it.extras = ex;
      }
      const callIt = () => it.kind === 'rpc' ? sb.rpc('rpc_offline', { p_ref: it.ref, p_fn: it.fn, p_args: it.args }) : sb.rpc('create_sale_offline', { p_ref: it.ref, ...it.args });
      let r = await callIt();
      if (r.error && !isNetErr(r.error) && /p_at/.test(r.error.message || '') && it.args && 'p_at' in it.args) { delete it.args.p_at; r = await callIt(); }
      if (r.error) {
        if (isNetErr(r.error)) break;
        if (it.fn === 'save_category' && it.temp && /الفئة موجودة/.test(r.error.message || '')) {
          const f = await sb.from('categories').select('id').ilike('name', String(it.args.p_name || '').replace(/[%_]/g, '\\$&')).limit(1);
          if (f.data && f.data[0]) { idmap[it.temp.id] = f.data[0].id; it.done = true; did++; continue; }
        }
        it.failed = (r.error.hint === 'NEED_MANAGER' ? t('need_mgr') : r.error.message || String(r.error)); if (it.temp) Object.values(it.temp).flat().forEach(k => bad.add(k)); continue;
      }
      if (it.temp) {
        const d = r.data;
        if (it.temp.p && d && d.id) { idmap[it.temp.p] = d.id; (it.temp.u || []).forEach((tu, k) => { if (d.units && d.units[k]) idmap[tu] = d.units[k]; }); }
        else if (it.temp.id && typeof d === 'string') idmap[it.temp.id] = d;
      }
      if (it.extras && it.extras.length) {
        let xfail = false, xnet = false;
        for (let k = 0; k < it.extras.length; k++) { const rr = await sb.rpc('rpc_offline', { p_ref: it.ref + ':x' + k, p_fn: 'create_receipt', p_args: it.extras[k] }); if (rr.error) { if (isNetErr(rr.error)) xnet = true; else it.failed = rr.error.message || String(rr.error); xfail = true; break; } }
        if (xnet) break; if (xfail) continue;
      }
      it.done = true; did++;
    }
    l = l.filter(x => !x.done); await outbox.save(l);
    if (!l.length) { try { await Off.set(okey('idmap'), {}); } catch { } } else { try { await Off.set(okey('idmap'), idmap); } catch { } }
    if (did && Object.keys(idmap).length && Array.isArray(S.cart)) { try { S.cart = JSON.parse(Object.keys(idmap).reduce((j, k) => j.split(k).join(idmap[k]), JSON.stringify(S.cart))); } catch { } }
    if (did) S.cats = null;
    if (did) { S.products = null; S.parties = null; toast('✓ ' + tr(`تمت مزامنة ${did} عملية`, `${did} item(s) synced`)); prefetchAll(true); }
    drawOffBar();
  } finally { syncing = false; }
}
const accPresets = () => String((S.ctx && S.ctx.tenant && S.ctx.tenant.currency_code) || '').toUpperCase() === 'EGP'
  ? [['البنك الأهلي المصري', 'bank'], ['بنك مصر', 'bank'], ['CIB', 'bank'], ['فودافون كاش', 'wallet'], ['InstaPay', 'wallet'], ['فوري', 'wallet']]
  : [['بنك فلسطين', 'bank'], ['بنك القدس', 'bank'], ['البنك الإسلامي الفلسطيني', 'bank'], ['البنك الوطني', 'bank'], ['جوال باي', 'wallet'], ['PalPay', 'wallet']];
async function drawOffBar() {
  let b = document.getElementById('offbar'); if (!b) { b = document.createElement('div'); b.id = 'offbar'; document.body.appendChild(b); }
  const l = S.ctx && S.ctx.tenant_id ? await outbox.list() : []; const off = !navigator.onLine || S.offline;
  if (!off && !l.length) { b.style.display = 'none'; return; }
  const bad = l.filter(x => x.failed).length;
  const key = off ? 'off' : (bad ? 'bad' : 'wait'); const was = b.className.replace(' mini', '');
  b.style.display = ''; b.className = key + (was === key && b.classList.contains('mini') ? ' mini' : '');
  b.innerHTML = `${off ? `<span class="ot">📴 <span class="otx">${tr('بدون إنترنت — اشتغل عادي وسيُرسل لاحقاً', 'Offline — keep working, it syncs later')}</span></span>` : ''}${l.length ? `<button id="offb">⏳ ${l.length}${bad ? ' ⚠' + bad : ''}<span class="otx"> ${tr('معلّقة', 'pending')}</span></button>` : ''}`;
  if (was !== key) { clearTimeout(window.__offT); window.__offT = setTimeout(() => { const e = document.getElementById('offbar'); if (e) e.classList.add('mini'); }, 4000); }
  const ob = b.querySelector('#offb'); if (ob) ob.onclick = showOutbox;
}
async function showOutbox() {
  const l = await outbox.list();
  const m = modal(`<h2>📤 ${tr('عمليات بانتظار المزامنة', 'Items waiting to sync')}</h2>${l.map((x, i) => `<div class="card" style="padding:10px"><b>${x.total ? money(x.total) + ' ' + h(cur()) : ''}</b> · ${h(x.at.slice(0, 16).replace('T', ' '))}<div class="mut">${h(x.summary)}</div>${x.failed ? `<div class="bad">⚠ ${h(x.failed)}</div><div class="row"><button class="auto" data-rt="${i}">${tr('إعادة المحاولة', 'Retry')}</button><button class="auto bad" data-dl="${i}">${tr('حذف', 'Discard')}</button></div>` : ''}</div>`).join('') || `<div class="mut">${t('none')}</div>`}
   <div class="row" style="margin-top:10px"><button class="pri" id="sy">${tr('مزامنة الآن', 'Sync now')}</button><button id="cx">${t('close')}</button></div>`);
  m.querySelector('#cx').onclick = () => m.remove();
  m.querySelector('#sy').onclick = async () => { await syncOutbox(true); m.remove(); drawOffBar(); };
  m.querySelectorAll('[data-rt]').forEach(b => b.onclick = async () => { const a = await outbox.list(); delete a[+b.dataset.rt].failed; await outbox.save(a); m.remove(); await syncOutbox(true); showOutbox(); });
  m.querySelectorAll('[data-dl]').forEach(b => b.onclick = async () => { if (!confirm(tr('حذف هذه الفاتورة نهائياً؟ لن تُسجَّل.', 'Discard this sale permanently? It will not be recorded.'))) return; const a = await outbox.list(); a.splice(+b.dataset.dl, 1); await outbox.save(a); m.remove(); drawOffBar(); showOutbox(); });
}
let lastSync = Number(localStorage.getItem('absir_sync') || 0);
async function prefetchAll(force) {
  if (!S.ctx || !S.ctx.tenant_id || S.offline || !navigator.onLine || S.prefetching) return;
  if (!force && (document.hidden || Date.now() - lastSync < 5 * 60000)) return;
  S.prefetching = true; S.quiet = true; if (force === 'full') toast('⏳ ' + tr('جاري تجهيز كل الشاشات للعمل بدون إنترنت… لا تغلق الصفحة', 'Preparing all screens for offline use… keep the page open'), 'w'); const mk = () => document.createElement('div'); const r = role(); const keepTab = S.buyTab;
  const run = async fn => { if (!navigator.onLine || S.offline) throw new Error('stop'); try { await fn(); } catch (e) { if (/stop/.test(String(e && e.message))) throw e; } };
  try {
    await run(() => loadProducts(true)); await run(() => loadParties(true)); await run(() => loadAccounts(true));
    if (bizType() === 'generator' && typeof GEN !== 'undefined') {   // المولد: لا نحمّل شاشات السوبرماركت مسبقاً (تزاحم الاتصال)
      await run(() => GEN.home(mk())); await run(() => GEN.subs(mk())); await run(() => GEN.read(mk())); await run(() => GEN.col(mk())); await run(() => GEN.tix(mk())); await run(() => GEN.fuel(mk()));
      if (['owner', 'manager', 'accountant'].includes(r)) { await run(() => viewCash(mk())); S.buyTab = 'exp'; await run(() => viewBuy(mk())); }
    } else if (['owner', 'manager', 'accountant'].includes(r)) {
      await run(() => viewHome(mk())); await run(() => viewInvoices(mk())); await run(() => viewReports(mk())); await new Promise(r => setTimeout(r, 1500)); await run(() => viewCash(mk()));
      for (const tb of ['inv', 'sup', 'emp', 'cre', 'exp']) { S.buyTab = tb; await run(() => viewBuy(mk())); }
      await run(() => viewMake(mk())); await run(() => PP.viewRecipes(mk())); await run(() => viewOrders(mk())); await run(() => viewCustomers(mk())); await run(() => PP.viewAging(mk())); await run(() => PP.viewVoids(mk())); await run(() => BIZ.viewQuotes(mk())); await run(() => BIZ.viewInstallments(mk())); await run(() => BIZ.viewBranches(mk()));
      await run(async () => { const l = await q(invListQ()); for (const x of l.slice(0, 25)) await run(() => q(invDetailQ(x.id))); });
      await run(async () => { const l = await q(purListQ()); for (const x of l.slice(0, 15)) await run(() => q(purDetailQ(x.id))); });
      await run(async () => { const ps = (S.parties || []).filter(p => Number(p.balance) !== 0).slice(0, 80); for (const p of ps) await run(() => rpc('party_statement', { p_party: p.party_id })); });
      await run(() => MX.viewWarehouse(mk()));
      await run(async () => { const slug = S.ctx.tenant && S.ctx.tenant.slug; if (!slug || (!S.ctx.tenant.online_store_allowed && !S.ctx.tenant.portal_allowed)) return;   // نسخة المتجر ومعاينة صفحة العميل للأوفلاين
        for (const n of ['public_store_catalog', 'portal_shop_info', 'public_shop_logo']) { try { const r = await sb.rpc(n, { p_slug: slug }); if (r && !r.error && r.data != null) localStorage.setItem('absir_pub:' + n + ':' + JSON.stringify({ p_slug: slug }), JSON.stringify(r.data)); } catch { } } });
      await run(async () => { const to = new Date().toISOString().slice(0, 10), f = new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 10); for (const p of (S.products || []).slice(0, 80)) await run(() => rpc('stock_movement_report', { p_product: p.id, p_from: f, p_to: to })); }); await run(() => PG.viewCapital(mk())); await run(() => PG.viewFeedback(mk())); await run(() => PP.viewAdvice(mk())); await run(() => PP.viewDelivery(mk())); await run(() => PP.viewRecon(mk())); await run(() => FX.view(mk())); await run(() => IB.view(mk())); await run(() => viewProducts(mk()));
      await run(() => rpc('list_store_offers')); await run(() => rpc('my_installments'));
      await run(async () => { const ps = (S.parties || []).filter(p => Number(p.balance) === 0).slice(0, 300); for (const p of ps) await run(() => rpc('party_statement', { p_party: p.party_id })); });
      if (r === 'owner') { await run(() => viewSettings(mk())); await run(() => viewStaff(mk())); await run(() => SA.view(mk())); await run(() => viewBilling(mk())); }
    } else if (r === 'cashier') { await run(() => viewInvoices(mk())); await run(() => viewCustomers(mk())); await run(() => viewOrders(mk())); await run(() => PP.viewDelivery(mk())); await run(() => BIZ.viewQuotes(mk())); }
    else { await run(() => viewProducts(mk())); await run(() => viewMake(mk())); await run(() => PP.viewRecipes(mk())); S.buyTab = 'inv'; await run(() => viewBuy(mk())); }
    lastSync = Date.now(); localStorage.setItem('absir_sync', String(lastSync)); if (force === 'full') toast('✓ ' + tr('جاهز: كل الشاشات محفوظة على الجهاز وتعمل بدون إنترنت', 'Ready: all screens are stored on this device for offline use')); const el = document.getElementById('lastsync'); if (el) el.textContent = new Date(lastSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {} finally { S.buyTab = keepTab; S.quiet = false; S.prefetching = false; }
}
async function probeOnline() {
  if (!S.offline || !navigator.onLine || S.probing) return; S.probing = true;
  try {
    const r = await sb.rpc('my_context').abortSignal(AbortSignal.timeout(6000));
    if (!r.error && r.data) { S.offline = false; S.ctx = r.data; MX.Clock.sync(r.data.server_now); S.products = S.parties = S.accounts = null; try { const { data: ss } = await sb.auth.getSession(); const uid = ss.session?.user?.id || 'u'; if (uid) { localStorage.setItem(UIDK, uid); Off.set('ctx:' + uid, r.data); } } catch {} toast('✓ ' + tr('عاد الاتصال', 'Back online'));
      await syncOutbox(); render(); prefetchAll(true); }
  } catch {} finally { S.probing = false; drawOffBar(); }
}
window.addEventListener('online', async () => { await probeOnline(); drawOffBar(); await syncOutbox(); prefetchAll('full'); });
window.addEventListener('offline', () => drawOffBar());
setInterval(() => { if (S.offline && MX.offlineSubCheck()) render(); if (S.offline) probeOnline(); else if (navigator.onLine) { syncOutbox(); prefetchAll(); } drawOffBar(); }, 12000);

/* ---------- الدخول ---------- */
const hasLocalSession = () => { try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (isMyAuthKey(k) && localStorage.getItem(k)) return true; } } catch {} return false; };
async function goOffline() {
  const uid = localStorage.getItem(UIDK); const c = uid && await Off.get('ctx:' + uid);
  if (!c || !hasLocalSession()) return false;
  S.offline = true; S.ctx = c; S.products = S.parties = S.accounts = null; S.meta = { type: '' };
  S.sub = (await Off.get(okey('sub'))) || (c.subscription_ends_on ? { plan: '', ends_on: c.subscription_ends_on } : null); MX.offlineSubCheck();
  S.dlv = (await Off.get(okey('dlv'))) || { fee: 0, incl: false };
  if (c.tenant?.language && !localStorage.getItem('lang_user')) setLang(c.tenant.language);
  S.route = c.role === 'cashier' ? 'sell' : (['super_admin', 'platform_staff'].includes(c.role) ? 'admin' : 'sell');
  render(); return true;
}
async function boot() {
  setLang(LANG);
  if (/^#error=/.test(location.hash)) {
    const qs = new URLSearchParams(location.hash.slice(1)); const code = qs.get('error_code') || '';
    try { history.replaceState(null, '', location.pathname + location.search); } catch { }
    setTimeout(() => { try { toast(code === 'otp_expired' ? tr('رابط البريد منتهي أو مستخدم من قبل — اطلب رابطاً جديداً من «نسيت كلمة السر»', 'This email link has expired or was already used — request a new one from “Forgot password”') : tr('تعذّر إكمال العملية — حاول مرة أخرى', 'Could not complete the action — try again'), true); } catch { } }, 700);
  }
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').then(reg => { try { reg.update(); } catch { } }).catch(() => {});
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) { let reloaded = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloaded) return; reloaded = true; const busy = document.querySelector('.modal') || (S.cart && S.cart.length); if (busy) { toast('⬆ ' + tr('تحديث جديد جاهز — سيُطبَّق عند الفتح القادم', 'Update ready — applies on next open'), 'w'); return; } toast('⬆ ' + tr('تم تحديث البرنامج…', 'Updating the app…'), 'w'); setTimeout(() => location.reload(), 900); }); }
  if (window.Ed && navigator.onLine) { const lp = Ed.load(sb); if (Ed.needWait()) await Promise.race([lp, new Promise(r => setTimeout(r, 2200))]); }
  if (!navigator.onLine && await goOffline()) return;
  if (window.ABSIR_ROLEDEMO) { for (let i = 0; i < 40 && !window.__runRoleDemo; i++) await new Promise(r => setTimeout(r, 100)); if (window.__runRoleDemo) return window.__runRoleDemo(); }
  let ses = null;
  try { ses = await Promise.race([sb.auth.getSession().then(r => r.data.session), new Promise(res => setTimeout(() => res('timeout'), 4000))]); } catch { ses = 'timeout'; }
  if (ses === 'timeout') { if (await goOffline()) return; ses = hasLocalSession() ? {} : null; }
  { const su = new URLSearchParams(location.search).get('signup'); if (su && /^[a-z_]{1,30}$/.test(su)) { try { sessionStorage.setItem('absir_btype', su); } catch { } if (!ses && ['shop', 'restaurant', 'wholesale'].includes(MODE)) return renderSignup(); } }
  if (!ses) { if (['shop', 'restaurant', 'wholesale'].includes(MODE) && /[?&]demo=(1|restaurant|wholesale)\b/.test(location.search)) return startDemo(); return renderLogin(); }
  await loadCtx();
}
function renderLogin() {
  $app.innerHTML = authShell(`<label>${t('email')}</label><input id="em" name="em_${MODE}" type="email" autocomplete="username">
   <label>${t('password')}</label><input id="pw" name="pw_${MODE}" type="password" autocomplete="current-password">
   <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="sh" style="width:auto;min-height:0"> ${tr('إظهار كلمة السر', 'Show password')}</label>
   <div id="cap"></div>
   <div class="row" style="margin-top:14px"><button class="pri" id="go">${t('login')}</button><button class="auto" id="lg">${LNAME[nextLang(LANG)]}</button></div>
   ${MODE === 'admin' || MODE === 'agent' || MODE === 'cashbox' || MODE === 'agentmgr' ? '' : `<button id="su" style="width:100%;margin-top:10px">${t('signup')}</button>`}
   ${MODE === 'shop' ? `<button id="dm" style="width:100%;margin-top:8px;background:#16a34a;color:#fff;border:0">🚀 ${tr('جرّب بدون تسجيل (سوبرماركت كامل)', 'Try without signing up (full supermarket)')}</button>` : ''}
   ${MODE === 'wholesale' ? `<button id="dm" style="width:100%;margin-top:8px;background:#16a34a;color:#fff;border:0">🚀 ${tr('جرّب بدون تسجيل (جملة كاملة: مندوبون وعملاء وفواتير وتحصيل)', 'Try without signing up (full wholesale: reps, customers, invoices)')}</button>` : ''}
   ${MODE === 'restaurant' ? `<button id="dm" style="width:100%;margin-top:8px;background:#16a34a;color:#fff;border:0">🚀 ${tr('جرّب بدون تسجيل (مطعم كامل: منيو وطاولات ومطبخ وقرصون)', 'Try without signing up (full restaurant)')}</button>` : ''}
   <p style="text-align:center;margin:12px 0 0"><a href="#" id="fp" class="lk">${PP.T('نسيت كلمة السر؟', 'Forgot password?', 'Lupa kata laluan?')}</a></p>
   <p style="text-align:center;margin:8px 0 0;font-size:.85rem"><a href="legal.html#terms" target="_blank" rel="noopener" class="lk">${PP.T('الشروط', 'Terms', 'Syarat')}</a> · <a href="legal.html#privacy" target="_blank" rel="noopener" class="lk">${PP.T('الخصوصية', 'Privacy', 'Privasi')}</a></p>`);
  /* كل بوابة (مولد/محل/مطعم/…) لها بريدها المحفوظ؛ نمسح ما يعبّئه المتصفح من بوابة ثانية */
  const EK = 'absir_em_' + MODE; let touched = false; const emI = $app.querySelector('#em'), pwI = $app.querySelector('#pw');
  const mine = (() => { try { return localStorage.getItem(EK) || ''; } catch { return ''; } })();
  ['focus', 'keydown'].forEach(ev => { emI.addEventListener(ev, () => { touched = true; }); pwI.addEventListener(ev, () => { touched = true; }); });
  const clean = () => { if (touched) return; if (emI.value !== mine) { emI.value = mine; pwI.value = ''; } else if (!mine) pwI.value = ''; };
  [60, 400, 1200, 2500].forEach(ms => setTimeout(clean, ms));
  const lcap = MX.capKey() ? MX.captcha($app) : null;
  const go = async () => {
    if (lcap && !lcap.ok()) return;
    try { localStorage.setItem(EK, val($app, '#em').trim().toLowerCase()); } catch { }
    const { error } = await sb.auth.signInWithPassword({ email: val($app, '#em').trim().toLowerCase(), password: val($app, '#pw'), ...MX.capOpt(lcap) });
    if (error && /not confirmed/i.test(error.message || '')) { const em = val($app, '#em').trim().toLowerCase(); await sb.auth.resend({ type: 'signup', email: em }).catch(() => {}); return renderVerify(em); }
    if (error) return toast(tr('البريد أو كلمة السر غير صحيحة', 'Wrong email or password'), true);
    await loadCtx();
  };
  $app.querySelector('#sh').onchange = e => { $app.querySelector('#pw').type = e.target.checked ? 'text' : 'password'; };
  $app.querySelector('#go').onclick = go; $app.querySelector('#pw').onkeydown = e => { if (e.key === 'Enter') go(); };
  $app.querySelector('#lg').onclick = () => { setLang(nextLang(LANG)); renderLogin(); };
  if ($app.querySelector('#su')) $app.querySelector('#su').onclick = renderSignup; if ($app.querySelector('#dm')) $app.querySelector('#dm').onclick = startDemo;
  $app.querySelector('#fp').onclick = e => { e.preventDefault(); renderForgot(val($app, '#em').trim()); };
}
/* استعادة كلمة السر برمز على الإيميل */
function renderForgot(email0) {
  const T3 = (a, e, m) => PP.T(a, e, m);
  $app.innerHTML = authShell(`<h2 style="text-align:center">${T3('استعادة كلمة السر', 'Reset password', 'Tetapkan semula kata laluan')}</h2>
   <p class="mut" style="text-align:center">${T3('اكتب بريدك وسنرسل لك رمزاً من 6 أرقام.', 'Enter your email and we will send you a 6-digit code.', 'Masukkan e-mel anda dan kami hantar kod 6 digit.')}</p>
   <label>${t('email')}</label><input id="em" type="email" autocomplete="username" value="${h(email0 || '')}">
   <div id="cap" style="margin-top:6px"></div>
   <div class="row" style="margin-top:14px"><button class="pri" id="go">${T3('إرسال الرمز', 'Send code', 'Hantar kod')}</button><button class="auto" id="bk">${t('login')}</button></div>`);
  const cap = MX.captcha($app); $app.querySelector('#bk').onclick = renderLogin;
  $app.querySelector('#go').onclick = async () => {
    const email = val($app, '#em').trim().toLowerCase(); if (!/^\S+@\S+\.\S+$/.test(email)) return toast(T3('اكتب بريداً صحيحاً', 'Enter a valid email', 'Masukkan e-mel yang sah'), true); if (!cap.ok()) return;
    const { error } = await sb.auth.resetPasswordForEmail(email, cap.token() ? { captchaToken: cap.token() } : {});
    if (error) return toast(error.message, true);
    renderReset(email);
  };
}
function renderReset(email) {
  const T3 = (a, e, m) => PP.T(a, e, m);
  $app.innerHTML = authShell(`<h2 style="text-align:center">${T3('كلمة سر جديدة', 'New password', 'Kata laluan baharu')}</h2>
   <p class="mut" style="text-align:center">${T3('إن كان البريد مسجلاً لدينا فقد أرسلنا رمزاً إلى', 'If this email is registered we sent a code to', 'Jika e-mel ini berdaftar, kami hantar kod ke')}<br><b dir="ltr">${h(email)}</b><br><small>${T3('تفقّد صندوق الوارد والرسائل غير المرغوبة (Spam).', 'Check your inbox and spam folder.', 'Semak peti masuk dan spam.')}</small></p>
   <input id="cd" inputmode="numeric" autocomplete="one-time-code" maxlength="8" dir="ltr" style="text-align:center;font-size:24px;letter-spacing:6px" placeholder="······">
   <label>${t('password')}</label><input id="pw" type="password" autocomplete="new-password">
   <label>${t('confirm_pw')}</label><input id="pw2" type="password" autocomplete="new-password">
   <div class="row" style="margin-top:14px"><button class="pri" id="go">${T3('تغيير كلمة السر', 'Change password', 'Tukar kata laluan')}</button><button class="auto" id="rs">${T3('إعادة إرسال الرمز', 'Resend code', 'Hantar semula kod')}</button></div>
   <button id="bk" style="width:100%;margin-top:10px">${t('login')}</button>`);
  const cd = $app.querySelector('#cd'); cd.focus();
  $app.querySelector('#go').onclick = async () => {
    const token = cd.value.replace(/\D/g, ''); const pw = val($app, '#pw');
    if (token.length < 6) return toast(T3('أدخل الرمز كاملاً', 'Enter the full code', 'Masukkan kod penuh'), true);
    if (pw.length < 6) return toast(t('pw_short'), true); if (pw !== val($app, '#pw2')) return toast(t('pw_mismatch'), true);
    const r = await sb.auth.verifyOtp({ email, token, type: 'recovery' });
    if (r.error || !r.data || !r.data.session) return toast(T3('الرمز غير صحيح أو منتهي', 'Wrong or expired code', 'Kod salah atau tamat tempoh'), true);
    const u = await sb.auth.updateUser({ password: pw });
    if (u.error) { await sb.auth.signOut(); return toast(u.error.message, true); }
    toast('✓ ' + T3('تم تغيير كلمة السر', 'Password changed', 'Kata laluan ditukar')); await loadCtx();
  };
  const rs = $app.querySelector('#rs'); const lock = () => { rs.disabled = true; let n = 60; const base = rs.textContent; const iv = setInterval(() => { n--; rs.textContent = base + ' (' + n + ')'; if (n <= 0) { clearInterval(iv); rs.textContent = base; rs.disabled = false; } }, 1000); }; lock();
  rs.onclick = async () => { const { error } = await sb.auth.resetPasswordForEmail(email); if (error) return toast(error.message, true); toast('✓ ' + T3('أُرسل رمز جديد', 'A new code was sent', 'Kod baharu dihantar')); lock(); };
  $app.querySelector('#bk').onclick = renderLogin;
}
function renderSignup() {
  try { window.__trackEv && __trackEv('signup_view'); } catch { }
  $app.innerHTML = authShell(`<h2 style="text-align:center">${t('signup')}</h2>
   <label>${t('email')}</label><input id="em" type="email" autocomplete="username">
   <label>${t('password')}</label><input id="pw" type="password" autocomplete="new-password">
   <label>${t('confirm_pw')}</label><input id="pw2" type="password" autocomplete="new-password">
   <div id="cap" style="margin-top:6px"></div>
   <label style="display:flex;gap:8px;align-items:flex-start;margin-top:10px;font-weight:400"><input type="checkbox" id="agree" style="width:auto;min-height:0;margin-top:5px"> <span>${PP.T('أوافق على', 'I agree to the', 'Saya setuju dengan')} <a href="legal.html#terms" target="_blank" rel="noopener" class="lk">${PP.T('شروط الاستخدام', 'Terms of use', 'Syarat penggunaan')}</a> ${PP.T('و', 'and', 'dan')} <a href="legal.html#privacy" target="_blank" rel="noopener" class="lk">${PP.T('سياسة الخصوصية', 'Privacy policy', 'Dasar privasi')}</a></span></label>
   <div class="row" style="margin-top:14px"><button class="pri" id="go">${t('signup')}</button><button class="auto" id="bk">${t('have_acc')}</button></div>
   <button id="dm" style="width:100%;margin-top:10px;background:#16a34a;color:#fff;border:0">🚀 ${tr('أو جرّب أولاً بدون تسجيل', 'Or try it first without signing up')}</button>`);
  $app.querySelector('#bk').onclick = renderLogin; $app.querySelector('#dm').onclick = startDemo; const cap = MX.captcha($app);
  $app.querySelector('#go').onclick = async () => {
    const pw = val($app, '#pw'); if (pw.length < 6) return toast(t('pw_short'), true); if (pw !== val($app, '#pw2')) return toast(t('pw_mismatch'), true); if (!$app.querySelector('#agree').checked) return toast(PP.T('يجب الموافقة على الشروط وسياسة الخصوصية', 'Please accept the terms and privacy policy', 'Sila terima syarat dan dasar privasi'), true); if (!cap.ok()) return;
    try { window.__trackEv && __trackEv('signup_submit'); } catch { }
    const { data, error } = await sb.auth.signUp({ email: val($app, '#em').trim().toLowerCase(), password: pw, ...MX.capOpt(cap) });
    if (error) return toast(error.message, true);
    try { window.__trackEv && __trackEv('signup_done'); } catch { }
    if (!data.session) return renderVerify(val($app, '#em').trim().toLowerCase());
    await loadCtx();
  };
}
/* تأكيد البريد برمز من 6 أرقام (يصل في الإيميل؛ الرابط في نفس الرسالة يعمل أيضاً) */
function renderVerify(email) {
  const T3 = (a, e, m) => PP.T(a, e, m);
  $app.innerHTML = authShell(`<h2 style="text-align:center">${T3('تأكيد البريد الإلكتروني', 'Confirm your email', 'Sahkan e-mel anda')}</h2>
   <p class="mut" style="text-align:center">${T3('أرسلنا رمزاً من 6 أرقام إلى', 'We sent a 6-digit code to', 'Kami hantar kod 6 digit ke')}<br><b dir="ltr">${h(email)}</b><br><small>${T3('تفقّد صندوق الوارد والرسائل غير المرغوبة (Spam).', 'Check your inbox and spam folder.', 'Semak peti masuk dan spam.')}</small></p>
   <input id="cd" inputmode="numeric" autocomplete="one-time-code" maxlength="8" dir="ltr" style="text-align:center;font-size:24px;letter-spacing:6px" placeholder="······">
   <div class="row" style="margin-top:14px"><button class="pri" id="go">${T3('تأكيد', 'Confirm', 'Sahkan')}</button><button class="auto" id="rs">${T3('إعادة إرسال الرمز', 'Resend code', 'Hantar semula kod')}</button></div>
   <button id="bk" style="width:100%;margin-top:10px">${t('have_acc')}</button>`);
  const cd = $app.querySelector('#cd'); cd.focus();
  const go = async () => {
    const token = cd.value.replace(/\D/g, ''); if (token.length < 6) return toast(T3('أدخل الرمز كاملاً', 'Enter the full code', 'Masukkan kod penuh'), true);
    const { data, error } = await sb.auth.verifyOtp({ email, token, type: 'signup' });
    if (error) return toast(T3('الرمز غير صحيح أو منتهي', 'Wrong or expired code', 'Kod salah atau tamat tempoh'), true);
    if (data && data.session) await loadCtx(); else renderLogin();
  };
  $app.querySelector('#go').onclick = go; cd.onkeydown = e => { if (e.key === 'Enter') go(); };
  const rs = $app.querySelector('#rs'); const lock = () => { rs.disabled = true; let n = 60; const base = rs.textContent; const iv = setInterval(() => { n--; rs.textContent = base + ' (' + n + ')'; if (n <= 0) { clearInterval(iv); rs.textContent = base; rs.disabled = false; } }, 1000); };
  lock();
  rs.onclick = async () => { const { error } = await sb.auth.resend({ type: 'signup', email }); if (error) return toast(error.message, true); toast('✓ ' + T3('أُرسل رمز جديد', 'A new code was sent', 'Kod baharu dihantar')); lock(); };
  $app.querySelector('#bk').onclick = renderLogin;
}
function renderCreateShop() {
  const LIC_ON = !['delivery', 'generator'].includes(MODE);
  const bts = [['supermarket', 'سوبرماركت', 'Supermarket', 'Pasar raya'], ['pharmacy', 'صيدلية', 'Pharmacy', 'Farmasi'], ['wholesale', 'تجارة الجملة والتوزيع', 'Wholesale & distribution', 'Borong & pengedaran'], ['general', 'محل عام', 'General shop', 'Kedai am'], ['restaurant', 'مطعم / كافيه', 'Restaurant / café', 'Restoran / kafe'], ['produce', 'خضار وبهارات (بالوزن)', 'Vegetables & spices (by weight)', 'Sayur & rempah'], ['factory', 'مصنع / تصنيع', 'Factory / manufacturing', 'Kilang / pembuatan'], ['online_store', 'متجر أونلاين', 'Online store', 'Kedai dalam talian'], ['mobile_shop', 'جوالات وصيانة', 'Mobile shop & repair', 'Kedai telefon'], ['clothing', 'ملابس وأحذية', 'Clothing & shoes', 'Pakaian & kasut'], ];
  if (MODE === 'delivery') { bts.length = 0; bts.push(['delivery_company', 'شركة توصيل', 'Delivery company', 'Syarikat penghantaran']); }
  if (MODE === 'generator') { bts.length = 0; bts.push(['generator', 'صاحب مولد', 'Generator owner', 'Pemilik generator']); }
  if (MODE === 'restaurant') { const r = bts.find(x => x[0] === 'restaurant'); bts.length = 0; if (r) bts.push(r); }
  if (MODE === 'wholesale') { const r = bts.find(x => x[0] === 'wholesale'); bts.length = 0; if (r) bts.push(r); }
  if (MODE === 'shop') { for (let i = bts.length - 1; i >= 0; i--) if (['delivery_company', 'generator', 'restaurant', 'wholesale'].includes(bts[i][0])) bts.splice(i, 1); }
  $app.innerHTML = authShell(`<h2 style="text-align:center">${t('create_shop')}</h2>
   <label>${t('full_name')}</label><input id="fn"><label>${t('shop_name')}</label><input id="sn"><label>${t('shop_phone')}</label>${Common.phoneField('ph', '', LANG, Common.defaultCC(null, CFG.DEFAULT_COUNTRY_CODE))}
   <div class="row"><div><label>${t('currency')}</label><select id="cu">${CURRENCIES.map(c => `<option value="${c[0]}" ${c[0] === (CFG.DEFAULT_CURRENCY || 'ILS') ? 'selected' : ''}>${c[1]} (${c[0]})</option>`).join('')}</select></div>
   <div><label>${t('btype')}</label><select id="bt">${bts.map(b => `<option value="${b[0]}" ${(() => { try { return sessionStorage.getItem('absir_btype') === b[0] ? 'selected' : ''; } catch { return ''; } })()}>${LANG === 'ar' ? b[1] : (b[3] && LANG === 'ms' ? b[3] : b[2])}</option>`).join('')}</select></div></div>
   <label>${PP.T('رمز الوكيل (اختياري)', 'Agent code (optional)', 'Kod ejen (pilihan)')}</label><input id="ag" dir="ltr" autocomplete="off" maxlength="24" value="${h(CFG.REF || '')}" placeholder="EG-AHMED" style="text-transform:uppercase">
   ${LIC_ON ? `<label style="margin-top:12px">${PP.T('اختر نوع النسخة', 'Choose your edition', 'Pilih edisi')}</label>
   <label class="card" style="display:block;cursor:pointer;margin:6px 0;border-color:var(--gold)"><input type="radio" name="lic" value="yearly" checked style="width:auto;min-height:0"> <b>⭐ ${PP.T('اشتراك سنوي', 'Yearly subscription', 'Langganan tahunan')}</b><div class="mut" style="font-size:13px">${PP.T('3 مستخدمين، كل الميزات والتحديثات والدعم الفني، والدفع على أكثر من دفعة.', '3 users, all features, updates and support; pay in installments.', '3 pengguna, semua ciri dan sokongan.')}</div></label>
   <label class="card" style="display:block;cursor:pointer;margin:6px 0"><input type="radio" name="lic" value="lifetime" style="width:auto;min-height:0"> <b>💎 ${PP.T('دفعة واحدة', 'One-time payment', 'Bayaran sekali')}</b><div class="mut" style="font-size:13px">${PP.T('تدفع مرة واحدة فقط. مستخدم واحد (المالك)، بدون متجر إلكتروني وبدون صفحة العملاء.', 'Pay once. One user (owner), no online store and no customer page.', 'Bayar sekali. Seorang pengguna, tiada kedai dalam talian.')}</div></label>
   <div class="mut" style="font-size:12px">${PP.T('تجربة مجانية أولاً، وتقدر تغيّر النوع لاحقاً من الإدارة.', 'Free trial first; the edition can be changed later by support.', 'Percubaan percuma dahulu.')}</div>` : ''}
   <button class="pri" id="ok" style="width:100%;margin-top:16px">${t('fin')}</button><button id="lo" style="width:100%;margin-top:8px">${t('logout')}</button>`);
  $app.querySelector('#lo').onclick = logout;
  $app.querySelector('#ok').onclick = async () => {
    try {
      const c = val($app, '#cu'); const agc = val($app, '#ag').trim();
      if (agc) { let okc = false; try { okc = await rpc('check_agent_code', { p_code: agc }); } catch { return; } if (!okc) return toast(PP.T('رمز الوكيل غير صحيح', 'Invalid agent code', 'Kod ejen tidak sah'), true); }
      const licPick = ($app.querySelector('input[name=lic]:checked') || {}).value;
      const sg = await rpc('signup_tenant', { p_full_name: val($app, '#fn').trim(), p_shop_name: val($app, '#sn').trim(), p_phone: Common.phoneValue($app, 'ph') || null, p_currency: c, p_decimals: decOf(c), p_business_type: val($app, '#bt'), p_language: LANG });
      try { window.__trackEv && __trackEv('shop_created'); } catch { }
      if (!sg) { try { await sb.auth.signOut(); } catch { } return renderBlocked(); }
      if (licPick) { try { await sb.rpc('choose_my_license', { p_kind: licPick }); } catch { } }
      if (agc) { try { await sb.rpc('set_my_agent', { p_code: agc }); } catch { } }
      if (window.Ed && Ed.code()) { try { await sb.rpc('set_my_country', { p_code: Ed.code() }); } catch { } }
      if (['supermarket','pharmacy','wholesale','general','restaurant','produce','factory','online_store','clothing'].includes(val($app, '#bt'))) { try { await sb.rpc('seed_starter_products'); } catch { } }
      await loadCtx();
    } catch {}
  };
}
const soft = (p, ms = 8000) => Promise.race([Promise.resolve(p).catch(e => ({ data: null, error: e })), new Promise(r => setTimeout(() => r({ data: null, error: null, timeout: true }), ms))]);
async function loadCtx() {
  S.offline = false;
  $app.innerHTML = `<div class="login splash" style="margin-top:20vh">${lgImg()}<small>${t('loading')}</small></div>`;
  let { data, error } = await sb.rpc('my_context').abortSignal(AbortSignal.timeout(15000));
  if (error && isNetErr(error) && navigator.onLine) { ({ data, error } = await sb.rpc('my_context').abortSignal(AbortSignal.timeout(20000))); }
  if (error && isNetErr(error)) { const c = await Off.get('ctx:' + (localStorage.getItem(UIDK) || '')); if (c) { data = c; error = null; S.offline = true; } }
  if (error) { toast(error.message, true); if (!isNetErr(error)) await sb.auth.signOut(); return renderLogin(); }
  if (!S.offline && data && data.server_now) MX.Clock.sync(data.server_now);
  if (data && data.device_blocked) return renderBlocked();
  if (!S.offline && data && data.tenant_id) { try { const { data: ss } = await sb.auth.getSession(); const uid = ss.session?.user?.id || 'u'; localStorage.setItem(UIDK, uid); localStorage.setItem(TIDK, data.tenant_id); Off.set('ctx:' + uid, data); } catch {} }
  if (!data && (MODE === 'admin' || MODE === 'agent' || MODE === 'cashbox' || MODE === 'agentmgr')) { $app.innerHTML = authShell(`<h2>${t('blocked')}</h2><button id="lo" style="width:100%">${t('logout')}</button>`); $app.querySelector('#lo').onclick = logout; return; }
  if (!data) return renderCreateShop();
  if (!S.offline && data.role !== 'super_admin') {
    if (data.device_bound === false || data.device_ok === false) { try { const { data: cl } = await sb.rpc('claim_device', { p_device: DEVICE_ID, p_label: devLabel() }); data.device_ok = !(cl && cl.ok === false); } catch { } }
    if (data.device_ok === false) return renderDeviceLocked();
  }
  { const isAdm = ['super_admin', 'platform_staff'].includes(data.role), isAgt = data.role === 'sales_agent', isAm = data.role === 'agent_manager', isCb = data.role === 'cashbox_manager';
    const want = isAdm ? 'admin' : isAgt ? 'agent' : isAm ? 'agentmgr' : isCb ? 'cashbox' : null;
    if (!data.support_session && ((want && want !== MODE) || (!want && (MODE === 'admin' || MODE === 'agent' || MODE === 'cashbox' || MODE === 'agentmgr')))) {
      $app.innerHTML = authShell(`<h2>${want === 'admin' ? '🛡️' : want === 'agent' ? '🤝' : want === 'cashbox' ? '🏦' : want === 'agentmgr' ? '👔' : '🏪'} ${want === 'admin' ? tr('هذا حساب إدارة', 'This is an admin account') : want === 'agent' ? tr('هذا حساب وكيل', 'This is an agent account') : want === 'cashbox' ? tr('هذا حساب مدير صندوق', 'This is a cash box manager account') : want === 'agentmgr' ? tr('هذا حساب مدير وكلاء', 'This is an agent manager account') : tr('هذا ليس حساب إدارة أو وكيل', 'This is not an admin or agent account')}</h2><p class="mut">${(want ? tr('ادخل من رابطك الخاص الذي أعطتك إياه الإدارة.', 'Sign in from your own private link.') : tr('كل نوع حساب يدخل من صفحته الخاصة.', 'Each account type signs in from its own page.'))}</p>${want ? '' : `<a href="index.html"><button class="pri" style="width:100%">${tr('اذهب إلى صفحة المحلات', 'Go to the shops page')}</button></a>`}<button id="lo" style="width:100%;margin-top:10px">${t('logout')}</button>`);
      $app.querySelector('#lo').onclick = logout; return; } }
  if (!data.tenant_id && !['super_admin', 'platform_staff', 'sales_agent', 'agent_manager', 'cashbox_manager'].includes(data.role)) { $app.innerHTML = authShell(`<h2>${t('blocked')}</h2><button id="lo" style="width:100%">${t('logout')}</button>`); $app.querySelector('#lo').onclick = logout; return; }
  if (data.tenant_id && !data.support_session && data.tenant && !['super_admin', 'platform_staff', 'sales_agent', 'agent_manager', 'cashbox_manager'].includes(data.role)) {
    const bt0 = data.tenant.business_type; const myMode = bt0 === 'delivery_company' ? 'delivery' : bt0 === 'generator' ? 'generator' : bt0 === 'restaurant' ? 'restaurant' : bt0 === 'wholesale' ? 'wholesale' : 'shop';
    if (myMode !== MODE) {
      const pg = { delivery: 'delivery.html', generator: 'generator.html', restaurant: 'restaurant.html', wholesale: 'wholesale.html', shop: 'index.html' }[myMode];
      const nm = { delivery: ['🛵', tr('هذا حساب شركة توصيل', 'This is a delivery company account'), tr('اذهب إلى بوابة التوصيل', 'Go to the delivery portal')], generator: ['⚡', tr('هذا حساب صاحب مولد', 'This is a generator account'), tr('اذهب إلى بوابة المولدات', 'Go to the generator portal')], restaurant: ['🍽', tr('هذا حساب مطعم', 'This is a restaurant account'), tr('اذهب إلى بوابة المطاعم', 'Go to the restaurants portal')], wholesale: ['🏬', tr('هذا حساب تجارة جملة', 'This is a wholesale account'), tr('اذهب إلى بوابة الجملة', 'Go to the wholesale portal')], shop: ['🏪', tr('هذا حساب محل', 'This is a shop account'), tr('اذهب إلى صفحة المحلات', 'Go to the shops page')] }[myMode];
      $app.innerHTML = authShell(`<h2>${nm[0]} ${nm[1]}</h2><p class="mut">${tr('كل نوع نشاط يدخل من صفحته الخاصة.', 'Each business type signs in from its own page.')}</p><a href="${pg}"><button class="pri" style="width:100%">${nm[2]}</button></a><button id="lo" style="width:100%;margin-top:10px">${t('logout')}</button>`);
      $app.querySelector('#lo').onclick = logout; return;
    }
  }
  S.ctx = data; S.sub = null; S.hasReps = false;
  if ((data.tenant && data.tenant.business_type === 'wholesale') || data.is_rep) S.tier = 'wholesale';
  if (['owner', 'manager', 'accountant'].includes(data.role) && !(data.tenant && data.tenant.business_type === 'wholesale')) { try { sb.rpc('rep_summary').then(r => { if (r && Array.isArray(r.data) && r.data.length) { S.hasReps = true; render(); } }, () => { }); } catch { } }
  S.scope = null; if (data.role === 'platform_staff' && !S.offline) { try { const { data: sc } = await soft(sb.rpc('my_scope')); S.scope = sc; } catch { } }
  if (data.tenant_id && window.Ed) { try { if (!S.offline) { const { data: mc } = await soft(sb.rpc('my_country')); if (mc) localStorage.setItem('mc:' + data.tenant_id, JSON.stringify(mc)); else localStorage.removeItem('mc:' + data.tenant_id); } const mc2 = JSON.parse(localStorage.getItem('mc:' + data.tenant_id) || 'null'); if (mc2) Ed.useTenantCountry(mc2); } catch { } }
  if (S.offline) { try { S.pol = JSON.parse(localStorage.getItem('pol:' + data.tenant_id) || 'null'); } catch { S.pol = null; } S.products = null; S.parties = null; S.accounts = null; S.dlv = (await Off.get(okey('dlv'))) || { fee: 0, incl: false }; S.meta = { type: '' }; S.route = data.role === 'cashier' ? 'sell' : (location.hash.slice(1) || 'sell'); EX.loadShopLogo(); return render(); }
  if (data.tenant_id && (data.role === 'owner' || data.support_session)) { const { data: sr } = await soft(sb.from('subscriptions').select('plan,ends_on,status').eq('status', 'active').order('ends_on', { ascending: false }).limit(1)); S.sub = sr && sr[0] || null; try { Off.set(okey('sub'), S.sub); } catch { } } S.products = null; S.parties = null; S.accounts = null;
  S.pol = null; if (data.tenant_id) { try { const { data: pl } = await soft(sb.rpc('get_shop_policies')); if (pl) { S.pol = pl; localStorage.setItem('pol:' + data.tenant_id, JSON.stringify(pl)); } } catch { } }
  S.dlv = { fee: 0, incl: false }; if (data.tenant_id) { try { const { data: dz } = await soft(sb.from('tenants').select('delivery_fee,delivery_included,logo_path').eq('id', data.tenant_id).single()); if (dz) { if (S.ctx.tenant) S.ctx.tenant.logo_path = dz.logo_path || null; S.dlv = { fee: Number(dz.delivery_fee) || 0, incl: !!dz.delivery_included }; Off.set(okey('dlv'), S.dlv); } else { const c = await Off.get(okey('dlv')); if (c) S.dlv = c; } } catch { } } S.meta = { type: '' }; EX.loadShopLogo();
  if (data.tenant?.language && !localStorage.getItem('lang_user')) setLang(data.tenant.language);
  if (data.role === 'owner' && !data.support_session) {
    const { data: tn } = await soft(sb.from('tenants').select('setup_done').eq('id', data.tenant_id).single());
    if (tn && !tn.setup_done) return autoSetup();
  }
  S.route = ['super_admin', 'platform_staff'].includes(data.role) ? 'admin' : data.role === 'cashbox_manager' ? 'cashbox' : ['sales_agent', 'agent_manager'].includes(data.role) ? 'agent' : data.role === 'delivery' ? 'deliv' : (data.role === 'cashier' ? 'sell' : (location.hash.slice(1) || 'home'));
  render(); AD.touch(true);
}
function renderBlocked() {
  $app.innerHTML = authShell(`<h2>⛔ ${tr('تم حظر هذا الجهاز', 'This device is blocked')}</h2><p class="mut">${tr('تم إيقاف استخدام النظام من هذا الجهاز. إذا كنت تعتقد أن ذلك خطأ تواصل مع الدعم.', 'Use of the system from this device was stopped. If you think this is a mistake, contact support.')}</p><a target="_blank" rel="noopener" href="${waLink(CFG.SUPPORT_WHATSAPP, tr('مرحباً، جهازي محظور وأرغب بمراجعة الأمر', 'Hello, my device is blocked, please review'))}"><button class="gold" style="width:100%">${t('whatsapp')}</button></a><button id="lo" style="width:100%;margin-top:10px">${t('logout')}</button>`);
  $app.querySelector('#lo').onclick = logout;
}
function renderDeviceLocked() {
  $app.innerHTML = authShell(`<h2>📱 ${tr('الحساب مرتبط بجهاز آخر', 'Account is linked to another device')}</h2><p class="mut">${tr('لحماية حسابك، يعمل كل مستخدم من جهاز واحد فقط. هذا الحساب مثبَّت على جهاز آخر.', 'For your security each user works from one device only. This account is bound to another device.')}</p>
   <p>${tr('إذا غيّرت جهازك: اطلب من صاحب المحل (أو من الإدارة إن كنت أنت المالك) أن يضغط «تحرير الجهاز»، ثم ادخل من الجهاز الجديد.', 'If you changed your device: ask the shop owner (or the platform team if you are the owner) to press “Release device”, then sign in from the new device.')}</p>
   <a target="_blank" rel="noopener" href="${waLink(CFG.SUPPORT_WHATSAPP, tr('مرحباً، حسابي مرتبط بجهاز آخر وأرغب بتحريره', 'Hello, my account is bound to another device, please release it'))}"><button class="gold" style="width:100%">${t('whatsapp')}</button></a>
   <button id="rt" class="pri" style="width:100%;margin-top:10px">🔄 ${tr('جرّب مرة أخرى (بعد تحرير الجهاز)', 'Try again (after the device is released)')}</button>
   <button id="lo" style="width:100%;margin-top:10px">${t('logout')}</button>`);
  $app.querySelector('#lo').onclick = logout;
  $app.querySelector('#rt').onclick = () => { try { loadCtx(); } catch { location.reload(); } };
}
async function deviceCheck() {
  if (!S.ctx || S.offline || !navigator.onLine || document.hidden || S.ctx.role === 'super_admin') return;
  try { const { data } = await sb.rpc('my_context'); if (data && data.device_ok === false) renderDeviceLocked(); } catch { }
}
async function logout() { if (navigator.onLine && !S.offline) { try { await sb.auth.signOut(); } catch {} } else { if (!confirm(tr('أنت بدون إنترنت. إذا خرجت لن تستطيع الدخول حتى يعود الإنترنت. متأكد؟', 'You are offline. If you log out you cannot log in until internet returns. Sure?'))) return; try { Object.keys(localStorage).filter(k => isMyAuthKey(k)).forEach(k => localStorage.removeItem(k)); } catch {} } S.ctx = null; S.offline = false; renderLogin(); }

/* ---------- معالج الإعداد ---------- */
// الإعداد يتم تلقائياً (اللغة الحالية، بدون ضريبة) لتسريع التسجيل؛ اللغة والضريبة تتغيّر لاحقاً من الإعدادات.
let __autoSetupTried = false;
async function autoSetup() {
  if (__autoSetupTried) return renderSetup();
  __autoSetupTried = true;
  try { await rpc('complete_setup', { p_language: LANG, p_tax_enabled: false, p_tax_rate: 0, p_include_tax: false }); } catch { return renderSetup(); }
  await loadCtx();
}
function renderSetup() {
  let lang = LANG, vat = false;
  const draw = () => {
    $app.innerHTML = authShell(`<h2 style="text-align:center">${t('welcome')}</h2>
     <label>${t('q_lang')}</label><div class="row"><button data-l="ar" class="${lang === 'ar' ? 'pri' : ''}">العربية</button><button data-l="en" class="${lang === 'en' ? 'pri' : ''}">English</button><button data-l="ms" class="${lang === 'ms' ? 'pri' : ''}">Melayu</button></div>
     <label>${t('q_vat')}</label><div class="row"><button data-v="1" class="${vat ? 'pri' : ''}">${t('yes')}</button><button data-v="0" class="${!vat ? 'pri' : ''}">${t('no')}</button></div>
     ${vat ? `<label>${t('q_rate')}</label><input id="rate" type="number" min="1" max="99" step="0.01" value="16" inputmode="decimal">
     <label>${t('q_incl')}</label><select id="incl"><option value="0">${t('incl_no')}</option><option value="1">${t('incl_yes')}</option></select>` : ''}
     <button class="pri" id="ok" style="margin-top:16px;width:100%">${t('start')}</button>`);
    $app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { lang = b.dataset.l; setLang(lang); draw(); });
    $app.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { vat = b.dataset.v === '1'; draw(); });
    $app.querySelector('#ok').onclick = async () => {
      const rate = vat ? Number(val($app, '#rate')) / 100 : 0;
      if (vat && !(rate > 0 && rate < 1)) return toast('النسبة غير صحيحة', true);
      await rpc('complete_setup', { p_language: lang, p_tax_enabled: vat, p_tax_rate: rate, p_include_tax: vat && val($app, '#incl') === '1' });
      await loadCtx();
    };
  };
  draw();
}

/* ---------- الهيكل ---------- */
const ICON_OLD = { home: '🏠', sell: '🛒', products: '📦', customers: '👥', invoices: '🧾', reports: '📊', billing: '💳', staff: '🧑‍💼', buy: '🚚', cash: '🏦', orders: '🔔', settings: '⚙️', admin: '🛡️', make: '🏭', capital: '🏛', backup: '💾', feedback: '💬' };
const NAV = {
  owner: ['home', 'sell', 'orders', 'payin', 'store', 'products', 'warehouse', 'make', 'recipes', 'buy', 'customers', 'invoices', 'reports', 'aging', 'voids', 'quotes', 'installments', 'branches', 'cash', 'fin', 'fx', 'recon', 'capital', 'advice', 'deliv', 'staff', 'backup', 'inbox', 'feedback', 'settings', 'billing'], manager: ['home', 'sell', 'orders', 'payin', 'store', 'products', 'warehouse', 'make', 'recipes', 'buy', 'customers', 'invoices', 'reports', 'aging', 'voids', 'quotes', 'installments', 'branches', 'cash', 'fin', 'fx', 'recon', 'advice', 'deliv', 'backup', 'inbox', 'feedback'],
  accountant: ['home', 'sell', 'orders', 'payin', 'products', 'warehouse', 'buy', 'customers', 'invoices', 'reports', 'aging', 'voids', 'quotes', 'installments', 'branches', 'cash', 'fin', 'fx', 'recon', 'advice', 'capital', 'backup', 'inbox'], cashier: ['sell', 'quotes', 'orders', 'payin', 'deliv', 'customers', 'invoices'], storekeeper: ['products', 'warehouse', 'branches', 'make', 'recipes', 'buy', 'backup'],
  waiter: ['waiter'], super_admin: ['admin'], platform_staff: ['admin'], sales_agent: ['agent'], agent_manager: ['agent'], cashbox_manager: ['cashbox'], delivery: ['deliv'], support_readonly: ['home', 'products', 'warehouse', 'customers', 'invoices', 'reports', 'cash', 'capital']
};

['owner', 'manager', 'accountant'].forEach(r => { const a = NAV[r]; if (a && a.includes('cash') && !a.includes('vouchers')) a.splice(a.indexOf('cash') + 1, 0, 'vouchers'); });

/* ---------- تجربة بدون تسجيل ---------- */
async function startDemo() {
  const DT = (MODE === 'restaurant' || /[?&]demo=restaurant\b/.test(location.search)) ? 'restaurant' : (MODE === 'wholesale' || /[?&]demo=wholesale\b/.test(location.search)) ? 'wholesale' : 'supermarket';
  try { if (/[?&]clean=1\b/.test(location.search)) sessionStorage.setItem('absir_clean', '1'); } catch { }
  const shell = body => { $app.innerHTML = authShell(body); };
  const fail = msg => { shell(`<h2 style="text-align:center">${tr('تعذّر بدء التجربة', 'Could not start the demo')}</h2><p class="mut" style="text-align:center">${h(msg || '')}</p><button class="pri" id="su" style="width:100%">${t('signup')}</button><button id="bk" style="width:100%;margin-top:8px">${tr('رجوع', 'Back')}</button>`); $app.querySelector('#su').onclick = renderSignup; $app.querySelector('#bk').onclick = renderLogin; };
  const run = async lcap => {
    shell(`<h2 style="text-align:center">🚀 ${(DT === 'restaurant' ? tr('نجهّز لك مطعماً تجريبياً…', 'Preparing your demo restaurant…') : DT === 'wholesale' ? tr('نجهّز لك شركة جملة تجريبية…', 'Preparing your demo wholesale company…') : tr('نجهّز لك سوبرماركت تجريبياً…', 'Preparing your demo supermarket…'))}</h2><p class="mut" style="text-align:center">${tr('أصناف وصور وفواتير وعملاء وعروض — ثوانٍ قليلة', 'Products, photos, invoices, customers and offers — a few seconds')}</p>`);
    try {
      const cur = await sb.auth.getSession();
      if (!cur.data.session) { const r = await sb.auth.signInAnonymously({ options: { ...(lcap ? MX.capOpt(lcap).options : {}) } }); if (r.error) throw r.error; }
      const { data, error } = await sb.rpc('demo_start', { p_type: DT, p_lang: LANG === 'en' ? 'en' : 'ar' });
      if (error) throw error;
      try { window.__trackEv && __trackEv('demo_started'); } catch { }
      if (window.Ed && Ed.code()) { try { await sb.rpc('demo_set_country', { p_code: Ed.code() }); } catch { } }
      try { sessionStorage.setItem('absir_demo', JSON.stringify(data)); } catch { }
      history.replaceState(null, '', location.pathname + location.hash);
      await loadCtx();
    } catch (e) {
      try { await sb.auth.signOut(); } catch { }
      const m = String((e && e.message) || '');
      fail(/anonymous/i.test(m) ? tr('التجربة غير مفعّلة حالياً. سجّل حسابك مجاناً وجرّب بكل المزايا.', 'The demo is not enabled right now. Sign up for free instead.') : m);
    }
  };
  if (MX.capKey()) { shell(`<h2 style="text-align:center">🚀 ${tr('تجربة بدون تسجيل', 'Try without signing up')}</h2><div id="cap"></div><button class="pri" id="go" style="width:100%;margin-top:12px">${tr('ابدأ التجربة', 'Start the demo')}</button><button id="bk" style="width:100%;margin-top:8px">${tr('رجوع', 'Back')}</button>`); const lcap = MX.captcha($app); $app.querySelector('#bk').onclick = renderLogin; $app.querySelector('#go').onclick = () => { if (lcap && !lcap.ok()) return; run(lcap); }; return; }
  run(null);
}
function demoBar() {
  const d = S.ctx && S.ctx.demo; if (!d) return '';
  try { if (/[?&]clean=1\b/.test(location.search)) sessionStorage.setItem('absir_clean', '1'); if (sessionStorage.getItem('absir_clean') === '1') return ''; } catch { }
  const mins = Math.max(0, Math.round((new Date(d.expires_at) - Date.now()) / 60000)); const left = mins >= 60 ? Math.floor(mins / 60) + tr(' ساعة', 'h') : mins + tr(' دقيقة', 'm');
  return `<div class="banner" style="background:#16a34a;flex-wrap:wrap;gap:6px;padding-inline-end:12px"><span style="flex:1 1 100%;padding-inline-end:150px;padding-bottom:8px;font-size:13px">🚀 ${tr('نسخة تجريبية · تُمسح بعد ' + left, 'Demo · wiped in ' + left)}</span><button data-dm="cust">👤 ${tr('جرّب صفحة العميل', 'Customer page')}</button><button data-dm="reg">${tr('سجّل حسابك مجاناً', 'Sign up free')}</button></div>`;
}
function demoBind(root) {
  root.querySelectorAll('[data-dm]').forEach(b => b.onclick = async () => {
    if (b.dataset.dm === 'reg') { try { await sb.auth.signOut(); } catch { } S.ctx = null; return renderSignup(); }
    const link = portalLinkOf(1);
    const m = modal(`<h2>👤 ${tr('صفحة العميل', 'Customer page')}</h2><p>${tr('هكذا يرى زبونك حسابه ويطلب ويسدّد دفعة من جواله. افتح الرابط وادخل بهذه البيانات:', 'This is how your customer sees their account, orders and pays. Open the link and sign in with:')}</p>
      <div class="card"><div>${tr('رقم العميل', 'Customer no.')}: <b dir="ltr">1</b></div><div>${tr('كلمة السر', 'Password')}: <b dir="ltr">demo1234</b></div></div>
      <div class="row" style="margin-top:10px"><a class="pri" href="${h(link)}" target="_blank" rel="noopener" style="text-decoration:none;text-align:center;padding:10px 16px;border-radius:12px;flex:1">${tr('افتح صفحة العميل', 'Open customer page')}</a><button class="auto" id="cx">${t('close') || 'x'}</button></div>
      <p class="mut" style="font-size:13px">${tr('بعد ما تبلّغ بدفعة من صفحة العميل، ستجدها هنا في "إشعارات الدفع" لتؤكّدها كسند قبض.', 'After you report a payment from the customer page, find it here under "Payment notices" to confirm as a receipt.')}</p>`);
    m.querySelector('#cx').onclick = () => m.remove();
  });
}
function subBanner(ss) {
  MX.Clock.now();
  const tamper = MX.Clock.tamper ? `<div class="banner" style="background:var(--bad)"><span>⚠ ${tr('تاريخ الجهاز رجع للخلف. يعمل البرنامج بآخر تاريخ موثوق لحماية الاشتراك — صحّح تاريخ الجهاز', 'Device date went backwards. The app uses the last trusted date — please fix your device clock')}</span></div>` : '';
  return tamper + demoBar() + subBanner0(ss);
}
function subBanner0(ss) {
  if (S.ctx && S.ctx.demo) return '';
  if (ss || role() !== 'owner' || !S.sub) return (S.ctx.subscription_active === false && !ss) ? `<div class="banner">${t('expired')}</div>` : '';
  const left = Math.ceil((new Date(S.sub.ends_on + 'T23:59:59') - new Date(MX.Clock.now())) / 86400000);
  const go = `<button data-r="billing">${t('subscribe_now')}</button>`;
  if (S.ctx.subscription_active === false) return `<div class="banner"><span>${t('expired')}</span>${go}</div>`;
  if (S.sub.plan === 'trial') return `<div class="banner" style="background:var(--pri)"><span>${t('trial_left')} ${left} ${t('days')}</span>${go}</div>`;
  if (left <= 30) return `<div class="banner"><span>${t('ends_soon')} ${left} ${t('days')}</span>${go}</div>`;
  return '';
}

/* ---------- دمج التبويبات في صفحات رئيسية ---------- */
const HUBS = { customers: ['customers', 'installments', 'aging'], orders: ['orders', 'payin'], cash: ['cash', 'fin', 'vouchers', 'fx'], deliv: ['deliv', 'dlvlink'], settings: ['settings', 'staff', 'billing'], inbox: ['inbox', 'advice', 'feedback'] };
const HUB_OF = {}; Object.entries(HUBS).forEach(([hb, l]) => l.slice(1).forEach(x => { HUB_OF[x] = hb; }));
const SUBLBL = () => ({ fin: tr('الحركات المالية', 'Transactions'), vouchers: PP.T('سندات القبض والصرف', 'Vouchers', 'Baucar'), customers: t('customers'), installments: PP.T('الأقساط', 'Installments', 'Ansuran'), aging: PP.T('أعمار الديون', 'Debt aging', 'Umur hutang'), orders: t('orders'), payin: PP.T('إشعارات الدفع', 'Payment notices', 'Notis bayaran'), cash: t('cash'), fx: PP.T('العملات', 'Currencies', 'Mata wang'), deliv: t('deliv'), dlvlink: PP.T('شركات التوصيل', 'Delivery companies', 'Syarikat penghantaran'), settings: t('settings'), staff: PP.T('المستخدمون', 'Users', 'Pengguna'), billing: PP.T('الاشتراك', 'Subscription', 'Langganan'), inbox: PP.T('الرسائل', 'Messages', 'Mesej'), advice: PP.T('استشارة مالية', 'Financial advice', 'Nasihat kewangan'), feedback: PP.T('ملاحظات', 'Feedback', 'Maklum balas') });
const SUBV = () => ({ fin: viewFin, vouchers: (typeof VCH !== 'undefined' ? VCH.view : viewHome), customers: viewCustomers, installments: BIZ.viewInstallments, aging: PP.viewAging, orders: viewOrders, payin: (typeof PAYIN !== 'undefined' ? PAYIN.view : viewHome), cash: viewCash, fx: FX.view, deliv: PP.viewDelivery, dlvlink: DLK.shopView, settings: viewSettings, staff: viewStaff, billing: viewBilling, inbox: IB.view, advice: PP.viewAdvice, feedback: PG.viewFeedback });
async function doSync() {
  if (!navigator.onLine || S.offline) { await probeOnline(); if (S.offline) return toast(tr('لا يوجد اتصال الآن', 'No connection right now'), true); }
  toast(tr('جارٍ المزامنة والتحديث...', 'Syncing...'), 'w'); await syncOutbox(true); await prefetchAll('full'); render();
}
function syncBtn() {
  const el = document.getElementById('langsw'); if (!el || !S.ctx || !S.ctx.tenant_id && !S.ctx.role) return;
  let b = document.getElementById('syq'); if (!b) { b = document.createElement('button'); b.id = 'syq'; el.appendChild(b); }
  b.textContent = '🔄'; b.title = tr('مزامنة وتحديث', 'Sync & refresh') + (lastSync ? ' · ' + new Date(lastSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''); b.onclick = e => { e.preventDefault(); doSync(); };
}
function render() {
  if (S.offline) MX.offlineSubCheck();
  const items = (NAV[role()] || ['home']).filter(i => !(i === 'reports' && !MX.can('reports')));
  if (S.ctx.is_rep && role() === 'cashier') { items.length = 0; ['sell', 'customers', 'invoices', 'repme', 'quotes'].forEach(i => items.push(i)); }
  else if (['owner', 'manager', 'accountant'].includes(role()) && (bizType() === 'wholesale' || S.hasReps) && !items.includes('reps')) { const i = items.indexOf('customers'); items.splice(i >= 0 ? i + 1 : items.length, 0, 'reps'); }
  if (bizType() === 'delivery_company' && DLV.NAVS[role()]) { items.length = 0; DLV.NAVS[role()].forEach(i => items.push(i)); }
  if (bizType() === 'generator' && GEN.NAVS[role()]) { items.length = 0; GEN.NAVS[role()].forEach(i => items.push(i)); }
  if (bizType() === 'restaurant' && ['owner', 'manager', 'cashier', 'storekeeper', 'waiter'].includes(role())) { const i = items.indexOf('orders'); items.splice(role() === 'storekeeper' ? 0 : (i >= 0 ? i + 1 : items.length), 0, 'kitchen'); if (['owner', 'manager'].includes(role())) items.splice(items.indexOf('kitchen') + 1, 0, 'waiter'); }
  if (!['delivery_company', 'generator'].includes(bizType()) && ['owner', 'manager', 'accountant'].includes(role()) && !items.includes('dlvlink')) { const i = items.indexOf('orders'); items.splice(i >= 0 ? i + 1 : items.length, 0, 'dlvlink'); }
  if (bizType() === 'mobile_shop' && ['owner', 'manager', 'accountant', 'cashier'].includes(role())) items.splice(items.indexOf('home') >= 0 ? 1 : 0, 0, 'devices', 'service');
  const okSet = new Set(items), brOK = !!(S.ctx.tenant && S.ctx.tenant.branches_allowed), hubs = {};
  Object.entries(HUBS).forEach(([hb, l]) => { const tb = l.filter(x => okSet.has(x)); if (tb.length) hubs[hb] = tb; });
  { const nav0 = []; items.forEach(i => { if (i === 'branches' && !brOK) return; if (HUB_OF[i]) { if (!nav0.includes(HUB_OF[i])) nav0.push(HUB_OF[i]); } else if (!nav0.includes(i)) nav0.push(i); }); items.length = 0; nav0.forEach(i => items.push(i)); }
  if (HUB_OF[S.route] && hubs[HUB_OF[S.route]] && hubs[HUB_OF[S.route]].includes(S.route)) { S.hubTab = S.hubTab || {}; S.hubTab[HUB_OF[S.route]] = S.route; S.route = HUB_OF[S.route]; }
  if (S.route === 'branches' && !brOK) S.route = items[0];
  if (!items.includes(S.route)) S.route = items[0];
  const hubTabs = hubs[S.route] || null;
  const runHub = async v => {
    const cur = hubTabs.includes(S.hubTab && S.hubTab[S.route]) ? S.hubTab[S.route] : hubTabs[0], LB = SUBLBL(), c = (typeof AL !== 'undefined' && AL.counts) ? AL.counts() : {};
    const bd = x => { const n = x === 'payin' ? (c.payments && c.payments.n) : x === 'orders' ? (c.orders && c.orders.n) : 0; return n ? ` <span class="bd" style="position:static;display:inline-block">${n}</span>` : ''; };
    v.innerHTML = `<div class="hubtabs">${hubTabs.map(x => `<button data-ht="${x}" class="${x === cur ? 'pri' : ''}">${LB[x]}${bd(x)}</button>`).join('')}</div><div id="hubbody"></div>`;
    v.querySelectorAll('[data-ht]').forEach(b => b.onclick = () => { S.hubTab = S.hubTab || {}; S.hubTab[S.route] = b.dataset.ht; S.sub = b.dataset.ht; runHub(v); });
    S.sub = cur; await SUBV()[cur](v.querySelector('#hubbody'));
  };
  S.sub = (hubTabs && S.hubTab && hubTabs.includes(S.hubTab[S.route])) ? S.hubTab[S.route] : S.route;
  const ss = S.ctx.support_session;
  const PRI = ['home', 'genhome', 'genread', 'gencol', 'gensubs', 'dlvhome', 'dlvreq', 'dlvco', 'dlvcou', 'clinic', 'sell', 'orders', 'deliv', 'agent', 'admin', 'products', 'invoices', 'customers', 'warehouse', 'buy'];
  const mobMain = items.length <= 5 ? items : PRI.filter(i => items.includes(i)).slice(0, 4);
  $app.innerHTML = `${ss ? `<div class="banner"><span>${t('support_on')} ${h(S.ctx.tenant?.name)} (${ss.mode})</span><button id="endsup">${t('exit_support')}</button></div>` : ''}
   ${subBanner(ss)}
   <div class="shell${bizType() === 'delivery_company' ? ' dlvmode' : bizType() === 'generator' ? ' genmode' : ''}"><nav class="nav"><div class="brand">${lgImg()}<div><b>${h(CFG.APP_NAME)}</b><small>${CFG.EDITION_NAME ? h(CFG.EDITION_NAME) : ''}</small></div></div>
   <div class="shop">🏪 <b>${h(S.ctx.tenant?.name || '')}</b><br><small>${h(S.ctx.full_name || '')} · ${t(S.ctx.real_role === 'support_readonly' ? 'role_partner' : 'role_' + role())}</small></div>
   ${items.map(i => `<a href="#${i}" data-r="${i}" class="nl ${i === S.route ? 'on' : ''}" ${mobMain.includes(i) ? '' : 'data-x="1"'}><span class="ic">${MX.ico(i)}</span><span>${i === 'clinic' && bizType() === 'barber' ? tr('الصالون', 'Salon') : (bizType() === 'delivery_company' && DLV.LBL()[i]) || (bizType() === 'generator' && GEN.LBL()[i]) || (i === 'kitchen' ? tr('المطبخ والصالة', 'Kitchen & hall') : i === 'waiter' ? tr('طلب طاولة', 'Table order') : i === 'repme' ? tr('مبيعاتي وأجري', 'My sales & pay') : i === 'reps' ? tr('المندوبون', 'Sales reps') : (i === 'customers' && S.ctx.is_rep) ? tr('عملائي', 'My customers') : (i === 'invoices' && S.ctx.is_rep) ? tr('فواتيري', 'My invoices') : (i === 'sell' && bizType() === 'wholesale') ? tr('فاتورة جملة', 'Wholesale invoice') : i === 'inbox' ? PP.T('الرسائل والاستشارات', 'Messages & advice', 'Mesej & nasihat') : t(i))}</span>${i === 'orders' ? `<span class="bd" id="obd" style="display:none"></span>` : ''}</a>`).join('')}
   <a href="#" id="mo" class="nl" style="display:none"><span class="ic">${MX.ico('menu')}</span><span>${tr('المزيد', 'More')}</span></a>
   <a href="#" id="pwc" class="nl" data-x="1"><span class="ic">${MX.ico('key')}</span><span>${tr('كلمة السر', 'Password')}</span></a><a href="#" id="lo" class="nl" data-x="1"><span class="ic">${MX.ico('logout')}</span><span>${t('logout')}</span></a><div class="navfoot">${brandFoot()}</div></nav>
   <main class="main"><div class="topbrand">${EX.topbrandHtml()}</div><div id="view"></div>${brandFoot()}</main></div>`;
  $app.querySelectorAll('[data-r]').forEach(a => a.onclick = e => { e.preventDefault(); S.route = a.dataset.r; if (S.hubTab && HUBS[S.route] && a.classList.contains('nl')) delete S.hubTab[S.route]; location.hash = S.route; render(); });
  { const nv = $app.querySelector('nav.nav'), mo = $app.querySelector('#mo'); if (items.length > 5 || true) { mo.style.display = ''; mo.classList.add('mobonly'); } mo.onclick = e => { e.preventDefault(); nv.classList.toggle('open'); mo.classList.toggle('on', nv.classList.contains('open')); }; }
  $app.querySelector('#lo').onclick = e => { e.preventDefault(); logout(); };
  if (!['super_admin', 'platform_staff', 'sales_agent', 'agent_manager', 'cashbox_manager', 'delivery'].includes(role()) && typeof Assist !== 'undefined' && window.HelpKB) { try { Assist.mount({ audience: 'user', mode: bizType() === 'generator' ? 'generator' : bizType() === 'delivery_company' ? 'delivery' : 'shop', page: () => S.sub || S.route, go: r => { S.route = r; location.hash = r; render(); }, whatsapp: (window.APP_CONFIG || {}).SUPPORT_WHATSAPP || '970594159441' }); } catch { } }
  if (!['super_admin', 'platform_staff', 'sales_agent', 'agent_manager', 'cashbox_manager', 'delivery'].includes(role())) BIZ.branchCtx().then(() => { const sh = $app.querySelector('.shop'); if (!sh || !BIZ.multi()) return; const can = ['owner', 'manager'].includes(role()) && !isRO(); sh.insertAdjacentHTML('beforeend', `<br><a href="#" id="brs" style="color:inherit;text-decoration:${can ? 'underline' : 'none'}">🏬 ${h(S.br.name)}${can ? ' ⇄' : ''}</a>`); const b = $app.querySelector('#brs'); if (b) b.onclick = e => { e.preventDefault(); if (can) BIZ.switchBranch(); }; }).catch(() => { });
  $app.querySelector('#pwc').onclick = e => { e.preventDefault(); MX.changePassword(); };
  syncBtn();
  const es = $app.querySelector('#endsup'); if (es) es.onclick = async () => { await rpc('end_support_session'); await loadCtx(); };
  const v = $app.querySelector('#view');
  const __wk = S.route, __wv = v; let __settled = false; const __wt = setTimeout(() => { if (!__settled && S.route === __wk && __wv.isConnected) { __wv.innerHTML = `<div class="card" style="text-align:center"><div class="warnx">${tr('الصفحة تأخرت بسبب ضعف الاتصال. جرّب مرة ثانية، أو تابع العمل: بياناتك محفوظة وما ضاع شي.', 'The page is slow because of a weak connection. Try again — your data is safe.')}</div><button class="pri auto" id="rty" style="margin-top:8px">${tr('إعادة المحاولة', 'Retry')}</button></div>`; const rb = document.getElementById('rty'); if (rb) rb.onclick = () => { S.offline = false; render(); }; } }, 30000);
  Promise.resolve((hubTabs ? (hubTabs.length > 1 ? runHub : SUBV()[hubTabs[0]]) : ({ cash: viewCash, buy: viewBuy, staff: viewStaff, home: viewHome, sell: viewSell, products: viewProducts, customers: viewCustomers, invoices: viewInvoices, reports: viewReports, admin: viewAdmin, billing: viewBilling, orders: viewOrders, payin: (typeof PAYIN !== 'undefined' ? PAYIN.view : null), settings: viewSettings, make: viewMake, recipes: PP.viewRecipes, recon: PP.viewRecon, aging: PP.viewAging, voids: PP.viewVoids, quotes: BIZ.viewQuotes, installments: BIZ.viewInstallments, branches: BIZ.viewBranches, advice: PP.viewAdvice, deliv: PP.viewDelivery, genhome: GEN.home, gensubs: GEN.subs, genread: GEN.read, gencol: GEN.col, geninc: GEN.income, gentix: GEN.tix, gencfg: GEN.cfg, genfuel: GEN.fuel, genmonth: GEN.monthRep, genmsg: GEN.msgs, dlvlink: DLK.shopView, dlvreq: DLK.coRequests, dlvlinks: DLK.coLinks, dlvco: DLV.viewOrders, dlvhome: DLV.home, dlvcou: DLV.viewCouriers, dlvrep: DLV.viewReports, clinic: CL.view, inbox: IB.view, kitchen: (typeof KT !== 'undefined' ? KT.view : null), repme: (typeof REP !== 'undefined' ? REP.me : null), reps: (typeof REP !== 'undefined' ? REP.view : null), waiter: (typeof KT !== 'undefined' ? KT.waiter : null), devices: MB.viewDevices, service: MB.viewService, fx: FX.view, agent: PP.viewAgent, cashbox: PP.viewCashbox, capital: PG.viewCapital, warehouse: MX.viewWarehouse, backup: PG.viewBackup, feedback: PG.viewFeedback, store: SA.view }[S.route] || viewHome))(v)).catch(e => { try { console.error('view', S.route, e); } catch { } if (!v.innerHTML.trim()) v.innerHTML = `<div class="card" style="text-align:center"><div class="warnx">${navigator.onLine ? tr('تعذّر تحميل الصفحة. اضغط إعادة المحاولة.', 'Could not load the page. Tap retry.') : tr('هذه الصفحة لم تُحفظ على الجهاز بعد. افتحها مرة وأنت متصل.', 'This page is not stored on this device yet. Open it once while online.')}</div><div class="mut" style="font-size:11px;direction:ltr">${h(String((e && e.message) || e || '').slice(0, 120))}</div><button class="pri auto" id="rty" style="margin-top:8px">${tr('إعادة المحاولة', 'Retry')}</button></div>`; const rb = document.getElementById('rty'); if (rb) rb.onclick = () => { S.offline = false; render(); }; }).finally(() => { __settled = true; clearTimeout(__wt); });
  try { demoBind($app); } catch { } refreshOrderBadge(); drawOffBar(); syncOutbox(); setTimeout(() => { let first = false; try { const k = 'absir_full_' + (S.ctx.tenant_id || ''); if (!localStorage.getItem(k)) { localStorage.setItem(k, '1'); first = true; } } catch { } prefetchAll(first ? 'full' : false); }, 2500); PP.afterRender(); if (typeof AL !== 'undefined') AL.afterRender(); if (typeof IB !== 'undefined') IB.afterRender();
}
async function refreshOrderBadge() {
  if (!S.ctx || !['owner', 'manager', 'accountant', 'cashier'].includes(role())) return;
  const { count } = await sb.from('portal_orders').select('id', { count: 'exact', head: true }).eq('status', 'new');
  S.newOrders = count || 0; const pn = (typeof AL !== 'undefined' && AL.counts && AL.counts().payments && AL.counts().payments.n) || 0; const b = document.getElementById('obd'); if (b) { b.textContent = S.newOrders + pn; b.style.display = (S.newOrders + pn) ? '' : 'none'; }
}
setInterval(() => { if (S.ctx && !document.hidden && !S.offline && Math.random() < 0.9) refreshOrderBadge(); }, 150000);
setInterval(deviceCheck, 300000 + Math.floor(Math.random() * 60000));

/* ---------- تحميل بيانات مشتركة ---------- */
async function loadProducts(force) {
  if (S.products && !force) return S.products;
  S.products = await overlayProducts(await cq('products', () => sb.from('products').select('id,name,category_id,base_unit,qty_on_hand,track_expiry,is_active,min_qty_alert,image_path,product_units(id,unit_name,factor,is_base,barcode,sale_price,wholesale_price,is_active),product_addons(id,name,kind,price,is_active)').eq('is_active', true).eq('is_service', false).order('name').limit(2000)));
  return S.products;
}
async function loadParties(force) {
  if (S.parties && !force) return S.parties;
  S.parties = await overlayParties(await cq('parties', () => sb.from('party_balances').select('party_id,party_no,name,phone,is_customer,is_supplier,is_employee,is_creditor,credit_limit,balance,is_active').eq('is_active', true).order('name').limit(3000)));
  return S.parties;
}
async function loadAccounts(force) {
  if (S.accounts && !force) return S.accounts;
  const ld = (k, cols) => cq(k, () => sb.from('payment_accounts').select(cols).eq('is_active', true).order('kind').order('name'));
  let all; try { all = await ld('accounts', 'id,name,kind,branch_ids,currency_code'); } catch (e) { if (!/branch_ids|currency_code/.test(String(e && e.message || e))) throw e; try { all = await ld('accounts1', 'id,name,kind,branch_ids'); } catch (e2) { if (!/branch_ids/.test(String(e2 && e2.message || e2))) throw e2; all = await ld('accounts0', 'id,name,kind'); } }
  try { await BIZ.branchCtx(); } catch { }
  if (S.ctx && S.ctx.is_rep) { try { const own = await sb.from('payment_accounts').select('id').eq('custodian_user_id', S.ctx.user_id); const ids = new Set(((own && own.data) || []).map(x => x.id)); all = (all || []).filter(x => ids.has(x.id)); S.accountsAll = all; S.accounts = all; return S.accounts; } catch { } }
  S.accountsAll = all; S.accounts = (all || []).filter(a => !a.currency_code && BIZ.acctOk(a));
  if (!S.accounts.length) S.accounts = (all || []).filter(a => !a.currency_code);
  if (!S.accounts.length) S.accounts = all || [];
  return S.accounts;
}

/* ---------- الرئيسية ---------- */
function quickActions() {
  const r = role(); const all = [['sell', 'sell', tr('فاتورة بيع', 'New sale')], ['products', 'products', tr('الأصناف', 'Products')], ['warehouse', 'warehouse', t('warehouse')], ['customers', 'customers', t('customers')], ['buy', 'buy', tr('مشتريات ومصاريف', 'Purchases')], ['cash', 'cash', t('cash')], ['reports', 'reports', t('reports')], ['invoices', 'invoices', t('invoices')]];
  const ok = (NAV[r] || []).filter(i => !(i === 'reports' && !MX.can('reports')));
  const l = all.filter(a => ok.includes(a[0])); return l.length ? `<div class="qa">${l.map(a => `<button data-qa="${a[0]}"><span class="qi">${MX.ico(a[1])}</span><span>${a[2]}</span></button>`).join('')}</div>` : '';
}
async function viewHome(v) {
  const today = new Date().toISOString().slice(0, 10), d7 = new Date(Date.now() - 6 * 864e5).toISOString().slice(0, 10);
  v.innerHTML = `<div class="hero"><h2>${t('hello')} ${h(S.ctx.full_name || '')} 👋</h2><small>🏪 ${h(S.ctx.tenant?.name || '')} · ${today}</small><div style="margin:6px 0"><a href="learn.html#shop" target="_blank" rel="noopener" style="color:#fff;font-weight:700">📘 ${tr('تعلّم عن أبصر','Learn Absir')}</a></div><div id="hb"></div></div>${quickActions()}<div class="row" style="margin-bottom:12px"><button class="gold" id="cd">${MX.ico('calc')} ${t('close_day')}</button></div><div id="d" class="grid">${t('loading')}</div><div id="ex2"></div>`;
  v.querySelector('#cd').onclick = closeDay;
  v.querySelectorAll('[data-qa]').forEach(b => b.onclick = () => { S.route = b.dataset.qa; location.hash = S.route; render(); });
  try { PP.collectCard(v); } catch { }
  try { firstInvoiceCard(v); } catch { }
  let d, daily = []; try { [d, daily] = await Promise.all([rpc('report_dashboard'), rpc('report_sales_daily', { p_from: d7, p_to: today })]); } catch { return; }
  const st = (ic, l, x, c) => `<div class="stat"><div class="si">${ic}</div><div><span>${t(l)}</span><b class="${c || ''}">${x}</b></div></div>`;
  const map = {}; daily.forEach(r => { map[r.day] = Number(r.total); }); const days = []; for (let i = 6; i >= 0; i--) days.push(new Date(Date.now() - i * 864e5).toISOString().slice(0, 10));
  const mx = Math.max(1, ...days.map(x => map[x] || 0));
  v.querySelector('#hb').innerHTML = `<div style="margin:10px 0 2px;color:#b9cde0;font-size:13px">${t('week')}</div><div class="bars" style="margin-bottom:22px">${days.map(x => `<div style="height:${Math.max(3, (map[x] || 0) / mx * 100)}%"><span>${x.slice(8)}</span></div>`).join('')}</div>`;
  v.querySelector('#d').innerHTML = st(MX.ico('wallet'), 'sales_today', money(d.sales_today) + ' ' + cur()) + st(MX.ico('calendar'), 'sales_month', money(d.sales_month)) + st(MX.ico('trend'), 'profit_month', money(d.profit_month), d.profit_month < 0 ? 'bad' : 'ok') +
    st(MX.ico('cash'), 'cash_bank', money(d.cash_and_bank)) + st(MX.ico('customers'), 'cust_owe', money(d.customers_owe_us)) + st(MX.ico('buy'), 'we_owe_sup', money(d.we_owe_suppliers)) + st(MX.ico('warehouse'), 'stock_val', money(d.stock_value)) +
    st(MX.ico('alert'), 'low', d.low_stock_count, d.low_stock_count ? 'bad' : '') + st(MX.ico('clock'), 'expiring', d.expiring_batches_count, d.expiring_batches_count ? 'bad' : '');
  try {
    const m1 = today.slice(0, 8) + '01'; const [top, low] = await Promise.all([rpc('report_top_products', { p_from: m1, p_to: today, p_limit: 5 }), sb.from('low_stock').select('name,qty_on_hand,base_unit').limit(8).then(r => r.data || [])]);
    v.querySelector('#ex2').innerHTML = `<div class="grid" style="margin-top:12px;grid-template-columns:repeat(auto-fit,minmax(280px,1fr))"><div class="card"><h3>🏆 ${t('top_sell')}</h3>${top.map((x, i) => `<div class="row" style="flex-wrap:nowrap"><span>${i + 1}. ${h(x.product_name)}</span><b class="auto ok">${money(x.revenue)}</b></div>`).join('') || `<span class="mut">${t('none')}</span>`}</div>
     <div class="card"><h3>🛒 ${t('low_list')}</h3>${low.map(x => `<div class="row" style="flex-wrap:nowrap"><span>${h(x.name)}</span><b class="auto bad">${+x.qty_on_hand} ${h(x.base_unit)}</b></div>`).join('') || `<span class="mut">${t('none')}</span>`}</div></div>`;
  } catch {}
}

/* ---------- البيع السريع ---------- */
function taxInfo() { const T = S.ctx.tenant; return T.tax_enabled ? { rate: Number(T.tax_rate), incl: T.prices_include_tax } : { rate: 0, incl: false }; }
const bizType = () => (S.ctx && S.ctx.tenant && S.ctx.tenant.business_type) || 'general';
const delFee = () => (S.meta && S.meta.type === 'delivery' && S.dlv && !S.dlv.incl && S.dlv.fee > 0) ? S.dlv.fee : 0;
function calcTotals() {
  const sub = round(S.cart.reduce((a, l) => a + round(l.qty * l.price), 0) + (S.cart.length ? delFee() : 0));
  const disc = Math.min(Math.max(round(Number(S.discount) || 0), 0), sub); const after = sub - disc; const { rate, incl } = taxInfo();
  let tax = 0, total = after;
  if (rate > 0) { if (incl) { tax = round(after * rate / (1 + rate)); } else { tax = round(after * rate); total = after + tax; } }
  return { sub, disc, tax, total: round(total) };
}
function needBase(p) { return S.cart.filter(l => l.p.id === p.id).reduce((a, l) => a + l.qty * Number(l.u.factor), 0); }
function stockWarn(p) { if (needBase(p) > Number(p.qty_on_hand) + 1e-9) toast(`${p.name}: ${t('low_stock_w')}`, 'w'); }
const wUnit = p => { const n = String(p.base_unit || ''); return /كيلو|كغ|kg|kilo/i.test(n) ? 'kg' : (/غرام|جرام|gram/i.test(n) || /^g$/i.test(n) ? 'g' : null); };
function pickItem(p, u) {
  u = u || p.product_units.find(x => x.is_base) || p.product_units[0];
  const adds = (p.product_addons || []).filter(a => a.is_active);
  if (adds.length) return addonModal(p, u, adds);
  if (u.is_base && wUnit(p) && (bizType() === 'produce' || bizType() === 'supermarket')) return weighModal(p, u);
  addToCart(p, u);
}
function addonModal(p, u, adds) {
  const base = Number(S.tier === 'wholesale' ? (u.wholesale_price ?? u.sale_price) : u.sale_price); let qty = 1; const sel = new Set();
  const m = modal(`<h2>${h(p.name)}</h2><div class="mut">${money(base)} ${h(cur())}</div>
   <div class="adds">${adds.map(a => `<label class="addrow"><input type="checkbox" data-ad="${a.id}" style="width:auto;min-height:0"> <span>${a.kind === 'remove' ? '− ' : '+ '}${h(a.name)}</span><b>${Number(a.price) > 0 ? '+' + money(a.price) : t('free')}</b></label>`).join('')}</div>
   <label>${t('line_note')}</label><input id="nt" maxlength="120">
   <div class="row" style="margin-top:8px;align-items:center"><button class="auto" id="mn">−</button><b id="qv" style="min-width:34px;text-align:center">1</b><button class="auto" id="pl">+</button><b id="pv" class="auto" style="margin-inline-start:auto"></b></div>
   <div class="row" style="margin-top:14px"><button class="pri" id="ok">${t('add_to_order')}</button><button id="cx">${t('cancel')}</button></div>`);
  const sum = () => adds.filter(a => sel.has(a.id)).reduce((x, a) => x + Number(a.price), 0);
  const draw = () => { m.querySelector('#qv').textContent = qty; m.querySelector('#pv').textContent = money(round((base + sum()) * qty)) + ' ' + cur(); };
  m.querySelectorAll('[data-ad]').forEach(c => c.onchange = () => { c.checked ? sel.add(c.dataset.ad) : sel.delete(c.dataset.ad); draw(); });
  m.querySelector('#mn').onclick = () => { if (qty > 1) qty--; draw(); }; m.querySelector('#pl').onclick = () => { qty++; draw(); }; draw();
  m.querySelector('#cx').onclick = () => m.remove();
  m.querySelector('#ok').onclick = () => { const chosen = adds.filter(a => sel.has(a.id)); S.cart.push({ p, u, qty, price: round(base + sum()), addons: chosen, note: val(m, '#nt').trim() }); m.remove(); S.payDirty = false; drawCart(); beep(); };
}
function weighModal(p, u) {
  const wu = wUnit(p); const price = Number(S.tier === 'wholesale' ? (u.wholesale_price ?? u.sale_price) : u.sale_price); const byPrice = ((S.ctx && S.ctx.tenant && S.ctx.tenant.weigh_default) || 'weight') === 'price'; let mode = byPrice ? 'a' : 'w', unit = wu === 'g' ? 'g' : 'kg';
  const tabW = `<button data-md="w" class="${byPrice ? '' : 'pri'}">${t('by_weight')}</button>`, tabA = `<button data-md="a" class="${byPrice ? 'pri' : ''}">${t('by_amount')}</button>`;
  const toBase = x => (wu === 'kg' ? (unit === 'g' ? x / 1000 : x) : (unit === 'g' ? x : x * 1000));
  const m = modal(`<h2>⚖️ ${h(p.name)}</h2><div class="mut">${t('price_per')}: <b>${money(price)} ${h(cur())}</b></div>
   <div class="otabs">${byPrice ? tabA + tabW : tabW + tabA}</div>
   <div class="row" style="flex-wrap:nowrap"><input id="vv" type="number" min="0" step="any" inputmode="decimal" style="font-size:22px;min-width:0"><select id="un" style="flex:0 0 38%"><option value="g">${t('gram')}</option><option value="kg">${t('kgram')}</option></select></div>
   <div class="otabs" id="qk" style="${byPrice ? 'display:none' : ''}">${[['100', 'g'], ['250', 'g'], ['500', 'g'], ['1', 'kg']].map(([v, uu]) => `<button data-qv="${v}" data-qu="${uu}">${v} ${uu === 'g' ? t('gram') : t('kgram')}</button>`).join('')}</div>
   <div class="card" style="background:var(--bg);text-align:center"><div id="wt" class="mut"></div><div class="total" id="tt">0</div></div>
   <div class="row" style="margin-top:12px"><button class="pri" id="ok">${t('add_to_order')}</button><button id="cx">${t('cancel')}</button></div>`);
  const un = m.querySelector('#un'), vv = m.querySelector('#vv'); un.value = unit;
  const calc = () => { const x = Number(vv.value) || 0; let q; if (mode === 'w') q = toBase(x); else q = price > 0 ? x / price : 0; return { q: Math.round(q * 10000) / 10000, amt: mode === 'w' ? round(q * price) : round(x) }; };
  const draw = () => { const { q, amt } = calc(); const kg = wu === 'kg' ? q : q / 1000; m.querySelector('#wt').textContent = `${t('weight_l')}: ${kg >= 1 ? kg.toFixed(3).replace(/\.?0+$/, '') + ' ' + t('kgram') : Math.round(kg * 1000) + ' ' + t('gram')}`; m.querySelector('#tt').textContent = money(amt) + ' ' + cur(); un.style.display = mode === 'w' ? '' : 'none'; };
  m.querySelectorAll('[data-md]').forEach(b => b.onclick = () => { mode = b.dataset.md; m.querySelectorAll('[data-md]').forEach(x => x.classList.toggle('pri', x === b)); m.querySelector('#qk').style.display = mode === 'w' ? '' : 'none'; vv.value = ''; draw(); vv.focus(); });
  m.querySelectorAll('[data-qv]').forEach(b => b.onclick = () => { un.value = unit = b.dataset.qu; vv.value = b.dataset.qv; draw(); });
  un.onchange = () => { unit = un.value; draw(); }; vv.oninput = draw; m.querySelector('#cx').onclick = () => m.remove(); draw(); vv.focus();
  m.querySelector('#ok').onclick = () => { const { q } = calc(); if (!(q > 0)) return toast(t('weight_l') + ' ?', true); const ex = S.cart.find(l => l.p.id === p.id && l.u.id === u.id && !l.addons); if (ex) ex.qty = Math.round((ex.qty + q) * 10000) / 10000; else S.cart.push({ p, u, qty: q, price }); m.remove(); S.payDirty = false; drawCart(); stockWarn(p); beep(); };
}
function addToCart(p, u) {
  const price = Number(S.tier === 'wholesale' ? (u.wholesale_price ?? u.sale_price) : u.sale_price);
  const ex = S.cart.find(l => l.p.id === p.id && l.u.id === u.id && !l.addons);
  if (ex) ex.qty += 1; else S.cart.push({ p, u, qty: 1, price });
  S.payDirty = false; drawCart(); stockWarn(p); beep();
}
async function viewSell(v) {
  await Promise.all([loadProducts(), loadParties(), loadAccounts(), EX.loadCats()]);
  if (typeof FX !== 'undefined' && FX.hasFx()) await FX.load(true);
  await MB.loadCfg();
  if (!S.pay.length) S.pay = [{ account: S.accounts[0]?.id || '', amount: '', payer: '', path: null }];
  const canQP = ['owner', 'manager'].includes(role()) && !isRO() && MX.can('products');
  v.innerHTML = `<div class="pos"><div><div class="card"><div class="row"><input id="sq" placeholder="${t('search')}" autocomplete="off"><button class="auto" id="cam">📷 ${t('scan')}</button>${canQP ? `<button class="auto" id="qp">＋ ${tr('صنف', 'Item')}</button>` : ''}</div>
   <div id="cch" class="chips"></div><div class="pgrid" id="pg" style="margin-top:10px"></div></div></div><div class="card" id="cart"></div></div>`;
  const draw = () => {
    const s = val(v, '#sq').trim().toLowerCase(); let list = S.products;
    if (!s && S.posCat) list = list.filter(p => S.posCat === '_none' ? !p.category_id : p.category_id === S.posCat);
    if (s) list = list.filter(p => p.name.toLowerCase().includes(s) || p.product_units.some(u => u.barcode && u.barcode === s));
    v.querySelector('#pg').innerHTML = list.slice(0, 80).map(p => { const u = p.product_units.find(x => x.is_base) || p.product_units[0];
      const out = Number(p.qty_on_hand) <= 0;
      return `<button class="pbtn" data-p="${p.id}">${avOrImg(p)}<b>${h(p.name)}</b><span class="pr">${money(u?.sale_price)}</span><small class="${out ? 'bad' : ''}">${out ? '⚠ ' + t('out_stock') : h(stockText(p))}</small></button>`; }).join('') || `<span class="mut">${t('none')}</span>${canQP && s ? `<button class="pri" id="qpn" style="margin-top:8px">＋ ${tr('إضافة', 'Add')} «${h(val(v, '#sq').trim())}» ${tr('كصنف جديد', 'as a new item')}</button>` : ''}`;
    const qpn = v.querySelector('#qpn'); if (qpn) qpn.onclick = () => newItemFromSell(val(v, '#sq').trim());
    v.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const p = S.products.find(x => x.id === b.dataset.p); pickItem(p); });
  };
  const drawChips = () => { const cs = S.cats || []; const box = v.querySelector('#cch'); if (S.posCat && S.posCat !== '_none' && !cs.find(c => c.id === S.posCat)) S.posCat = '';
    if (!cs.length) { box.innerHTML = ''; return; }
    box.innerHTML = `<button type="button" class="chip ${!S.posCat ? 'on' : ''}" data-c="">${h(tr('الكل', 'All'))}</button>` + cs.map(c => `<button type="button" class="chip ${S.posCat === c.id ? 'on' : ''}" data-c="${c.id}">${h(c.name)}</button>`).join('');
    box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { S.posCat = b.dataset.c; drawChips(); draw(); }); };
  const sq = v.querySelector('#sq'); sq.oninput = draw;
  sq.onkeydown = e => { if (e.key !== 'Enter') return; const code = sq.value.trim(); if (!code) return;
    for (const p of S.products) { const u = p.product_units.find(x => x.barcode === code && x.is_active); if (u) { addToCart(p, u); sq.value = ''; draw(); return; } }
    toast(tr('الباركود غير موجود', 'Barcode not found'), true); };
  v.querySelector('#cam').onclick = () => EX.posDock();
  const newItemFromSell = pre => PP.quickProduct(p => { v.querySelector('#sq').value = ''; draw(); pickItem(p); }, pre);
  const qp = v.querySelector('#qp'); if (qp) qp.onclick = () => newItemFromSell(val(v, '#sq').trim());
  drawChips(); draw(); drawCart(); sq.focus();
}
function drawCart() {
  const c = document.getElementById('cart'); if (!c) return;
  const T = calcTotals();
  const fxOn = typeof FX !== 'undefined' && FX.hasFx();
  if (!S.payDirty && S.pay.length === 1) S.pay[0].amount = T.total ? (fxOn && FX.code(S.pay[0].account) ? FX.fromBase(S.pay[0].account, T.total) : T.total) : '';
  const paidSum = round(S.pay.reduce((a, p) => a + (fxOn ? FX.toBase(p.account, Number(p.amount) || 0) : (Number(p.amount) || 0)), 0)); const rem = round(T.total - paidSum);
  const hasForeign = fxOn && S.pay.some(p => FX.code(p.account) && Number(p.amount) > 0); const baseBoxes = S.accounts || []; if (!S.chgBox || !baseBoxes.find(a => a.id === S.chgBox)) S.chgBox = (baseBoxes[0] || {}).id || '';
  const cust = S.parties.filter(p => p.is_customer || role() !== 'cashier');
  c.innerHTML = `${MB.holdHtml()}<div class="cg"><div class="cg1"><div class="row" style="flex-wrap:nowrap;align-items:center"><h3 style="flex:1;margin:0">${t('invoice')}</h3>${S.cart.length ? `<button type="button" class="auto" id="nwi" style="min-height:34px;padding:2px 12px">＋ ${h(tr('فاتورة جديدة', 'New'))}</button>` : ''}</div>${S.cart.length ? S.cart.map((l, i) => `<div class="cl"><div class="row" style="flex-wrap:nowrap"><b style="flex:1">${h(l.p.name)}</b><button data-rm="${i}" class="bad auto" style="min-height:34px;padding:2px 10px">✕</button></div>
   ${l.addons && l.addons.length ? `<div class="mut" style="font-size:13px">${l.addons.map(a => (a.kind === 'remove' ? '− ' : '+ ') + h(a.name)).join('، ')}</div>` : ''}${l.note ? `<div class="mut" style="font-size:13px">📝 ${h(l.note)}</div>` : ''}
   ${MB.line(l, i)}${needBase(l.p) > Number(l.p.qty_on_hand) + 1e-9 && bizType() !== 'restaurant' ? `<div class="warnx">⚠ ${t('low_stock_short')}</div>` : ''}
   <div class="row" style="flex-wrap:nowrap;margin-top:6px;align-items:flex-end;gap:6px"><div style="flex:1.2;min-width:0"><small class="mut fl">${t('unit')}</small><select data-u="${i}">${l.p.product_units.filter(u => u.is_active).map(u => `<option value="${u.id}" ${u.id === l.u.id ? 'selected' : ''}>${h(u.unit_name)}</option>`).join('')}</select></div>
   <div style="flex:1;min-width:0"><small class="mut fl">${t('qty')}</small><input type="number" min="0" step="any" value="${l.qty}" data-q="${i}" inputmode="decimal" style="min-width:0;width:100%"></div><div style="flex:1;min-width:0"><small class="mut fl">${t('price')}</small><input type="number" min="0" step="any" value="${l.price}" data-pr="${i}" ${(role() === 'cashier' && !POL().cashier_price_edit) || (l.addons && l.addons.length) ? 'disabled' : ''} inputmode="decimal" style="min-width:0;width:100%"></div>
   <div style="flex:1;min-width:0;text-align:center"><small class="mut fl">${t('total')}</small><b style="display:block;line-height:40px">${money(l.qty * l.price)}</b></div></div></div>`).join('') : `<p class="mut">${t('cart_empty')}</p>`}
   </div><div class="cg2"><div id="omt"></div>
   ${S.cart.length && delFee() ? `<div class="mut" style="font-size:13px">🛵 ${t('del_fee')}: ${money(delFee())}</div>` : ''}
   <div class="row" style="margin-top:8px"><div ${MX.can('discount') ? '' : 'style="display:none"'}><label>${t('discount')}${role() === 'cashier' && Number(POL().cashier_max_discount) < 100 ? ' <small>(' + tr('حتى ', 'max ') + Number(POL().cashier_max_discount) + '%)</small>' : ''}</label><input type="number" min="0" step="any" id="disc" value="${S.discount || ''}" inputmode="decimal"></div>
   <div><label>${t('customer')}</label><div class="row" style="flex-wrap:nowrap;gap:6px"><select id="cu"><option value="">${t('walkin')}</option>${cust.map(p => `<option value="${p.party_id}" ${p.party_id === S.partyId ? 'selected' : ''}>${h(p.name)}${p.is_customer ? '' : ' (' + (p.is_creditor ? tr('دائن', 'Creditor') : p.is_employee ? tr('موظف', 'Employee') : tr('مورد', 'Supplier')) + ')'}${p.phone ? ' - ' + h(p.phone) : ''}</option>`).join('')}</select>${['owner', 'manager', 'accountant', 'cashier'].includes(role()) && !isRO() ? `<button type="button" class="auto" id="qc" title="${tr('عميل جديد', 'New customer')}" style="min-width:46px">＋</button>` : ''}</div></div></div>
   ${role() !== 'cashier' ? `<label><input type="checkbox" id="wh" style="width:auto;min-height:0" ${S.tier === 'wholesale' ? 'checked' : ''}> ${t('wholesale_tier')}</label>` : ''}
   <hr><div class="mut">${t('subtotal')}: ${money(T.sub)} ${T.disc ? `· ${t('discount')}: ${money(T.disc)}` : ''} ${T.tax ? `· ${t('tax')}: ${money(T.tax)}` : ''}</div>
   <div class="total">${money(T.total)} ${h(cur())}</div>
   <h3 style="margin-top:10px">${t('pay_method')}</h3>
   ${S.pay.map((p, i) => { const acc = fxOn ? FX.accOf(p.account) : S.accounts.find(a => a.id === p.account); const bankish = acc && acc.kind !== 'cash'; return `<div class="card" style="padding:8px"><div class="row">
     <select data-pa="${i}">${fxOn ? FX.opts(p.account) : S.accounts.map(a => `<option value="${a.id}" ${a.id === p.account ? 'selected' : ''}>${h(a.name)}</option>`).join('')}</select>
     <input type="number" min="0" step="any" data-pm="${i}" value="${p.amount}" placeholder="${fxOn && FX.code(p.account) ? FX.code(p.account) : t('amount')}" inputmode="decimal"></div>${fxOn && FX.code(p.account) ? FX.hint(p.account, p.amount) : ''}
     ${bankish ? `<input data-pn="${i}" value="${h(p.payer)}" placeholder="${t('payer')}" style="margin-top:6px"><label>${t('photo')} ${p.path ? '✓' : ''}</label><input type="file" accept="image/*" capture="environment" data-pf="${i}">` : ''}
     ${S.pay.length > 1 ? `<button data-pd="${i}" class="bad" style="margin-top:6px">✕</button>` : ''}</div>`; }).join('')}
   <button id="addpay">${t('add_pay')}</button>
   ${rem > 0 ? `<p class="bad">${t('remaining')}: ${money(rem)}</p>` : ''}${rem < 0 && !hasForeign ? `<p class="bad">${t('paid')} > ${t('total')}</p>` : ''}${rem < 0 && hasForeign ? `<div class="card" style="padding:8px;border-color:var(--gold)"><b>💵 ${tr('الباقي للزبون', 'Change to return')}: ${money(-rem)} ${h(cur())}</b><label>${tr('يُرجَع من صندوق', 'Return from box')}</label><select id="chg">${baseBoxes.map(a => `<option value="${a.id}" ${a.id === S.chgBox ? 'selected' : ''}>${h(a.name)}</option>`).join('')}</select></div>` : ''}
   <button class="pri" id="sell" style="width:100%;margin-top:10px" ${!S.cart.length || isRO() || S.busy ? 'disabled' : ''}>${t('confirm_sale')}</button>${['owner','manager','accountant','cashier'].includes(S.ctx.role)&&!isRO()?`<button id="qt" style="width:100%;margin-top:6px" ${!S.cart.length?'disabled':''}>📝 ${tr('حفظ كعرض سعر','Save as quotation','Simpan sebut harga')}</button>`:''}</div></div>`;
  MB.bind(c); MB.holdBind(c, () => { if (S.parties) drawCart(); else viewSell($app.querySelector('#view')); });
  c.querySelectorAll('[data-u]').forEach(e => e.onchange = () => { const l = S.cart[+e.dataset.u]; const u = l.p.product_units.find(x => x.id === e.value); l.u = u; l.price = Number(S.tier === 'wholesale' ? (u.wholesale_price ?? u.sale_price) : u.sale_price); S.payDirty = false; drawCart(); stockWarn(l.p); });
  c.querySelectorAll('[data-q]').forEach(e => e.onchange = () => { const n = Number(e.value); if (n > 0) S.cart[+e.dataset.q].qty = n; S.payDirty = false; drawCart(); stockWarn(S.cart[+e.dataset.q].p); });
  c.querySelectorAll('[data-pr]').forEach(e => e.onchange = () => { const n = Number(e.value); if (n >= 0) S.cart[+e.dataset.pr].price = n; S.payDirty = false; drawCart(); });
  c.querySelectorAll('[data-rm]').forEach(e => e.onclick = () => { S.cart.splice(+e.dataset.rm, 1); S.payDirty = false; drawCart(); });
  c.querySelector('#disc').onchange = e => { S.discount = Number(e.target.value) || 0; S.payDirty = false; drawCart(); };
  c.querySelector('#cu').onchange = async e => { S.partyId = e.target.value; if (S.meta && S.meta.type === 'delivery') { await loadAddrs(S.partyId); drawCart(); } };
  const qt = c.querySelector('#qt'); if (qt) qt.onclick = () => BIZ.quoteFromCart();
  const qc = c.querySelector('#qc'); if (qc) qc.onclick = () => PP.quickParty(['customer'], id => { S.partyId = id; drawCart(); });
  const wh = c.querySelector('#wh'); if (wh) wh.onchange = () => { S.tier = wh.checked ? 'wholesale' : 'retail'; S.cart.forEach(l => { l.price = Number(S.tier === 'wholesale' ? (l.u.wholesale_price ?? l.u.sale_price) : l.u.sale_price); }); S.payDirty = false; drawCart(); };
  c.querySelectorAll('[data-pa]').forEach(e => e.onchange = () => { S.pay[+e.dataset.pa].account = e.value; S.payDirty = false; drawCart(); });
  const chg = c.querySelector('#chg'); if (chg) chg.onchange = () => { S.chgBox = chg.value; };
  c.querySelectorAll('[data-pm]').forEach(e => e.onchange = () => { S.pay[+e.dataset.pm].amount = e.value; S.payDirty = true; drawCart(); });
  c.querySelectorAll('[data-pn]').forEach(e => e.onchange = () => { S.pay[+e.dataset.pn].payer = e.value; });
  c.querySelectorAll('[data-pf]').forEach(e => e.onchange = async () => { const f = e.files[0]; if (!f) return; try { S.pay[+e.dataset.pf].path = await uploadReceipt(f); toast('✓'); drawCart(); } catch {} });
  c.querySelectorAll('[data-pd]').forEach(e => e.onclick = () => { S.pay.splice(+e.dataset.pd, 1); S.payDirty = true; drawCart(); });
  c.querySelector('#addpay').onclick = () => { S.pay.push({ account: S.accounts[0]?.id || '', amount: '', payer: '', path: null }); S.payDirty = true; drawCart(); };
  const mo = { onType: tp => { if (tp === 'delivery' && S.partyId && !(S.addrSug || {})[S.partyId]) loadAddrs(S.partyId).then(() => drawCart()); }, lang: LANG, suggest: S.partyId ? (S.addrSug || {})[S.partyId] : null, types: bizType() === 'restaurant' ? ['dine_in', 'takeaway', 'delivery'] : ['delivery'], shop: bizType() !== 'restaurant', shopNone: true, delivery_fee: S.dlv.fee, delivery_included: S.dlv.incl, money, allowNone: true, toast: m => toast(m, true), redraw: () => { S.payDirty = false; drawCart(); } };
  c.querySelector('#omt').innerHTML = Common.metaHtml(S.meta, mo); Common.metaBind(c.querySelector('#omt'), S.meta, mo);
  c.querySelector('#sell').onclick = submitSale;
}
async function loadAddrs(pid) {
  S.addrSug = S.addrSug || {}; if (!pid || S.addrSug[pid] || S.offline) return;
  try { const r = await q(sb.from('sales_invoices').select('address,geo_lat,geo_lng').eq('party_id', pid).eq('order_type', 'delivery').not('address', 'is', null).order('created_at', { ascending: false }).limit(12)); const seen = new Set(); S.addrSug[pid] = r.filter(x => x.address && !seen.has(x.address) && seen.add(x.address)).slice(0, 5); } catch { S.addrSug[pid] = []; }
}
async function submitSale() {
  if (S.busy) return; S.busy = true; drawCart();
  try {
    let meta = null; try { meta = Common.metaGet(S.meta, LANG); } catch (e) { toast(e.message, true); return; }
    const tk = { lines: S.cart.map(l => ({ qty: l.qty, name: l.p.name, unit: l.u.unit_name, note: [(l.addons || []).map(a => (a.kind === 'remove' ? '− ' : '+ ') + a.name).join('، '), l.note].filter(Boolean).join(' | ') })), meta };
    const lines = S.cart.map(l => { const o = { product_id: l.p.id, unit_id: l.u.id, qty: l.qty }; if (l.addons && l.addons.length) o.addons = l.addons.map(a => a.id); else o.price = l.price; if (l.note) o.note = l.note; return o; });
    if (meta && meta.type === 'delivery' && delFee() > 0) { let dp = null; try { if (S.offline) throw new TypeError('Failed to fetch'); const r0 = await sb.rpc('get_delivery_product').abortSignal(AbortSignal.timeout(6000)); if (r0.error) throw r0.error; dp = r0.data; Off.set(okey('delprod'), dp); } catch (e) { if (!isNetErr(e)) { toast(e.message || String(e), true); return; } dp = await Off.get(okey('delprod')); } if (!dp) { toast(t('none'), true); return; } lines.push({ product_id: dp, qty: 1 }); }
    const snPre = await MB.beforeSale(); if (!snPre) return;
    let pays = null; const fxItems = []; const fxOn = typeof FX !== 'undefined' && FX.hasFx();
    if (fxOn && S.pay.some(p => FX.code(p.account) && Number(p.amount) > 0)) {
      if (S.offline || !navigator.onLine) { toast(tr('الدفع بعملة أجنبية يحتاج اتصالاً بالإنترنت', 'Foreign-currency payment needs internet'), true); return; }
      await FX.load(true); let remB = calcTotals().total; pays = []; const rows = S.pay.filter(p => Number(p.amount) > 0);
      rows.filter(p => !FX.code(p.account)).forEach(p => { remB = round(remB - Number(p.amount)); pays.push({ payment_account_id: p.account, amount: Number(p.amount), person_name: p.payer || null, receipt_path: p.path || null }); });
      for (const p of rows.filter(p => FX.code(p.account))) {
        const c = FX.code(p.account); if (!FX.rate(c)) { toast(tr('لا يوجد سعر صرف لـ ' + c + ' — أدخله من صفحة العملات', 'No exchange rate for ' + c), true); return; }
        const fx = Number(p.amount), tender = FX.toBase(p.account, fx), allowed = Math.min(tender, Math.max(remB, 0));
        if (allowed <= 0) { toast(tr('المبلغ مغطّى بالفعل. احذف سطر العملة الزائد', 'Already fully paid. Remove the extra currency row'), true); return; }
        let fxUsed = fx, extraFx = 0, extraBase = 0;
        if (tender > allowed + 1e-9) { fxUsed = Math.round(allowed / FX.rate(c) * 100) / 100; extraFx = Math.round((fx - fxUsed) * 100) / 100; extraBase = round(tender - allowed); if (extraFx <= 0.005 || fxUsed <= 0) { fxUsed = fx; extraFx = 0; extraBase = 0; } }
        remB = round(remB - allowed);
        pays.push({ payment_account_id: p.account, amount: allowed, person_name: p.payer || null, receipt_path: p.path || null });
        fxItems.push({ pa: p.account, fx: fxUsed, ...(extraBase > 0 ? { extra_fx: extraFx, extra_base: extraBase } : {}) });
      }
    } else pays = S.pay.filter(p => Number(p.amount) > 0).map(p => ({ payment_account_id: p.account, amount: Number(p.amount), person_name: p.payer || null, receipt_path: p.path || null }));
    const extras = []; { const Tt = calcTotals().total; let over = round(pays.reduce((a, x) => a + Number(x.amount), 0) - Tt);   // الزيادة عن الفاتورة = سداد من حساب العميل (سند قبض)، أو باقي نقدي إن لم يُختر عميل
      if (over > 0.004) { for (let i = pays.length - 1; i >= 0 && over > 0.004; i--) { const cut = Math.min(over, Number(pays[i].amount)); if (S.partyId) extras.push({ p_amount: cut, p_payment_account: pays[i].payment_account_id, p_kind: 'customer_payment', p_party: S.partyId, p_person_name: pays[i].person_name || null, p_receipt_path: pays[i].receipt_path || null, p_note: 'زيادة عن الفاتورة (سداد من الحساب)' }); pays[i] = { ...pays[i], amount: round(Number(pays[i].amount) - cut) }; over = round(over - cut); } pays = pays.filter(x => Number(x.amount) > 0); } }
    const settleExtras = async () => { for (const e of extras) { try { await rpc('create_receipt', e); } catch { } } if (extras.length) toast('✓ ' + tr('الزيادة سُجّلت سنداً على حساب العميل', 'The extra was recorded as a receipt on the customer account'), 'w'); };
    const args = { p_party: S.partyId || null, p_lines: lines, p_payments: pays, p_discount: Number(S.discount) || 0, p_notes: null, p_price_tier: S.tier, p_force_credit: false, p_meta: meta };
    const ref = crypto.randomUUID ? crypto.randomUUID() : (Date.now() + '-' + Math.random().toString(36).slice(2, 12));
    const sargs = { p_ref: ref, ...args };
    const queueIt = async () => {
      const T = calcTotals(); const today = new Date().toLocaleDateString('en-CA'); const paid = pays.reduce((a, x) => a + x.amount, 0);
      const no = 'OFF-' + (Number(localStorage.getItem('absir_offno') || 0) + 1); localStorage.setItem('absir_offno', String(Number(localStorage.getItem('absir_offno') || 0) + 1));
      const pr = S.partyId ? (S.parties || []).find(x => x.party_id === S.partyId) : null;
      const inv = { invoice_no: no, invoice_date: today, total: T.total, discount: T.disc, tax_amount: T.tax, paid_amount: Math.min(paid, T.total), due_amount: Math.max(round(T.total - paid), 0), parties: pr ? { name: pr.name, phone: pr.phone } : null, status: 'posted', pending: true,
        sales_invoice_lines: S.cart.map(x => ({ unit_name: x.u.unit_name, qty: x.qty, unit_price: x.price, line_total: round(x.qty * x.price), note: x.note || '', products: { name: x.p.name } })),
        sales_payments: pays.map(x => ({ amount: x.amount, person_name: x.person_name, payment_accounts: { name: (S.accounts || []).find(a => a.id === x.payment_account_id)?.name || '' } })) };
      const l = await outbox.list();
      const atNow = new Date().toISOString(); inv.created_at = atNow;
      l.push({ ref, args: { ...args, p_date: today, p_at: atNow }, total: T.total, at: atNow, summary: S.cart.map(x => `${x.qty} × ${x.p.name}`).join('، ').slice(0, 140), inv, pid: S.partyId || null, due: inv.due_amount, stock: S.cart.map(x => ({ id: x.p.id, base: x.qty * Number(x.u.factor) })) });
      await outbox.save(l); await settleExtras();
      S.pendingQuote = null;
      S.cart = []; S.pay = []; S.discount = 0; S.partyId = ''; S.payDirty = false; S.meta = { type: '' }; tk.no = no; S.products = null; S.parties = null;
      drawOffBar(); showInvoiceDone(inv, tk); viewSell($app.querySelector('#view')); toast('📴 ' + tr('حُفظت على الجهاز وستُرسل عند عودة الإنترنت', 'Saved on device, will be sent when online'), 'w');
    };
    if (!navigator.onLine || (S.offline && (await outbox.list()).length)) return await queueIt();
    const callSale = () => fxItems.length ? sb.rpc('fx_call', { p_fn: 'create_sale_offline', p_args: sargs, p_fx: fxItems, p_change_from: fxItems.some(x => x.extra_base) ? S.chgBox : null }).abortSignal(AbortSignal.timeout(15000)) : sb.rpc('create_sale_offline', sargs).abortSignal(AbortSignal.timeout(10000));
    let r = await callSale();
    if (r.error && r.error.hint === 'CREDIT') {
      if (!(await confirmBox(t('credit_warn'), `${r.error.message}\n\n${t('sure_sell')}`, t('yes_sell')))) return;
      args.p_force_credit = true; sargs.p_force_credit = true; r = await callSale();
    }
    if (r.error && isNetErr(r.error)) return await queueIt();
    if (r.error) { toast(r.error.hint === 'NEED_MANAGER' ? t('need_mgr') : r.error.hint === 'CREDIT_BLOCK' ? (r.error.message + ' — ' + tr('البيع الآجل فوق الحد ممنوع حسب إعدادات المحل', 'credit above the limit is not allowed by shop settings')) : (r.error.message || String(r.error)), true); return; }
    const inv = await q(sb.from('sales_invoices').select('*, parties(name,phone), sales_invoice_lines(unit_name,qty,unit_price,line_total,note, products(name))').eq('id', r.data).single());
    await MB.afterSale(inv.id, snPre, inv);
    await settleExtras();
    if (S.pendingQuote) { try { await sb.rpc('mark_quotation_invoiced', { p_id: S.pendingQuote, p_invoice: inv.id }); } catch { } S.pendingQuote = null; }
    S.cart = []; S.pay = []; S.discount = 0; S.partyId = ''; S.payDirty = false; S.products = null; S.parties = null; S.meta = { type: '' }; tk.no = inv.invoice_no;
    if (fxItems.length) inv.fxInfo = fxItems.map(x => ({ c: FX.code(x.pa), fx: Number(x.fx) + Number(x.extra_fx || 0), rate: FX.rate(FX.code(x.pa)), change: Number(x.extra_base || 0) }));
    showInvoiceDone(inv, tk); viewSell($app.querySelector('#view'));
  } catch (e) { /* الرسالة ظهرت */ } finally { S.busy = false; if (S.parties && document.getElementById('cart')) drawCart(); }
}
function invoiceText(inv) {
  const L = inv.sales_invoice_lines.map(l => `▫️ ${l.products.name} × ${+l.qty} ${l.unit_name} = ${money(l.line_total)}`).join('\n') + MB.serialsText(inv);
  return `🧾 *${S.ctx.tenant.name}*\n${t('invoice_no')} ${inv.invoice_no} · ${PP.dt(inv.invoice_date, inv.created_at)}\n━━━━━━━━━━\n${L}\n━━━━━━━━━━\n💰 ${t('total')}: *${money(inv.total)} ${cur()}*\n✅ ${t('paid')}: ${money(inv.paid_amount)}${Number(inv.due_amount) > 0 ? `\n⏳ ${t('remaining')}: ${money(inv.due_amount)}` : ''}${POL().shop_address ? `\n📍 ${POL().shop_address}` : ''}${inv.party_id ? portalNote({ party_id: inv.party_id }) : ''}\n\n🌹 ${POL().invoice_footer || t('thanks')}\n— ${CFG.APP_TAGLINE}`;
}
function printInvoice(inv) { PP.printInvoice(inv, 'sale'); }
const PRN = { get() { try { return JSON.parse(localStorage.getItem('absir_prn')) || {}; } catch { return {}; } }, set(o) { try { localStorage.setItem('absir_prn', JSON.stringify(Object.assign(PRN.get(), o))); } catch { } } };
function printKitchen(tk) {
  const p = document.getElementById('print'); const mt = tk.meta;
  p.innerHTML = `<div style="text-align:center;font-size:18px"><b>🍳 ${t('kitchen')} #${tk.no}</b></div><div style="text-align:center">${new Date().toLocaleTimeString()}</div>${mt ? `<div style="text-align:center;font-size:20px;margin-top:6px"><b>${h(Common.tx(LANG, mt.type))}${mt.table ? ' · ' + t('table_l') + ' ' + h(mt.table) : ''}</b></div>${mt.address ? `<div>${h(mt.address)}</div>` : ''}` : ''}<hr>
   ${tk.lines.map(l => `<div style="font-size:18px"><b>${+l.qty} × ${h(l.name)}</b>${l.unit && l.unit !== 'حبة' ? ` <small>(${h(l.unit)})</small>` : ''}${l.note ? `<div style="font-size:15px">${h(l.note)}</div>` : ''}</div>`).join('<hr>')}`;
  if (window.PRNDEV && PRNDEV.enabled()) { const html = p.innerHTML; p.innerHTML = ''; PRNDEV.print(html, PRN.get().paper === 'th58' ? 'th58' : 'th80').then(ok => { if (!ok) { p.innerHTML = html; window.print(); } }); return; }
  window.print();
}
function showInvoiceDone(inv, tk) {
  const phone = inv.parties?.phone;
  const m = modal(`<h2 class="ok">✓ ${t('sale_done')} #${inv.invoice_no}</h2><div class="mut">${h(PP.dt(inv.invoice_date, inv.created_at))}</div><div class="total">${money(inv.total)} ${h(cur())}</div>${(inv.fxInfo || []).map(x => `<div class="mut">💱 ${tr('دفع الزبون', 'Customer paid')} <b>${x.c} ${Number(x.fx).toFixed(2)}</b> ${tr('بسعر', 'at')} ${x.rate}${x.change ? ` · ${tr('الباقي له', 'change')} ${money(x.change)} ${h(cur())}` : ''}</div>`).join('')}
   <div class="row" style="margin-top:12px"><button id="pr">🖨 ${t('print')}</button>${phone ? `<a class="auto" href="${waLink(phone, invoiceText(inv))}" target="_blank" rel="noopener"><button>${t('whatsapp')}</button></a>` : ''}${inv.id && inv.order_type === 'delivery' && bizType() !== 'delivery_company' && ['owner', 'manager', 'accountant', 'cashier'].includes(role()) ? `<button class="auto" id="dkb">🛵 ${tr('أرسل لشركة توصيل', 'Send to delivery company')}</button>` : ''}${tk && (bizType() === 'restaurant' || tk.meta) ? `<button id="kt">🍳 ${t('kitchen')}</button>` : ''}<button class="pri" id="nw">${t('new_sale')}</button></div>`);
  const dkb = m.querySelector('#dkb'); if (dkb) dkb.onclick = () => DLK.sendDialog({ source: 'invoice', source_id: inv.id, to_place: inv.address || '', lat: inv.geo_lat, lng: inv.geo_lng, name: inv.parties?.name || '', phone: inv.parties?.phone || '', goods: Number(inv.due_amount) || 0, pay_case: Number(inv.due_amount) > 0 ? 'cod' : 'prepaid' }, () => toast('✓'));
  const kt = m.querySelector('#kt'); if (kt) kt.onclick = () => printKitchen(tk);
  m.querySelector('#pr').onclick = () => printInvoice(inv); m.querySelector('#nw').onclick = () => m.remove();
  const pf = PRN.get(); if (pf.autoSale) setTimeout(() => printInvoice(inv), 400); if (pf.autoKitchen && tk && kt) setTimeout(() => printKitchen(tk), pf.autoSale ? 1800 : 400);
}
async function scanCamera(onCode) {
  if (!('BarcodeDetector' in window)) return toast(tr('المتصفح لا يدعم قراءة الباركود بالكاميرا. استخدم Chrome على الأندرويد أو قارئ الباركود', 'Camera scanning not supported in this browser'), true);
  let stream; const det = new BarcodeDetector();
  const m = modal(`<video id="vd" playsinline muted style="width:100%;border-radius:10px"></video><button id="cl" style="width:100%;margin-top:8px">${t('close')}</button>`);
  let stop = false; const done = () => { stop = true; stream?.getTracks().forEach(x => x.stop()); m.remove(); }; m.querySelector('#cl').onclick = done;
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); } catch { done(); return toast('لا يوجد إذن للكاميرا', true); }
  const vd = m.querySelector('#vd'); vd.srcObject = stream; await vd.play(); let last = '', lastT = 0;
  (async function loop() { while (!stop) { try { const r = await det.detect(vd); if (r[0]) { const c = r[0].rawValue; if (c !== last || Date.now() - lastT > 2000) { last = c; lastT = Date.now(); onCode(c); } } } catch {} await new Promise(r => setTimeout(r, 250)); } })();
}

/* ---------- الأصناف ---------- */
async function viewProducts(v) {
  await loadProducts(true); if (['owner', 'manager'].includes(role()) && !isRO()) await EX.maybeSeedCats(); await EX.loadCats();
  const canEdit = ['owner', 'manager', 'storekeeper'].includes(role()) && !isRO();
  let draw = () => {
    const s = val(v, '#ps').toLowerCase(); const cf = val(v, '#pcat'); const list = S.products.filter(p => (!cf || (cf === '_none' ? !p.category_id : p.category_id === cf)) && (!s || p.name.toLowerCase().includes(s) || p.product_units.some(u => u.barcode === s)));
    v.querySelector('#pl').innerHTML = list.map(p => `<tr><td><div style="display:flex;gap:10px;align-items:center">${p.image_path ? `<img class="pim sm" loading="lazy" src="${h(imgUrl(p.image_path))}" alt="">` : (Common.emojiFor(p.name) ? `<span class="av0">${Common.emojiFor(p.name)}</span>` : '')}<div>${h(p.name)}<br><small class="mut" dir="ltr">${h((p.product_units.find(u => u.is_base) || {}).barcode || '')}</small>${p.category_id && EX.catName(p.category_id) ? `<br><small class="tag">🗂 ${h(EX.catName(p.category_id))}</small>` : ''}</div></div></td><td class="${Number(p.qty_on_hand) <= 0 ? 'bad' : ''}">${h(stockText(p))}</td><td>${p.product_units.filter(u => u.is_active).map(u => `${h(u.unit_name)}: ${money(u.sale_price)}`).join('<br>')}</td>
      <td>${Number(p.min_qty_alert) > 0 && p.qty_on_hand <= p.min_qty_alert ? `<span class="tag bad">${t('low')}</span>` : ''}</td><td><div class="row" style="flex-wrap:nowrap"><button class="auto" data-lb="${p.id}" title="${t('labels')}" style="min-height:34px;padding:2px 10px">🏷</button>${canEdit && MX.can('products') ? `<button class="auto" data-ed="${p.id}" title="${h(tr('تعديل', 'Edit'))}" style="min-height:34px;padding:2px 10px">✏️</button>` : ''}${canEdit ? `<button class="auto" data-ct="${p.id}" title="${h(tr('الفئة', 'Category'))}" style="min-height:34px;padding:2px 10px">🗂</button>` : ''}${canEdit ? `<button class="auto" data-im="${p.id}" title="${t('img')}" style="min-height:34px;padding:2px 10px">📷</button>` : ''}${canEdit && bizType() === 'restaurant' ? `<button class="auto" data-ao="${p.id}" title="${t('addons_manage')}" style="min-height:34px;padding:2px 10px">🍔</button>` : ''}</div></td></tr>`).join('') || `<tr><td colspan="5" class="mut">${t('none')}</td></tr>`;
  };
  v.innerHTML = `<h2>${t('products')}</h2><div class="row"><input id="ps" placeholder="${t('search')}">${canEdit && MX.can('products') ? `<button class="pri auto" id="np">+ ${t('add')}</button>` : ''}${canEdit && MB.showVariants() ? `<button class="auto" id="vr">👕 ${h(tr('موديل بمقاسات/ألوان', 'Sizes & colors'))}</button><button class="auto" id="vm">📊</button>` : ''}</div>
   <div class="row" style="margin-top:8px"><select id="pcat" style="flex:1;min-width:120px"><option value="">${h(tr('كل الفئات', 'All categories'))}</option>${(S.cats || []).map(c => `<option value="${c.id}">${h(c.name)}</option>`).join('')}<option value="_none">${h(tr('بدون فئة', 'No category'))}</option></select>${canEdit ? `<button class="auto" id="cm">🗂 ${h(tr('الفئات', 'Categories'))}</button>` : ''}<button id="ex">⬇ ${t('export')}</button><button id="lm">🏷 ${t('labels_many')}</button></div>
   <div class="card tw" style="margin-top:10px"><table><tr><th>${t('name')}</th><th>${t('stock')}</th><th>${t('price')}</th><th></th><th></th></tr><tbody id="pl"></tbody></table></div>`;
  const draw0 = draw; draw = () => { draw0(); v.querySelectorAll('[data-lb]').forEach(b => b.onclick = () => labelPrint(S.products.find(x => x.id === b.dataset.lb))); v.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => productEdit(S.products.find(x => x.id === b.dataset.ed))); v.querySelectorAll('[data-im]').forEach(b => b.onclick = () => imageModal(S.products.find(x => x.id === b.dataset.im))); v.querySelectorAll('[data-ao]').forEach(b => b.onclick = () => addonsManager(S.products.find(x => x.id === b.dataset.ao))); v.querySelectorAll('[data-ct]').forEach(b => b.onclick = () => EX.pickCategory(S.products.find(x => x.id === b.dataset.ct), draw)); };
  v.querySelector('#ps').oninput = draw; v.querySelector('#pcat').onchange = draw; draw();
  const cm = v.querySelector('#cm'); if (cm) cm.onclick = () => EX.catsManager(() => viewProducts(v));
  v.querySelector('#lm').onclick = () => labelsMany();
  v.querySelector('#ex').onclick = () => downloadCSV('products', [[t('name'), t('barcode'), t('unit'), t('stock'), t('sale_price'), t('wholesale')], ...S.products.map(p => { const u = p.product_units.find(x => x.is_base) || p.product_units[0] || {}; return [p.name, u.barcode, p.base_unit, p.qty_on_hand, u.sale_price, u.wholesale_price]; })]);
  const np = v.querySelector('#np'); if (np) np.onclick = async () => { await EX.loadCats(); productForm(); };
  const vr = v.querySelector('#vr'); if (vr) { vr.onclick = () => MB.variantForm(() => viewProducts(v)); v.querySelector('#vm').onclick = () => MB.variantMatrix(); }
}
function productEdit(p) {
  if (!p) return; if (isOff()) return toast(tr('تعديل الصنف يحتاج إنترنت', 'Editing an item needs internet'), true);
  const us = p.product_units.filter(u => u.is_active || u.is_base);
  const m = modal(`<h2>✏️ ${tr('تعديل صنف', 'Edit item')}</h2><label>${t('name')}</label><input id="n" value="${h(p.name)}">
   ${us.map((u, i) => `<div class="card" style="padding:8px;margin-top:8px"><b>${h(u.unit_name)}</b>${u.is_base ? ` <small class="mut">(${tr('الوحدة الأساسية', 'base unit')})</small>` : ` <small class="mut">×${+u.factor}</small>`}
    <div class="row"><div><label>${t('sale_price')}</label><input type="number" min="0" step="any" inputmode="decimal" data-sp="${i}" value="${u.sale_price ?? ''}"></div><div><label>${t('wholesale')}</label><input type="number" min="0" step="any" inputmode="decimal" data-wp="${i}" value="${u.wholesale_price ?? ''}"></div></div>
    <label>${t('barcode')}</label><input data-bc="${i}" dir="ltr" value="${h(u.barcode || '')}"></div>`).join('')}
   <label style="margin-top:8px">${tr('تنبيه عند نقص الكمية إلى', 'Low-stock alert at')}</label><input id="ma" type="number" min="0" step="any" inputmode="decimal" value="${Number(p.min_qty_alert) || 0}">
   <label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="ac" style="width:auto;min-height:0" ${p.is_active !== false ? 'checked' : ''}> ${t('active')}</label>
   <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
  m.querySelector('#cx').onclick = () => m.remove();
  m.querySelector('#sv').onclick = async e => {
    const name = val(m, '#n').trim(); if (name.length < 1) return toast(tr('اكتب اسم الصنف', 'Enter the item name'), true);
    e.target.disabled = true;
    try {
      await rpc('update_product', { p_id: p.id, p_name: name, p_min_alert: Number(val(m, '#ma')) || 0, p_is_active: m.querySelector('#ac').checked });
      for (let i = 0; i < us.length; i++) {
        const u = us[i], sp = val(m, `[data-sp="${i}"]`), wp = val(m, `[data-wp="${i}"]`), bc = val(m, `[data-bc="${i}"]`).trim();
        await rpc('set_product_unit', { p_product: p.id, p_unit_name: u.unit_name, p_factor: u.is_base ? 1 : Number(u.factor), p_barcode: bc || null, p_sale_price: sp === '' ? 0 : Number(sp), p_wholesale_price: wp === '' ? null : Number(wp), p_active: true });
      }
      m.remove(); toast('✓'); S.products = null; viewProducts($app.querySelector('#view'));
    } catch { e.target.disabled = false; }
  };
}
function productForm() {
  const m = modal(`<h2>${t('add')} ${t('products')}</h2><label>${t('name')}</label><input id="n">
   <div class="row"><div><label>${t('base_unit')}</label>${choice('bu', UNITS, bizType() === 'produce' ? 'كيلو' : UNITS[0])}</div><div><label>🗂 ${h(tr('الفئة', 'Category'))}</label>${EX.catSelect('cat', '')}</div></div>
   <label>${t('img')}</label><input id="pim" type="file" accept="image/*">
   ${EX.barcodeBlock()}
   <div class="row"><div><label>${t('sale_price')}</label><input id="sp" type="number" step="any" min="0" inputmode="decimal"></div><div><label>${t('wholesale')}</label><input id="wp" type="number" step="any" min="0" inputmode="decimal"></div></div>
   <div class="row"><div><label>${t('open_qty')}</label><input id="oq" type="number" step="any" min="0" value="0" inputmode="decimal"></div><div><label>${t('open_cost')}</label><input id="oc" type="number" step="any" min="0" inputmode="decimal"></div><div><label>${t('min_alert_h')}</label>${choice('ma', [0, 2, 5, 10, 20, 50, 100], 5, { num: true })}</div></div>
   <label><input type="checkbox" id="te" style="width:auto;min-height:0"> ${tr('له تاريخ صلاحية (أدوية/أغذية)', 'Has expiry date')}</label>
   <div id="ex" style="display:none" class="row"><div><label>${tr('رقم الدفعة', 'Batch no.')}</label><input id="bn"></div><div><label>${tr('تاريخ الصلاحية', 'Expiry')}</label><input id="ed" type="date"></div></div>
   <h3 style="margin-top:14px">${t('extra_unit')}</h3><div class="row"><div><label>${t('unit_name')}</label>${choice('un', UNITS.slice(1), '', { none: true })}</div><div><label>${t('factor')}</label>${choice('uf', FACTORS, 12, { num: true })}</div></div>
   <div class="row"><div><label>${t('sale_price')}</label><input id="up" type="number" step="any" min="0" inputmode="decimal"></div><div><label>${t('wholesale')}</label><input id="uw" type="number" step="any" min="0" inputmode="decimal"></div></div>
   <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
  bindChoices(m);
  EX.bindBarcode(m);
  m.querySelector('#te').onchange = e => m.querySelector('#ex').style.display = e.target.checked ? '' : 'none';
  m.querySelector('#cx').onclick = () => m.remove();
  m.querySelector('#sv').onclick = async () => {
    const num = id => { const x = val(m, id); return x === '' ? null : Number(x); };
    try {
      const un = getChoice(m, 'un'), uf = Number(getChoice(m, 'uf')); const ex = un && uf >= 2;
      const res = await rpc('create_product_full', { p_name: val(m, '#n').trim(), p_base_unit: getChoice(m, 'bu') || 'حبة', p_barcode: val(m, '#bc').trim() || null, p_sale_price: num('#sp') ?? 0, p_wholesale_price: num('#wp'),
        p_min_alert: Number(getChoice(m, 'ma')) || 0, p_opening_qty: num('#oq') ?? 0, p_opening_cost: num('#oc'), p_track_expiry: m.querySelector('#te').checked, p_batch_no: val(m, '#bn').trim() || null, p_expiry_date: val(m, '#ed') || null,
        p_category: val(m, '#cat') || null, p_extra_unit: ex ? un : null, p_extra_factor: ex ? uf : null, p_extra_price: ex ? (num('#up') ?? 0) : 0, p_extra_wholesale: ex ? num('#uw') : null });
      const pid = res && res.id;
      const pf = m.querySelector('#pim').files[0]; if (pf) { if (isOff() || (res && res.id && S.offline)) toast(tr('صورة الصنف تحتاج إنترنت — أضفها لاحقاً بالتعديل', 'Product photo needs internet — add it later by editing'), 'w'); else { try { await rpc('set_product_image', { p_id: pid, p_path: await uploadProductImage(pf) }); } catch {} } }
      m.remove(); S.products = null; viewProducts($app.querySelector('#view'));
    } catch {}
  };
}

/* ---------- العملاء ---------- */
async function viewCustomers(v) {
  await loadParties(true);
  const canAdd = ['owner', 'manager', 'accountant', 'cashier'].includes(role()) && !isRO();
  const draw = () => {
    const s = val(v, '#cs').toLowerCase(); const list = S.parties.filter(p => p.is_customer && (!s || p.name.toLowerCase().includes(s) || (p.phone || '').includes(s)));
    v.querySelector('#cl').innerHTML = list.map(p => `<tr data-id="${p.party_id}" style="cursor:pointer"><td>${p.party_no}</td><td>${h(p.name)}</td><td>${h(p.phone || '')}</td><td data-v="${role() === 'cashier' && !S.ctx.is_rep ? '' : p.balance}">${role() === 'cashier' && !S.ctx.is_rep ? '' : EX.balCell('cust', p.balance)}</td></tr>`).join('') || `<tr><td colspan="4" class="mut">${t('none')}</td></tr>`;
    v.querySelectorAll('[data-id]').forEach(r => r.onclick = () => customerDetail(r.dataset.id));
  };
  v.innerHTML = `<h2>${t('customers')}</h2><div class="row"><input id="cs" placeholder="${t('search')}">${canAdd ? `<button class="pri auto" id="nc">+ ${t('add')}</button>` : ''}</div>
   ${role() !== 'cashier' ? `<div class="row" style="margin-top:8px"><button id="db">📣 ${t('debts')}</button><button id="ex">⬇ ${t('export')}</button></div>` : ''}
   <div class="card tw" style="margin-top:10px"><table><tr><th>#</th><th>${t('name')}</th><th>${t('phone')}</th><th>${t('balance')}</th></tr><tbody id="cl"></tbody></table></div>`;
  v.querySelector('#cs').oninput = draw; draw();
  const db = v.querySelector('#db'); if (db) { db.onclick = debtReminders; v.querySelector('#ex').onclick = () => downloadCSV('customers', [[t('num'), t('name'), t('phone'), t('balance'), t('credit_limit')], ...S.parties.filter(p => p.is_customer).map(p => [p.party_no, p.name, p.phone, p.balance, p.credit_limit])]); }
  const nc = v.querySelector('#nc'); if (nc) nc.onclick = () => {
    const m = modal(`<h2>${t('add')} ${t('customers')}</h2><label>${t('name')}</label><input id="n"><label>${t('phone')}</label>${Common.phoneField('ph', '', LANG, Common.defaultCC(S.ctx.tenant && S.ctx.tenant.currency_code, CFG.DEFAULT_COUNTRY_CODE))}
     ${role() !== 'cashier' ? `<label>${t('credit_limit')}</label>${choice('cl', CREDITS, 0, { num: true })}
     <label>${t('opening_q')}</label><div class="row"><button id="od0" class="pri">${t('no')}</button><button id="od1">${t('yes')}</button></div><div id="oa" style="display:none"><label>${t('opening_amt')}</label><input id="oam" type="number" min="0" step="any" inputmode="decimal"></div>` : ''}
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    bindChoices(m);
    let hasDebt = false; const tog = x => { hasDebt = x; m.querySelector('#od0')?.classList.toggle('pri', !x); m.querySelector('#od1')?.classList.toggle('pri', x); const oa = m.querySelector('#oa'); if (oa) oa.style.display = x ? '' : 'none'; };
    m.querySelector('#od0') && (m.querySelector('#od0').onclick = () => tog(false), m.querySelector('#od1').onclick = () => tog(true));
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => {
      try { await rpc('create_party', { p_name: val(m, '#n').trim(), p_phone: Common.phoneValue(m, 'ph') || null, p_is_customer: true, p_is_supplier: false, p_is_employee: false,
        p_credit_limit: Number(getChoice(m, 'cl')) || 0, p_opening: hasDebt ? Number(val(m, '#oam')) || 0 : 0, p_notes: null }); m.remove(); viewCustomers(v); } catch {}
    };
  };
}
async function customerDetail(id) {
  const p = S.parties.find(x => x.party_id === id);
  const rows = await rpc('party_statement', { p_party: id });
  p.balance = rows.length ? Number(rows[rows.length - 1].balance) : 0;
  const canMoney = ['owner', 'manager', 'accountant', 'cashier'].includes(role()) && !isRO();
  const canPortal = ['owner', 'manager', 'accountant'].includes(role()) && !isRO(); const canEdit = canPortal;
  const stText = `${S.ctx.tenant.name}\n${t('statement')} - ${p.name}\n` + rows.slice(-15).map(r => `${r.doc_date} ${r.source_type} #${r.doc_no ?? ''}: ${money(r.debit - r.credit)}`).join('\n') + `\n${EX.custBal(p.balance).txt}: ${money(EX.custBal(p.balance).amt)} ${cur()}`;
  const m = modal(`<h2>${h(p.name)}</h2><div class="total ${EX.custBal(p.balance).cls}">${money(EX.custBal(p.balance).amt)} ${h(cur())} <small class="mut" style="font-size:14px">${h(EX.custBal(p.balance).txt)}</small></div>
   <div class="row" style="margin:10px 0">${canMoney ? `<button class="pri" id="co">${t('collect')}</button>` : ''}${canMoney && role() !== 'cashier' ? `<button id="rf">↩ ${tr('إرجاع مبلغ للعميل', 'Refund customer')}</button>` : ''}<button id="ss">📤 ${PP.T('إرسال كشف', 'Send statement', 'Hantar penyata')}</button>${canPortal ? `<button id="po">${t('portal')}</button>` : ''}${canEdit ? `<button id="ed">✏️ ${t('edit')}</button>` : ''}${role() !== 'cashier' ? `<button id="pd">📄 PDF</button>` : ''}</div>
   <div class="tw"><table><tr><th>${t('date')}</th><th>${t('num')}</th><th></th><th></th><th>${t('balance')}</th></tr>${rows.slice().reverse().map(r => `<tr${PP.rowAttr(r)}><td>${r.doc_date}</td><td>${r.doc_no ?? ''}</td><td>${r.debit > 0 ? money(r.debit) : ''}</td><td class="ok">${r.credit > 0 ? money(r.credit) : ''}</td><td>${money(r.balance)}</td></tr>`).join('')}</table></div>
   <button id="cx" style="margin-top:10px">${t('close')}</button>`);
  m.querySelector('#cx').onclick = () => m.remove();
  const co = m.querySelector('#co'); if (co) co.onclick = async () => { m.remove(); await collectForm(p); };
  const rf = m.querySelector('#rf'); if (rf) rf.onclick = async () => { m.remove(); await refundForm(p); };
  const po = m.querySelector('#po'); if (po) po.onclick = () => portalForm(p);
  m.querySelector('#ss').onclick = () => PP.sendStatement(p);
  PP.bindStatementRows(m, rows);
  const pd = m.querySelector('#pd'); if (pd) pd.onclick = async () => { try { PP.showStatement(p, '', '', true); } catch {} };
  const ed = m.querySelector('#ed'); if (ed) ed.onclick = () => { m.remove(); editCustomer(p); };
}
function editCustomer(p) {
  const m = modal(`<h2>✏️ ${t('cust_edit')}</h2><label>${t('name')}</label><input id="n" value="${h(p.name)}"><label>${t('phone')}</label>${Common.phoneField('ph', p.phone || '', LANG, Common.defaultCC(S.ctx.tenant && S.ctx.tenant.currency_code, CFG.DEFAULT_COUNTRY_CODE))}
   <label>${t('credit_limit')}</label>${choice('cl', CREDITS, Number(p.credit_limit) || 0, { num: true })}
   <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="ac" style="width:auto;min-height:0" ${p.is_active !== false ? 'checked' : ''}> ${t('active')}</label>
   <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
  bindChoices(m); m.querySelector('#cx').onclick = () => m.remove();
  m.querySelector('#sv').onclick = async () => { try { await rpc('update_party', { p_id: p.party_id, p_name: val(m, '#n').trim(), p_phone: Common.phoneValue(m, 'ph') || null, p_credit_limit: Number(getChoice(m, 'cl')) || 0, p_is_active: m.querySelector('#ac').checked }); m.remove(); toast('✓ ' + t('saved')); S.parties = null; viewCustomers($app.querySelector('#view')); } catch {} };
}
async function refundForm(p) {
  await loadAccounts();
  const m = modal(`<h2>↩ ${tr('إرجاع مبلغ للعميل', 'Refund customer')}: ${h(p.name)}</h2><div class="mut" style="margin-bottom:8px">${tr('تدفع للعميل مبلغاً (مثلاً رصيده الدائن أو مرتجع). يزيد حسابه عليك بنفس المبلغ ويخرج من الصندوق/البنك المختار.', 'You pay the customer; his account increases and the cash/bank decreases.')}</div>
   <label>${t('pay_method')}</label><select id="ac">${S.accounts.map(a => `<option value="${a.id}">${h(a.name)}</option>`).join('')}</select>
   <label>${t('amount')}</label><input id="am" type="number" min="0" step="any" value="${p.balance < 0 ? -p.balance : ''}" inputmode="decimal">
   <label>${tr('ملاحظة (اختياري)', 'Note (optional)')}</label><input id="nt">
   <div class="row" style="margin-top:14px"><button class="pri" id="sv">${tr('تسجيل الإرجاع', 'Record refund')}</button><button id="cx">${t('cancel')}</button></div>`);
  m.querySelector('#cx').onclick = () => m.remove();
  m.querySelector('#sv').onclick = async () => { const am = Number(val(m, '#am')); if (!(am > 0)) return toast(tr('المبلغ يجب أن يكون أكبر من صفر', 'Amount must be greater than zero'), true);
    try { await rpc('create_payment_voucher', { p_kind: 'customer_refund', p_amount: am, p_payment_account: val(m, '#ac'), p_party: p.party_id, p_note: val(m, '#nt').trim() || null }); m.remove(); toast('✓'); S.parties = null; viewCustomers($app.querySelector('#view')); } catch (e) { if (e && /نوع السند/.test(e.message || '')) toast(tr('الميزة تحتاج تشغيل ملف 54 في قاعدة البيانات', 'Needs SQL file 54'), true); } };
}
async function collectForm(p) {
  await loadAccounts(); let path = null; const fxOn = typeof FX !== 'undefined' && FX.hasFx(); if (fxOn) await FX.load(true);
  const m = modal(`<h2>${t('collect')}: ${h(p.name)}</h2><label>${t('pay_method')}</label><select id="ac">${fxOn ? FX.opts() : S.accounts.map(a => `<option value="${a.id}" data-k="${a.kind}">${h(a.name)}</option>`).join('')}</select>
   <label>${t('amount')}</label><input id="am" type="number" min="0" step="any" value="${p.balance > 0 ? p.balance : ''}" inputmode="decimal"><div id="fh"></div>
   <div id="bk" style="display:none"><label>${t('payer')}</label><input id="pn"><label>${t('photo')}</label><input id="pf" type="file" accept="image/*" capture="environment"></div>
   <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('pay_now')}</button><button id="cx">${t('cancel')}</button></div>`);
  const chk = () => { m.querySelector('#bk').style.display = m.querySelector('#ac').selectedOptions[0].dataset.k !== 'cash' ? '' : 'none'; }; m.querySelector('#ac').onchange = chk; chk();
  m.querySelector('#pf').onchange = async e => { if (e.target.files[0]) { try { path = await uploadReceipt(e.target.files[0]); toast('✓'); } catch {} } };
  m.querySelector('#cx').onclick = () => m.remove();
  const fxh = () => { const id = val(m, '#ac'); m.querySelector('#fh').innerHTML = fxOn && FX.code(id) ? FX.hint(id, Number(val(m, '#am'))) : ''; };
  m.querySelector('#ac').addEventListener('change', () => { const id = val(m, '#ac'); if (fxOn && FX.code(id) && p.balance > 0) m.querySelector('#am').value = FX.fromBase(id, p.balance); fxh(); }); m.querySelector('#am').oninput = fxh; fxh();
  const warnC = () => { const am = Number(val(m, '#am')), bal = Number(p.balance) || 0; const w = !(fxOn && FX.code(val(m, '#ac'))) && am > 0 && am > Math.max(bal, 0) + 0.004; let el = m.querySelector('#ow'); if (!el) { el = document.createElement('div'); el.id = 'ow'; el.className = 'mut'; el.style.cssText = 'color:#b45309;font-size:13px;margin-top:6px'; m.querySelector('#am').after(el); } el.innerHTML = w ? '⚠️ ' + tr('المبلغ أكبر من المستحق على العميل (' + money(Math.max(bal, 0)) + '). الزيادة تُسجَّل رصيداً دائناً له. يمكنك المتابعة.', 'Amount is more than the customer owes (' + money(Math.max(bal, 0)) + '). The extra becomes his credit. You can still continue.') : ''; return w ? Math.max(am - Math.max(bal, 0), 0) : 0; };
  m.querySelector('#am').addEventListener('input', warnC); warnC();
  m.querySelector('#sv').onclick = async () => { if (warnC() > 0 && !confirm(tr('المبلغ أكبر من المستحق على العميل. الزيادة تصير رصيداً دائناً له. هل تتابع؟', 'Amount exceeds what the customer owes; the extra becomes his credit. Continue?'))) return; try { const a = { p_amount: Number(val(m, '#am')), p_payment_account: val(m, '#ac'), p_kind: 'customer_payment', p_party: p.party_id, p_person_name: val(m, '#pn').trim() || null, p_receipt_path: path }; if (!(a.p_amount > 0)) return toast(tr('المبلغ يجب أن يكون أكبر من صفر. لإرجاع مبلغ للعميل استخدم خيار الإرجاع/الإلغاء', 'Amount must be greater than zero'), true); if (fxOn && FX.code(a.p_payment_account)) await FX.sendDoc('create_receipt', a, a.p_payment_account, a.p_amount); else await rpc('create_receipt', a); m.remove(); toast('✓'); S.parties = null; viewCustomers($app.querySelector('#view')); } catch {} };
}
function portalForm(p) {
  const link = `${location.origin}${location.pathname.replace(/[^/]*$/, '')}portal.html#/${S.ctx.tenant.slug}/${p.party_no}`;
  const shop = S.ctx.tenant.name;
  const msg = `✨ *أهلاً بك ${p.name}* ✨\n\nيسرّ *${shop}* أن يُعلمكم بأنه قد طوّر نظامه المالي ليكون في خدمتكم؛ من أجل راحتكم وسهولة وصولكم إلى عملياتكم وكشوفاتكم المالية في أي وقت وبكل سهولة وأمان.\n\n🔗 *رابط حسابكم الخاص:*\n${link}\n\n🔐 كلمة السر: رقم جوالكم (أو الرقم السري الذي زوّدناكم به)\n\n🛒 ويمكنكم أيضاً الاطلاع على الأصناف وأسعارها وإرسال طلباتكم مباشرةً من نفس الرابط.\n\nنشكر ثقتكم الغالية 🌹\n*${shop}*\n— ${CFG.APP_TAGLINE}`;
  const m = modal(`<h2>${t('portal')}: ${h(p.name)}</h2><label>${t('portal_pw')}</label><input id="pw"><div class="row" style="margin-top:10px"><button class="pri" id="sv">${t('save')}</button></div>
   <label>${t('link')}</label><input readonly value="${h(link)}" id="lk"><div class="row" style="margin-top:8px"><button id="cp">${t('copied').replace('تم ', '')}</button>${p.phone ? `<a target="_blank" rel="noopener" href="${waLink(p.phone, msg)}"><button class="gold">💬 ${t('wa_msg_btn')}</button></a>` : ''}</div>
   <pre style="white-space:pre-wrap;font:inherit;font-size:13px;background:var(--bg);border-radius:12px;padding:10px;margin-top:10px;max-height:160px;overflow:auto">${h(msg)}</pre>
   <button id="cx" style="margin-top:10px">${t('close')}</button>`);
  m.querySelector('#cx').onclick = () => m.remove();
  m.querySelector('#cp').onclick = () => { navigator.clipboard?.writeText(link); toast(t('copied')); };
  m.querySelector('#sv').onclick = async () => { try { await rpc('set_portal_password', { p_party: p.party_id, p_password: val(m, '#pw').trim() || null }); toast('✓'); } catch {} };
}

/* ---------- الفواتير ---------- */
const invListQ = () => sb.from('sales_invoices').select('id,invoice_no,invoice_date,created_at,total,paid_amount,due_amount,status,party_id,parties(name)').order('invoice_no', { ascending: false }).limit(100);
const invDetailQ = id => sb.from('sales_invoices').select('*, parties(name,phone), sales_invoice_lines(unit_name,qty,unit_price,line_total,note, products(name)), sales_payments(amount,person_name,receipt_path, payment_accounts(name))').eq('id', id).single();
const purListQ = () => sb.from('purchase_invoices').select('id,invoice_no,invoice_date,created_at,total,due_amount,status,supplier_invoice_no,party_id,parties(name)').order('invoice_no', { ascending: false }).limit(100);
const purDetailQ = id => sb.from('purchase_invoices').select('*, parties(name), purchase_invoice_lines(unit_name,qty,unit_price,line_total, products(name))').eq('id', id).single();
async function viewInvoices(v) {
  const rows0 = await q(invListQ()); const pend = (await pendList()).filter(x => x.kind !== 'rpc' && x.inv); const rows = [...pend.slice().reverse().map(x => ({ id: 'P:' + x.ref, invoice_no: x.inv.invoice_no, invoice_date: x.inv.invoice_date, created_at: x.inv.created_at || x.at, total: x.inv.total, due_amount: x.inv.due_amount, status: 'pending', parties: x.inv.parties })), ...rows0];
  v.innerHTML = `<h2>${t('invoices')}</h2><div class="card tw"><table><tr><th>${t('num')}</th><th>${t('date')}</th><th>${t('customer')}</th><th>${t('total')}</th><th>${t('remaining')}</th><th>${t('status')}</th></tr>
   ${rows.map(r => `<tr data-id="${r.id}" style="cursor:pointer"><td>${r.invoice_no}</td><td>${r.invoice_date}<br><small class="mut">${PP.time(r.created_at)}</small></td><td>${PP.partyLink(r.party_id, r.parties?.name)}</td><td>${money(r.total)}</td><td>${Number(r.due_amount) ? money(r.due_amount) : ''}</td><td>${r.status === 'void' ? `<span class="tag bad">${t('void_s')}</span>` : (r.status === 'pending' ? `<span class="tag" style="background:#fff3cd;color:#7a5b00">⏳ ${tr('معلّقة', 'Pending')}</span>` : '')}</td></tr>`).join('') || `<tr><td colspan="6" class="mut">${t('none')}</td></tr>`}</table></div>`;
  PP.bindLinks(v);
  v.querySelectorAll('[data-id]').forEach(r => r.onclick = async () => {
    const inv = r.dataset.id.startsWith('P:') ? (pend.find(x => 'P:' + x.ref === r.dataset.id) || {}).inv : await q(invDetailQ(r.dataset.id));
    if (typeof FX !== 'undefined' && FX.hasFx() && inv && !inv.pending && navigator.onLine) { const q0 = S.quiet; S.quiet = true; try { const d = await rpc('fx_doc', { p_source: inv.id }); inv.fxInfo = (d || []).map(x => ({ c: x.code, fx: Number(x.fx), rate: Math.round(Number(x.base) / Number(x.fx) * 10000) / 10000, change: 0 })); } catch { } S.quiet = q0; }
    try { await BOSTA.load(); } catch { }
    showSaleInvoice(inv, () => viewInvoices(v));
  });
}
function showSaleInvoice(inv, onChange) {
    const canVoid = ['owner', 'manager', 'accountant'].includes(role()) && !isRO() && inv.status === 'posted' && !inv.pending;
    const m = modal(`<h2>#${inv.invoice_no} ${inv.status === 'void' ? `<span class="tag bad">${t('void_s')}</span>` : ''}</h2><div class="mut">${h(PP.dt(inv.invoice_date, inv.created_at))} ${PP.partyLink(inv.party_id, inv.parties?.name)}</div>
     <div class="tw"><table><thead><tr><th>${t('name')}</th><th>${t('qty')}</th><th>${t('price')}</th><th>${t('total')}</th></tr></thead>${inv.sales_invoice_lines.map(l => `<tr><td>${h(l.products.name)}</td><td>${+l.qty} ${h(l.unit_name)}</td><td>${money(l.unit_price)}</td><td>${money(l.line_total)}</td></tr>`).join('')}</table></div>
     <div class="total">${money(inv.total)} ${h(cur())}</div>${(inv.fxInfo || []).map(x => `<div class="mut">💱 ${tr('دفع الزبون', 'Customer paid')} <b>${x.c} ${Number(x.fx).toFixed(2)}</b> ${tr('بسعر', 'at')} ${x.rate}${x.change ? ` · ${tr('الباقي له', 'change')} ${money(x.change)} ${h(cur())}` : ''}</div>`).join('')}${(inv.sales_payments || []).map(p => `<div class="mut">${h(p.payment_accounts?.name)}: ${money(p.amount)} ${h(p.person_name || '')} ${p.receipt_path ? `<a href="#" data-img="${h(p.receipt_path)}">📎</a>` : ''}</div>`).join('')}
     <div class="row" style="margin-top:12px"><button id="pr">🖨 ${t('print')}</button>${(!inv.pending && inv.status === 'posted' && window.BOSTA && BOSTA.on) ? `<button id="bs">🚚 ${tr('شحن بوسطة', 'Ship with Bosta')}</button>` : ''}${inv.parties?.phone ? `<a class="auto" target="_blank" rel="noopener" href="${waLink(inv.parties.phone, invoiceText(inv))}"><button>${t('whatsapp')}</button></a>` : ''}${canVoid ? `<button id="vd" class="bad">${t('void')}</button>` : ''}<button id="cx">${t('close')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove(); m.querySelector('#pr').onclick = () => printInvoice(inv);
    { const bs = m.querySelector('#bs'); if (bs) bs.onclick = () => BOSTA.dialog(inv); }
    m.querySelectorAll('[data-img]').forEach(a => a.onclick = async e => { e.preventDefault(); const { data, error } = await sb.storage.from('receipts').createSignedUrl(a.dataset.img, 120); if (error) return toast(error.message, true); window.open(data.signedUrl, '_blank', 'noopener'); });
    const vd = m.querySelector('#vd'); if (vd) vd.onclick = async () => { const why = prompt(t('reason')); if (!why) return; try { await rpc('void_sale', { p_invoice: inv.id, p_reason: why }); m.remove(); S.products = null; S.parties = null; (onChange || render)(); } catch {} };
  PP.bindLinks(m);
}

/* ---------- التقارير ---------- */
async function viewReports(v) {
  const today = new Date().toISOString().slice(0, 10), m1 = today.slice(0, 8) + '01';
  v.innerHTML = `<h2>${t('reports')}</h2><div class="card"><div class="row"><div><label>${t('from')}</label><input type="date" id="f" value="${m1}"></div><div><label>${t('to')}</label><input type="date" id="to" value="${today}"></div><button class="pri auto" id="go">${t('show')}</button></div></div><div class="card"><h3>📄 ${t('docs')}</h3><div class="row">${[['party', '👤'], ['prod', '📦'], ['stock', '🏬'], ['cash', '🧑‍💼'], ['debts', '📣'], ['acc', '🏦']].map(x => `<button data-dk="${x[0]}" style="flex:1 1 180px">${x[1]} ${t('d_' + x[0])}</button>`).join('')}</div></div><div id="out"></div>`;
  v.querySelectorAll('[data-dk]').forEach(b => b.onclick = () => docModal(b.dataset.dk));
  const run = async () => {
    const f = val(v, '#f'), to = val(v, '#to'); let pl, daily, top;
    try { [pl, daily, top] = await Promise.all([rpc('report_profit_loss', { p_from: f, p_to: to }), rpc('report_sales_daily', { p_from: f, p_to: to }), rpc('report_top_products', { p_from: f, p_to: to, p_limit: 10 })]); } catch { return; }
    const sec = s => pl.filter(r => r.section === s); const one = s => sec(s)[0]?.amount ?? 0;
    const block = (s, title) => sec(s).length ? `<tr><th colspan="2">${t(title)}</th></tr>${sec(s).map(r => `<tr><td>${h(r.account_name)}</td><td>${money(r.amount)}</td></tr>`).join('')}` : '';
    let sm = {}; try { (await rpc('report_period_summary', { p_from: f, p_to: to })).forEach(r => sm[r.k] = Number(r.v)); } catch {}
    let bs = null; try { bs = await rpc('report_balance_sheet', { p_asof: to }); } catch { }
    const bsec = k => (bs || []).filter(r => r.section === k), btot = k => Number((bs || []).find(r => r.section === k)?.amount || 0);
    const brow = r => `<tr><td>${h(r.account_name)} <small class="mut" dir="ltr">${h(r.account_code)}</small></td><td style="white-space:nowrap" class="${Number(r.amount) < 0 ? 'bad' : ''}">${money(r.amount)}</td></tr>`;
    const bsCard = !bs ? '' : `<div class="card tw"><h3>🏛 ${tr('المركز المالي (الميزانية العمومية)', 'Balance sheet (financial position)')} <small class="mut">${tr('حتى', 'as of')} ${h(to)}</small></h3><table>
     <tr><th colspan="2">${tr('الأصول', 'Assets')}</th></tr>${bsec('asset').map(brow).join('') || `<tr><td class="mut" colspan="2">${t('none')}</td></tr>`}
     <tr><td><b>${tr('إجمالي الأصول', 'Total assets')}</b></td><td><b>${money(btot('total_assets'))}</b></td></tr>
     <tr><th colspan="2">${tr('الخصوم', 'Liabilities')}</th></tr>${bsec('liability').map(brow).join('') || `<tr><td class="mut" colspan="2">${t('none')}</td></tr>`}
     <tr><td><b>${tr('إجمالي الخصوم', 'Total liabilities')}</b></td><td><b>${money(btot('total_liabilities'))}</b></td></tr>
     <tr><th colspan="2">${tr('حقوق الملكية', 'Equity')}</th></tr>${bsec('equity').map(brow).join('')}${bsec('earnings').length ? `<tr><td>${tr('أرباح / خسائر الفترة الحالية', 'Current earnings / loss')}</td><td class="${btot('earnings') < 0 ? 'bad' : ''}">${money(btot('earnings'))}</td></tr>` : ''}
     <tr><td><b>${tr('إجمالي حقوق الملكية', 'Total equity')}</b></td><td><b>${money(btot('total_equity'))}</b></td></tr>
     <tr><td><b>${tr('الخصوم + حقوق الملكية', 'Liabilities + equity')}</b></td><td><b>${money(btot('total_liabilities') + btot('total_equity'))}</b></td></tr>
     <tr><td>${btot('check') === 0 ? '✅ ' + tr('الميزانية متوازنة', 'Balanced') : '⚠️ ' + tr('فرق في التوازن', 'Out of balance')}</td><td class="${btot('check') === 0 ? 'ok' : 'bad'}">${money(btot('check'))}</td></tr></table>
     <small class="mut">${tr('الأصول = الخصوم + حقوق الملكية. القيم السالبة تعني رصيداً عكسياً (مثلاً بنك مكشوف أو عميل له رصيد دائن).', 'Assets = liabilities + equity. Negative values mean a reverse balance (e.g. overdrawn bank or customer credit).')}</small></div>`;
    const L = (a, b, x, cls) => `<tr><td>${a}${b ? `<br><small class="mut">${b}</small>` : ''}</td><td class="${cls || ''}" style="white-space:nowrap">${money(x)}</td></tr>`;
    const summary = sm.sales === undefined ? '' : `<div class="card tw"><h3>📋 ${tr('ملخص الفترة', 'Period summary')}</h3><table>
     <tr><th colspan="2">${tr('المشتريات', 'Purchases')}</th></tr>${L(tr('اشترينا بقيمة', 'Bought'), '', sm.purchases)}${L(tr('دفعنا منها', 'Paid'), '', sm.purchases_paid)}${L(tr('بقي دَيناً علينا', 'Left on credit'), '', sm.purchases_due, sm.purchases_due > 0 ? 'bad' : '')}
     <tr><th colspan="2">${tr('المبيعات', 'Sales')}</th></tr>${L(tr('بعنا بقيمة', 'Sold'), '', sm.sales_gross)}${L(tr('قبضنا منها', 'Collected'), '', sm.sales_cash)}${L(tr('بقي دَيناً لنا', 'Left on credit'), '', sm.sales_credit)}
     <tr><th colspan="2">${tr('المصاريف', 'Expenses')}</th></tr>${L(tr('إجمالي المصاريف (مستحقة)', 'Total expenses (accrued)'), tr('تشمل الرواتب وغيرها حتى لو لم تُدفع بعد', 'Includes salaries etc. even if unpaid'), sm.expenses)}${L(tr('منها لم يُدفع بعد', 'Still unpaid'), '', sm.expenses_bills_due, sm.expenses_bills_due > 0 ? 'bad' : '')}
     <tr><th colspan="2">${tr('الربح (حسب الأسس المحاسبية)', 'Profit (accounting basis)')}</th></tr>${L(tr('المبيعات', 'Sales'), '', sm.sales)}${L(tr('− تكلفة البضاعة التي بعناها', '− Cost of goods sold'), tr('تكلفة ما بيع فعلاً فقط، وليس كل ما اشتريناه', 'Only what was actually sold, not everything bought'), sm.cogs)}${L(tr('= مجمل الربح', '= Gross profit'), '', sm.gross)}${L(tr('− المصاريف', '− Expenses'), '', sm.expenses)}
     <tr><td><b>${tr('= صافي الربح', '= Net profit')}</b></td><td class="${sm.net < 0 ? 'bad' : 'ok'}"><b>${money(sm.net)}</b></td></tr>
     <tr><th colspan="2">${tr('طريقة الجرد (للمطاعم وغيرها)', 'Stock-count method (restaurants etc.)')}</th></tr>${L(tr('مخزون أول الفترة', 'Opening stock'), '', sm.stock_open)}${L(tr('+ مشتريات للمخزون', '+ Purchases into stock'), '', sm.stock_purchases)}${L(tr('− مخزون آخر الفترة', '− Closing stock'), '', sm.stock_close)}${L(tr('= المواد المستهلكة', '= Materials used'), tr('يطابق التكلفة أعلاه إلا فرق الجرد والتصنيع', 'Matches cost above except stock adjustments/production'), sm.periodic_cogs)}
     <tr><th colspan="2">${tr('حركة النقد (ما دخل وخرج فعلاً)', 'Cash movement (actual in/out)')}</th></tr>${L(tr('دخل', 'In'), tr('مبيعات نقدية + تحصيل ديون', 'Cash sales + debt collections'), sm.cash_in)}${L(tr('خرج', 'Out'), tr('مشتريات + دفع للموردين + مصاريف مدفوعة', 'Purchases + supplier payments + paid expenses'), sm.cash_out)}${L(tr('الصافي النقدي', 'Net cash'), tr('قد يختلف عن الربح لأن الدين والمخزون لا يدخلان فيه', 'May differ from profit because credit and stock are not in it'), sm.cash_in - sm.cash_out, sm.cash_in - sm.cash_out < 0 ? 'bad' : 'ok')}
     <tr><th colspan="2">${tr('الذمم الحالية', 'Balances now')}</th></tr>${L(tr('لنا عند الناس', 'Owed to us'), '', sm.owed_to_us)}${L(tr('علينا للناس', 'We owe'), '', sm.we_owe, sm.we_owe > 0 ? 'bad' : '')}</table></div>`;
    v.querySelector('#out').innerHTML = `${summary}${bsCard}<div class="card tw"><table>${block('revenue', 'revenue')}${block('cogs', 'cogs')}<tr><td><b>${t('gross_profit')}</b></td><td><b>${money(one('gross_profit'))}</b></td></tr>${block('expense', 'expense')}
     <tr><td><b>${t('net_profit')}</b></td><td class="${one('net_profit') < 0 ? 'bad' : 'ok'}"><b>${money(one('net_profit'))}</b></td></tr></table></div>
     <div class="card tw"><h3>${t('sales_today').replace(/اليوم|today/, '')}</h3><table>${daily.map(d => `<tr><td>${d.day}</td><td>${d.invoices}</td><td>${money(d.total)}</td></tr>`).join('') || `<tr><td class="mut">${t('none')}</td></tr>`}</table></div>
     <div class="card tw"><h3>${t('products')}</h3><table>${top.map(d => `<tr><td>${h(d.product_name)}</td><td>${+d.qty_base} ${h(d.base_unit)}</td><td>${money(d.revenue)}</td><td class="ok">${money(d.profit)}</td></tr>`).join('') || `<tr><td class="mut">${t('none')}</td></tr>`}</table></div>`;
  };
  v.querySelector('#go').onclick = run; run();
}

/* ---------- الاشتراك والدفع (صاحب المحل) ---------- */
async function uploadProof(file) {
  const blob = await compressImage(file); const path = `${S.ctx.tenant_id}/${crypto.randomUUID()}.jpg`;
  const { error } = await sb.storage.from('payment-proofs').upload(path, blob, { contentType: 'image/jpeg' });
  if (error) { toast(error.message, true); throw error; } return path;
}
async function signedProof(path) { const { data, error } = await sb.storage.from('payment-proofs').createSignedUrl(path, 120); if (error) return toast(error.message, true); window.open(data.signedUrl, '_blank', 'noopener'); }
const stLabel = x => t('st_' + x);
async function viewBilling(v) { return AD.billing(v); }
async function viewBillingLegacy(v) {
  const [ps, reqs, plans] = await Promise.all([q(sb.from('platform_settings').select('*').eq('id', 1).single()), q(sb.from('payment_requests').select('*').order('created_at', { ascending: false }).limit(20)), q(sb.from('plans').select('*').eq('is_active', true).order('sort_no').order('price'))]);
  let planId = (plans.find(x => x.id === S.ctx.tenant.plan_id) || plans[0] || {}).id || null;
  let path = null; const sub = S.sub; const endsOn = (sub && sub.ends_on) || S.ctx.subscription_ends_on; const state = S.ctx.subscription_active === false ? t('st_expired') : (sub && sub.plan === 'trial' ? t('st_trial') : t('st_active'));
  v.innerHTML = `<h2>${t('billing')}</h2><div class="card"><div>${t('plan_state')}: <b>${state}</b> ${endsOn ? `· ${t('ends')}: ${endsOn}` : ''}</div>
   ${plans.length ? `<div class="plgrid" id="pg2">${plans.map(x => `<button class="plcard ${x.id === planId ? 'on' : ''}" data-pl="${x.id}"><b>${h(x.name)}</b><span class="plp">${money(x.price)} ${h(x.currency)}</span><small>${x.months} ${t('months_s')} · 👥 ${x.staff_quota} ${t('users_n')}${x.online_store ? ' · 🛍️' : ''}</small>${x.description ? `<small class="mut">${h(x.description)}</small>` : ''}</button>`).join('')}</div>` : `<div style="margin-top:6px">${t('price_year')}: <b>${money(ps.yearly_price)} ${h(ps.price_currency)}</b></div>`}
   ${ps.payment_instructions ? `<pre style="white-space:pre-wrap;font:inherit;background:var(--bg);border-radius:10px;padding:10px;margin-top:10px">${h(ps.payment_instructions)}</pre>` : ''}
   ${ps.contact_whatsapp ? `<a target="_blank" rel="noopener" href="${waLink(ps.contact_whatsapp, '')}"><button style="margin-top:8px">${t('contact')} (${t('whatsapp')})</button></a>` : ''}</div>
   <div class="card"><label>${t('how_pay')}</label><select id="mt"><option value="bank">${t('method_bank')}</option><option value="wallet">${t('method_wallet')}</option><option value="cash">${t('method_cash')}</option></select>
   <div class="row"><div><label>${t('amount')}</label><input id="am" type="number" step="any" min="0" value="${(plans.find(x => x.id === planId) || {}).price ?? (ps.yearly_price || '')}" inputmode="decimal"></div><div><label>${plans.length ? t('periods') : t('years_q')}</label><input id="yr" type="number" min="1" max="10" value="1"></div></div>
   <label>${t('payer')}</label><input id="pn"><label>${t('paid_to')}</label><input id="pt"><label>${t('photo')} <span id="ok"></span></label><input id="pf" type="file" accept="image/*" capture="environment"><label>${t('note')}</label><input id="nt">
   <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('send_pay')}</button><button id="lt">${t('pay_later')}</button></div></div>
   <div class="card tw"><h3>${t('history')}</h3><table>${reqs.map(r => `<tr><td>${dtm(r.created_at)}</td><td>${r.amount ? money(r.amount) : ''}</td><td>${stLabel(r.status)}</td><td>${h(r.review_note || '')}</td></tr>`).join('') || `<tr><td class="mut">${t('none')}</td></tr>`}</table></div>`;
  v.querySelector('#pf').onchange = async e => { if (e.target.files[0]) { try { path = await uploadProof(e.target.files[0]); v.querySelector('#ok').textContent = '✓'; } catch {} } };
  const recalc = () => { const pl = plans.find(x => x.id === planId); if (pl) v.querySelector('#am').value = +(pl.price * (Number(val(v, '#yr')) || 1)).toFixed(2); };
  v.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { planId = b.dataset.pl; v.querySelectorAll('[data-pl]').forEach(x => x.classList.toggle('on', x === b)); recalc(); }); v.querySelector('#yr').oninput = recalc;
  const send = async method => { try { await rpc('submit_payment', { p_plan: planId, p_method: method, p_amount: method === 'later' ? null : Number(val(v, '#am')), p_payer_name: val(v, '#pn').trim() || null, p_paid_to: val(v, '#pt').trim() || null, p_receipt_path: path, p_note: val(v, '#nt').trim() || null, p_years: Number(val(v, '#yr')) || 1 }); toast('✓'); viewBilling(v); } catch {} };
  v.querySelector('#sv').onclick = () => send(val(v, '#mt')); v.querySelector('#lt').onclick = () => send('later');
}

/* ---------- الإدارة العليا ---------- */
function tenantState(r) {
  if (r.deleted_at) return 'arch'; if (!r.is_active) return 'susp';
  const act = (r.subscriptions || []).filter(x => x.status === 'active').sort((a, b) => (a.ends_on < b.ends_on ? 1 : -1))[0];
  const today = new Date().toISOString().slice(0, 10);
  if (!act || act.ends_on < today) return 'expired'; return act.plan === 'trial' ? 'trial' : 'active';
}
async function viewAdmin(v) { return AD.render(v); }
async function viewAdminLegacy(v) {
  const SUP = S.ctx.role === 'super_admin'; S.adminTab = S.adminTab || 'subs'; if (!SUP && ['plans', 'set', 'team', 'wabot'].includes(S.adminTab)) S.adminTab = 'subs';
  const pend = await q(sb.from('payment_requests').select('id', { count: 'exact', head: false }).eq('status', 'pending'));
  v.innerHTML = `<div class="row" style="margin-bottom:10px"><button data-tab="subs" class="${S.adminTab === 'subs' ? 'pri' : ''}">${t('subs')}</button><button data-tab="pays" class="${S.adminTab === 'pays' ? 'pri' : ''}">${t('payments')} ${pend.length ? `(${pend.length})` : ''}</button><button data-tab="fb" class="${S.adminTab === 'fb' ? 'pri' : ''}">💬 ${h(tr('الملاحظات', 'Feedback'))}</button>${SUP ? `<button data-tab="wabot" class="${S.adminTab === 'wabot' ? 'pri' : ''}">🤖 ${tr('بوت واتساب', 'WA bot')}</button><button data-tab="team" class="${S.adminTab === 'team' ? 'pri' : ''}">👥 ${tr('فريق الإدارة', 'Team')}</button><button data-tab="plans" class="${S.adminTab === 'plans' ? 'pri' : ''}">${t('plans')}</button><button data-tab="set" class="${S.adminTab === 'set' ? 'pri' : ''}">${t('settings')}</button>` : ''}<button class="auto" id="lg2">${LNAME[nextLang(LANG)]}</button></div><div id="tab"></div>`;
  v.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { S.adminTab = b.dataset.tab; viewAdmin(v); });
  v.querySelector('#lg2').onclick = () => { setLang(nextLang(LANG)); render(); };
  const tab = v.querySelector('#tab');
  if (S.adminTab === 'team') return adminTeam(tab); if (S.adminTab === 'fb') return PG.adminFeedback(tab); if (S.adminTab === 'wabot') return PG.adminWaBot(tab); if (S.adminTab === 'plans') return adminPlans(tab); if (S.adminTab === 'pays') return adminPayments(tab, v); if (S.adminTab === 'set') return adminSettings(tab);
  const rows = await q(sb.from('tenants').select('id,name,slug,staff_quota,online_store_allowed,currency_code,is_active,deleted_at,phone,signup_source,created_at,subscriptions(plan,ends_on,status),profiles(full_name,role)').order('created_at', { ascending: false }));
  tab.innerHTML = `<div class="row"><button class="pri auto" id="nt">+ ${t('new_tenant')}</button></div><div class="card tw" style="margin-top:10px"><table><tr><th>${t('name')}</th><th>${t('owner_name')}</th><th>${t('status')}</th><th>${t('ends')}</th><th>${t('actions')}</th></tr>
   ${rows.map(r => { const st = tenantState(r); const end = (r.subscriptions || []).filter(s => s.status === 'active').map(s => s.ends_on).sort().pop(); const ow = (r.profiles || []).find(p => p.role === 'owner');
    return `<tr><td>${h(r.name)}<br><small class="mut">${h(r.slug)} · 👥 ${r.staff_quota}</small></td><td>${h(ow?.full_name || '')}<br><small class="mut">${h(r.phone || '')}</small></td><td><span class="tag ${st === 'active' || st === 'trial' ? 'ok' : 'bad'}">${stLabel(st)}</span></td><td>${end || ''}</td>
    <td><div class="row">${r.phone ? `<a class="auto" target="_blank" rel="noopener" href="${waLink(r.phone, '')}"><button>${t('whatsapp')}</button></a>` : ''}<button class="auto" data-rn="${r.id}">${t('renew')}</button><button class="auto" data-ap="${r.id}">📦 ${t('assign_plan')}</button><button class="auto" data-ed="${r.id}" data-end="${end || ''}">📅 ${tr('تعديل التاريخ', 'Edit date')}</button><button class="auto" data-tr="${r.id}">${t('trial_btn')}</button><button class="auto" data-en="${r.id}">${t('enter')}</button>
    <button class="auto" data-tg="${r.id}" data-on="${r.is_active}">${r.is_active ? t('suspend') : t('resume')}</button><button class="auto ${r.deleted_at ? '' : 'bad'}" data-ar="${r.id}" data-d="${r.deleted_at ? 1 : 0}">${r.deleted_at ? t('restore') : t('archive')}</button><button class="auto" data-as="${r.id}">${t('assign')}</button><button class="auto" data-sq="${r.id}" data-n="${r.staff_quota}">👥 ${t('users_quota')}</button><button class="auto ${r.online_store_allowed ? 'pri' : ''}" data-os="${r.id}" data-on="${r.online_store_allowed}">🛍️ ${t('store_on')}: ${r.online_store_allowed ? t('allowed') : t('not_allowed')}</button><button class="auto" data-us="${r.id}" data-nm="${h(r.name)}">👤 ${t('all_users')}</button></div></td></tr>`; }).join('')}</table></div>`;
  if (!SUP) tab.querySelectorAll('[data-en],[data-tg],[data-ar],[data-as],[data-sq],[data-os],[data-us],#nt').forEach(e => e.remove());
  const ntb = tab.querySelector('#nt'); if (ntb) ntb.onclick = () => newTenantForm(v);
  tab.querySelectorAll('[data-rn]').forEach(b => b.onclick = async () => { const y = prompt(t('years_q'), '1'); if (!y) return; try { await rpc('renew_subscription', { p_tenant: b.dataset.rn, p_years: Number(y) }); viewAdmin(v); } catch {} });
  tab.querySelectorAll('[data-ap]').forEach(b => b.onclick = async () => { const pls = await q(sb.from('plans').select('*').eq('is_active', true).order('sort_no').order('price')); if (!pls.length) return toast(t('no_plans'), true);
    const m = modal(`<h2>📦 ${t('assign_plan')}</h2><label>${t('choose_plan')}</label><select id="pl">${pls.map(x => `<option value="${x.id}">${h(x.name)} — ${money(x.price)} ${h(x.currency)} (${x.months} ${t('months_s')}, 👥${x.staff_quota}${x.online_store ? ', 🛍️' : ''})</option>`).join('')}</select><label>${t('periods')}</label><input id="pr" type="number" min="1" max="20" value="1">
    <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { try { await rpc('apply_plan', { p_tenant: b.dataset.ap, p_plan: val(m, '#pl'), p_periods: Number(val(m, '#pr')) || 1 }); m.remove(); toast('✓'); viewAdmin(v); } catch {} }; });
  tab.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => { const m = modal(`<h2>📅 ${tr('تعديل تاريخ انتهاء الاشتراك', 'Edit subscription end date')}</h2><label>${tr('تاريخ الانتهاء', 'End date')}</label><input id="d" type="date" value="${b.dataset.end || ''}" dir="ltr"><label>${tr('النوع', 'Type')}</label><select id="p"><option value="yearly">${tr('سنوي', 'Yearly')}</option><option value="trial">${tr('تجريبي', 'Trial')}</option></select>
    <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { const d = val(m, '#d'); if (!d) return; try { await rpc('set_subscription_end', { p_tenant: b.dataset.ed, p_ends_on: d, p_plan: val(m, '#p') }); m.remove(); toast('✓'); viewAdmin(v); } catch {} }; });
  tab.querySelectorAll('[data-tr]').forEach(b => b.onclick = async () => { const d = prompt(t('trial_days'), '14'); if (!d) return; try { await rpc('grant_trial', { p_tenant: b.dataset.tr, p_days: Number(d) }); viewAdmin(v); } catch {} });
  tab.querySelectorAll('[data-tg]').forEach(b => b.onclick = async () => { try { await rpc('set_tenant_active', { p_tenant: b.dataset.tg, p_active: b.dataset.on !== 'true' }); viewAdmin(v); } catch {} });
  tab.querySelectorAll('[data-ar]').forEach(b => b.onclick = async () => { if (b.dataset.d === '0' && !confirm(t('archive') + '? (' + (tr('البيانات تبقى محفوظة', 'data is kept')) + ')')) return; try { await rpc('archive_tenant', { p_tenant: b.dataset.ar, p_archived: b.dataset.d === '0' }); viewAdmin(v); } catch {} });
  tab.querySelectorAll('[data-os]').forEach(b => b.onclick = async () => { try { await rpc('set_online_store_allowed', { p_tenant: b.dataset.os, p_allowed: b.dataset.on !== 'true' }); viewAdmin(v); } catch {} });
  tab.querySelectorAll('[data-us]').forEach(b => b.onclick = () => adminUsers(b.dataset.us, b.dataset.nm, v));
  tab.querySelectorAll('[data-sq]').forEach(b => b.onclick = async () => { const n = prompt(t('users_quota'), b.dataset.n); if (n === null || n === '') return; try { await rpc('set_staff_quota', { p_tenant: b.dataset.sq, p_quota: Number(n) }); viewAdmin(v); } catch {} });
  tab.querySelectorAll('[data-as]').forEach(b => b.onclick = () => { const m = modal(`<h2>${t('assign')}</h2><p class="mut">${tr('أنشئ المستخدم أولاً من Supabase → Authentication → Users، ثم انسخ الـ UID هنا.', 'Create the user in Supabase → Authentication → Users first, then paste the UID here.')}</p><label>${t('user_id')}</label><input id="u" dir="ltr"><label>${t('name')}</label><input id="n">
    <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { try { await rpc('assign_user', { p_user_id: val(m, '#u').trim(), p_tenant: b.dataset.as, p_role: 'owner', p_full_name: val(m, '#n').trim() }); m.remove(); toast('✓'); viewAdmin(v); } catch {} }; });
  tab.querySelectorAll('[data-en]').forEach(b => b.onclick = () => { const m = modal(`<h2>${t('enter')}</h2><label>${t('reason')}</label><input id="r"><label>Mode</label><select id="md"><option value="write">write</option><option value="read">read</option></select>
    <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('enter')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { try { await rpc('start_support_session', { p_tenant: b.dataset.en, p_reason: val(m, '#r').trim() || 'دعم فني', p_mode: val(m, '#md'), p_minutes: 60 }); m.remove(); S.route = 'home'; await loadCtx(); } catch (e) { toast((e && e.message) || 'Error'); } }; });
}
function newTenantForm(v) {
  const m = modal(`<h2>${t('new_tenant')}</h2><label>${t('shop_name')}</label><input id="n"><label>${t('slug')}</label><input id="s" dir="ltr" placeholder="my-shop">
    <div class="row"><div><label>${t('currency')}</label><select id="c">${CURRENCIES.map(c => `<option value="${c[0]}">${c[1]} (${c[0]})</option>`).join('')}</select></div></div>
    <div class="row"><div><label>${t('btype')}</label><select id="b"><option value="supermarket">Supermarket</option><option value="pharmacy">Pharmacy</option><option value="wholesale">Wholesale</option><option value="general">General</option><option value="restaurant">Restaurant</option><option value="produce">Vegetables & spices</option><option value="factory">Factory</option><option value="online_store">Online store</option></select></div><div><label>${t('years')}</label><input id="y" type="number" value="1" min="1" max="10"></div></div>
    <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
  m.querySelector('#cx').onclick = () => m.remove();
  m.querySelector('#sv').onclick = async () => { try { await rpc('create_tenant', { p_name: val(m, '#n').trim(), p_slug: val(m, '#s').trim().toLowerCase(), p_currency: val(m, '#c').trim().toUpperCase(), p_decimals: decOf(val(m, '#c')), p_language: 'ar', p_business_type: val(m, '#b'), p_years: Number(val(m, '#y')) }); m.remove(); viewAdmin(v); } catch {} };
}
async function devMap(tenant) { try { const rows = await rpc('list_devices', tenant ? { p_tenant: tenant } : {}); const m = {}; (rows || []).forEach(r => { m[r.user_id] = r; }); return m; } catch { return {}; } }
const devTxt = d => d ? `📱 ${h(d.label || '')} · ${dtm(d.bound_at)}` : `<span class="mut">📱 ${tr('لم يُثبَّت جهاز بعد', 'No device yet')}</span>`;
async function releaseDev(uid, done) { if (!confirm(tr('تحرير الجهاز يسمح للمستخدم بالدخول من جهاز جديد (يُثبَّت أول جهاز يدخل منه). متابعة؟', 'Releasing lets the user sign in from a new device (the first device is bound). Continue?'))) return; try { await rpc('release_device', { p_user_id: uid }); toast('✓ ' + tr('تم تحرير الجهاز', 'Device released')); done && done(); } catch { } }
async function adminTeam(tab) {
  const [rows, dm] = await Promise.all([rpc('list_platform_staff'), devMap(null)]);
  tab.innerHTML = `<div class="card"><p class="mut">${tr('مساعد الإدارة يرى المحلات والدفعات ويراجعها ويجدد الاشتراكات فقط. لا يرى بيانات المحلات المالية ولا يغيّر الباقات أو الإعدادات أو المستخدمين.', 'An assistant can review payments and manage subscriptions only. No access to shops’ financial data, plans, settings or users.')}</p><button class="pri auto" id="at">+ ${tr('إضافة مساعد', 'Add assistant')}</button></div>
   ${rows.map(r => `<div class="card"><div class="row"><div style="flex:1;min-width:0"><b>${h(r.full_name)}</b> <span class="tag ${r.is_active ? 'ok' : 'bad'}">${t('role_platform_staff')}${r.is_active ? '' : ' · ✕'}</span><div class="mut" dir="ltr" style="text-align:start">${h(r.email)}</div><small>${devTxt(dm[r.user_id])}</small></div>
    <button class="auto" data-e="${r.user_id}">✏️ ${t('edit')}</button><button class="auto" data-pw="${r.user_id}">🔑</button>${dm[r.user_id] ? `<button class="auto" data-rd="${r.user_id}">📱 ${tr('تحرير الجهاز', 'Release device')}</button>` : ''}</div></div>`).join('') || `<div class="card mut">${t('none')}</div>`}`;
  tab.querySelectorAll('[data-pw]').forEach(b => b.onclick = () => resetPwForm(rows.find(x => x.user_id === b.dataset.pw)));
  tab.querySelectorAll('[data-rd]').forEach(b => b.onclick = () => releaseDev(b.dataset.rd, () => adminTeam(tab)));
  tab.querySelector('#at').onclick = () => {
    const m = modal(`<h2>${tr('إضافة مساعد', 'Add assistant')}</h2><label>${t('name')}</label><input id="n"><label>${t('login_email')}</label><input id="e" type="email" dir="ltr" autocomplete="off"><label>${t('password')}</label><input id="p" type="text" dir="ltr" autocomplete="off" placeholder="6+">
     ${MX.capKey() ? '<div id="cap"></div>' : ''}<div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove(); const cap = MX.capKey() ? MX.captcha(m) : null;
    m.querySelector('#sv').onclick = async e => {
      const name = val(m, '#n').trim(), email = val(m, '#e').trim().toLowerCase(), pw = val(m, '#p');
      if (!name || !email) return toast(tr('اكتب الاسم والبريد', 'Enter name and email'), true); if (pw.length < 6) return toast(t('pw_short'), true);
      if (cap && !cap.ok()) return;
      e.target.disabled = true;
      try {
        const tmp = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
        const { data, error } = await tmp.auth.signUp({ email, password: pw, ...MX.capOpt(cap) });
        if (error) throw new Error(/registered|exists/i.test(error.message) ? tr('هذا البريد مستخدم مسبقاً', 'This email is already used') : error.message);
        await rpc('add_platform_staff', { p_email: email, p_full_name: name });
        m.remove(); toast('✓ ' + t('user_added')); adminTeam(tab);
      } catch (err) { if (!err.code) toast(err.message, true); e.target.disabled = false; }
    };
  };
  tab.querySelectorAll('[data-e]').forEach(b => b.onclick = () => {
    const r = rows.find(x => x.user_id === b.dataset.e);
    const m = modal(`<h2>✏️ ${h(r.full_name)}</h2><label>${t('login_email')}</label><input id="em" type="email" dir="ltr" autocomplete="off" value="${h(r.email)}"><label>${t('name')}</label><input id="n" value="${h(r.full_name)}">
     <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="a" style="width:auto;min-height:0" ${r.is_active ? 'checked' : ''}> ${t('active')}</label>
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { try { await rpc('update_platform_staff', { p_user_id: r.user_id, p_full_name: val(m, '#n').trim(), p_active: m.querySelector('#a').checked }); m.remove(); toast('✓ ' + t('saved')); adminTeam(tab); } catch { } };
  });
}
async function adminPlans(tab) {
  const rows = await q(sb.from('plans').select('*').order('sort_no').order('price'));
  tab.innerHTML = `<div class="row"><button class="pri auto" id="np2">+ ${t('add_plan')}</button></div><div class="card tw" style="margin-top:10px"><table><tr><th>${t('plan_name')}</th><th>${t('plan_price')}</th><th>${t('plan_months')}</th><th>${t('plan_staff')}</th><th>🛍️</th><th></th></tr>
   ${rows.map(x => `<tr><td>${h(x.name)}${x.is_active ? '' : ` <span class="tag bad">${t('plan_hide')}</span>`}<br><small class="mut">${h(x.description || '')}</small></td><td>${money(x.price)} ${h(x.currency)}</td><td>${x.months}</td><td>${x.staff_quota}</td><td>${x.online_store ? '✓' : '—'}</td><td><button class="auto" data-pe="${x.id}">${t('edit')}</button></td></tr>`).join('') || `<tr><td colspan="6" class="mut">${t('no_plans')}</td></tr>`}</table></div>`;
  const form = x => { x = x || { name: '', price: 0, currency: 'ILS', months: 12, staff_quota: 1, online_store: false, description: '', is_active: true, sort_no: 0 };
    const m = modal(`<h2>${x.id ? t('edit') : t('add_plan')}</h2><label>${t('plan_name')}</label><input id="n" value="${h(x.name)}" placeholder="برو 5 مستخدمين + متجر">
     <div class="row"><div><label>${t('plan_price')}</label><input id="p" type="number" min="0" step="any" value="${x.price}" inputmode="decimal"></div><div><label>${t('currency')}</label><input id="c" value="${h(x.currency)}" dir="ltr"></div></div>
     <div class="row"><div><label>${t('plan_months')}</label><input id="mo" type="number" min="1" max="120" value="${x.months}"></div><div><label>${t('plan_staff')}</label><input id="q" type="number" min="0" max="1000" value="${x.staff_quota}"></div></div>
     <label><input type="checkbox" id="os" style="width:auto;min-height:0" ${x.online_store ? 'checked' : ''}> 🛍️ ${t('plan_store')}</label><label>${t('plan_desc')}</label><input id="d" value="${h(x.description || '')}">
     <label><input type="checkbox" id="ac" style="width:auto;min-height:0" ${x.is_active ? 'checked' : ''}> ${t('active')}</label>
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { try { await rpc('save_plan', { p_id: x.id || null, p_name: val(m, '#n').trim(), p_price: Number(val(m, '#p')) || 0, p_currency: val(m, '#c').trim() || 'ILS', p_months: Number(val(m, '#mo')) || 12, p_staff_quota: Number(val(m, '#q')) || 0, p_online_store: m.querySelector('#os').checked, p_description: val(m, '#d').trim() || null, p_active: m.querySelector('#ac').checked, p_sort: x.sort_no || 0 }); m.remove(); toast('✓'); adminPlans(tab); } catch {} }; };
  tab.querySelector('#np2').onclick = () => form(); tab.querySelectorAll('[data-pe]').forEach(b => b.onclick = () => form(rows.find(x => x.id === b.dataset.pe)));
}
async function adminPayments(tab, v) {
  const rows = await q(sb.from('payment_requests').select('*, tenants(name,phone)').order('created_at', { ascending: false }).limit(100));
  const order = { pending: 0, later: 1, approved: 2, rejected: 3 }; rows.sort((a, b) => order[a.status] - order[b.status]);
  tab.innerHTML = `<div class="card tw"><table><tr><th>${t('shop_name')}</th><th>${t('amount')}</th><th>${t('payer')}</th><th>${t('paid_to')}</th><th>${t('status')}</th><th></th></tr>
   ${rows.map(r => `<tr><td>${h(r.tenants?.name)}<br><small class="mut">${dtm(r.created_at)}</small></td><td>${r.amount ? money(r.amount) + ' ' + h(r.currency || '') : '—'}<br><small>${t('method_' + r.method === 'method_later' ? 'pay_later' : 'method_' + r.method)}</small></td><td>${h(r.payer_name || '')}</td><td>${h(r.paid_to || '')}<br><small class="mut">${h(r.note || '')}</small></td>
   <td><span class="tag">${stLabel(r.status)}</span><br><small class="mut">${h(r.review_note || '')}</small></td><td><div class="row">${r.receipt_path ? `<button class="auto" data-pf="${h(r.receipt_path)}">📎 ${t('receipt')}</button>` : ''}${r.status === 'pending' ? `<button class="auto pri" data-ok="${r.id}" data-y="${r.years}">${t('approve')}</button><button class="auto bad" data-no="${r.id}">${t('reject')}</button>` : ''}${r.tenants?.phone ? `<a class="auto" target="_blank" rel="noopener" href="${waLink(r.tenants.phone, '')}"><button>${t('whatsapp')}</button></a>` : ''}</div></td></tr>`).join('') || `<tr><td class="mut">${t('none_pending')}</td></tr>`}</table></div>`;
  tab.querySelectorAll('[data-pf]').forEach(b => b.onclick = () => signedProof(b.dataset.pf));
  tab.querySelectorAll('[data-ok]').forEach(b => b.onclick = async () => { const y = prompt(t('years_q'), b.dataset.y); if (!y) return; try { await rpc('review_payment', { p_id: b.dataset.ok, p_approve: true, p_years: Number(y), p_note: null }); toast('✓'); viewAdmin(v); } catch {} });
  tab.querySelectorAll('[data-no]').forEach(b => b.onclick = async () => { const n = prompt(t('reason')); if (n === null) return; try { await rpc('review_payment', { p_id: b.dataset.no, p_approve: false, p_years: null, p_note: n || null }); viewAdmin(v); } catch {} });
}
async function adminSettings(tab) {
  const ps = (await q(sb.from('platform_settings').select('*').eq('id', 1).single())) || {};
  tab.innerHTML = `<div class="card"><div class="row"><div><label>${t('trial_days')}</label><input id="td" type="number" min="0" max="365" value="${ps.trial_days}"></div><div><label>${t('price_year')}</label><input id="pr" type="number" min="0" step="any" value="${ps.yearly_price}"></div><div><label>${t('currency')}</label><input id="pc" value="${h(ps.price_currency)}" dir="ltr"></div></div>
   <label>${t('pay_instr')}</label><textarea id="pi" rows="5">${h(ps.payment_instructions)}</textarea><label>${t('wa_contact')}</label><input id="wa" value="${h(ps.contact_whatsapp)}" dir="ltr" inputmode="tel">
   <button class="pri" id="sv" style="margin-top:14px">${t('save')}</button></div>`;
  tab.querySelector('#sv').onclick = async () => { try { await rpc('set_platform_settings', { p_trial_days: Number(val(tab, '#td')), p_yearly_price: Number(val(tab, '#pr')), p_price_currency: val(tab, '#pc'), p_instructions: val(tab, '#pi'), p_whatsapp: val(tab, '#wa') }); toast('✓'); } catch {} };
}

/* ---------- الطلبات الأونلاين ---------- */
async function viewOrders(v) {
  const rows = await q(sb.from('portal_orders').select('id,order_no,status,total_est,pay_method,claimed_amount,payer_name,note,has_receipt,reject_reason,invoice_id,created_at,guest_name,guest_phone,order_type,table_no,address,geo_lat,geo_lng,delivery_fee,kitchen_status,created_by_name,kitchen_log,parties(name,phone)').order('created_at', { ascending: false }).limit(100));
  const nNew = rows.filter(r => r.status === 'new').length; if (!S.ordTab) S.ordTab = 'new';
  const shown = rows.filter(r => S.ordTab === 'hist' ? r.status !== 'new' : r.status === 'new');
  const canAct = ['owner', 'manager', 'accountant', 'cashier'].includes(role()) && !isRO();
  const tagc = x => x === 'approved' ? 'ok' : (x === 'rejected' ? 'bad' : '');
  const TT = await q(sb.from('tenants').select('portal_orders_enabled,online_store_allowed').eq('id', S.ctx.tenant_id).single());
  const storeLink = `${location.origin}${location.pathname.replace(/[^/]*$/, '')}store.html#/${S.ctx.tenant.slug}`;
  const storeMsg = `🛍️ *${S.ctx.tenant.name}*\n\nيسعدنا خدمتكم! تصفّحوا أصنافنا وأسعارنا واطلبوا مباشرةً من هنا:\n🔗 ${storeLink}\n\n— ${CFG.APP_TAGLINE}`;
  v.innerHTML = `<h2>🔔 ${t('orders')}</h2>${TT.portal_orders_enabled && TT.online_store_allowed ? `<div class="card" style="border-color:var(--gold)"><b>🛍️ ${t('store_link')}</b><input readonly dir="ltr" id="sl" value="${h(storeLink)}" style="margin-top:8px"><div class="row" style="margin-top:8px"><button id="scp">📋 ${t('copied').replace('تم ', '')}</button><a target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(storeMsg)}"><button class="gold">💬 ${t('share')}</button></a></div></div>` : ''}<div class="chips" style="margin:6px 0 10px"><button type="button" class="chip ${S.ordTab !== 'hist' ? 'on' : ''}" data-ot="new">🔔 ${tr('الطلبات الجديدة', 'New orders')} (${nNew})</button><button type="button" class="chip ${S.ordTab === 'hist' ? 'on' : ''}" data-ot="hist">🗂 ${tr('سجل الطلبات', 'Order history')} (${rows.length - nNew})</button></div>${shown.map(o => `<div class="card" style="${o.status === 'new' ? 'border-color:var(--gold)' : ''}"><div class="row"><div><b>#${o.order_no} · ${h(o.parties?.name || o.guest_name || '')}</b>${o.party_id === undefined && !o.parties ? ` <span class="tag">${t('guest')}</span> <span dir="ltr">${h(o.guest_phone === '0000000' ? '' : (o.guest_phone || ''))}</span>` : ''}<div class="mut">${dtm(o.created_at)}</div></div>
    <div class="auto"><span class="tag ${tagc(o.status)}">${t('st_' + (o.status === 'new' ? 'new' : o.status))}</span>${typeof KT !== 'undefined' && o.order_type ? KT.tag(o.kitchen_status) : ''}</div></div>${typeof KT !== 'undefined' && o.order_type ? KT.who(o) : ''}
    <div class="total" style="font-size:22px">${money(o.total_est)} ${h(cur())}</div>
    ${o.order_type ? `<div class="card" style="background:var(--bg);padding:8px;margin:6px 0"><b>${h(Common.tx(LANG, o.order_type === 'takeaway' && bizType() !== 'restaurant' ? 'instore' : o.order_type))}${o.table_no ? ' · ' + t('table_l') + ' ' + h(o.table_no) : ''}</b>${o.address ? `<br>📍 ${h(o.address)}` : ''}${o.geo_lat != null ? `<br><a target="_blank" rel="noopener" href="${Common.mapsLink(o.geo_lat, o.geo_lng)}">🗺️ ${h(Common.tx(LANG, 'open_map'))}</a>` : ''}${Number(o.delivery_fee) > 0 ? `<br>🛵 ${t('del_fee')}: ${money(o.delivery_fee)}` : ''}</div>` : ''}${o.guest_phone ? `<div class="mut" dir="ltr" style="text-align:start">📞 ${h(o.guest_name || '')} ${h(o.guest_phone)}</div>` : ''}<div class="mut">${o.pay_method === 'bank' ? `${t('pm_bank')} · ${t('claimed')}: ${money(o.claimed_amount)} ${o.payer_name ? '· ' + h(o.payer_name) : ''}` : (o.pay_method === 'cod' ? t('cod') : t('pm_later'))}${o.note ? `<br>📝 ${h(o.note)}` : ''}${o.reject_reason ? `<br>❌ ${h(o.reject_reason)}` : ''}</div>
    <div class="row" style="margin-top:10px"><button class="auto" data-view="${o.id}">👁 ${t('invoice')}</button>${o.has_receipt ? `<button class="auto" data-rc="${o.id}">📎 ${t('receipt_img')}</button>` : ''}
    ${o.order_type === 'delivery' && o.status === 'approved' && canAct && bizType() !== 'delivery_company' ? `<button class="auto" data-dk="${o.id}">🛵 ${tr('أرسل لشركة توصيل', 'Send to delivery company')}</button>` : ''}
    ${o.status === 'new' && canAct ? `<button class="auto pri" data-ok="${o.id}">${t('approve_order')}</button><button class="auto bad" data-no="${o.id}">${t('reject_order')}</button>` : ''}</div></div>`).join('') || `<div class="card mut">${S.ordTab === 'hist' ? t('no_orders') : tr('لا توجد طلبات جديدة', 'No new orders')}</div>`}`;
  v.querySelectorAll('[data-ot]').forEach(b => b.onclick = () => { S.ordTab = b.dataset.ot; viewOrders(v); });
  const byId = id => rows.find(r => r.id === id);
  v.querySelectorAll('[data-dk]').forEach(b => b.onclick = () => { const o = byId(b.dataset.dk); DLK.sendDialog({ source: 'portal_order', source_id: o.id, to_place: o.address || '', lat: o.geo_lat, lng: o.geo_lng, name: o.guest_name || o.parties?.name || '', phone: o.guest_phone || o.parties?.phone || '', goods: o.total_est, pay_case: 'cod' }, () => toast('✓')); });
  const scp = v.querySelector('#scp'); if (scp) scp.onclick = () => { navigator.clipboard?.writeText(storeLink); toast(t('copied')); };
  v.querySelectorAll('[data-view]').forEach(b => b.onclick = async () => {
    const ls = await q(sb.from('portal_order_lines').select('qty,unit_name,quoted_price,addon_ids,note,products(name)').eq('order_id', b.dataset.view).order('id'));
    const ids = [...new Set(ls.flatMap(l => l.addon_ids || []))]; let an = {}; if (ids.length) { const ad = await q(sb.from('product_addons').select('id,name,kind').in('id', ids)); ad.forEach(a => an[a.id] = (a.kind === 'remove' ? '− ' : '+ ') + a.name); }
    const noteOf = l => [(l.addon_ids || []).map(i => an[i]).filter(Boolean).join('، '), l.note].filter(Boolean).join(' | ');
    const o = byId(b.dataset.view);
    const m = modal(`<h2>${t('invoice')}</h2><div class="tw"><table><thead><tr><th>${t('name')}</th><th>${t('qty')}</th><th>${t('price')}</th><th>${t('total')}</th></tr></thead>${ls.map(l => `<tr><td>${h(l.products?.name)}${noteOf(l) ? `<br><small class="mut">${h(noteOf(l))}</small>` : ''}</td><td>${+l.qty} ${h(l.unit_name)}</td><td>${money(l.quoted_price)}</td><td>${money(l.qty * l.quoted_price)}</td></tr>`).join('')}</table></div><div class="row" style="margin-top:10px"><button id="kt">🍳 ${t('kitchen')}</button><button id="cx">${t('close')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#kt').onclick = () => printKitchen({ no: o.order_no, meta: o.order_type ? { type: o.order_type, table: o.table_no, address: o.address } : null, lines: ls.map(l => ({ qty: l.qty, name: l.products?.name, unit: l.unit_name, note: noteOf(l) })) });
  });
  v.querySelectorAll('[data-rc]').forEach(b => b.onclick = async () => {
    const img = await rpc('get_order_receipt', { p_order: b.dataset.rc });
    const m = modal(`<h2>${t('receipt_img')}</h2>${img ? `<img src="${h(img)}" style="width:100%;border-radius:12px">` : t('none')}<button id="cx" style="margin-top:10px">${t('close')}</button>`);
    m.querySelector('#cx').onclick = () => m.remove();
  });
  v.querySelectorAll('[data-no]').forEach(b => b.onclick = () => {
    const m = modal(`<h2>${t('reject_order')}</h2><label>${t('reason')}</label><input id="r" placeholder="${t('reason_ph')}"><div class="row" style="margin-top:14px"><button class="bad" id="sv">${t('reject_order')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { try { await rpc('reject_portal_order', { p_order: b.dataset.no, p_reason: val(m, '#r').trim() || null }); m.remove(); viewOrders(v); refreshOrderBadge(); } catch {} };
  });
  v.querySelectorAll('[data-ok]').forEach(b => b.onclick = async () => {
    const o = byId(b.dataset.ok); await loadAccounts();
    const BOX = 'صندوق التوصيل';
    if (o.pay_method === 'cod' && !S.accounts.find(a => a.name === BOX) && ['owner', 'manager', 'accountant'].includes(role())) { const q0 = S.quiet; S.quiet = true; try { await rpc('create_payment_account', { p_name: BOX, p_kind: 'cash' }); await loadAccounts(true); } catch { } S.quiet = q0; }
    const guest = !o.parties; const bankAcc = S.accounts.find(a => a.kind !== 'cash') || S.accounts[0]; const boxAcc = S.accounts.find(a => a.name === BOX); const cashAcc = boxAcc || S.accounts.find(a => a.kind === 'cash') || S.accounts[0];
    const amt = guest ? Number(o.total_est) : (o.pay_method === 'bank' ? Math.min(Number(o.claimed_amount) || 0, Number(o.total_est)) : 0);
    const defAcc = guest && o.pay_method === 'cod' ? cashAcc : bankAcc;
    const m = modal(`<h2>${t('approve_order')} #${o.order_no}</h2><div class="total">${money(o.total_est)} ${h(cur())}</div><div class="mut">${h(o.parties?.name || o.guest_name || '')} · ${o.pay_method === 'bank' ? t('pm_bank') : (o.pay_method === 'cod' ? t('cod') : t('pm_later'))}</div>${guest ? `<div class="warnx">${t('guest_pay_note')}</div>` : ''}
      ${o.pay_method === 'cod' ? `<div class="omsg">🛵 ${tr('الدفع عند الاستلام: المبلغ يدخل «صندوق التوصيل» مع الطيار. لما يسلّمك الفلوس حوّلها من صفحة «الصناديق» لصندوق الكاشير أو البنك.', 'Cash on delivery: the money goes to the “Delivery box”. When the courier hands it over, transfer it to your cashier box or bank from the Cash page.')}</div>` : ''}<p class="mut" style="font-size:13px">${tr('السعر النهائي يُحسب حسب أسعار اليوم. إن كان العميل حوّل المبلغ سجّله هنا، والباقي يصير دين عليه.', 'Final price uses today’s prices. Enter what the customer transferred; the rest becomes debt.')}</p>
      <label>${t('pay_method')}</label><select id="ac">${guest ? '' : `<option value="">${t('pm_later')}</option>`}${S.accounts.map(a => `<option value="${a.id}" ${amt > 0 && a.id === defAcc?.id ? 'selected' : ''}>${h(a.name)}</option>`).join('')}</select>
      <label>${t('amount')}</label><input id="am" type="number" min="0" step="any" value="${amt || ''}" inputmode="decimal">
      ${guest ? `<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="sc" style="width:auto;min-height:0"> ${t('save_cust')}</label>` : ''}
      <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('approve_order')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => {
      const ac = val(m, '#ac'), am = Number(val(m, '#am')) || 0; const pays = ac && am > 0 ? [{ payment_account_id: ac, amount: am, person_name: o.payer_name || null }] : [];
      const args = { p_order: o.id, p_payments: pays, p_force_credit: false, p_save_customer: !!(m.querySelector('#sc') && m.querySelector('#sc').checked) };
      let r = await sb.rpc('approve_portal_order', args);
      if (r.error && r.error.hint === 'CREDIT') {
        if (!(await confirmBox(t('credit_warn'), `${r.error.message}\n\n${t('sure_sell')}`, t('yes_sell')))) return;
        args.p_force_credit = true; r = await sb.rpc('approve_portal_order', args);
      }
      if (r.error) return toast(r.error.hint === 'NEED_MANAGER' ? t('need_mgr') : r.error.message, true);
      m.remove(); toast('✓ ' + t('sale_online')); S.products = null; S.parties = null; viewOrders(v); refreshOrderBadge();
    };
  });
}

/* ---------- إعدادات المحل ---------- */
async function viewSettings(v) {
  const [T, PL] = await Promise.all([q(sb.from('tenants').select('phone,allow_negative_stock,portal_orders_enabled,portal_payment_info,online_store_allowed,delivery_fee,delivery_included').eq('id', S.ctx.tenant_id).single()), rpc('get_shop_policies')]);
  const sw = (id, on, label, hint) => `<label style="display:flex;gap:10px;align-items:flex-start;margin:14px 0 4px;font-size:16px;color:var(--ink)"><input type="checkbox" id="${id}" style="width:22px;min-height:0;height:22px;flex:none;margin-top:3px" ${on ? 'checked' : ''}> <span>${label}${hint ? `<small class="mut" style="display:block;font-size:13px;font-weight:400">${hint}</small>` : ''}</span></label>`;
  const CP = [['ask', '🔔', tr('نبّهني واسأل قبل البيع', 'Warn me and ask first'), tr('إن تجاوز العميل حد الدين يظهر تنبيه وأنت تقرر: بيع أو إلغاء.', 'If a customer is over the credit limit you get a warning and decide: sell or cancel.')],
    ['block', '⛔', tr('امنع البيع الآجل فوق الحد', 'Block credit above the limit'), tr('لا يُباع بالدين لعميل تجاوز حده، ولا يستطيع أحد (حتى أنت) تجاوز ذلك من الكاشير.', 'No credit sale to a customer over the limit; nobody can override it at the till.')],
    ['allow', '✅', tr('لا تفحص الحد، بِع كما أريد', 'Do not check the limit — sell freely'), tr('يُباع بالدين دون أي تنبيه (تبقى الفاتورة مسجّلة كمتجاوزة للحد).', 'Credit sales go through with no warning (the invoice is still flagged as over the limit).')]];
  const DISC = [[100, tr('بدون حد', 'No limit')], [50, '50%'], [30, '30%'], [20, '20%'], [10, '10%'], [5, '5%'], [0, tr('ممنوع الخصم', 'No discounts')]];
  const card = (title, body) => `<div class="card"><h3 style="margin-top:0">${title}</h3>${body}</div>`;
  v.innerHTML = `<h2>⚙️ ${t('settings')}</h2><p class="mut" style="margin-top:-6px">${tr('أنت صاحب القرار: كل خيار هنا يطبَّق فوراً على محلك، ولا يستطيع أحد من الكاشير أو الموظفين تجاوزه.', 'You decide: every option here applies instantly to your shop and staff cannot bypass it.')}</p>
   ${card('📞 ' + tr('بيانات المحل والمخزون', 'Shop & stock'), `<label>${t('shop_phone')}</label>${Common.phoneField('ph', T.phone || '', LANG, Common.defaultCC(S.ctx.tenant && S.ctx.tenant.currency_code, CFG.DEFAULT_COUNTRY_CODE))}
     ${sw('an', T.allow_negative_stock, t('allow_neg'), tr('يسمح بالبيع حتى لو كمية الصنف في المخزون صفر أو أقل.', 'Allows selling even when stock is zero or less.'))}`)}
   ${['produce', 'supermarket'].includes(bizType()) ? card('⚖️ ' + tr('بيع الأصناف الموزونة', 'Selling weighed items'), `<p class="mut" style="margin:0 0 6px">${tr('عند بيع صنف بالكيلو أو الغرام، ماذا يظهر أولاً للكاشير؟ (الخيار الثاني يبقى متاحاً دائماً بضغطة)', 'When selling an item by kg or gram, what does the cashier see first? (The other option is always one tap away)')}</p>
     ${[['weight', '⚖️', tr('بالوزن', 'By weight'), tr('يكتب الكاشير الوزن (غرام أو كيلو) ويحسب النظام السعر.', 'The cashier types the weight and the system works out the price.')], ['price', '💰', tr('بالسعر', 'By price'), tr('يكتب الكاشير المبلغ الذي يطلبه الزبون ويحسب النظام الوزن.', 'The cashier types the amount the customer asks for and the system works out the weight.')]].map(c => `<label style="display:flex;gap:10px;align-items:flex-start;margin:10px 0;padding:10px 12px;border:1.5px solid var(--line);border-radius:12px;font-size:16px;color:var(--ink);cursor:pointer"><input type="radio" name="wd" value="${c[0]}" style="width:22px;min-height:0;height:22px;flex:none;margin-top:3px" ${(((S.ctx.tenant && S.ctx.tenant.weigh_default) || 'weight') === c[0]) ? 'checked' : ''}><span>${c[1]} <b>${c[2]}</b><small class="mut" style="display:block;font-size:13px;font-weight:400">${c[3]}</small></span></label>`).join('')}`) : ''}
   ${card('💳 ' + tr('البيع بالدين (حد الدين)', 'Selling on credit (credit limit)'), `<p class="mut" style="margin:0 0 6px">${tr('حد الدين لكل عميل تحدده من بطاقة العميل. اختر ماذا يحدث عند تجاوزه:', 'Each customer’s limit is set on their card. Choose what happens when it is exceeded:')}</p>
     ${CP.map(c => `<label style="display:flex;gap:10px;align-items:flex-start;margin:10px 0;padding:10px 12px;border:1.5px solid var(--line);border-radius:12px;font-size:16px;color:var(--ink);cursor:pointer"><input type="radio" name="cp" value="${c[0]}" style="width:22px;min-height:0;height:22px;flex:none;margin-top:3px" ${PL.credit_policy === c[0] ? 'checked' : ''}><span>${c[1]} <b>${c[2]}</b><small class="mut" style="display:block;font-size:13px;font-weight:400">${c[3]}</small></span></label>`).join('')}`)}
   ${card('🧑‍💼 ' + tr('صلاحيات الكاشير', 'Cashier limits'), `${sw('cpe', PL.cashier_price_edit, tr('يسمح للكاشير بتغيير سعر الصنف أثناء البيع', 'Let cashiers change an item’s price while selling'), tr('إن أُغلق، يبيع بالسعر المسجّل فقط.', 'When off, they sell at the listed price only.'))}
     <label>${tr('أعلى خصم يعطيه الكاشير على الفاتورة', 'Highest discount a cashier may give on an invoice')}</label><select id="cmd">${DISC.map(d => `<option value="${d[0]}" ${Number(PL.cashier_max_discount) === d[0] ? 'selected' : ''}>${d[1]}</option>`).join('')}</select>
     <p class="mut" style="font-size:13px;margin:6px 0 0">${tr('لإيقاف الخصم عن كاشير معيّن فقط، استخدم صلاحيات الموظف من صفحة المستخدمين.', 'To switch discounts off for one cashier only, use their permissions on the Users page.')}</p>`)}
   ${card('🧾 ' + tr('الضريبة', 'Tax / VAT'), `${sw('tx', PL.tax_enabled, tr('تفعيل الضريبة على فواتير البيع', 'Charge tax on sales invoices'))}
     <label>${tr('نسبة الضريبة %', 'Tax rate %')}</label><input id="tr" type="number" min="0" max="99" step="any" inputmode="decimal" value="${PL.tax_enabled ? +(Number(PL.tax_rate) * 100).toFixed(4) : ''}" placeholder="16">
     ${sw('ti', PL.prices_include_tax, tr('أسعاري تشمل الضريبة', 'My prices already include tax'))}`)}
   <div class="card" id="prnbox"></div>
   <div class="card" id="addrbox"></div>
   ${card('🖨️ ' + tr('الفاتورة', 'Invoice'), `<label>${tr('عنوان المحل (يظهر على الفاتورة)', 'Shop address (shown on the invoice)')}</label><input id="ad" maxlength="200" value="${h(PL.shop_address || '')}">
     <label>${tr('جملة أسفل الفاتورة', 'Invoice footer message')}</label><input id="ft" maxlength="200" value="${h(PL.invoice_footer || '')}" placeholder="${tr('شكراً لزيارتكم', 'Thank you for visiting')}">`)}
   ${card('🛍️ ' + tr('المتجر والتوصيل', 'Store & delivery'), `${T.online_store_allowed ? sw('po', T.portal_orders_enabled, t('portal_orders')) : `<div class="card" style="background:var(--bg)">🛍️ ${t('store_off')}<br><a target="_blank" rel="noopener" href="${waSupportLink()}"><button class="gold" style="margin-top:8px">💬 ${t('wa_contact')}</button></a></div>`}
     <label>${t('portal_info')}</label><textarea id="pi" rows="4">${h(T.portal_payment_info || '')}</textarea>
     <h4 style="margin:14px 0 0">🛵 ${t('delivery_set')}</h4><label>${t('del_fee')}</label><input id="df" type="number" min="0" step="any" value="${Number(T.delivery_fee) || 0}" inputmode="decimal">${sw('di', T.delivery_included, t('del_incl'))}`)}
   <button class="pri" id="sv" style="width:100%;margin:6px 0 14px">${t('save')}</button>`;
  { const pb = v.querySelector('#prnbox'), P0 = PRN.get(), rest = bizType() === 'restaurant';
    pb.innerHTML = `<h3 style="margin-top:0">🖨️ ${tr('الطابعة', 'Printer')}</h3><p class="mut" style="margin:0 0 8px">${tr('يُحفظ على هذا الجهاز فقط (كل جهاز له طابعته).', 'Saved on this device only (each device has its own printer).')}</p>
     <label>${tr('نوع الورق الافتراضي', 'Default paper')}</label><select id="pp0"><option value="ask">${tr('اسألني كل مرة', 'Ask every time')}</option><option value="a4">${tr('عادية A4', 'Normal A4')}</option><option value="th80">${tr('حرارية 80 ملم', 'Thermal 80mm')}</option><option value="th58">${tr('حرارية 58 ملم', 'Thermal 58mm')}</option></select>
     <label style="display:flex;gap:10px;align-items:center;margin:12px 0 4px"><input type="checkbox" id="pa1" style="width:22px;min-height:0;height:22px" ${P0.autoSale ? 'checked' : ''}> ${tr('اطبع الفاتورة تلقائياً بعد كل بيع', 'Print the receipt automatically after each sale')}</label>
     ${rest ? `<label style="display:flex;gap:10px;align-items:center;margin:8px 0 4px"><input type="checkbox" id="pa2" style="width:22px;min-height:0;height:22px" ${P0.autoKitchen ? 'checked' : ''}> ${tr('اطبع تذكرة المطبخ تلقائياً', 'Print the kitchen ticket automatically')}</label>` : ''}
     <details style="margin-top:10px"><summary style="cursor:pointer">${tr('الطباعة بدون سؤال عن الطابعة (Windows / Chrome)', 'Print without the printer prompt (Windows / Chrome)')}</summary><div class="mut" style="font-size:13px;margin-top:6px;line-height:1.9">${tr('المتصفح يسأل عن الطابعة دائماً لأسباب أمان. للتجاوز (بدون تحميل أي ملف):<br>1) اجعل الطابعة الحرارية هي الطابعة الافتراضية في ويندوز.<br>2) على سطح المكتب: كليك يمين ← جديد ← اختصار.<br>3) الصق السطر الذي ينسخه الزر أدناه كموقع للعنصر، سمّه «أبصر».<br>4) افتح البرنامج من هذا الاختصار دائماً، وسجّل دخولك فيه مرة واحدة (يحفظ دخولك).', 'The browser always asks which printer to use. To skip it (no file download):<br>1) make the thermal printer the Windows default.<br>2) Desktop: right-click → New → Shortcut.<br>3) Paste the line copied by the button below as the location, name it Absir.<br>4) Always open the app from this shortcut and sign in once (it keeps you signed in).')}</div><div class="row" style="margin-top:8px"><button class="auto" id="pbat">📋 ${tr('نسخ سطر الاختصار', 'Copy shortcut line')}</button></div></details>
     <div class="card" style="background:var(--bg);margin-top:12px"><b>🔌 ${tr('طابعة حرارية مباشرة (بدون نافذة طباعة)', 'Direct thermal printer (no print window)')}</b><div class="mut" id="pdst" style="margin:6px 0"></div><div class="row" style="flex-wrap:wrap;gap:8px"><button class="auto" id="pdusb">🔌 ${tr('ربط طابعة USB', 'Link USB printer')}</button><button class="auto" id="pdser">📶 ${tr('ربط بلوتوث / COM', 'Link Bluetooth / COM')}</button><button class="auto" id="pdoff">✕ ${tr('فصل', 'Unlink')}</button></div><div class="mut" style="font-size:12px;margin-top:6px">${tr('اضغط الزر، اختر طابعتك من القائمة مرة واحدة، وبعدها تطبع كل الفواتير فوراً. (يعمل على Chrome/Edge. الطابعات المتصلة بالشبكة: اجعلها الطابعة الافتراضية في ويندوز.)', 'Tap, pick your printer once, then every receipt prints instantly. (Chrome/Edge. Network printers: set as Windows default.)')}</div></div>
     <div class="row" style="margin-top:12px"><button class="auto" id="ptest">🖨 ${tr('طباعة تجريبية', 'Test print')}</button></div>`;
    const pdst = () => { pb.querySelector('#pdst').textContent = (window.PRNDEV && PRNDEV.enabled()) ? '✅ ' + tr('مربوطة: ', 'Linked: ') + PRNDEV.name() : tr('غير مربوطة', 'Not linked'); pb.querySelector('#pdusb').style.display = (window.PRNDEV && PRNDEV.hasUsb()) ? '' : 'none'; pb.querySelector('#pdser').style.display = (window.PRNDEV && PRNDEV.hasSerial()) ? '' : 'none'; };
    pdst(); const lk = fn => async () => { try { await fn(); if (!['th58', 'th80'].includes(PRN.get().paper)) PRN.set({ paper: 'th80' }); pb.querySelector('#pp0').value = PRN.get().paper; toast('✓ ' + tr('تم الربط — جرّب الطباعة التجريبية', 'Linked — try the test print')); } catch (e) { if (e && e.name !== 'NotFoundError') toast(tr('تعذّر الربط', 'Could not link'), true); } pdst(); };
    pb.querySelector('#pdusb').onclick = lk(() => PRNDEV.connectUsb()); pb.querySelector('#pdser').onclick = lk(() => PRNDEV.connectSerial()); pb.querySelector('#pdoff').onclick = () => { PRNDEV.disconnect(); pdst(); };
    pb.querySelector('#pp0').value = P0.paper || 'ask'; pb.querySelector('#pp0').onchange = e => { PRN.set({ paper: e.target.value }); toast('✓'); };
    pb.querySelector('#pa1').onchange = e => PRN.set({ autoSale: e.target.checked }); const pa2 = pb.querySelector('#pa2'); if (pa2) pa2.onchange = e => PRN.set({ autoKitchen: e.target.checked });
    pb.querySelector('#ptest').onclick = () => { const k = PRN.get().paper; PP.printTest(k && k !== 'ask' ? k : 'th80'); };
    pb.querySelector('#pbat').onclick = async () => { const line = `"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" --kiosk-printing --user-data-dir="%LOCALAPPDATA%\\AbsirPOS" --app=${location.origin}/`; try { await navigator.clipboard.writeText(line); toast('✔ ' + tr('تم نسخ السطر', 'Copied')); } catch { prompt(tr('انسخ هذا السطر', 'Copy this line'), line); } };
  }
  try { DLV.addressBox(v.querySelector('#addrbox')); } catch { }
  v.querySelector('#sv').onclick = async () => {
    const on = v.querySelector('#tx').checked, rate = Number(val(v, '#tr')) / 100;
    if (on && !(rate > 0 && rate < 1)) return toast(tr('اكتب نسبة الضريبة بين 0 و 100 (مثلاً 16)', 'Enter a tax rate between 0 and 100 (e.g. 16)'), true);
    try {
      await rpc('update_shop_settings', { p_allow_negative: v.querySelector('#an').checked, p_portal_orders: v.querySelector('#po') ? v.querySelector('#po').checked : null, p_portal_info: val(v, '#pi'), p_phone: Common.phoneValue(v, 'ph') || null });
      await rpc('set_delivery_settings', { p_fee: Number(val(v, '#df')) || 0, p_included: v.querySelector('#di').checked });
      await rpc('set_shop_policies', { p_credit_policy: (v.querySelector('input[name=cp]:checked') || {}).value || 'ask', p_cashier_price_edit: v.querySelector('#cpe').checked, p_cashier_max_discount: Number(val(v, '#cmd')), p_invoice_footer: val(v, '#ft'), p_shop_address: val(v, '#ad') });
      await rpc('set_tax_settings', { p_enabled: on, p_rate: on ? rate : 0, p_include: v.querySelector('#ti').checked });
      const wd = (v.querySelector('input[name=wd]:checked') || {}).value;
      if (wd && wd !== ((S.ctx.tenant && S.ctx.tenant.weigh_default) || 'weight')) await rpc('set_weigh_default', { p_mode: wd });
      toast('✓ ' + t('saved')); await loadCtx(); S.route = 'settings'; render();
    } catch { }
  };
  if (role() === 'owner') EX.nameCard(v);
  if (['owner', 'manager'].includes(role())) EX.logoCard(v);
  PP.settingsExtra(v);
  try { if (role() === 'owner') await BOSTA.settings(v); } catch { }
}

/* ---------- المستخدمون (صاحب المحل) ---------- */
async function viewStaff(v) {
  const [T, rows, dm, pm] = await Promise.all([q(sb.from('tenants').select('staff_quota').eq('id', S.ctx.tenant_id).single()), rpc('list_staff'), devMap(null), MX.permMap(null)]);
  const used = rows.filter(r => r.role !== 'owner' && r.is_active).length, full = used >= T.staff_quota;
  const RL = ['cashier', 'accountant', 'manager', 'storekeeper', ...(bizType() === 'restaurant' ? ['waiter'] : []), ...(!['restaurant', 'delivery_company', 'generator'].includes(bizType()) ? ['rep'] : []), 'delivery'];
  v.innerHTML = `<h2>🧑‍💼 ${t('staff')}</h2><div class="card"><div class="row"><div>${t('quota_of')}: <b>${used} / ${T.staff_quota}</b></div>
   ${full ? `<a class="auto" target="_blank" rel="noopener" href="${waLink(CFG.SUPPORT_WHATSAPP, (tr('مرحباً، أرغب بزيادة عدد المستخدمين لمحل: ', 'Hello, I would like more users for shop: ')) + S.ctx.tenant.name)}"><button class="gold">${t('ask_more')}</button></a>` : `<button class="pri auto" id="au">+ ${t('add_user')}</button>`}</div>${full ? `<div class="warnx">${t('quota_full')}</div>` : ''}</div>
   ${rows.map(r => `<div class="card"><div class="row"><div><b>${h(r.full_name)}</b> <span class="tag ${r.is_active ? 'ok' : 'bad'}">${r.role === 'owner' ? t('role_owner') : t('role_' + r.role)}${r.is_active ? '' : ' · ✕'}</span><div class="mut" dir="ltr" style="text-align:start">${h(r.email)}</div><small>${devTxt(dm[r.user_id])}</small></div>${r.role !== 'owner' ? `<button class="auto" data-e="${r.user_id}">✏️ ${t('edit')}</button><button class="auto" data-pw="${r.user_id}">🔑</button>${dm[r.user_id] ? `<button class="auto" data-rd="${r.user_id}">📱 ${tr('تحرير الجهاز', 'Release device')}</button>` : ''}` : ''}</div></div>`).join('')}`;
  v.querySelectorAll('[data-rd]').forEach(b => b.onclick = () => releaseDev(b.dataset.rd, () => viewStaff(v)));
  v.querySelectorAll('[data-pw]').forEach(b => b.onclick = () => resetPwForm(rows.find(x => x.user_id === b.dataset.pw)));
  const au = v.querySelector('#au');
  if (au) au.onclick = () => {
    const m = modal(`<h2>${t('add_user')}</h2><label>${t('name')}</label><input id="n"><label>${t('login_email')}</label><input id="e" type="email" dir="ltr" autocomplete="off"><label>${t('password')}</label><input id="p" type="text" dir="ltr" autocomplete="off" placeholder="6+">
     <label>${t('user_role')}</label><select id="r">${RL.map(x => `<option value="${x}">${t('r_' + x)}</option>`).join('')}</select>
     ${MX.capKey() ? '<div id="cap"></div>' : ''}<div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove(); const cap = MX.capKey() ? MX.captcha(m) : null;
    m.querySelector('#sv').onclick = async e => {
      const name = val(m, '#n').trim(), email = val(m, '#e').trim().toLowerCase(), pw = val(m, '#p');
      if (!name || !email) return toast(tr('اكتب الاسم والبريد', 'Enter name and email'), true); if (pw.length < 6) return toast(t('pw_short'), true);
      if (cap && !cap.ok()) return;
      e.target.disabled = true;
      try {
        const tmp = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
        const { data, error } = await tmp.auth.signUp({ email, password: pw, ...MX.capOpt(cap) });
        if (error) throw new Error(/registered|exists/i.test(error.message) ? (tr('هذا البريد مستخدم مسبقاً', 'This email is already used')) : error.message);
        await rpc('add_staff', { p_email: email, p_role: val(m, '#r'), p_full_name: name });
        m.remove(); toast('✓ ' + t('user_added')); viewStaff(v);
      } catch (err) { if (!err.code) toast(err.message, true); e.target.disabled = false; }
    };
  };
  v.querySelectorAll('[data-e]').forEach(b => b.onclick = () => {
    const r = rows.find(x => x.user_id === b.dataset.e);
    const m = modal(`<h2>✏️ ${h(r.full_name)}</h2><div class="mut" dir="ltr" style="text-align:start">${h(r.email)}</div><label>${t('name')}</label><input id="n" value="${h(r.full_name)}"><label>${t('user_role')}</label><select id="r">${RL.map(x => `<option value="${x}" ${x === r.role ? 'selected' : ''}>${t('r_' + x)}</option>`).join('')}</select>
     <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="a" style="width:auto;min-height:0" ${r.is_active ? 'checked' : ''}> ${t('active')}</label>
     ${MX.permsHtml(pm[r.user_id], r.role === 'rep')}
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { try { const em = val(m, '#em').trim().toLowerCase(); if (em && em !== String(r.email).toLowerCase()) { const { data: ed, error: ee } = await sb.functions.invoke('staff_email', { body: { user_id: r.user_id, email: em } }); let msg = ee ? null : (ed && ed.error); if (ee) { try { msg = (await ee.context.json()).error; } catch { msg = ee.message; } } if (msg) return toast(msg, true); } await rpc('update_staff', { p_user_id: r.user_id, p_role: val(m, '#r'), p_full_name: val(m, '#n').trim(), p_active: m.querySelector('#a').checked }); await rpc('set_staff_perms', { p_user_id: r.user_id, p_perms: MX.permsRead(m) }); m.remove(); toast('✓ ' + t('saved')); viewStaff(v); } catch {} };
  });
}

/* ---------- المشتريات والموردون والمصاريف ---------- */
/* ---------- التصنيع ---------- */
async function viewMake(v) {
  await loadProducts(true);
  const canVoid = ['owner', 'manager'].includes(role()) && !isRO();
  const runs = await q(sb.from('production_runs').select('id,run_no,run_date,created_at,qty,total_cost,unit_cost,status,void_reason,products(name,base_unit)').order('run_no', { ascending: false }).limit(60));
  v.innerHTML = `<h2>🏭 ${t('make')}</h2><div class="row">${isRO() ? '' : `<button class="pri auto" id="nr">+ ${t('new_run')}</button>`}<button class="auto" id="gr">📋 ${t('recipes')}</button></div>
   <h3 style="margin-top:14px">${t('runs')}</h3><div class="card tw"><table><tr><th>${t('run_no')}</th><th>${t('date')}</th><th>${t('out_product')}</th><th>${t('qty_l')}</th><th>${t('unit_cost')}</th><th>${t('total')}</th><th></th></tr>
   ${runs.map(r => `<tr><td>${r.run_no}</td><td>${r.run_date}<br><small class="mut">${PP.time(r.created_at)}</small></td><td>${h(r.products?.name || '')}</td><td>${+r.qty} ${h(r.products?.base_unit || '')}</td><td>${money(r.unit_cost)}</td><td>${money(r.total_cost)}</td><td>${r.status === 'void' ? `<span class="tag bad" title="${h(r.void_reason || '')}">${t('void_s')}</span>` : (canVoid ? `<button class="auto bad" data-vd="${r.id}" style="min-height:32px;padding:2px 10px">${t('void')}</button>` : '')}</td></tr>`).join('') || `<tr><td colspan="7" class="mut">${t('no_runs')}</td></tr>`}</table></div>`;
  v.querySelectorAll('[data-vd]').forEach(b => b.onclick = async () => { const why = prompt(t('reason')); if (!why) return; try { await rpc('void_production', { p_run: b.dataset.vd, p_reason: why }); S.products = null; toast('✓'); viewMake(v); } catch {} });
  const nr = v.querySelector('#nr'); if (nr) nr.onclick = () => runForm(v);
  v.querySelector('#gr').onclick = () => { S.route = 'recipes'; location.hash = 'recipes'; render(); };
}
async function runForm(v, pre) {
  const prods = S.products; const byName = n => prods.find(p => p.name === n.trim());
  const costs = {}; (await q(sb.from('product_costs').select('product_id,avg_cost'))).forEach(c => costs[c.product_id] = Number(c.avg_cost));
  const st = { p: null, rec: null, qty: S.lastMake?.qty || '' };
  const m = modal(`<div id="mf"></div>`); const box = m.querySelector('.box'); box.style.maxWidth = '720px';
  const loadRec = async () => {
    st.rec = null; if (!st.p) return;
    const r = await q(sb.from('recipes').select('id,output_qty,recipe_items(product_id,qty)').eq('product_id', st.p.id).eq('is_active', true).maybeSingle());
    st.rec = r;
  };
  const draw = () => {
    const mf = box.querySelector('#mf');
    const f = st.rec && Number(st.qty) > 0 ? Number(st.qty) / Number(st.rec.output_qty) : 0;
    let cost = 0, short = false;
    const rows = st.rec ? st.rec.recipe_items.map(it => { const p = prods.find(x => x.id === it.product_id); const need = round(it.qty * f, 4); const have = Number(p?.qty_on_hand || 0); const bad = f > 0 && need > have + 1e-9; if (bad) short = true; cost += need * (costs[it.product_id] || 0);
      return `<tr><td>${h(p?.name || '?')}</td><td>${f ? need : ''} ${h(p?.base_unit || '')}</td><td class="${bad ? 'bad' : ''}">${+have}${bad ? ' ⚠ ' + t('short_') : ''}</td></tr>`; }).join('') : '';
    mf.innerHTML = `<h2>🏭 ${t('new_run')}</h2><label>${t('out_product')}</label><input id="pk" list="pl3" autocomplete="off" value="${h(st.p?.name || '')}" placeholder="🔎"><datalist id="pl3">${prods.map(p => `<option value="${h(p.name)}">`).join('')}</datalist>
     ${st.p && !st.rec ? `<div class="warnx" style="margin-top:8px">${t('no_recipe')}</div><button class="pri" id="mr" style="margin-top:8px">${t('recipe')}</button>` : ''}
     ${st.rec ? `<label>${t('produce_qty')} (${h(st.p.base_unit)})</label><input id="q" type="number" inputmode="decimal" min="0" step="any" value="${h(st.qty)}">
      <div class="tw" style="margin-top:8px"><table><tr><th>${t('ingredients')}</th><th>${t('need')}</th><th>${t('avail')}</th></tr>${rows}</table></div>
      <div class="mut" style="margin-top:6px">${t('est_cost')}: <b>${f ? money(cost) : '—'}</b> ${h(cur())}${f ? ` · ${t('unit_cost')}: <b>${money(cost / Number(st.qty))}</b>` : ''}</div>
      <label>${t('date')}</label><input id="dt" type="date" value="${new Date().toLocaleDateString('en-CA')}"><label>${t('notes')}</label><input id="nt" maxlength="200">` : ''}
     <div class="row" style="margin-top:14px">${st.rec ? `<button class="pri" id="go" ${!f ? 'disabled' : ''}>${t('do_produce')}</button><button id="er">${t('edit_recipe')}</button>` : ''}<button id="cx">${t('cancel')}</button></div>`;
    mf.querySelector('#cx').onclick = () => m.remove();
    mf.querySelector('#pk').onchange = async e => { st.p = byName(e.target.value) || null; await loadRec(); draw(); };
    const mr = mf.querySelector('#mr'); if (mr) mr.onclick = () => recipeForm(st.p, null, async () => { await loadRec(); draw(); });
    const er = mf.querySelector('#er'); if (er) er.onclick = () => recipeForm(st.p, st.rec, async () => { await loadRec(); draw(); });
    const qi = mf.querySelector('#q'); if (qi) { qi.oninput = () => { st.qty = qi.value; const pos = qi.selectionStart; draw(); const n = box.querySelector('#q'); n.focus(); try { n.setSelectionRange(pos, pos); } catch {} }; }
    const go = mf.querySelector('#go'); if (go) go.onclick = async () => { go.disabled = true; try { await rpc('produce', { p_product: st.p.id, p_qty: Number(st.qty), p_date: val(mf, '#dt') || null, p_notes: val(mf, '#nt').trim() || null }); S.lastMake = { qty: st.qty }; S.products = null; m.remove(); toast('✓ ' + t('produced')); if (S.route === 'make') viewMake(v); else { S.route = 'make'; location.hash = 'make'; render(); } } catch { go.disabled = false; } };
  };
  if (pre) { st.p = prods.find(x => x.id === pre) || null; await loadRec(); }
  draw();
}
function recipeForm(p, rec, done) {
  const prods = S.products.filter(x => x.id !== p.id);
  const st = { out: rec ? Number(rec.output_qty) : 1, items: rec ? rec.recipe_items.map(i => ({ id: i.product_id, qty: Number(i.qty) })) : [{ id: '', qty: '' }] };
  const m = modal(`<div id="rf"></div>`); const box = m.querySelector('.box'); box.style.maxWidth = '620px';
  const draw = () => {
    const rf = box.querySelector('#rf');
    rf.innerHTML = `<h2>${t('recipe')}: ${h(p.name)}</h2><div class="mut">${t('recipe_q')} <input id="oq" type="number" step="any" min="0" value="${st.out}" style="width:90px;display:inline-block"> ${h(p.base_unit)} — ${t('recipe_of')}</div>
     ${st.items.map((it, i) => `<div class="row" style="flex-wrap:nowrap;margin-top:6px"><input data-i="${i}" class="ing" list="pl4" placeholder="🔎 ${t('ingredients')}" value="${h(prods.find(x => x.id === it.id)?.name || '')}"><input data-q="${i}" type="number" step="any" min="0" inputmode="decimal" value="${it.qty}" style="width:100px"><span class="mut" style="white-space:nowrap">${h(prods.find(x => x.id === it.id)?.base_unit || '')}</span><button class="auto" data-rm="${i}">✕</button></div>`).join('')}
     <datalist id="pl4">${prods.map(x => `<option value="${h(x.name)}">`).join('')}</datalist>
     <div class="row" style="margin-top:8px"><button id="ad" class="auto">${t('add_ing')}</button><button id="nrm" class="auto">＋ ${tr('مادة خام جديدة', 'New raw material')}</button></div>
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`;
    rf.querySelector('#oq').oninput = e => st.out = e.target.value;
    rf.querySelectorAll('[data-i]').forEach(i => i.onchange = () => { const x = prods.find(y => y.name === i.value.trim()); st.items[+i.dataset.i].id = x ? x.id : ''; draw(); });
    rf.querySelectorAll('[data-q]').forEach(i => i.oninput = () => st.items[+i.dataset.q].qty = i.value);
    rf.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { st.items.splice(+b.dataset.rm, 1); if (!st.items.length) st.items.push({ id: '', qty: '' }); draw(); });
    rf.querySelector('#ad').onclick = () => { st.items.push({ id: '', qty: '' }); draw(); };
    rf.querySelector('#nrm').onclick = () => PP.quickProduct(np => { prods.push(np); const e = st.items.find(i => !i.id); if (e) e.id = np.id; else st.items.push({ id: np.id, qty: '' }); draw(); });
    rf.querySelector('#cx').onclick = () => m.remove();
    rf.querySelector('#sv').onclick = async () => {
      const items = st.items.filter(i => i.id && Number(i.qty) > 0).map(i => ({ product_id: i.id, qty: Number(i.qty) }));
      if (!items.length) return toast(t('pick_one'), true);
      try { await rpc('save_recipe', { p_product: p.id, p_output_qty: Number(st.out), p_items: items }); m.remove(); toast('✓ ' + t('saved')); await done(); } catch {}
    };
  };
  draw();
}
async function viewBuy(v) {
  const canMoney = ['owner', 'manager', 'accountant'].includes(role());
  S.buyTab = canMoney ? (S.buyTab || 'inv') : 'inv';
  v.innerHTML = `<h2>🚚 ${t('buy')}</h2>${canMoney ? `<div class="row" style="margin-bottom:10px">${['inv', 'sup', 'emp', 'cre', 'exp'].map(x => `<button data-bt="${x}" class="auto ${S.buyTab === x ? 'pri' : ''}">${x === 'emp' ? PP.T('الموظفون', 'Employees', 'Pekerja') : x === 'cre' ? PP.T('دائنو المصاريف', 'Expense creditors', 'Pemiutang perbelanjaan') : t('tab_' + x)}</button>`).join('')}</div>` : ''}<div id="bt"></div>`;
  v.querySelectorAll('[data-bt]').forEach(b => b.onclick = () => { S.buyTab = b.dataset.bt; viewBuy(v); });
  const el = v.querySelector('#bt');
  if (['sup', 'emp', 'cre'].includes(S.buyTab)) return PP.buyPeople(el, v, S.buyTab); if (S.buyTab === 'exp') return buyExpenses(el, v); return buyInvoices(el, v);
}
async function buyInvoices(el, v) {
  const rows = await q(purListQ());
  const canVoid = ['owner', 'manager', 'accountant'].includes(role()) && !isRO();
  el.innerHTML = `${isRO() ? '' : `<button class="pri" id="np">+ ${t('new_purchase')}</button>`}<div class="card tw" style="margin-top:10px"><table><tr><th>${t('num')}</th><th>${t('date')}</th><th>${t('supplier')}</th><th>${t('total')}</th><th>${t('remaining')}</th><th></th></tr>
   ${rows.map(r => `<tr data-id="${r.id}" style="cursor:pointer"><td>${r.invoice_no}</td><td>${r.invoice_date}<br><small class="mut">${PP.time(r.created_at)}</small></td><td>${PP.partyLink(r.party_id, r.parties?.name)}</td><td>${money(r.total)}</td><td>${Number(r.due_amount) ? money(r.due_amount) : ''}</td><td>${r.status === 'void' ? `<span class="tag bad">${t('void_s')}</span>` : ''}</td></tr>`).join('') || `<tr><td colspan="6" class="mut">${t('none')}</td></tr>`}</table></div>`;
  const np = el.querySelector('#np'); if (np) np.onclick = () => purchaseForm(v);
  PP.bindLinks(el);
  el.querySelectorAll('[data-id]').forEach(r => r.onclick = async () => showPurchaseInvoice(await q(purDetailQ(r.dataset.id)), () => viewBuy(v)));
}
function showPurchaseInvoice(inv, onChange) {
  const canVoid = ['owner', 'manager', 'accountant'].includes(role()) && !isRO();
    const m = modal(`<h2>#${inv.invoice_no} ${inv.status === 'void' ? `<span class="tag bad">${t('void_s')}</span>` : ''}</h2><div class="mut">${h(PP.dt(inv.invoice_date, inv.created_at))} · ${PP.partyLink(inv.party_id, inv.parties?.name)} ${inv.supplier_invoice_no ? '· ' + h(inv.supplier_invoice_no) : ''}</div>
     <div class="tw"><table><thead><tr><th>${t('name')}</th><th>${t('qty')}</th><th>${t('price')}</th><th>${t('total')}</th></tr></thead>${inv.purchase_invoice_lines.map(l => `<tr><td>${h(l.products?.name)}</td><td>${+l.qty} ${h(l.unit_name)}</td><td>${money(l.unit_price)}</td><td>${money(l.line_total)}</td></tr>`).join('')}</table></div>
     <div class="total">${money(inv.total)} ${h(cur())}</div><div class="mut">${t('paid')}: ${money(inv.paid_amount)} · ${t('remaining')}: ${money(inv.due_amount)}</div>
     <div class="row" style="margin-top:12px">${canVoid && inv.status === 'posted' ? `<button id="vd" class="bad">${t('void')}</button>` : ''}<button id="cx">${t('close')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    const vd = m.querySelector('#vd'); if (vd) vd.onclick = async () => { const why = prompt(t('reason')); if (!why) return; try { await rpc('void_purchase', { p_invoice: inv.id, p_reason: why }); m.remove(); S.products = null; S.parties = null; (onChange || render)(); } catch {} };
  PP.bindLinks(m);
}
async function purchaseForm(v) {
  await Promise.all([loadProducts(true), loadParties(true), ['owner', 'manager', 'accountant'].includes(role()) ? loadAccounts() : null]);
  const sups = S.parties; const canPay = ['owner', 'manager', 'accountant'].includes(role());
  const st = { lines: [], pay: { account: S.accounts[0]?.id || '', amount: '' }, payDirty: false };
  const m = modal(`<div id="pf"></div>`); const box = m.querySelector('.box'); box.style.maxWidth = '760px';
  const total = () => { const sub = round(st.lines.reduce((a, l) => a + round(l.qty * l.cost), 0)); const d = Math.min(Math.max(Number(st.disc) || 0, 0), sub); const { rate, incl } = taxInfo(); const after = sub - d; return round(rate > 0 && !incl ? after + after * rate : after); };
  const draw = () => {
    const T = total(); if (!st.payDirty && canPay) st.pay.amount = T || ''; const rem = round(T - (Number(st.pay.amount) || 0));
    const pf = box.querySelector('#pf');
    pf.innerHTML = `<h2>${t('new_purchase')}</h2>
     <div class="row"><div><label>${t('supplier')}</label><select id="su"><option value="">—</option>${sups.map(p => `<option value="${p.party_id}" ${p.party_id === st.sup ? 'selected' : ''}>${h(p.name)}${p.is_supplier ? '' : ' (' + (p.is_creditor ? tr('دائن', 'Creditor') : p.is_employee ? tr('موظف', 'Employee') : tr('زبون', 'Customer')) + ')'}</option>`).join('')}</select></div><div><label>${t('sup_inv_no')}</label><input id="sn" value="${h(st.sno || '')}"></div></div>
     <label>${t('pick_prod')}</label><input id="pk" list="pl" placeholder="🔎" autocomplete="off"><datalist id="pl">${S.products.map(p => `<option value="${h(p.name)}"></option>`).join('')}</datalist>
     ${st.lines.map((l, i) => `<div class="cl"><div class="row" style="flex-wrap:nowrap"><b style="flex:1">${h(l.p.name)}</b><button data-rm="${i}" class="bad auto" style="min-height:34px;padding:2px 10px">✕</button></div>
       <div class="row" style="flex-wrap:nowrap;margin-top:6px;align-items:flex-end;gap:6px"><div style="flex:1.2;min-width:0"><small class="mut fl">${t('unit')}</small><select data-u="${i}">${l.p.product_units.filter(u => u.is_active).map(u => `<option value="${u.id}" ${u.id === l.u.id ? 'selected' : ''}>${h(u.unit_name)}</option>`).join('')}</select></div>
       <div style="flex:1;min-width:0"><small class="mut fl">${t('qty')}</small><input type="number" min="0" step="any" value="${l.qty}" data-q="${i}" placeholder="${t('qty')}" inputmode="decimal" style="min-width:0;width:100%"></div><div style="flex:1;min-width:0"><small class="mut fl">${t('cost')}</small><input type="number" min="0" step="any" value="${l.cost}" data-c="${i}" placeholder="${t('cost')}" inputmode="decimal" style="min-width:0;width:100%"></div>
       <div style="flex:1;min-width:0;text-align:center"><small class="mut fl">${t('total')}</small><b style="display:block;line-height:40px">${money((Number(l.qty) || 0) * (Number(l.cost) || 0))}</b></div></div>
       ${l.p.track_expiry ? `<div class="row" style="margin-top:6px"><input data-b="${i}" value="${h(l.batch || '')}" placeholder="${t('batch')}"><input type="date" data-e="${i}" value="${l.exp || ''}"></div>` : ''}</div>`).join('') || `<p class="mut">${t('cart_empty')}</p>`}
     <div class="row"><div><label>${t('discount')}</label><input id="ds" type="number" min="0" step="any" value="${st.disc || ''}" inputmode="decimal"></div></div>
     <div class="total">${money(T)} ${h(cur())}</div>
     ${canPay ? `<div class="row"><div><label>${t('pay_method')}</label><select id="pa">${S.accounts.map(a => `<option value="${a.id}" ${a.id === st.pay.account ? 'selected' : ''}>${h(a.name)}</option>`).join('')}</select></div><div><label>${t('paid_now')}</label><input id="pm" type="number" min="0" step="any" value="${st.pay.amount}" inputmode="decimal"></div></div>
     ${rem > 0 ? `<p class="bad">${t('due_sup')}: ${money(rem)}</p>` : ''}${rem < 0 ? `<p class="bad">${t('paid')} > ${t('total')}</p>` : ''}` : ''}
     <div class="row" style="margin-top:14px"><button class="pri" id="sv" ${st.busy ? 'disabled' : ''}>${t('save')}</button><button id="cx">${t('cancel')}</button></div>`;
    const g = sel => pf.querySelector(sel);
    g('#su').onchange = e => { st.sup = e.target.value; }; g('#sn').onchange = e => { st.sno = e.target.value; };
    g('#pk').onchange = e => { const p = S.products.find(x => x.name === e.target.value); if (!p) return; const u = p.product_units.find(x => x.is_base) || p.product_units[0]; st.lines.push({ p, u, qty: 1, cost: '' }); st.payDirty = false; draw(); };
    pf.querySelectorAll('[data-u]').forEach(e => e.onchange = () => { const l = st.lines[+e.dataset.u]; l.u = l.p.product_units.find(x => x.id === e.value); draw(); });
    pf.querySelectorAll('[data-q]').forEach(e => e.onchange = () => { st.lines[+e.dataset.q].qty = Number(e.value) || 0; st.payDirty = false; draw(); });
    pf.querySelectorAll('[data-c]').forEach(e => e.onchange = () => { st.lines[+e.dataset.c].cost = e.value === '' ? '' : Number(e.value); st.payDirty = false; draw(); });
    pf.querySelectorAll('[data-b]').forEach(e => e.onchange = () => { st.lines[+e.dataset.b].batch = e.value; });
    pf.querySelectorAll('[data-e]').forEach(e => e.onchange = () => { st.lines[+e.dataset.e].exp = e.value; });
    pf.querySelectorAll('[data-rm]').forEach(e => e.onclick = () => { st.lines.splice(+e.dataset.rm, 1); st.payDirty = false; draw(); });
    g('#ds').onchange = e => { st.disc = Number(e.target.value) || 0; st.payDirty = false; draw(); };
    if (canPay) { g('#pa').onchange = e => { st.pay.account = e.target.value; }; g('#pm').onchange = e => { st.pay.amount = e.target.value; st.payDirty = true; draw(); }; }
    g('#cx').onclick = () => m.remove();
    g('#sv').onclick = async () => {
      if (!st.lines.length) return toast(t('cart_empty'), true);
      if (st.lines.some(l => !(l.qty > 0) || l.cost === '' || l.cost == null)) return toast(tr('اكتب الكمية وسعر الشراء لكل صنف', 'Enter qty and cost for every item'), true);
      st.busy = true; draw();
      try {
        const pays = canPay && Number(st.pay.amount) > 0 ? [{ payment_account_id: st.pay.account, amount: Number(st.pay.amount) }] : [];
        await rpc('create_purchase', { p_party: st.sup || null, p_lines: st.lines.map(l => ({ product_id: l.p.id, unit_id: l.u.id, qty: l.qty, unit_price: l.cost, batch_no: l.batch || null, expiry_date: l.exp || null })), p_payments: pays, p_discount: st.disc || 0, p_supplier_invoice_no: st.sno || null });
        m.remove(); toast('✓'); S.products = null; S.parties = null; viewBuy(v);
      } catch { st.busy = false; draw(); }
    };
  };
  draw();
}
async function buySuppliers(el, v) {
  await loadParties(true); const canPay = !isRO();
  const draw = () => {
    const list = S.parties.filter(p => p.is_supplier);
    el.querySelector('#sl').innerHTML = list.map(p => `<tr data-id="${p.party_id}" style="cursor:pointer"><td>${h(p.name)}</td><td>${h(p.phone || '')}</td><td data-v="${p.balance}">${EX.balCell('sup', p.balance)}</td></tr>`).join('') || `<tr><td colspan="3" class="mut">${t('none')}</td></tr>`;
    el.querySelectorAll('[data-id]').forEach(r => r.onclick = () => supplierDetail(r.dataset.id, v));
  };
  el.innerHTML = `${canPay ? `<button class="pri" id="ns">+ ${t('add_sup')}</button>` : ''}<div class="card tw" style="margin-top:10px"><table><tr><th>${t('name')}</th><th>${t('phone')}</th><th>${t('we_owe')}</th></tr><tbody id="sl"></tbody></table></div>`;
  draw();
  const ns = el.querySelector('#ns'); if (ns) ns.onclick = () => {
    const m = modal(`<h2>${t('add_sup')}</h2><label>${t('name')}</label><input id="n"><label>${t('phone')}</label>${Common.phoneField('ph', '', LANG, Common.defaultCC(S.ctx.tenant && S.ctx.tenant.currency_code, CFG.DEFAULT_COUNTRY_CODE))}<label>${t('sup_prev')}</label><input id="op" type="number" min="0" step="any" placeholder="0" inputmode="decimal">
     <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { try { await rpc('create_party', { p_name: val(m, '#n').trim(), p_phone: Common.phoneValue(m, 'ph') || null, p_is_customer: false, p_is_supplier: true, p_is_employee: false, p_credit_limit: 0, p_opening: -(Number(val(m, '#op')) || 0), p_notes: null }); m.remove(); viewBuy(v); } catch {} };
  };
}
function supplierDetail(id, v) { return PP.personDetail(id, v); }
const EXP = [['exp_rent', 'e_rent'], ['exp_salaries', 'e_sal'], ['exp_utilities', 'e_util'], ['exp_other', 'e_other']];
async function voucherForm(o, v) {
  await loadAccounts(); let path = null; const fxOn = typeof FX !== 'undefined' && FX.hasFx(); if (fxOn) await FX.load(true);
  const m = modal(`<h2>${o.kind === 'expense' ? t('add_exp') : (o.title || t('pay_sup')) + ': ' + h(o.party.name)}</h2>
   ${o.kind === 'expense' ? `<label>${t('exp_type')}</label><select id="et">${EXP.map(e => `<option value="${e[0]}">${t(e[1])}</option>`).join('')}</select>` : ''}
   <label>${t('pay_method')}</label><select id="ac">${fxOn ? FX.opts() : S.accounts.map(a => `<option value="${a.id}" data-k="${a.kind}">${h(a.name)}</option>`).join('')}</select>
   ${o.kind === 'expense' ? '<div id="scp"></div>' : ''}<label>${t('amount')}</label><input id="am" type="number" min="0" step="any" value="${o.due || ''}" inputmode="decimal"><div id="fh"></div><label>${t('note')}</label><input id="nt">
   <div id="bk" style="display:none"><label>${t('photo')}</label><input id="pf" type="file" accept="image/*" capture="environment"></div>
   <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
  const getScope = o.kind === 'expense' ? BIZ.scopeBlock(m, '#scp', () => val(m, '#am'), { noSplit: true }) : () => ({});
  const chk = () => { m.querySelector('#bk').style.display = m.querySelector('#ac').selectedOptions[0].dataset.k !== 'cash' ? '' : 'none'; }; m.querySelector('#ac').onchange = chk; chk();
  m.querySelector('#pf').onchange = async e => { if (e.target.files[0]) { try { path = await uploadReceipt(e.target.files[0]); toast('✓'); } catch {} } };
  m.querySelector('#cx').onclick = () => m.remove();
  const fxh = () => { const id = val(m, '#ac'); m.querySelector('#fh').innerHTML = fxOn && FX.code(id) ? FX.hint(id, Number(val(m, '#am'))) : ''; };
  m.querySelector('#ac').addEventListener('change', fxh); m.querySelector('#am').oninput = fxh; fxh();
  let ABAL = null; rpc('report_payment_accounts').then(r => { ABAL = {}; (r || []).forEach(b => { ABAL[b.payment_account_id] = Number(b.balance) || 0; }); warnV(); }).catch(() => { });
  const warnV = () => { const id = val(m, '#ac'), am = Number(val(m, '#am')); const w = ABAL && !(fxOn && FX.code(id)) && ABAL[id] !== undefined && am > 0 && am > ABAL[id] + 0.004; let el = m.querySelector('#bw'); if (!el) { el = document.createElement('div'); el.id = 'bw'; el.style.cssText = 'color:#b45309;font-size:13px;margin-top:6px'; m.querySelector('#am').after(el); } el.innerHTML = w ? '⚠️ ' + tr('رصيد هذا الحساب (' + money(ABAL[id]) + ') أقل من المبلغ. سيصير رصيده بالسالب. يمكنك المتابعة.', 'This account balance (' + money(ABAL[id]) + ') is lower than the amount; it will go negative. You can still continue.') : ''; return !!w; };
  m.querySelector('#am').addEventListener('input', warnV); m.querySelector('#ac').addEventListener('change', warnV);
  m.querySelector('#sv').onclick = async () => { let sc; try { sc = getScope(); } catch (e) { return toast(e.message, true); } if (warnV() && !confirm(tr('رصيد الحساب لا يكفي وسيصير بالسالب. هل تتابع؟', 'The account balance is not enough and will go negative. Continue?'))) return; try { const a = { ...sc, p_kind: o.kind, p_amount: Number(val(m, '#am')), p_payment_account: val(m, '#ac'), p_party: o.party?.party_id || null, p_expense_account: o.kind === 'expense' ? val(m, '#et') : null, p_person_name: null, p_reference_no: null, p_receipt_path: path, p_note: val(m, '#nt').trim() || null }; if (fxOn && FX.code(a.p_payment_account)) await FX.sendDoc('create_payment_voucher', a, a.p_payment_account, a.p_amount); else await rpc('create_payment_voucher', a); m.remove(); toast('✓'); S.parties = null; viewBuy(v); } catch {} };
}
async function buyExpenses(el, v) {
  await loadParties(true);
  const [bills, vouchers] = await Promise.all([
    q(sb.from('expense_bills').select('id,bill_no,bill_date,created_at,expense_account,amount,paid_amount,due_amount,note,status,parties(name)').order('bill_no', { ascending: false }).limit(100)),
    q(sb.from('payment_vouchers').select('id,voucher_no,voucher_date,created_at,kind,expense_account,amount,note,status,payment_accounts(name),parties(name)').eq('kind', 'expense').order('voucher_no', { ascending: false }).limit(50))]);
  const types = await q(sb.from('accounts').select('system_key,name_ar,name_en').eq('type', 'expense').eq('is_active', true));
  const lab = k => { const e = EXP.find(x => x[0] === k); if (e) return t(e[1]); const a = types.find(x => x.system_key === k); return a ? (LANG === 'ar' ? a.name_ar : a.name_en) : (k || ''); };
  const owed = S.parties.filter(p => p.balance < 0 && (p.is_supplier || p.is_employee || p.is_creditor));
  const ro = isRO(); const pendEx = (await pendList()).filter(x => x.kind === 'rpc' && (x.fn === 'create_expense_bill' || (x.fn === 'create_payment_voucher' && x.args.p_kind === 'expense'))).reverse();
  el.innerHTML = `${ro ? '' : `<button class="pri" id="ne">+ ${t('add_exp')}</button>`}
   ${owed.length ? `<div class="card" style="margin-top:10px"><h3>${tr('المتبقي علينا للغير', 'We still owe')}</h3><div class="tw"><table>${owed.map(p => `<tr data-id="${p.party_id}" style="cursor:pointer"><td>${h(p.name)} ${PP.kindBadge(p)}</td><td class="bad"><b>${money(-p.balance)}</b> ${h(cur())}</td></tr>`).join('')}</table></div></div>` : ''}
   <div class="card tw" style="margin-top:10px"><table><tr><th>${t('num')}</th><th>${t('date')}</th><th></th><th>${t('amount')}</th><th>${tr('الباقي (دين)', 'Unpaid')}</th><th></th></tr>
   ${pendEx.map(x => `<tr style="background:#fffbe6"><td>⏳</td><td>${h(dtm(x.at))}</td><td>${h(lab(x.args.p_account || x.args.p_expense_account))}<br><small class="mut">${h(x.args.p_note || '')}</small></td><td>${money(x.args.p_amount)}</td><td class="bad">${(x.args.p_paid !== undefined && x.args.p_paid !== null && Number(x.args.p_amount) > Number(x.args.p_paid)) ? money(Number(x.args.p_amount) - Number(x.args.p_paid)) : ''}</td><td><span class="tag" style="background:#fff3cd;color:#7a5b00">⏳ ${tr('معلّق', 'Pending')}</span></td></tr>`).join('')}
   ${bills.map(r => `<tr><td>${r.bill_no}</td><td>${r.bill_date}<br><small class="mut">${PP.time(r.created_at)}</small></td><td>${h(lab(r.expense_account))}${r.parties?.name ? ` · ${h(r.parties.name)}` : ''}<br><small class="mut">${h(r.note || '')}</small></td><td>${money(r.amount)}</td><td class="${Number(r.due_amount) ? 'bad' : ''}">${Number(r.due_amount) ? money(r.due_amount) : ''}</td>
   <td>${r.status === 'void' ? `<span class="tag bad">${t('void_s')}</span>` : (ro ? '' : `<button class="bad auto" data-vb="${r.id}">✕</button>`)}</td></tr>`).join('')}
   ${vouchers.map(r => `<tr><td>${r.voucher_no}</td><td>${r.voucher_date}<br><small class="mut">${PP.time(r.created_at)}</small></td><td>${h(lab(r.expense_account))}<br><small class="mut">${h(r.payment_accounts?.name || '')} ${h(r.note || '')}</small></td><td>${money(r.amount)}</td><td></td>
   <td>${r.status === 'void' ? `<span class="tag bad">${t('void_s')}</span>` : (ro ? '' : `<button class="bad auto" data-vd="${r.id}">✕</button>`)}</td></tr>`).join('')}
   ${bills.length || vouchers.length || pendEx.length ? '' : `<tr><td colspan="6" class="mut">${t('none')}</td></tr>`}</table></div>`;
  const ne = el.querySelector('#ne'); if (ne) ne.onclick = () => expenseBillForm(types, lab, v);
  el.querySelectorAll('[data-id]').forEach(r => r.onclick = () => supplierDetail(r.dataset.id, v));
  el.querySelectorAll('[data-vd]').forEach(b => b.onclick = async () => { const why = prompt(t('reason')); if (!why) return; try { await rpc('void_payment_voucher', { p_id: b.dataset.vd, p_reason: why }); viewBuy(v); } catch {} });
  el.querySelectorAll('[data-vb]').forEach(b => b.onclick = async () => { const why = prompt(t('reason')); if (!why) return; try { await rpc('void_expense_bill', { p_id: b.dataset.vb, p_reason: why }); viewBuy(v); } catch {} });
}
async function expenseBillForm(types, lab, v) {
  await Promise.all([loadAccounts(), loadParties(true)]);
  const keys = types.map(x => x.system_key).filter(k => !['cogs', 'inventory_adjustments'].includes(k));
  await BIZ.branchCtx();
  const m = modal(`<h2>${t('add_exp')}</h2>
   <label>${t('exp_type')}</label><div class="row" style="flex-wrap:nowrap"><select id="et">${keys.map(k => `<option value="${k}">${h(lab(k))}</option>`).join('')}</select><button class="auto" id="nty" title="+">＋</button></div>
   <label>${t('amount')}</label><input id="am" type="number" min="0" step="any" inputmode="decimal">
   <label>${tr('المدفوع الآن (اتركه 0 إذا كله آجل)', 'Paid now (0 = fully on credit)')}</label><input id="pd" type="number" min="0" step="any" inputmode="decimal" value="">
   <div id="pw"><label>${t('pay_method')}</label><select id="ac">${S.accounts.map(a => `<option value="${a.id}">${h(a.name)}</option>`).join('')}</select></div>
   <div id="pt"><label>${tr('الشخص / الجهة (موظف، مؤجر، مورد) — يُسجَّل الباقي دَيناً له', 'Payee (employee, landlord, supplier) — the remainder is recorded as owed to them')}</label>
   <div class="row" style="flex-wrap:nowrap"><select id="pp">${PP.payeeOptions()}</select><button class="auto" id="npp">＋</button></div></div>
   <div id="scp"></div>
   <label>${t('date')}</label><input id="dt" type="date" value="${new Date().toLocaleDateString('en-CA')}"><label>${t('note')}</label><input id="nt">
   <div class="mut" id="rm" style="margin-top:6px"></div>
   <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
  const upd = () => { const am = Number(val(m, '#am')) || 0, pd = val(m, '#pd') === '' ? am : Number(val(m, '#pd')) || 0; const rem = Math.max(am - pd, 0);
    m.querySelector('#pw').style.display = pd > 0 ? '' : 'none'; m.querySelector('#pt').style.display = rem > 0 || val(m, '#pp') ? '' : 'none';
    m.querySelector('#rm').innerHTML = rem > 0 ? `${tr('الباقي دَين للشخص', 'Remaining owed')}: <b class="bad">${money(rem)} ${h(cur())}</b>` : ''; };
  ['#am', '#pd'].forEach(x => m.querySelector(x).oninput = upd); upd();
  const getScope = BIZ.scopeBlock(m, '#scp', () => val(m, '#am'));
  m.querySelector('#cx').onclick = () => m.remove();
  m.querySelector('#nty').onclick = async () => { const n = prompt(tr('اسم نوع المصروف (مثل: غاز، صيانة)', 'Expense type name (e.g. gas, maintenance)')); if (!n) return; try { const k = await rpc('add_expense_type', { p_name: n.trim() }); m.remove(); S._exp = k; viewBuy(v); toast('✓ ' + n); } catch {} };
  m.querySelector('#npp').onclick = () => PP.quickParty(['creditor', 'employee', 'supplier'], id => { m.querySelector('#pp').innerHTML = PP.payeeOptions(id); upd(); });
  m.querySelector('#pp').onchange = upd;
  m.querySelector('#sv').onclick = async () => {
    const am = Number(val(m, '#am')) || 0, pd = val(m, '#pd') === '' ? am : Number(val(m, '#pd')) || 0;
    if (!(am > 0)) return toast(t('amount'), true);
    let sc; try { sc = getScope(); } catch (e) { return toast(e.message, true); }
    try { await rpc('create_expense_bill', { p_account: val(m, '#et'), p_amount: am, p_paid: pd, p_payment_account: pd > 0 ? val(m, '#ac') : null, p_party: val(m, '#pp') || null, p_note: val(m, '#nt').trim() || null, p_date: val(m, '#dt') || null, ...sc }); m.remove(); toast('✓ ' + t('saved')); viewBuy(v); } catch {}
  };
}

/* ---------- كلمة السر + المستخدمون (مدير النظام) ---------- */
function resetPwForm(u, done) {
  const m = modal(`<h2>🔑 ${t('reset_pw')}</h2><div class="mut">${h(u.full_name)} · <span dir="ltr">${h(u.email)}</span></div><label>${t('new_pw')}</label><input id="p" dir="ltr" autocomplete="off" placeholder="6+">
   <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
  m.querySelector('#cx').onclick = () => m.remove();
  m.querySelector('#sv').onclick = async () => { const pw = val(m, '#p'); if (pw.length < 6) return toast(t('pw_short'), true); try { await rpc('set_user_password', { p_user_id: u.user_id, p_password: pw }); m.remove(); toast('✓ ' + t('pw_done')); done && done(); } catch {} };
}
async function adminUsers(tenant, name, v) {
  const [rows, dm] = await Promise.all([rpc('admin_list_users', { p_tenant: tenant }), devMap(tenant)]); const RL = ['cashier', 'accountant', 'manager', 'storekeeper', 'waiter', 'delivery'];
  const m = modal(`<h2>👥 ${h(name)}</h2><div class="mut">${rows.filter(r => r.role !== 'owner' && r.is_active).length} ${t('users_quota')}</div>
   ${rows.map(r => `<div class="card" style="padding:12px"><div class="row" style="flex-wrap:nowrap"><div style="flex:1;min-width:0"><b>${h(r.full_name)}</b> <span class="tag ${r.is_active ? 'ok' : 'bad'}">${t('role_' + r.role)}${r.is_active ? '' : ' · ✕'}</span><div class="mut" dir="ltr" style="text-align:start;overflow:hidden;text-overflow:ellipsis">${h(r.email)}</div><small class="mut">${t('last_login')}: ${r.last_sign_in_at ? new Date(r.last_sign_in_at).toLocaleString() : t('never')}</small></div></div>
    <div style="margin-top:4px"><small>${devTxt(dm[r.user_id])}</small></div><div class="row" style="margin-top:8px"><button class="auto" data-pw="${r.user_id}">🔑 ${t('reset_pw')}</button>${dm[r.user_id] ? `<button class="auto" data-rd="${r.user_id}">📱 ${tr('تحرير الجهاز', 'Release device')}</button>` : ''}${r.role !== 'owner' ? `<select class="auto" data-rl="${r.user_id}" style="min-width:110px">${RL.map(x => `<option value="${x}" ${x === r.role ? 'selected' : ''}>${t('role_' + x)}</option>`).join('')}</select><button class="auto ${r.is_active ? 'bad' : ''}" data-ac="${r.user_id}" data-on="${r.is_active}">${r.is_active ? t('suspend') : t('resume')}</button>` : ''}</div></div>`).join('') || `<p class="mut">${t('none')}</p>`}
   <button id="cx">${t('close')}</button>`);
  m.querySelector('#cx').onclick = () => m.remove();
  m.querySelectorAll('[data-pw]').forEach(b => b.onclick = () => resetPwForm(rows.find(r => r.user_id === b.dataset.pw)));
  m.querySelectorAll('[data-rd]').forEach(b => b.onclick = () => releaseDev(b.dataset.rd, () => { m.remove(); adminUsers(tenant, name, v); }));
  m.querySelectorAll('[data-rl]').forEach(b => b.onchange = async () => { try { await rpc('admin_update_user', { p_user_id: b.dataset.rl, p_role: b.value }); toast('✓'); } catch {} });
  m.querySelectorAll('[data-ac]').forEach(b => b.onclick = async () => { try { await rpc('admin_update_user', { p_user_id: b.dataset.ac, p_active: b.dataset.on !== 'true' }); m.remove(); adminUsers(tenant, name, v); } catch {} });
}

/* ---------- إغلاق اليوم + تذكير الديون + ملصقات ---------- */
async function closeDay() {
  const d0 = new Date().toISOString().slice(0, 10);
  const m = modal(`<h2>🧮 ${t('close_day')}</h2><div class="row"><input type="date" id="d" value="${d0}"><button class="pri auto" id="go">${t('show')}</button></div><div id="o" style="margin-top:12px"></div><div id="sh" style="margin-top:14px"></div><div class="row" style="margin-top:12px"><button id="pr">🖨 ${t('print')}</button><button id="cx">${t('close')}</button></div>`);
  m.querySelector('#cx').onclick = () => m.remove(); m.querySelector('#pr').onclick = () => { const p = document.getElementById('print'); p.innerHTML = `<div style="text-align:center">${S.logoData ? `<img src="${S.logoData}" alt="" style="height:40px;filter:grayscale(1) contrast(1.6)"><br>` : ''}<b>${h(S.ctx.tenant.name)}</b><br>${t('close_day')}</div><hr>` + m.querySelector('#o').innerHTML + (m.querySelector('#shp') ? m.querySelector('#shp').innerHTML : ''); window.print(); };
  const run = async () => {
    const d = val(m, '#d'); const invs = await q(sb.from('sales_invoices').select('total,discount,status,sales_payments(amount,payment_accounts(name))').eq('invoice_date', d));
    const live = invs.filter(i => i.status === 'posted'); const by = {}; live.forEach(i => (i.sales_payments || []).forEach(p => { const n = p.payment_accounts?.name || '?'; by[n] = (by[n] || 0) + Number(p.amount); }));
    const tot = live.reduce((a, i) => a + Number(i.total), 0), disc = live.reduce((a, i) => a + Number(i.discount), 0), paid = Object.values(by).reduce((a, x) => a + x, 0);
    let bal = []; try { bal = await rpc('report_payment_accounts'); } catch {}
    m.querySelector('#o').innerHTML = `<table><tr><td>${t('invoices_n')}</td><td><b>${live.length}</b></td></tr><tr><td>${t('total')}</td><td><b>${money(tot)} ${h(cur())}</b></td></tr><tr><td>${t('discount')}</td><td>${money(disc)}</td></tr><tr><td>${t('remaining')} (${t('owes')})</td><td class="bad">${money(tot - paid)}</td></tr>
     <tr><th colspan="2">${t('sales_by')}</th></tr>${Object.entries(by).map(([k, x]) => `<tr><td>${h(k)}</td><td>${money(x)}</td></tr>`).join('') || `<tr><td colspan="2" class="mut">${t('none')}</td></tr>`}
     <tr><th colspan="2">${t('balances_now')}</th></tr>${bal.map(b => `<tr><td>${h(b.name)}</td><td>${money(b.balance)}</td></tr>`).join('')}</table>`;
    shifts().catch(() => {});
  };
  const ACT = { none: tr('تم الاستلام كاملاً', 'Fully received'), drawer: tr('الباقي ما زال بالصندوق', 'Rest still in drawer'), debt: tr('الباقي مسجّل على الكاشير', 'Rest recorded on cashier'), expense: tr('الباقي عجز (مصروف)', 'Rest recorded as shortage') };
  const shifts = async () => {
    const box = m.querySelector('#sh'); const d = val(m, '#d'); let rows = [];
    try { rows = await rpc('shift_day', { p_date: d }); } catch { box.innerHTML = ''; return; }
    if (!rows.length) { box.innerHTML = ''; return; }
    const f = x => money(x) + ' ' + h(cur());
    box.innerHTML = `<h3 style="margin:6px 0">👤 ${tr('إغلاق ورديات الكاشير', 'Cashier shift closing')}</h3><div class="mut" style="font-size:13px;margin-bottom:6px">${tr('لكل كاشير: ما الذي حصل بنقد مبيعاته؟', 'For each cashier: what happened to the cash he collected?')}</div>` + rows.map((r, i) => {
      const cash = Number(r.cash_amount);
      if (r.closing_id) return `<div class="card" style="margin:0 0 8px;padding:10px"><b>${h(r.full_name)}</b> · ${tr('نقد', 'Cash')} ${f(cash)}<br><span class="ok">✔ ${ACT[r.rest_action] || ''}</span> — ${tr('مستلم', 'received')} ${f(r.received)}${Number(r.rest) ? ' · ' + tr('الباقي', 'rest') + ' ' + f(r.rest) : ''} <button class="auto sm" data-vs="${r.closing_id}">${tr('إلغاء الإغلاق', 'Undo')}</button></div>`;
      if (cash <= 0) return `<div class="card" style="margin:0 0 8px;padding:10px"><b>${h(r.full_name)}</b> · ${r.invoices} ${tr('فاتورة', 'inv')} · ${f(r.total)}<br><span class="mut">${tr('لا يوجد نقد لهذا الكاشير', 'No cash for this cashier')}</span></div>`;
      return `<div class="card" style="margin:0 0 8px;padding:10px" data-i="${i}"><b>${h(r.full_name)}</b> · ${r.invoices} ${tr('فاتورة', 'inv')} · ${tr('المبيعات', 'Sales')} ${f(r.total)}<br>${tr('نقد الصندوق المفترض', 'Expected cash')}: <b>${f(cash)}</b>
        <select data-m="${i}" style="margin-top:6px"><option value="all">${tr('استلمتُ المبلغ كاملاً', 'I received it all')}</option><option value="drawer">${tr('لسه بالصندوق (لم أستلم بعد)', 'Still in the drawer')}</option><option value="debt">${tr('سجّله عليه (ذمة على الكاشير)', 'Record it on the cashier (he owes it)')}</option><option value="part">${tr('استلمتُ مبلغاً وأسجّل المبلغ', 'I received an amount')}</option><option value="expense">${tr('سجّل العجز مصروفاً', 'Record the shortage as expense')}</option></select>
        <div data-p="${i}" style="display:none;margin-top:6px"><input type="number" step="any" min="0" max="${cash}" placeholder="${tr('المبلغ المستلم', 'Amount received')}" data-a="${i}"><select data-rs="${i}" style="margin-top:6px"><option value="drawer">${tr('الباقي ما زال بالصندوق', 'Rest still in drawer')}</option><option value="debt">${tr('الباقي يُسجَّل على الكاشير', 'Rest on the cashier')}</option><option value="expense">${tr('الباقي عجز (مصروف)', 'Rest as shortage expense')}</option></select></div>
        <button class="pri" style="margin-top:8px" data-ok="${i}">${tr('إغلاق وردية', 'Close shift')}</button></div>`;
    }).join('') + `<div id="shp" style="display:none"><hr><b>${tr('الورديات', 'Shifts')}</b><table>${rows.map(r => `<tr><td>${h(r.full_name)}</td><td>${f(r.cash_amount)}</td><td>${r.closing_id ? (ACT[r.rest_action] || '') + ' ' + (Number(r.rest) ? f(r.rest) : '') : '—'}</td></tr>`).join('')}</table></div>`;
    box.querySelectorAll('[data-m]').forEach(sel => sel.onchange = () => { box.querySelector(`[data-p="${sel.dataset.m}"]`).style.display = sel.value === 'part' ? '' : 'none'; });
    box.querySelectorAll('[data-ok]').forEach(b => b.onclick = async () => {
      const i = b.dataset.ok, r = rows[i], cash = Number(r.cash_amount), mode = box.querySelector(`[data-m="${i}"]`).value;
      let rec = 0, rest = 'drawer';
      if (mode === 'all') rec = cash; else if (mode === 'drawer') { rec = 0; rest = 'drawer'; } else if (mode === 'debt') { rec = 0; rest = 'debt'; } else if (mode === 'expense') { rec = 0; rest = 'expense'; }
      else { rec = Number(box.querySelector(`[data-a="${i}"]`).value); rest = box.querySelector(`[data-rs="${i}"]`).value; if (!(rec >= 0) || rec > cash || box.querySelector(`[data-a="${i}"]`).value === '') return toast(tr('اكتب مبلغاً صحيحاً لا يزيد عن ' + money(cash), 'Enter a valid amount up to ' + money(cash)), true); }
      const lbl = mode === 'all' ? tr('استلام كامل المبلغ', 'full amount received') : (rest === 'debt' ? tr('تسجيل الباقي ذمة على الكاشير', 'rest recorded on cashier') : rest === 'expense' ? tr('تسجيل الباقي عجزاً (مصروف)', 'rest as shortage expense') : tr('الباقي يبقى بالصندوق', 'rest stays in the drawer'));
      if (!confirm(`${r.full_name}: ${lbl} — ${money(rec)} / ${money(cash)}؟`)) return;
      b.disabled = true;
      try { await rpc('close_shift', { p_date: val(m, '#d'), p_cashier: r.user_id, p_received: rec, p_rest: rest, p_note: null }); toast('✔'); S.parties = null; run().catch(() => {}); } catch { b.disabled = false; }
    });
    box.querySelectorAll('[data-vs]').forEach(b => b.onclick = async () => {
      const why = prompt(tr('سبب إلغاء الإغلاق؟', 'Reason for undoing the closing?')); if (!why || why.trim().length < 3) return;
      try { await rpc('void_shift_close', { p_id: b.dataset.vs, p_reason: why }); toast('✔'); S.parties = null; run().catch(() => {}); } catch { }
    });
  };
  m.querySelector('#go').onclick = () => run().catch(() => {}); run().catch(() => {});
}
function debtReminders() { return PP.debtReminders(); }

const imgUrl = p => p ? (String(p).startsWith('/') ? p : `${CFG.SUPABASE_URL}/storage/v1/object/public/product-images/${p}`) : '';
const avOrImg = (p, cls) => p.image_path ? `<img class="pim" loading="lazy" src="${h(imgUrl(p.image_path))}" alt="">` : `<div class="av" style="background:${avColor(p.name)}">${h(Common.emojiFor(p.name) || [...p.name][0] || '?')}</div>`;
async function uploadProductImage(file) {
  const bmp = await createImageBitmap(file); const r = Math.min(1, 640 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * r); c.height = Math.round(bmp.height * r);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise(res => c.toBlob(res, 'image/jpeg', 0.8)); const path = `${S.ctx.tenant_id}/${crypto.randomUUID()}.jpg`;
  const { error } = await sb.storage.from('product-images').upload(path, blob, { contentType: 'image/jpeg' });
  if (error) { toast(error.message, true); throw error; } return path;
}
function addonsManager(p) {
  const draw = () => {
    const list = (p.product_addons || []).filter(a => a.is_active);
    const m = document.getElementById('aom') || modal('');
    m.id = 'aom';
    m.querySelector('.box').innerHTML = `<h2>🍔 ${h(p.name)}</h2><div>${list.map(a => `<div class="row" style="flex-wrap:nowrap;align-items:center;margin:4px 0"><span style="flex:1">${a.kind === 'remove' ? '− ' : '+ '}${h(a.name)} <small class="mut">${Number(a.price) > 0 ? money(a.price) : t('free')}</small></span><button class="auto bad" data-dl="${a.id}" style="min-height:34px;padding:2px 10px">✕</button></div>`).join('') || `<p class="mut">${t('none')}</p>`}</div>
     <hr><label>${t('addon_name')}</label><input id="an" maxlength="60"><div class="row"><div><select id="ak"><option value="add">${t('addon_add')}</option><option value="remove">${t('addon_remove')}</option></select></div><div><input id="apr" type="number" min="0" step="any" placeholder="${t('addon_price')}" inputmode="decimal"></div></div>
     <div class="row" style="margin-top:12px"><button class="pri" id="sv">${t('add')}</button><button id="cx">${t('close')}</button></div>`;
    m.querySelector('#cx').onclick = () => { m.remove(); S.products = null; viewProducts($app.querySelector('#view')); };
    m.querySelector('#ak').onchange = e => { m.querySelector('#apr').style.display = e.target.value === 'remove' ? 'none' : ''; };
    m.querySelector('#sv').onclick = async () => { const nm = val(m, '#an').trim(); if (!nm) return; try { const id = await rpc('save_addon', { p_product: p.id, p_name: nm, p_kind: val(m, '#ak'), p_price: Number(val(m, '#apr')) || 0 }); (p.product_addons = p.product_addons || []).push({ id, name: nm, kind: val(m, '#ak'), price: val(m, '#ak') === 'remove' ? 0 : Number(val(m, '#apr')) || 0, is_active: true }); draw(); } catch {} };
    m.querySelectorAll('[data-dl]').forEach(b => b.onclick = async () => { const a = p.product_addons.find(x => x.id === b.dataset.dl); try { await rpc('save_addon', { p_product: p.id, p_name: a.name, p_kind: a.kind, p_price: a.price, p_id: a.id, p_active: false }); a.is_active = false; draw(); } catch {} });
  };
  draw();
}
function imageModal(p) {
  const m = modal(`<h2>${t('img')}: ${h(p.name)}</h2><div style="text-align:center;margin:10px 0">${p.image_path ? `<img class="pim big" src="${h(imgUrl(p.image_path))}" alt="">` : `<div class="mut">—</div>`}</div>
   <input id="pf" type="file" accept="image/*"><div class="row" style="margin-top:14px">${p.image_path ? `<button class="bad auto" id="rm">${t('img_rm')}</button>` : ''}<button id="cx">${t('close')}</button></div>`);
  m.querySelector('#cx').onclick = () => m.remove();
  const done = () => { m.remove(); S.products = null; viewProducts($app.querySelector('#view')); };
  m.querySelector('#pf').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const path = await uploadProductImage(f); await rpc('set_product_image', { p_id: p.id, p_path: path }); toast('✓'); done(); } catch {} };
  const rm = m.querySelector('#rm'); if (rm) rm.onclick = async () => { try { await rpc('set_product_image', { p_id: p.id, p_path: null }); done(); } catch {} };
}

const LSIZES = { '60x40': [60, 40], '50x30': [50, 30], '40x25': [40, 25], '58x30': [58, 30] };
function labelHtml(p, showPrice, w, hh) {
  const u = p.product_units.find(x => x.is_base) || p.product_units[0]; if (!u) return '';
  const svg = ean13svg(u.barcode || '');
  return `<div class="lbl" style="width:${w}mm;height:${hh}mm"><div class="ln">${h(p.name)}</div>${svg || `<div dir="ltr" style="font:14px monospace">${h(u.barcode || '')}</div>`}${showPrice ? `<div class="lp">${money(u.sale_price)} ${h(cur())}</div>` : ''}</div>`;
}
function printLabels(items, size, showPrice) {
  const [w, hh] = LSIZES[size] || LSIZES['60x40']; const el = document.getElementById('print'); el.className = 'lbls';
  el.innerHTML = items.map(([p, n]) => Array.from({ length: n }, () => labelHtml(p, showPrice, w, hh)).join('')).join('');
  const st = document.createElement('style'); st.textContent = `@page{size:${w}mm ${hh}mm;margin:0}`; document.head.appendChild(st);
  const done = () => { el.className = ''; el.innerHTML = ''; st.remove(); window.removeEventListener('afterprint', done); }; window.addEventListener('afterprint', done);
  window.print();
}
function labelPrint(p) {
  const m = modal(`<h2>🏷 ${t('labels')}: ${h(p.name)}</h2><div class="row"><div><label>${t('copies')}</label><input id="cp" type="number" min="1" max="500" value="1" inputmode="numeric"></div><div><label>${t('label_size')}</label><select id="sz">${Object.keys(LSIZES).map(k => `<option>${k}</option>`).join('')}</select></div></div>
   <label><input type="checkbox" id="spr" style="width:auto;min-height:0" checked> ${t('show_price')}</label><div class="lprev" id="lv" style="margin-top:10px"></div>
   <div class="row" style="margin-top:14px"><button class="pri" id="pp">🖨 ${t('print')}</button><button id="cx">${t('cancel')}</button></div>`);
  const pv = () => { const [w, hh] = LSIZES[val(m, '#sz')]; m.querySelector('#lv').innerHTML = labelHtml(p, m.querySelector('#spr').checked, w, hh); };
  m.querySelector('#sz').onchange = pv; m.querySelector('#spr').onchange = pv; pv();
  m.querySelector('#cx').onclick = () => m.remove();
  m.querySelector('#pp').onclick = () => { const n = Math.max(1, Math.min(500, Number(val(m, '#cp')) || 1)); m.remove(); printLabels([[p, n]], val(m, '#sz'), m.querySelector('#spr').checked); };
}
function labelsMany() {
  const list = S.products;
  const m = modal(`<h2>🏷 ${t('labels_many')}</h2><div class="row"><div><label>${t('label_size')}</label><select id="sz">${Object.keys(LSIZES).map(k => `<option>${k}</option>`).join('')}</select></div><div style="display:flex;align-items:end"><label><input type="checkbox" id="spr" style="width:auto;min-height:0" checked> ${t('show_price')}</label></div></div>
   <input id="fs" placeholder="${t('search')}" style="margin-top:8px"><div class="tw" style="max-height:46vh;overflow:auto;margin-top:8px"><table id="lt"></table></div>
   <div class="row" style="margin-top:14px"><button class="pri" id="pp">🖨 ${t('print_labels')}</button><button id="cx">${t('cancel')}</button></div>`);
  const cnt = {}; const draw = () => { const s = val(m, '#fs').toLowerCase(); m.querySelector('#lt').innerHTML = list.filter(p => !s || p.name.toLowerCase().includes(s)).slice(0, 200).map(p => `<tr><td>${h(p.name)}</td><td style="width:90px"><input type="number" min="0" max="500" data-c="${p.id}" value="${cnt[p.id] || 0}" inputmode="numeric"></td></tr>`).join('');
    m.querySelectorAll('[data-c]').forEach(i => i.oninput = () => cnt[i.dataset.c] = Number(i.value) || 0); };
  m.querySelector('#fs').oninput = draw; draw();
  m.querySelector('#cx').onclick = () => m.remove();
  m.querySelector('#pp').onclick = () => { const items = list.filter(p => cnt[p.id] > 0).map(p => [p, Math.min(500, cnt[p.id])]); if (!items.length) return toast(t('copies') + ' ?', true); const sz = val(m, '#sz'), sp = m.querySelector('#spr').checked; m.remove(); printLabels(items, sz, sp); };
}
function labelPrintOld(p) {
  const u = p.product_units.find(x => x.is_base) || p.product_units[0]; const svg = ean13svg(u.barcode || '');
  const el = document.getElementById('print');
  el.innerHTML = `<div style="text-align:center;width:60mm;margin:auto;page-break-inside:avoid"><div style="font-weight:700;font-size:13px">${h(p.name)}</div>${svg || `<div dir="ltr" style="font:18px monospace">${h(u.barcode || '')}</div>`}<div style="font-weight:800;font-size:15px">${money(u.sale_price)} ${h(cur())}</div></div>`;
  window.print();
}
/* ---------- محرك كشوفات PDF (طباعة A4 ثم حفظ كـ PDF) ---------- */
const SRC = { sale: 'فاتورة مبيعات', purchase: 'فاتورة مشتريات', receipt: 'سند قبض', payment_voucher: 'سند دفع', party_opening: 'رصيد سابق', manual: 'قيد يدوي', reversal: 'إلغاء / عكس', stock_adjustment: 'تسوية مخزون', transfer: 'تحويل بين الصناديق', opening_stock: 'مخزون افتتاحي', opening: 'رصيد سابق', adjust: 'تسوية مخزون', gen_conn_fee: 'رسوم اشتراك (تشبيك)', gen_deposit: 'تأمين مشترك', gen_payment: 'سند قبض مولد', gen_fuel: 'وقود المولد', gen_invoice: 'فاتورة مولد', gen_charge: 'رسم على مشترك' };
const SRC_EN = { sale: 'Sales invoice', purchase: 'Purchase invoice', receipt: 'Receipt voucher', payment_voucher: 'Payment voucher', party_opening: 'Opening balance', manual: 'Manual entry', reversal: 'Reversal', stock_adjustment: 'Stock adjustment', transfer: 'Transfer', opening_stock: 'Opening stock', opening: 'Opening balance', adjust: 'Stock adjustment', gen_conn_fee: 'Connection fee', gen_deposit: 'Subscriber deposit', gen_payment: 'Generator receipt', gen_fuel: 'Generator fuel', gen_invoice: 'Generator invoice', gen_charge: 'Subscriber charge' };
const SRC_MS = { sale: 'Invois jualan', purchase: 'Invois pembelian', receipt: 'Baucar terima', payment_voucher: 'Baucar bayar', party_opening: 'Baki awal', manual: 'Catatan manual', reversal: 'Pembatalan', stock_adjustment: 'Pelarasan stok', transfer: 'Pindahan', opening_stock: 'Stok awal', opening: 'Baki awal', adjust: 'Pelarasan stok', gen_conn_fee: 'Yuran sambungan', gen_deposit: 'Deposit pelanggan', gen_payment: 'Resit penjana', gen_fuel: 'Bahan api penjana', gen_invoice: 'Invois penjana', gen_charge: 'Caj pelanggan' };
const srcL = x => (LANG === 'ms' ? SRC_MS : LANG === 'en' ? SRC_EN : SRC)[x] || x || '';
function docHtml(title, sub, inner) {
  return `<div class="doc"><div class="dh">${S.logoData ? `<img class="dl" src="${S.logoData}" alt="">` : ''}<div style="flex:1"><div class="dn">${h(S.ctx.tenant.name)}</div><div class="dt">${h(title)}</div>${sub ? `<div class="ds">${h(sub)}</div>` : ''}</div><div class="ds" style="text-align:end">${t('gen')}<br>${new Date().toLocaleString()}</div></div>${inner}
   <div class="df"><small>${h(CFG.APP_NAME)}</small></div></div>`;
}
function tbl(heads, rows, foot) {
  return `<table class="dtb"><thead><tr>${heads.map(x => `<th>${h(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c ?? ''}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${heads.length}" style="text-align:center">${t('none')}</td></tr>`}</tbody>${foot ? `<tfoot><tr>${foot.map(c => `<td><b>${c ?? ''}</b></td>`).join('')}</tr></tfoot>` : ''}</table>`;
}
function printA4(html) {
  const p = document.getElementById('print'); p.className = 'a4'; p.innerHTML = html;
  const st = document.createElement('style'); st.textContent = '@page{size:A4;margin:12mm}'; document.head.appendChild(st);
  const done = () => { p.className = ''; p.innerHTML = ''; st.remove(); window.removeEventListener('afterprint', done); }; window.addEventListener('afterprint', done);
  window.print();
}
/* حذف الحركة الملغاة مع حركة إلغائها (العكس) وإعادة حساب الرصيد والمجاميع */
function dropVoidPairs(rows, tb) {
  const heads = [...tb.querySelectorAll('thead th')].map(x => (x.textContent || '').trim()); const n = heads.length; if (rows.length < 2 || !n) return rows;
  const body = rows.slice(1), foot = tb.querySelector('tfoot') ? body.pop() : null; const revT = srcL('reversal');
  const isIn = h0 => /^(دخول|مدين|In|Debit|Masuk|Debit)$/i.test(h0), isOut = h0 => /^(خروج|دائن|Out|Credit|Keluar|Kredit)$/i.test(h0);
  const ci = heads.findIndex(isIn), co = heads.findIndex(isOut), cb = n - 1; if (ci < 0 || co < 0) return rows;
  const dc = heads.findIndex(x => /^(ملاحظة|البيان|Note|Description|Nota|Keterangan)$/i.test(x));
  const amt = r => [Number(r[ci]) || 0, Number(r[co]) || 0], isRev = r => r.some(c => c === revT) || (dc >= 0 && String(r[dc] || '').startsWith('إلغاء '));
  const seg = r => String(dc >= 0 ? r[dc] || '' : '').replace(/^إلغاء /, '').split(' — ')[0];
  const gone = new Set();
  body.forEach((r, i) => { if (!isRev(r)) return; const [a, b] = amt(r); let best = -1;
    for (let j = i - 1; j >= 0; j--) { if (gone.has(j) || isRev(body[j])) continue; const [a2, b2] = amt(body[j]); if (a2 !== b || b2 !== a) continue; if (seg(body[j]) === seg(r)) { best = j; break; } if (best < 0) best = j; }
    if (best >= 0) { gone.add(best); gone.add(i); } });
  if (!gone.size) return rows;
  const kept = body.filter((_, i) => !gone.has(i)).map(r => r.slice());
  const first = body[0], open = (Number(first[cb]) || 0) - (amt(first)[0] - amt(first)[1]); let run = open, ti = 0, to = 0;
  kept.forEach(r => { const [a, b] = amt(r); run = Math.round((run + a - b) * 100) / 100; r[cb] = run; ti += a; to += b; });
  const out = [rows[0], ...kept]; if (foot) { const f = foot.slice(); f[ci] = Math.round(ti * 100) / 100; f[co] = Math.round(to * 100) / 100; out.push(f); } return out;
}
/* تصدير أي كشف (HTML) إلى Excel: الجدول الرئيسي ورقة، والفواتير ورقة ثانية */
function docXlsx(html, withVoid) {
  const d = new DOMParser().parseFromString(html, 'text/html'); const tx = e => (e.textContent || '').replace(/\s+/g, ' ').trim();
  const cell = c => { const v = tx(c); return /^-?\d{1,3}(,\d{3})*(\.\d+)?$|^-?\d+(\.\d+)?$/.test(v) && !/^0\d/.test(v) ? Number(v.replace(/,/g, '')) : v; };
  const tbs = [...d.querySelectorAll('table.dtb')]; if (!tbs.length) return toast(tr('لا يوجد جدول للتصدير', 'Nothing to export'), true);
  const rowsOf = tb => [...tb.querySelectorAll('tr')].map(r => [...r.children].map(cell));
  const title = tx(d.querySelector('.dt') || d.body).slice(0, 80), sub = d.querySelector('.ds') ? tx(d.querySelector('.ds')) : '';
  let main = rowsOf(tbs[0]);
  if (!withVoid) main = dropVoidPairs(main, tbs[0]);
  const sheets = [{ name: tr('الكشف', 'Statement'), rows: main }];
  if (tbs.length > 1) {
    const rows = [[tr('الفاتورة', 'Invoice'), tr('الحالة', 'Status'), ...[...tbs[1].querySelectorAll('th')].map(tx)]];
    tbs.slice(1).forEach(tb => { const box = tb.closest('.inv'), ih = box && box.querySelector('.ih'), vd = !!(box && box.querySelector('.vd')); if (vd && !withVoid) return; const body = [...tb.querySelectorAll('tbody tr')].map(r => [...r.children].map(cell)); body.forEach(r => rows.push([ih ? tx(ih).split(' · ')[0] : '', vd ? t('void_s') : '', ...r])); const sm = box && box.querySelector('.isum'); if (sm) rows.push(['', '', tx(sm)]); });
    sheets.push({ name: tr('الفواتير', 'Invoices'), rows });
  }
  const blob = XL.build(sheets); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${title.replace(/[\\/:*?"<>|]/g, '-') || 'report'}${sub ? ' ' + sub.replace(/[\\/:*?"<>|]/g, '-').slice(0, 40) : ''}.xlsx`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
const docXlsxBtn = m => { const b = m.querySelector('#xl'); if (!b) return; b.onclick = () => { try { docXlsx(m.querySelector('.docprev').innerHTML, !m.querySelector('#xv') || m.querySelector('#xv').checked); } catch (e) { toast(tr('تعذّر التصدير', 'Export failed'), true); } }; };
const xlBtn = () => `<button id="xl">📗 Excel</button><label style="display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" id="xv" style="width:auto;min-height:0" checked> ${tr('مع الحركات الملغية', 'Incl. cancelled')}</label>`;
function showDoc(html) {
  const m = modal(`<div class="docprev">${html}</div><div class="mut" style="margin-top:8px;font-size:13px">📄 ${t('pdf_hint')}</div><div class="row" style="margin-top:10px;flex-wrap:wrap;align-items:center"><button class="pri" id="pp">🖨 ${t('print')} / PDF</button>${xlBtn()}<button id="cx">${t('close')}</button></div>`);
  m.querySelector('.box').style.maxWidth = '860px'; m.querySelector('#cx').onclick = () => m.remove(); m.querySelector('#pp').onclick = () => printA4(html); docXlsxBtn(m);
  return m;
}
const dcls = x => Number(x) < 0 ? 'neg' : '';
/* كشف حساب شخص (عميل أو مورد) */
async function partyDoc(p, from, to, withInv) {
  const rows = await rpc('party_statement', { p_party: p.party_id }); const f = from || '0000-01-01', e = to || '9999-12-31';
  let open = 0; rows.forEach(r => { if (r.doc_date < f) open = Number(r.balance); });
  const part = rows.filter(r => r.doc_date >= f && r.doc_date <= e); const close = part.length ? Number(part[part.length - 1].balance) : open;
  let inv = '';
  if (withInv && p.is_customer) {
    let qy = sb.from('sales_invoices').select('invoice_no,invoice_date,created_at,total,discount,tax_amount,paid_amount,due_amount,status,sales_invoice_lines(unit_name,qty,unit_price,line_total,products(name))').eq('party_id', p.party_id).order('invoice_date').order('invoice_no').limit(500);
    if (from) qy = qy.gte('invoice_date', from); if (to) qy = qy.lte('invoice_date', to);
    const ivs = await q(qy);
    inv = `<h3 class="dsec">${t('invoices')}</h3>` + ivs.map(i => `<div class="inv"><div class="ih"><b>#${i.invoice_no}</b> · ${PP.dt(i.invoice_date, i.created_at)} ${i.status === 'void' ? '<span class="vd">' + t('void_s') + '</span>' : ''}</div>${tbl([t('name'), t('qty'), t('unit'), t('price'), t('total')], i.sales_invoice_lines.map(l => [h(l.products?.name), +l.qty, h(l.unit_name), money(l.unit_price), money(l.line_total)]))}
      <div class="isum">${Number(i.discount) ? `${t('discount')}: ${money(i.discount)} · ` : ''}${Number(i.tax_amount) ? `${t('tax')}: ${money(i.tax_amount)} · ` : ''}${t('total')}: <b>${money(i.total)}</b> · ${t('paid')}: ${money(i.paid_amount)} · ${t('remaining')}: <b>${money(i.due_amount)}</b></div></div>`).join('');
  }
  const td = rows2 => rows2.reduce((a, r) => a + Number(r.debit), 0), tc = rows2 => rows2.reduce((a, r) => a + Number(r.credit), 0);
  return docHtml(`${t('statement')}: ${p.name}`, `${t('period')}: ${from || '…'} → ${to || '…'}`,
    `<div class="dsum"><div>${t('opening_bal')}: <b>${money(open)}</b></div><div>${EX.partyBalHtml(p, close)}</div></div>` +
    tbl([t('date'), t('num'), tr('النوع', 'Type'), (tr('البيان', 'Description')), 'مدين', 'دائن', t('balance')], part.map(r => [r.doc_date, r.doc_no ?? '', h(srcL(r.source_type)), h(r.description || ''), Number(r.debit) ? money(r.debit) : '', Number(r.credit) ? money(r.credit) : '', money(r.balance)]), ['', '', '', t('total_all'), money(td(part)), money(tc(part)), money(close)]) + inv);
}
async function docModal(kind) {
  const d0 = new Date().toISOString().slice(0, 10), m1 = d0.slice(0, 8) + '01';
  await Promise.all([loadParties(true), loadProducts(), loadAccounts()]);
  const per = `<div class="row"><div><label>${t('from')}</label><input type="date" id="f" value="${m1}"></div><div><label>${t('to')}</label><input type="date" id="to" value="${d0}"></div></div>`;
  const body = {
    party: `<label>${t('customer')} / ${t('supplier')}</label><select id="pt">${S.parties.map(p => `<option value="${p.party_id}">${h(p.name)}${p.is_supplier && !p.is_customer ? ' (مورد)' : p.is_creditor && !p.is_customer ? ' (دائن)' : p.is_employee && !p.is_customer ? ' (موظف)' : ''}</option>`).join('')}</select>${per}<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="wi" style="width:auto;min-height:0" checked> ${t('with_inv')}</label>`,
    prod: `<label>${t('products')}</label><input id="pk" list="pl2" placeholder="🔎"><datalist id="pl2">${S.products.map(p => `<option value="${h(p.name)}">`).join('')}</datalist>${per}`,
    stock: '', cash: per, debts: '', acc: kind === 'acc' ? `<label>${t('pay_method')}</label><select id="pa">${(S.accounts || []).map(a => `<option value="${a.id}">${h(a.name)}</option>`).join('')}</select>${per}` : ''
  }[kind];
  const m = modal(`<h2>📄 ${t('d_' + (kind === 'party' ? 'party' : kind === 'prod' ? 'prod' : kind === 'stock' ? 'stock' : kind === 'cash' ? 'cash' : kind === 'debts' ? 'debts' : 'acc'))}</h2>${body}<div class="row" style="margin-top:14px"><button class="pri" id="go">${t('show')}</button><button id="cx">${t('cancel')}</button></div>`);
  m.querySelector('#cx').onclick = () => m.remove();
  m.querySelector('#go').onclick = async () => {
    const f = val(m, '#f'), to = val(m, '#to'); let html;
    try {
      if (kind === 'party') { const p = S.parties.find(x => x.party_id === val(m, '#pt')); return PP.showStatement(p, f, to, m.querySelector('#wi').checked); }
      else if (kind === 'prod') {
        const p = S.products.find(x => x.name === val(m, '#pk')); if (!p) return toast(t('pick_prod'), true);
        const r = await rpc('stock_movement_report', { p_product: p.id, p_from: f, p_to: to }); const open = r[0] ? Number(r[0].balance) : 0, mv = r.slice(1);
        html = docHtml(`${t('d_prod')}: ${p.name}`, `${t('period')}: ${f} → ${to}`, `<div class="dsum"><div>${t('opening_bal')}: <b>${+open} ${h(p.base_unit)}</b></div><div>${t('qty_bal')}: <b>${mv.length ? +mv[mv.length - 1].balance : +open} ${h(p.base_unit)}</b></div></div>` +
          tbl([t('date'), tr('النوع', 'Type'), t('num'), t('note'), t('in_'), t('out_'), t('qty_bal')], mv.map(x => [x.movement_date, h(srcL(x.source_type)), x.doc_no ?? '', h(x.memo || ''), Number(x.qty_change) > 0 ? +x.qty_change : '', Number(x.qty_change) < 0 ? -x.qty_change : '', +x.balance]), ['', '', '', t('total_all'), +mv.filter(x => x.qty_change > 0).reduce((a, x) => a + Number(x.qty_change), 0), +mv.filter(x => x.qty_change < 0).reduce((a, x) => a - Number(x.qty_change), 0), '']));
      } else if (kind === 'stock') {
        const r = await rpc('report_stock_value'); const tot = r.reduce((a, x) => a + Number(x.value), 0);
        html = docHtml(t('d_stock'), new Date().toISOString().slice(0, 10), tbl([t('name'), t('qty'), t('unit'), t('open_cost'), t('total')], r.map(x => [h(x.product_name), +x.qty, h(x.base_unit), money(x.avg_cost), money(x.value)]), ['', '', '', t('total_all'), money(tot) + ' ' + cur()]));
      } else if (kind === 'cash') {
        const r = await rpc('report_cashiers', { p_from: f, p_to: to }); const tot = r.reduce((a, x) => a + Number(x.total), 0);
        html = docHtml(t('d_cash'), `${t('period')}: ${f} → ${to}`, tbl([t('cashier_l'), t('status'), t('invoices_n'), t('void_s'), t('discount'), t('total')], r.map(x => [h(x.full_name), h(t('role_' + x.role)), x.invoices, x.voided, money(x.discount), money(x.total)]), ['', '', r.reduce((a, x) => a + Number(x.invoices), 0), '', '', money(tot) + ' ' + cur()]));
        const btns = r.filter(x => x.user_id).map(x => `<button data-cu="${x.user_id}" data-nm="${h(x.full_name)}" style="margin:3px">🧾 ${h(x.full_name)}</button>`).join('');
        showDoc(html); const prev = document.querySelector('.modal:last-child .docprev'); if (prev && btns) prev.insertAdjacentHTML('afterend', `<div class="mut" style="margin-top:8px">${tr('فواتير كل كاشير بالتفصيل:', 'Per-cashier invoices:')}</div><div>${btns}</div>`);
        document.querySelectorAll('.modal:last-child [data-cu]').forEach(b => b.onclick = async () => {
          const ivs = await q(sb.from('sales_invoices').select('invoice_no,invoice_date,created_at,total,paid_amount,due_amount,status,parties(name)').eq('created_by', b.dataset.cu).gte('invoice_date', f).lte('invoice_date', to).order('invoice_no').limit(1000));
          showDoc(docHtml(`${t('d_cash')}: ${b.dataset.nm}`, `${t('period')}: ${f} → ${to}`, tbl([t('num'), t('date'), t('customer'), t('total'), t('paid'), t('remaining'), t('status')], ivs.map(i => [i.invoice_no, PP.dt(i.invoice_date, i.created_at), h(i.parties?.name || ''), money(i.total), money(i.paid_amount), money(i.due_amount), i.status === 'void' ? t('void_s') : '']), ['', '', t('total_all'), money(ivs.filter(i => i.status === 'posted').reduce((a, i) => a + Number(i.total), 0)), '', '', ''])));
        });
        m.remove(); return;
      } else if (kind === 'debts') {
        const l = S.parties.filter(p => p.is_customer && p.balance > 0).sort((a, b) => b.balance - a.balance);
        html = docHtml(t('d_debts'), new Date().toISOString().slice(0, 10), tbl([t('num'), t('name'), t('phone'), t('balance')], l.map(p => [p.party_no, h(p.name), h(p.phone || ''), money(p.balance)]), ['', '', t('total_all'), money(l.reduce((a, p) => a + Number(p.balance), 0)) + ' ' + cur()]));
      } else if (kind === 'acc') { const pa0 = val(m, '#pa'); m.remove(); await showAccDoc(pa0, f, to); return; }
    } catch { return; }
    m.remove(); showDoc(html);
  };
}
async function showAccDoc(paId, f, to) {
  const m = showDoc(await accDoc(paId, f, to));
  if (!['owner', 'manager', 'accountant'].includes(role()) || S.offline) return;
  let r = []; try { r = await rpc('account_statement_ex', { p_payment_account: paId, p_from: f, p_to: to }); } catch { return; }
  const vl = (r || []).filter(x => x.voidable).reverse(); if (!vl.length) return;
  const LB = { gen_conn_fee: tr('رسوم اشتراك مولد', 'Generator fee'), gen_deposit: tr('تأمين مشترك', 'Subscriber deposit'), gen_payment: tr('تحصيل مولد', 'Generator collection'), gen_invoice: tr('فاتورة مولد', 'Generator bill'), transfer: tr('تحويل بين الصناديق', 'Transfer') };
  const html = `<div class="card" style="margin-top:12px"><h3 style="margin:0 0 4px">🚫 ${tr('إلغاء حركة', 'Cancel a movement')}</h3><div class="mut" style="font-size:12px;margin-bottom:6px">${tr('الإلغاء لا يحذف: يُسجَّل قيد عكسي ويبقى الأثر في الكشف.', 'Cancelling keeps the record and posts a reversing entry.')}</div>` +
    vl.map(x => `<div class="row" style="align-items:center;border-top:1px solid var(--line);padding:6px 0;flex-wrap:nowrap"><div style="flex:1"><b>${h(LB[x.source_type] || srcL(x.source_type))}</b> <small class="mut">#${x.entry_no} · ${h(x.entry_date)}</small><br><small class="mut">${h(x.description || '')}</small></div><div style="white-space:nowrap"><b class="${Number(x.debit) ? '' : 'neg'}">${Number(x.debit) ? '+' + money(x.debit) : '−' + money(x.credit)}</b></div><button class="auto" data-vc="${x.entry_id}">✖ ${tr('إلغاء', 'Cancel')}</button></div>`).join('') + `</div>`;
  const prev = m.querySelector('.docprev'); prev.insertAdjacentHTML('afterend', html);
  m.querySelectorAll('[data-vc]').forEach(b => b.onclick = async () => {
    const why = prompt(tr('سبب الإلغاء (مطلوب):', 'Reason for cancelling (required):')); if (!why || why.trim().length < 3) return;
    try { await rpc('void_cash_entry', { p_entry: b.dataset.vc, p_reason: why.trim() }); toast('✓ ' + tr('تم الإلغاء', 'Cancelled')); S.parties = null; S.accounts = null; m.remove(); showAccDoc(paId, f, to); } catch { }
  });
}
async function accDoc(paId, f, to) {
  await loadAccounts(); const a = S.accounts.find(x => x.id === paId); const r = await rpc('account_statement', { p_payment_account: paId, p_from: f, p_to: to });
  const open = r[0] ? Number(r[0].balance) : 0, mv = r.slice(1);
  return docHtml(`${t('d_acc')}: ${a?.name || ''}`, `${t('period')}: ${f} → ${to}`, `<div class="dsum"><div>${t('opening_bal')}: <b>${money(open)}</b></div><div>${t('balance')}: <b class="${dcls(mv.length ? mv[mv.length - 1].balance : open)}">${money(mv.length ? mv[mv.length - 1].balance : open)} ${h(cur())}</b></div></div>` +
    tbl([t('date'), t('num'), tr('النوع', 'Type'), t('note'), t('in_'), t('out_'), t('balance')], mv.map(x => [x.entry_date, x.entry_no, h(srcL(x.source_type)), h(x.description || ''), Number(x.debit) ? money(x.debit) : '', Number(x.credit) ? money(x.credit) : '', money(x.balance)]), ['', '', '', t('total_all'), money(mv.reduce((a, x) => a + Number(x.debit), 0)), money(mv.reduce((a, x) => a + Number(x.credit), 0)), '']));
}

/* ---------- الصناديق ---------- */
async function viewCash(v) {
  const [bal, infoRows] = await Promise.all([rpc('report_payment_accounts'), rpc('payment_account_info').catch(() => [])]); const IM = {}; (infoRows || []).forEach(r => { IM[r.payment_account_id] = r; }); const canWrite = ['owner', 'manager', 'accountant'].includes(role()) && !isRO(); const IC = { cash: '💵', bank: '🏦', wallet: '📱' }; const total = bal.reduce((a, b) => a + Number(b.balance), 0);
  await BIZ.branchCtx(); const PA = {}; if (BIZ.multi()) { try { (await q(sb.from('payment_accounts').select('id,name,branch_ids'))).forEach(r => PA[r.id] = r); } catch { } }
  v.innerHTML = `<div class="hero"><h2>🏦 ${t('cash')}</h2><small>${t('total_all')}</small><div class="total" style="color:#fff">${money(total)} ${h(cur())}</div></div>
   <div class="row" style="margin-bottom:12px">${canWrite ? `<button class="gold" id="tf">⇄ ${t('transfer')}</button><button id="na">+ ${t('add_acc')}</button>` : ''}<button id="ds">📄 ${t('d_acc')}</button>${canWrite ? `<button id="rcn">🏦 ${t('recon')}</button>` : ''}</div>
   <div class="grid">${bal.map(b => `<div class="stat" style="flex-wrap:wrap"><div class="si">${IC[b.kind] || '💰'}</div><div style="flex:1"><span>${h(b.name)}</span><b class="${Number(b.balance) < 0 ? 'bad' : ''}">${money(b.balance)}</b>${PA[b.payment_account_id] ? `<div class="mut" style="font-size:12px">${h(BIZ.acctTag(PA[b.payment_account_id]))}</div>` : ''}</div>${PA[b.payment_account_id] && role() === 'owner' && !isRO() ? `<button class="auto" data-br="${b.payment_account_id}" style="min-height:36px;padding:2px 12px" title="${tr('لأي فرع يتبع', 'Which branch')}">🏬</button>` : ''}${canWrite ? `<button class="auto" data-ed="${b.payment_account_id}" style="min-height:36px;padding:2px 12px" title="${tr('تعديل البيانات', 'Edit details')}">✏️</button>` : ''}<button class="auto" data-st="${b.payment_account_id}" style="min-height:36px;padding:2px 12px">📄</button>${acctInfoHtml(b, IM[b.payment_account_id])}</div>`).join('')}</div>`;
  try { const hid = await q(sb.from('payment_accounts').select('id,name,kind').eq('is_active', false).order('name')); if (hid && hid.length) { v.insertAdjacentHTML('beforeend', `<h3 style="margin-top:18px">🗃 ${tr('صناديق مخفية (كشفها يبقى متاحاً)', 'Hidden boxes (statements stay available)')}</h3><div class="grid">${hid.map(x => `<div class="stat" style="flex-wrap:wrap;opacity:.8"><div class="si">${IC[x.kind] || '💰'}</div><div style="flex:1"><span>${h(x.name)}</span></div><button class="auto" data-hst="${x.id}" style="min-height:36px;padding:2px 12px">📄</button>${canWrite ? `<button class="auto" data-hsh="${x.id}" style="min-height:36px;padding:2px 12px">👁 ${tr('إظهار', 'Show')}</button>` : ''}</div>`).join('')}</div>`); v.querySelectorAll('[data-hst]').forEach(b => b.onclick = async () => { const d0 = new Date().toISOString().slice(0, 10); try { await showAccDoc(b.dataset.hst, d0.slice(0, 4) + '-01-01', d0); } catch { } }); v.querySelectorAll('[data-hsh]').forEach(b => b.onclick = async () => { try { await rpc('update_payment_account', { p_id: b.dataset.hsh, p_active: true }); S.accounts = null; toast('✓'); viewCash(v); } catch { } }); } } catch { }
  v.querySelectorAll('[data-br]').forEach(bt => bt.onclick = () => { const r = PA[bt.dataset.br]; BIZ.accountBranchesDialog({ id: r.id, name: r.name, branch_ids: r.branch_ids || [] }, () => viewCash(v)); });
  v.querySelectorAll('[data-ed]').forEach(bt => bt.onclick = () => { const b = bal.find(x => x.payment_account_id === bt.dataset.ed); acctDialog(v, { id: b.payment_account_id, name: b.name, kind: b.kind, bal: Number(b.balance), info: IM[b.payment_account_id] || {} }); });
  v.querySelectorAll('.grid .stat').forEach(c => { c.style.cursor = 'pointer'; c.onclick = e => { if (e.target.closest('button')) return; const b = c.querySelector('[data-st]'); if (b) b.click(); }; });
  v.querySelector('#ds').onclick = () => docModal('acc'); { const rcn = v.querySelector('#rcn'); if (rcn) rcn.onclick = () => { S.route = 'recon'; location.hash = 'recon'; render(); }; } v.querySelectorAll('[data-st]').forEach(b => b.onclick = async () => { const d0 = new Date().toISOString().slice(0, 10); try { await showAccDoc(b.dataset.st, d0.slice(0, 8) + '01', d0); } catch {} });
  const tf = v.querySelector('#tf'); if (tf) tf.onclick = () => {
    const m = modal(`<h2>⇄ ${t('transfer')}</h2><label>${t('from_acc')}</label><select id="a">${bal.map(b => `<option value="${b.payment_account_id}">${h(b.name)} (${money(b.balance)})</option>`).join('')}</select><label>${t('to_acc')}</label><select id="b">${bal.map((b, i) => `<option value="${b.payment_account_id}" ${i === 1 ? 'selected' : ''}>${h(b.name)}</option>`).join('')}</select>
     <label>${t('amount')}</label><input id="am" type="number" min="0" step="any" inputmode="decimal"><label>${t('note')}</label><input id="nt"><div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button></div>`);
    m.querySelector('#cx').onclick = () => m.remove();
    m.querySelector('#sv').onclick = async () => { try { await rpc('transfer_funds', { p_from: val(m, '#a'), p_to: val(m, '#b'), p_amount: Number(val(m, '#am')), p_note: val(m, '#nt').trim() || null }); m.remove(); toast('✓'); S.accounts = null; viewCash(v); } catch {} };
  };
  const na = v.querySelector('#na'); if (na) na.onclick = () => acctDialog(v, null);
}

/* ---------- الحركات المالية ---------- */
async function viewFin(v) {
  const canW = ['owner', 'manager', 'accountant'].includes(role()) && !isRO();
  const accs = await q(sb.from('payment_accounts').select('id,name,kind,is_active').order('is_active', { ascending: false }).order('name'));
  const today = new Date().toISOString().slice(0, 10); const st = S.fin = S.fin || { acc: '', from: today.slice(0, 8) + '01', to: today, type: '', txt: '' };
  v.innerHTML = `<h2>🧾 ${tr('الحركات المالية', 'Transactions')}</h2><div class="card"><div class="row" style="flex-wrap:wrap;gap:8px">
   <div style="flex:1;min-width:140px"><label>${tr('الصندوق', 'Box')}</label><select id="fa"><option value="">${tr('كل الصناديق', 'All boxes')}</option>${accs.map(a => `<option value="${a.id}" ${st.acc === a.id ? 'selected' : ''}>${h(a.name)}${a.is_active ? '' : ' (' + tr('مخفي', 'hidden') + ')'}</option>`).join('')}</select></div>
   <div style="flex:1;min-width:130px"><label>${tr('من', 'From')}</label><input id="ff" type="date" value="${st.from}"></div><div style="flex:1;min-width:130px"><label>${tr('إلى', 'To')}</label><input id="ft" type="date" value="${st.to}"></div>
   <div style="flex:1;min-width:140px"><label>${tr('النوع', 'Type')}</label><select id="fy"><option value="">${tr('الكل', 'All')}</option></select></div>
   <div style="flex:1;min-width:140px"><label>${tr('بحث', 'Search')}</label><input id="fq" value="${h(st.txt)}"></div></div></div><div id="fl" class="mut" style="margin-top:10px">…</div>`;
  const fl = v.querySelector('#fl'); let rows = [];
  const draw = () => {
    const ty = val(v, '#fy'), tx = val(v, '#fq').trim().toLowerCase(); st.type = ty; st.txt = tx;
    const sel = rows.filter(r => (!ty || r.source_type === ty) && (!tx || (String(r.description || '') + ' ' + r.accName + ' ' + r.entry_no).toLowerCase().includes(tx)));
    const inn = sel.reduce((a, r) => a + (r.is_voided || r.is_reversal ? 0 : Number(r.debit)), 0), out = sel.reduce((a, r) => a + (r.is_voided || r.is_reversal ? 0 : Number(r.credit)), 0);
    fl.innerHTML = `<div class="grid"><div class="stat"><div style="flex:1"><span>${tr('الداخل', 'In')}</span><b>${money(inn)}</b></div></div><div class="stat"><div style="flex:1"><span>${tr('الخارج', 'Out')}</span><b class="neg">${money(out)}</b></div></div><div class="stat"><div style="flex:1"><span>${tr('عدد الحركات', 'Count')}</span><b>${sel.length}</b></div></div></div>` +
      (sel.length ? sel.slice(0, 300).map(r => `<div class="card" style="margin-top:6px;${r.is_voided || r.is_reversal ? 'opacity:.6' : ''}"><div class="row" style="align-items:center;flex-wrap:nowrap"><div style="flex:1"><b>${h(srcL(r.source_type))}</b> <small class="mut">#${r.entry_no} · ${h(r.entry_date)} · 🏦 ${h(r.accName)}</small><br><small class="mut">${h(r.description || '')}</small>${r.is_voided ? ` <span class="tag bad">${tr('مُلغاة', 'Cancelled')}</span>` : r.is_reversal ? ` <span class="tag">${tr('قيد عكسي', 'Reversal')}</span>` : ''}</div><div style="white-space:nowrap"><b class="${Number(r.debit) ? '' : 'neg'}">${Number(r.debit) ? '+' + money(r.debit) : '−' + money(r.credit)}</b></div>${canW && r.voidable ? `<button class="auto" data-vc="${r.entry_id}">✖</button>` : ''}</div></div>`).join('') + (sel.length > 300 ? `<div class="mut">${tr('يظهر أول 300 فقط. ضيّق الفترة.', 'First 300 shown. Narrow the dates.')}</div>` : '') : `<div class="mut" style="margin-top:10px">${tr('لا توجد حركات', 'No transactions')}</div>`);
    fl.querySelectorAll('[data-vc]').forEach(b => b.onclick = async () => { const why = prompt(tr('سبب الإلغاء (مطلوب):', 'Reason for cancelling (required):')); if (!why || why.trim().length < 3) return; try { await rpc('void_cash_entry', { p_entry: b.dataset.vc, p_reason: why.trim() }); toast('✓ ' + tr('تم الإلغاء', 'Cancelled')); S.parties = null; S.accounts = null; load(); } catch { } });
  };
  const load = async () => {
    st.acc = val(v, '#fa'); st.from = val(v, '#ff'); st.to = val(v, '#ft'); if (!st.from || !st.to || st.from > st.to) { fl.textContent = tr('الفترة غير صحيحة', 'Invalid dates'); return; }
    fl.textContent = '…'; const list = st.acc ? accs.filter(a => a.id === st.acc) : accs; rows = [];
    try { const res = await Promise.all(list.map(a => rpc('account_statement_ex', { p_payment_account: a.id, p_from: st.from, p_to: st.to }).then(r => (r || []).filter(x => x.source_type !== 'opening').map(x => Object.assign({ accName: a.name }, x))))); res.forEach(r => rows.push(...r)); } catch { fl.textContent = tr('تعذّر التحميل', 'Could not load'); return; }
    rows.sort((a, b) => String(b.entry_date).localeCompare(String(a.entry_date)) || Number(b.entry_no) - Number(a.entry_no));
    const types = [...new Set(rows.map(r => r.source_type))]; const fy = v.querySelector('#fy'); fy.innerHTML = `<option value="">${tr('الكل', 'All')}</option>` + types.map(x => `<option value="${x}" ${st.type === x ? 'selected' : ''}>${h(srcL(x))}</option>`).join('');
    draw();
  };
  ['#fa', '#ff', '#ft'].forEach(s => { v.querySelector(s).onchange = load; }); v.querySelector('#fy').onchange = draw; v.querySelector('#fq').oninput = draw;
  load();
}

function acctInfoHtml(b, i) {
  i = i || {}; const L = [i.custodian_name ? `👤 ${tr('مسؤول الصندوق', 'Held by')}: <strong>${h(i.custodian_name)}</strong>` : `🏪 ${tr('عام للمحل', 'Shared (whole shop)')}`];
  if (b.kind !== 'cash') {
    if (i.bank_name) L.push(`🏦 ${h(i.bank_name)}`);
    if (i.holder_name) L.push(`${tr('باسم', 'In the name of')}: <strong>${h(i.holder_name)}</strong>`);
    if (i.account_number) L.push(`${b.kind === 'wallet' ? tr('رقم المحفظة', 'Wallet no.') : tr('رقم الحساب', 'Account no.')}: <strong dir="ltr" style="unicode-bidi:isolate">${h(i.account_number)}</strong>`);
  }
  return `<div class="mut" style="flex-basis:100%;font-size:13px;line-height:1.7;margin-top:6px;border-top:1px dashed var(--line);padding-top:6px">${L.map(x => `<div>${x}</div>`).join('')}</div>`;
}
async function acctDialog(v, ed) {
  const staff = await rpc('list_staff_pick').catch(() => []); const info = ed ? ed.info : {}; const kind0 = ed ? ed.kind : 'bank';
  const roleName = r => t('role_' + r);
  const m = modal(`<h2>${ed ? '✏️ ' + h(ed.name) : t('add_acc')}</h2>
   ${ed ? `<label>${t('acc_name')}</label><input id="en" value="${h(ed.name)}">` : `<label>${t('acc_name')}</label><div class="chips" id="pst" style="margin:4px 0">${accPresets().map((p, i) => `<button type="button" class="chip" data-pi="${i}">${h(p[0])}</button>`).join('')}</div><input id="n" placeholder="${tr('مثال: بنك فلسطين', 'e.g. Palestine Bank')}"><label>${t('acc_kind')}</label><select id="k"><option value="bank">${t('bank')}</option><option value="wallet">${t('wallet')}</option><option value="cash">${t('cash')}</option></select>`}
   <label>👤 ${tr('من المسؤول عنه؟', 'Who is in charge of it?')}</label>
   <select id="cu"><option value="">🏪 ${tr('عام للمحل (ليس لموظف معيّن)', 'Shared — whole shop (no specific employee)')}</option>${staff.map(u => `<option value="${u.user_id}" ${info.custodian_user_id === u.user_id ? 'selected' : ''}>${h(u.full_name)} (${h(roleName(u.role))})</option>`).join('')}</select>
   <div id="bk"><label>🏦 ${tr('اسم البنك', 'Bank name')}</label><input id="bn" value="${h(info.bank_name || '')}"></div>
   <div id="hd"><label id="hl">${tr('الحساب باسم من؟', 'Account in whose name?')}</label><input id="ho" value="${h(info.holder_name || '')}"></div>
   <div id="nm"><label id="nl">${tr('رقم الحساب / IBAN', 'Account no. / IBAN')}</label><input id="no" dir="ltr" value="${h(info.account_number || '')}"></div>
   <div class="row" style="margin-top:14px"><button class="pri" id="sv">${t('save')}</button><button id="cx">${t('cancel')}</button>${ed ? `<button id="hd2" class="auto">🗃 ${tr('إخفاء الصندوق', 'Hide box')}</button>` : ''}</div>`);
  const kindNow = () => ed ? ed.kind : val(m, '#k');
  m.querySelectorAll('[data-pi]').forEach(b => b.onclick = () => { const p = accPresets()[+b.dataset.pi]; const n = m.querySelector('#n'), k = m.querySelector('#k'); if (n) n.value = p[0]; if (k) { k.value = p[1]; k.dispatchEvent(new Event('change')); } });
  const fit = () => { const k = kindNow(); m.querySelector('#bk').style.display = k === 'bank' ? '' : 'none'; m.querySelector('#hd').style.display = k === 'cash' ? 'none' : ''; m.querySelector('#nm').style.display = k === 'cash' ? 'none' : ''; m.querySelector('#nl').textContent = k === 'wallet' ? tr('رقم المحفظة (الجوال)', 'Wallet number (phone)') : tr('رقم الحساب / IBAN', 'Account no. / IBAN'); m.querySelector('#hl').textContent = k === 'wallet' ? tr('اسم صاحب المحفظة (اختياري)', 'Wallet owner (optional)') : tr('الحساب باسم من؟', 'Account in whose name?'); };
  if (!ed) m.querySelector('#k').onchange = fit; if (!ed) m.querySelector('#k').value = kind0; fit();
  m.querySelector('#cx').onclick = () => m.remove();
  const hd2 = m.querySelector('#hd2'); if (hd2) hd2.onclick = async () => { const nz = Math.abs(ed.bal || 0) > 0.004; if (!confirm(nz ? tr('الصندوق فيه رصيد ' + money(ed.bal) + '. يُنصح بتحويله لصندوق آخر أولاً. إخفاؤه لا يحذف أي حركة وكشفه يبقى متاحاً. متابعة؟', 'This box has a balance of ' + money(ed.bal) + '. Hiding keeps all history. Continue?') : tr('إخفاء الصندوق؟ كشفه وحركاته تبقى محفوظة.', 'Hide this box? Its history stays.'))) return; try { await rpc('update_payment_account', { p_id: ed.id, p_active: false }); m.remove(); S.accounts = null; toast('✓'); viewCash(v); } catch { } };
  m.querySelector('#sv').onclick = async () => {
    const k = kindNow(); const cu = val(m, '#cu') || null, ho = val(m, '#ho').trim(), bn = val(m, '#bn').trim(), no = val(m, '#no').trim();
    if (!ed && !val(m, '#n').trim()) return toast(tr('اكتب اسم الحساب', 'Enter the account name'), true);
    if (k === 'bank' && (!ho || !no)) return toast(tr('للحساب البنكي اكتب: الحساب باسم من + رقم الحساب', 'For a bank account enter the account holder and the account number'), true);
    if (k === 'wallet' && !no) return toast(tr('اكتب رقم المحفظة', 'Enter the wallet number'), true);
    try {
      if (ed && val(m, '#en').trim() && val(m, '#en').trim() !== ed.name) await rpc('update_payment_account', { p_id: ed.id, p_name: val(m, '#en').trim() });
      if (ed) await rpc('update_payment_account_info', { p_id: ed.id, p_custodian: cu, p_holder: ho || null, p_bank: bn || null, p_number: no || null });
      else await rpc('create_payment_account_ex', { p_name: val(m, '#n').trim(), p_kind: k, p_custodian: cu, p_holder: ho || null, p_bank: bn || null, p_number: no || null });
      m.remove(); S.accounts = null; toast('✓ ' + t('saved')); viewCash(v);
    } catch { }
  };
}

EX.init();
langSwitch();


/* ---------- شريط إعلانات المنصة (يظهر للجميع) ---------- */
(function () {
  let list = [], timer = null;
  const KIND = { info: ['#2563eb', 'ℹ️'], warn: ['#d97706', '⚠️'], maint: ['#dc2626', '🛠️'] };
  const dismissed = () => { try { return JSON.parse(sessionStorage.getItem('absir_nt_x') || '[]'); } catch { return []; } };
  function draw() {
    let el = document.getElementById('absirNotice');
    const show = list.filter(n => !dismissed().includes(n.id));
    if (!show.length) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'absirNotice'; el.style.cssText = 'position:sticky;top:0;z-index:99999;font-family:inherit'; document.body.insertBefore(el, document.body.firstChild); }
    el.innerHTML = show.map(n => {
      const k = KIND[n.kind] || KIND.info; const msg = (LANG === 'en' && n.message_en) || (LANG === 'ms' && (n.message_ms || n.message_en)) || n.message;
      return `<div style="background:${k[0]};color:#fff;padding:10px 14px;display:flex;gap:10px;align-items:center;font-size:14px;line-height:1.6;border-bottom:1px solid rgba(255,255,255,.25)"><span>${k[1]}</span><span style="flex:1">${h(msg)}</span><button data-nx="${h(n.id)}" aria-label="x" style="background:rgba(255,255,255,.2);color:#fff;border:0;border-radius:6px;min-height:0;width:auto;padding:2px 9px;cursor:pointer">✕</button></div>`;
    }).join('');
    el.querySelectorAll('[data-nx]').forEach(b => b.onclick = () => { try { const d = dismissed(); d.push(b.dataset.nx); sessionStorage.setItem('absir_nt_x', JSON.stringify(d)); } catch { } draw(); });
  }
  async function poll() {
    if (!navigator.onLine || document.hidden) return;
    try { const { data, error } = await sb.rpc('get_active_notices'); if (!error && Array.isArray(data)) { list = data; draw(); } } catch { }
  }
  window.NoticeBar = { refresh: poll };
  poll(); timer = setInterval(poll, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });
})();

/* ---------- ربط بوسطة (كل متجر بمفتاحه الخاص؛ المفتاح لا يعود للمتصفح) ---------- */
const BOSTA = (() => {
  const call = async body => {
    const { data, error } = await sb.functions.invoke('bosta', { body });
    if (error) { let m = error.message; try { const j = await error.context.json(); if (j && j.error) m = j.error; } catch { } throw new Error(m); }
    return data;
  };
  const st = { on: false, loaded: 0 };
  const egOnly = () => String((S.ctx && S.ctx.tenant && S.ctx.tenant.currency_code) || '').toUpperCase() === 'EGP';
  const load = async () => { if (!egOnly()) { st.on = false; return; } if (Date.now() - st.loaded < 60000) return; try { st.on = !!(await rpc('bosta_status')); st.loaded = Date.now(); } catch { st.on = false; } };
  const settings = async v => {
    if (!egOnly()) return;
    await load();
    const c = document.createElement('div'); c.className = 'card';
    c.innerHTML = `<h3 style="margin-top:0">🚚 ${tr('الشحن عبر بوسطة (مصر)', 'Shipping with Bosta (Egypt)')}</h3>
     <p class="mut" style="margin:0 0 8px">${tr('افتح حساباً خاصاً بمحلك عند بوسطة، وانسخ مفتاح API من لوحة حسابهم ثم الصقه هنا. الشحنات والتحصيل يذهبان لحسابك أنت مباشرة. المفتاح يُحفظ على السيرفر فقط ولا يظهر لأحد بعد الحفظ.', 'Open your own Bosta account, copy the API key from their dashboard and paste it here. Shipments and cash collection go to your own account. The key is stored on the server only and is never shown again.')}</p>
     <div>${st.on ? '✅ ' + tr('الحساب مرتبط', 'Connected') : '⚪ ' + tr('غير مرتبط', 'Not connected')}</div>
     <label>${tr('مفتاح API الخاص بك', 'Your API key')}</label><input id="bk" type="password" autocomplete="off" dir="ltr" placeholder="${st.on ? '••••••••' : ''}">
     <div class="row" style="margin-top:8px"><button id="bsv" class="pri">${tr('حفظ المفتاح واختبار الاتصال', 'Save key & test')}</button>${st.on ? `<button id="brm" class="bad">${tr('فصل الحساب', 'Disconnect')}</button>` : ''}</div>`;
    v.appendChild(c);
    c.querySelector('#bsv').onclick = async () => {
      const k = c.querySelector('#bk').value.trim(); if (!k) return toast(tr('الصق المفتاح أولاً', 'Paste the key first'), true);
      try {
        await rpc('bosta_save_key', { p_key: k }); c.querySelector('#bk').value = ''; st.loaded = 0;
        try { await call({ action: 'test' }); toast('✓ ' + tr('تم الربط والاتصال سليم', 'Connected and working')); }
        catch { toast(tr('تم حفظ المفتاح لكن بوسطة لم تقبله. تأكد من نسخه كاملاً.', 'Key saved but Bosta did not accept it. Check you copied it fully.'), true); }
        await load(); S.route = 'settings'; render();
      } catch { }
    };
    const rm = c.querySelector('#brm');
    if (rm) rm.onclick = async () => { if (!confirm(tr('فصل حساب بوسطة؟ الشحنات السابقة تبقى محفوظة.', 'Disconnect Bosta? Past shipments stay recorded.'))) return; try { await rpc('bosta_remove_key'); st.loaded = 0; await load(); S.route = 'settings'; render(); } catch { } };
  };
  const dialog = async inv => {
    let rows = []; try { rows = await q(sb.from('bosta_shipments').select('id,tracking_no,status,cod,created_at,last_error').eq('invoice_id', inv.id).order('created_at', { ascending: false })); } catch { }
    const p = inv.parties || {};
    const m = modal(`<h2>🚚 ${tr('شحن عبر بوسطة', 'Ship with Bosta')} #${inv.invoice_no}</h2>
     ${rows.length ? `<div class="card">${rows.map(r => `<div class="row"><div><b dir="ltr">${h(r.tracking_no || '—')}</b> <span class="tag ${r.status === 'failed' ? 'bad' : 'ok'}">${h(r.status)}</span>${r.last_error ? `<div class="mut" style="font-size:12px">${h(r.last_error)}</div>` : ''}</div>${r.tracking_no ? `<button class="auto" data-rf="${r.id}">🔄</button>` : ''}</div>`).join('')}</div>` : ''}
     <label>${tr('اسم المستلم', 'Receiver name')}</label><input id="bn" value="${h(p.name || '')}" maxlength="80">
     <label>${tr('هاتف المستلم', 'Receiver phone')}</label><input id="bp" dir="ltr" value="${h(p.phone || '')}" maxlength="20" inputmode="tel">
     <label>${tr('المدينة (رمز بوسطة مثل EG-01)', 'City (Bosta code e.g. EG-01)')}</label><input id="bc" dir="ltr" value="EG-01" maxlength="20">
     <label>${tr('العنوان بالتفصيل', 'Full address')}</label><input id="ba" value="${h(inv.address || '')}" maxlength="250">
     <label>${tr('المبلغ المطلوب تحصيله عند الاستلام', 'Cash to collect on delivery')}</label><input id="bd" type="number" min="0" step="any" inputmode="decimal" value="${Number(inv.due_amount) || 0}">
     <label>${tr('ملاحظات', 'Notes')}</label><input id="bt" maxlength="250">
     <div class="row" style="margin-top:12px"><button id="bgo" class="pri">${tr('إنشاء الشحنة', 'Create shipment')}</button><button id="bcx">${t('close')}</button></div>`);
    m.querySelector('#bcx').onclick = () => m.remove();
    m.querySelectorAll('[data-rf]').forEach(b => b.onclick = async () => { try { const r = await call({ action: 'refresh', id: b.dataset.rf }); toast('✓ ' + r.status); m.remove(); dialog(inv); } catch (e) { toast(e.message, true); } });
    m.querySelector('#bgo').onclick = async ev => {
      const b = ev.currentTarget; b.disabled = true;
      try {
        const r = await call({ action: 'create', invoice_id: inv.id, name: val(m, '#bn'), phone: val(m, '#bp'), city: val(m, '#bc'), address: val(m, '#ba'), cod: Number(val(m, '#bd')) || 0, notes: val(m, '#bt') });
        toast('✓ ' + tr('تم إنشاء الشحنة', 'Shipment created') + (r.tracking ? ' · ' + r.tracking : '')); m.remove();
      } catch (e) { toast(e.message, true); b.disabled = false; }
    };
  };
  const o = { settings, dialog, load }; Object.defineProperty(o, 'on', { get: () => st.on });
  window.BOSTA = o; return o;
})();

/* إرشاد المحل الجديد لإنشاء أول فاتورة (يظهر فقط إذا لا توجد أي فاتورة، ويُخفى بعد أول فاتورة) */
async function firstInvoiceCard(v) {
  if (!['owner', 'manager', 'cashier'].includes(role()) || isRO() || S.offline || !navigator.onLine || S.ctx.support_session) return;
  const tid = S.ctx.tenant_id; let k = 'absir_fi:' + tid;
  try { if (localStorage.getItem(k) === 'done' || sessionStorage.getItem(k + ':x')) return; } catch { }
  const q0 = S.quiet; S.quiet = true; let n = 0;
  try { const r = await sb.from('sales_invoices').select('id', { count: 'exact', head: true }).eq('tenant_id', tid); n = r.count || 0; } catch { return; } finally { S.quiet = q0; }
  if (n > 0) { try { localStorage.setItem(k, 'done'); } catch { } return; }
  if (S.route !== 'home' || !v.isConnected) return;
  const el = document.createElement('div'); el.className = 'card'; el.style.cssText = 'border:2px solid #16a34a;margin-bottom:12px;background:linear-gradient(135deg,#f0fdf4,#fff)';
  el.innerHTML = `<div class="row" style="flex-wrap:nowrap;align-items:center"><div style="flex:1"><b>🧾 ${tr('جرّب أول فاتورة بيع الآن، تأخذ أقل من دقيقة', 'Make your first sale invoice now — it takes under a minute')}</b>
    <div class="mut" style="margin-top:4px">${tr('اختر صنفاً أو امسح باركود، اضغط حفظ، وشاهد كيف يتحدّث المخزون والأرباح والتقارير فوراً.', 'Pick a product or scan a barcode, press save, and see stock, profit and reports update instantly.')}</div></div>
    <div style="display:flex;flex-direction:column;gap:6px"><button class="pri auto" id="fi_go">🚀 ${tr('ابدأ الفاتورة', 'Start invoice')}</button><button class="auto" id="fi_x" style="min-height:32px">${tr('لاحقاً', 'Later')}</button></div></div>`;
  const hb = v.querySelector('.hero'); if (hb && hb.nextSibling) v.insertBefore(el, hb.nextSibling); else v.prepend(el);
  el.querySelector('#fi_go').onclick = () => { try { window.__trackEv && __trackEv('first_invoice_cta'); } catch { } S.route = 'sell'; location.hash = 'sell'; render(); };
  el.querySelector('#fi_x').onclick = () => { try { sessionStorage.setItem(k + ':x', '1'); } catch { } el.remove(); };
}
