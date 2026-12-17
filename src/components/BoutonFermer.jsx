import { X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function BoutonFermer({
  onFermer,
  label = 'Fermer',
  className = '',
}) {
  const navigate = useNavigate()

  const fermer = () => {
    if (onFermer) {
      onFermer()
      return
    }

    if (window.history.length > 1) {
      navigate(-1)
    } else {
      navigate('/')
    }
  }

  return (
    <button
      type="button"
      onClick={fermer}
      aria-label={label}
      title={label}
      className={`flex h-10 w-10 items-center justify-center rounded-full border border-forest/10 bg-white/90 text-forest/60 shadow-sm backdrop-blur transition hover:border-gold/50 hover:bg-cream hover:text-forest focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 dark:border-gray-600 dark:bg-[#18241D]/90 dark:text-[#F4F1EA]/80 dark:hover:bg-[#2d332d] dark:hover:text-beige-sable dark:focus-visible:ring-offset-[#1A1F1C] ${className}`}
    >
      <X className="h-5 w-5" aria-hidden="true" />
    </button>
  )
}
