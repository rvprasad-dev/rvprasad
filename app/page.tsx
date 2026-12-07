'use client';

import { useRef, useState } from 'react';
import { AboutSection } from '@/components/portfolio/AboutSection';
import { ContactFooterSection } from '@/components/portfolio/ContactFooterSection';
import { HeroPlaceholder } from '@/components/portfolio/HeroPlaceholder';
import { ServicesSection } from '@/components/portfolio/ServicesSection';
import { WorkSection } from '@/components/portfolio/WorkSection';
import { AmbientScrollWash } from '@/components/ui/AmbientScrollWash';
import { useTheme } from '@/context/ThemeContext';

export default function HomePage() {
  const { theme } = useTheme();
  const [brief, setBrief] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const briefRef = useRef<HTMLTextAreaElement | null>(null);

  const handleLockScope = (briefText: string) => {
    setBrief(briefText);
    setSubmitted(false);

    const contactEl = document.getElementById('contact');
    contactEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });

    window.setTimeout(() => {
      briefRef.current?.focus({ preventScroll: true });
    }, 350);
  };

  return (
    <main
      data-nav-tone={theme}
      className="relative min-h-screen w-full overflow-x-clip bg-[var(--bg)] text-[var(--ink-primary)]"
    >
      <AmbientScrollWash />
      <HeroPlaceholder />
      <WorkSection />
      <AboutSection />
      <ServicesSection onLockScope={handleLockScope} />
      <ContactFooterSection
        brief={brief}
        onBriefChange={setBrief}
        submitted={submitted}
        onSubmittedChange={setSubmitted}
        briefRef={briefRef}
      />
    </main>
  );
}
