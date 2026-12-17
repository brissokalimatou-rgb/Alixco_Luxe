import { useState } from 'react'
import { Link } from 'react-router-dom'
import BoutonRetour from '../components/BoutonRetour'

const FAQ = [
  {
    question: 'Comment personnaliser un article avec Alixco Luxe ?',
    answer:
      "Choisissez votre article dans le catalogue, puis remplissez la fiche de personnalisation : texte à graver, police, couleur, emplacement et consignes particulières. Vous pouvez aussi nous envoyer une photo ou un motif. Notre équipe confirme les détails avec vous avant de lancer la gravure laser.",
  },
  {
    question: 'Quels sont les délais de réalisation ?',
    answer:
      "La réalisation prend généralement 24 à 72 heures selon le type d'article et le niveau de personnalisation. Nous livrons partout : à Cotonou comme dans les autres villes et régions du Bénin. Pour les commandes urgentes, contactez-nous sur WhatsApp afin de vérifier la disponibilité et le délai le plus rapide possible.",
  },
  {
    question: 'Quels sont les tarifs des articles personnalisés ?',
    answer:
      "Les tarifs affichés sont en FCFA et varient selon l'article : gourdes à 6 000 FCFA, colliers à 4 000 FCFA, montres à 8 000 FCFA, gourmettes à 8 000 FCFA, bracelets à 3 000 ou 4 000 FCFA selon le modèle, agendas à 8 000 FCFA. La personnalisation par gravure est incluse dans l'offre indiquée sur la fiche produit.",
  },
  {
    question: 'Quels articles puis-je faire graver ?',
    answer:
      "Nous personnalisons notamment les gourdes isothermes, colliers, montres, gourmettes, bracelets, agendas, stylos et portefeuilles. Chaque création est travaillée avec soin pour un rendu élégant et durable, adapté à un cadeau ou à un usage personnel.",
  },
  {
    question: 'Comment entretenir une création gravée ?',
    answer:
      "Évitez les produits chimiques abrasifs et les frottements violents sur la zone gravée. Pour les bijoux et montres, essuyez avec un chiffon doux et sec. Pour les gourdes et accessoires, privilégiez un nettoyage doux à la main afin de préserver la gravure et la finition.",
  },
  {
    question: 'Comment passer commande et suivre ma demande ?',
    answer:
      "Après validation de votre personnalisation, votre demande est transmise à l'atelier. Vous pouvez suivre l'avancement depuis la page de suivi avec votre numéro de commande. Pour toute question, notre équipe reste disponible sur WhatsApp, par email ou par téléphone.",
  },
]

function FaqItem({ item, isOpen, onToggle, index }) {
  const contentId = `faq-panel-${index}`
  const buttonId = `faq-button-${index}`

  return (
    <div className="rounded-2xl border border-[#C59B27]/18 bg-white/80 shadow-[0_8px_24px_rgba(35,51,41,0.05)] transition-colors duration-300 dark:border-[#C59B27]/20 dark:bg-[#18241D]">
      <button
        id={buttonId}
        type="button"
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={onToggle}
        className="flex w-full items-start justify-between gap-4 px-5 py-5 text-left sm:px-6"
      >
        <span className="font-title text-lg leading-snug text-[#233329] dark:text-[#F4F1EA] sm:text-xl">
          {item.question}
        </span>
        <span
          aria-hidden="true"
          className={`mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C59B27]/40 font-body text-lg text-[#C59B27] transition-transform duration-300 ${isOpen ? 'rotate-45 bg-[#C59B27]/10' : ''}`}
        >
          +
        </span>
      </button>

      <div
        id={contentId}
        role="region"
        aria-labelledby={buttonId}
        className={`grid transition-all duration-300 ease-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-[#C59B27]/15 px-5 pb-5 pt-4 sm:px-6">
            <p className="font-body text-sm leading-relaxed text-[#2D3B32] dark:text-[#F4F1EA]/78 sm:text-base">
              {item.answer}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function QuestionsFrequentes() {
  const [openItems, setOpenItems] = useState([0])

  const toggleItem = (index) => {
    setOpenItems((current) =>
      current.includes(index) ? current.filter((item) => item !== index) : [...current, index]
    )
  }

  return (
    <div className="bg-[#FAF8F5] px-4 pb-16 pt-8 transition-colors duration-300 dark:bg-[#111A15] sm:px-6 sm:pb-20 sm:pt-10">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <p className="font-body text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C59B27]">
            Aide &amp; accompagnement
          </p>
          <h1 className="mt-4 font-title text-3xl font-bold leading-tight text-[#233329] dark:text-[#F4F1EA] sm:text-4xl md:text-5xl">
            Questions fréquentes
          </h1>
          <div className="mx-auto mt-5 flex items-center justify-center gap-3" aria-hidden="true">
            <span className="h-px w-10 bg-[#C59B27]/70" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#C59B27]" />
            <span className="h-px w-10 bg-[#C59B27]/70" />
          </div>
          <p className="mx-auto mt-5 max-w-2xl font-body text-base leading-relaxed text-[#2D3B32] dark:text-[#F4F1EA]/75">
            Tout ce qu'il faut savoir sur la personnalisation Alixco Luxe, les délais, les tarifs en FCFA, la livraison partout au Bénin et le suivi de votre commande.
          </p>
        </div>

        <div className="mt-10 space-y-4">
          {FAQ.map((item, index) => (
            <FaqItem
              key={item.question}
              item={item}
              index={index}
              isOpen={openItems.includes(index)}
              onToggle={() => toggleItem(index)}
            />
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-[#C59B27]/20 bg-[#233329] px-6 py-7 text-center dark:bg-[#161B18]">
          <p className="font-title text-2xl text-[#FAF8F5]">Une autre question ?</p>
          <p className="mx-auto mt-2 max-w-xl font-body text-sm leading-relaxed text-[#FAF8F5]/75">
            Notre équipe vous accompagne pour créer une pièce unique, gravée avec soin.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/personnaliser"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#C59B27] px-7 py-3 font-body text-sm font-semibold text-[#233329] transition duration-300 hover:-translate-y-0.5 hover:bg-[#b48b22]"
            >
              Personnaliser un article
            </Link>
            <Link
              to="/contact"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#C59B27]/50 px-7 py-3 font-body text-sm font-semibold text-[#FAF8F5] transition duration-300 hover:border-[#C59B27] hover:text-[#C59B27]"
            >
              Nous contacter
            </Link>
            <Link
              to="/articles"
              className="inline-flex min-h-11 items-center justify-center font-body text-sm font-semibold text-[#FAF8F5]/80 underline decoration-[#C59B27]/60 underline-offset-4 transition hover:text-[#C59B27]"
            >
              Voir le catalogue
            </Link>
          </div>
        </div>

        <div className="mt-10 flex justify-center">
          <BoutonRetour label="Retour à l'accueil" />
        </div>
      </div>
    </div>
  )
}
