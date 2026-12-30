import { createHash, createHmac } from 'node:crypto';

// Inventory's Leads, where ScaleEzy sees every request. It takes only calls signed with our shared key.
const LEADS_URL = process.env.INVENTORY_LEADS_URL || 'https://inventory-api.domsglobal.co/api/internal/website/leads';

const EVERYTHING = 'Complete Scaleezy Platform';
const APPS = ['Inventory', 'POS', 'CRM', 'Logistics', 'Boutique'];
const SERVICES = ['Tryon2buy', 'Marketing', 'Analytics', 'Billing Desk'];

/** Until the key is set on both servers, requests go the old way, to the Boutique list. */
export const leadsKey = () => process.env.WEBSITE_LEADS_KEY?.trim() || '';

/** "Inventory, Billing Desk" as Inventory wants it: our apps by their short names, anything else as it is called. */
function wishes(interestedModule) {
  const names = interestedModule.split(',').map(name => name.trim()).filter(Boolean);
  const all = names.includes(EVERYTHING) ? [...APPS, ...SERVICES] : names;
  return {
    modules: all.filter(name => APPS.includes(name)).map(name => name.toLowerCase()),
    alsoWants: all.filter(name => !APPS.includes(name))
  };
}

// The names of the boxes: Inventory's on the left, our form's on the right
const BOXES = { companyName: 'brandName', contactName: 'firstName', email: 'email', phone: 'phone', address: 'address', message: 'notes' };

async function send(body) {
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signed = [timestamp, 'POST', new URL(LEADS_URL).pathname, createHash('sha256').update(body).digest('hex')].join('\n');
  const res = await fetch(LEADS_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Website-Timestamp': timestamp,
      'X-Website-Signature': createHmac('sha256', leadsKey()).update(signed).digest('hex')
    },
    body,
    signal: AbortSignal.timeout(7000)
  });
  return { status: res.status, reply: await res.json().catch(() => ({})) };
}

/** Resolves to { saved }, with `errors` for the boxes to correct when the person can put it right. */
export async function saveInLeads(lead, visitor) {
  const body = JSON.stringify({
    companyName: lead.brandName,
    contactName: lead.fullName,
    email: lead.email,
    phone: lead.phone,
    address: lead.address,
    message: lead.notes || null,
    source: lead.source,
    requestId: lead.requestId,
    visitorIp: visitor.ip,
    userAgent: visitor.userAgent,
    ...wishes(lead.interestedModule)
  });
  let answer;
  try {
    // No answer does not mean not saved. The same requestId again is safe: Inventory keeps one lead for it.
    answer = await send(body).catch(() => send(body));
  } catch (error) {
    console.error('Inventory could not be reached:', error.message);
    return { saved: false };
  }
  if (answer.status === 201) return { saved: true };

  console.error('Inventory did not take the request:', answer.status, Object.keys(answer.reply.errors || {}));
  if (answer.status !== 400) return { saved: false };
  const boxes = Object.entries(answer.reply.errors || {}).filter(([name]) => Object.hasOwn(BOXES, name));
  return { saved: false, errors: boxes.length ? Object.fromEntries(boxes.map(([name, words]) => [BOXES[name], words])) : undefined };
}
