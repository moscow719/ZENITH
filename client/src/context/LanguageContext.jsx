import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const LANGUAGE_STORAGE_KEY = 'zenith_lang';

const ARABIC_TRANSLATIONS = {
  'ATELIER WARDROBE — COLLECTION': 'أتيليه ووردروب — المجموعة',
  'Curated Pieces': 'قطع مختارة بعناية',
  All: 'الكل',
  'Sort: Featured': 'الترتيب: المميّزة',
  'Price: Low to High': 'السعر: من الأقل إلى الأعلى',
  'Price: High to Low': 'السعر: من الأعلى إلى الأقل',
  'View details for {{title}}': 'عرض تفاصيل {{title}}',
  'Toggle wishlist': 'تبديل قائمة الأمنيات',
  'Main navigation': 'التنقّل الرئيسي',
  Language: 'اللغة',
  'Track an order': 'تتبّع طلبًا',
  'Items': 'المنتجات',
  'Close order tracking': 'إغلاق تتبّع الطلب',
  '{{count}} left': 'متبقي {{count}}',
  '{{count}} pieces': '{{count}} قطعة',
  '{{count}} pieces across sizes': '{{count}} قطعة بمقاسات مختلفة',
  '{{rating}} out of 5 stars': '{{rating}} من 5 نجوم',
  'Structured Heavyweight Apparel — MERN Stack Edition': 'ملابس بتصميم متين — إصدار MERN Stack',
  'Removed from wishlist': 'أُزيل من قائمة الأمنيات',
  'Saved to wishlist': 'أُضيف إلى قائمة الأمنيات',
  'Enter a promo code first': 'أدخل رمز الخصم أولًا',
  'Promo code applied': 'تم تطبيق رمز الخصم',
  'Invalid promo code': 'رمز الخصم غير صالح',
  'Atelier Garment': 'قطعة من أتيليه',
  'Select the size you usually wear. Stock availability for this piece is shown beside each size on the product page.': 'اختر المقاس الذي ترتديه عادةً. يظهر توفّر هذه القطعة بجانب كل مقاس في صفحة المنتج.',
  'Exact garment measurements are not available for this product.': 'قياسات هذه القطعة غير متاحة حاليًا.',
  'A closer look': 'نظرة عن قرب',
  'Close shopping bag': 'إغلاق حقيبة التسوّق',
  'Card': 'بطاقة',
  'Wallet': 'محفظة إلكترونية',
  'email': 'البريد الإلكتروني',
  'phone': 'الهاتف',
  'Ref.': 'المرجع:',
  'Processing': 'قيد التجهيز',
  'Shipped': 'تم الشحن',
  'Cancelled': 'ملغي',
  'Warm Oatmeal': 'شوفان دافئ',
  'Obsidian Black': 'أسود داكن',
  'Forest Moss': 'أخضر طحلبي',
  'Slate Mist': 'رمادي ضبابي',
  'Espresso Bark': 'بني إسبريسو',
  'Charcoal Ash': 'فحمي',
  'Raw Linen': 'كتان خام',
  Sandstone: 'رملي',
  'Terracotta Clay': 'طيني محروق',
  'Umber': 'بني داكن',
  'Pieces': 'القطع',
  'Decrease quantity of {{title}}': 'تقليل كمية {{title}}',
  'Increase quantity of {{title}}': 'زيادة كمية {{title}}',
  'Discount': 'الخصم',
  'Your order total is confirmed securely before it reaches our studio.': 'يتم تأكيد إجمالي طلبك بأمان قبل وصوله إلى متجرنا.',
  'Sort products': 'ترتيب المنتجات',
  'Loading dashboard view': 'جارٍ تحميل لوحة التحكم',
  'Loading Atelier Admin': 'جارٍ تحميل لوحة إدارة أتيليه',
  'Enter Atelier': 'ادخل إلى أتيليه',
  'Form, fabric, and the quiet art of getting dressed.': 'تصميم وخامة وفنّ الأناقة الهادئة.',
  'Atelier Wardrobe · Studio collection': 'أتيليه ووردروب · مجموعة الاستوديو',
  Rack: 'عرض ثلاثي الأبعاد',
  'Shop All': 'المجموعة',
  Lookbook: 'الإطلالات',
  About: 'عن المتجر',
  'Track Order': 'تتبّع الطلب',
  Bag: 'الحقيبة',
  'Open bag, {{count}} items': 'افتح الحقيبة، {{count}} قطعة',
  'Preparing the atelier': 'جارٍ تجهيز الأتيليه',
  'Loading the collection': 'جارٍ تحميل المجموعة',
  'Opening your bag': 'جارٍ فتح حقيبتك',
  'Loading product details': 'جارٍ تحميل تفاصيل المنتج',
  'Loading order tracking': 'جارٍ تحميل تتبّع الطلب',
  'Added to your bag': 'أُضيف إلى حقيبتك',
  'Dismiss added to bag notice': 'إخفاء إشعار إضافة المنتج',
  'View Bag': 'عرض الحقيبة',
  Checkout: 'إتمام الشراء',
  'Stage 03 · Delivery': 'المرحلة 03 · التوصيل',
  'Share your delivery details and we’ll prepare your Atelier Wardrobe pieces with care.': 'أدخل بيانات التوصيل وسنجهّز قطعك بعناية.',
  'Full Name': 'الاسم الكامل',
  'Your full name': 'اكتب اسمك الكامل',
  'Email Address': 'البريد الإلكتروني',
  'Phone Number': 'رقم الهاتف',
  'Your phone number': 'اكتب رقم هاتفك',
  Governorate: 'المحافظة',
  City: 'المدينة',
  'City or district': 'المدينة أو المنطقة',
  'Street Address': 'عنوان الشارع',
  'Building, street and apartment': 'المبنى والشارع ورقم الشقة',
  'Delivery Notes': 'ملاحظات التوصيل',
  Optional: 'اختياري',
  'Anything our courier should know?': 'هل لديك ملاحظات للمندوب؟',
  'Payment Method': 'طريقة الدفع',
  'Confirm via WhatsApp': 'التأكيد عبر واتساب',
  'Back to Bag': 'العودة إلى الحقيبة',
  'Continue Shopping': 'متابعة التسوّق',
  'Where should we send it?': 'إلى أين نرسل طلبك؟',
  'Please fill in your name, email, and phone number': 'يرجى إدخال الاسم والبريد الإلكتروني ورقم الهاتف.',
  'Please enter a valid full name using letters': 'يرجى كتابة اسم صحيح باستخدام الحروف.',
  'Please enter your full name, not a city name': 'يرجى كتابة اسمك الكامل وليس اسم مدينة.',
  'Please enter your city and street address': 'يرجى إدخال المدينة وعنوان الشارع.',
  'Enter the six-digit verification code': 'أدخل رمز التحقق المكوّن من ستة أرقام.',
  'Verification code sent to your email.': 'أرسلنا رمز التحقق إلى بريدك الإلكتروني.',
  'Email verification code': 'رمز التحقق عبر البريد الإلكتروني',
  'Resend code': 'إعادة إرسال الرمز',
  'Send verification code': 'إرسال رمز التحقق',
  'Verify code and place order': 'تحقّق من الرمز وأرسل الطلب',
  'Processing checkout...': 'جارٍ إتمام الشراء...',
  'Verify your email before placing the order': 'تحقّق من بريدك الإلكتروني قبل إرسال الطلب.',
  'Verification code is invalid, expired, or already used': 'رمز التحقق غير صحيح أو منتهي الصلاحية أو مستخدم بالفعل.',
  'Checkout email verification is temporarily unavailable': 'التحقق عبر البريد الإلكتروني غير متاح مؤقتًا.',
  'Checkout is temporarily unavailable because transactional storage is required': 'إتمام الشراء غير متاح مؤقتًا؛ يلزم دعم المعاملات في قاعدة البيانات.',
  'A bag item is no longer available. Remove it and add it again.': 'أحد المنتجات لم يعد متاحًا. احذفه من الحقيبة ثم أضفه مجددًا.',
  'The server did not return a confirmed order': 'لم يصل تأكيد الطلب من الخادم.',
  'Order placed successfully': 'تم إرسال طلبك بنجاح.',
  'Order failed: {{message}}': 'تعذّر إرسال الطلب: {{message}}',
  'Please try again': 'يرجى المحاولة مرة أخرى.',
  'Preparing your order…': 'جارٍ تجهيز طلبك…',
  'Place Order · {{price}}': 'تأكيد الطلب · {{price}}',
  'Place Order': 'تأكيد الطلب',
  'Complimentary shipping unlocked': 'أصبح التوصيل مجانيًا',
  'Add {{price}} for complimentary shipping': 'أضف {{price}} لتحصل على توصيل مجاني',
  'Progress toward free shipping': 'التقدّم نحو التوصيل المجاني',
  Subtotal: 'المجموع الفرعي',
  'Discount ({{code}})': 'الخصم ({{code}})',
  'Shipping · {{governorate}}': 'التوصيل · {{governorate}}',
  Complimentary: 'مجاني',
  Total: 'الإجمالي',
  'Order Summary': 'ملخص الطلب',
  'Your Bag': 'حقيبتك',
  'A considered collection': 'مجموعة مختارة بعناية',
  'Your bag is waiting.': 'حقيبتك بانتظار اختياراتك.',
  'Discover a piece that feels like it was made for you, then find it here.': 'اكتشف قطعة تناسبك، وستجدها هنا في حقيبتك.',
  'Selected pieces': 'القطع المختارة',
  Quantity: 'الكمية',
  Price: 'السعر',
  Qty: 'الكمية',
  Remove: 'إزالة',
  'The final details': 'اللمسات الأخيرة',
  'Promotion code': 'رمز الخصم',
  'Enter code': 'أدخل الرمز',
  Apply: 'تطبيق',
  'Proceed to Checkout': 'المتابعة لإتمام الشراء',
  'Shipping and final totals are confirmed when your order is placed.': 'تُؤكَّد رسوم التوصيل والإجمالي عند إرسال الطلب.',
  'Order confirmation': 'تأكيد الطلب',
  'Order received': 'تم استلام الطلب',
  'Thank you, {{name}}.': 'شكرًا لك، {{name}}.',
  'Your reference is': 'رقم طلبك هو',
  'Pieces in your order': 'القطع في طلبك',
  Summary: 'الملخص',
  'Send Order on WhatsApp': 'إرسال الطلب عبر واتساب',
  'Track This Order': 'تتبّع هذا الطلب',
  'Your Bag is waiting.': 'حقيبتك بانتظار اختياراتك.',
  'Order placed': 'تم إرسال الطلب',
  'Free shipping': 'توصيل مجاني',
  'Secure Checkout': 'إتمام شراء آمن',
  'Order Tracking': 'تتبّع الطلب',
  'A little closer to your door': 'طلبك يقترب من بابك',
  'Follow your order.': 'تابع مسار طلبك.',
  'Enter your order reference and the email or phone number used at checkout to see its latest status.': 'أدخل رقم الطلب والبريد الإلكتروني أو رقم الهاتف المستخدم عند الشراء للاطلاع على آخر تحديث.',
  'Order Number': 'رقم الطلب',
  'Verify with': 'التحقّق باستخدام',
  'Email used at checkout': 'البريد الإلكتروني المستخدم عند الشراء',
  'Phone used at checkout': 'رقم الهاتف المستخدم عند الشراء',
  'Verification type': 'طريقة التحقّق',
  'Checking…': 'جارٍ التحقّق…',
  'Find Order': 'اعثر على الطلب',
  'Finding your order': 'جارٍ البحث عن طلبك',
  'Enter your order number and the email or phone used at checkout.': 'أدخل رقم الطلب والبريد الإلكتروني أو الهاتف المستخدم عند الشراء.',
  'Enter a valid email address.': 'يرجى إدخال بريد إلكتروني صحيح.',
  'Enter a valid phone number.': 'يرجى إدخال رقم هاتف صحيح.',
  "We couldn't find a matching order. Check your order number and verification details.": 'لم نعثر على طلب مطابق. تحقّق من رقم الطلب وبيانات التحقّق.',
  'Order tracking is temporarily unavailable. Please try again in a moment.': 'خدمة تتبّع الطلب غير متاحة مؤقتًا. حاول مجددًا بعد قليل.',
  'Order cancelled': 'تم إلغاء الطلب',
  'This order is no longer moving through the delivery stages. Contact the studio if you need help.': 'توقّف هذا الطلب عن المرور بمراحل التوصيل. تواصل مع المتجر إذا احتجت إلى المساعدة.',
  Received: 'تم الاستلام',
  Confirmed: 'تم التأكيد',
  Preparing: 'قيد التجهيز',
  'On its way': 'في الطريق',
  Delivered: 'تم التوصيل',
  'Order progress': 'حالة الطلب',
  'Order reference': 'رقم الطلب',
  'Your selection': 'اختياراتك',
  'Order Items': 'منتجات الطلب',
  'Delivery address': 'عنوان التوصيل',
  Payment: 'الدفع',
  Pending: 'قيد الانتظار',
  Paid: 'مدفوع',
  Failed: 'فشل الدفع',
  Refunded: 'تم ردّ المبلغ',
  'Placed · {{date}}': 'تاريخ الطلب · {{date}}',
  'Last updated · {{date}}': 'آخر تحديث · {{date}}',
  'At a glance': 'نظرة سريعة',
  'Cash on Delivery': 'الدفع عند الاستلام',
  'WhatsApp confirmation': 'التأكيد عبر واتساب',
  'New · No reviews yet': 'جديد · لا توجد مراجعات بعد',
  'New Arrival': 'وصل حديثًا',
  Featured: 'مميّز',
  'Atelier Essential': 'من أساسيات أتيليه',
  Category: 'الفئة',
  Reference: 'المرجع',
  Availability: 'التوفّر',
  'pieces across sizes': 'قطعة بمقاسات مختلفة',
  'Check size availability': 'تحقّق من توفّر المقاسات',
  Fit: 'القَصّة',
  Material: 'الخامة',
  'Atelier Wardrobe': 'أتيليه ووردروب',
  'Product Details': 'تفاصيل المنتج',
  'Close product details': 'إغلاق تفاصيل المنتج',
  'Refreshing product details…': 'جارٍ تحديث تفاصيل المنتج…',
  'Select product image {{number}}': 'اختر صورة المنتج {{number}}',
  'Show product image {{number}}': 'عرض صورة المنتج {{number}}',
  'Product image unavailable': 'صورة المنتج غير متاحة',
  'Zoom image': 'تكبير الصورة',
  'Close image zoom': 'إغلاق تكبير الصورة',
  'No ratings yet': 'لا توجد تقييمات بعد',
  'out of 5 stars': 'من 5 نجوم',
  '{{count}} review': '{{count}} مراجعة',
  '{{count}} reviews': '{{count}} مراجعات',
  'Save {{percent}}%': 'وفّر {{percent}}٪',
  'A considered Atelier Wardrobe piece, designed to become part of your everyday rotation.': 'قطعة مختارة من أتيليه ووردروب لترافق إطلالاتك اليومية.',
  Color: 'اللون',
  'As shown': 'كما يظهر',
  'Select {{color}}': 'اختر اللون {{color}}',
  'Select size': 'اختر المقاس',
  'Select size {{size}}': 'اختر المقاس {{size}}',
  '{{size}}, out of stock': '{{size}}، غير متاح',
  'Sold out': 'نفد المخزون',
  '{{count}} available in {{size}}': 'متاح {{count}} بمقاس {{size}}',
  '{{size}} is currently unavailable': 'المقاس {{size}} غير متاح حاليًا',
  'All sizes are currently out of stock': 'نفدت جميع المقاسات حاليًا.',
  'Add to Bag': 'أضف إلى الحقيبة',
  'Remove from wishlist': 'إزالة من قائمة الأمنيات',
  'Add to wishlist': 'أضف إلى قائمة الأمنيات',
  'Free Shipping': 'توصيل مجاني',
  'Easy Returns': 'إرجاع سهل',
  'Secure Payment': 'دفع آمن',
  Details: 'التفاصيل',
  Materials: 'الخامات',
  'Size & Fit': 'المقاس والقَصّة',
  'Shipping & Returns': 'التوصيل والإرجاع',
  'Product information': 'معلومات المنتج',
  'Made to be lived in.': 'راحة ترافقك كل يوم.',
  'The fabric story.': 'حكاية الخامة.',
  'Find your fit.': 'اعثر على مقاسك.',
  'From our studio to you.': 'من الاستوديو إليك.',
  'A considered piece from the Atelier Wardrobe collection.': 'قطعة مختارة بعناية من مجموعة أتيليه ووردروب.',
  'Material details have not been added to this product record yet. Contact the studio if you need fabric information before ordering.': 'لم تُضف تفاصيل الخامة لهذا المنتج بعد. تواصل مع المتجر إذا احتجت إلى معلومات قبل الطلب.',
  'Select your size above. Availability is shown for each size using current stock.': 'اختر المقاس أعلاه. يظهر التوفّر لكل مقاس وفقًا للمخزون الحالي.',
  'Open Size Guide': 'افتح دليل المقاسات',
  'Shipping cost and complimentary-shipping eligibility are confirmed at checkout for your delivery zone. For return or exchange questions, contact Atelier Wardrobe before placing your order.': 'تُحدَّد رسوم التوصيل وإمكانية التوصيل المجاني عند إتمام الشراء. للاستفسار عن الإرجاع أو الاستبدال، تواصل مع أتيليه ووردروب قبل الطلب.',
  'Continue exploring': 'اكتشف المزيد',
  'You May Also Like': 'قد يعجبك أيضًا',
  'Selected for you': 'اختيرت لك',
  'Close size guide': 'إغلاق دليل المقاسات',
  'Boxy relaxed fit': 'قَصّة واسعة ومريحة',
  Chest: 'الصدر',
  Length: 'الطول',
  Sleeve: 'الكمّ',
  'AUTUMN / WINTER • 3D RACK COLLECTION': 'خريف / شتاء • مجموعة عرض ثلاثي الأبعاد',
  'Interactive 3D clothing rack': 'عارض ملابس تفاعلي ثلاثي الأبعاد',
  'Five garments on the 3D atelier rack': 'خمس قطع على عارض الأتيليه ثلاثي الأبعاد',
  'Inspect piece {{code}}': 'استعرض القطعة {{code}}',
  'Explore the Atelier': 'استكشف الأتيليه',
  'Drag 360° • Scroll to zoom': 'اسحب للتدوير • مرّر للتكبير',
  'Toggle automatic 360-degree rotation': 'تشغيل أو إيقاف الدوران التلقائي 360°',
  'Automatic rotation is disabled by reduced motion preference': 'الدوران التلقائي متوقف وفقًا لإعداد تقليل الحركة.',
  'Auto rotate': 'دوران تلقائي',
  'Zoom out': 'تصغير',
  'Zoom in': 'تكبير',
  'Reset rotation and zoom': 'إعادة ضبط الدوران والتكبير',
  Reset: 'إعادة ضبط',
  'Close 3D view': 'إغلاق العرض ثلاثي الأبعاد',
  'Previous garment': 'القطعة السابقة',
  'Next garment': 'القطعة التالية',
  'Garment details': 'تفاصيل القطعة',
  'View full details': 'عرض التفاصيل كاملة',
  'Hide details': 'إخفاء التفاصيل',
  'View details / Select size': 'عرض التفاصيل / اختر المقاس',
  Size: 'المقاس',
  'This rack piece is not available': 'هذه القطعة غير متاحة.',
  '{{size}} is currently out of stock': 'نفد المخزون من المقاس {{size}}.',
  'Size Guide': 'دليل المقاسات',
  'Size Guide (cm)': 'دليل المقاسات (سم)',
  'Add {{size}} to bag': 'أضف المقاس {{size}} إلى الحقيبة',
  'AUTUMN / WINTER': 'خريف / شتاء',
  Dashboard: 'لوحة التحكم',
  Products: 'المنتجات',
  Categories: 'الفئات',
  Inventory: 'المخزون',
  Orders: 'الطلبات',
  Customers: 'العملاء',
  Shipping: 'التوصيل',
  Coupons: 'القسائم',
  Settings: 'الإعدادات',
  'Dashboard Overview': 'نظرة عامة على لوحة التحكم',
  'Products Management': 'إدارة المنتجات',
  'Categories Management': 'إدارة الفئات',
  'Inventory & Logs': 'المخزون والسجلّات',
  'Orders Management': 'إدارة الطلبات',
  'Shipping Zones': 'مناطق التوصيل',
  'Coupons & Discounts': 'القسائم والخصومات',
  'Store Settings': 'إعدادات المتجر',
  'Store live': 'المتجر متاح',
  'Here’s what’s happening with your store today.': 'إليك آخر مستجدات متجرك اليوم.',
  Admin: 'المشرف',
  'Admin Workspace': 'مساحة الإدارة',
  'Logout': 'تسجيل الخروج',
  'Open navigation menu': 'فتح قائمة التنقّل',
  'Close navigation menu': 'إغلاق قائمة التنقّل',
  'Close navigation': 'إغلاق قائمة التنقّل',
  'Atelier Wardrobe — Order Confirmation': 'أتيليه ووردروب — تأكيد الطلب',
  'Order #': 'رقم الطلب',
  Name: 'الاسم',
  Phone: 'الهاتف',
  Address: 'العنوان',
  FREE: 'مجاني',
  'Order #: {{number}}': 'رقم الطلب: {{number}}',
  'Name: {{name}}': 'الاسم: {{name}}',
  'Phone: {{phone}}': 'الهاتف: {{phone}}',
  'Address: {{address}}': 'العنوان: {{address}}',
  'Subtotal: {{price}}': 'المجموع الفرعي: {{price}}',
  'Shipping: {{price}}': 'التوصيل: {{price}}',
  'Total: {{price}}': 'الإجمالي: {{price}}',
  'No product image is available': 'لا تتوفر صورة لهذا المنتج',
  'Original': 'اللون الأصلي',
  Cairo: 'القاهرة',
  Giza: 'الجيزة',
  Alexandria: 'الإسكندرية',
  Dakahlia: 'الدقهلية',
  Sharqia: 'الشرقية',
  Hoodies: 'هوديز',
  Crewnecks: 'سويت شيرت بياقة دائرية',
  Sweatshirts: 'سويت شيرت',
  'Heavyweight Boxy Hoodie — Oat': 'هودي واسع وثقيل — بلون الشوفان',
  'Loopback Crewneck — Espresso': 'سويت شيرت لوب باك — بلون الإسبريسو',
  'Washed Zip Sweatshirt — Charcoal': 'سويت شيرت بسحّاب مغسول — فحمي',
  'Structured Fleece Pullover — Stone': 'بلوفر فليس بقَصّة مريحة — حجري',
  'Archive Rack Piece 01 — Sand': 'قطعة أرشيفية 01 — رملي',
  'Archive Rack Piece 02 — Obsidian': 'قطعة أرشيفية 02 — أسود داكن',
  'Rack Edition 04 — Raw Linen': 'إصدار العارض 04 — كتان خام',
  'Rack Edition 05 — Umber': 'إصدار العارض 05 — بني داكن',
};

