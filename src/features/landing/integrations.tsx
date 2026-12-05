const CHIP_CLASS =
  "group bg-white border border-[#E6E1D8] hover:border-[#EC5638] hover:bg-[#FDF4F1] rounded-[12px] h-11 pl-2 pr-4 shadow-[0_1px_2px_rgba(20,20,20,0.04)] hover:shadow-[0_8px_20px_-8px_rgba(236,86,56,0.35)] hover:-translate-y-0.5 flex items-center gap-2.5 transition-all duration-200 ease-out cursor-default";

const ICON_BOX_CLASS =
  "w-7 h-7 rounded-[7px] bg-[#FAF8F5] border border-[#EFECE6] group-hover:bg-[#EC5638] group-hover:border-[#EC5638] inline-flex items-center justify-center shrink-0 transition-colors duration-200";

const ICON_CLASS =
  "w-4 h-4 text-[#141414] group-hover:text-white transition-colors duration-200";

const LABEL_CLASS =
  "text-[14px] leading-[20px] tracking-[-0.01em] font-medium text-[#141414] group-hover:text-[#B83B22] transition-colors duration-200";

function IntegrationChip({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className={CHIP_CLASS}>
      <span className={ICON_BOX_CLASS}>{children}</span>
      <span className={LABEL_CLASS}>{label}</span>
    </div>
  );
}

export function IntegrationsSection() {
  return (
    <section id="integrations" className="py-16 border-t border-[#E6E1D8]">
      <div className="max-w-[1140px] mx-auto px-6 flex flex-col items-center text-center gap-8">
        <div className="flex flex-col gap-2">
          <h2 className="text-[26px] leading-[34px] md:text-[32px] md:leading-[40px] tracking-[-0.6px] font-bold text-[#141414]">
            Connecté à vos outils dès le départ
          </h2>
          <p className="text-[16px] leading-[24px] text-[#6E6860]">
            Connexion SSO et synchronisation automatique avec votre agenda et vos
            documents.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <IntegrationChip label="Google SSO">
            <svg className={ICON_CLASS} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-5.9-2.7-5.9-6s2.6-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z" />
            </svg>
          </IntegrationChip>

          <IntegrationChip label="Microsoft SSO">
            <svg className={ICON_CLASS} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M3 3h8.5v8.5H3V3zm9.5 0H21v8.5h-8.5V3zM3 12.5h8.5V21H3v-8.5zm9.5 0H21V21h-8.5v-8.5z" />
            </svg>
          </IntegrationChip>

          <IntegrationChip label="Notion">
            <svg className={ICON_CLASS} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.98-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952l1.448.327s0 .84-1.168.84l-3.22.186c-.094-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.14c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.934.653.934 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.447-1.632z" />
            </svg>
          </IntegrationChip>

          <IntegrationChip label="Slack">
            <svg className={ICON_CLASS} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14.5 10c-.83 0-1.5-.67-1.5-1.5v-5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5v5c0 .83-.67 1.5-1.5 1.5z" />
              <path d="M20.5 10H19V8.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" />
              <path d="M9.5 14c.83 0 1.5.67 1.5 1.5v5c0 .83-.67 1.5-1.5 1.5S8 21.33 8 20.5v-5c0-.83.67-1.5 1.5-1.5z" />
              <path d="M3.5 14H5v1.5c0 .83-.67 1.5-1.5 1.5S2 16.33 2 15.5 2.67 14 3.5 14z" />
              <path d="M14 14.5c0-.83.67-1.5 1.5-1.5h5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-5c-.83 0-1.5-.67-1.5-1.5z" />
              <path d="M15.5 19H14v1.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5-.67-1.5-1.5-1.5z" />
              <path d="M10 9.5C10 8.67 9.33 8 8.5 8h-5C2.67 8 2 8.67 2 9.5S2.67 11 3.5 11h5c.83 0 1.5-.67 1.5-1.5z" />
              <path d="M8.5 5H10V3.5C10 2.67 9.33 2 8.5 2S7 2.67 7 3.5 7.67 5 8.5 5z" />
            </svg>
          </IntegrationChip>

          <IntegrationChip label="Google Drive">
            <svg className={ICON_CLASS} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 3h6l6 10.5-3 5.5H6l-3-5.5L9 3z" />
              <path d="M3 13.5h18" />
              <path d="M9 3l6 16" />
            </svg>
          </IntegrationChip>

          <IntegrationChip label="Google Calendar">
            <svg className={ICON_CLASS} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
              <path d="M9 15h6" />
            </svg>
          </IntegrationChip>

          <IntegrationChip label="Outlook">
            <svg className={ICON_CLASS} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="M3 7l9 6 9-6" />
            </svg>
          </IntegrationChip>
        </div>
      </div>
    </section>
  );
}
