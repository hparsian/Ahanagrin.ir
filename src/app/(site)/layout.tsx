import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { MotionRevealProvider } from "@/components/site/MotionReveal";

export const dynamic = "force-dynamic";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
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
