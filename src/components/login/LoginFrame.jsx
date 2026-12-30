import React, { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { Outlet } from 'react-router-dom';
import './login.css';

/** One day the embroidery, the next day the film. Only the one of the day is downloaded. */
const PICTURES = { hoop: lazy(() => import('./Embroidery')), film: lazy(() => import('./Film')) };
function pictureOfTheDay() {
  const asked = new URLSearchParams(window.location.search).get('look'); // ?look=hoop or ?look=film shows that one
  if (Object.hasOwn(PICTURES, asked ?? '')) return asked;
  const today = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60_000) / 86_400_000);
  return today % 2 ? 'film' : 'hoop';
}

/** The picture beside every log in page. It stays in place while the pages change; each page says which scene is on. */
export default function LoginFrame() {
  const [look] = useState(pictureOfTheDay);
  const [scene, setScene] = useState(null);
  const [isLeaving, setIsLeaving] = useState(false);
  const Picture = PICTURES[look];

  // The card grows or shrinks to the next page's size instead of jumping to it
  const card = useRef(null);
  const before = useRef(null);
  useLayoutEffect(() => {
    const { offsetWidth: width, offsetHeight: height } = card.current;
    const last = before.current;
    before.current = { width, height };
    if (!last || last.width !== width || last.height === height || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    card.current.animate({ height: [`${last.height}px`, `${height}px`] }, { duration: 350, easing: 'cubic-bezier(.2, .8, .2, 1)' });
  });

  return (
    <main data-leaving={isLeaving || undefined} data-look={look} className="login-page">
      <div className="login-row">
        <div className="login-scene"><Suspense>{scene && <Picture scene={scene} />}</Suspense></div>
        <section className="login-side">
          <div ref={card} className="login-card">
            <Outlet context={{ setScene, setIsLeaving }} />
          </div>
        </section>
      </div>
    </main>
  );
}
