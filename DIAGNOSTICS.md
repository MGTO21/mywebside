# دليل التشخيص - موقع Portfolio

## كيفية استخدام التشخيصات

تم إضافة console.log في عدة أماكن لتتبع المشاكل:

### 1. في الواجهة الأمامية (Frontend)

افتح **Console** في المتصفح (F12) وستجد:

#### عند إضافة مشروع:
- `[DEBUG] onSubmit - Form data:` - البيانات من النموذج
- `[DEBUG] onSubmit - Title:` - قيمة العنوان ونوعه
- `[DEBUG] onSubmit - Payload before cleanPayload:` - البيانات قبل التنظيف
- `[DEBUG] api.createProject - Original payload:` - البيانات الأصلية
- `[DEBUG] api.createProject - Cleaned payload:` - البيانات بعد التنظيف
- `[DEBUG] api.createProject - JSON body:` - JSON النهائي المرسل

#### عند حفظ الإعدادات:
- `[DEBUG] Settings onSubmit - Form data:` - البيانات من النموذج
- `[DEBUG] Settings onSubmit - Cleaned data:` - البيانات بعد التنظيف
- `[DEBUG] api.updateSettings - Payload:` - البيانات المرسلة
- `[DEBUG] api.updateSettings - JSON body:` - JSON النهائي

### 2. في الواجهة الخلفية (Backend)

افتح **Terminal** حيث يعمل الخادم وستجد:

#### عند إضافة مشروع:
- `[DEBUG] createProject - Received body:` - البيانات المستقبلة
- `[DEBUG] createProject - Title type:` - نوع العنوان
- `[DEBUG] createProject - Title value:` - قيمة العنوان
- `[DEBUG] createProject - Processed title:` - العنوان بعد المعالجة

#### عند حفظ الإعدادات:
- `[DEBUG] updateSettings - Received body:` - البيانات المستقبلة
- `[DEBUG] updateSettings - Keys to update:` - المفاتيح المراد تحديثها
- `[DEBUG] updateSettings - Updating [key] = [value]` - كل مفتاح وقيمته
- `[DEBUG] updateSettings - Retrieved from DB:` - البيانات من قاعدة البيانات
- `[DEBUG] updateSettings - Final settings object:` - الكائن النهائي

## المشاكل الشائعة والحلول

### المشكلة 1: "عنوان المشروع مطلوب" رغم إدخال العنوان

**التحقق:**
1. افتح Console في المتصفح
2. ابحث عن `[DEBUG] onSubmit - Title:`
3. تحقق من أن العنوان موجود وليس `undefined` أو `null`
4. تحقق من `[DEBUG] api.createProject - Title in cleaned:`

**الحل:**
- إذا كان العنوان `undefined` في `cleaned payload`، المشكلة في `cleanPayload`
- تأكد من أن حقل العنوان في النموذج مربوط بشكل صحيح بـ `register('title')`

### المشكلة 2: الإعدادات لا تُحفظ

**التحقق:**
1. افتح Console في المتصفح
2. ابحث عن `[DEBUG] Settings onSubmit - Cleaned data:`
3. تحقق من أن جميع القيم موجودة
4. افتح Terminal للـ backend
5. تحقق من `[DEBUG] updateSettings - Received body:`
6. تحقق من `[DEBUG] updateSettings - Retrieved from DB:`

**الحل:**
- إذا كانت البيانات تصل للـ backend لكن لا تُحفظ، المشكلة في قاعدة البيانات
- تحقق من أن جدول `site_settings` موجود
- تحقق من أن المفاتيح صحيحة

## إزالة التشخيصات بعد الإصلاح

بعد حل المشاكل، يمكنك إزالة جميع `console.log` التي تبدأ بـ `[DEBUG]` و `[ERROR]` من:
- `frontend/lib/api.ts`
- `frontend/app/admin/projects/page.tsx`
- `frontend/app/admin/settings/page.tsx`
- `backend/src/controllers/adminController.js`
- `backend/src/app.js`

