/* أَبْصِر — الموقع التعريفي العام (ثلاث لغات). الأقسام الأساسية مدمجة هنا، والأسعار حيّة من قاعدة البيانات، وأي أقسام يضيفها المدير من لوحة الموقع تظهر قبل قسم التواصل. */
(() => {
  const C = window.APP_CONFIG || {};
  const LS = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };
  const hash = location.hash.replace('#', '').slice(0, 2);
  let LANG = ['ar', 'en', 'ms'].includes(hash) ? hash : (LS.get('lang') || 'ar'); if (!['ar', 'en', 'ms'].includes(LANG)) LANG = 'ar';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = (ar, en, ms) => ({ ar, en, ms: ms || en });
  const pick = o => { if (!o) return ''; if (typeof o === 'string') return o; return o[LANG] || o.ar || o.en || ''; };
  const img = p => `${C.SUPABASE_URL}/storage/v1/object/public/site-media/${encodeURI(p)}`;
  const paras = s => String(s || '').split(/\n{2,}/).map(x => x.trim()).filter(Boolean).map(x => `<p>${esc(x).replace(/\n/g, '<br>')}</p>`).join('');
  const waNum = () => String(C.SUPPORT_WHATSAPP || '').replace(/\D/g, '');
  const T = {
    login: L('دخول', 'Log in', 'Log masuk'), demo: L('جرّب بدون تسجيل', 'Try without signing up', 'Cuba tanpa daftar'), start: L('ابدأ تجربتك المجانية', 'Start your free trial', 'Mulakan percubaan percuma'), wa: L('تواصل عبر واتساب', 'Chat on WhatsApp', 'Hubungi di WhatsApp'),
    year: L('سنوياً', 'per year', 'setahun'), load_err: L('تعذّر تحميل الصفحة. تحقق من الاتصال ثم حدّث الصفحة.', 'Could not load the page. Check your connection and refresh.', 'Tidak dapat memuat halaman.'),
    note: L('الصور من بيانات تجريبية لتوضيح الواجهات.', 'Screenshots use sample data to show the interfaces.', 'Tangkapan skrin menggunakan data contoh.'),
    enter: L('ادخل', 'Open', 'Buka'), signup: L('سجّل حسابك', 'Create account', 'Daftar')
  };
  const tt = k => pick(T[k]);
  const S = n => `site/${n}.webp`;
  const waBtn = () => waNum() ? `<a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${waNum()}?text=${encodeURIComponent(pick(L('مرحباً، شفت برنامج أَبْصِر للمحاسبة وبدي أعرف أكثر', 'Hi, I saw Absir accounting and would like to know more', 'Hai, saya lihat Absir dan ingin tahu lebih lanjut')))}">💬 ${esc(tt('wa'))}</a>` : '';

  const TYPES = [
    ['🛒', L('سوبرماركت', 'Supermarket', 'Pasar raya'), L('باركود وبيع سريع ومخزون وديون', 'Barcode, fast checkout, stock and credit', 'Barkod, jualan pantas, stok dan hutang')],
    ['💊', L('صيدلية', 'Pharmacy', 'Farmasi'), L('تواريخ صلاحية ودفعات وتنبيهات', 'Expiry dates, batches and alerts', 'Tarikh luput, kelompok dan amaran')],
    ['🍔', L('مطعم وكافيه', 'Restaurant & café', 'Restoran & kafe'), L('وجبات وإضافات وسفري وتوصيل', 'Meals, add-ons, takeaway and delivery', 'Hidangan, tambahan, bawa pulang')],
    ['📦', L('جملة', 'Wholesale', 'Borong'), L('أسعار جملة وكراتين ووحدات', 'Wholesale prices, cartons and units', 'Harga borong, karton dan unit')],
    ['🥬', L('خضار وبهارات', 'Produce & spices', 'Sayur & rempah'), L('بيع بالوزن وتسعير يومي', 'Sell by weight, daily pricing', 'Jual mengikut berat')],
    ['👕', L('ملابس وأحذية', 'Clothing & shoes', 'Pakaian & kasut'), L('مقاسات وألوان ومتغيّرات', 'Sizes, colours and variants', 'Saiz, warna dan variasi')],
    ['🔧', L('قطع غيار', 'Spare parts', 'Alat ganti'), L('أرقام قطع وفئات وبدائل', 'Part numbers, categories, alternatives', 'Nombor bahagian dan kategori')],
    ['🏭', L('مصنع', 'Factory', 'Kilang'), L('مواد خام ومعادلات تصنيع وتكلفة', 'Raw materials, recipes and costing', 'Bahan mentah, resipi dan kos')],
    ['📱', L('جوالات وصيانة', 'Mobile shop & repair', 'Telefon & pembaikan'), L('أجهزة بالرقم التسلسلي وتذاكر صيانة', 'Serial numbers and repair tickets', 'Nombor siri dan tiket pembaikan')],
    ['🩺', L('عيادة', 'Clinic', 'Klinik'), L('مرضى ومواعيد وفواتير وبوابة للمريض', 'Patients, appointments, billing, portal', 'Pesakit, temu janji, bil')],
    ['✂️', L('صالون حلاقة', 'Barber & salon', 'Salun'), L('خدمات ومواعيد وعمولات', 'Services, bookings and commissions', 'Perkhidmatan dan tempahan')],
    ['🛍️', L('متجر أونلاين', 'Online store', 'Kedai dalam talian'), L('صفحة طلبات لزبائنك مع إشعار الحوالة', 'Order page with payment proof', 'Halaman pesanan pelanggan')],
    ['🛵', L('شركة توصيل', 'Delivery company', 'Syarikat penghantaran'), L('طيارون وطلبات ومتاجر مربوطة وتسويات', 'Couriers, orders, linked shops, settlements', 'Kurier, pesanan, kedai dipautkan')],
    ['⚡', L('صاحب مولد كهرباء', 'Generator owner', 'Pemilik penjana'), L('مشتركون وقراءات وفواتير بالكيلوواط ومحروقات', 'Subscribers, meter readings, kWh bills, fuel', 'Pelanggan, bacaan meter, bil kWh')],
    ['🏪', L('أي نشاط آخر', 'Any other business', 'Perniagaan lain'), L('نموذج عام يناسب أي محل', 'A general template for any shop', 'Templat umum')]
  ];
  const SPOT = [
    {
      id: 'shops', ic: '🏪', title: L('للمحلات والمتاجر: محاسبة ونقطة بيع ومخازن', 'For shops: accounting, POS and stock', 'Untuk kedai: perakaunan, POS dan stok'),
      lead: L('بيع بسرعة، وسجّل كل شيء بقيود محاسبية صحيحة، وشاهد أرباحك لحظة بلحظة — من الجوال أو الكمبيوتر.', 'Sell fast, record everything in correct accounting entries and watch your profit live — on phone or computer.', 'Jual dengan pantas dan lihat untung anda secara langsung.'),
      pts: [L('نقطة بيع بالباركود والكاميرا، وبيع بالوزن والوحدات والكراتين', 'POS with barcode/camera, weights, units and cartons', 'POS dengan barkod/kamera'), L('عملاء وموردون وديون وكشوف حساب PDF وتذكير بالواتساب', 'Customers, suppliers, debts, PDF statements and WhatsApp reminders', 'Pelanggan, pembekal, hutang, penyata PDF'), L('مخزون وجرد وتواريخ صلاحية وفروع ومخازن', 'Stock, stocktake, expiry, branches and warehouses', 'Stok, kiraan stok, cawangan'), L('أقساط وعروض أسعار وعملات متعددة', 'Installments, quotes and multi-currency', 'Ansuran, sebut harga, pelbagai mata wang'), L('تقارير الأرباح والخسائر وميزان المراجعة وإقفال اليوم', 'Profit & loss, trial balance and day close', 'Untung rugi dan imbangan duga'), L('يعمل بدون إنترنت ويزامن تلقائياً', 'Works offline and syncs automatically', 'Berfungsi tanpa internet')],
      tabs: [[L('البيع', 'Sell', 'Jual'), 'shop_sell', 'shop_sell'], [L('الرئيسية', 'Dashboard', 'Utama'), 'shop_home', 'shop_home'], [L('الأصناف', 'Products', 'Produk'), 'shop_products', 'shop_home'], [L('العملاء', 'Customers', 'Pelanggan'), 'shop_customers', 'shop_home'], [L('الفواتير', 'Invoices', 'Invois'), 'shop_invoices', 'shop_home'], [L('التقارير', 'Reports', 'Laporan'), 'shop_reports', 'shop_home']],
      phone: { shop_sell: 'shop_sell', shop_home: 'shop_home' }
    },
    {
      id: 'restaurants', ic: '🍽', title: L('للمطاعم والكافيهات: منيو QR وطلبات الطاولات ومطبخ وقرصون', 'For restaurants & cafes: QR menu, table orders, kitchen & waiters', 'Untuk restoran & kafe: menu QR, pesanan meja, dapur & pelayan'),
      lead: L('الزبون يمسح كود الطاولة ويطلب من منيو مصوّر، والطلب يصل للكاشير والشيف برقم واحد، وعند «جاهز» يصل تنبيه للقرصون، وكل حركة مسجّلة باسم من عملها.', 'Customers scan the table code and order from a photo menu; the order reaches cashier and chef under one number, the waiter is alerted when it is ready, and every action is logged with who did it.', 'Pelanggan imbas kod meja dan pesan; pesanan sampai ke juruwang dan chef dengan satu nombor, pelayan dimaklumkan bila siap, dan setiap tindakan direkod.'),
      pts: [L('منيو إلكتروني بالصور والأقسام والإضافات (جبنة، بدون بصل…) والعروض', 'Photo menu with categories, add-ons and offers', 'Menu bergambar dengan tambahan dan tawaran'), L('QR عام للمطعم وQR خاص لكل طاولة، يُطبع بضغطة وبدون إنترنت', 'A general QR plus one per table, printable in one tap', 'QR umum dan QR setiap meja'), L('طلب داخل المطعم أو سفري أو توصيل مع رسوم التوصيل', 'Dine-in, takeaway or delivery with delivery fee', 'Makan sini, bungkus atau penghantaran'), L('شاشة مطبخ: الشيف يستلم الطلب فوراً ويضغط «قيد التحضير» ثم «جاهز»', 'Kitchen screen: chef starts and marks orders ready', 'Skrin dapur: chef mula dan tanda siap'), L('حساب قرصون منفصل يرسل طلبات الطاولات من الجوال، ويصله تنبيه عند الجاهز', 'Separate waiter account sends table orders from the phone and gets a ready alert', 'Akaun pelayan berasingan, dapat amaran bila siap'), L('سجل لكل طلب: من أرسله ومن حضّره ومن قدّمه ومن اعتمد الفاتورة', 'Every order logs who sent, prepared, served and approved it', 'Log siapa hantar, sedia, hidang'), L('وتحت الغطاء محاسبة كاملة: مخزون ووصفات وتكلفة ومصاريف وتقارير ربح، والكاشير يعمل بدون إنترنت', 'Full accounting underneath: stock, recipes, costs, expenses, profit reports, cashier works offline', 'Perakaunan penuh di bawahnya')],
      tabs: [[L('المنيو', 'Menu', 'Menu'), 'rest_menu', 'rest_menu'], [L('المطبخ', 'Kitchen', 'Dapur'), 'rest_kitchen', 'rest_kitchen'], [L('القرصون', 'Waiter', 'Pelayan'), 'rest_waiter', 'rest_waiter'], [L('منيو QR', 'QR menu', 'Menu QR'), 'rest_qr', 'rest_qr']],
      demo: ['restaurant.html?demo=restaurant', L('جرّب المطعم الآن', 'Try the restaurant now', 'Cuba restoran sekarang')],
      phone: { rest_menu: 'rest_menu', rest_kitchen: 'rest_kitchen', rest_waiter: 'rest_waiter', rest_qr: 'rest_qr' }
    },
    {
      id: 'wholesale', ic: '🏬', title: L('لتجارة الجملة والتوزيع: مندوبون وعملاء وتحصيل وعمولات', 'For wholesale & distribution: sales reps, customers, collection & commissions', 'Untuk borong & pengedaran: wakil jualan, pelanggan, kutipan & komisen'),
      lead: L('مثل السوبرماركت لكن للجملة: جملة ملابس، مواد بناء، مواد غذائية، قرطاسية… صاحب المحل يضيف مندوبين من الإعدادات، كل مندوب يدخل بحسابه ويبيع لعملائه بسعر الجملة ويحصّل الدفعات، وأنت تتابع مبيعاته وعمولته لحظة بلحظة.', 'Like a supermarket but for wholesale: clothing, building materials, food, stationery… The owner adds sales reps from settings; each rep signs in, sells to his own customers at wholesale prices and collects payments, and you follow his sales and commission live.', 'Seperti pasar raya tetapi untuk borong. Pemilik menambah wakil jualan; setiap wakil menjual kepada pelanggannya dan mengutip bayaran.'),
      pts: [L('مندوب مبيعات أو موزّع: صاحب المحل يضيفه من «المستخدمين» باختيار الدور «مندوب مبيعات»', 'Add a sales rep or distributor from Users by choosing the role “Sales rep”', 'Tambah wakil jualan daripada Pengguna'), L('المندوب يرى عملاءه وفواتيره فقط، ولا يرى أرباحك ولا عملاء غيره', 'The rep sees only his customers and invoices — never your profit or other reps’ customers', 'Wakil hanya nampak pelanggan dan invois sendiri'), L('سعر الجملة تلقائياً، وكميات بالكرتونة والدزينة والوحدة، وسقف دين لكل عميل', 'Automatic wholesale price, carton/dozen/unit quantities and a credit limit per customer', 'Harga borong automatik, karton/dozen/unit, had kredit'), L('المندوب يحصّل دفعات العملاء ويطبع السند ويرسله بالواتساب', 'Reps collect customer payments and print or WhatsApp the voucher', 'Wakil kutip bayaran dan hantar resit melalui WhatsApp'), L('أجر المندوب: راتب شهري أو عمولة % من مبيعاته أو الاثنين معاً، وتوزيع العملاء عليه', 'Rep pay: monthly salary, commission % of his sales, or both; assign customers to him', 'Gaji, komisen atau kedua-duanya'), L('لكل مندوب صندوق خاص يستلم فيه من الزبائن، وأنت تستلم منه وتتبّع ما بذمّته', 'Each rep has his own cash box for customer payments; you receive from it and track what he holds', 'Setiap wakil ada peti wang sendiri'), L('تتحكم بصلاحياته: السماح بالبيع، التحصيل، إضافة العملاء، الخصم — فعّل أو ألغِ لكل مندوب', 'You control his permissions: selling, collecting, adding customers, discounts — on or off per rep', 'Kawal kebenaran setiap wakil'), L('تقرير المندوبين: المبيعات، التحصيل، الديون على عملائه، وعمولته', 'Reps report: sales, collection, debts owed by his customers, and his commission', 'Laporan wakil: jualan, kutipan, hutang, komisen')],
      tabs: [[L('المندوبون', 'Reps', 'Wakil'), 'whl_reps', 'whl_reps'], [L('شاشة المندوب', 'Rep screen', 'Skrin wakil'), 'whl_me', 'whl_me'], [L('أجر المندوب', 'Rep pay', 'Gaji wakil'), 'whl_assign', 'whl_assign']],
      demo: ['wholesale.html?demo=wholesale', L('جرّب الجملة الآن', 'Try wholesale now', 'Cuba borong sekarang')],
      phone: { whl_reps: 'whl_reps', whl_me: 'whl_me', whl_assign: 'whl_assign' }
    },
    {
      id: 'generators', ic: '⚡', title: L('لأصحاب المولدات: قراءة العدادات والفواتير والمحروقات', 'For generator owners: meter readings, bills and fuel', 'Untuk pemilik penjana: bacaan meter, bil dan bahan api'),
      lead: L('نموذج كامل لمولد الحي: الفني يقرأ العدادات، المحاسب يعتمد، والبرنامج يحسب الكيلوواط والحد الأدنى والرسوم ويصدر الفواتير ويتابع التحصيل.', 'A complete model for neighbourhood generators: technician reads, accountant approves, the app computes kWh, minimum bill and fees, issues bills and tracks collection.', 'Model lengkap untuk penjana kejiranan.'),
      pts: [L('مشتركون بعدّاد أو بمبلغ ثابت، وسعر عام وسعر خاص لبعضهم', 'Metered or flat subscribers, general and special prices', 'Pelanggan bermeter atau tetap, harga umum dan khas'), L('حد أدنى للاستهلاك (يُسجَّل بالحد لو أقل)، ورسوم دورية ورسم اشتراك أول مرة', 'Minimum consumption bill, periodic fees and first-time subscription fee', 'Bil minimum, yuran berkala dan yuran pendaftaran'), L('الفني يسجّل القراءة والمحاسب يعتمد، مع تصحيح القراءات وتغيير العداد', 'Technician enters, accountant approves; corrections and meter changes', 'Juruteknik masuk, akauntan lulus; pembetulan dan tukar meter'), L('تحصيل جزئي ورصيد مسبق وقائمة متأخرين وتذكير واتساب', 'Partial payments, prepaid credit, overdue list and WhatsApp reminders', 'Bayaran separa, kredit prabayar, senarai tunggakan'), L('محروقات: ما اشتريناه وما استهلكناه وما بعناه والمتبقي مع جرد وتعديل', 'Fuel: bought, used, sold and remaining with counts and adjustments', 'Bahan api: dibeli, digunakan, dijual, baki'), L('تقرير التكلفة الشهري: محروقات + تشغيلية + إدارية وتكلفة الكيلوواط وصافي الربح', 'Monthly cost report: fuel + operating + admin, cost per kWh and net profit', 'Laporan kos bulanan dan untung bersih'), L('دعم فني للأعطال والتركيب، وشركاء وأصول وعهد ومصاريف', 'Support tickets, partners, assets, custody and expenses', 'Tiket sokongan, rakan kongsi dan aset'), L('قراءات وتحصيل ودعم فني بدون إنترنت', 'Readings, collection and tickets offline', 'Bacaan dan kutipan tanpa internet'), L('رسائل مفصّلة للمشترك: الفاتورة بالقراءة السابقة والحالية والكيلوواط والسعر والرصيد «على حضرتكم / لحضرتكم»، وسند القبض والرسوم والأعطال', 'Detailed subscriber messages: invoice with previous/current reading, kWh, price and balance, plus receipts, fees and fault notices', 'Mesej terperinci untuk pelanggan'), L('إرسال واتساب وSMS عبر Twilio وإرسال تلقائي تختار أنواعه من لوحة الرسائل', 'WhatsApp and SMS through Twilio, with automatic sending you control from the Messages panel', 'WhatsApp dan SMS melalui Twilio'), L('زر «بياناته» لكل مشترك: ما دفعه من تأمين وما عليه، ومنع تكرار المشترك، ورقم مشترك تكتبه بنفسك يظهر جنب الاسم', 'A “details” button per subscriber (deposit, balances), duplicate prevention and your own subscriber number next to the name', 'Butiran pelanggan dan nombor pelanggan sendiri')],
      tabs: [[L('لوحة المولد', 'Dashboard', 'Papan'), 'gen_home', 'gen_home'], [L('المشتركون', 'Subscribers', 'Pelanggan'), 'gen_subs', 'gen_home'], [L('القراءات', 'Readings', 'Bacaan'), 'gen_read', 'gen_read'], [L('المحروقات', 'Fuel', 'Bahan api'), 'gen_fuel', 'gen_fuel'], [L('التكلفة الشهرية', 'Monthly cost', 'Kos bulanan'), 'gen_month', 'gen_month']],
      phone: { gen_home: 'gen_home', gen_read: 'gen_read', gen_fuel: 'gen_fuel' }
    },
    {
      id: 'delivery', ic: '🛵', title: L('لشركات التوصيل: طلبات وطيارون ومتاجر مربوطة', 'For delivery companies: orders, couriers, linked shops', 'Untuk syarikat penghantaran: pesanan, kurier, kedai'),
      lead: L('أدر طلباتك من لحظة وصولها حتى التسليم والتسوية: ربط مع المتاجر، قوائم أسعار بالمناطق، عمولات الطيارين، وحسابات واضحة.', 'Run orders from request to delivery and settlement: shop links, zone price lists, courier commissions and clear accounts.', 'Urus pesanan dari permintaan hingga penyelesaian.'),
      pts: [L('طلبات واردة من المتاجر المربوطة بموافقة الطرفين', 'Incoming orders from linked shops, agreed by both sides', 'Pesanan daripada kedai yang dipautkan'), L('طيارون بعمولة نسبة أو مبلغ ثابت أو لكل طلب، وتسوية حساب الطيار', 'Couriers with percent/fixed/per-order commission and settlements', 'Kurier dengan komisen'), L('شراء بالنيابة: الشركة تدفع للمتجر وتحصّل من الزبون', 'Purchase on behalf: pay the shop, collect from the customer', 'Pembelian bagi pihak'), L('قوائم أسعار بالمناطق وعناوين وخرائط (رابط من أي خريطة)', 'Zone price lists, addresses and map links', 'Senarai harga zon dan peta'), L('بوابة لعميل الشركة يطلب منها ويتابع طلباته وحسابه', 'Customer portal to request and follow orders and balance', 'Portal pelanggan'), L('تقارير الإيراد والعمولات وكشوف حسابات', 'Revenue, commission reports and statements', 'Laporan hasil dan komisen')],
      tabs: [[L('اللوحة', 'Dashboard', 'Papan'), 'dlv_home', 'dlv_home'], [L('سجل الطلبات', 'Orders', 'Pesanan'), 'dlv_orders', 'dlv_orders'], [L('الطيارون', 'Couriers', 'Kurier'), 'dlv_couriers', 'dlv_home']],
      phone: { dlv_home: 'dlv_home', dlv_orders: 'dlv_orders' }
    }
  ];
  const FEAT = [
    ['📴', L('يعمل بدون إنترنت', 'Works offline', 'Tanpa internet'), L('بيع وسجّل وحصّل، ويُرسل كل شيء تلقائياً عند عودة الإنترنت.', 'Sell, record and collect; everything syncs when you are back online.', 'Segerak automatik.')],
    ['📒', L('محاسبة صحيحة', 'Real accounting', 'Perakaunan sebenar'), L('قيود مزدوجة لكل عملية، والإلغاء بقيد عكسي دون حذف أي شيء.', 'Double-entry for every action; voids by reversal, nothing deleted.', 'Catatan berganda.')],
    ['🌐', L('موقع لكل عميل', 'A site for each customer', 'Laman pelanggan'), L('رقم وكلمة سر ليرى العميل كشف حسابه وفواتيره ويثبّته كتطبيق.', 'Each customer sees statements and invoices and installs it as an app.', 'Penyata dan invois.')],
    ['🛍️', L('متجر إلكتروني', 'Online store', 'Kedai dalam talian'), L('زبائنك يطلبون ويرفعون إشعار الحوالة وأنت توافق فيتحول لفاتورة.', 'Customers order and upload payment proof; approval becomes an invoice.', 'Pesanan menjadi invois.')],
    ['🤖', L('مساعد داخل البرنامج', 'Built-in assistant', 'Pembantu terbina'), L('اسأله «كيف أضيف موظف؟» فيجيبك ويفتح الصفحة المطلوبة.', 'Ask “how do I add a staff member?” and it answers and opens the page.', 'Tanya cara guna.')],
    ['👥', L('موظفون وصلاحيات', 'Staff & permissions', 'Kakitangan'), L('أدوار (مدير، محاسب، كاشير…) وصلاحيات دقيقة وربط كل موظف بجهاز.', 'Roles, fine permissions and one device per user.', 'Peranan dan kebenaran.')],
    ['🎨', L('ألوان تختارها', 'Colour themes', 'Tema warna'), L('ستة ثيمات فاتحة وداكنة من زر صغير أعلى الصفحة.', 'Six light/dark themes from a small button.', 'Enam tema.')],
    ['🗣️', L('ثلاث لغات', 'Three languages', 'Tiga bahasa'), L('عربي وإنجليزي وماليزي بضغطة واحدة.', 'Arabic, English and Malay in one tap.', 'Arab, Inggeris, Melayu.')],
    ['📊', L('تقارير وأرباح', 'Reports & profit', 'Laporan'), L('أرباح وخسائر وميزان مراجعة وكشوف وأعمار ديون وإقفال يومي.', 'P&L, trial balance, statements, aging and day close.', 'Untung rugi.')],
    ['🤝', L('شركاء وأصول', 'Partners & assets', 'Rakan kongsi'), L('رأس المال والسحوبات والأصول والإهلاك والعهد.', 'Capital, drawings, assets, depreciation, custody.', 'Modal dan aset.')],
    ['💾', L('نسخ احتياطي Excel', 'Excel backup', 'Sandaran Excel'), L('نزّل بياناتك كاملة بملف واحد في أي وقت، واستورد من Excel.', 'Download all your data in one file anytime; import from Excel.', 'Muat turun dan import.')],
    ['🔒', L('أمان وعزل', 'Security & isolation', 'Keselamatan'), L('بياناتك معزولة تماماً عن غيرك، ومحمية بصلاحيات على مستوى القاعدة.', 'Your data is fully isolated, protected at database level.', 'Data diasingkan.')],
    ['🧾', L('أقساط وعروض أسعار', 'Installments & quotes', 'Ansuran & sebut harga'), L('خطط تقسيط ومتابعة المتأخر وعروض أسعار تتحول لفواتير.', 'Payment plans, overdue tracking and quotes to invoices.', 'Pelan ansuran.')],
    ['💱', L('عملات متعددة', 'Multi-currency', 'Pelbagai mata wang'), L('تعامل بأكثر من عملة مع فروقات الصرف وكشوف حساب.', 'More than one currency with exchange differences.', 'Lebih satu mata wang.')],
    ['🏬', L('فروع ومخازن', 'Branches & warehouses', 'Cawangan & stor'), L('أدر أكثر من فرع ومخزن وحوّل البضاعة بينها.', 'Manage several branches and transfer stock.', 'Urus cawangan.')],
    ['📲', L('يُثبَّت كتطبيق', 'Installs as an app', 'Pasang sebagai aplikasi'), L('من المتصفح إلى شاشة الجوال الرئيسية بدون متجر تطبيقات.', 'From the browser to the home screen — no app store.', 'Tanpa kedai aplikasi.')],
    ['🖨️', L('طباعة بدون إزعاج', 'Hassle-free printing', 'Cetakan mudah'), L('اختر طابعتك ونوع الورق مرة واحدة، واربط الطابعة الحرارية فتطبع الفاتورة وتذكرة المطبخ فوراً بدون نافذة.', 'Pick your printer and paper once; link a thermal printer and receipts and kitchen tickets print instantly.', 'Pilih pencetak sekali sahaja; resit dicetak serta-merta.')],
    ['💬', L('رسائل واتساب وSMS', 'WhatsApp & SMS messages', 'Mesej WhatsApp & SMS'), L('أرسل الفواتير وسندات القبض والتذكيرات للزبائن برسائل مفصّلة، يدوياً أو تلقائياً، وبحساب Twilio خاص بكل محل.', 'Send invoices, receipts and reminders as detailed messages, manually or automatically, through your own Twilio account.', 'Hantar invois, resit dan peringatan secara manual atau automatik.')],
    ['🏦', L('كشف حساب لكل صندوق', 'A statement for every cash box', 'Penyata setiap peti'), L('اضغط أي صندوق ليظهر كشفه، وغيّر اسمه أو أخفِه، وصفحة «الحركات المالية» تجمع كل شيء.', 'Tap any box for its statement, rename or hide it; a Financial Movements page lists everything.', 'Ketik peti untuk melihat penyata.')],
    ['🕒', L('التاريخ والوقت في السجلات', 'Date and time on records', 'Tarikh dan masa'), L('كل حركة وسجل يظهر بتاريخها ووقتها بدقة.', 'Every record shows its exact date and time.', 'Setiap rekod ada tarikh dan masa.')],
    ['🛡️', L('إدارة الموظفين والبريد', 'Staff & email management', 'Urus kakitangan'), L('صاحب المحل يعدّل بريد الموظف واسمه وصلاحياته، والإدارة تعدّل أي حساب عند الحاجة.', 'Owners edit staff email, name and permissions.', 'Pemilik boleh ubah e-mel kakitangan.')]
  ];
  const ENTRY = [
    ['🏪', L('المحلات والمتاجر', 'Shops & stores', 'Kedai'), L('سوبرماركت، صيدلية، مطعم، جوالات، ملابس، عيادة…', 'Supermarket, pharmacy, restaurant, mobile, clothing, clinic…', 'Semua jenis kedai'), './'],
    ['🛵', L('شركات التوصيل', 'Delivery companies', 'Syarikat penghantaran'), L('صفحة دخول وتسجيل خاصة بشركات التوصيل', 'Own sign-in & sign-up for delivery companies', 'Log masuk khas'), 'delivery.html'],
    ['🍽', L('المطاعم والكافيهات', 'Restaurants & cafes', 'Restoran & kafe'), L('صفحة دخول خاصة بالمطاعم، منيو QR، وطلبات أونلاين', 'Own sign-in, QR menu & online orders', 'Log masuk sendiri, menu QR & pesanan dalam talian')],
    ['🏬', L('تجارة الجملة والتوزيع', 'Wholesale & distribution', 'Borong & pengedaran'), L('صفحة دخول خاصة بتجارة الجملة، مندوبو مبيعات، تحصيل وعمولات', 'Own sign-in, sales reps, collection & commissions', 'Log masuk sendiri, wakil jualan & komisen'), 'wholesale.html'],
    ['⚡', L('أصحاب المولدات', 'Generator owners', 'Pemilik penjana'), L('صفحة دخول وتسجيل خاصة بأصحاب المولدات', 'Own sign-in & sign-up for generator owners', 'Log masuk khas'), 'generator.html']
  ];
  const STEPS = [[L('سجّل', 'Sign up', 'Daftar'), L('اختر نوع نشاطك وابدأ تجربة مجانية بكل المزايا بدون بطاقة.', 'Pick your business type and start a free trial with every feature, no card.', 'Pilih jenis perniagaan.')], [L('جهّز', 'Set up', 'Sediakan'), L('أضف أصنافك أو مشتركيك أو طياريك، أو استورد من Excel، وأضف موظفيك.', 'Add items, subscribers or couriers, or import from Excel, and add your staff.', 'Tambah data.')], [L('اشتغل', 'Run', 'Mulakan'), L('بيع وحصّل وتابع أرباحك من أي جهاز، حتى بدون إنترنت.', 'Sell, collect and watch your profit from any device, even offline.', 'Jual dan pantau.')]];
  const FAQ = [
    [L('هل يعمل البرنامج بدون إنترنت؟', 'Does it work offline?', 'Adakah ia berfungsi tanpa internet?'), L('نعم. البيع وإضافة الأصناف والعملاء والتحصيل وقراءات المولدات تعمل بدون إنترنت وتُرسل تلقائياً عند عودته. الاعتماد وإصدار فواتير المولدات يحتاج إنترنت.', 'Yes. Selling, adding items/customers, collection and generator readings work offline and sync later. Approving and issuing generator bills needs internet.', 'Ya, kebanyakan fungsi berjalan tanpa internet.')],
    [L('هل أستطيع تجربته قبل الدفع؟', 'Can I try it before paying?', 'Boleh cuba dahulu?'), L('نعم، فترة تجريبية مجانية بكل المزايا بدون بطاقة.', 'Yes — a free trial with every feature, no card.', 'Ya, percubaan percuma.')],
    [L('هل بياناتي آمنة؟', 'Is my data safe?', 'Adakah data saya selamat?'), L('بياناتك على قاعدة بيانات سحابية معزولة عن بقية المشتركين، وكل عملية مالية تُسجَّل ولا تُحذف، ويمكنك تنزيل نسخة Excel كاملة في أي وقت.', 'Your data is on a cloud database isolated from other subscribers; financial entries are never deleted, and you can download a full Excel copy anytime.', 'Data anda diasingkan dan boleh dimuat turun.')],
    [L('كم مستخدماً يمكن أن يعمل معي؟', 'How many users can work with me?', 'Berapa pengguna?'), L('تحدد عدد الموظفين الذي يناسبك من صفحة الاشتراك، ولكل موظف صلاحياته وجهاز واحد.', 'You choose the number of users on the subscription page, each with their own permissions and one device.', 'Anda pilih bilangan pengguna.')],
    [L('هل يناسب نشاطي؟', 'Does it fit my business?', 'Sesuai dengan perniagaan saya?'), L('يدعم أكثر من 15 نوع نشاط بما فيها المولدات والتوصيل والعيادات. وإن لم تجد نشاطك فالنموذج العام يناسب أي محل.', 'It supports 15+ business types including generators, delivery and clinics; the general template fits any shop.', 'Menyokong 15+ jenis perniagaan.')],
    [L('كيف أحصل على مساعدة؟', 'How do I get help?', 'Bagaimana dapat bantuan?'), L('من المساعد الذكي داخل البرنامج، أو مباشرة عبر واتساب مع فريق الدعم.', 'Use the in-app assistant, or WhatsApp our support team directly.', 'Gunakan pembantu atau WhatsApp.')]
  ];
  const RESERVED = ['hero', 'about', 'features', 'gallery', 'pricing', 'contact'];
  let DATA = null, PRICE = null;

  const api = async (fn, body) => {
    const r = await fetch(`${C.SUPABASE_URL}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: C.SUPABASE_KEY, Authorization: 'Bearer ' + C.SUPABASE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
    if (!r.ok) throw new Error(fn + ' ' + r.status); return r.json();
  };
  const secExtra = (s, i) => {
    const id = 'x' + i, title = pick(s.title), body = pick(s.body), im = (s.images || [])[0];
    if (s.type === 'text') return `<section id="${id}"><div class="wrap split ${im ? 'has' : ''}"><div class="txt"><h2>${esc(title)}</h2>${paras(body)}</div>${im ? `<div class="pic"><img src="${esc(img(im))}" alt="${esc(title)}" loading="lazy"></div>` : ''}</div></section>`;
    if (s.type === 'features') return `<section id="${id}"><div class="wrap"><h2>${esc(title)}</h2>${body ? `<p class="mut">${esc(body)}</p>` : ''}<div class="grid">${(s.items || []).map(it => `<div class="card"><div class="ic">${esc(it.icon || '✨')}</div><h3>${esc(pick(it.title))}</h3><p>${esc(pick(it.body))}</p></div>`).join('')}</div></div></section>`;
    if (s.type === 'gallery') return (s.images || []).length ? `<section id="${id}"><div class="wrap"><h2>${esc(title)}</h2>${body ? `<p class="mut">${esc(body)}</p>` : ''}<div class="gal">${s.images.map(p => `<img src="${esc(img(p))}" alt="" loading="lazy" data-zoom>`).join('')}</div></div></section>` : '';
    return '';
  };
  const dev = (src, alt) => `<div class="dsk"><div class="dbar"><i></i><i></i><i></i></div><img src="${esc(S(src))}" alt="${esc(alt)}" data-zoom loading="lazy"></div>`;
  const phn = (src, alt) => `<div class="phn"><img src="${esc(S(src))}" alt="${esc(alt)}" data-zoom loading="lazy"></div>`;
  const spot = (sp, k) => {
    const first = sp.tabs[0]; const ph = Object.entries(sp.phone || {});
    return `<section id="${sp.id}" class="spot ${k % 2 ? 'alt' : ''}"><div class="wrap"><div class="shead"><span class="sic">${sp.ic}</span><div><h2>${esc(pick(sp.title))}</h2><p class="lead">${esc(pick(sp.lead))}</p></div></div>
     <div class="spl"><ul class="pts">${sp.pts.map(p => `<li>${esc(pick(p))}</li>`).join('')}</ul>
     <div class="shots"><div class="tabs" data-sp="${sp.id}">${sp.tabs.map((t, i) => `<button class="${i ? '' : 'on'}" data-img="${esc(t[1])}" data-ph="${esc(t[2])}">${esc(pick(t[0]))}</button>`).join('')}</div>
      <div class="stage"><div id="d-${sp.id}">${dev(first[1] + '_d', pick(first[0]))}</div>${ph.length ? `<div class="pstage" id="p-${sp.id}">${phn(first[2] + '_m', pick(first[0]))}</div>` : ''}</div>
      <div class="mut sm cap">${esc(tt('note'))}</div></div></div>${sp.demo ? `<div class="ctas"><a class="btn gold" href="${esc(sp.demo[0])}">🚀 ${esc(pick(sp.demo[1]))}</a>${waBtn()}</div>` : ''}</div></section>`;
  };
  function priceSec() {
    if (DATA && DATA.settings && DATA.settings.show_pricing === false) return '';
    const P = PRICE; if (!P) return '';
    const items = (P.items || []).filter(x => Number(x.price) > 0 || x.key === 'base');
    return `<section id="pricing"><div class="wrap"><h2>${esc(pick(L('أسعار واضحة', 'Clear pricing', 'Harga jelas')))}</h2><p class="mut">${esc(pick(L('ابدأ مجاناً، وتدفع فقط لما تحتاجه.', 'Start free and pay only for what you need.', 'Mula percuma.')))}</p>
 ${/ILS|₪|شيكل|NIS/i.test(String(P.currency || '')) ? `<div class="grid" style="margin:14px 0">
      <div class="card"><h3>💎 ${esc(pick(L('دفعة واحدة — مدى الحياة', 'One-time payment', 'Bayaran sekali')))}</h3><div class="price"><b dir="ltr">400 ₪</b></div><ul class="mut" style="padding-inline-start:18px;line-height:1.9"><li>${esc(pick(L('مستخدم واحد (المالك فقط)', 'One user (the owner)', 'Seorang pengguna')))}</li><li>${esc(pick(L('بدون متجر إلكتروني', 'No online store', 'Tiada kedai dalam talian')))}</li><li>${esc(pick(L('بدون صفحة العملاء', 'No customer page', 'Tiada laman pelanggan')))}</li><li>${esc(pick(L('كل ميزات المحاسبة والمخزون والفواتير والتقارير', 'All accounting, stock, invoicing and reports', 'Semua ciri perakaunan')))}</li></ul></div>
      <div class="card" style="border-color:var(--gold)"><h3>⭐ ${esc(pick(L('اشتراك سنوي', 'Yearly subscription', 'Langganan tahunan')))}</h3><div class="price"><b dir="ltr">350 ₪ / ${esc(tt('year'))}</b></div><ul class="mut" style="padding-inline-start:18px;line-height:1.9"><li>${esc(pick(L('3 مستخدمين', '3 users', '3 pengguna')))}</li><li>${esc(pick(L('كل الميزات والتحديثات الجديدة', 'All features and new updates', 'Semua ciri dan kemas kini')))}</li><li>${esc(pick(L('دعم فني', 'Technical support', 'Sokongan teknikal')))}</li><li>${esc(pick(L('يمكن الدفع على أكثر من دفعة', 'Pay in several installments', 'Boleh bayar beransur')))}</li></ul></div></div>
     <div class="ctas">${waBtn()}</div>` : ''}
    <div class="card pbox">${items.map(x => `<div class="price"><span>${esc(LANG === 'ar' ? x.name_ar : LANG === 'ms' ? (x.name_ms || x.name_en) : x.name_en)}</span><b dir="ltr">${esc(Number(x.price).toLocaleString('en-US'))} ${esc(P.currency)}${x.key === 'base' ? ' / ' + esc(tt('year')) : ''}</b></div>`).join('')}
     ${P.trial_days ? `<div class="price trial"><span>🎁 ${esc(pick(L('فترة تجريبية مجانية', 'Free trial', 'Percubaan percuma')))}</span><b>${esc(P.trial_days)} ${esc(pick(L('يوماً', 'days', 'hari')))}</b></div>` : ''}</div>
     <div class="ctas"><a class="btn gold" href="./?demo=1">🚀 ${esc(tt('demo'))}</a><a class="btn" href="./">${esc(tt('start'))}</a></div></div></section>`;
  }
  function draw() {
    document.documentElement.lang = LANG; document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('#lg [data-l]').forEach(b => b.classList.toggle('on', b.dataset.l === LANG));
    document.getElementById('login').textContent = tt('login');
    const extras = ((DATA && DATA.sections) || []).map((s, i) => [s, i]).filter(([s]) => !s.hidden && !RESERVED.includes(s.id)).map(([s, i]) => secExtra(s, i)).join('');
    const galleryDb = ((DATA && DATA.sections) || []).find(s => s.id === 'gallery' && !s.hidden && (s.images || []).length); const galleryHtml = galleryDb ? secExtra(galleryDb, 999) : '';
    const heroT = pick(L('أَبْصِر… شغلك كله في برنامج واحد', 'Absir… your whole business in one app', 'Absir… seluruh perniagaan dalam satu aplikasi'));
    const heroB = pick(L('محاسبة ونقطة بيع ومخازن ومتجر إلكتروني، وتوصيل، ومولدات كهرباء. يعمل بدون إنترنت، بثلاث لغات، وبقيود محاسبية صحيحة لا تُحذف.', 'Accounting, POS, stock, online store, delivery and generators. Offline-ready, in three languages, with correct accounting entries that are never deleted.', 'Perakaunan, POS, stok, kedai dalam talian, penghantaran dan penjana. Berfungsi tanpa internet.'));
    const stats = [[L('نوع نشاط', 'business types', 'jenis perniagaan'), '15+'], [L('لغات', 'languages', 'bahasa'), '3'], [L('بدون إنترنت', 'works offline', 'tanpa internet'), '100%'], [L('قيد يُحذف', 'entries deleted', 'catatan dipadam'), '0']];
    document.getElementById('main').innerHTML = `
     <section class="hero" id="top"><div class="wrap split has"><div><span class="eyebrow">${esc(pick(L('البرنامج الذي يرى شغلك بوضوح', 'The app that sees your business clearly', 'Aplikasi yang melihat perniagaan anda')))}</span><h1>${esc(heroT)}</h1><p>${esc(heroB)}</p>
       <div class="ctas"><a class="btn gold" href="./?demo=1">🚀 ${esc(tt('demo'))}</a><a class="btn" href="./">${esc(tt('start'))}</a>${waBtn()}</div>
       <div class="stats">${stats.map(s => `<div><b>${s[1]}</b><span>${esc(pick(s[0]))}</span></div>`).join('')}</div></div>
       <div class="hshots">${dev('shop_home_d', 'Absir')}<div class="hp1">${phn('gen_home_m', 'generator')}</div><div class="hp2">${phn('dlv_home_m', 'delivery')}</div></div></div></section>
     <section id="types"><div class="wrap"><h2>${esc(pick(L('نشاطك أياً كان… عندنا نموذج له', 'Whatever your business, there is a model for it', 'Apa jua perniagaan anda')))}</h2><p class="mut">${esc(pick(L('كل نوع نشاط له صفحاته ومصطلحاته وتقاريره الخاصة، لا نموذج واحد للجميع.', 'Each type has its own pages, terms and reports — not one-size-fits-all.', 'Setiap jenis ada halaman sendiri.')))}</p>
      <div class="types">${TYPES.map(t => `<div class="tcard"><div class="tic">${t[0]}</div><b>${esc(pick(t[1]))}</b><small>${esc(pick(t[2]))}</small></div>`).join('')}</div></div></section>
     ${SPOT.map(spot).join('')}
     <section id="customers"><div class="wrap"><h2>${esc(pick(L('وزبائنك أيضاً معك: متجر وموقع حساب', 'Your customers too: store and account site', 'Pelanggan anda juga: kedai dan laman akaun')))}</h2><p class="mut">${esc(pick(L('متجر إلكتروني لزبائنك يطلبون منه، وموقع خاص بكل عميل يرى فيه كشف حسابه وفواتيره ويصله إشعار بالعروض.', 'An online store where customers order, and a personal site per customer with statements, invoices and offers.', 'Kedai dalam talian dan laman pelanggan.')))}</p>
      <div class="trio">${phn('store_front_m', 'store')}${phn('store_offers_m', 'offers')}${phn('portal_account_m', 'portal')}</div><div class="mut sm cap" style="text-align:center">${esc(tt('note'))}</div></div></section>
     <section id="features"><div class="wrap"><h2>${esc(pick(L('كل ما تحتاجه… وأكثر', 'Everything you need… and more', 'Semua yang anda perlukan')))}</h2><div class="grid">${FEAT.map(f => `<div class="card"><div class="ic">${f[0]}</div><h3>${esc(pick(f[1]))}</h3><p>${esc(pick(f[2]))}</p></div>`).join('')}</div></div></section>
     <section id="how"><div class="wrap"><h2>${esc(pick(L('ابدأ في دقائق', 'Start in minutes', 'Mula dalam beberapa minit')))}</h2><div class="steps">${STEPS.map((s, i) => `<div class="card step"><span class="n">${i + 1}</span><h3>${esc(pick(s[0]))}</h3><p>${esc(pick(s[1]))}</p></div>`).join('')}</div></div></section>
     <section id="enter"><div class="wrap"><h2>${esc(pick(L('ادخل من بوابتك', 'Enter through your own door', 'Masuk melalui pintu anda')))}</h2><p class="mut">${esc(pick(L('لكل نوع نشاط صفحة دخول وتسجيل خاصة به.', 'Every type has its own sign-in and sign-up page.', 'Setiap jenis ada halaman masuk sendiri.')))}</p>
      <div class="grid">${ENTRY.map(e => `<div class="card"><div class="ic">${e[0]}</div><h3>${esc(pick(e[1]))}</h3><p>${esc(pick(e[2]))}</p><div class="ctas" style="margin-top:14px"><a class="btn gold" href="${e[3]}">${esc(tt('signup'))}</a><a class="btn" href="${e[3]}">${esc(tt('login'))}</a></div></div>`).join('')}</div></div></section>
     ${galleryHtml}${extras}${priceSec()}
     <section id="faq"><div class="wrap"><h2>${esc(pick(L('أسئلة شائعة', 'FAQ', 'Soalan lazim')))}</h2><div class="faq">${FAQ.map(f => `<details class="card"><summary>❓ ${esc(pick(f[0]))}</summary><p>${esc(pick(f[1]))}</p></details>`).join('')}</div></div></section>
     <section id="contact"><div class="wrap cta2"><h2>${esc(pick(L('جاهز تبدأ؟', 'Ready to start?', 'Sedia bermula?')))}</h2><p class="mut">${esc(pick(L('جرّب مجاناً الآن، أو كلّمنا ونجهّز لك نشاطك.', 'Try it free now, or talk to us and we will help you set up.', 'Cuba percuma sekarang.')))}</p><div class="ctas"><a class="btn gold" href="./?demo=1">🚀 ${esc(tt('demo'))}</a><a class="btn" href="./">${esc(tt('start'))}</a>${waBtn()}${C.SUPPORT_WHATSAPP_SHOW ? `<span class="btn" dir="ltr">${esc(C.SUPPORT_WHATSAPP_SHOW)}</span>` : ''}${C.SUPPORT_EMAIL ? `<a class="btn" dir="ltr" href="mailto:${esc(C.SUPPORT_EMAIL)}">✉️ ${esc(C.SUPPORT_EMAIL)}</a>` : ''}</div></div></section>`;
    const nav = [['types', L('الأنشطة', 'Types', 'Jenis')], ['shops', L('المحلات', 'Shops', 'Kedai')], ['restaurants', L('المطاعم', 'Restaurants', 'Restoran')], ['wholesale', L('الجملة', 'Wholesale', 'Borong')], ['generators', L('المولدات', 'Generators', 'Penjana')], ['delivery', L('التوصيل', 'Delivery', 'Penghantaran')], ['features', L('الميزات', 'Features', 'Ciri')], ['pricing', L('الأسعار', 'Pricing', 'Harga')], ['faq', L('أسئلة', 'FAQ', 'Soalan')], ['contact', L('تواصل', 'Contact', 'Hubungi')]];
    document.getElementById('nav').innerHTML = nav.filter(n => document.getElementById(n[0])).map(n => `<a href="#${n[0]}">${esc(pick(n[1]))}</a>`).join('');
    document.getElementById('ft').textContent = pick(DATA && DATA.settings && DATA.settings.footer) || '';
    document.title = heroT;
    try {
      let sb = document.getElementById('stk'); if (!sb) { sb = document.createElement('div'); sb.id = 'stk'; sb.className = 'stk'; document.body.appendChild(sb); }
      sb.innerHTML = `<a class="btn gold" href="./?demo=1">🚀 ${esc(tt('demo'))}</a>${waBtn()}`;
    } catch { }
    document.querySelectorAll('.tabs').forEach(tb => tb.onclick = e => {
      const b = e.target.closest('button'); if (!b) return; const id = tb.dataset.sp;
      tb.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      const sp = SPOT.find(s => s.id === id), label = b.textContent;
      document.getElementById('d-' + id).innerHTML = dev(b.dataset.img + '_d', label);
      const pp = document.getElementById('p-' + id); if (pp && sp.phone && sp.phone[b.dataset.ph]) pp.innerHTML = phn(sp.phone[b.dataset.ph] + '_m', label);
      bindZoom();
    });
    bindZoom();
  }
  function bindZoom() { document.querySelectorAll('[data-zoom]').forEach(im => im.onclick = () => { const lb = document.getElementById('lb'); lb.querySelector('img').src = im.src; lb.hidden = false; }); }
  document.getElementById('lb').onclick = () => { document.getElementById('lb').hidden = true; };
  document.getElementById('lg').onclick = e => { const b = e.target.closest('[data-l]'); if (!b) return; LANG = b.dataset.l; LS.set('lang', LANG); draw(); };
  (async () => {
    try { if (window.Ed) await Ed.load({ rpc: (fn, a) => api(fn, a).then(data => ({ data })) }); } catch { }
    try { DATA = await api('get_site_content'); } catch { DATA = null; }
    try { const ec = (window.Ed && Ed.code()) || ''; PRICE = ec ? await api('public_pricing_for', { p_country: ec }) : await api('public_pricing'); } catch { try { PRICE = await api('public_pricing'); } catch { PRICE = null; } }
    draw();
    // رابط مباشر لقسم: /about#restaurants أو /about?s=restaurants
    try {
      const want = (new URLSearchParams(location.search).get('s') || location.hash.replace('#', '')).trim();
      const el = want && !['ar', 'en', 'ms'].includes(want) && document.getElementById(want);
      if (el) { let u = false; ['touchstart', 'wheel', 'keydown'].forEach(ev => addEventListener(ev, () => u = true, { once: true, passive: true })); const go = () => { if (!u) el.scrollIntoView({ block: 'start', behavior: 'instant' }); }; [60, 500, 1200, 2500].forEach(t => setTimeout(go, t)); }
    } catch { }
  })();
})();
