import sendLeadEmail from './_lead-email.js';

// The Boutique server keeps every access request: it shows them in the console and emails the requester
const BOUTIQUE_REQUEST_URL = process.env.BOUTIQUE_REQUEST_URL || 'https://scaleezy-boutique.domsglobal.co/demo-request/';

export const config = { maxDuration: 30 };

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

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  const body = req.body || {};
  const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
  const lead = {
    fullName: text(body.fullName, 100),
    brandName: text(body.brandName, 100),
    email: text(body.email, 254).toLowerCase(),
    phone: text(body.phone, 40),
    address: text(body.address, 500),
    interestedModule: text(body.interestedModule, 120) || 'Complete Scaleezy Platform',
    notes: text(body.notes, 1500),
    source: text(body.source, 40) || 'request_access'
  };
  if (!lead.fullName || !lead.brandName || !lead.phone || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) {
    return res.status(400).json({ error: 'Some required details are missing.' });
  }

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
