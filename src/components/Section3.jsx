import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BrandPatternMonogram, BrandWatermark } from './BrandPattern';

const problems = [
  {
    number: '01',
    category: 'Inventory',
    title: 'Procurement without guesswork',
    desc: 'See real demand trends and avoid capital locked in unsold stock across seasons.',
    result: '30%',
    metric: 'less dead stock',
    rotation: 'lg:-rotate-6',
    translateY: 'lg:translate-y-4',
    bgColor: 'bg-[#EAE8FE]',
    textColor: 'text-[#1D1B48]',
    accentColor: 'text-[#5B4DF6]',
    blobColor: 'bg-[#D6D2FD]',
    badgeBg: 'bg-white/95',
    badgeText: 'text-[#4438CA]',
    highlight: 'Predictive batch allocation'
  },
  {
    number: '02',
    category: 'Store Operations',
    title: 'Faster stores',
    desc: 'Cut physical trials and eliminate long billing queues with rapid mobile checkout.',
    result: '3x',
    metric: 'faster billing',
    rotation: 'lg:-rotate-2',
    translateY: 'lg:translate-y-0',
    bgColor: 'bg-[#F9FAFC]',
    textColor: 'text-[#0D251A]',
    accentColor: 'text-[#1C421D]',
    blobColor: 'bg-[#E3E8EE]',
    badgeBg: 'bg-[#1C421D]/10',
    badgeText: 'text-[#1C421D]',
    highlight: 'Sub-20s Counter Scan'
  },
  {
    number: '03',
    category: 'Retention',
    title: 'Customers who come back',
    desc: 'Personalise every follow-up using purchase history, size profiles, and loyalty perks.',
    result: '42%',
    metric: 'more repeat buys',
    rotation: 'lg:rotate-1',
    translateY: 'lg:-translate-y-3',
    bgColor: 'bg-[#DCEEFE]',
    textColor: 'text-[#0B2545]',
    accentColor: 'text-[#134074]',
    blobColor: 'bg-[#BDDDFB]',
    badgeBg: 'bg-white/95',
    badgeText: 'text-[#034078]',
    highlight: 'VIP Clienteling Profiles'
  },
  {
    number: '04',
    category: 'Architecture',
    title: 'One source of truth',
    desc: 'No more manual data reconciliation between separate tools, ERPs, and spreadsheets.',
    result: '100%',
    metric: 'real-time sync',
    rotation: 'lg:rotate-6',
    translateY: 'lg:translate-y-5',
    bgColor: 'bg-[#EEF8B2]',
    textColor: 'text-[#1C421D]',
    accentColor: 'text-[#1C421D]',
    blobColor: 'bg-[#DCF182]',
    badgeBg: 'bg-[#1C421D]',
    badgeText: 'text-[#BAD43B]',
    highlight: 'Zero sync discrepancies'
  }
];

