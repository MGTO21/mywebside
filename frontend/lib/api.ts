import { ApiResponse, PaginatedResponse, Project, Service, Skill, Testimonial, BlogPost, SiteSettings, ContactPayload, AuthResponse, DashboardStats, ProjectImage } from '@/types'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

const cleanPayload = (obj: any, preserveRequiredFields: string[] = []): any => {
  if (obj === undefined) return undefined // سيتم حذفها من الكائن
  if (Array.isArray(obj)) return obj.map((item) => cleanPayload(item, preserveRequiredFields))
  if (typeof obj === 'object' && obj !== null) {
    const cleaned: any = {}
    for (const key in obj) {
      const value = obj[key]
      // الحقول المطلوبة (مثل title) تُحفظ دائماً - حتى لو كانت undefined
      if (preserveRequiredFields.includes(key)) {
        // الحقل المطلوب يُحفظ دائماً - حتى لو كان undefined أو null
        cleaned[key] = value
      } else {
        // للحقول الاختيارية: حذف undefined، تحويل '' إلى null
        if (value !== undefined) {
          const cleanedValue = cleanPayload(value, preserveRequiredFields)
          if (cleanedValue !== undefined) {
            cleaned[key] = cleanedValue === '' ? null : cleanedValue
          }
        }
      }
    }
    return cleaned
  }
  // القيم الفارغة تُحوّل إلى null للحقول الاختيارية
  return obj === '' ? null : obj
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  // استخراج body و headers بشكل منفصل
  const body = options.body
  const headers = options.headers
  const { body: _, headers: __, ...restOptions } = options
  
  console.log('[DEBUG] request - Endpoint:', endpoint)
  console.log('[DEBUG] request - Method:', options.method || 'GET')
  console.log('[DEBUG] request - Original body:', body)
  console.log('[DEBUG] request - Body type:', typeof body)
  console.log('[DEBUG] request - Body is string?', typeof body === 'string')
  if (typeof body === 'string') {
    console.log('[DEBUG] request - Body content:', body.substring(0, 200))
    try {
      const parsed = JSON.parse(body)
      console.log('[DEBUG] request - Parsed body:', parsed)
    } catch (e) {
      console.log('[DEBUG] request - Body is not valid JSON')
    }
  }
  
  // بناء headers أولاً
  const requestHeaders: HeadersInit = {
    'Content-Type': 'application/json',
    ...(headers || {})
  }
  
  // بناء request options - body يُضاف في النهاية
  const requestOptions: RequestInit = {
    ...restOptions,
    headers: requestHeaders,
    cache: 'no-store'
  }
  
  // إضافة body بشكل صريح في النهاية لضمان عدم التجاوز
  if (body !== undefined && body !== null) {
    requestOptions.body = body
    console.log('[DEBUG] request - Body added to requestOptions')
  } else {
    console.log('[DEBUG] request - Body is undefined or null, not adding to request')
  }
  
  console.log('[DEBUG] request - Final request options:', {
    method: requestOptions.method,
    hasBody: requestOptions.body !== undefined,
    bodyType: typeof requestOptions.body,
    bodyLength: typeof requestOptions.body === 'string' ? requestOptions.body.length : 'N/A',
    headers: Object.keys(requestOptions.headers || {})
  })

  const res = await fetch(`${API_BASE_URL}${endpoint}`, requestOptions)

  const data = await res.json()

  if (!res.ok) {
    throw new Error(data?.message || 'حدث خطأ أثناء الاتصال بالخادم')
  }

  return data
}

async function requestFormData<T>(endpoint: string, formData: FormData, token?: string): Promise<T> {
  const headers: HeadersInit = {}
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'POST',
    headers,
    body: formData
  })

  const data = await res.json()

  if (!res.ok) {
    throw new Error(data?.message || 'حدث خطأ أثناء الاتصال بالخادم')
  }

  return data
}

