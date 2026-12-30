import React, { useEffect, useState } from 'react';
import { useNavigationType } from 'react-router-dom';
import HeroSection from './HeroSection';
import Marquee from './Marquee';
import SectionStickyScroll from './SectionStickyScroll';
import Section2 from './Section2';
import Section3 from './Section3';
import SectionDashboardPreview from './SectionDashboardPreview';
import Section4 from './Section4';
import SectionJourney from './SectionJourney';
import SectionWhy from './SectionWhy';
import SectionPricing from './SectionPricing';
import SectionSolutions from './SectionSolutions';
import SectionMobileApp from './SectionMobileApp';
import SectionTestimonials from './SectionTestimonials';
import SectionCTA from './SectionCTA';
import SectionResults from './SectionResults';
import SectionComparison from './SectionComparison';
import Footer from './Footer';
import usePageMeta from './usePageMeta';

let visitedBefore = false;

export default function Home() {
  // Sections far below the screen are laid out only when they come near, which keeps phones smooth.
  // Not on Back: returning to the same place needs the real height of everything above it.
  const navigationType = useNavigationType();
  const [returning] = useState(navigationType === 'POP' && visitedBefore);
  useEffect(() => { visitedBefore = true; }, []);

  usePageMeta("Scaleezy — The Intelligent Operating System for Apparel Commerce", "Scaleezy is the connected operating system built specifically for boutiques, fashion retailers, and apparel brands.");
  return (
    <div>
      <main className={`pt-20 ${returning ? '' : 'skip-far-sections'}`}>
        {/* Modern 3D Panoramic Curved Hero Section */}
        <HeroSection />

        <Marquee />
        
        <SectionStickyScroll />

        <Section2 />
        <Section3 />
        <SectionDashboardPreview />
        <Section4 />
        <SectionJourney />
        <SectionWhy />
        <SectionPricing />
        <SectionResults />
        <SectionSolutions />
        <SectionComparison />
        <SectionMobileApp />
        <SectionTestimonials />
        <SectionCTA />

      </main>
      <Footer />
    </div>
  );
}
