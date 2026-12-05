import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BadoLogoIcon } from "./bado-icons";

const LANDING_FONT_STYLE = {
  fontFamily:
    "var(--font-geist-sans), system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
};

function LegalHeader() {
  return (
    <header className="sticky top-0 z-50 bg-[#FAF8F5]/95 backdrop-blur-sm border-b border-[#E6E1D8]">
      <div className="max-w-[1140px] mx-auto px-6 h-[72px] flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC5638] rounded-[8px]"
        >
          <BadoLogoIcon className="w-7 h-7 shrink-0" />
          <span className="text-[17px] leading-[24px] tracking-[-0.3px] font-semibold text-[#141414]">
            VibeBoarding
          </span>
        </Link>
        <Link
          href="/"
          className="group inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[9px] text-[14px] leading-[20px] tracking-[-0.01em] font-medium text-[#57524C] hover:text-[#141414] hover:bg-[#EFECE6]/80 active:scale-[0.97] select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC5638] focus-visible:ring-offset-2 transition-[color,background-color,transform] duration-150 ease-out"
        >
          <ArrowLeft
            className="w-4 h-4 transition-transform duration-150 ease-out group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          Retour à l&apos;accueil
        </Link>
      </div>
    </header>
  );
}

function LegalFooter({ activePage }: { activePage: "confidentialite" | "mentions-legales" }) {
  return (
    <footer className="border-t border-[#E6E1D8] py-8">
      <div className="max-w-[1140px] mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC5638] rounded-[6px]"
        >
          <BadoLogoIcon className="w-5 h-5 shrink-0" />
          <span className="text-[14px] leading-[20px] font-semibold text-[#141414]">
            VibeBoarding
          </span>
        </Link>
        <div className="flex flex-wrap items-center gap-6">
          <Link
            href="/confidentialite"
            className={`text-[13px] leading-[20px] transition-colors ${
              activePage === "confidentialite"
                ? "text-[#141414] font-medium"
                : "text-[#7A746B] hover:text-[#141414]"
            }`}
          >
            Confidentialité
          </Link>
          <Link
            href="/mentions-legales"
            className={`text-[13px] leading-[20px] transition-colors ${
              activePage === "mentions-legales"
                ? "text-[#141414] font-medium"
                : "text-[#7A746B] hover:text-[#141414]"
            }`}
          >
            Mentions légales
          </Link>
          <span className="text-[13px] leading-[20px] text-[#7A746B]">
            © 2026 VibeBoarding
          </span>
        </div>
      </div>
    </footer>
  );
}

interface LegalShellProps {
  eyebrow: string;
  title: string;
  updatedAt: string;
  activePage: "confidentialite" | "mentions-legales";
  children: React.ReactNode;
}

export function LegalShell({
  eyebrow,
  title,
  updatedAt,
  activePage,
  children,
}: LegalShellProps) {
  return (
    <div
      style={LANDING_FONT_STYLE}
      className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#141414] antialiased selection:bg-[#F2D9D1] selection:text-[#141414]"
    >
      <LegalHeader />
      <main className="flex-1 py-20">
        <article className="max-w-[740px] mx-auto px-6 flex flex-col gap-10">
          <div className="flex flex-col gap-3 border-b border-[#E6E1D8] pb-8">
            <span className="font-mono text-[12px] leading-[16px] tracking-wider uppercase font-medium text-[#EC5638]">
              {eyebrow}
            </span>
            <h1 className="text-[32px] leading-[38px] md:text-[40px] md:leading-[46px] tracking-[-0.9px] font-bold text-[#141414]">
              {title}
            </h1>
            <p className="text-[14px] leading-[20px] text-[#7A746B]">{updatedAt}</p>
          </div>
          {children}
        </article>
      </main>
      <LegalFooter activePage={activePage} />
    </div>
  );
}
