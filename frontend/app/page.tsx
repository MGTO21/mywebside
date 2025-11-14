import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { HeroSection } from '@/components/sections/Hero'
import { AboutSection } from '@/components/sections/About'
import { SkillsSection } from '@/components/sections/Skills'
import { ServicesSection } from '@/components/sections/Services'
import { ProjectsSection } from '@/components/sections/Projects'
import { TestimonialsSection } from '@/components/sections/Testimonials'
import { BlogSection } from '@/components/sections/Blog'
import { ContactSection } from '@/components/sections/Contact'
import { api } from '@/lib/api'
import { BlogPost, Project, Service, Skill, Testimonial } from '@/types'

export const revalidate = 60

async function fetchData<T>(fn: () => Promise<T>, fallback: any): Promise<any> {
  try {
    const response: any = await fn()
    return response?.data || response || fallback
  } catch (error) {
    console.error('API fetch error:', error)
    return fallback
  }
}

export default async function HomePage() {
  const [skills, services, projects, testimonials, posts] = await Promise.all([
    fetchData(api.getSkills, [] as Skill[]),
    fetchData(api.getServices, [] as Service[]),
    fetchData(api.getProjects, [] as Project[]), // عرض جميع المشاريع بدلاً من المميزة فقط
    fetchData(api.getTestimonials, [] as Testimonial[]),
    fetchData(() => api.getBlogPosts('limit=3'), { data: [] as BlogPost[] })
  ])

  return (
    <>
      <Navbar />
      <main className="overflow-hidden">
        <HeroSection />
        <AboutSection />
        <SkillsSection skills={skills} />
        <ServicesSection services={services} />
        <ProjectsSection projects={projects} />
        <TestimonialsSection testimonials={testimonials} />
        <BlogSection posts={posts?.data || posts} />
        <ContactSection />
      </main>
      <Footer />
    </>
  )
}
