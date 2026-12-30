import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useOutletContext } from 'react-router-dom';
import { appSignInPage, askedBy, cookieIsBlocked, signIn, signInToCrm } from '../lib/signIn';
import { BoutiqueLogin, Choice, EmailField, PasswordField, Problem, Submit, Tag, Title, emailProblem, useScene } from './login/parts';
import usePageMeta from './usePageMeta';

export default function LoginPage() {
  const asked = askedBy(useLocation().search);
  const isForCrm = asked?.app === 'CRM';
  const next = asked?.next;
  usePageMeta(asked ? `Log in to Scaleezy ${asked.app}` : 'Log in to Scaleezy', 'Log in to Scaleezy with your email and password.');
  useScene('shop');
  const { setIsLeaving } = useOutletContext();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [problem, setProblem] = useState({});
  const [shops, setShops] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const form = useRef(null);

  // A private window that blocks our cookie can only log in on the app's own page. CRM needs no cookie from here.
  useEffect(() => {
    if (isForCrm) return undefined;
    let isHere = true;
    cookieIsBlocked().then(blocked => { if (blocked && isHere) window.location.replace(appSignInPage(next)); });
    return () => { isHere = false; };
  }, [isForCrm, next]);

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
      const typed = { email: email.trim(), password, clientId };
      const { shops: found } = await (isForCrm ? signInToCrm({ ...typed, challenge: asked.challenge }) : signIn({ ...typed, next }));
      if (!found) { setIsLeaving(true); return; } // on the way to the app: the button stays busy
      setShops(found);
    } catch (err) {
      setProblem({ message: err.message, isRefused: err.status === 401 });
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
          <Choice key={shop.clientId} isBusy={isBusy} onClick={() => logIn(shop.clientId)}>{shop.businessName || 'Your shop'}</Choice>
        ))}
        <Problem>{problem.message}</Problem>
      </div>
    </div>
  );

  return (
    <div className="login-in">
      <Title more={asked ? `Log in to ${asked.app}.` : 'Log in to your shop.'}>Welcome back</Title>
      <form ref={form} onSubmit={handleSubmit} noValidate className="grid gap-5">
        <EmailField value={email} isWrong={problem.field === 'email'} onChange={(v) => { setEmail(v); setProblem({}); }} />
        <PasswordField value={password} isWrong={problem.field === 'password'} onChange={(v) => { setPassword(v); setProblem({}); }} />
        <Problem>{problem.message}</Problem>
        {problem.isRefused && !asked && <BoutiqueLogin />}
        <Submit isBusy={isBusy}>{isBusy ? 'Logging in…' : 'Log in'}</Submit>
      </form>
      <p className="mt-6 login-tags">
        <Tag to={`/forgot-password${asked?.search ?? ''}`}>Forgot password?</Tag>
        <Tag to="/request-access">Request access</Tag>
      </p>
    </div>
  );
}
