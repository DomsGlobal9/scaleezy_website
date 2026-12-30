import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// New page: start at the top. Back or forward: return to where the visitor was reading.
export default function ScrollToTop() {
  const { pathname, key } = useLocation();
  const navigationType = useNavigationType();
  const positions = useRef(new Map());
  const currentKey = useRef(key);

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    const remember = () => positions.current.set(currentKey.current, window.scrollY);
    window.addEventListener('scroll', remember, { passive: true });
    return () => window.removeEventListener('scroll', remember);
  }, []);

  useLayoutEffect(() => {
    currentKey.current = key;
  }, [key]);

  useLayoutEffect(() => {
    const target = navigationType === 'POP' ? positions.current.get(currentKey.current) || 0 : 0;
    window.scrollTo({ top: target, left: 0, behavior: 'instant' });
    if (!target) return;

    // The page may still be loading: try again until it is tall enough, for at most a second
    let frame;
    const giveUpAt = performance.now() + 1000;
    const retry = () => {
      if (Math.abs(window.scrollY - target) < 2 || performance.now() > giveUpAt) return;
      window.scrollTo({ top: target, left: 0, behavior: 'instant' });
      frame = requestAnimationFrame(retry);
    };
    frame = requestAnimationFrame(retry);
    return () => cancelAnimationFrame(frame);
    // Only a change of page moves the scroll, not a link inside the same page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
}
