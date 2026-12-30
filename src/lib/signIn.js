// Signs people in with their ScaleEzy login (the one Inventory and CRM share) and takes them to their apps.
// The website keeps nothing: the sign-in server sets the cookie and the password goes nowhere else.
const APP = import.meta.env.VITE_APP_URL || 'https://inventory.scaleezy.com';
const API = import.meta.env.VITE_SIGN_IN_API || 'https://inventory-api.domsglobal.co/api/v1';

// Safari, every iPhone browser, Brave and most private windows refuse cookies from another site. There the calls go through
// the app's own scaleezy.com address: the same site as this page, so the cookie is kept, and the app finds it there.
const OWN = `${APP}/api/v1`;
let way = /^Apple/i.test(navigator.vendor || '') || 'brave' in navigator ? OWN : API;

/** Whether the browser keeps the sign-in cookie: the server sets a test cookie and is asked whether it came back. null: not known. */
async function keepsCookie(at) {
  const ask = async () => {
    const res = await fetch(`${at}/auth/cookie-check`, { credentials: 'include', cache: 'no-store', signal: AbortSignal.timeout(6000) });
    return res.ok ? (await res.json()).kept === true : null;
  };
  try {
    return (await ask()) || (await ask());
  } catch {
    return null;
  }
}

/** Asked when the page opens, because a browser refuses without saying so. True only when no way is left. */
let asking = null;
export function cookieIsBlocked() {
  asking ??= (async () => {
    if (way === OWN || (await keepsCookie(API)) !== false) return false;
    if (!(await keepsCookie(OWN))) return true;
    way = OWN;
    return false;
  })();
  return asking;
}

/**
 * A page of the app, for somebody who comes from here. from=website tells the app never to send them back to this page:
 * it sends people here to log in, so without it they could go round and round. next is the page they wanted.
 */
const inApp = (page, next) => `${APP}${page}?${new URLSearchParams({ from: 'website', ...(next && { next }) })}`;
export const appSignInPage = (next) => inApp('/login', next);

const UNREACHABLE = 'We could not reach ScaleEzy just now. Check your internet connection and try again.';
async function post(path, body, { at = way, credentials = 'include' } = {}) {
  try {
    const res = await fetch(`${at}${path}`, {
      method: 'POST',
      credentials,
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
const refusal = ({ res, reply }, otherwise) => Object.assign(new Error((res.status < 500 && reply.message) || otherwise), { status: res.status });
const NOT_NOW = 'We could not log you in just now. Please try again in a minute.';

/** Resolves to { shops } when the email is used in more than one shop, otherwise moves on to the apps, or to the page asked for. */
export async function signIn({ email, password, clientId, next }) {
  await cookieIsBlocked(); // a quick hand: the way must be known before the password goes
  const answer = await post('/auth/login', { email, password, clientId });
  if (answer.reply.requiresWorkspaceSelection) return { shops: answer.reply.workspaces };
  if (!answer.res.ok || !answer.reply.success) throw refusal(answer, NOT_NOW);
  // In place of this page: Back must not bring the next person at a shared counter to a used log in
  window.location.replace(inApp('/apps', next));
  return {};
}

/*
 * CRM sends people here with ?app=crm&c=<43 characters> and takes them back at /open. Their password goes to CRM's own server,
 * which knows Inventory's logins and the Boutique app's. The answer is a code, good once and for a minute, and only in the tab
 * CRM sent the person from: it kept the secret that belongs to c. So nothing here is a sign-in, and no cookie is needed.
 */
export const CRM_APP = import.meta.env.VITE_CRM_URL || 'https://crm.scaleezy.com';
const CRM_API = import.meta.env.VITE_CRM_API || 'https://crm-api.domsglobal.co/api/v1';
const CODE = /^[\w-]{43}$/;

// A page inside Inventory, by its own rule (ownPath): never another website's address, and never a door again
const PAGE = /^\/(?![/\\])(?!(open|connect|login)([/?#]|$))[^\s\\]{0,498}$/;

/**
 * What the app that sent the person here sent along, or null when they came by themselves. Only for the way back: it is one
 * login for all of Scaleezy, so the page is the same for everybody. search keeps it on our other pages.
 */
export function askedBy(search) {
  const asked = new URLSearchParams(search);
  const challenge = asked.get('c') ?? '';
  if (asked.get('app') === 'crm' && CODE.test(challenge)) return { challenge, search: `?app=crm&c=${challenge}` };
  if (asked.get('app') !== 'inventory') return null;
  const next = PAGE.test(asked.get('next') ?? '') ? asked.get('next') : undefined;
  return { next, search: `?${new URLSearchParams({ app: 'inventory', ...(next && { next }) })}` };
}

/** As signIn, for somebody CRM sent here: then back to CRM. */
export async function signInToCrm({ email, password, clientId, challenge }) {
  const answer = await post('/auth/login', { email, password, clientId, handover: challenge }, { at: CRM_API, credentials: 'omit' });
  if (answer.reply.requiresWorkspaceSelection) return { shops: answer.reply.workspaces.map(({ clientId: id, name }) => ({ clientId: id, businessName: name })) };
  if (!answer.res.ok || !CODE.test(answer.reply.handover ?? '')) throw refusal(answer, NOT_NOW);
  window.location.replace(`${CRM_APP}/open#h=${answer.reply.handover}`);
  return {};
}

/** Asks for a link by email. The server says so when the email has no login. */
export async function askForReset(email) {
  const answer = await post('/auth/forgot-password', { email });
  if (!answer.res.ok) throw refusal(answer, 'We could not send the link just now. Please try again in a minute.');
}

export async function saveNewPassword(token, password) {
  const answer = await post('/auth/reset-password', { token, password });
  if (answer.res.status === 410) throw Object.assign(new Error('This link has ended.'), { linkEnded: true });
  if (!answer.res.ok) throw refusal(answer, 'We could not save it just now. Please try again in a minute.');
}
