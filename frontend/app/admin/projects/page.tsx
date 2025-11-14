'use client'

import { AdminLayout } from '@/components/admin/AdminLayout'
import { api } from '@/lib/api'
import { Project } from '@/types'
import { useAdminAuth } from '@/hooks/useAdminAuth'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { FiImage, FiPlus, FiTrash, FiUpload, FiX, FiCheckCircle, FiAlertCircle } from 'react-icons/fi'

interface FormData {
  title: string
  short_description?: string
  category?: string
  project_url?: string
  github_url?: string
  technologies?: string
}

export default function AdminProjectsPage() {
  const { token, isLoading: authLoading } = useAdminAuth({ requireAuth: true })
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [uploadingProjectId, setUploadingProjectId] = useState<number | null>(null)
  const [previewImages, setPreviewImages] = useState<Record<number, string[]>>({})
  const [newProjectFilesPreview, setNewProjectFilesPreview] = useState<string[]>([])
  const [newProjectFiles, setNewProjectFiles] = useState<File[]>([])
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [isGeneratingDescription, setIsGeneratingDescription] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { isSubmitting, errors }
  } = useForm<FormData>({
    defaultValues: {
      title: '',
      short_description: '',
      category: '',
      project_url: '',
      github_url: ''
    }
  })

  const loadProjects = async () => {
    try {
      setLoading(true)
      const response = await api.getProjects()
      const list = ((response as any).data || (response as any) || []) as Project[]
      setProjects(list)
    } catch (error: any) {
      console.error('Failed to load projects', error)
      setMessage({ type: 'error', text: 'فشل تحميل المشاريع: ' + (error?.message || 'خطأ غير معروف') })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) {
      loadProjects()
    }
  }, [token])

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 5000)
  }

  const onSubmit = async (data: FormData) => {
    if (!token) {
      showMessage('error', 'غير مصرح لك. يرجى تسجيل الدخول مرة أخرى.')
      return
    }

    console.log('[DEBUG] onSubmit - Form data:', data)
    console.log('[DEBUG] onSubmit - Title:', data.title, 'Type:', typeof data.title)

    if (!data.title || !data.title.trim()) {
      showMessage('error', 'عنوان المشروع مطلوب')
      return
    }

    try {
      // بناء payload مباشرة - تأكد من أن title موجود دائماً
      const payload: Partial<Project> = {
        title: data.title.trim()
      }
      
      // إضافة الحقول الاختيارية فقط إذا كانت موجودة
      if (data.short_description?.trim()) {
        payload.short_description = data.short_description.trim()
      }
      if (data.category?.trim()) {
        payload.category = data.category.trim()
      }
      if (data.project_url?.trim()) {
        payload.project_url = data.project_url.trim()
      }
      if (data.github_url?.trim()) {
        payload.github_url = data.github_url.trim()
      }
      // معالجة التقنيات: تقسيم النص بفواصل وتحويله إلى مصفوفة
      if (data.technologies?.trim()) {
        payload.technologies = data.technologies
          .split(',')
          .map((tech) => tech.trim())
          .filter((tech) => tech.length > 0)
      } else {
        payload.technologies = []
      }

      console.log('[DEBUG] onSubmit - Final payload:', payload)
      console.log('[DEBUG] onSubmit - Payload title:', payload.title, 'Type:', typeof payload.title)

      const response = await api.createProject(token, payload)
      
      console.log('[DEBUG] onSubmit - Response:', response)

      if (response?.data) {
        const project = response.data

        // رفع الصور إذا كانت موجودة
        if (newProjectFiles.length > 0) {
          try {
            await api.uploadProjectImages(token, project.id, newProjectFiles)
            console.log('[DEBUG] Images uploaded successfully')
          } catch (uploadError: any) {
            console.error('Failed to upload images', uploadError)
            showMessage('error', 'تم إنشاء المشروع لكن فشل رفع الصور: ' + (uploadError?.message || ''))
          }
        }

        // تنظيف النموذج والمعاينات
        reset()
        setNewProjectFiles([])
        newProjectFilesPreview.forEach((url) => URL.revokeObjectURL(url))
        setNewProjectFilesPreview([])

        showMessage('success', 'تم إضافة المشروع بنجاح!')
        
        // إعادة تحميل المشاريع بعد رفع الصور للتأكد من ظهورها
        await loadProjects()
      } else {
        showMessage('error', 'فشل إنشاء المشروع')
      }
    } catch (error: any) {
      console.error('Failed to create project', error)
      showMessage('error', 'فشل إضافة المشروع: ' + (error?.message || 'خطأ غير معروف'))
    }
  }

  const handleDelete = async (id: number) => {
    if (!token) return
    if (!confirm('هل أنت متأكد من حذف هذا المشروع؟')) return

    try {
      await api.deleteProject(token, id)
      showMessage('success', 'تم حذف المشروع بنجاح')
      await loadProjects()
    } catch (error: any) {
      console.error('Failed to delete project', error)
      showMessage('error', 'فشل حذف المشروع: ' + (error?.message || ''))
    }
  }

  const handleDeleteImage = async (projectId: number, imageId: number) => {
    if (!token) return
    try {
      const response = await api.deleteProjectImage(token, projectId, imageId)
      const images = response.data || []
      setProjects((prev) =>
        prev.map((project) => (project.id === projectId ? { ...project, images } : project))
      )
      showMessage('success', 'تم حذف الصورة')
    } catch (error: any) {
      console.error('failed to delete image', error)
      showMessage('error', 'فشل حذف الصورة: ' + (error?.message || ''))
    }
  }

  const handleUploadImages = async (projectId: number, fileList: FileList | null) => {
    if (!token || !fileList || !fileList.length) return
    const files = Array.from(fileList)
    const previews = files.map((file) => URL.createObjectURL(file))
    setUploadingProjectId(projectId)
    setPreviewImages((prev) => ({
      ...prev,
      [projectId]: previews
    }))

    try {
      const response = await api.uploadProjectImages(token, projectId, files)
      const images = response.data || []
      setProjects((prev) =>
        prev.map((project) => (project.id === projectId ? { ...project, images } : project))
      )
      showMessage('success', 'تم رفع الصور بنجاح')
    } catch (error: any) {
      console.error('failed to upload images', error)
      showMessage('error', 'فشل رفع الصور: ' + (error?.message || ''))
    } finally {
      setUploadingProjectId(null)
      setPreviewImages((prev) => {
        const newPrev = { ...prev }
        delete newPrev[projectId]
        return newPrev
      })
      previews.forEach((url) => URL.revokeObjectURL(url))
    }
  }

  const generateDescription = async () => {
    if (isGeneratingDescription) return
    const title = watch('title')?.trim() || 'مشروع بدون عنوان'
    if (!title) {
      showMessage('error', 'يرجى إدخال عنوان المشروع أولاً')
      return
    }
    setIsGeneratingDescription(true)
    try {
      const response = await api.aiChat(
        [
          {
            role: 'user',
            content: `أقترح كتابة وصف مختصر مشروع احترافي بعنوان "${title}" لخدمات محمد (مطور Full-Stack).`
          }
        ],
        'project-description'
      )
      if (typeof response.data === 'string') {
        setValue('short_description', response.data)
        showMessage('success', 'تم توليد الوصف بنجاح')
      }
    } catch (error: any) {
      console.error('failed to generate description', error)
      showMessage('error', 'فشل توليد الوصف: ' + (error?.message || ''))
    } finally {
      setIsGeneratingDescription(false)
    }
  }

  if (authLoading) {
    return null
  }

  return (
    <AdminLayout>
      {message && (
        <div
          className={`fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-6 py-3 rounded-full ${
            message.type === 'success' ? 'bg-emerald-500/90' : 'bg-red-500/90'
          } text-white shadow-lg`}
        >
          {message.type === 'success' ? <FiCheckCircle /> : <FiAlertCircle />}
          <span>{message.text}</span>
          <button onClick={() => setMessage(null)} className="ml-2 hover:opacity-70">
            <FiX />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <div className="border border-sky-500/10 rounded-3xl bg-slate-900/60 backdrop-blur-xl p-6">
            <h2 className="text-lg font-semibold text-white mb-4">المشاريع الحالية</h2>
            {loading ? (
              <div className="text-slate-400 text-center py-8">جاري التحميل...</div>
            ) : (
              <div className="space-y-4 text-sm">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="text-white font-semibold text-base">{project.title}</div>
                        <div className="text-xs text-slate-400 mt-1">{project.category || 'غير مصنف'}</div>
                        {project.short_description && (
                          <div className="text-xs text-slate-500 mt-2 line-clamp-2">{project.short_description}</div>
                        )}
                      </div>
                      <button
                        onClick={() => handleDelete(project.id)}
                        className="text-red-400 hover:text-red-300 transition-colors"
                        title="حذف المشروع"
                      >
                        <FiTrash size={18} />
                      </button>
                    </div>

                    {project.images && project.images.length > 0 && (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {project.images.map((image) => (
                          <div key={image.id} className="relative group">
                            <img
                              src={image.url}
                              alt={image.caption || project.title}
                              className="w-full h-32 object-cover rounded-xl border border-slate-800"
                              loading="lazy"
                              decoding="async"
                            />
                            <button
                              onClick={() => handleDeleteImage(project.id, image.id)}
                              className="absolute top-2 left-2 w-8 h-8 rounded-full bg-black/80 flex items-center justify-center text-red-400 opacity-0 group-hover:opacity-100 transition"
                              title="حذف الصورة"
                            >
                              <FiX size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {previewImages[project.id]?.length > 0 && (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {previewImages[project.id].map((preview, index) => (
                          <div key={index} className="border border-dashed border-sky-500/40 rounded-xl p-2">
                            <img src={preview} alt="preview" className="w-full h-32 object-cover rounded-lg" loading="lazy" decoding="async" />
                          </div>
                        ))}
                      </div>
                    )}

                    <label className="flex items-center gap-3 justify-center border border-sky-500/40 border-dashed rounded-xl py-3 px-4 text-sky-300 cursor-pointer hover:border-sky-400 transition-colors">
                      <FiUpload />
                      <span className="text-sm">رفع صور جديدة (يمكن اختيار عدة صور)</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(event) => handleUploadImages(project.id, event.target.files)}
                        disabled={uploadingProjectId === project.id}
                      />
                    </label>
                    {uploadingProjectId === project.id && (
                      <div className="text-xs text-slate-400 flex items-center gap-2 justify-center">
                        <FiImage className="animate-pulse" />
                        جاري رفع الصور...
                      </div>
                    )}
                  </div>
                ))}
                {projects.length === 0 && (
                  <div className="text-slate-500 text-center py-8">لا توجد مشاريع مضافة بعد.</div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="border border-sky-500/10 rounded-3xl bg-slate-900/60 backdrop-blur-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">إضافة مشروع جديد</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="text-sm text-slate-300 mb-2 block">
                عنوان المشروع <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-sm text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition"
                placeholder="مثال: موقع تجارة إلكتروني"
                {...register('title', {
                  required: 'عنوان المشروع مطلوب',
                  minLength: { value: 2, message: 'العنوان يجب أن يكون على الأقل حرفين' }
                })}
              />
              {errors.title && <p className="text-xs text-red-400 mt-1">{errors.title.message}</p>}
            </div>

            <div>
              <label className="text-sm text-slate-300 mb-2 block flex items-center justify-between">
                <span>وصف مختصر</span>
                <button
                  type="button"
                  onClick={generateDescription}
                  className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1 transition-colors"
                  disabled={isGeneratingDescription}
                >
                  {isGeneratingDescription ? 'جاري التوليد...' : 'اقتراح بالذكاء الاصطناعي'}
                </button>
              </label>
              <textarea
                className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-sm text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition resize-none"
                rows={3}
                placeholder="وصف مختصر عن المشروع..."
                {...register('short_description')}
              />
            </div>

            <div>
              <label className="text-sm text-slate-300 mb-2 block">الفئة</label>
              <input
                type="text"
                className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-sm text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition"
                placeholder="مثال: تطبيق ويب"
                {...register('category')}
              />
            </div>

            <div>
              <label className="text-sm text-slate-300 mb-2 block">التقنيات المستخدمة</label>
              <input
                type="text"
                className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-sm text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition"
                placeholder="مثال: React, Next.js, Node.js, MySQL (افصل بين التقنيات بفواصل)"
                {...register('technologies')}
              />
              <p className="text-xs text-slate-500 mt-1">افصل بين التقنيات بفواصل (،)</p>
            </div>

            <div>
              <label className="text-sm text-slate-300 mb-2 block">روابط (اختياري)</label>
              <input
                type="url"
                className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-sm text-white mb-2 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition"
                placeholder="https://example.com"
                {...register('project_url')}
              />
              <input
                type="url"
                className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-sm text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition"
                placeholder="https://github.com/username/project"
                {...register('github_url')}
              />
            </div>

            <div>
              <label className="text-sm text-slate-300 mb-2 block">رفع صور من جهازك</label>
              <label className="flex items-center gap-3 justify-center border border-sky-500/40 border-dashed rounded-xl py-3 px-4 text-sky-300 cursor-pointer hover:border-sky-400 hover:bg-sky-500/5 transition-colors text-sm">
                <FiUpload />
                <span>اختر صور المشروع (يمكن تحديد عدة صور)</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(event) => {
                    const files = event.target.files ? Array.from(event.target.files) : []
                    setNewProjectFiles(files)
                    setNewProjectFilesPreview((prev) => {
                      prev.forEach((url) => URL.revokeObjectURL(url))
                      return files.map((file) => URL.createObjectURL(file))
                    })
                  }}
                />
              </label>
                    {newProjectFilesPreview.length > 0 && (
                      <div className="grid grid-cols-2 gap-3 mt-3">
                        {newProjectFilesPreview.map((preview, index) => (
                          <div key={index} className="relative">
                            <img
                              src={preview}
                              alt="preview"
                              className="w-full h-28 object-cover rounded-xl border border-slate-800"
                              loading="lazy"
                              decoding="async"
                            />
                          </div>
                        ))}
                      </div>
                    )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-sky-500 hover:bg-sky-400 text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <span className="animate-spin">⏳</span> جاري الإضافة...
                </>
              ) : (
                <>
                  <FiPlus /> إضافة المشروع
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </AdminLayout>
  )
}
