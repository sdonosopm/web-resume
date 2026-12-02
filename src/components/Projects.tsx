import { useState } from 'react'
import { Monitor, FileText, BarChart3, Play, Sparkles } from 'lucide-react'
import { type Project, type ProjectCategory } from '../data/resume'
import { VideoModal } from './VideoModal'
import { AnimationModal } from './AnimationModal'
import { BackToTop } from './BackToTop'
import { useResume, useT, type UIStrings } from '../i18n'

const categoryIcons = {
  'web-app': Monitor,
  research: FileText,
  data: BarChart3,
}

const ALL_CATEGORIES: ProjectCategory[] = ['web-app', 'research', 'data']

function catLabel(c: ProjectCategory, t: UIStrings): string {
  return c === 'web-app' ? t.projects.catWebApp : c === 'research' ? t.projects.catResearch : t.projects.catData
}

export function Projects() {
  const t = useT()
  const { projects } = useResume()
  const [filter, setFilter] = useState<string>('all')
  const [activeVideo, setActiveVideo] = useState<{ id: string; title: string } | null>(null)
  const [activeAnimation, setActiveAnimation] = useState<{ src: string; title: string } | null>(null)

  // Only offer filter tabs for categories that actually have projects.
  const presentCategories = ALL_CATEGORIES.filter((c) => projects.some((p) => p.categories.includes(c)))
  const filterTabs: string[] = ['all', ...presentCategories]

  const filtered = filter === 'all' ? projects : projects.filter((p) => p.categories.includes(filter as ProjectCategory))

  return (
    <section id="projects" className="py-24 px-6 bg-[var(--bg-secondary)]">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--accent-light)] mb-2">
          {t.projects.kicker}
        </h2>
        <h3 className="text-3xl font-bold text-[var(--text-primary)] mb-4">
          {t.projects.title}
        </h3>
        <p className="text-[var(--text-secondary)] mb-8 max-w-2xl">
          {t.projects.intro}
        </p>

        {/* Filter tabs */}
        <div className="flex flex-wrap gap-2 mb-10">
          {filterTabs.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                filter === f
                  ? 'bg-[var(--accent-light)] text-white'
                  : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {f === 'all' ? t.projects.filterAll : catLabel(f as ProjectCategory, t)}
            </button>
          ))}
        </div>

        {/* Project grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((project) => (
            <ProjectCard
              key={project.title}
              project={project}
              onPlayVideo={(id, title) => setActiveVideo({ id, title })}
              onOpenAnimation={(src, title) => setActiveAnimation({ src, title })}
            />
          ))}
        </div>
      </div>

      <BackToTop />

      {activeVideo && (
        <VideoModal
          videoId={activeVideo.id}
          title={activeVideo.title}
          onClose={() => setActiveVideo(null)}
        />
      )}

      {activeAnimation && (
        <AnimationModal
          src={activeAnimation.src}
          title={activeAnimation.title}
          onClose={() => setActiveAnimation(null)}
        />
      )}
    </section>
  )
}

function ProjectCard({
  project,
  onPlayVideo,
  onOpenAnimation,
}: {
  project: Project
  onPlayVideo: (videoId: string, title: string) => void
  onOpenAnimation: (src: string, title: string) => void
}) {
  const t = useT()
  const Icon = categoryIcons[project.categories[0]]
  const hasVideo = Boolean(project.videoId)
  const hasAnimation = !hasVideo && Boolean(project.animation)
  const openHeader = () => {
    if (hasVideo) onPlayVideo(project.videoId!, project.title)
    else if (hasAnimation) onOpenAnimation(project.animation!, project.title)
  }

  return (
    <div className="group flex flex-col rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] hover:border-[var(--accent-light)]/30 transition-all hover:shadow-lg hover:shadow-[var(--accent-light)]/5 overflow-hidden">
      {/* Header with gradient - clickable if video available */}
      <div
        className={`relative h-36 bg-gradient-to-br from-navy-800 to-navy-900 flex items-center justify-center ${hasVideo || hasAnimation ? 'cursor-pointer' : ''}`}
        onClick={openHeader}
      >
        {hasVideo ? (
          // YouTube thumbnail when video is available
          <>
            <img
              src={`https://img.youtube.com/vi/${project.videoId}/hqdefault.jpg`}
              alt={`${project.title} preview`}
              className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:opacity-90 transition-opacity"
            />
            <div className="relative z-10 w-14 h-14 rounded-full bg-white/90 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
              <Play size={22} className="text-[#1e3a5f] ml-1" fill="#1e3a5f" />
            </div>
          </>
        ) : project.image ? (
          <>
            <img
              src={project.image}
              alt={`${project.title} preview`}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-transparent to-black/40" />
            {hasAnimation && (
              <div className="relative z-10 w-14 h-14 rounded-full bg-white/90 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                <Play size={22} className="text-[#1e3a5f] ml-1" fill="#1e3a5f" />
              </div>
            )}
          </>
        ) : (
          <Icon size={40} className="text-navy-300 group-hover:text-white transition-colors" />
        )}

        <div className="absolute top-3 right-3 z-20">
          <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-white/10 text-navy-200 backdrop-blur-sm">
            {project.categories.map((c) => catLabel(c, t)).join(' · ')}
          </span>
        </div>
        {hasAnimation && (
          <div className="absolute top-3 left-3 z-20">
            <span className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-sky-500/25 text-sky-100 backdrop-blur-sm">
              <Sparkles size={11} />
              {t.projects.animationBadge}
            </span>
          </div>
        )}
        {project.hasDemo && (
          <div className="absolute top-3 left-3 z-20">
            {hasVideo ? (
              <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-green-500/20 text-green-300 backdrop-blur-sm">
                {t.projects.videoDemo}
              </span>
            ) : (
              <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-500/20 text-amber-300 backdrop-blur-sm">
                {t.projects.demoSoon}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 p-5">
        <h4 className="text-base font-semibold text-[var(--text-primary)] mb-2 leading-snug">
          {project.title}
        </h4>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
          {project.description}
        </p>

        {/* Highlights */}
        <ul className="space-y-1 mb-4">
          {project.highlights.map((h) => (
            <li key={h} className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <span className="w-1 h-1 rounded-full bg-[var(--accent-light)]" />
              {h}
            </li>
          ))}
        </ul>

        {/* Tech stack */}
        <div className="flex flex-wrap gap-1.5">
          {project.tech.map((tech) => (
            <span
              key={tech}
              className="px-2 py-0.5 text-[11px] font-medium rounded bg-[var(--bg-tertiary)] text-[var(--text-muted)]"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-[var(--border-color)] flex gap-4 items-center">
        {hasVideo && (
          <button
            onClick={() => onPlayVideo(project.videoId!, project.title)}
            className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-light)] hover:underline"
          >
            <Play size={12} fill="currentColor" />
            {t.projects.watchDemo}
          </button>
        )}
        {hasAnimation && (
          <button
            onClick={() => onOpenAnimation(project.animation!, project.title)}
            className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-light)] hover:underline"
          >
            <Play size={12} fill="currentColor" />
            {t.projects.viewAnimation}
          </button>
        )}
      </div>
    </div>
  )
}
