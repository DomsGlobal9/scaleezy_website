import React, { useEffect, useRef, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import Embroidery from './Embroidery';
import { corner } from './stitches';
import { fitCloth, sew } from './thread';

/** Flowers sewn into the corner of the card. They are simply there: only the hoop is being worked on. */
function Flowers() {
  const cloth = useRef(null);
  useEffect(() => {
    const canvas = cloth.current;
    const ctx = canvas.getContext('2d');
    const watch = new ResizeObserver(() => { if (fitCloth(canvas, ctx, 300)) corner().forEach((stitch, i) => sew(ctx, stitch, i)); });
    watch.observe(canvas);
    return () => watch.disconnect();
  }, []);
  return <canvas ref={cloth} className="login-flowers" aria-hidden="true" />;
}

/** The hoop beside every log in page. It stays in place while the pages change; each page says what is sewn in it. */
export default function LoginFrame() {
  const [scene, setScene] = useState(null);
  const [isLeaving, setIsLeaving] = useState(false);

  return (
    <main data-leaving={isLeaving || undefined} className="login-page min-h-dvh grid grid-rows-[auto_1fr] lg:grid-rows-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(27rem,1fr)] bg-[var(--color-primary)] text-[var(--color-charcoal)]">
      <section className="flex flex-col px-5 pt-4 pb-5 sm:px-10 sm:pt-8 sm:pb-8 lg:min-h-dvh lg:px-12">
        <Link to="/" aria-label="Scaleezy home" className="self-start py-2">
          <img src="/assets/logo-on-green.webp" alt="Scaleezy" width="540" height="83" className="h-6 sm:h-7 w-auto" />
        </Link>
        {scene && <Embroidery {...scene} />}
      </section>
      <section className="grid content-start lg:content-center px-4 pb-10 sm:px-10 lg:pl-0 lg:pr-[max(3rem,6vw)]">
        <div className="login-card">
          <Flowers />
          <Outlet context={{ setScene, setIsLeaving }} />
        </div>
      </section>
    </main>
  );
}
