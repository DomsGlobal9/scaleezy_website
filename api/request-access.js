import { randomUUID } from 'node:crypto';
import { REQUEST_LIMITS, tooLong } from '../src/lib/requestLimits.js';
import { leadsKey, saveInLeads } from './_inventory-leads.js';
import sendLeadEmail from './_lead-email.js';

// The Boutique server keeps the requests for Boutique: it shows them in its console and emails the requester
const BOUTIQUE_REQUEST_URL = process.env.BOUTIQUE_REQUEST_URL || 'https://scaleezy-boutique.domsglobal.co/demo-request/';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const config = { maxDuration: 45 };

async function saveInBoutique(lead) {
  try {
    const res = await fetch(BOUTIQUE_REQUEST_URL, {
      method: 'POST',
      body: new URLSearchParams({
        name: lead.fullName,
        boutique: lead.brandName,
        email: lead.email,
        phone: lead.phone,
        address: lead.address,
        source: 'website',
        // Boutique keeps ten digits only, so the full number is written here as well
        problem: [`Modules: ${lead.interestedModule}`, `Phone: ${lead.phone}`, lead.notes && `Notes: ${lead.notes}`]
          .filter(Boolean).join('\n').slice(0, 2000)
      }),
      signal: AbortSignal.timeout(12000)
    });
    if (res.ok) return { saved: true };
    const reply = await res.json().catch(() => ({}));
    console.error('Boutique did not take the request:', res.status, Object.keys(reply.errors || {}));
    return { saved: false, errors: reply.errors || {} };
  } catch (error) {
    console.error('Boutique could not be reached:', error.message);
    return { saved: false, errors: {} };
  }
}

/** Every request goes to Inventory's Leads. One that names Boutique also goes to the Boutique app, as before. */
async function toLeads(req, res, lead) {
  const { saved, errors } = await saveInLeads(lead, { ip: req.headers['x-real-ip'] || null, userAgent: req.headers['user-agent'] || null });
  if (errors) return res.status(400).json({ errors });

  const notes = saved ? [] : ['NOT in Leads. Please add this request by hand.'];
  const isForBoutique = lead.interestedModule.split(', ').includes('Boutique');
  const isInBoutique = isForBoutique && (await saveInBoutique(lead)).saved;
  if (isForBoutique && !isInBoutique) notes.push('The Boutique app did not take it (perhaps it knows this email already).');

  const isEmailed = await sendLeadEmail(lead, notes.join(' '));
  // Kept in one place is enough for the person
  if (saved || isInBoutique || isEmailed) return res.status(200).json({ success: true });
  return res.status(502).json({ error: 'The request could not be delivered.' });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  const body = req.body || {};
  // One character more than allowed is kept, so that too long is noticed below and never cut in silence
  const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max + 1) : '');
  const lead = {
    fullName: text(body.fullName, REQUEST_LIMITS.fullName),
    brandName: text(body.brandName, REQUEST_LIMITS.brandName),
    email: text(body.email, REQUEST_LIMITS.email).toLowerCase(),
    phone: text(body.phone, REQUEST_LIMITS.phone),
    address: text(body.address, REQUEST_LIMITS.address),
    interestedModule: text(body.interestedModule, 120) || 'Complete Scaleezy Platform',
    notes: text(body.notes, REQUEST_LIMITS.notes),
    source: text(body.source, 40) || 'request_access',
    // One number for each filled form, so that a form sent twice is one request
    requestId: UUID.test(body.requestId) ? body.requestId : randomUUID()
  };
  if (!lead.fullName || !lead.brandName || !lead.phone || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) {
    return res.status(400).json({ error: 'Some required details are missing.' });
  }
  const { fullName, ...long } = tooLong(lead);
  if (fullName) long.firstName = fullName;
  if (Object.keys(long).length) return res.status(400).json({ errors: long });

  if (leadsKey()) return toLeads(req, res, lead);

  const { saved, errors } = await saveInBoutique(lead);
  if (saved) {
    await sendLeadEmail(lead);
    return res.status(200).json({ success: true });
  }

  // This email already has a workspace or an open request. Tell the person, and tell the team too.
  const fields = Object.keys(errors);
  if (fields.length === 1 && fields[0] === 'email') {
    const message = [].concat(errors.email).join(' ');
    await sendLeadEmail(lead, `Already known to Boutique, not saved again: ${message}`);
    return res.status(400).json({ errors: { email: message } });
  }

  // Boutique could not store it (a number from abroad, its hourly limit, a restart): the team gets it by email
  if (await sendLeadEmail(lead, 'NOT in the Boutique console. Please add this request by hand.')) {
    return res.status(200).json({ success: true });
  }
  return res.status(502).json({ error: 'The request could not be delivered.' });
}
