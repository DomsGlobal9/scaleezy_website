import React from 'react';
import useTypedWord from './useTypedWord';

export default function TypewriterText({
  words = [],
  typingSpeed = 65,
  deletingSpeed = 30,
  pauseDuration = 2200,
  pauseEmptyDuration = 320,
  className = '',
  cursorClassName = 'text-emerald-700 font-bold',
  cursorChar = '|',
  showCursor = true,
  loop = true
}) {
  const { ref, text, rest } = useTypedWord({ words, typingSpeed, deletingSpeed, pauseDuration, pauseEmptyDuration, loop });

  const cursor = showCursor && (
    <span className="relative" aria-hidden="true">
      <span className={`absolute left-0 top-1/2 -translate-y-1/2 ml-0.5 leading-none select-none ${cursorClassName}`}>
        {cursorChar}
      </span>
    </span>
  );

  // All phrases share one grid cell, so the box keeps the size of the longest and nothing around it moves
  return (
    <span ref={ref} className={`inline-grid max-w-full ${className}`}>
      {words.map(word => (
        <span key={word} className="col-start-1 row-start-1 min-w-0 invisible" aria-hidden="true">
          {word}
        </span>
      ))}
      <span className="col-start-1 row-start-1 min-w-0">
        {text}{cursor}<span className="invisible" aria-hidden="true">{rest}</span>
      </span>
    </span>
  );
}
