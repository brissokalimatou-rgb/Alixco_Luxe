import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function BoutonRetour({
  label = 'Retour',
  to,
  className = '',
}) {
  const navigate = useNavigate()

  const handleClick = () => {
    if (to) {
      navigate(to)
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
      onClick={handleClick}
      className={`group inline-flex items-center gap-2.5 rounded-full border border-[#233329]/15 bg-white px-5 py-3 font-body text-sm font-semibold text-[#233329] shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-[#C59B27]/50 hover:bg-[#FAF8F5] hover:text-[#C59B27] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B27] focus-visible:ring-offset-2 dark:border-[#C59B27]/20 dark:bg-[#18241D] dark:text-[#F4F1EA] dark:hover:border-[#C59B27]/50 dark:hover:bg-[#1E2E25] dark:hover:text-[#D4AE3A] dark:focus-visible:ring-offset-[#111A15] ${className}`}
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#233329]/5 text-[#233329] transition duration-300 group-hover:bg-[#C59B27]/10 group-hover:text-[#C59B27] dark:bg-[#C59B27]/10 dark:text-[#C59B27]">
        <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" aria-hidden="true" />
      </span>
      {label}
    </button>
  )
}
