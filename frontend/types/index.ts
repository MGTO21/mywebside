export interface SiteSettings {
  site_name: string
  site_description: string
  site_email: string
  site_phone: string
  site_address?: string
  facebook_url?: string
  twitter_url?: string
  linkedin_url?: string
  github_url?: string
  primary_color?: string
  secondary_color?: string
}

export interface Skill {
  id: number
  name: string
  category?: string
  proficiency: number
  icon?: string
  order_index?: number
}

export interface Service {
  id: number
  title: string
  description?: string
  icon?: string
  price_range?: string
  featured?: boolean
}

export interface ProjectImage {
  id: number
  url: string
  caption?: string
  order_index?: number
}

export interface Project {
  id: number
  title: string
  description?: string
  short_description?: string
  image_url?: string
  project_url?: string
  github_url?: string
  technologies?: string[]
  category?: string
  featured?: boolean
  images?: ProjectImage[]
}

export interface BlogPost {
  id: number
  title: string
  slug: string
  content: string
  excerpt?: string
  featured_image?: string
  author?: string
  published: boolean
  views: number
  created_at: string
}

export interface Testimonial {
  id: number
  client_name: string
  client_position?: string
  client_company?: string
  client_image?: string
  testimonial: string
  rating: number
  featured?: boolean
}

export interface ContactPayload {
  name: string
  email: string
  phone?: string
  subject: string
  message: string
}

export interface DashboardStats {
  totalProjects: number
  totalBlogPosts: number
  unreadMessages: number
  totalTestimonials: number
  totalVisitors: number
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
}

export interface PaginatedResponse<T> extends ApiResponse<T> {
  pagination?: {
    page: number
    pageSize: number
    total: number
  }
}

export interface AuthResponse {
  token: string
  user: {
    id: number
    username: string
    email: string
    role: string
  }
}

export interface ApiError {
  message: string
  errors?: Record<string, string>
}
