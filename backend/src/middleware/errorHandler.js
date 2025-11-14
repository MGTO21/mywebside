module.exports = (err, req, res, next) => {
  // سجل الخطأ مع سياق الطلب (آمن: لا تسجل بيانات سرية)
  console.error('[ERROR] ', {
    message: err.message,
    stack: err.stack ? err.stack.split('\n').slice(0, 5).join('\n') : undefined,
    path: req.path,
    method: req.method
  })

  const statusCode = err.statusCode || 500
  const message = err.message || 'حدث خطأ غير متوقع'

  const payload = { success: false, message }
  // في بيئة التطوير نُرجع الاستاك أيضاً لمساعدة المطور
  if (process.env.NODE_ENV === 'development') {
    payload.stack = err.stack
  }

  res.status(statusCode).json(payload)
}
