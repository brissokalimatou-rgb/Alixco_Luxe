import { Mail } from 'lucide-react'
import {
  buildWhatsappUrl,
  LIEN_TELEPHONE_CONTACT,
  TELEPHONE_CONTACT,
  WHATSAPP_NUMBER,
} from '../lib/format'

const WHATSAPP_LINK = buildWhatsappUrl(
  WHATSAPP_NUMBER,
  "Bonjour Alixco Luxe, j'aimerais avoir plus d'informations.",
)

const EMAIL = 'alixcoluxe@gmail.com'

export default function Footer() {
  return (
    <footer className="overflow-hidden border-t border-[#C59B27]/20 bg-vert-profond px-4 py-8 text-beige-sable transition-colors duration-300 dark:bg-[#233329] sm:py-10">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-5 text-center">
        <div className="flex items-center gap-4">
          <a
            href={WHATSAPP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C59B27]/35 text-[#FAF8F5]/85 transition-all duration-300 hover:border-[#C59B27] hover:bg-[#C59B27]/10 hover:text-[#C59B27] dark:border-[#C59B27]/25 dark:bg-[#1B2A22] dark:text-[#F4F1EA]/90 dark:hover:border-[#C59B27]/60 dark:hover:bg-[#C59B27]/10 dark:hover:text-[#C59B27]"
          >
            <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
          </a>
          <a
            href="https://www.instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C59B27]/35 text-[#FAF8F5]/85 transition-all duration-300 hover:border-[#C59B27] hover:bg-[#C59B27]/10 hover:text-[#C59B27] dark:border-[#C59B27]/25 dark:bg-[#1B2A22] dark:text-[#F4F1EA]/90 dark:hover:border-[#C59B27]/60 dark:hover:bg-[#C59B27]/10 dark:hover:text-[#C59B27]"
          >
            <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
            </svg>
          </a>
          <a
            href={`mailto:${EMAIL}`}
            aria-label="Email"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C59B27]/35 text-[#FAF8F5]/85 transition-all duration-300 hover:border-[#C59B27] hover:bg-[#C59B27]/10 hover:text-[#C59B27] dark:border-[#C59B27]/25 dark:bg-[#1B2A22] dark:text-[#F4F1EA]/90 dark:hover:border-[#C59B27]/60 dark:hover:bg-[#C59B27]/10 dark:hover:text-[#C59B27]"
          >
            <Mail className="h-[18px] w-[18px]" />
          </a>
        </div>

        <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-body text-sm text-[#FAF8F5]/75">
          <a href={`mailto:${EMAIL}`} className="transition-colors duration-300 hover:text-[#C59B27]">{EMAIL}</a>
          <span className="text-[#C59B27]/50" aria-hidden="true">|</span>
          <a href={LIEN_TELEPHONE_CONTACT} className="transition-colors duration-300 hover:text-[#C59B27]">{TELEPHONE_CONTACT}</a>
          <span className="text-[#C59B27]/50" aria-hidden="true">|</span>
          <span>Akpakpa, Cotonou</span>
        </p>

        <div className="h-px w-16 bg-[#C59B27]/30" aria-hidden="true" />

        <p className="font-body text-xs text-[#FAF8F5]/55">
          &copy; 2026 Alixco Luxe - Tous droits réservés &bull; Gravure laser &amp; Personnalisation sur mesure
        </p>
      </div>
    </footer>
  )
}
