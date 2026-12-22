import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { MotionRevealProvider } from "@/components/site/MotionReveal";
import { QuoteCartProvider } from "@/components/site/QuoteCartProvider";
import { QuoteCartDrawer } from "@/components/site/QuoteCartDrawer";
import { getSettings, whatsappLink } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  const waHref = whatsappLink(settings);

  return (
    <MotionRevealProvider>
      <QuoteCartProvider>
        <div className="flex min-h-screen flex-col">
          <Header />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
        </div>
        <QuoteCartDrawer whatsappBaseHref={waHref} />
      </QuoteCartProvider>
    </MotionRevealProvider>
  );
}
