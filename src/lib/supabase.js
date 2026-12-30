// Supabase Client & Database Service for Scaleezy Website
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://zoqqmsrlpsrwvoqocgyy.supabase.co';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_MIAzJUL3zEY8aV-Lqddjaw_W2TEe32c';

const defaultHeaders = {
  'apikey': SUPABASE_KEY,
  'Authorization': `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
  'Prefer': 'return=minimal'
};

/**
 * Sends an access request through our own server (api/request-access.js), which saves it
 * and emails the team. A thrown error may carry `fields`:
 * messages to show next to the matching boxes.
 */
export async function submitDemoRequest(formData, source = 'request_access') {
  const res = await fetch('/api/request-access', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: formData.fullName,
      brandName: formData.brandName,
      email: formData.email,
      phone: `${formData.countryCode} ${formData.phone}`,
      address: formData.address,
      interestedModule: formData.interestedModule,
      notes: formData.notes,
      requestId: formData.requestId,
      source
    })
  });
  const reply = await res.json().catch(() => ({}));
  if (res.ok && reply.success) return;

  const error = new Error(`Access request failed with status ${res.status}`);
  error.fields = reply.errors;
  throw error;
}

/**
 * Submits an email strictly to dedicated newsletter_subscribers table
 * Never falls back to tenants_demorequest so tables remain strictly separate
 * @param {string} email
 */
export async function submitNewsletter(email) {
  const cleanEmail = email.trim().toLowerCase();

  const res = await fetch(`${SUPABASE_URL}/rest/v1/newsletter_subscribers`, {
    method: 'POST',
    headers: defaultHeaders,
    body: JSON.stringify({
      email: cleanEmail,
      created_at: new Date().toISOString()
    })
  });

  // 409 Conflict means email already subscribed (unique constraint)
  if (res.status === 409) {
    return { success: true, message: 'You are already subscribed!' };
  }

  if (!res.ok) {
    const errText = await res.text();
    console.error('Newsletter submission error:', errText);
    throw new Error('Subscription failed. Please check table permissions.');
  }

  return { success: true, message: 'Thank you for subscribing!' };
}


