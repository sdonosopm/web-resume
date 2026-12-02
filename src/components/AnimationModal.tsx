import { useEffect } from 'react'
import { X } from 'lucide-react'
import { useLang } from '../i18n'

interface AnimationModalProps {
  src: string
  title: string
  onClose: () => void
}

// Opens a self-contained HTML walkthrough (under /public) in an overlay.
// The site language is passed as ?lang= so the animation matches the EN/ES toggle.
export function AnimationModal({ src, title, onClose }: AnimationModalProps) {
  const { lang } = useLang()

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleEsc)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleEsc)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-[#0B1A2E] rounded-xl overflow-hidden shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3 bg-[#0a1929] border-b border-[#1e3a5f]">
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close animation"
          >
            <X size={18} />
          </button>
        </div>
        <iframe
          key={lang}
          src={`${src}?lang=${lang}`}
          title={title}
          className="w-full border-0 h-[min(720px,calc(100vh-8rem))]"
        />
      </div>
    </div>
  )
}
