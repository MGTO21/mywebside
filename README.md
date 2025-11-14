# موقع شخصي احترافي - محمد (مطور Full-Stack)

موقع شخصي كامل ومتطور لمبرمج Full-Stack، يتضمن واجهة أمامية حديثة، واجهة خلفية قوية، ولوحة إدارة شاملة.

## 📁 هيكل المشروع

```
.
├── frontend/          # مشروع Next.js للواجهة الأمامية
├── backend/           # مشروع Node.js/Express للواجهة الخلفية
├── database/          # ملفات قاعدة البيانات MySQL
└── README.md          # هذا الملف
```

## 🚀 التقنيات المستخدمة

### الواجهة الأمامية
- **Next.js 14+** - إطار عمل React
- **React** - مكتبة واجهة المستخدم
- **Tailwind CSS** - تصميم سريع ومتجاوب
- **Framer Motion** - أنيميشن سلسة
- **TypeScript** - نوعية آمنة للكود

### الواجهة الخلفية
- **Node.js** - بيئة تشغيل JavaScript
- **Express** - إطار عمل الويب
- **MySQL** - قاعدة البيانات
- **JWT** - المصادقة والتوثيق
- **bcrypt** - تشفير كلمات المرور

## 📋 المتطلبات

- Node.js 18+ 
- npm أو yarn
- MySQL 8.0+
- Git

## 🔧 الإعداد والتثبيت

### 1. إعداد الواجهة الأمامية

```bash
cd frontend
npm install
cp .env.example .env.local
# قم بتعديل .env.local بإعداداتك
npm run dev
```

### 2. إعداد الواجهة الخلفية

```bash
cd backend
npm install
cp .env.example .env
# قم بتعديل .env بإعدادات قاعدة البيانات والمفاتيح
npm run dev
```

### 3. إعداد قاعدة البيانات

```bash
# قم بتشغيل ملفات SQL في مجلد database/
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

## 📝 المتغيرات البيئية

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### Backend (.env)
```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=portfolio_db
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
```

## 🎯 الميزات

- ✅ تصميم عصري ومتجاوب بالكامل
- ✅ أنيميشن سلسة وتفاعلية
- ✅ لوحة إدارة شاملة مع رفع صور محلي للمشاريع
- ✅ إدارة المشاريع والمدونة مع دعم معرض صور متعدد
- ✅ نموذج تواصل آمن
- ✅ تحسين محركات البحث (SEO)
- ✅ أداء سريع ومحسّن
- ✅ مساعد ذكاء اصطناعي في لوحة الإدارة لتحسين المحتوى
- ✅ تبديل فوري بين العربية والإنجليزية مع خط Tajawal المميز

## 📞 التواصل

- الاسم: محمد
- المهارات: Next.js, Node.js, MySQL, تطوير تطبيقات
- الخدمات: تطوير مواقع، تطوير تطبيقات، استشارات برمجية

## 📄 الترخيص

هذا المشروع مخصص للاستخدام الشخصي.

## 🔐 لوحة الإدارة

- مسار الدخول: `/admin/login`
- المستخدم الافتراضي: `admin@example.com`
- كلمة المرور الافتراضية: `admin123`
- رفع صور المشاريع يتم الآن مباشرة من لوحة التحكم مع دعم عدة صور لكل مشروع.
- مساعد ذكاء اصطناعي تفاعلي مدمج داخل اللوحة لتوليد الأفكار وتحسين النصوص.

## 🗄️ هيكل اللوحة الخلفية (API)

```
backend/
├── server.js
├── src/
│   ├── app.js
│   ├── config/db.js
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── aiController.js
│   │   └── publicController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorHandler.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── aiRoutes.js
│   │   ├── authRoutes.js
│   │   └── publicRoutes.js
│   ├── services/
│   │   └── aiService.js
│   └── utils/
│       ├── password.js
│       └── token.js
└── package.json
```

## 📡 واجهات الـ API الرئيسية

### Public Endpoints
- `GET /api/health` فحص جاهزية الخادم
- `GET /api/settings` إعدادات الموقع العامة
- `GET /api/skills` المهارات
- `GET /api/services` الخدمات
- `GET /api/projects` جميع المشاريع
- `GET /api/projects/featured` المشاريع المميزة
- `GET /api/projects/:id` تفاصيل مشروع
- `GET /api/blog` مقالات المدونة (مع ترقيم الصفحات)
- `GET /api/blog/:slug` تفاصيل مقال محدد
- `GET /api/testimonials` تقييمات العملاء
- `POST /api/contact` استقبال رسائل التواصل

### Admin Endpoints (محمية بـ JWT)
- `POST /api/auth/login` تسجيل الدخول
- `GET /api/admin/stats` إحصائيات عامة
- CRUD للمشاريع: `/api/admin/projects`
- CRUD للمقالات: `/api/admin/blog`
- الرسائل: `/api/admin/messages`
- تحديث الإعدادات: `/api/admin/settings`
- `POST /api/admin/projects/:id/images` رفع عدة صور للمشروع.
- `DELETE /api/admin/projects/:id/images/:imageId` حذف صورة.
- `POST /api/ai/chat` مساعد الذكاء الاصطناعي (يُستخدم من الموقع ولوحة الإدارة).

## 🧪 اختبارات & بناء

لتجهيز المشروع للإنتاج:

```bash
# الواجهة الأمامية
cd frontend
npm install
npm run build