const COLOR_TRANSLATIONS = {
  oat: 'شوفان',
  sand: 'رملي',
  linen: 'كتان',
  stone: 'حجري',
  cream: 'كريمي',
  espresso: 'إسبريسو',
  umber: 'بني داكن',
  charcoal: 'فحمي',
  obsidian: 'أسود داكن',
  black: 'أسود',
  moss: 'طحلبي',
  forest: 'أخضر داكن',
  slate: 'رمادي مزرق',
  terracotta: 'طوبي',
  white: 'أبيض',
  navy: 'كحلي',
  beige: 'بيج',
  grey: 'رمادي',
  gray: 'رمادي',
  brown: 'بني',
  original: 'اللون الأصلي',
};

const ARABIC_PRODUCT_TITLES = {
  'ATL-HD-001': ARABIC_TRANSLATIONS['Heavyweight Boxy Hoodie — Oat'],
  'ATL-CR-002': ARABIC_TRANSLATIONS['Loopback Crewneck — Espresso'],
  'ATL-ZP-003': ARABIC_TRANSLATIONS['Washed Zip Sweatshirt — Charcoal'],
  'ATL-PL-004': ARABIC_TRANSLATIONS['Structured Fleece Pullover — Stone'],
  'ATL-RK-005': ARABIC_TRANSLATIONS['Archive Rack Piece 01 — Sand'],
  'ATL-RK-006': ARABIC_TRANSLATIONS['Archive Rack Piece 02 — Obsidian'],
  'ATL-RK-007': ARABIC_TRANSLATIONS['Rack Edition 04 — Raw Linen'],
  'ATL-RK-008': ARABIC_TRANSLATIONS['Rack Edition 05 — Umber'],
};

