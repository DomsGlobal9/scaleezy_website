import React, { useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { askedBy, askForReset } from '../lib/signIn';
import { EmailField, OtherPasswords, Problem, Submit, Tag, Title, emailProblem, useScene } from './login/parts';
import usePageMeta from './usePageMeta';

export default function ForgotPasswordPage() {
  usePageMeta('Forgot your password', 'Get a link by email to choose a new Scaleezy password.');
  const asked = askedBy(useLocation().search);
  const login = `/login${asked?.search ?? ''}`; // back to where the person came from
  const [email, setEmail] = useState('');
  const [problem, setProblem] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const form = useRef(null);
  useScene(isSent ? 'letter' : 'key');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isBusy) return;
    const wrong = emailProblem(email.trim());
    setProblem(wrong || '');
    if (wrong) { form.current.elements.namedItem('email').focus(); return; }
    setIsBusy(true);
    try {
      await askForReset(email.trim());
      setIsSent(true);
    } catch (err) {
      setProblem(err.message);
    }
    setIsBusy(false);
  };

  if (isSent) return (
    <div key="sent" className="login-in" role="status">
      <Title more={<>We are sending a link to <b className="break-words">{email.trim()}</b>. It works once, for 30 minutes.</>}>Check your email</Title>
      <p className="mb-5 text-sm leading-relaxed text-gray-700">Nothing after a few minutes? Look in your spam folder, or ask your shop owner to set a new password for you.</p>
      <p className="login-tags">
        <Tag to={login}>Back to log in</Tag>
        <Tag onClick={() => setIsSent(false)}>Use another email</Tag>
      </p>
    </div>
  );

  return (
    <div className="login-in">
      <Title more="Type your email and we will send you a link to choose a new password.">Forgot password?</Title>
      <form ref={form} onSubmit={handleSubmit} noValidate className="grid gap-5">
        <EmailField value={email} isWrong={!!problem} onChange={(v) => { setEmail(v); setProblem(''); }} />
        <Problem>{problem}</Problem>
        <Submit isBusy={isBusy}>{isBusy ? 'Sending…' : 'Send me a link'}</Submit>
      </form>
      <OtherPasswords isForCrm={asked?.app === 'CRM'} />
      <p className="mt-4 login-tags"><Tag to={login}>Back to log in</Tag></p>
    </div>
  );
}
