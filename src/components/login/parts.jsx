import React, { useEffect, useLayoutEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';

const FIELD = 'block w-full h-13 px-4 rounded-xl bg-[var(--color-soft-cream)] text-base text-[var(--color-charcoal)] outline-none ring-1 ring-inset ring-[#C5D9A6] transition-shadow focus:ring-2 focus:ring-[var(--color-primary)] aria-invalid:ring-2 aria-invalid:ring-red-600';
const LABEL = 'block mb-2 text-sm font-semibold text-[var(--color-primary)]';

/** Which scene of the film plays beside this page: shop, key, letter or lock. */
export function useScene(scene) {
  const { setScene } = useOutletContext();
  useLayoutEffect(() => { setScene(scene); }, [scene, setScene]);
}

export const emailProblem = (email) => {
  if (!email) return 'Enter your email address.';
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? null : 'Check your email address. It should look like name@shop.com.';
};

export const Title = ({ children, more }) => (
  <header className="login-top">
    <h1>{children}</h1>
    {more && <p>{more}</p>}
  </header>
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
          className="absolute inset-y-1 right-1 px-3.5 rounded-lg text-sm font-semibold text-[var(--color-primary)] cursor-pointer transition-colors hover:bg-[#DDF0B8]">
          {isShown ? 'Hide' : 'Show'}
        </button>
      </div>
      {children}
    </div>
  );
}

const Arrow = () => <i aria-hidden="true"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round"><path d="M4 10H15.500M10.500 5L15.500 10L10.500 15" /></svg></i>;
export const Submit = ({ isBusy, children }) => <button type="submit" disabled={isBusy} className="login-go">{children}<Arrow /></button>;
export const GoTo = ({ to, children }) => <Link to={to} className="login-go">{children}<Arrow /></Link>;
export const TextLink = ({ to, children }) => <Link to={to} className="login-small">{children}</Link>;

/** POS and the Boutique app keep their own passwords, so nobody waits here for a link that cannot help. */
export const OtherPasswords = () => (
  <p className="mt-4 text-sm leading-relaxed text-gray-700">
    This password is for Inventory and CRM. <a href="https://pos.scaleezy.com/" className="font-semibold text-[var(--color-primary)] underline underline-offset-4">POS</a> and the Boutique app have their own: reset it on their log in page.
  </p>
);