# الواجهة الخلفية
cd ../backend
npm install
npm run start
```

## ☁️ النشر

- **الواجهة الأمامية**: يمكن النشر على Vercel أو Netlify (مع ضبط متغيرات البيئة `NEXT_PUBLIC_API_URL` و`NEXT_PUBLIC_SITE_URL`).
- **الواجهة الخلفية**: يمكن النشر على أي خادم Node.js أو خدمات مثل Render/Heroku. تأكد من تحديث إعدادات CORS.
- **قاعدة البيانات**: استخدم MySQL مُدار (PlanetScale, Supabase, AWS RDS) أو خادمك الخاص.

## 🛡️ أفضل الممارسات المطبقة

- دعم تخزين الصور في قاعدة البيانات مباشرة مع علاقات كاملة.
- حماية ضد الهجمات الشائعة باستخدام `helmet` و`rate-limit`.
- استعمال JWT للمصادقة على لوحة الإدارة.
- تصميم متجاوب مع أنيميشن باستخدام Framer Motion وواجهة معرض صور تفاعلية.
- مساعد ذكاء اصطناعي مفتوح المصدر (Hugging Face) للخدمات التفاعلية.
- فصل واضح بين الواجهة الأمامية والخلفية مع طبقة API نظيفة.
- إمكانية التوسعة المستقبلية بإضافة موارد جديدة بسهولة.

## 🎛️ إعداد المتغيرات البيئية (مستجدات)

### backend/.env
```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=portfolio_db
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
AI_API_URL=https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2
AI_API_KEY=hf_your_huggingface_token
AI_MAX_TOKENS=512
```
> استبدل `JWT_SECRET` بقيمة قوية، وضع توكن Hugging Face الخاص بك بدلاً من القيمة الافتراضية. لا ترفع ملف `.env` لمستودع عام.

### frontend/.env.local
```
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## 📬 ملاحظات

- تأكد من إعادة تشغيل خادم الواجهة الخلفية بعد تعديل متغيرات البيئة.
- عند رفع عدد كبير من الصور، راقب حجم قاعدة البيانات وأدائها.
- المساعد الذكي يعتمد على واجهات Hugging Face، لذا راقب محدودية الاستهلاك المجاني.
- يمكن توسيع النظام لاحقاً لحفظ محادثات الذكاء الاصطناعي أو استبدال النموذج بنموذج آخر.
- يمكن إضافة قنوات رفع سحابية لاحقاً إذا رغبت بالخروج من التخزين داخل قاعدة البيانات.

