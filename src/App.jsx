import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Header from './components/Header';
import Home from './components/Home';
import ScrollToTop from './components/ScrollToTop';

// Kept by name so the other pages can be fetched quietly once the first one is ready
const pages = {};
const About = lazy(pages.About = () => import('./components/About'));
const HowItWorks = lazy(pages.HowItWorks = () => import('./components/HowItWorks'));
const ModulesPage = lazy(pages.ModulesPage = () => import('./components/ModulesPage'));
const ModuleDetailPage = lazy(pages.ModuleDetailPage = () => import('./components/ModuleDetailPage'));
const LoginFrame = lazy(pages.LoginFrame = () => import('./components/login/LoginFrame'));
const LoginPage = lazy(pages.LoginPage = () => import('./components/LoginPage'));
const ForgotPasswordPage = lazy(pages.ForgotPasswordPage = () => import('./components/ForgotPasswordPage'));
const ResetPasswordPage = lazy(pages.ResetPasswordPage = () => import('./components/ResetPasswordPage'));
const SolutionsPage = lazy(pages.SolutionsPage = () => import('./components/SolutionsPage'));
const DemoPage = lazy(pages.DemoPage = () => import('./components/DemoPage'));
const BlogsPage = lazy(pages.BlogsPage = () => import('./components/BlogsPage'));
const BlogPost = lazy(pages.BlogPost = () => import('./components/BlogPost'));
const PrivacyPolicy = lazy(pages.PrivacyPolicy = () => import('./components/PrivacyPolicy'));
const TermsAndConditions = lazy(pages.TermsAndConditions = () => import('./components/TermsAndConditions'));

function App() {
  // Opening the next page is instant when its code is already here. Fetched one at a time,
  // only while the browser has nothing better to do, and never on data saver.
  useEffect(() => {
    if (navigator.connection?.saveData) return;
    let stopped = false;
    const whenIdle = window.requestIdleCallback || (fn => setTimeout(fn, 300));
    const timer = setTimeout(async () => {
      for (const load of Object.values(pages)) {
        await new Promise(resolve => whenIdle(resolve));
        if (stopped) return;
        await load().catch(() => {});
      }
    }, 4000);
    return () => { stopped = true; clearTimeout(timer); };
  }, []);

  return (
    <Router>
      <ScrollToTop />
      {/* Drop movement-based animations for visitors who ask their device to reduce motion */}
      <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[var(--color-warm-white)] text-[var(--color-charcoal)]">
        <Header />
        <Suspense fallback={<div className="min-h-screen bg-[var(--color-warm-white)]" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about-scaleezy" element={<About />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/modules" element={<ModulesPage />} />
            <Route path="/modules/:slug" element={<ModuleDetailPage />} />
            <Route element={<LoginFrame />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
            </Route>
            <Route path="/solutions" element={<SolutionsPage />} />
            <Route path="/blogs" element={<BlogsPage />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/request-access" element={<DemoPage />} />
            <Route path="/book-a-demo" element={<Navigate to="/request-access" replace />} />
            <Route path="/demo" element={<Navigate to="/request-access" replace />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />
            <Route path="/cookie-policy" element={<Navigate to="/privacy-policy" replace />} />
            <Route path="/cookies" element={<Navigate to="/privacy-policy" replace />} />
            <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
            <Route path="/terms" element={<Navigate to="/terms-and-conditions" replace />} />
            <Route path="/terms-of-service" element={<Navigate to="/terms-and-conditions" replace />} />

            {/* Direct convenience shortcuts for modules */}
            <Route path="/inventory" element={<Navigate to="/modules/inventory" replace />} />
            <Route path="/crm" element={<Navigate to="/modules/crm" replace />} />
            <Route path="/boutique" element={<Navigate to="/modules/boutique" replace />} />
            <Route path="/tryon2buy" element={<Navigate to="/modules/tryon2buy" replace />} />
            <Route path="/tryon" element={<Navigate to="/modules/tryon2buy" replace />} />
            <Route path="/pos" element={<Navigate to="/modules/pos" replace />} />
            <Route path="/marketing" element={<Navigate to="/modules/marketing" replace />} />
            <Route path="/analytics" element={<Navigate to="/modules/analytics" replace />} />
            <Route path="/billing-desk" element={<Navigate to="/modules/billing-desk" replace />} />
            <Route path="/billing" element={<Navigate to="/modules/billing-desk" replace />} />
            <Route path="/finance" element={<Navigate to="/modules/billing-desk" replace />} />
            <Route path="/logistics" element={<Navigate to="/modules/logistics" replace />} />

            {/* Legacy URLs from the previous site (301s also live in vercel.json) */}
            <Route path="/about" element={<Navigate to="/about-scaleezy" replace />} />
            <Route path="/blog" element={<Navigate to="/blogs" replace />} />
            <Route path="/platform/:moduleId" element={<ModuleDetailPage />} />
            <Route path="/platform/*" element={<Navigate to="/modules" replace />} />
            <Route path="/industries" element={<Navigate to="/solutions" replace />} />
            <Route path="/stories" element={<Navigate to="/" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </div>
      </MotionConfig>
    </Router>
  );
}

export default App;
