import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { api } from '@/lib/api'
import { Project } from '@/types'
import { notFound } from 'next/navigation'
import { ProjectImageGallery } from '@/components/projects/ProjectImageGallery'
import { FiArrowRight, FiGithub, FiLink, FiTag } from 'react-icons/fi'
import dayjs from 'dayjs'
import 'dayjs/locale/ar'

dayjs.locale('ar')

export const revalidate = 120

interface ProjectPageProps {
  params: {
    id: string
  }
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { id } = params
  const projectId = parseInt(id, 10)

  if (isNaN(projectId)) {
    notFound()
  }

  const projectRes = await api.getProjectById(projectId).catch(() => null)

  if (!projectRes?.data) {
    notFound()
  }

  const project: Project = projectRes.data

  return (
    <>
      <Navbar />
      <main className="pt-28 pb-20 min-h-screen">
        <article className="container mx-auto px-4 max-w-6xl">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-2 text-sm text-sky-400 mb-4">
              <FiTag className="w-4 h-4" />
              {project.category || 'مشروع'}
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">{project.title}</h1>
            {project.short_description && (
              <p className="text-xl text-slate-300 leading-relaxed">{project.short_description}</p>
            )}
          </div>

          {/* Images Gallery */}
          {project.images && project.images.length > 0 ? (
            <ProjectImageGallery images={project.images} projectTitle={project.title} />
          ) : project.image_url ? (
            <div className="mb-12 rounded-3xl overflow-hidden border border-slate-800">
                <img
                  src={project.image_url}
                  alt={project.title}
                  className="w-full h-auto object-cover"
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                />
            </div>
          ) : null}

          {/* Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {project.description && (
                <div>
                  <h2 className="text-2xl font-semibold text-white mb-4">عن المشروع</h2>
                  <div className="prose prose-invert prose-sky max-w-none">
                    <p className="text-slate-300 leading-relaxed whitespace-pre-line">
                      {project.description}
                    </p>
                  </div>
                </div>
              )}

              {/* Technologies */}
              {project.technologies && project.technologies.length > 0 && (
                <div>
                  <h2 className="text-2xl font-semibold text-white mb-4">التقنيات المستخدمة</h2>
                  <div className="flex flex-wrap gap-3">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="px-4 py-2 rounded-full bg-slate-800/70 border border-slate-700 text-slate-300 text-sm"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-28 space-y-6">
                {/* Links */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">روابط المشروع</h3>
                  <div className="space-y-3">
                    {project.project_url && (
                      <a
                        href={project.project_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 w-full px-4 py-3 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-300 hover:bg-sky-500/20 hover:border-sky-500/40 transition-all group"
                      >
                        <FiLink className="w-5 h-5" />
                        <span className="flex-1">عرض المشروع</span>
                        <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </a>
                    )}
                    {project.github_url && (
                      <a
                        href={project.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 w-full px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-slate-300 hover:bg-slate-800 hover:border-slate-600 transition-all group"
                      >
                        <FiGithub className="w-5 h-5" />
                        <span className="flex-1">الكود المصدري</span>
                        <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </a>
                    )}
                    {!project.project_url && !project.github_url && (
                      <p className="text-sm text-slate-500 text-center py-4">
                        لا توجد روابط متاحة
                      </p>
                    )}
                  </div>
                </div>

                {/* Project Info */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">معلومات المشروع</h3>
                  <div className="space-y-3 text-sm">
                    {project.category && (
                      <div className="flex items-center gap-3 text-slate-300">
                        <FiTag className="w-4 h-4 text-sky-400" />
                        <span>{project.category}</span>
                      </div>
                    )}
                    {project.featured && (
                      <div className="flex items-center gap-3 text-sky-400">
                        <span className="w-2 h-2 rounded-full bg-sky-400"></span>
                        <span>مشروع مميز</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Back Button */}
          <div className="mt-12">
            <a
              href="/#projects"
              className="inline-flex items-center gap-2 text-sky-300 hover:text-sky-200 transition-colors group"
            >
              <FiArrowRight className="w-5 h-5 rotate-180 group-hover:-translate-x-1 transition-transform" />
              <span>العودة إلى المشاريع</span>
            </a>
          </div>
        </article>
      </main>
      <Footer />
    </>
  )
}

