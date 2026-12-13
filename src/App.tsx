import React, { Suspense, lazy, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { PortfolioProvider } from './content';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { CommandPalette } from './components/common/CommandPalette';
import { ResumeModal } from './components/common/ResumeModal';
import { legalRoutes } from './content/legalRoutes';
const LegalPage = lazy(() => import('./pages/LegalPage').then(module => ({ default: module.LegalPage })));

const HomePage = lazy(() => import('./pages/HomePage').then((module) => ({ default: module.HomePage })));
const CaseStudyPage = lazy(() => import('./pages/CaseStudyPage').then((module) => ({ default: module.CaseStudyPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((module) => ({ default: module.AdminPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })));

export default function App() {
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  return (
    <PortfolioProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans selection:bg-[var(--accent-primary)]/30 selection:text-[var(--text-primary)] relative flex flex-col justify-between transition-colors duration-200">
          <Navbar onOpenCommandPalette={() => setIsCommandPaletteOpen(true)} />
          <CommandPalette
            isOpen={isCommandPaletteOpen}
            onToggle={() => setIsCommandPaletteOpen(open => !open)}
            onClose={() => setIsCommandPaletteOpen(false)}
          />
          <ResumeModal />
          <ErrorBoundary fallback={<div role="alert" className="mx-auto max-w-lg px-4 py-32 text-center">
            <h1 className="text-2xl font-semibold">This page couldn’t load</h1>
            <p className="mt-3 text-[var(--text-secondary)]">Check your connection and try again.</p>
            <button type="button" className="mt-6 min-h-11 rounded-md border border-[var(--border-card)] px-4" onClick={() => window.location.reload()}>Reload page</button>
          </div>}>
            <main id="main-content" tabIndex={-1} className="flex-1">
              <Suspense
                fallback={
                  <div className="min-h-screen flex items-center justify-center text-sm text-[var(--text-secondary)]" role="status" aria-live="polite">
                    Loading page…
                  </div>
                }
              >
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/work/:slug" element={<CaseStudyPage />} />
                  <Route path="/admin" element={<AdminPage />} />
                  {legalRoutes.map(route => <Route key={route.path} path={route.path} element={<LegalPage />} />)}
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </main>
          </ErrorBoundary>
          <Footer onOpenCommandPalette={() => setIsCommandPaletteOpen(true)} />
        </div>
      </BrowserRouter>
    </PortfolioProvider>
  );
}