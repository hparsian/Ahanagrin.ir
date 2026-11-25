import type { Metadata } from "next";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { MotionRevealProvider } from "@/components/site/MotionReveal";
import { ComingSoonView } from "@/components/site/ComingSoonView";
import { getSettings } from "@/lib/settings";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  if (settings.comingSoonEnabled) {
    return {
      robots: { index: false, follow: false },
    };
  }
  return {};
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, user] = await Promise.all([getSettings(), getCurrentUser()]);

  if (settings.comingSoonEnabled) {
    return <ComingSoonView settings={settings} isAdminLoggedIn={Boolean(user)} />;
  }

  return (
    <MotionRevealProvider>
      <div className="flex min-h-screen flex-col">
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
      </div>
    </MotionRevealProvider>
  );
}
