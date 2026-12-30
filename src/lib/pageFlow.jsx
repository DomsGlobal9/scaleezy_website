import React, { lazy, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { matchRoutes, Navigate, useLocation, useNavigationType } from 'react-router-dom';

/** A page whose code comes separately. Once it is here the page is drawn at once, with no empty screen first. */
export function page(fetchIt) {
  let Ready;
  const load = () => fetchIt().then(m => { Ready = m.default; return m; });
  const Later = lazy(load);
  const Page = () => {
    const [Content] = useState(() => Ready || Later);
    return <Content />;
  };
  Page.load = load;
  return Page;
}

/** The new page glides up over the old one and the nav bar stays still (index.css). Pages in one frame, like log in, move by themselves (LoginFrame). */
function swap(change, isSameFrame) {
  if (isSameFrame || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return change();
  if (!document.startViewTransition) {
    change();
    document.querySelector('.site-header + *')?.animate({ opacity: [0, 1] }, { duration: 250, easing: 'ease-out' });
    return;
  }
  // An error here only says that the movement was cut short, by a quick second click or a hidden tab. The page did change.
  document.startViewTransition(change).ready.catch(() => {});
}

/** The page to show. After a click the old page stays until the next one is really here, and then one flows into the other. */
export function usePageFlow(routes) {
  const location = useLocation();
  const navigationType = useNavigationType();
  const [shown, setShown] = useState({ location, navigationType });

  useEffect(() => {
    if (location === shown.location) return;
    const show = () => setShown({ location, navigationType });
    const typesOf = at => (matchRoutes(routes, at) || []).map(m => m.route.element.type);
    const next = typesOf(location);
    const isSameFrame = next.length > 1 && next[0] === typesOf(shown.location)[0];
    if (location.pathname === shown.location.pathname || next.includes(Navigate)) return show();

    let isWanted = true;
    Promise.all(next.map(Page => Page.load?.())).then(
      () => { if (isWanted) swap(() => flushSync(show), isSameFrame); },
      () => { if (isWanted) window.location.reload(); } // the website was updated meanwhile: open the page afresh
    );
    return () => { isWanted = false; };
    // Only a new address changes the page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  return shown;
}
