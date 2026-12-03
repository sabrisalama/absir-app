# HANDOFF — أَبْصِر للمحاسبة

Static HTML/JS PWA (ar/en/ms). Supabase project `ohxtdqmjsjxiwwisfvun`. Cloudflare Worker (absir.app), auto-deploy on push to `main`. Bump `APP_VERSION` (config.js) and `V` (sw.js) on every release.

## Rules from the owner (Sabri)
- Fix errors at once without losing data; additive SQL only.
- Never change the existing Facebook ad or any budget without approval.
- Propose important updates daily and ask first. Daily report in chat + Gmail.
- Simple Arabic, one step at a time (user is usually on mobile).
- All shops in the DB are the owner's own tests.

## Recent releases (1.9.58 → 1.9.73)
- 1.9.72: official mail admin@absir.app: shown on contact pages (about.js, legal.html), `SUPPORT_EMAIL` in config.js.
- 1.9.73: sticky bottom bar (demo + WhatsApp) on about page for mobile (about.js, about.css).

- 1.9.74/1.9.75: restaurant demo (`/?demo=restaurant`, `demo_start('restaurant')` + `private.demo_seed_restaurant`, images `demo/r01..r24.svg`, `ro1..3.svg`) and restaurant-style online store (`showMenu` in store.html: order-type pills delivery/takeaway/dine-in, menu sections, add-ons sheet, sticky cart bar). Supermarket demo unchanged.

## Email system
- Cloudflare Email Routing: admin@absir.app -> Email Worker `little-violet-5dff` -> parses MIME, POSTs to edge function `inbound_mail` (header `x-mail-key`, SHA-256 compared) then forwards to the owner's Gmail.
- Edge function `send_mail` (verify_jwt=true, super_admin only), SMTP Gmail with secret `GMAIL_APP_PASSWORD` (set by owner in dashboard — never paste in chat).
- Tables: `inbound_emails`, `sent_emails` (RLS on, service_role grants only). RPCs: `mail_list`, `mail_get`, `mail_set`, `mail_unread`, `mail_sent_list` (super_admin only).
- Admin UI: `mail.js` (global `MAIL`), tab 📧 in admin2.js; script tag added to every html that loads admin2.js; `mail.js` in sw.js FILES.

## Security
- Fixed (Dec 2026): 11 trigger/guard functions in schema `private` now have `search_path = public, pg_temp`.
- Remaining owner tasks: enable leaked-password protection in Supabase Auth; many public RPCs are intentionally anon-callable (portal/public).

## Marketing
- Promo images/reels are in `promo/` (served at absir.app/promo/...). Posting to the Facebook Page goes through Windsor `facebook_organic` (page 100938838797646).
- Ads: old campaign paused with approval; WhatsApp campaign (120250721754320513, $10 / 3 days) is the active one.