export const api = {
  getSiteSettings: () => request<ApiResponse<SiteSettings>>('/settings'),
  getSkills: () => request<ApiResponse<Skill[]>>('/skills'),
  getServices: () => request<ApiResponse<Service[]>>('/services'),
  getProjects: (params?: string) => request<ApiResponse<Project[]>>(`/projects${params ? `?${params}` : ''}`),
  getFeaturedProjects: () => request<ApiResponse<Project[]>>('/projects/featured'),
  getProjectById: (id: number) => request<ApiResponse<Project>>(`/projects/${id}`),
  getBlogPosts: (params?: string) => request<PaginatedResponse<BlogPost[]>>(`/blog${params ? `?${params}` : ''}`),
  getBlogPostBySlug: (slug: string) => request<ApiResponse<BlogPost>>(`/blog/${slug}`),
  getTestimonials: () => request<ApiResponse<Testimonial[]>>('/testimonials'),
  sendContactMessage: (payload: ContactPayload) =>
    request<ApiResponse<null>>('/contact', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  login: (credentials: { email: string; password: string }) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    }),
  getDashboardStats: (token: string) =>
    request<ApiResponse<DashboardStats>>('/admin/stats', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }),
  createProject: (token: string, payload: Partial<Project>) => {
    console.log('[DEBUG] api.createProject - Original payload:', payload)
    console.log('[DEBUG] api.createProject - Payload.title:', payload.title, 'Type:', typeof payload.title)
    
    // التحقق من وجود title
    if (!payload.title || (typeof payload.title === 'string' && !payload.title.trim())) {
      console.error('[ERROR] api.createProject - Title is missing or empty!')
      throw new Error('عنوان المشروع مطلوب')
    }
    
    // بناء الكائن النهائي مباشرة بدون cleanPayload الذي قد يحذف title
    const finalPayload: any = {
      title: String(payload.title).trim(),
      technologies: payload.technologies || []
    }
    
    // إضافة الحقول الاختيارية فقط إذا كانت موجودة وليست فارغة
    if (payload.short_description?.trim()) {
      finalPayload.short_description = payload.short_description.trim()
    }
    if (payload.category?.trim()) {
      finalPayload.category = payload.category.trim()
    }
    if (payload.project_url?.trim()) {
      finalPayload.project_url = payload.project_url.trim()
    }
    if (payload.github_url?.trim()) {
      finalPayload.github_url = payload.github_url.trim()
    }
    if (payload.description?.trim()) {
      finalPayload.description = payload.description.trim()
    }
    if (payload.image_url?.trim()) {
      finalPayload.image_url = payload.image_url.trim()
    }
    if (payload.featured !== undefined) {
      finalPayload.featured = payload.featured
    }
    if (payload.order_index !== undefined) {
      finalPayload.order_index = payload.order_index
    }
    
    console.log('[DEBUG] api.createProject - Final payload:', finalPayload)
    console.log('[DEBUG] api.createProject - Title:', finalPayload.title, 'Type:', typeof finalPayload.title)
    
    const body = JSON.stringify(finalPayload)
    console.log('[DEBUG] api.createProject - JSON body:', body)
    
    return request<ApiResponse<Project>>('/admin/projects', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body
    })
  },
  updateProject: (token: string, id: number, payload: Partial<Project>) =>
    request<ApiResponse<Project>>(`/admin/projects/${id}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(cleanPayload(payload))
    }),
  deleteProject: (token: string, id: number) =>
    request<ApiResponse<null>>(`/admin/projects/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    }),
  uploadProjectImages: (token: string, id: number, files: File[], captions?: Record<string, string>) => {
    const formData = new FormData()
    files.forEach((file) => formData.append('images', file, file.name))
    if (captions) {
      formData.append('captions', JSON.stringify(captions))
    }
    return requestFormData<ApiResponse<ProjectImage[]>>(`/admin/projects/${id}/images`, formData, token)
  },
  deleteProjectImage: (token: string, projectId: number, imageId: number) =>
    request<ApiResponse<ProjectImage[]>>(`/admin/projects/${projectId}/images/${imageId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    }),
  createBlogPost: (token: string, payload: Partial<BlogPost>) =>
    request<ApiResponse<BlogPost>>('/admin/blog', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    }),
  updateBlogPost: (token: string, id: number, payload: Partial<BlogPost>) =>
    request<ApiResponse<BlogPost>>(`/admin/blog/${id}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    }),
  deleteBlogPost: (token: string, id: number) =>
    request<ApiResponse<null>>(`/admin/blog/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    }),
  getMessages: (token: string) =>
    request<ApiResponse<any[]>>('/admin/messages', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }),
  markMessageRead: (token: string, id: number) =>
    request<ApiResponse<null>>(`/admin/messages/${id}/read`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`
      }
    }),
  updateSettings: (token: string, payload: Record<string, string>) => {
    console.log('[DEBUG] api.updateSettings - Payload:', payload)
    const body = JSON.stringify(payload)
    console.log('[DEBUG] api.updateSettings - JSON body:', body)
    return request<ApiResponse<SiteSettings>>('/admin/settings', {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body
    })
  },
  aiChat: (messages: { role: 'user' | 'assistant' | 'system'; content: string }[], mode?: string) =>
    request<ApiResponse<string>>('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ messages, mode })
    })
  ,
  // Admin: services
  createService: (token: string, payload: Partial<Service>) =>
    request<ApiResponse<Service>>('/admin/services', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    }),
  updateService: (token: string, id: number, payload: Partial<Service>) =>
    request<ApiResponse<Service>>(`/admin/services/${id}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    }),
  deleteService: (token: string, id: number) =>
    request<ApiResponse<null>>(`/admin/services/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    }),
  // Admin: skills
  createSkill: (token: string, payload: Partial<Skill>) =>
    request<ApiResponse<Skill>>('/admin/skills', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    }),
  updateSkill: (token: string, id: number, payload: Partial<Skill>) =>
    request<ApiResponse<Skill>>(`/admin/skills/${id}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    }),
  deleteSkill: (token: string, id: number) =>
    request<ApiResponse<null>>(`/admin/skills/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
}