export default function Section3() {
  return (
    <section className="py-14 sm:py-18 md:py-20 bg-[var(--color-primary)] text-white overflow-hidden relative rounded-t-[32px] sm:rounded-t-[44px] md:rounded-t-[56px] rounded-b-[32px] sm:rounded-b-[44px] md:rounded-b-[56px] my-10 sm:my-12 mx-3 sm:mx-6 md:mx-8 shadow-2xl">
      {/* Brand Monogram and Subtle Watermark */}
      <BrandPatternMonogram opacity={0.035} color="var(--color-accent)" size={80} />
      <BrandWatermark className="-left-40 top-1/4 text-white" opacity={0.015} size={800} />

      {/* Atmospheric Ambient Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[600px] bg-radial from-emerald-500/12 to-transparent to-65% pointer-events-none" />
      <div className="absolute -bottom-24 right-0 w-[800px] h-[600px] bg-radial from-[var(--color-accent)]/8 to-transparent to-65% pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px 120% 0px" }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[var(--color-accent)] text-xs font-semibold uppercase tracking-widest mb-4 shadow-sm"
          >
            <span>Business Problems Solved</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px 120% 0px" }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white leading-[1.12]"
          >
            Apparel commerce friction, <br className="hidden sm:inline" />
            <span className="font-serif italic font-normal text-[var(--color-accent)] text-4xl sm:text-5xl md:text-6xl inline-block sm:mt-1">permanently solved.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px 120% 0px" }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-4 sm:mt-5 text-white/85 text-base sm:text-lg md:text-xl leading-relaxed font-normal"
          >
            Scaleezy replaces fragmented fashion retail tools with four connected pillars — turning operational drag into compound margin growth.
          </motion.p>
        </div>

        {/* Tilted Playing Cards Deck Flow */}
        <div className="relative">
          {/* Subtle connecting curved thread & decorative sparkle stars running behind the cards on desktop */}
          <div className="hidden lg:block absolute inset-0 pointer-events-none z-0">
            <svg className="w-full h-full" viewBox="0 0 1200 600" fill="none" preserveAspectRatio="none">
              <path
                d="M 170 480 Q 220 540 280 510"
                stroke="rgba(255, 255, 255, 0.25)"
                strokeWidth="1.75"
                strokeDasharray="4 4"
              />
              <path
                d="M 450 360 C 510 320, 560 300, 620 280"
                stroke="rgba(255, 255, 255, 0.3)"
                strokeWidth="2"
              />
              <path
                d="M 770 230 C 860 170, 920 180, 990 270"
                stroke="rgba(255, 255, 255, 0.3)"
                strokeWidth="2"
              />
            </svg>
          </div>

          {/* Cards Grid / Flow */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-6 lg:gap-5 relative z-10 items-stretch py-4">
            {problems.map((problem, i) => {
              return (
                <motion.div
                  key={problem.number}
                  initial={{ opacity: 0, y: 35 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "0px 0px 120% 0px" }}
                  transition={{ duration: 0.7, delay: i * 0.12 }}
                  className={`relative flex flex-col justify-between rounded-[32px] sm:rounded-[36px] p-6 sm:p-7 md:p-8 shadow-[0_20px_45px_-10px_rgba(0,0,0,0.35)] transition-all duration-500 ease-out cursor-pointer group transform-gpu will-change-transform ${problem.bgColor} ${problem.textColor} ${problem.rotation} ${problem.translateY} hover:rotate-0 hover:-translate-y-6 hover:scale-105 hover:z-30 hover:shadow-[0_30px_70px_-15px_rgba(0,0,0,0.5),0_0_35px_rgba(184,212,50,0.2)]`}
                >
                  {/* Card Title */}
                  <div className="text-center">
                    <h3 className="text-xl sm:text-2xl font-bold tracking-tight leading-snug px-1">
                      {problem.title}
                    </h3>
                  </div>

                  {/* The result, in big numbers */}
                  <div className="my-7 sm:my-8 text-center">
                    <span className={`block font-serif italic text-6xl sm:text-7xl leading-none ${problem.accentColor}`}>{problem.result}</span>
                    <span className="block mt-2 text-sm font-bold">{problem.metric}</span>
                  </div>

                  {/* Bottom Content & Impact Metric */}
                  <div className="text-center flex flex-col justify-end">
                    <p className="text-xs sm:text-sm leading-relaxed opacity-95 mb-5 font-medium px-1">
                      {problem.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Section Bottom CTA Callout */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px 120% 0px" }}
          transition={{ duration: 0.7 }}
          className="mt-12 sm:mt-16 p-8 sm:p-10 md:p-12 rounded-[28px] sm:rounded-[36px] bg-white/[0.06] border border-white/15 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden"
        >
          <div className="relative z-10 text-center md:text-left">
            <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)] mb-2 block">
              Continuous Operational Velocity
            </span>
            <h4 className="text-2xl sm:text-3xl font-bold text-white mb-2 tracking-tight">
              Ready to eliminate these bottlenecks across your stores?
            </h4>
            <p className="text-white/85 text-sm sm:text-base max-w-xl">
              Experience how Scaleezy links real-time inventory, express billing, and customer retention into one effortless workspace.
            </p>
          </div>
          <div className="relative z-10 shrink-0">
            <Link
              to="/request-access"
              className="inline-flex items-center gap-2.5 px-6 sm:px-8 py-3.5 rounded-full bg-[var(--color-accent)] hover:bg-[#c9e838] text-[var(--color-primary)] font-bold text-sm sm:text-base transition-all duration-300 shadow-[0_10px_25px_rgba(184,212,50,0.3)] hover:scale-105"
            >
              <span>Request Access</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
