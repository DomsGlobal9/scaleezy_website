import { useEffect, useRef, useState } from 'react';

// Types a phrase, waits, deletes it and moves to the next. Starts with the first phrase
// already written, and stays on it for visitors who ask for less motion.
export default function useTypedWord({ words, typingSpeed, deletingSpeed, pauseDuration, pauseEmptyDuration, loop }) {
  const reduceMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const [index, setIndex] = useState(0);
  const [length, setLength] = useState(() => (words[0] || '').length);
  const [phase, setPhase] = useState('full');

  // Off the screen the typing rests, so it costs nothing while the visitor reads further down
  const ref = useRef(null);
  const [isSeen, setIsSeen] = useState(true);
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => setIsSeen(entry.isIntersecting));
    watcher.observe(ref.current);
    return () => watcher.disconnect();
  }, []);

  const word = words[index % (words.length || 1)] || '';

  useEffect(() => {
    if (words.length < 2 || reduceMotion || !isSeen) return;
    if (phase === 'full' && !loop && index === words.length - 1) return;

    const [wait, next] = {
      full: [pauseDuration, () => setPhase('deleting')],
      deleting: [deletingSpeed, () => (length > 0 ? setLength(length - 1) : setPhase('empty'))],
      empty: [pauseEmptyDuration, () => { setIndex((index + 1) % words.length); setPhase('typing'); }],
      typing: [typingSpeed, () => (length < word.length ? setLength(length + 1) : setPhase('full'))]
    }[phase];

    const timer = setTimeout(next, wait);
    return () => clearTimeout(timer);
  }, [phase, length, index, word, words.length, typingSpeed, deletingSpeed, pauseDuration, pauseEmptyDuration, loop, reduceMotion, isSeen]);

  return { ref, text: word.slice(0, length), rest: word.slice(length) };
}
