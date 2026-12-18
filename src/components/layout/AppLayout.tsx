import { ReactNode } from "react";
import { DesktopHeader } from "./DesktopHeader";
import { MobileHeader } from "./MobileHeader";
import { Footer } from "./Footer";
import { useIsMobile } from "@/hooks/use-mobile";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const isMobile = useIsMobile();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Mobile Header with tabs */}
      {isMobile ? <MobileHeader /> : <DesktopHeader />}
      
      {/* Main content area with top padding for fixed header */}
      <main className={`flex-1 ${isMobile ? "pt-24" : "pt-16 lg:pt-20"}`}>
        {children}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
