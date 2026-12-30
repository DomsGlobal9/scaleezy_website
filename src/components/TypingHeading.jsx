import React from 'react';
import useTypedWord from './useTypedWord';

export default function TypingHeading({
  line1 = 'Total commerce,',
  line1Class = 'font-serif italic font-normal text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-[5.5rem] block text-[var(--color-primary)]',
  line2Prefix = 'Totally ',
  line2Words = ['different.', 'synchronized.', 'connected.', 'automated.'],
  line2Class = 'font-sans font-bold tracking-tighter block text-emerald-600',
  wordClass = '',
  className = '',
  align = 'center',
  typingSpeed = 60,
  deletingSpeed = 30,
  pauseDuration = 2600,
  pauseEmptyDuration = 280,
  seoText = 'Total commerce, Totally different.',
  showCursor = true,
  cursorClassName = 'bg-emerald-700',
  loop = true
}) {
  const { ref, text, rest } = useTypedWord({ words: line2Words, typingSpeed, deletingSpeed, pauseDuration, pauseEmptyDuration, loop });

  const alignClass = align === 'left' ? 'text-left' : align === 'right' ? 'text-right' : 'text-center';
  const prefix = line2Prefix.trimEnd();

  // Takes no room of its own, so it can sit in the middle of a word without breaking it
  const cursor = showCursor && (
    <span className="relative">
      <span
        className={`absolute left-0 bottom-0 w-[2.5px] sm:w-[3.5px] md:w-[4px] h-[0.82em] mb-[0.12em] ${cursorClassName} ml-1 sm:ml-1.5 rounded-xs`}
      />
    </span>
  );

  return (
    <h1 ref={ref} className={`relative ${alignClass} ${className}`} aria-label={seoText}>
      <span aria-hidden="true" className={`block ${alignClass} w-full`}>
        {line1 && <span className={`block ${alignClass} ${line1Class}`}>{line1}</span>}

        {/* Every phrase sits unseen in the same grid cell, so the line is always as tall as the
            longest one. The letters still to come are laid out too, only hidden, so no word
            hops to the next line while it is typed. */}
        <span className={`${line2Class} ${alignClass}`}>
          <span className="grid">
            {line2Words.map(word => (
              <span key={word} className="col-start-1 row-start-1 min-w-0 invisible">
                {prefix} {word}
              </span>
            ))}
            <span className="col-start-1 row-start-1 min-w-0">
              {prefix} <span className={wordClass}>{text}{cursor}<span className="invisible">{rest}</span></span>
            </span>
          </span>
        </span>
      </span>

      <span className="sr-only">{seoText}</span>
    </h1>
  );
}
