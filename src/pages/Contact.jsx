import { useState } from 'react'
import BoutonRetour from '../components/BoutonRetour'
import { ExternalLink, Mail, MapPin, Navigation, Phone, Send } from 'lucide-react'
import {
  buildWhatsappUrl,
  LIEN_TELEPHONE_CONTACT,
  TELEPHONE_CONTACT,
  WHATSAPP_NUMBER,
} from '../lib/format'

const MAP_SHARE_URL = 'https://share.google/FbTorFFz1yqYmv1SG'
const MAP_EMBED_URL = 'https://www.google.com/maps?q=Alixco+Luxe+Akpakpa+Cotonou+Benin&output=embed'

const contactInfo = [
  {
    icon: Phone,
    titre: 'Téléphone / WhatsApp',
    contenu: TELEPHONE_CONTACT,
    href: LIEN_TELEPHONE_CONTACT,
  },
  {
    icon: Mail,
    titre: 'Email',
    contenu: 'alixcoluxe@gmail.com',
    href: 'mailto:alixcoluxe@gmail.com',
  },
  {
    icon: MapPin,
    titre: 'Localisation',
    contenu: 'Akpakpa, Cotonou, Bénin',
    href: null,
  },
]

const inputClass =
  'mt-2 w-full rounded-xl border border-[#233329]/15 bg-[#FAF8F5] px-4 py-3 font-body text-sm text-vert-profond outline-none transition focus:border-cuivre focus:ring-2 focus:ring-cuivre/20 dark:border-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA] dark:placeholder:text-[#B4BEB7]/70'

