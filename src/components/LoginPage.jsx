import React, { useEffect, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { appSignInPage, cookieIsBlocked, signIn } from '../lib/signIn';
import { EmailField, PasswordField, Problem, SCENES, Submit, TextLink, Title, emailProblem, useScene } from './login/parts';
import usePageMeta from './usePageMeta';

export default function LoginPage() {
  usePageMeta('Log in to Scaleezy', 'Log in to Scaleezy with your email and password.');
  useScene(SCENES.shop);
  const { setIsLeaving } = useOutletContext();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    const wake = (e) => { if (e.persisted) { setIsBusy(false); setIsLeaving(false); setPassword(''); } };
    window.addEventListener('pageshow', wake);
    return () => window.removeEventListener('pageshow', wake);
  }, [setIsLeaving]);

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
      if (!found) { setIsLeaving(true); return; } // on the way to the app: the button stays busy
      setShops(found);
    } catch (err) {
      setProblem({ message: err.message });
    }
    setIsBusy(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const wrongEmail = emailProblem(email.trim());
    if (wrongEmail) show('email', wrongEmail);
    else if (!password) show('password', 'Enter your password.');
    else logIn();
  };

  if (shops) return (
    <div className="login-in">
      <Title more="This email is used in more than one shop.">Choose your shop</Title>
      <div className="grid gap-3">
        {shops.map(shop => (
          <button
            key={shop.clientId}
            type="button"
            disabled={isBusy}
            onClick={() => logIn(shop.clientId)}
            className="min-h-14 px-4 rounded-xl bg-[var(--color-soft-cream)] text-left font-semibold text-[var(--color-primary)] cursor-pointer transition-colors ring-1 ring-inset ring-[#D9D2B8] hover:bg-[#F1F6E4] disabled:opacity-60"
          >
            {shop.businessName || 'Your shop'}
          </button>
        ))}
        <Problem>{problem.message}</Problem>
      </div>
    </div>
  );

  return (
    <div className="login-in">
      <Title more="Log in to your shop.">Welcome back</Title>
      <form ref={form} onSubmit={handleSubmit} noValidate className="grid gap-5">
        <EmailField value={email} isWrong={problem.field === 'email'} onChange={(v) => { setEmail(v); setProblem({}); }} />
        <PasswordField value={password} isWrong={problem.field === 'password'} onChange={(v) => { setPassword(v); setProblem({}); }} />
        <Problem>{problem.message}</Problem>
        <Submit isBusy={isBusy}>{isBusy ? 'Logging in…' : 'Log in'}</Submit>
      </form>
      <p className="mt-5 flex flex-wrap justify-between gap-x-6 text-sm">
        <TextLink to="/forgot-password">Forgot password?</TextLink>
        <TextLink to="/request-access">Request access</TextLink>
      </p>
    </div>
  );
}
