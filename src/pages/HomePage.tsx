import React, { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { Hero } from '../components/sections/Hero';
import { SelectedWork } from '../components/sections/SelectedWork';
import { Engineering } from '../components/sections/Engineering';
import { Architecture } from '../components/sections/Architecture';
import { ExperienceEducation } from '../components/sections/ExperienceEducation';
import { About } from '../components/sections/About';
import { ResumeSection } from '../components/sections/ResumeSection';
import { ContactSection } from '../components/sections/ContactSection';

export const HomePage: React.FC = () => {
  const { hash, key } = useLocation();
  const navigation = useNavigationType();

  useEffect(() => {
    const section = document.getElementById(hash.slice(1));
    if (!section?.matches('main section')) return;
    // Run after the lazy route mounts and the previous dialog releases focus.
    const frame = requestAnimationFrame(() => {
      const animate = navigation !== 'POP' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
      section.scrollIntoView({ behavior: animate ? 'smooth' : 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, key, navigation]);

  return (
    <div className="min-h-screen">
      <Hero />
      <About />
      <SelectedWork />
      <Engineering />
      <Architecture />
      <ExperienceEducation />
      <ResumeSection />
      <ContactSection />
    </div>
  );
};
