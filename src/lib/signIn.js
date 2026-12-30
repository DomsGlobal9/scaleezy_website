// Signs people in with their ScaleEzy login (the one Inventory and CRM share) and takes them to their apps.
// The website keeps nothing: the sign-in server sets the cookie and the password goes nowhere else.
const APP = import.meta.env.VITE_APP_URL || 'https://inventory.scaleezy.com';
const API = import.meta.env.VITE_SIGN_IN_API || 'https://inventory-api.domsglobal.co/api/v1';

// Safari, every iPhone browser and Brave refuse cookies from another site, so there the call goes through
// the app's own scaleezy.com address. The app picks its way by the same rule, and so finds the same cookie.
const usesAppAddress = () => /^Apple/i.test(navigator.vendor || '') || 'brave' in navigator;
const server = () => (usesAppAddress() ? `${APP}/api/v1` : API);

/**
 * A private window can block the cookie without saying so. Asked when the page opens: the server sets a test
 * cookie and is asked whether it came back. True only when it is certain; a server out of reach says nothing.
 */
export async function cookieIsBlocked() {
  if (usesAppAddress()) return false;
  const kept = async () => {
    const res = await fetch(`${API}/auth/cookie-check`, { credentials: 'include', cache: 'no-store', signal: AbortSignal.timeout(6000) });
    return res.ok ? (await res.json()).kept === true : null;
  };
  try {
    return !(await kept()) && (await kept()) === false;
  } catch {
    return false;
  }
}

export const appSignInPage = `${APP}/login`;

const UNREACHABLE = 'We could not reach ScaleEzy just now. Check your internet connection and try again.';
async function post(path, body) {
  try {
    const res = await fetch(`${server()}${path}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000)
    });
    return { res, reply: await res.json() };
  } catch {
    throw new Error(UNREACHABLE);
  }
}
/** Below 500 the server's sentence is written for people. */
const refusal = ({ res, reply }, otherwise) => new Error((res.status < 500 && reply.message) || otherwise);

/** Resolves to { shops } when the email is used in more than one shop, otherwise moves on to the apps. */
export async function signIn({ email, password, clientId }) {
  const answer = await post('/auth/login', { email, password, clientId });
  if (answer.reply.requiresWorkspaceSelection) return { shops: answer.reply.workspaces };
  if (!answer.res.ok || !answer.reply.success) throw refusal(answer, 'We could not log you in just now. Please try again in a minute.');
  window.location.assign(`${APP}/apps`);
  return {};
}

/** Asks for a link by email. The server answers the same whether or not the email has a login. */
export async function askForReset(email) {
  const answer = await post('/auth/forgot-password', { email });
  if (!answer.res.ok) throw refusal(answer, 'We could not send the link just now. Please try again in a minute.');
}

export async function saveNewPassword(token, password) {
  const answer = await post('/auth/reset-password', { token, password });
  if (answer.res.status === 410) throw Object.assign(new Error('This link has ended.'), { linkEnded: true });
  if (!answer.res.ok) throw refusal(answer, 'We could not save it just now. Please try again in a minute.');
}
