import React, { useEffect, useRef, useState } from 'react';
import { paintRooms } from './rooms';
import { lookAt, paint, SCENES } from './story';

/**
 * Plays a scene of the film in its box, again and again. It is painted in code, so there is no video to download. It waits
 * while nobody can see it, and anybody can stop it. With less motion asked for, one picture is shown.
 */
export default function Film({ scene }) {
  const screen = useRef(null);
  const now = useRef(null); // what is on screen; a new scene goes on from there
  const isStopped = useRef(false);
  const [shown, setShown] = useState({ words: '', isStopped: false });

  useEffect(() => {
    const canvas = screen.current;
    const ctx = canvas.getContext('2d', { alpha: false });
    const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const from = isStill ? null : now.current;
    let time = isStill ? 24 : 0;
    let eyes = 0;
    let rooms;
    let size;

    const draw = () => {
      if (!size) return;
      now.current = lookAt(scene, time, from);
      paint(ctx, size.w, size.h, now.current, rooms, { clock: time, eyes });
      const { words, end } = SCENES[scene];
      const said = words(end ? time % end : time);
      setShown(s => (s.words === said ? s : { ...s, words: said }));
    };
    const fit = () => {
      const w = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
      if (!w || size?.w === w) return;
      size = { w, h: Math.round(w * 7 / 11) };
      Object.assign(canvas, { width: size.w, height: size.h });
      rooms = paintRooms(w / 330);
      draw();
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(canvas);

    // The people in the film look over while the email is typed, and shut their eyes for the password
    const page = canvas.closest('main');
    const events = ['focusin', 'focusout', 'click'];
    const watchForm = () => setTimeout(() => { // once the field has really changed
      const field = document.activeElement;
      eyes = field?.name === 'password' && field.type === 'password' ? 2 : field?.name === 'email' || field?.name === 'password' ? 1 : 0;
    });
    events.forEach(e => page.addEventListener(e, watchForm));

    let frame;
    let before = 0;
    let isSeen = true;
    const sight = new IntersectionObserver(([box]) => { isSeen = box.isIntersecting; });
    sight.observe(canvas);
    const tick = (at) => {
      if (isSeen && !isStopped.current) {
        time += Math.min(at - (before || at), 60) / 1000; // a tab left for a while goes on where it stopped
        draw();
      }
      before = at;
      frame = requestAnimationFrame(tick);
    };
    if (!isStill) frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); watch.disconnect(); sight.disconnect(); events.forEach(e => page.removeEventListener(e, watchForm)); };
  }, [scene]);

  const stopOrGo = () => {
    isStopped.current = !isStopped.current;
    setShown(s => ({ ...s, isStopped: isStopped.current }));
  };

  return (
    <>
      <div className="film">
        <canvas ref={screen} data-scene={scene} aria-hidden="true" />
        <button type="button" onClick={stopOrGo} aria-label={shown.isStopped ? 'Play the film' : 'Pause the film'}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={shown.isStopped ? 'M8 5.500V18.500L18.500 12Z' : 'M7.500 6H10.500V18H7.500ZM13.500 6H16.500V18H13.500Z'} fill="currentColor" /></svg>
        </button>
      </div>
      <p className="scene-words" aria-hidden="true"><span key={shown.words}>{shown.words}</span></p>
    </>
  );
}
