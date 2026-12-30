import React, { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';

const FIELD = 'block w-full h-13 px-4 rounded-xl bg-[var(--color-soft-cream)] text-base text-[var(--color-charcoal)] outline-none ring-1 ring-inset ring-[#D9D2B8] transition-shadow focus:ring-2 focus:ring-[var(--color-primary)] aria-invalid:ring-2 aria-invalid:ring-red-600';
const LABEL = 'block mb-2 text-sm font-semibold text-[var(--color-primary)]';

export const SCENES = {
  shop: { design: 'shop', rest: 'One login for your whole shop' },
  key: { design: 'key', rest: 'It happens. We will send you a new one' },
  letter: { design: 'letter', rest: 'Look in your inbox for our letter' },
  lock: { design: 'lock', rest: 'Choose one you will remember' }
};
export function useScene(scene) {
  const { setScene } = useOutletContext();
  useEffect(() => { setScene(scene); }, [scene, setScene]);
}

export const emailProblem = (email) => {
  if (!email) return 'Enter your email address.';
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? null : 'Check your email address. It should look like name@shop.com.';
};

export const Title = ({ children, more }) => (
  <>
    <h1 className={`${more ? 'mb-3' : 'mb-7'} font-serif italic text-4xl sm:text-5xl leading-[1.05] text-[var(--color-primary)]`}>{children}</h1>
    {more && <p className="mb-6 leading-relaxed text-gray-700">{more}</p>}
  </>
);

export const Problem = ({ children }) => <p id="login-problem" role="alert" className="text-sm font-medium text-red-700 empty:hidden">{children}</p>;

const wrong = (isWrong) => ({ 'aria-invalid': isWrong || undefined, 'aria-describedby': isWrong ? 'login-problem' : undefined });

export const EmailField = ({ value, onChange, isWrong }) => (
  <div>
    <label htmlFor="email" className={LABEL}>Email</label>
    <input id="email" name="email" type="email" autoComplete="username" autoCapitalize="none" spellCheck={false}
      value={value} onChange={(e) => onChange(e.target.value)} className={FIELD} {...wrong(isWrong)} />
  </div>
);

export function PasswordField({ label = 'Password', autoComplete = 'current-password', value, onChange, isWrong, children }) {
  const [isShown, setIsShown] = useState(false);
  return (
    <div>
      <label htmlFor="password" className={LABEL}>{label}</label>
      <div className="relative">
        <input id="password" name="password" type={isShown ? 'text' : 'password'} autoComplete={autoComplete} autoCapitalize="none" spellCheck={false}
          value={value} onChange={(e) => onChange(e.target.value)} className={`${FIELD} pr-18`} {...wrong(isWrong)} />
        <button type="button" aria-label={isShown ? 'Hide password' : 'Show password'} onClick={() => setIsShown(!isShown)}
          className="absolute inset-y-0 right-0 px-4 text-sm font-semibold text-[var(--color-primary)] cursor-pointer hover:underline underline-offset-4">
          {isShown ? 'Hide' : 'Show'}
        </button>
      </div>
      {children}
    </div>
  );
}

const BUTTON = 'h-13 rounded-xl bg-[var(--color-accent)] text-base font-bold text-[#0B2410] transition-colors hover:bg-[#97C822]';
export const Submit = ({ isBusy, children }) => <button type="submit" disabled={isBusy} className={`${BUTTON} cursor-pointer disabled:opacity-70 disabled:cursor-default`}>{children}</button>;
export const GoTo = ({ to, children }) => <Link to={to} className={`${BUTTON} grid place-items-center`}>{children}</Link>;
export const TextLink = ({ to, children }) => <Link to={to} className="inline-block py-2 font-semibold text-[var(--color-primary)] underline underline-offset-4">{children}</Link>;

/** POS and the Boutique app keep their own passwords, so nobody waits here for a link that cannot help. */
export const OtherPasswords = () => (
  <p className="mt-4 text-sm leading-relaxed text-gray-700">
    This password is for Inventory and CRM. <a href="https://pos.scaleezy.com/" className="font-semibold text-[var(--color-primary)] underline underline-offset-4">POS</a> and the Boutique app have their own: reset it on their log in page.
  </p>
);
