import React, { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import Embroidery from './Embroidery';

/** The hoop beside every log in page. It stays in place while the pages change; each page says what is sewn in it. */
export default function LoginFrame() {
  const [scene, setScene] = useState(null);
  const [isLeaving, setIsLeaving] = useState(false);

  return (
    <main data-leaving={isLeaving || undefined} className="login-page min-h-dvh grid grid-rows-[auto_1fr] lg:grid-rows-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(26rem,1fr)] text-[var(--color-charcoal)]">
      <section className="flex flex-col bg-[var(--color-primary)] px-5 pt-4 pb-5 sm:px-10 sm:pt-8 sm:pb-8 lg:min-h-dvh lg:px-12">
        <Link to="/" aria-label="Scaleezy home" className="self-start py-2">
          <img src="/assets/logo-on-green.webp" alt="Scaleezy" width="540" height="83" className="h-6 sm:h-7 w-auto" />
        </Link>
        {scene && <Embroidery {...scene} />}
      </section>
      <section className="login-cloth grid content-start lg:content-center px-4 pb-10 sm:px-10">
        <div className="login-tag">
          <svg className="login-cord" viewBox="0 0 900 260" aria-hidden="true">
            <path d="M0 60C180 210 330 30 520 40C700 50 800 90 846 236" />
            <path d="M0 60C180 210 330 30 520 40C700 50 800 90 846 236" />
          </svg>
          <svg className="login-seam" aria-hidden="true"><rect x="0" y="0" width="100%" height="100%" rx="20" /></svg>
          <Outlet context={{ setScene, setIsLeaving }} />
        </div>
      </section>
    </main>
  );
}
