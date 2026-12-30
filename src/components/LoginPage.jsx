import React, { useEffect, useRef, useState } from 'react';
import { BrandPatternAtelier } from './BrandPattern';
import { appSignInPage, cookieIsBlocked, signIn } from '../lib/signIn';
import usePageMeta from './usePageMeta';

const FIELD = 'block w-full h-13 px-4 rounded-xl bg-[var(--color-soft-cream)] text-base text-[var(--color-charcoal)] outline-none ring-inset transition-shadow focus:ring-2 focus:ring-[var(--color-primary)] aria-invalid:ring-2 aria-invalid:ring-red-600';
const LABEL = 'block mb-2 text-sm font-semibold text-[var(--color-primary)]';

const problemWith = (email, password) => {
  if (!email) return ['email', 'Enter your email address.'];
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return ['email', 'Check your email address. It should look like name@shop.com.'];
  if (!password) return ['password', 'Enter your password.'];
  return null;
};

export default function LoginPage() {
  usePageMeta('Log in to Scaleezy', 'Log in to Scaleezy with your email and password.');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isShown, setIsShown] = useState(false);
  const [problem, setProblem] = useState({});
  const [shops, setShops] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const form = useRef(null);

  // A private window that blocks our cookie can only log in on the app's own page
  useEffect(() => {
    let isHere = true;
    cookieIsBlocked().then(blocked => { if (blocked && isHere) window.location.replace(appSignInPage); });
    return () => { isHere = false; };
  }, []);

  // Back from the app shows this page as it was left, so the button must work again
  useEffect(() => {
    const wake = (e) => { if (e.persisted) { setIsBusy(false); setPassword(''); } };
    window.addEventListener('pageshow', wake);
    return () => window.removeEventListener('pageshow', wake);
  }, []);

  const show = (field, message) => {
    setProblem({ field, message });
    form.current?.elements.namedItem(field)?.focus();
  };

  const logIn = async (clientId) => {
    if (isBusy) return;
    setProblem({});
    setIsBusy(true);
    try {
      const { shops: found } = await signIn({ email: email.trim(), password, clientId });
      if (!found) return; // on the way to the app: the button stays busy
      setShops(found);
    } catch (err) {
      setProblem({ message: err.message });
    }
    setIsBusy(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const wrong = problemWith(email.trim(), password);
    if (wrong) show(...wrong);
    else logIn();
  };

  const field = (name) => ({
    id: name,
    name,
    'aria-invalid': problem.field === name || undefined,
    'aria-describedby': problem.message ? 'login-problem' : undefined
  });

  const said = <p id="login-problem" role="alert" className="text-sm font-medium text-red-700 empty:hidden">{problem.message}</p>;

  return (
    <main className="relative isolate min-h-dvh pt-18 sm:pt-20 grid sm:place-items-center bg-white sm:bg-[var(--color-soft-cream)] text-[var(--color-charcoal)]">
      <BrandPatternAtelier opacity={0.12} size={420} className="-z-10 max-sm:hidden" />

      <div className="relative z-10 w-full sm:max-w-md sm:my-12 px-5 pt-10 pb-12 sm:p-10 sm:rounded-3xl sm:bg-white sm:shadow-[0_20px_60px_-20px_rgba(28,66,29,0.25)]">
        <h1 className="mb-8 font-serif italic text-4xl sm:text-5xl text-[var(--color-primary)]">{shops ? 'Choose your shop' : 'Log in'}</h1>

        {shops ? (
          <div className="grid gap-3">
            {shops.map(shop => (
              <button
                key={shop.clientId}
                type="button"
                disabled={isBusy}
                onClick={() => logIn(shop.clientId)}
                className="min-h-14 px-4 rounded-xl bg-[var(--color-soft-cream)] text-left font-semibold text-[var(--color-primary)] cursor-pointer transition-colors hover:bg-[#E3EBD8] disabled:opacity-60"
              >
                {shop.businessName || 'Your shop'}
              </button>
            ))}
            {said}
          </div>
        ) : (
          <form ref={form} onSubmit={handleSubmit} noValidate className="grid gap-5">
            <div>
              <label htmlFor="email" className={LABEL}>Email</label>
              <input
                {...field('email')}
                type="email"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={email}
                onChange={(e) => { setEmail(e.target.value); setProblem({}); }}
                className={FIELD}
              />
            </div>

            <div>
              <label htmlFor="password" className={LABEL}>Password</label>
              <div className="relative">
                <input
                  {...field('password')}
                  type={isShown ? 'text' : 'password'}
                  autoComplete="current-password"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setProblem({}); }}
                  className={`${FIELD} pr-18`}
                />
                <button
                  type="button"
                  aria-label={isShown ? 'Hide password' : 'Show password'}
                  onClick={() => setIsShown(!isShown)}
                  className="absolute inset-y-0 right-0 px-4 text-sm font-semibold text-[var(--color-primary)] cursor-pointer hover:underline underline-offset-4"
                >
                  {isShown ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {said}

            <button
              type="submit"
              disabled={isBusy}
              className="h-13 rounded-xl bg-[var(--color-primary)] text-base font-bold text-white cursor-pointer transition-colors hover:bg-black disabled:opacity-70 disabled:cursor-default"
            >
              {isBusy ? 'Logging in…' : 'Log in'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
