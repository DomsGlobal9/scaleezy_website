// The longest each answer on the access request form may be: Inventory's Leads refuse anything longer.
// Used by the form and by our server (api/request-access.js), so both say the same.
export const REQUEST_LIMITS = { brandName: 120, fullName: 120, email: 200, phone: 20, address: 500, notes: 1000 };

const NAMES = { brandName: 'Company name', fullName: 'Name', email: 'Email address', phone: 'Mobile number', address: 'Address', notes: 'Note' };

/** What is too long, field by field, in words for the person filling the form. Nothing is cut without telling them. */
export function tooLong(answers) {
  return Object.fromEntries(Object.entries(REQUEST_LIMITS)
    .filter(([field, most]) => (answers[field] ?? '').trim().length > most)
    .map(([field, most]) => [field, `${NAMES[field]} is too long. Please use up to ${most} characters`]));
}