## v1.9.77 — restaurants: own portal, QR menu, kitchen & hall
- restaurant.html (ABSIR_MODE=restaurant), manifest-restaurant.json; restaurant accounts redirect to it.
- qr.js (offline QR encoder, byte mode ECC-M v1-10; verified with OpenCV). storeadmin.js tab "منيو QR": general + per-table codes (store.html#/slug/t/<table>) → store pre-selects dine_in + table.
- kitchen.js: route 'kitchen' (nav for restaurant owner/manager/cashier/storekeeper). DB: portal_orders.kitchen_status (preparing/ready/served), RPCs kitchen_list(), kitchen_set(order,status). Same order_no at cashier/kitchen/hall. Chef = role storekeeper (label "أمين مخزن / شيف المطبخ"); hall gets toast+beep when an order turns ready (polls every 20s).

## v1.9.78 — waiter role
- profiles.role now allows 'waiter' (add_staff/update_staff/assign_user/admin_update_user accept it). waiter_place_order(table, lines, note) creates a portal_order (created_by_name) → appears at cashier orders + kitchen. portal_orders.kitchen_log keeps who started/ready/served. The invoice itself is created when the cashier approves (payment collected) — not before.
- about.js: restaurants section (id 'restaurants') with site/rest_{menu,kitchen,waiter,qr}_{d,m}.webp (rendered from real components with demo data via a Playwright harness). admin2.js login-links list includes /restaurant.html.

## v1.9.79–1.9.82 — restaurant demo & portal
- demo_seed_restaurant extras (fake staff `demo-*@demo.absir.invalid`, deleted by demo_cleanup after 3h, tables/delivery/paid invoices); portal auto-login for `sham-` demos (`#/slug/2`); portal restaurant menu (`showMenu` in portal.html).

## v1.9.83 — wholesale portal + sales reps
- wholesale.html (ABSIR_MODE=wholesale, manifest-wholesale.json, theme #0f766e): own login/signup (only business_type `wholesale`), shop mode no longer offers wholesale; accounts redirect to their portal. Demo: `wholesale.html?demo=wholesale` → `demo_start('wholesale')` (slug `jumla-…`, `private.demo_seed_wholesale`: wholesale prices, 2 fake reps with customers + real invoices created by impersonating the rep via request.jwt.claims, receipts).
- Rep = role `cashier` + `profiles.is_rep` (+ `rep_commission` %). `parties.rep_id` (trigger `parties_set_rep` assigns the creating rep). RLS: `parties_select` lets a rep see only customers with rep_id = self (invoices/receipts already own-only via created_by). Cashier-class RPCs therefore work unchanged for reps; invoices are immutable (guard_documents) so never UPDATE them.
- add_staff/update_staff accept role `rep` (stored as cashier+is_rep); list_staff returns 'rep'; my_context has is_rep/rep_commission. New RPCs: rep_summary(from,to), rep_customers(rep), assign_customer_rep, set_rep_commission.
- Client: rep.js (`REP.me` = rep's sales/commission screen, `REP.view` = owner "المندوبون" with commission edit + assign-customers modal). Rep nav = sell, customers (عملائي, balances visible), invoices, repme, quotes; S.tier defaults to wholesale for wholesale tenants/reps; owner nav 'reps' shows for wholesale or when reps exist. Role `rep` is offered in the staff screen for all types except restaurant/delivery/generator.
- Site: about.js 'wholesale' section (site/whl_{reps,me,assign}_{d,m}.webp from /tmp/sb harness2.html), ENTRY card, demo buttons; admin2.js login-links include /wholesale.html.

## v1.9.84 — rep pay, permissions, cash box; clothing wholesale demo
- profiles.rep_pay_type (commission|salary|both) + rep_salary (+ rep_commission %); RPC set_rep_pay. Salary accrues by days of the report period (1/30 per day). rep_summary now returns pay_type, salary, salary_due, commission, perms, box_id, box_balance.
- Rep cash box = payment_accounts row (kind cash) with custodian_user_id = rep (private.ensure_rep_box, created by add_staff/update_staff for role rep). Triggers (BEFORE INSERT) enforce: rep payments (sales_payments, receipts) only into his own box; receipts only kind customer_payment; perms sell/collect/newcust (profiles.perms false = blocked; set_staff_perms whitelist extended). Owner receives with existing transfer_funds(box → main account) from rep.js "استلام من صندوقه". Client: loadAccounts() filters to own box for reps.
- Demo `jumla-*` is now a clothing wholesale company (private.demo_seed_wholesale builds products with دزينة/كرتونة units, customers, owner sales, 2 reps with boxes via claims impersonation, a handover transfer). Errors there are NOT swallowed.
- Login pages: modeLink() renders small pill buttons (shop/delivery/restaurant/wholesale/generator).
- Staff perms modal for a rep shows REP_KEYS (sell, collect, newcust, discount) only.

## v1.9.86 — حقول المشترك في المولد
- أعمدة جديدة في gen_subscribers: lat,lng,panel_no,sub_code,whatsapp,wa_prefix(972/970),deposit,entry_fee_amt,meter_type,id_no.
- RPC جديد gen_subscriber_extra (يُستدعى بعد gen_subscriber_save)؛ gen_list_subscribers يرجّع الحقول.
- نوع الساعة: datalist من الأنواع المحفوظة سابقاً. زر 💬 واتس و🗺️ خريطة في بطاقة المشترك. _headers: geolocation=(self) لزر "موقعي".

## v1.9.87–1.9.88
- كفيل للمشترك (guarantor, guarantor_phone) عبر gen_subscriber_guarantor؛ التأمين محجوز لا يدخل الرصيد.
- gen_subscriber_joined (تاريخ بداية الاشتراك)؛ فورمة المشترك أُعيد ترتيبها بأقسام (بيانات/اشتراك وعداد/رسوم وضمان). حقل رسوم الاشتراك صار واحداً (فارغ=العام) ويُخزَّن في entry_fee_amt.
- set_shop_name (owner فقط) + بطاقة اسم المحل EX.nameCard في الإعدادات وإعدادات المولد؛ الشعار كان موجوداً (EX.logoCard) وأضيف لإعدادات المولد.

## v1.9.89 — طلب الاشتراك
- gen_apply2 (anon) يستقبل extra: id_no, wa, wa_prefix, lat/lng, amps, deposit, guarantor(+phone) — لا رسوم اشتراك (يحددها المالك). gen_requests.extra jsonb.
- gen_request_status(slug,no,phone): الزبون يتتبّع طلبه ويقرأ رسالة المالك (result_note). المالك يكتب الرسالة من بطاقة الطلب ويرسلها واتساب.
- فورمة المشترك: "دفع رسوم الاشتراك الآن" يسأل عن الحساب ثم gen_collect. التأمين المدفوع لا يُقيَّد محاسبياً بعد (لا يوجد حساب التزامات تأمين).

## v1.9.90 — دفعات المشترك
- gen_sub_receive(p_sub, p_payments[{kind:fee|deposit,amount,account}]): الرسوم عبر gen_collect، والتأمين قيد (مدين الصندوق / دائن حساب 2140 sub_deposits "تأمينات المشتركين" يُنشأ عند الحاجة عبر ensure_account) + جدول gen_sub_deposits.
- فورمة المشترك: أسطر دفعات متعددة (نوع/مبلغ/صندوق) + زر "إضافة صندوق" (create_payment_account).

## v1.9.91 — خريطة الطبلونات
- زر 🗺️ الطبلونات في شاشة المشتركين: قائمة الطبلونات (عدد المشتركين + مجموع الرصيد) → الضغط يعرض مشتركي الطبلون بأسمائهم → الضغط على مشترك يفتح كشفه. رقم المشترك الافتراضي = رقم العداد (sub_code يُملأ منه إن تُرك فارغاً).

## v1.9.92 — خريطة الطبلونات الحقيقية
- Leaflet عبر Common.loadLeaflet داخل نافذة الطبلونات: علامة لكل طبلون (متوسط إحداثيات مشتركيه) ورقمه؛ الضغط يفتح مشتركيه. زر "من الخريطة" في فورمة المشترك (Common.pickLocation).
- _headers CSP: أضيف unpkg.com (script/style/img) وtile.openstreetmap.org (img) — كانت محجوبة وتكسر منتقي الخريطة القديم أيضاً.

## v1.9.93 — حذف المشترك
- gen_subscriber_delete (owner/manager): حذف نهائي إذا لا سجل (فواتير/دفعات/قراءات/رسوم/تأمين/تذاكر/قيود)، وإلا status='ended'. زر 🗑️ في بطاقة المشترك.

## v1.9.94 — رسوم الاشتراك إيراد
- gen_sub_receive: رسوم الاشتراك الآن قيد (مدين الصندوق / دائن 4173 generator_connection "إيراد رسوم الاشتراك (التشبيك)") ولا تمر بذمة المشترك؛ وتُنقص entry_fee_pending لتفادي التحصيل المزدوج. gen_sub_deposits.kind.
- ملاحظة: دفعة 100 قديمة (note='رسوم اشتراك' عبر gen_collect) لمشترك في tenant 2ee22dea… تحتاج إلغاء يدوي من المالك ثم إعادة الإدخال.

## v1.9.95 — حذف دورة قراءة
- gen_cycle_delete (owner/manager): تُحذف الدورة وقراءاتها فقط إن لم تصدر لها فواتير. زر 🗑️ داخل شاشة الدورة.

## v1.9.96 — إلغاء حركة من كشف الصندوق
- account_statement_ex (يضيف entry_id/voidable/is_voided) + void_cash_entry(entry, reason): يوجّه الإلغاء حسب source_type (sale/purchase/receipt/payment_voucher/expense_bill/partner_tx/gen_payment/gen_invoice/gen_fuel) وgen_deposit/gen_conn_fee (قيد عكسي + إعادة entry_fee_pending) وtransfer (reverse_journal مباشرة).
- الواجهة: showAccDoc في app.js تعرض قائمة "إلغاء حركة" تحت كشف الصندوق.

## v1.9.97 — إرجاع مبلغ للمشترك
- gen_refund(sub, amount, account, mode: debt|discount|deposit, note) + gen_refund_void + gen_deposit_balance + جدول gen_refunds. debt: مدين الذمم؛ discount: مدين 4130 خصم مسموح به؛ deposit: مدين 2140 (ضمن المتاح). كلها دائن الصندوق. gen_statement يعيد deposit_balance وعناصر type=refund. void_cash_entry يدعم gen_refund.
- الواجهة: زر "إرجاع مبلغ للمشترك" في كشف المشترك، وسؤال "كيف تسجّله؟".

## v1.9.98 — صفحة «قبض إيراد» (geninc, GEN.income)
عميل(مشترك): تأمين/رسوم اشتراك → gen_sub_receive، تحصيل دفعة → gen_collect؛ شريك → partner_transaction(contribution)؛ مورد → create_receipt(supplier_receipt)؛ موظف/آخر → create_receipt(other_income). دائماً يسأل عن الصندوق + زر إضافة صندوق.

## v1.9.99 — التأمين العام في السعر والرسوم (gen_settings.default_deposit, gen_set_deposit/gen_get_deposit) ويُعبّأ تلقائياً عند إضافة مشترك جديد.

## v1.9.100 — خريطة الطبلونات: الخريطة تظهر دائماً، جدول gen_panels (موقع/عنوان/نوع/مقاس/ملاحظات) + gen_panel_save/gen_panels_info، خط يربط الطبلونات، تعديل من شاشة الطبلون.

## v1.9.101 — كشف المشترك: 📤 أرسل آخر فاتورة + 👋 أول قراءة + رابط صفحته (واتساب).

## v1.9.102 — ترتيب المشتركين (تسلسلي/رقم المشترك/الرصيد/تاريخ الاشتراك/الاسم/الطبلون) في قائمة المشتركين.

## v1.9.103 — الطبلونات كشبكة عنكبوتية SVG (المولد بالوسط ← طبلونات ← مشتركون، بدون خريطة جغرافية)، وأزرار واتساب (واتساب/آخر فاتورة/أول قراءة+رابط) على بطاقة كل مشترك (waSend).

## v1.9.104 — تعديل صفحة طلب الاشتراك: gen_settings.join_cfg، RPCs gen_join_cfg_set/get (مالك/مدير) وgen_join_cfg(slug) (عام). عنوان/نص ترحيب/ملاحظة + لكل حقل (ظاهر/مطلوب/مخفي). التطبيق من جهة المتصفح فقط (gen-join.html).

## v1.9.105 — إصلاح مقدمة واتساب (972/970): gen_statement لا يرجع whatsapp/wa_prefix فنأخذها من S.gsubs في waSend وكشف المشترك.

## v1.9.106 — رسالة الترحيب (أول قراءة) صارت مفصّلة: اسم المحل، رقم المشترك/العداد، القراءة الأولى، الطبلون، الأمبير، السعر، تاريخ الاشتراك، التأمين، الرابط.

## v1.9.107 — رسالة الترحيب: إزالة رقم العداد والطبلون والأمبير وتاريخ الاشتراك والإيموجي.

## v1.9.108 — شبكة الطبلونات: كتابة «طبلون N» وعدد المشتركين تحت كل دائرة.

## v1.9.109 — شبكة الطبلون: الضغط على مركز الطبلون يرجع للخريطة، والضغط على مشترك يفتح قائمة (تسجيل عطل / إضافة رسوم / كشف). faultModal(subId) يسأل «هل عليه رسوم؟» ويضيفها عبر gen_add_charge؛ chargeModal مستخرجة؛ طلب الدعم الجديد في صفحة الدعم يستخدم faultModal.

## v1.9.110 — شبكة الطبلونات بشكل مخطط شبكة (مربع المولد ← لوحة توزيع بمنافذ ← خطوط زرقاء ← دوائر، دليل رموز، صفوف من 7).

## v1.9.111 — أكثر من مولد للشركة: جدول gen_generators + gen_panels.generator_id، RPCs gen_generator_save/list/delete، gen_panel_set_generator، gen_panels_info2. الخريطة: الشركة ← مولدات ← طبلونات ← مشتركون. وإصلاح وضوح دليل الرموز والخطوط (direction=ltr للـSVG). لم تُربط المحروقات/التكاليف بكل مولد بعد.

## v1.9.112 — لوحة المولد: إجمالي الصناديق (report_payment_accounts) + زر خريطة المولد (S.gopen='pnl' يفتح الطبلونات تلقائياً).

## v1.9.113 — لوحة المولد: الصناديق (قابلة للطي) + زر الخريطة مصغّرين بالأعلى؛ تحصيل اليوم/الشهر يشمل الفواتير+رسوم الاشتراك+التأمين+الإيرادات (gen_dashboard_money).

## v1.9.114 — نظام الأعطال والصيانة + الرسائل:
- DB: gen_ticket_ext (scope subscriber/panel/generator/line/other، cost_items، review_status، expense_bill، charge_decision)، RPCs gen_ticket_scope / gen_ticket_complete (الفني يكتب تمت الصيانة + التكلفة) / gen_tickets_list2 / gen_ticket_review (المحاسب يعتمد مصروف عبر create_expense_bill ويقرر الرسوم عبر gen_add_charge). اختُبر برول باك: مصروف 50 من الصندوق + رسم 25 على المشترك.
- UI: faultModal (نطاق العطل)، completeModal، reviewModal، فلتر «بانتظار الاعتماد» بصفحة الدعم، شارة أعطال مفتوحة (برتقالية) على خريطة المولد/الطبلون/المشترك، أزرار عطل على الطبلون/المولد.
- الرسائل: gen_settings.msg_cfg + gen_msg_cfg_set/get، صفحة genmsg (GEN.msgs) لتحرير نص 5 رسائل (ترحيب/فاتورة/سند قبض/رسم/عطل) برموز {name} {shop}…، السطر الفارغ يُحذف. waSend(id,kind,ex) صار يستعمل القوالب. الترحيب الافتراضي بدون سعر الكيلو والتأمين.

## v1.9.115 — prefetchAll لحساب المولد: يحمّل شاشات المولد فقط (كان يحمّل شاشات السوبرماركت ومئات كشوف الأطراف فيزاحم الاتصال ويسبب AbortError/تحتاج إنترنت).

## v1.9.116 — أزرار وصول سريع لصفحة الرسائل (المشتركون + لوحة المولد).

## v1.9.117 — رسائل الفاتورة/السند/الرسم مفصّلة
- RPC `gen_invoice_msg(p_sub, p_invoice)`: تواريخ القراءتين، الكمية، السعر، الرصيد السابق والحالي (مُختبر بالتراجع).
- الرصيد يُكتب «على حضرتكم X» أو «لحضرتكم X» أو «مسدّد».
- سند القبض: الرصيد السابق / المبلغ المستلم / الرصيد المتبقي. الرسم: الرصيد قبل الرسم / قيمة الرسم / الرصيد الحالي.
- القوالب المحفوظة سابقاً تبقى كما هي؛ زر «الرجوع للنص الافتراضي» يحمّل الجديد.

## v1.9.118 — صلاحيتا «شريك» و«إدارة كاملة»
- عمود `profiles.staff_kind` ('full' | 'partner'). إدارة كاملة = role owner + staff_kind full (كل صلاحيات المالك). شريك = role support_readonly (عرض فقط) + staff_kind partner.
- أُعيد تعريف add_staff/update_staff/list_staff (نفس التواقيع). فقط المالك الأصلي يضيف/يعدّل الشريك والإدارة الكاملة. يُحسبان ضمن حصة المستخدمين.
- لم تُختبر بحساب حقيقي (تحتاج تسجيل دخول).

## v1.9.119 — إخفاء خيارَي شريك/إدارة كاملة مؤقتاً
- الخياران مخفيان من القائمة لأن قاعدة البيانات تمنعهما: القيد `one_owner_per_tenant` (مالك واحد) والقيد `profiles_role_check` (لا يقبل support_readonly). الدالات (add_staff/update_staff/list_staff) والعمود staff_kind والفهرس الجديد one_true_owner_per_tenant جاهزة.
- المطلوب: `drop index public.one_owner_per_tenant;` وتعديل profiles_role_check ليقبل 'support_readonly' (الحذف رُفض من أداة SQL)، ثم إعادة 'partner','full' إلى RL في viewStaff.

## v1.9.120 — ربط Twilio (لكل محل حسابه)
- جدول `tenant_twilio` (RLS مفعّل بلا سياسات، لا وصول مباشر)، RPCs: twilio_cfg_set/get/delete (set/delete للمالك فقط؛ get لا يُرجع التوكن).
- Edge function `twilio_send` (verify_jwt): يتحقق من الدور (owner/manager/accountant/cashier)، يقرأ مفاتيح المحل بـ service role، يرسل عبر Twilio Messages API (WhatsApp أو SMS).
- الواجهة: صفحة الرسائل (genmsg) فيها بطاقة الربط + إرسال تجربة؛ waSend يرسل عبر Twilio إن كان مربوطاً (مع تأكيد) وإلا يفتح wa.me.
- قيد واتساب: خارج نافذة 24 ساعة يلزم قوالب معتمدة (ContentSid) — غير مدعوم بعد، النص الحر فقط. لم يُختبر بحساب Twilio حقيقي. التوكن مخزّن نصاً في الجدول (يُفضّل لاحقاً تشفيره).

## v1.9.121 — الإرسال التلقائي عبر Twilio
- خيارات تشغيل/إيقاف في صفحة الرسائل لـ: الفاتورة (عند إصدار الدورة)، سند القبض (gen_collect)، الرسم، إنجاز الصيانة. تُخزَّن في gen_settings.msg_cfg.auto (RPC جديد gen_msg_auto_set؛ gen_msg_cfg_set يحفظ auto).
- التنفيذ من جهة العميل (autoSend) فقط عندما يكون Twilio مربوطاً والخيار مفعّلاً؛ يعمل فقط حين يُنفَّذ الحدث من التطبيق (ليس من خادم). لم يُختبر بحساب Twilio حقيقي.

## v1.9.122 — منع تكرار المشترك بالضغط المزدوج
- زر الحفظ يُعطَّل 5 ثوانٍ بعد الضغط؛ gen_subscriber_save يرفض نفس (الاسم+الهاتف+العداد) خلال 30 ثانية.
- مشتركان مكرّران قديمان (اسامة تست رقم 9 و10) يحذفهما المالك يدوياً.

## v1.9.123 — صفحة الرسائل: بطاقتا Twilio والإرسال التلقائي فوق القوالب
- خيارات الإرسال التلقائي تُحفظ فور تغييرها؛ منع الملء التلقائي للمتصفح في حقلي SID/Token.

## v1.9.124 — الحركات المالية + الصناديق + تبويبا الرسائل
- صفحة «الحركات المالية» (viewFin، تبويب داخل الصناديق، route fin): كل حركات الصناديق مع فلاتر (الصندوق/الفترة/النوع/بحث) وإلغاء الحركة (void_cash_entry).
- الصناديق: الضغط على بطاقة الصندوق يفتح كشفه؛ في ✏️ يمكن تغيير الاسم و«إخفاء الصندوق» (update_payment_account is_active=false، لا حذف)، وقسم «صناديق مخفية» يعرض كشفها وزر إظهار.
- الرسائل: تبويبان «إعدادات الإرسال» (Twilio + التلقائي) و«محتوى الرسائل».
- لم تُختبر الواجهات بحساب مسجّل.

## v1.9.125 — زر «بياناته» للمشترك
- RPC `gen_sub_summary(p_sub)` (مختبر بالقراءة فقط لم يُستدعَ بعد): التأمين المطلوب/المدفوع/المتبقي، رسوم الاشتراك المطلوبة/المدفوعة/غير المدفوعة (entry_fee_pending تُضاف للفاتورة القادمة)، إجمالي الفواتير والمدفوع والرصيد.
- التأمين غير المدفوع لا يُسجَّل ديناً (يظهر «المتبقي» فقط).

## v1.9.126 — إخفاء الرقم التسلسلي بجانب اسم المشترك
- بجانب الاسم يظهر رقم المشترك اليدوي (sub_code) فقط؛ الرقم التلقائي مخفي (بقي في صفحات القراءات).

## v1.9.127 — تعديل إيميل الموظف
- Edge function `staff_email` (verify_jwt): المالك فقط، لموظف من نفس المحل (ليس المالك)، عبر admin.updateUserById مع email_confirm. حقل الإيميل في نافذة ✏️ بصفحة المستخدمين. لم يُختبر فعلياً.

## v1.9.127 — تعديل إيميل الموظف
- Edge function `staff_email` (verify_jwt): المالك فقط، لموظف من نفس المحل (ليس المالك)، عبر admin.updateUserById مع email_confirm. حقل الإيميل في نافذة ✏️ بصفحة المستخدمين (viewStaff). لم يُختبر فعلياً.

## v1.9.128 — تعديل اسم وإيميل أي مستخدم (بما فيهم المالك) من لوحة الإدارة
- RPC `admin_set_user_profile(p_user_id,p_name,p_email)`: super_admin أو platform_staff بصلاحية users؛ يعدّل profiles.full_name وauth.users.email وauth.identities، يلغي جلسات المستخدم، ويسجّل في admin_log. زر ✏️ في جدول المستخدمين بصفحة المحل في لوحة الإدارة. لم يُجرَّب بعد بحساب إدارة.

## v1.9.129 — إعدادات الطابعة (كل الأنواع)
- `PRN` (localStorage `absir_prn`، لكل جهاز): نوع الورق الافتراضي (يسأل/A4/80/58)، طباعة الفاتورة تلقائياً بعد البيع، تذكرة المطبخ تلقائياً (للمطعم). printChoose يتخطى نافذة الاختيار إذا حُدد افتراضي، ونافذة الاختيار فيها «اعتمد دائماً».
- بطاقة «الطابعة» في الإعدادات + طباعة تجريبية + تحميل اختصار .bat يشغّل Chrome بـ --kiosk-printing (يطبع للطابعة الافتراضية بلا نافذة).
- لم تُجرَّب على طابعة فعلية. الطباعة الصامتة من الويب غير ممكنة بدون هذا الخيار؛ WebUSB/ESC-POS المباشر لم يُنفَّذ.

## v1.9.130 — فصل الدخول بين البوابات + التاريخ والوقت
- renderLogin: اسم حقول مختلف لكل MODE، البريد يُحفظ في localStorage `absir_em_<MODE>`، ويُمسح ما يعبّئه المتصفح من بوابة أخرى (إن لم يلمس المستخدم الحقل). ملاحظة: حفظ كلمات السر نفسه بيد Chrome لنفس النطاق absir.app.
- `window.dtm(x)` في common.js → YYYY-MM-DD HH:mm؛ استُبدلت به عروض created_at/requested_at/earned_at/at... في app/people/gen/pages. أعمدة date فقط (doc_date, joined_on...) بلا وقت. باقي الشاشات تُراجع تدريجياً.

## v1.9.131 — إزالة تحميل .bat (يُعرض كملف خطر)
- زر الطباعة الصامتة صار ينسخ سطر اختصار (chrome.exe --kiosk-printing --user-data-dir=%LOCALAPPDATA%\AbsirPOS --app=<origin>) مع خطوات إنشائه يدوياً. ملف تعريف منفصل ليسري الخيار حتى لو Chrome مفتوح (سبب فشل النسخة السابقة غالباً).

## v1.9.132 — طباعة مباشرة للحرارية (prn.js)
- `PRNDEV` (prn.js): WebUSB / Web Serial، الإيصال يُرسم كصورة عبر SVG foreignObject → raster ESC/POS (GS v 0) + قص. يُحمَّل قبل people.js في كل صفحات التطبيق.
- الربط من الإعدادات ← الطابعة (زر USB / بلوتوث-COM)، التخزين في absir_prn (devType, vid, pid, paper).
- printRaw (حراري)، printChoose، printKitchen توجَّه للطابعة المباشرة؛ فشلها يرجع للطباعة العادية.
- **غير مجرّبة على طابعة فعلية.** قيود: WebUSB على ويندوز يحتاج تعريف WinUSB (طابعة بتعريف ويندوز العادي لا تُطالَب)، الأسلم بلوتوث/COM. طابعات الشبكة: افتراضية ويندوز.

## v1.9.135 — الموقع التعريفي (about.js)
- ميزات عامة جديدة: الطباعة، رسائل واتساب/SMS، كشف لكل صندوق، التاريخ والوقت، إدارة الموظفين والبريد. قسم المولدات: رسائل مفصّلة، Twilio/إرسال تلقائي، بياناته/منع التكرار.
- لم يُضف «دفع مرة واحدة» (قرار تسعير بيد صبري).

## v1.9.136 — عرضا التسعير (فلسطين/شيكل)
- priceSec في about.js: بطاقتان تظهران عند عملة ILS فقط: دفعة واحدة 400₪ (مالك فقط، بلا متجر ولا صفحة عملاء) واشتراك سنوي 350₪ (3 مستخدمين + ميزات + دعم + تقسيط). عرض فقط؛ لا فرض آلي بعد.
- التفعيل حالياً يدوي: DB فيه pricing_items (base=350، user_first=50، user_next=20، portal، store) و plans/subscriptions/installment_plans. اللازم لاحقاً: نوع اشتراك «مدى الحياة» بلا انتهاء، وحدّ مستخدمين 1/3، وإغلاق المتجر وportal.

## v
1.9.137 — اختيار نوع النسخة عند التسجيل
- DB: plans.kind/portal؛ باقتان: lifetime (400₪، 120 شهر، staff_quota=0، بلا متجر ولا portal) و yearly (350₪، 12 شهر، staff_quota=2 = 3 مستخدمين، متجر+portal). apply_plan يضبط portal_allowed أيضاً (نفس التوقيع). RPC جديد choose_my_license(kind): للمالك مرة واحدة خلال يومين من الإنشاء وإن لم تُحدَّد باقة (اختُبر بتراجع).
- العميل: renderCreateShop يعرض خيارين (يُخفى للتوصيل والمولدات) ويستدعي choose_my_license بعد signup_tenant.
- التحويل لاحقاً: من الإدارة زر «تطبيق باقة» (apply_plan) — يمدّد الاشتراك بمدة الباقة.

## v1.9.138 — WhatsApp AI bot (admin view)
- Edge function `wa-bot` (verify_jwt=false): Meta WhatsApp Cloud API webhook -> Claude Haiku 5.5 reply, logs to `wa_bot_messages` / `wa_bot_contacts` (RLS on, service_role grants). Secrets: ANTHROPIC_API_KEY, WA_ACCESS_TOKEN (24h test token for now), WA_PHONE_ID, WA_VERIFY_TOKEN (optional WA_APP_SECRET for signature check).
- Bot speaks as "أبصر للمحاسبة" (no personal name); handoff via [HANDOFF] marker sets human_takeover.
- RPCs (super_admin only): `admin_wa_chats()`, `admin_wa_messages(p_wa)`, `admin_wa_takeover(p_wa,p_on)`.
- Admin tab "🤖 بوت واتساب" (pages.js adminWaBot) lists chats, opens a conversation, takes over / resumes the bot.
- TODO: permanent system-user token, real number (coexistence with WhatsApp Business app), ignore-list of numbers, business verification only if limits needed.

## v1.9.139 — WhatsApp bot tab in the real admin hub
- The super-admin screen is rendered by admin2.js (tabs()/render()), not app.js viewAdmin. Added tab `wabot` (🤖 بوت واتساب, super_admin only) -> PG.adminWaBot(tab).
- Bot now registered on +970 594 159 441 (phone number ID fixed in wa-bot code, token = permanent system-user token in secret WA_ACCESS_TOKEN). Fixed Claude 400 (last turn must be user) and technical errors no longer set human_takeover.

## v1.9.140
- Bot chat bubbles: explicit white text on dark green (bot) / dark blue (customer) for readability.

## v1.9.141
- Admin WhatsApp bot: reply box (textarea + send). RPC admin_wa_send queues into wa_bot_outbox (+sets human_takeover); edge fn wa-flush (verify_jwt=false, takes no input) sends queued rows via Cloud API; client pings it after queuing.

## WhatsApp bot admin mode (DB + edge functions, no app release)
- wa-bot v16: numbers in `wa_bot_admins` (972592722826 Sabri, 970595630040 wife) get admin commands instead of the customer AI. Menu table `wa_admin_commands` (num/keyword); reports in SQL `wa_admin_report(kw)` -> falls through to `wa_admin_report2` (تحليل). Add a command = insert row + extend SQL, no redeploy.
- Payment alerts: trigger `trg_wa_notify_payment` on payment_requests insert -> `wa_admin_alerts` + `wa_bot_outbox` rows + pg_net call to `wa-flush`. "نعم N"/"لا N" -> `wa_admin_review` (service-only; impersonates super admin ed3279c5… via request.jwt.claims then calls review_payment). Approval path NOT yet tested on a real request.
- `wa-flush` (verify_jwt=false, no input) sends queued `wa_bot_outbox` rows. Admin UI reply box -> RPC `admin_wa_send`.
- Global pause: `wa_bot_settings.paused='1'` (commands 13/14). 24h WhatsApp window applies to all sends (wife must message the bot to receive alerts).

## v1.9.142 — الرسم على مشترك المولد: حصّلته الآن أو على الحساب
- `gen.js` `chargeModal`: خيار «كيف تُسجَّل؟» — على حساب المشترك (فاتورة قادمة) أو «حصّلته الآن» مع حقل «كم استلمت؟» واختيار الصندوق؛ عند التحصيل يستدعي `gen_collect` بعد `gen_add_charge` ويصدر سند قبض.
- منع النقر المزدوج (كان يسجّل الرسم مرتين) وتحديث القائمة بعد الحفظ.
- `twilio_send` v9 (يمرّر x-client-info لفحص الجهاز) + `grant select on tenant_twilio to service_role`.
- جديد: `auto-mail` (إيميلات تلقائية: trial_4d / trial_ended / renew_7d / inactive_2d) بوضع dry-run (`auto_mail_settings.live='0'`) وكرون يومي 06:00 UTC؛ التفعيل بموافقة صبري فقط.

## v1.9.143 — الرسم على المشترك يُرحَّل فوراً (محاسبياً) + إلغاء الرسوم
- DB (إضافي): `gen_charges.posted_entry`, `voided_at`. `gen_add_charge` صار يرحّل قيداً فوراً (مدين ذمم المشترك / دائن `generator_fees`) فيظهر الرسم برصيده مباشرة.
- `gen_bill_cycle` عُدّل ليتجاهل الرسوم المرحّلة أو الملغاة (`posted_entry is null and voided_at is null`) حتى لا يُحسب الرسم مرتين. الرسوم القديمة غير المرحّلة تُفوتَر كالسابق.
- جديد: `gen_void_charge(p_id)` (عكس القيد للمرحّل / حذف لغير المرحّل؛ يرفض ما فُوتِر) و `gen_charges_list(p_sub)`.
- الواجهة: كشف المشترك يعرض «رسوم مسجّلة» مع 🗑️ للإلغاء. نافذة الرسم: «على حساب المشترك» (فوري) أو «حصّلته الآن» (سند قبض + صندوق).
- اختُبر بمعاملة مُلغاة على ماتور الغول: الرصيد -30 → 0 بعد الرسم → -30 بعد الإلغاء.

## v1.9.144 — إصلاح: قائمة الصناديق فارغة في نوافذ المولدات
- `collectModal` وإرجاع المبلغ ورسم المشترك وغيرها كانت تستدعي `loadParties()` فقط ثم تقرأ `S.accounts` (تُملأ من `loadAccounts()`)، فتظهر قائمة الصناديق فارغة. أُضيف `await loadAccounts()` في 6 مواضع في `gen.js`.

## v1.9.145 — خريطة الطبلونات أوضح + إنشاء الطبلون تلقائياً
- `web()` في gen.js: 4 عناصر كحد أقصى بالصف، مسافات أكبر (92px أفقي، 118px عمودي)، دوائر وخطوط أسماء أكبر، فلا تتداخل الأسماء.
- حفظ المشترك: إذا كُتب رقم طبلون غير موجود يُنشأ تلقائياً في `gen_panels` عبر `gen_panel_save` (فقط إذا لم يكن موجوداً حتى لا تُمسح بياناته). يُربط بمولد من «بيانات الطبلون».

## v1.9.146 — تصدير Excel لكل الكشوفات
- app.js: `docXlsx(html, withVoid)` يحوّل أي كشف مبني بـ `docHtml/tbl` إلى xlsx (ورقة «الكشف» + ورقة «الفواتير» إن وُجدت)، عبر `XL.build`. زر «📗 Excel» في `showDoc` (كشف الصندوق/الكاشير/المخزون/الديون/حركة الصنف…) وفي `showStatement` (people.js: كشف العميل/المورد).
- مربع «مع الفواتير الملغية» يتحكم بإدراج الفواتير الملغية في ورقة الفواتير. أسطر العكس تبقى في الكشف الرئيسي (مكتوب نوعها «إلغاء / عكس») حتى يبقى الرصيد صحيحاً.

## v1.9.147 — Excel: «بدون الملغية» يحذف الحركة وإلغاءها معاً
- `dropVoidPairs()` في app.js: عند إلغاء تأشير «مع الحركات الملغية» تُحذف الحركة الملغاة مع حركة العكس المقابلة لها (نفس المبلغ بالاتجاه المعاكس، ويُفضَّل تطابق أول مقطع من البيان)، ثم يُعاد حساب عمود الرصيد والمجاميع. لا يؤثر على الـPDF.
- ترجمة أنواع القيود gen_* (رسوم تشبيك، تأمين، سند قبض مولد، وقود، فاتورة مولد، رسم) في SRC/SRC_EN/SRC_MS بدل ظهور الاسم التقني.

## v1.9.148 — مطابقة البنوك تشمل سندات قبض المولدات + اختصارات
- DB: قيد `bank_recon_source_type_check` وُسّع ليشمل `gen_payment`؛ `bank_recon_list` يضم سندات `gen_payments` المسجلة على حسابات بنك/محفظة؛ `bank_recon_mark` يحوّل `gen_payment` إلى `private.bank_recon_gen_mark`.
- المنطق: السند يُسجَّل تلقائياً كالمعتاد (حالة «بانتظار المراجعة»). «واصلة» تؤشّره فقط. «غير واصلة» تُلغي السند بقيد عكسي (`reverse_journal`) وتضع `status='void'` فيرجع الدين على المشترك، دون قيد حوالة غير واصلة. اختُبر بمعاملة مُلغاة: رصيد 0 → 30، السند void.
- الواجهة: زر «🏦 مطابقة البنوك» في صفحة المشتركين (gen.js) وفي صفحة الصناديق، وتبويب `recon` في قوائم أدوار المولد.

## v1.9.149 — دورات قراءة متعددة بالشهر
- اسم الدورة الافتراضي صار "قراءة N — YYYY-MM-DD" بدل "YYYY-MM" (gen.js + gen_open_cycle). تاريخ "من" = اليوم التالي لنهاية آخر دورة، "إلى" = اليوم.
