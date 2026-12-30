import React, { useState, useEffect, useId, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { COUNTRY_CODES, normalizeSearch } from '../data/countryCodes';
import { tooLong } from '../lib/requestLimits';
import { submitDemoRequest } from '../lib/supabase';

const FULL_PLATFORM = 'Complete Scaleezy Platform';

const MODULES_LIST = [
  FULL_PLATFORM,
  'Inventory',
  'CRM',
  'Boutique',
  'POS',
  'Tryon2buy',
  'Marketing',
  'Analytics',
  'Billing Desk',
  'Logistics'
];

// What the buttons say. The team still receives the plain name from the list above
const CHIP_WORDS = {
  [FULL_PLATFORM]: 'Everything',
  POS: 'POS (shop counter)',
  'Billing Desk': 'Billing Desk (quotes, invoices)'
};

// Digits only, without a repeated country code or leading zero: "+91 098765 43210" becomes "9876543210"
const localNumber = (phone, countryCode) => {
  let digits = phone.replace(/\D/g, '');
  const code = countryCode.replace(/\D/g, '');
  if (/^\s*(\+|00)/.test(phone)) digits = digits.replace(/^00/, '').replace(new RegExp(`^${code}`), '');
  if (code !== '91') return digits;
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  return digits.replace(/^0+/, '');
};

const CARD = 'rounded-3xl bg-white p-5 sm:p-8 text-left shadow-[0_20px_60px_-20px_rgba(28,66,29,0.3)]';
const GROUP = 'mb-3 text-lg font-bold tracking-tight text-[var(--color-primary)]';
// 16px text: on a smaller one an iPhone zooms the whole page in
const BOX = 'block w-full h-12 px-4 rounded-xl bg-[var(--color-soft-cream)] text-base text-[var(--color-charcoal)] placeholder:text-gray-500 outline-none ring-inset transition-shadow focus:ring-2 focus:ring-[var(--color-primary)] aria-invalid:ring-2 aria-invalid:ring-red-600';

export default function BookingFormCard({
  defaultModule = 'Complete Scaleezy Platform',
  source = 'request_access',
  className = ''
}) {
  const [searchParams] = useSearchParams();

  const resolveModuleName = (param) => {
    if (!param) return defaultModule || 'Complete Scaleezy Platform';
    const clean = param.toString().toLowerCase().trim();
    if (clean.includes('inventory')) return 'Inventory';
    if (clean.includes('crm') || clean.includes('customer')) return 'CRM';
    if (clean.includes('pos')) return 'POS';
    if (clean.includes('boutique')) return 'Boutique';
    if (clean.includes('billing') || clean.includes('finance')) return 'Billing Desk';
    if (clean.includes('tryon') || clean.includes('try-on') || clean.includes('virtual')) return 'Tryon2buy';
    if (clean.includes('market')) return 'Marketing';
    if (clean.includes('analytic')) return 'Analytics';
    if (clean.includes('logistic')) return 'Logistics';
    const match = MODULES_LIST.find(m => m.toLowerCase() === clean);
    return match || defaultModule || 'Complete Scaleezy Platform';
  };

  const [formData, setFormData] = useState({
    brandName: '',
    address: '',
    firstName: '',
    lastName: '',
    email: '',
    countryCode: '+91',
    phone: '',
    interestedModules: [resolveModuleName(searchParams.get('module'))],
    notes: ''
  });

  useEffect(() => {
    const param = searchParams.get('module');
    if (param) {
      setFormData(prev => ({ ...prev, interestedModules: [resolveModuleName(param)] }));
    }
  }, [searchParams]);

  // Stored and emailed as one name, as before
  const fullName = `${formData.firstName.trim()} ${formData.lastName.trim()}`.trim();
  // Stored and emailed as one line, e.g. "Inventory, Boutique"
  const interestedModule = formData.interestedModules.join(', ');

  // One number for each filled form: sent again after a lost answer, it is still one request
  const requestId = useRef(null);

  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const uid = useId();

  // id, name and error wiring shared by every field so labels and errors are announced
  const fieldProps = (name) => {
    const hasError = Boolean(touched[name] && errors[name]);
    return {
      id: `${uid}-${name}`,
      name,
      'aria-invalid': hasError || undefined,
      'aria-describedby': hasError ? `${uid}-${name}-error` : undefined
    };
  };

  const countryCodes = COUNTRY_CODES;

  // Country code box: type a dial code, a short code (IN, GB) or a country name to narrow the list
  const [isCodeListOpen, setIsCodeListOpen] = useState(false);
  const [codeQuery, setCodeQuery] = useState('');
  const [activeCode, setActiveCode] = useState(0);

  // An exact dial code or short code comes first, so "44" gives the UK and "CH" gives Switzerland
  const findCountries = (text) => {
    const typed = text.trim();
    const isNumber = /^\+?\d*$/.test(typed);
    const query = isNumber ? `+${typed.replace('+', '')}` : normalizeSearch(typed);
    const isExact = (c) => (isNumber ? c.code === query : c.iso.toLowerCase() === query);
    const matches = countryCodes.filter(c => (isNumber ? c.code.startsWith(query) : query && ` ${c.search}`.includes(` ${query}`)));
    return [...matches.filter(isExact), ...matches.filter(c => !isExact(c))];
  };
  const matchingCountries = findCountries(codeQuery);

  const codeListRef = useRef(null);

  // Keeps the highlighted country in view inside the list, without moving the page
  useEffect(() => {
    const list = codeListRef.current;
    const option = list?.querySelector('[aria-selected="true"]');
    if (!isCodeListOpen || !option) return;
    const top = option.offsetTop;
    const bottom = top + option.offsetHeight;
    if (top < list.scrollTop + 4) list.scrollTop = top - 4;
    else if (bottom > list.scrollTop + list.clientHeight - 4) list.scrollTop = bottom - list.clientHeight + 4;
  }, [isCodeListOpen, activeCode, codeQuery]);

  const setCountryCode = (code) => setFormData(prev => ({ ...prev, countryCode: code }));

  const openCodeList = () => {
    if (isCodeListOpen) return;
    setCodeQuery('');
    setActiveCode(Math.max(0, countryCodes.findIndex(c => c.code === formData.countryCode)));
    setIsCodeListOpen(true);
  };

  const pickCountry = (country) => {
    setCountryCode(country.code);
    setCodeQuery('');
    setIsCodeListOpen(false);
    document.getElementById(`${uid}-phone`)?.focus();
  };

  const handleCodeChange = (e) => {
    const text = e.target.value;
    // Browser autofill writes here without opening the list
    if (document.activeElement !== e.target) {
      const filled = countryCodes.find(c => c.code === `+${text.replace(/\D/g, '')}`);
      if (filled) setCountryCode(filled.code);
      return;
    }
    setCodeQuery(text);
    setActiveCode(0);
    setIsCodeListOpen(true);
  };

  // Leaving the box keeps what was typed when it can only mean one code, otherwise the previous code stays
  const handleCodeBlur = () => {
    if (codeQuery.trim()) {
      const codes = new Set(matchingCountries.map(c => c.code));
      const isExactCode = matchingCountries[0]?.code === `+${codeQuery.trim().replace('+', '')}`;
      if (codes.size === 1 || isExactCode) setCountryCode(matchingCountries[0].code);
    }
    setCodeQuery('');
    setIsCodeListOpen(false);
  };

  const handleCodeKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isCodeListOpen) return openCodeList();
      const count = matchingCountries.length;
      if (count) setActiveCode(i => (i + (e.key === 'ArrowDown' ? 1 : count - 1)) % count);
    } else if (e.key === 'Enter' && isCodeListOpen) {
      e.preventDefault();
      if (matchingCountries[activeCode]) pickCountry(matchingCountries[activeCode]);
    } else if (e.key === 'Escape' && isCodeListOpen) {
      e.preventDefault();
      setCodeQuery('');
      setIsCodeListOpen(false);
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.brandName.trim()) newErrors.brandName = 'Company name is required';
    if (!formData.address.trim()) newErrors.address = 'Company address is required';
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Mobile number is required';
    } else {
      const digits = localNumber(formData.phone, formData.countryCode);
      if (/[^\d\s()+.-]/.test(formData.phone) || digits.length < 6 || digits.length > 14) {
        newErrors.phone = 'Please enter a valid mobile number';
      } else if (formData.countryCode === '+91' && !/^[6-9]\d{9}$/.test(digits)) {
        newErrors.phone = 'Enter a 10-digit mobile number';
      }
    }
    if (formData.interestedModules.length === 0) newErrors.interestedModule = 'Select at least one module';
    const { fullName: longName, ...long } = tooLong({ ...formData, fullName, phone: '' });
    if (longName) long.firstName = longName;
    return { ...long, ...newErrors };
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (touched[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // The complete platform stands for every module: choosing one module replaces it, and choosing them all selects it
  const toggleModule = (mod) => {
    setFormData(prev => {
      const wasFull = prev.interestedModules.includes(FULL_PLATFORM);
      if (mod === FULL_PLATFORM) return { ...prev, interestedModules: wasFull ? [] : [FULL_PLATFORM] };
      const singles = MODULES_LIST.filter(m => m !== FULL_PLATFORM);
      const picked = wasFull ? [] : prev.interestedModules;
      const next = singles.filter(m => picked.includes(m) !== (m === mod));
      return { ...prev, interestedModules: next.length === singles.length ? [FULL_PLATFORM] : next };
    });
    setErrors(prev => ({ ...prev, interestedModule: '' }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    setErrors(prev => ({ ...prev, [name]: validate()[name] || '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({
      brandName: true,
      address: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      interestedModule: true,
      notes: true
    });

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstInvalid = ['brandName', 'address', 'firstName', 'lastName', 'email', 'phone', 'interestedModule', 'notes'].find(name => validationErrors[name]);
      e.currentTarget.querySelector(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      const phone = localNumber(formData.phone, formData.countryCode);
      requestId.current ??= crypto.randomUUID?.();
      await submitDemoRequest({ ...formData, phone, fullName, interestedModule, requestId: requestId.current }, source);
      setIsSubmitted(true);
    } catch (err) {
      console.error('Access request not sent:', err);
      setErrors(err.fields || { general: "We couldn't send your request just now. Please try again in a few minutes." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    requestId.current = null;
    setFormData({
      brandName: '',
      address: '',
      firstName: '',
      lastName: '',
      email: '',
      countryCode: '+91',
      phone: '',
      interestedModules: [defaultModule],
      notes: ''
    });
    setTouched({});
    setErrors({});
    setIsSubmitted(false);
  };

  const setBox = (name) => ({
    ...fieldProps(name),
    value: formData[name],
    onChange: handleChange,
    onBlur: handleBlur
  });

  const errorOf = (name) => touched[name] && errors[name] && (
    <p id={`${uid}-${name}-error`} className="mt-1.5 text-sm font-medium text-red-700">{errors[name]}</p>
  );

  const labelFor = (name, text) => (
    <label htmlFor={`${uid}-${name}`} className="block mb-1.5 text-sm font-semibold text-[var(--color-primary)]">{text}</label>
  );

  if (isSubmitted) {
    return (
      <div role="status" className={`${CARD} ${className}`}>
        <h3 className="font-serif italic text-3xl sm:text-4xl text-[var(--color-primary)]">Access request received</h3>
        <p className="mt-4 text-base text-gray-700 leading-relaxed">
          Thank you, {formData.firstName.trim()}. We will contact you within one working day at{' '}
          <span className="font-semibold text-[var(--color-primary)] break-words">{formData.email.trim()}</span> or{' '}
          <span className="font-semibold text-[var(--color-primary)] whitespace-nowrap">{formData.countryCode} {localNumber(formData.phone, formData.countryCode)}</span>.
        </p>
        <button type="button" onClick={handleReset} className="mt-6 py-2 text-sm font-semibold text-[var(--color-primary)] underline underline-offset-4 cursor-pointer">
          Send another request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-label="Request access" className={`${CARD} ${className}`}>
      <fieldset>
        <legend className={GROUP}>Your store</legend>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            {labelFor('brandName', 'Store or company name')}
            <input type="text" autoComplete="organization" {...setBox('brandName')} className={BOX} />
            {errorOf('brandName')}
          </div>
          <div>
            {labelFor('address', 'Address')}
            <input type="text" autoComplete="street-address" {...setBox('address')} className={BOX} />
            {errorOf('address')}
          </div>
        </div>
      </fieldset>

      <fieldset className="mt-7">
        <legend className={GROUP}>How we reach you</legend>
        <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-4">
          <div>
            {labelFor('firstName', 'First name')}
            <input type="text" autoComplete="given-name" {...setBox('firstName')} className={BOX} />
            {errorOf('firstName')}
          </div>
          <div>
            {labelFor('lastName', 'Last name')}
            <input type="text" autoComplete="family-name" {...setBox('lastName')} className={BOX} />
            {errorOf('lastName')}
          </div>
          <div className="max-sm:col-span-2">
            {labelFor('email', 'Email')}
            <input type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} {...setBox('email')} className={BOX} />
            {errorOf('email')}
          </div>
          <div className="max-sm:col-span-2">
            {labelFor('phone', 'Mobile number')}
            <div className="flex gap-2">
              {/* Closed it shows only the dial code; open it widens over the phone box so there is room to type */}
              <div className={`relative h-12 shrink-0 ${formData.countryCode.length > 4 ? 'w-22' : 'w-19'}`}>
                <div className={`absolute left-0 top-0 ${isCodeListOpen ? 'w-60 z-30' : 'w-full'}`}>
                  <input
                    type="text"
                    name="countryCode"
                    role="combobox"
                    aria-label="Country code"
                    aria-autocomplete="list"
                    aria-expanded={isCodeListOpen}
                    aria-controls={`${uid}-code-list`}
                    aria-activedescendant={isCodeListOpen && matchingCountries[activeCode] ? `${uid}-code-${activeCode}` : undefined}
                    autoComplete={isCodeListOpen ? 'off' : 'tel-country-code'}
                    value={isCodeListOpen ? codeQuery : formData.countryCode}
                    placeholder="Code or country"
                    spellCheck={false}
                    onFocus={openCodeList}
                    onClick={openCodeList}
                    onChange={handleCodeChange}
                    onBlur={handleCodeBlur}
                    onKeyDown={handleCodeKeyDown}
                    className={`${BOX} pl-3 pr-6 ${isCodeListOpen ? 'cursor-text' : 'cursor-pointer'}`}
                  />
                  <ChevronDown size={14} aria-hidden="true" className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--color-primary)] pointer-events-none" />
                  <ul
                    ref={codeListRef}
                    id={`${uid}-code-list`}
                    role="listbox"
                    aria-label="Country codes"
                    hidden={!isCodeListOpen}
                    onMouseDown={(e) => e.preventDefault()}
                    className="absolute inset-x-0 top-full mt-1 p-1 max-h-60 overflow-y-auto overscroll-contain rounded-xl bg-white shadow-[0_12px_40px_-8px_rgba(28,66,29,0.35)] text-sm text-[var(--color-charcoal)]"
                  >
                    {matchingCountries.map((c, i) => (
                      <li
                        key={c.iso}
                        id={`${uid}-code-${i}`}
                        role="option"
                        aria-selected={i === activeCode}
                        onClick={() => pickCountry(c)}
                        className={`px-3 py-1 min-h-11 lg:min-h-9 flex items-center justify-between gap-2 rounded-lg cursor-pointer ${i === activeCode ? 'bg-[#E3EBD8] font-semibold' : 'hover:bg-[var(--color-soft-cream)]'}`}
                      >
                        <span>{c.name}</span>
                        <span className="shrink-0">{c.code}</span>
                      </li>
                    ))}
                    {matchingCountries.length === 0 && (
                      <li role="presentation" className="px-3 h-11 flex items-center text-gray-600">No match found</li>
                    )}
                  </ul>
                </div>
              </div>
              <input type="tel" autoComplete="tel-national" {...setBox('phone')} className={BOX} />
            </div>
            {errorOf('phone')}
          </div>
        </div>
      </fieldset>

      <fieldset className="mt-7" aria-describedby={errors.interestedModule ? `${uid}-interestedModule-error` : undefined}>
        <legend className={GROUP}>What would you like to use?</legend>
        <div className="flex flex-wrap gap-2">
          {MODULES_LIST.map(mod => (
            <label
              key={mod}
              className="relative inline-flex items-center h-11 px-4 rounded-xl bg-[var(--color-soft-cream)] text-sm font-semibold text-[var(--color-primary)] cursor-pointer select-none transition-colors hover:bg-[#E3EBD8] has-checked:bg-[var(--color-primary)] has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[var(--color-primary)]"
            >
              <input
                type="checkbox"
                name="interestedModule"
                checked={formData.interestedModules.includes(mod)}
                onChange={() => toggleModule(mod)}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              {CHIP_WORDS[mod] || mod}
            </label>
          ))}
        </div>
        {errorOf('interestedModule')}

        <div className="mt-5">
          {labelFor('notes', <>Anything we should know? <span className="font-normal text-gray-600">Optional</span></>)}
          <textarea rows={2} {...setBox('notes')} className={`${BOX} h-auto min-h-20 py-3 resize-y`} />
          {errorOf('notes')}
        </div>
      </fieldset>

      {errors.general && <p role="alert" className="mt-5 text-sm font-medium text-red-700">{errors.general}</p>}

      {/* The box being typed in keeps its place while this is pressed: its message would push the button away from the finger */}
      <button
        type="submit"
        disabled={isSubmitting}
        onMouseDown={(e) => e.preventDefault()}
        className="mt-6 w-full h-13 rounded-xl bg-[var(--color-primary)] text-base font-bold text-white cursor-pointer transition-colors hover:bg-black disabled:opacity-70 disabled:cursor-default"
      >
        {isSubmitting ? 'Sending…' : 'Request access'}
      </button>
    </form>
  );
}
