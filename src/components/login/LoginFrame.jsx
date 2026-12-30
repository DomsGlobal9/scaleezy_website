import React, { lazy, Suspense, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import './login.css';

/** One day the embroidery, the next day the film. Only the one of the day is downloaded. */
const PICTURES = { hoop: lazy(() => import('./Embroidery')), film: lazy(() => import('./Film')) };
function pictureOfTheDay() {
  const asked = new URLSearchParams(window.location.search).get('look'); // ?look=hoop or ?look=film shows that one
  if (Object.hasOwn(PICTURES, asked ?? '')) return asked;
  const today = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60_000) / 86_400_000);
  return today % 2 ? 'hoop' : 'film';
}

/** The picture beside every log in page. It stays in place while the pages change; each page says which scene is on. */
export default function LoginFrame() {
  const [look] = useState(pictureOfTheDay);
  const [scene, setScene] = useState(null);
  const [isLeaving, setIsLeaving] = useState(false);
  const Picture = PICTURES[look];

  return (
    <main data-leaving={isLeaving || undefined} data-look={look} className="login-page">
      <Link to="/" aria-label="Scaleezy home" className="login-logo">
        <img src="/assets/logo-on-green.webp" alt="Scaleezy" width="540" height="83" />
      </Link>
      <div className="login-scene"><Suspense>{scene && <Picture scene={scene} />}</Suspense></div>
      <section className="login-side">
        <div className="login-card">
          <Outlet context={{ setScene, setIsLeaving }} />
        </div>
      </section>
    </main>
  );
}
