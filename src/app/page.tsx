import { redirect } from "next/navigation";
import { Suspense } from "react";

import { BadoFaqWidget } from "@/features/landing/bado-faq";
import { DashboardPreview } from "@/features/landing/dashboard-preview";
import { IntegrationsSection } from "@/features/landing/integrations";
import {
  FinalCtaSection,
  HeroHeader,
  HowItWorksSection,
  LandingFooter,
  LandingNavbar,
  StatsSection,
} from "@/features/landing/sections";
import { getCurrentUser, homePathForUser } from "@/lib/auth/session";

const LANDING_FONT_STYLE = {
  fontFamily:
    "var(--font-geist-sans), system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
};

async function RedirectIfSignedIn(): Promise<null> {
  const user = await getCurrentUser();
  if (user) {
    redirect(await homePathForUser(user));
  }
  return null;
}

export default function Home() {
  return (
    <div
      style={LANDING_FONT_STYLE}
      className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#141414] antialiased selection:bg-[#F2D9D1] selection:text-[#141414]"
    >
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>

      <LandingNavbar />

      <main className="flex-1">
        <section className="pt-20 pb-20 lg:pt-24 lg:pb-24">
          <div className="max-w-[1140px] mx-auto px-6 flex flex-col items-center text-center gap-12">
            <HeroHeader />
            <DashboardPreview />
          </div>
        </section>

        <StatsSection />
        <HowItWorksSection />
        <IntegrationsSection />
        <FinalCtaSection />
      </main>

      <LandingFooter />
      <BadoFaqWidget />
    </div>
  );
}
