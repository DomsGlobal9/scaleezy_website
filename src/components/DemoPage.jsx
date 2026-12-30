import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { MotifCommerceThread } from './BackgroundMotifs';
import { BrandPatternAtelier } from './BrandPattern';
import TypingHeading from './TypingHeading';
import BookingFormCard from './BookingFormCard';
import Footer from './Footer';
import usePageMeta from './usePageMeta';

export default function DemoPage() {
  usePageMeta(
    "Request Access — Scaleezy",
    "Request exclusive workspace access tailored to your boutique, ethnic wear store, D2C label or retail chain."
  );
  return (
    <div className="min-h-screen bg-[var(--color-warm-white)] text-[var(--color-charcoal)] overflow-x-clip selection:bg-[var(--color-accent)] selection:text-[var(--color-primary)]">
      
      {/* ============================================================== */}
      {/* 01 - HERO SECTION: form on the left, headline on the right      */}
      {/* ============================================================== */}
      <section id="request-access" className="relative pt-24 sm:pt-28 lg:pt-24 pb-12 sm:pb-14 md:pb-16 lg:pb-12 px-4 sm:px-6 bg-[var(--color-primary)] text-white overflow-hidden">
        
        {/* Background Visual Effects */}
        <BrandPatternAtelier mode="dark" opacity={0.08} size={360} />
        <MotifCommerceThread className="absolute top-1/4 -left-20 w-[140%] text-[var(--color-accent)] opacity-10 pointer-events-none" />
        
        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center lg:items-start">

          {/* Left column: headline and context */}
          <div className="lg:col-span-6 text-left">
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mb-6"
          >
            <TypingHeading
              line1="Request access to Scaleezy,"
              line1Class="font-serif italic font-normal text-4xl sm:text-5xl lg:text-5xl xl:text-6xl text-white/95 block text-left mb-1"
              line2Prefix="Built for "
              line2Words={[
                'Your Fashion Boutique.',
                'Your Ethnic Wear Store.',
                'Your Bridal Studio.',
                'Your D2C Fashion Brand.',
                'Your Retail Chain.'
              ]}
              line2Class="font-sans font-bold tracking-tight text-[var(--color-accent)] block text-left mt-1 sm:mt-2"
              className="text-4xl sm:text-5xl lg:text-5xl xl:text-6xl font-bold tracking-tight text-left leading-[1.06]"
              align="left"
              typingSpeed={60}
              deletingSpeed={30}
              pauseDuration={2800}
              cursorClassName="bg-[var(--color-accent)]"
              seoText="Request access to Scaleezy tailored for your store."
            />
          </motion.div>

          {/* Subtitle */}
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-base sm:text-lg md:text-xl text-white/90 max-w-xl leading-relaxed font-normal mb-8"
          >
            Tell us about your store. We will call you, set up the modules you choose and help your team get started. It is free to ask.
          </motion.p>


          </div>

          {/* Right column: the form itself, so every Request Access click lands on it */}
          <div className="lg:col-span-6">
            <BookingFormCard
              source="request_access"
            />
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 03 - WHAT HAPPENS AFTER YOU REQUEST ACCESS SECTION             */}
      {/* ============================================================== */}
      <section className="py-14 sm:py-18 bg-[var(--color-soft-cream)] border-t border-[var(--color-primary)]/10 px-4 sm:px-6 relative">
        <div className="max-w-6xl mx-auto text-center">
          
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[var(--color-primary)]/15 text-[var(--color-primary)] text-xs font-semibold tracking-wider uppercase mb-5 shadow-2xs">
            <span>3-Step Onboarding Process</span>
          </div>

          <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[var(--color-primary)] mb-5 text-balance">
            What happens <span className="font-serif italic font-normal text-4xl sm:text-5xl md:text-6xl text-[var(--color-primary)] ml-2">after you request access</span>
          </h2>

          <p className="text-base sm:text-lg text-gray-700 max-w-xl mx-auto leading-relaxed font-normal mb-10 sm:mb-12">
            From your request submission to full workspace activation, here is our simple zero-hassle onboarding journey.
          </p>

          {/* 3 Refined Process Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 text-left">
            
            {/* Step 1 */}
            <motion.div 
              whileHover={{ y: -6 }}
              className="bg-white rounded-3xl p-6 md:p-5 lg:p-9 shadow-md hover:shadow-xl border border-black/5 flex flex-col justify-between transition-all duration-300"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
                    STEP 01
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#14263D] tracking-tight mb-3">
                  We Review Your Profile
                </h3>
                <p className="text-sm sm:text-base text-gray-700 leading-relaxed font-normal">
                  Our retail specialist reviews your store requirements and confirms your access details via WhatsApp and email.
                </p>
              </div>
              <div className="pt-6 mt-6 flex flex-wrap items-center justify-between gap-1 text-xs text-gray-600 font-medium">
                <span>Confirmation: Within 24h</span>
                <span className="text-emerald-700 font-semibold">Direct Review</span>
              </div>
            </motion.div>

            {/* Step 2 */}
            <motion.div 
              whileHover={{ y: -6 }}
              className="bg-white rounded-3xl p-6 md:p-5 lg:p-9 shadow-md hover:shadow-xl border border-black/5 flex flex-col justify-between transition-all duration-300"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
                    STEP 02
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#14263D] tracking-tight mb-3">
                  Pre-Configured Walkthrough
                </h3>
                <p className="text-sm sm:text-base text-gray-700 leading-relaxed font-normal">
                  A tailored session pre-loaded with your chosen modules — boutique billing, inventory matrix, CRM, or virtual try-on.
                </p>
              </div>
              <div className="pt-6 mt-6 flex flex-wrap items-center justify-between gap-1 text-xs text-gray-600 font-medium">
                <span>Format: 1-on-1 Session</span>
                <span className="text-emerald-700 font-semibold">Pre-Configured</span>
              </div>
            </motion.div>

            {/* Step 3 */}
            <motion.div 
              whileHover={{ y: -6 }}
              className="bg-white rounded-3xl p-6 md:p-5 lg:p-9 shadow-md hover:shadow-xl border border-black/5 flex flex-col justify-between transition-all duration-300"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
                    STEP 03
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#14263D] tracking-tight mb-3">
                  Complimentary Workspace Setup
                </h3>
                <p className="text-sm sm:text-base text-gray-700 leading-relaxed font-normal">
                  We assist you with importing your SKUs, customer records, and barcode templates so you can launch with zero downtime.
                </p>
              </div>
              <div className="pt-6 mt-6 flex flex-wrap items-center justify-between gap-1 text-xs text-gray-600 font-medium">
                <span>Setup: Complimentary</span>
                <span className="text-emerald-700 font-semibold">White-Glove</span>
              </div>
            </motion.div>

          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 05 - PREFER TO START RIGHT AWAY CTA STRIP                      */}
      {/* ============================================================== */}
      <section className="py-14 sm:py-18 bg-[#071F13] text-white px-4 sm:px-6 relative overflow-hidden text-center">
        <BrandPatternAtelier mode="dark" opacity={0.06} size={320} />
        
        <div className="max-w-4xl mx-auto relative z-10">
          
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white mb-4">
            Prefer to Start{" "}
            <span className="text-[var(--color-accent)]">Right Away?</span>
          </h2>
          
          <p className="text-base sm:text-lg text-gray-200 max-w-xl mx-auto leading-relaxed mb-10">
            Skip the wait — explore how Scaleezy connects your business today. No credit card required.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/how-it-works"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[var(--color-accent)] text-[var(--color-primary)] px-8 py-4 rounded-full font-bold text-sm sm:text-base hover:bg-white transition-all shadow-xl hover:scale-102 active:scale-98"
            >
              <span>Explore How It Works</span>
              <ArrowRight size={17} />
            </Link>
          </div>

        </div>
      </section>

      <Footer />
    </div>
  );
}
