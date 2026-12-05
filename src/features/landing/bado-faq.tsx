"use client";

import { useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { BadoMascot } from "./bado-icons";

const FAQ_ITEMS = [
  {
    id: "faq-1",
    question: "Comment est généré le parcours d'un nouvel arrivant ?",
    answer:
      "Le profil est prérempli à partir du CV, puis croisé avec le contexte de l'entreprise et les sources connectées (Notion, Slack, Drive) pour générer un brouillon de parcours structuré en étapes et missions.",
  },
  {
    id: "faq-2",
    question: "Les managers gardent-ils la main sur les missions ?",
    answer:
      "Oui. Le manager relit le brouillon généré par l'IA, ajoute ou modifie les missions et le valide avant que l'onboardé y accède. Il peut aussi ajuster le parcours à tout moment.",
  },
  {
    id: "faq-3",
    question: "Comment sont protégés nos documents confidentiels ?",
    answer:
      "L'administrateur choisit précisément les espaces Notion, canaux Slack publics et dossiers Drive que l'IA peut lire. Aucune source sensible n'est exposée.",
  },
  {
    id: "faq-4",
    question: "Comment se connectent les nouveaux arrivants ?",
    answer:
      "Il n'y a pas d'inscription libre : le compte est créé par le manager ou le CEO, qui envoie une invitation. La connexion se fait ensuite simplement via SSO (Google ou Microsoft).",
  },
  {
    id: "faq-5",
    question: "À quoi servent le buddy principal et les référents ?",
    answer:
      "Chaque mission indique la bonne personne à solliciter (référent issu de l'organigramme), et un buddy principal accompagne l'onboardé pour toutes les questions du quotidien.",
  },
  {
    id: "faq-6",
    question: "Quels outils sont compatibles dès le départ ?",
    answer:
      "VibeBoarding se connecte à Google SSO, Microsoft SSO, Notion, Slack, Google Drive, ainsi qu'à Google Calendar et Outlook pour synchroniser les événements d'onboarding.",
  },
];

function FaqDialog({
  openFaqId,
  onToggleItem,
  onClose,
}: {
  openFaqId: string | null;
  onToggleItem: (id: string) => void;
  onClose: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-label="Questions fréquentes VibeBoarding"
      className="w-[calc(100vw-40px)] max-w-[380px] max-h-[520px] bg-white border border-[#E2DDD4] rounded-[16px] shadow-xl flex flex-col overflow-hidden"
    >
      <div className="px-4 py-3.5 bg-[#FAF8F5] border-b border-[#E6E1D8] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-10 h-10 rounded-[10px] bg-white border border-[#E6E1D8] inline-flex items-center justify-center shrink-0">
            <BadoMascot className="w-9 h-9" mode="active" />
          </span>
          <div className="flex flex-col min-w-0">
            <span className="text-[14px] leading-[20px] font-semibold text-[#141414]">
              Questions fréquentes
            </span>
            <span className="text-[12px] leading-[16px] text-[#6E6860] truncate">
              Salut, moi c&apos;est Bado. L&apos;essentiel en un clic.
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer la FAQ"
          className="w-8 h-8 rounded-[8px] text-[#7A746B] hover:text-[#141414] hover:bg-[#EFECE6] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="overflow-y-auto divide-y divide-[#EFECE6] px-4 py-2">
        {FAQ_ITEMS.map((item) => {
          const isOpen = openFaqId === item.id;
          return (
            <div key={item.id} className="py-2.5">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => onToggleItem(item.id)}
                className="w-full flex items-center justify-between gap-3 text-left group cursor-pointer"
              >
                <span className="text-[13px] leading-[19px] font-semibold text-[#141414] group-hover:text-[#EC5638] transition-colors">
                  {item.question}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#7A746B] shrink-0 transition-transform duration-150 ${
                    isOpen ? "rotate-180 text-[#EC5638]" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <p className="mt-2 text-[13px] leading-[20px] text-[#57524C]">
                  {item.answer}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function BadoFaqWidget() {
  const [faqOpen, setFaqOpen] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);

  const handleToggleItem = (id: string) => {
    setOpenFaqId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {faqOpen && (
        <FaqDialog
          openFaqId={openFaqId}
          onToggleItem={handleToggleItem}
          onClose={() => setFaqOpen(false)}
        />
      )}
      <button
        type="button"
        onClick={() => setFaqOpen((prev) => !prev)}
        aria-expanded={faqOpen}
        aria-label={faqOpen ? "Fermer la FAQ Bado" : "Ouvrir la FAQ avec Bado"}
        className="group relative w-16 h-16 rounded-full bg-white border border-[#E2DDD4] shadow-md hover:shadow-lg hover:border-[#EC5638]/60 inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC5638] focus-visible:ring-offset-2 transition-all duration-150 cursor-pointer"
      >
        <span className="w-13 h-13 inline-flex items-center justify-center transition-transform duration-150 group-hover:-translate-y-0.5">
          <BadoMascot className="w-13 h-13" />
        </span>
      </button>
    </div>
  );
}
