import type { ReactNode } from 'react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';

interface MainLayoutProps {
  children: ReactNode;
  onNavigate: (path: string) => void;
  onOpenConcierge: () => void;
}

export function MainLayout({
  children,
  onNavigate,
  onOpenConcierge,
}: MainLayoutProps) {
  return (
    <div className="min-h-screen bg-[#fafafa] text-[#141413]">
      <Navbar onNavigate={onNavigate} onOpenConcierge={onOpenConcierge} />
      <main>{children}</main>
      <Footer onNavigate={onNavigate} />
    </div>
  );
}