export default function Contact() {
  const [nom, setNom] = useState('')
  const [telephone, setTelephone] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()

    const texte = `Bonjour Alixco Luxe, je suis ${nom.trim() || 'un client'} (${telephone.trim() || 'téléphone non précisé'}). ${message.trim()}`
    window.open(buildWhatsappUrl(WHATSAPP_NUMBER, texte), '_blank', 'noopener,noreferrer')
  }

  return (
    <main className="min-h-screen bg-beige-sable px-4 py-16 transition-colors duration-300 dark:bg-[#111A15] sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <p className="text-center font-body text-[11px] font-semibold uppercase tracking-[0.24em] text-cuivre">
          Nous sommes à votre écoute
        </p>
        <h1 className="mt-3 text-center font-title text-4xl font-bold text-vert-profond dark:text-[#F4F1EA] sm:text-5xl">
          Contactez Alixco Luxe
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-center font-body text-base leading-relaxed text-vert-profond/70 dark:text-[#B4BEB7]">
          Une question, une idée de gravure ou un cadeau à personnaliser ? Écrivez-nous, nous vous répondrons avec attention.
        </p>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <section className="rounded-3xl border border-[#233329]/10 bg-white p-6 shadow-sm transition-colors duration-300 dark:border-[#C59B27]/20 dark:bg-[#18241D] sm:p-8">
            <p className="font-body text-[11px] font-semibold uppercase tracking-[0.2em] text-cuivre">Coordonnées</p>
            <h2 className="mt-3 font-title text-2xl font-bold text-vert-profond dark:text-[#F4F1EA]">Parlons de votre création</h2>
            <div className="mt-8 space-y-5">
              {contactInfo.map(({ icon: Icon, titre, contenu, href }) => (
                <div key={titre} className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cuivre/10 text-cuivre dark:bg-[#C59B27]/12">
                    <Icon size={20} />
                  </div>
                  <div>
                    <p className="font-body text-sm font-semibold text-vert-profond dark:text-[#F4F1EA]">{titre}</p>
                    {href ? (
                      <a href={href} className="mt-1 block font-body text-sm text-vert-profond/70 transition hover:text-cuivre dark:text-[#B4BEB7]">
                        {contenu}
                      </a>
                    ) : (
                      <p className="mt-1 font-body text-sm text-vert-profond/70 dark:text-[#B4BEB7]">{contenu}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 rounded-2xl border border-[#C59B27]/20 bg-[#FAF8F5] p-5 dark:bg-[#1E2E25]">
              <p className="font-title text-lg font-semibold text-vert-profond dark:text-[#F4F1EA]">Réponse rapide sur WhatsApp</p>
              <p className="mt-2 font-body text-sm leading-relaxed text-vert-profond/70 dark:text-[#B4BEB7]">
                Pour une demande de gravure, envoyez-nous le modèle souhaité, le texte à graver et la date souhaitée.
              </p>
              <a
                href={buildWhatsappUrl(WHATSAPP_NUMBER, "Bonjour Alixco Luxe, j'aimerais personnaliser un article.")}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3 font-body text-sm font-semibold text-white transition hover:opacity-90"
              >
                Ouvrir WhatsApp
              </a>
            </div>
          </section>

          <section className="rounded-3xl border border-[#233329]/10 bg-white p-6 shadow-sm transition-colors duration-300 dark:border-[#C59B27]/20 dark:bg-[#18241D] sm:p-8">
            <p className="font-body text-[11px] font-semibold uppercase tracking-[0.2em] text-cuivre">Message</p>
            <h2 className="mt-3 font-title text-2xl font-bold text-vert-profond dark:text-[#F4F1EA]">Envoyez-nous votre demande</h2>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label htmlFor="nom" className="font-body text-sm font-medium text-vert-profond dark:text-[#F4F1EA]">Votre nom</label>
                <input
                  id="nom"
                  type="text"
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  placeholder="Ex. Aïcha Mensah"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="telephone" className="font-body text-sm font-medium text-vert-profond dark:text-[#F4F1EA]">Votre numéro</label>
                <input
                  id="telephone"
                  type="tel"
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                  placeholder="Ex. 01 46 61 66 05"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="message" className="font-body text-sm font-medium text-vert-profond dark:text-[#F4F1EA]">Votre message</label>
                <textarea
                  id="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={6}
                  required
                  placeholder="Décrivez l'article souhaité, le texte à graver et le délai..."
                  className={inputClass + ' resize-none'}
                />
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-cuivre px-6 py-3.5 font-body text-sm font-semibold text-white transition hover:opacity-90"
              >
                <Send size={16} />
                Envoyer sur WhatsApp
              </button>
            </form>
          </section>
        </div>

        <section className="mt-10 overflow-hidden rounded-3xl border border-[#233329]/10 bg-white shadow-sm transition-colors duration-300 dark:border-[#C59B27]/20 dark:bg-[#18241D]">
          <div className="flex flex-col gap-5 border-b border-[#233329]/10 px-6 py-6 dark:border-[#C59B27]/15 sm:flex-row sm:items-end sm:justify-between sm:px-8">
            <div>
              <p className="font-body text-[11px] font-semibold uppercase tracking-[0.2em] text-cuivre">Notre boutique</p>
              <h2 className="mt-3 font-title text-2xl font-bold text-vert-profond dark:text-[#F4F1EA]">Nous trouver à Akpakpa</h2>
              <p className="mt-2 max-w-2xl font-body text-sm leading-relaxed text-vert-profond/70 dark:text-[#B4BEB7]">
                Passez nous voir à la boutique Alixco Luxe pour découvrir nos créations et personnaliser vos cadeaux sur place.
              </p>
            </div>
            <a
              href={MAP_SHARE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full border border-[#C59B27]/40 bg-[#FAF8F5] px-5 py-3 font-body text-sm font-semibold text-vert-profond transition hover:border-[#C59B27] hover:bg-[#C59B27]/10 hover:text-[#C59B27] dark:border-[#C59B27]/30 dark:bg-[#1E2E25] dark:text-[#F4F1EA] dark:hover:bg-[#24362C]"
            >
              <Navigation size={16} className="text-cuivre" />
              Ouvrir dans Google Maps / Itinéraire
              <ExternalLink size={14} className="opacity-70" />
            </a>
          </div>

          <div className="bg-[#FAF8F5] p-3 dark:bg-[#1A2721] sm:p-4">
            <div className="overflow-hidden rounded-2xl border border-[#233329]/10 dark:border-[#C59B27]/20">
              <iframe
                title="Localisation de la boutique Alixco Luxe à Akpakpa, Cotonou"
                src={MAP_EMBED_URL}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[280px] w-full border-0 grayscale-[15%] contrast-[1.02] dark:grayscale-[20%] dark:brightness-[0.88] dark:contrast-[1.05] sm:h-[380px]"
                allowFullScreen
              />
            </div>
            <p className="mt-3 flex items-center gap-2 px-1 font-body text-xs text-vert-profond/60 dark:text-[#B4BEB7]/80">
              <MapPin size={14} className="shrink-0 text-cuivre" />
              <span>Alixco Luxe — Akpakpa, Cotonou, Bénin</span>
            </p>
          </div>
        </section>

        <div className="mt-12 flex justify-center">
          <BoutonRetour label="Retour à l'accueil" />
        </div>
      </div>
    </main>
  )
}
