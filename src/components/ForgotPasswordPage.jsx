import React, { useRef, useState } from 'react';
import { askForReset } from '../lib/signIn';
import { EmailField, OtherPasswords, Problem, SCENES, Submit, TextLink, Title, emailProblem, useScene } from './login/parts';
import usePageMeta from './usePageMeta';

export default function ForgotPasswordPage() {
  usePageMeta('Forgot your password', 'Get a link by email to choose a new Scaleezy password.');
  const [email, setEmail] = useState('');
  const [problem, setProblem] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const form = useRef(null);
  useScene(isSent ? SCENES.letter : SCENES.key);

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

  // The same words for every email, so nobody can find out here who has a login
  if (isSent) return (
    <div key="sent" className="login-in" role="status">
      <Title more={<>If <b className="break-words">{email.trim()}</b> has a Scaleezy login, a link is on its way. It works once, for 30 minutes.</>}>Check your email</Title>
      <p className="mb-5 text-sm leading-relaxed text-gray-700">Nothing after a few minutes? Look in your spam folder, or ask your shop owner to set a new password for you.</p>
      <p className="flex flex-wrap justify-between gap-x-6 text-sm">
        <TextLink to="/login">Back to log in</TextLink>
        <button type="button" onClick={() => setIsSent(false)} className="py-2 font-semibold text-[var(--color-primary)] underline underline-offset-4 cursor-pointer">Use another email</button>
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
      <OtherPasswords />
      <p className="mt-3 text-sm"><TextLink to="/login">Back to log in</TextLink></p>
    </div>
  );
}