const LanguageContext = createContext(null);

function readLanguage() {
  try {
    return localStorage.getItem(LANGUAGE_STORAGE_KEY) === 'ar' ? 'ar' : 'en';
  } catch {
    return 'en';
  }
}

export function translate(text, language = 'en', values = {}) {
  const source = typeof text === 'string' ? text : String(text ?? '');
  const appliedCoupon = language === 'ar' ? source.match(/^Applied (.+)$/) : null;
  const template = appliedCoupon
    ? `تم تطبيق رمز الخصم: ${appliedCoupon[1]}`
    : language === 'ar'
      ? ARABIC_TRANSLATIONS[source] || source
      : source;
  return template.replace(/\{\{(\w+)\}\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : match
  );
}

export function formatPrice(amount, language = 'en') {
  const numericAmount = Number(amount) || 0;
  const formattedAmount = new Intl.NumberFormat(language === 'ar' ? 'en-EG' : 'en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numericAmount);
  return language === 'ar' ? `${formattedAmount} ج.م` : `$${formattedAmount}`;
}

export function getLocalizedProductText(product, field, language = 'en') {
  if (!product) return '';
  if (language !== 'ar') return product[field] || '';

  const arabicValue =
    product[`${field}Ar`] ||
    product.translations?.ar?.[field] ||
    (field === 'title' ? ARABIC_PRODUCT_TITLES[product.sku] : '');
  if (arabicValue) return arabicValue;

  if (field === 'categoryName') {
    return translate(product.categoryName || '', language);
  }
  if (field === 'title' && product.title) {
    const mappedTitle = translate(product.title, language);
    if (mappedTitle !== product.title) return mappedTitle;
  }
  return product[field] || '';
}

export function getLocalizedColorName(color, language = 'en') {
  const name = typeof color === 'string'
    ? color
    : color?.name || color?.colorName || color?.color || '';
  if (language !== 'ar') return name;
  const mappedName = translate(name, language);
  if (mappedName !== name) return mappedName;
  const arabicName = color && typeof color === 'object'
    ? color.nameAr || color.colorNameAr || color.translations?.ar?.name
    : '';
  if (arabicName) return arabicName;
  const key = String(name).trim().toLowerCase().split(/[\s-]/)[0];
  return COLOR_TRANSLATIONS[key] || name;
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(readLanguage);
  const setLanguage = useCallback((nextLanguage) => {
    const next = nextLanguage === 'ar' ? 'ar' : 'en';
    setLanguageState(next);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // The selected language still applies for this session if storage is unavailable.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  useEffect(() => {
    const syncLanguage = (event) => {
      if (event.key === LANGUAGE_STORAGE_KEY) {
        setLanguageState(event.newValue === 'ar' ? 'ar' : 'en');
      }
    };
    window.addEventListener('storage', syncLanguage);
    return () => window.removeEventListener('storage', syncLanguage);
  }, []);

  const value = useMemo(() => ({
    language,
    setLanguage,
    t: (text, values) => translate(text, language, values),
    formatPrice: (amount) => formatPrice(amount, language),
    productText: (product, field) => getLocalizedProductText(product, field, language),
    colorName: (color) => getLocalizedColorName(color, language),
  }), [language, setLanguage]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}
