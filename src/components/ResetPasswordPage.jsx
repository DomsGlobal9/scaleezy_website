import React, { useEffect, useRef, useState } from 'react';
import { saveNewPassword } from '../lib/signIn';
import { GoTo, PasswordField, Problem, SCENES, Submit, TextLink, Title, useScene } from './login/parts';
import usePageMeta from './usePageMeta';

/** Opened from the email. The secret is after the #, which browsers never send to a server, and leaves the address at once. */
export default function ResetPasswordPage() {
  usePageMeta('Choose a new password', 'Choose a new password for your Scaleezy login.');
  const [token] = useState(() => window.location.hash.slice(1));
  const [password, setPassword] = useState('');
  const [problem, setProblem] = useState('');
  const [state, setState] = useState(token ? 'choose' : 'ended');
  const form = useRef(null);
  useScene(state === 'ended' ? SCENES.key : state === 'saved' ? SCENES.shop : SCENES.lock);
  useEffect(() => { window.history.replaceState(window.history.state, '', window.location.pathname); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (state === 'saving') return;
    if (password.length < 8) {
      setProblem('Use at least 8 characters.');
      form.current.elements.namedItem('password').focus();
      return;
    }
    setState('saving');
    try {
      await saveNewPassword(token, password);
      setState('saved');
    } catch (err) {
      if (err.linkEnded) return setState('ended');
      setProblem(err.message);
      setState('choose');
    }
  };

  if (state === 'ended') return (
    <div key="ended" className="login-in grid">
      <Title more="Each link works once, for 30 minutes. Ask for a new one and use the latest email.">This link has ended</Title>
      <GoTo to="/forgot-password">Send me a new link</GoTo>
      <p className="mt-5 text-sm"><TextLink to="/login">Back to log in</TextLink></p>
    </div>
  );

  if (state === 'saved') return (
    <div key="saved" className="login-in grid" role="status">
      <Title more="Use it from now on in Inventory and CRM. Every other phone and computer has been signed out.">Your new password is saved</Title>
      <GoTo to="/login">Log in</GoTo>
    </div>
  );

  return (
    <div className="login-in">
      <Title>Choose a new password</Title>
      <form ref={form} onSubmit={handleSubmit} noValidate className="grid gap-5">
        <PasswordField label="New password" autoComplete="new-password" value={password} isWrong={!!problem} onChange={(v) => { setPassword(v); setProblem(''); }}>
          <p className="mt-2 text-sm leading-relaxed text-gray-700">At least 8 characters. Your shop owner can see it, so do not use one from your bank or email.</p>
        </PasswordField>
        <Problem>{problem}</Problem>
        <Submit isBusy={state === 'saving'}>{state === 'saving' ? 'Saving…' : 'Save password'}</Submit>
      </form>
      <p className="mt-5 text-sm text-gray-700">This does not change your POS password.</p>
    </div>
  );
}
