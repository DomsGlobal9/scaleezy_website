import React, { useState, useEffect, useId, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown, Lock, X } from 'lucide-react';
import { BrandPatternAtelier } from './BrandPattern';
import { COUNTRY_CODES, normalizeSearch } from '../data/countryCodes';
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

export default function BookingFormCard({
  title = 'Request Access',
  subtitle = 'Fill in the form below to request exclusive platform access',
  showHeader = true,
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

  const modulesList = MODULES_LIST;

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
    } else if (formData.phone.trim().length < 7) {
      newErrors.phone = 'Please enter a valid mobile number';
    }
    if (formData.interestedModules.length === 0) newErrors.interestedModule = 'Select at least one module';
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (touched[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // The complete platform stands for every module: it ticks them all, and ticking them all selects it
  const isFullPlatform = formData.interestedModules.includes(FULL_PLATFORM);
  const toggleModule = (mod) => {
    setFormData(prev => {
      const wasFull = prev.interestedModules.includes(FULL_PLATFORM);
      if (mod === FULL_PLATFORM) return { ...prev, interestedModules: wasFull ? [] : [FULL_PLATFORM] };
      const singles = MODULES_LIST.filter(m => m !== FULL_PLATFORM);
      const picked = wasFull ? singles : prev.interestedModules;
      const next = singles.filter(m => picked.includes(m) !== (m === mod));
      return { ...prev, interestedModules: next.length === singles.length ? [FULL_PLATFORM] : next };
    });
    setErrors(prev => ({ ...prev, interestedModule: '' }));
  };

  const [isModuleListOpen, setIsModuleListOpen] = useState(false);
  const modulePickerRef = useRef(null);
  const moduleButtonRef = useRef(null);

  useEffect(() => {
    if (!isModuleListOpen) return;
    const closeOnOutsidePress = (e) => {
      if (!modulePickerRef.current?.contains(e.target)) setIsModuleListOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsidePress);
    return () => document.removeEventListener('pointerdown', closeOnOutsidePress);
  }, [isModuleListOpen]);

  const handleModuleKeyDown = (e) => {
    const inList = e.target.type === 'checkbox';
    if (isModuleListOpen && (e.key === 'Escape' || (e.key === 'Enter' && inList))) {
      e.preventDefault(); // Enter on a checkbox would otherwise submit the form
      setIsModuleListOpen(false);
      moduleButtonRef.current?.focus();
    }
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
      interestedModule: true
    });

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstInvalid = ['brandName', 'address', 'firstName', 'lastName', 'email', 'phone', 'interestedModule'].find(name => validationErrors[name]);
      e.currentTarget.elements.namedItem(firstInvalid)?.focus();
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      await submitDemoRequest({ ...formData, fullName, interestedModule }, source);
      setIsSubmitted(true);
    } catch (err) {
      console.error('Access request not sent:', err);
      setErrors({ general: "We couldn't send your request just now. Please try again in a few minutes." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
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

  return (
    <div className={`rounded-[28px] sm:rounded-[36px] overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.08)] border border-black/10 bg-white text-left ${className}`}>
      
      {/* Dark Card Header */}
      {showHeader && (
        <div className="bg-[#1C421D] text-white px-5 py-4 lg:py-3 text-center relative overflow-hidden">
          <BrandPatternAtelier mode="dark" opacity={0.06} size={280} />
          
          <div className="relative z-10">
            <h3 className="text-2xl font-bold tracking-tight text-white mb-1">
              {title}
            </h3>
            <p className="text-xs sm:text-sm text-gray-200 font-normal">
              {subtitle}
            </p>
          </div>

          {/* Accent hairline underline */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[var(--color-accent)] to-transparent" />
        </div>
      )}

      {/* Form Body or Confirmation State */}
      <div className="p-5 sm:px-6 lg:py-4">
        {isSubmitted ? (
          /* Success Confirmation State */
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-8 text-center"
          >
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-6 text-2xl font-bold shadow-inner">
              ✓
            </div>

            <h3 className="text-2xl sm:text-3xl font-bold text-[#14263D] tracking-tight mb-3">
              Access request received
            </h3>

            <p className="text-sm sm:text-base text-gray-700 leading-relaxed font-normal max-w-md mx-auto mb-8">
              Thank you, <span className="font-semibold text-[#14263D]">{fullName}</span>. Our team will contact you at <span className="font-semibold text-[#14263D]">{formData.email}</span> to set up your workspace access.
            </p>

            <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 mb-8 text-left text-xs sm:text-sm space-y-2.5 max-w-md mx-auto">
              <div className="flex justify-between">
                <span className="text-gray-600">Company:</span>
                <span className="font-semibold text-[#14263D]">{formData.brandName}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-600">Address:</span>
                <span className="font-semibold text-[#14263D] text-right break-words min-w-0">{formData.address}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Name:</span>
                <span className="font-semibold text-[#14263D]">{fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Email:</span>
                <span className="font-semibold text-[#14263D]">{formData.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Mobile:</span>
                <span className="font-semibold text-[#14263D]">{formData.countryCode} {formData.phone}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-600 shrink-0">{formData.interestedModules.length > 1 ? 'Selected Modules:' : 'Selected Module:'}</span>
                <span className="font-semibold text-[#14263D] text-right">{interestedModule}</span>
              </div>
              {formData.notes && (
                <div className="flex justify-between pt-1 border-t border-gray-200">
                  <span className="text-gray-600">Notes:</span>
                  <span className="font-semibold text-[#14263D] truncate max-w-[200px]">{formData.notes}</span>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={handleReset}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-gray-300 text-gray-700 px-7 py-3 rounded-full font-medium text-sm hover:bg-gray-100 transition-all active:scale-98 cursor-pointer"
              >
                <span>Send Another Request</span>
              </button>
            </div>
          </motion.div>
        ) : (
          /* Live Booking Form */
          <form onSubmit={handleSubmit} noValidate className="space-y-3 lg:space-y-2">
            
            {/* General Error Alert */}
            {errors.general && (
              <div role="alert" className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm rounded-xl">
                {errors.general}
              </div>
            )}

            {/* Row 1: Company Name & Company Address */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-x-4">
              <div className="space-y-1">
                <label htmlFor={`${uid}-brandName`} className="text-xs font-semibold text-[#14263D] uppercase tracking-wider flex items-center justify-between">
                  <span>Company Name <span className="text-red-500">*</span></span>
                </label>
                <input
                  type="text"
                  {...fieldProps('brandName')}
                  autoComplete="organization"
                  value={formData.brandName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Your boutique or brand name"
                  className={`w-full h-11 lg:h-10 px-3.5 text-sm text-[#14263D] rounded-xl border bg-white transition-all outline-none ${
                    touched.brandName && errors.brandName
                      ? 'border-red-500 focus:ring-2 focus:ring-red-100'
                      : 'border-gray-200 focus:border-[#1C421D] focus:ring-2 focus:ring-[#1C421D]/10'
                  }`}
                />
                {touched.brandName && errors.brandName && (
                  <p id={`${uid}-brandName-error`} className="text-xs text-red-600 font-medium">{errors.brandName}</p>
                )}
              </div>

              <div className="space-y-1">
                <label htmlFor={`${uid}-address`} className="text-xs font-semibold text-[#14263D] uppercase tracking-wider flex items-center justify-between">
                  <span>Company Address <span className="text-red-500">*</span></span>
                </label>
                <input
                  type="text"
                  {...fieldProps('address')}
                  autoComplete="street-address"
                  maxLength={500}
                  value={formData.address}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Street, area, city, PIN"
                  className={`w-full h-11 lg:h-10 px-3.5 text-sm text-[#14263D] rounded-xl border bg-white transition-all outline-none ${
                    touched.address && errors.address
                      ? 'border-red-500 focus:ring-2 focus:ring-red-100'
                      : 'border-gray-200 focus:border-[#1C421D] focus:ring-2 focus:ring-[#1C421D]/10'
                  }`}
                />
                {touched.address && errors.address && (
                  <p id={`${uid}-address-error`} className="text-xs text-red-600 font-medium">{errors.address}</p>
                )}
              </div>
            </div>

            {/* Row 2: First Name & Last Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-x-4">
              <div className="space-y-1">
                <label htmlFor={`${uid}-firstName`} className="text-xs font-semibold text-[#14263D] uppercase tracking-wider flex items-center justify-between">
                  <span>First Name <span className="text-red-500">*</span></span>
                </label>
                <input
                  type="text"
                  {...fieldProps('firstName')}
                  autoComplete="given-name"
                  maxLength={49}
                  value={formData.firstName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Enter first name"
                  className={`w-full h-11 lg:h-10 px-3.5 text-sm text-[#14263D] rounded-xl border bg-white transition-all outline-none ${
                    touched.firstName && errors.firstName
                      ? 'border-red-500 focus:ring-2 focus:ring-red-100'
                      : 'border-gray-200 focus:border-[#1C421D] focus:ring-2 focus:ring-[#1C421D]/10'
                  }`}
                />
                {touched.firstName && errors.firstName && (
                  <p id={`${uid}-firstName-error`} className="text-xs text-red-600 font-medium">{errors.firstName}</p>
                )}
              </div>

              <div className="space-y-1">
                <label htmlFor={`${uid}-lastName`} className="text-xs font-semibold text-[#14263D] uppercase tracking-wider flex items-center justify-between">
                  <span>Last Name <span className="text-red-500">*</span></span>
                </label>
                <input
                  type="text"
                  {...fieldProps('lastName')}
                  autoComplete="family-name"
                  maxLength={50}
                  value={formData.lastName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Enter last name"
                  className={`w-full h-11 lg:h-10 px-3.5 text-sm text-[#14263D] rounded-xl border bg-white transition-all outline-none ${
                    touched.lastName && errors.lastName
                      ? 'border-red-500 focus:ring-2 focus:ring-red-100'
                      : 'border-gray-200 focus:border-[#1C421D] focus:ring-2 focus:ring-[#1C421D]/10'
                  }`}
                />
                {touched.lastName && errors.lastName && (
                  <p id={`${uid}-lastName-error`} className="text-xs text-red-600 font-medium">{errors.lastName}</p>
                )}
              </div>
            </div>

            {/* Row 3: Email & Mobile Number */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-x-4">
              <div className="space-y-1">
                <label htmlFor={`${uid}-email`} className="text-xs font-semibold text-[#14263D] uppercase tracking-wider flex items-center justify-between">
                  <span>Email <span className="text-red-500">*</span></span>
                </label>
                <input
                  type="email"
                  {...fieldProps('email')}
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="you@yourbusiness.com"
                  className={`w-full h-11 lg:h-10 px-3.5 text-sm text-[#14263D] rounded-xl border bg-white transition-all outline-none ${
                    touched.email && errors.email
                      ? 'border-red-500 focus:ring-2 focus:ring-red-100'
                      : 'border-gray-200 focus:border-[#1C421D] focus:ring-2 focus:ring-[#1C421D]/10'
                  }`}
                />
                {touched.email && errors.email && (
                  <p id={`${uid}-email-error`} className="text-xs text-red-600 font-medium">{errors.email}</p>
                )}
              </div>

              <div className="space-y-1">
                <label htmlFor={`${uid}-phone`} className="text-xs font-semibold text-[#14263D] uppercase tracking-wider flex items-center justify-between">
                  <span>Mobile Number <span className="text-red-500">*</span></span>
                </label>
                <div className="flex gap-2">
                  {/* Closed it shows only the dial code; open it widens over the phone box so there is room to type */}
                  <div className={`relative h-11 lg:h-10 shrink-0 ${formData.countryCode.length > 4 ? 'w-20' : 'w-17'}`}>
                    <div className={`absolute left-0 top-0 ${isCodeListOpen ? 'w-48 xl:w-60 z-30' : 'w-full'}`}>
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
                        className={`w-full h-11 lg:h-10 pl-2 pr-5 text-sm text-[#14263D] rounded-xl border outline-none ${
                          isCodeListOpen
                            ? 'bg-white border-[#1C421D] cursor-text'
                            : 'bg-gray-50 border-gray-200 font-semibold cursor-pointer'
                        }`}
                      />
                      <ChevronDown size={14} aria-hidden="true" className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[#14263D] pointer-events-none" />
                      <ul
                        ref={codeListRef}
                        id={`${uid}-code-list`}
                        role="listbox"
                        aria-label="Country codes"
                        hidden={!isCodeListOpen}
                        onMouseDown={(e) => e.preventDefault()}
                        className="absolute inset-x-0 top-full mt-1 p-1 max-h-56 overflow-y-auto overscroll-contain rounded-xl border border-gray-200 bg-white shadow-lg text-sm text-[#14263D]"
                      >
                        {matchingCountries.map((c, i) => (
                          <li
                            key={c.iso}
                            id={`${uid}-code-${i}`}
                            role="option"
                            aria-selected={i === activeCode}
                            onClick={() => pickCountry(c)}
                            className={`px-2.5 py-1 min-h-10 lg:min-h-8 flex items-center justify-between gap-2 rounded-lg cursor-pointer ${i === activeCode ? 'bg-[#1C421D]/10 font-semibold' : 'hover:bg-gray-100'}`}
                          >
                            <span>{c.name}</span>
                            <span className="shrink-0">{c.code}</span>
                          </li>
                        ))}
                        {matchingCountries.length === 0 && (
                          <li role="presentation" className="px-2.5 h-10 lg:h-8 flex items-center text-gray-600">No match found</li>
                        )}
                      </ul>
                    </div>
                  </div>
                  <input
                    type="tel"
                    {...fieldProps('phone')}
                    autoComplete="tel-national"
                    value={formData.phone}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="98765 43210"
                    className={`w-full h-11 lg:h-10 px-2.5 sm:px-3 lg:px-2.5 text-sm text-[#14263D] rounded-xl border bg-white transition-all outline-none ${
                      touched.phone && errors.phone
                        ? 'border-red-500 focus:ring-2 focus:ring-red-100'
                        : 'border-gray-200 focus:border-[#1C421D] focus:ring-2 focus:ring-[#1C421D]/10'
                    }`}
                  />
                </div>
                {touched.phone && errors.phone && (
                  <p id={`${uid}-phone-error`} className="text-xs text-red-600 font-medium">{errors.phone}</p>
                )}
              </div>
            </div>

            {/* Row 4: Modules, one or more */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label id={`${uid}-module-label`} htmlFor={`${uid}-interestedModule`} className="text-xs font-semibold text-[#14263D] uppercase tracking-wider">
                  Select Module <span className="text-red-500">*</span>
                </label>
              </div>
              <div
                ref={modulePickerRef}
                className="relative"
                onKeyDown={handleModuleKeyDown}
                onBlur={(e) => {
                  if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setIsModuleListOpen(false);
                }}
              >
                <button
                  type="button"
                  ref={moduleButtonRef}
                  {...fieldProps('interestedModule')}
                  aria-labelledby={`${uid}-module-label ${uid}-interestedModule`}
                  aria-expanded={isModuleListOpen}
                  aria-controls={`${uid}-module-list`}
                  onClick={() => setIsModuleListOpen(open => !open)}
                  className={`w-full h-11 lg:h-10 px-3.5 flex items-center justify-between text-sm text-[#14263D] rounded-xl border bg-white outline-none cursor-pointer ${
                    touched.interestedModule && errors.interestedModule
                      ? 'border-red-500 focus:ring-2 focus:ring-red-100'
                      : 'border-gray-200 focus:border-[#1C421D] focus:ring-2 focus:ring-[#1C421D]/10'
                  }`}
                >
                  <span>
                    {isFullPlatform
                      ? 'All modules selected'
                      : formData.interestedModules.length ? `${formData.interestedModules.length} selected` : 'Choose one or more modules'}
                  </span>
                  <ChevronDown size={16} className={`transition-transform ${isModuleListOpen ? 'rotate-180' : ''}`} />
                </button>
                {/* Pushes the form down on phones, where an overlay would be cut off by the card */}
                <div
                  id={`${uid}-module-list`}
                  role="group"
                  aria-labelledby={`${uid}-module-label`}
                  hidden={!isModuleListOpen}
                  className="mt-1 sm:absolute sm:inset-x-0 sm:top-full sm:z-20 p-1.5 rounded-xl border border-gray-200 bg-white sm:shadow-lg"
                >
                  <div className="grid grid-cols-2 sm:grid-cols-3">
                    {modulesList.map(mod => (
                      <label
                        key={mod}
                        className={`flex items-center gap-2 px-2 h-10 sm:h-9 text-sm text-[#14263D] rounded-lg hover:bg-gray-100 cursor-pointer ${mod === FULL_PLATFORM ? 'col-span-full' : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={isFullPlatform || formData.interestedModules.includes(mod)}
                          onChange={() => toggleModule(mod)}
                          className="w-4 h-4 shrink-0 accent-[#1C421D] cursor-pointer"
                        />
                        {mod}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              {touched.interestedModule && errors.interestedModule && (
                <p id={`${uid}-interestedModule-error`} className="text-xs text-red-600 font-medium">{errors.interestedModule}</p>
              )}
              {formData.interestedModules.length > 0 && (
                <ul aria-label="Selected modules" className="flex flex-wrap gap-1.5 pt-1">
                  {formData.interestedModules.map(mod => (
                    <li key={mod} className="inline-flex items-center h-7 pl-3 pr-1 rounded-full bg-[#1C421D]/10 text-xs font-semibold text-[#1C421D]">
                      {mod}
                      <button
                        type="button"
                        aria-label={`Remove ${mod}`}
                        onClick={() => {
                          toggleModule(mod);
                          moduleButtonRef.current?.focus();
                        }}
                        className="ml-1 w-6 h-6 inline-flex items-center justify-center rounded-full hover:bg-[#1C421D]/15 cursor-pointer"
                      >
                        <X size={13} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Row 5: Notes */}
            <div className="space-y-1">
              <label htmlFor={`${uid}-notes`} className="block text-xs font-semibold text-[#14263D] uppercase tracking-wider">
                Notes
              </label>
              <textarea
                {...fieldProps('notes')}
                value={formData.notes}
                onChange={handleChange}
                rows={1}
                placeholder="Any requirements or questions"
                className="block w-full h-11 lg:h-10 min-h-10 px-3.5 py-2.5 lg:py-2 text-sm text-[#14263D] rounded-xl border border-gray-200 bg-white focus:border-[#1C421D] outline-none transition-all resize-y"
              />
            </div>

            {/* Submit */}
            <div className="pt-1 lg:pt-0.5">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 rounded-full bg-gradient-to-r from-[#1C421D] to-[#12422b] text-[var(--color-accent)] font-bold text-base hover:shadow-xl hover:scale-101 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shadow-md"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-[var(--color-accent)]/30 border-t-[var(--color-accent)] rounded-full animate-spin" />
                    <span>Sending Request...</span>
                  </>
                ) : (
                  <>
                    <span>Request Access</span>
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </div>

            {/* Security Assurance */}
            <p className="text-center text-xs text-gray-600 flex items-center justify-center gap-1.5">
              <Lock size={12} className="text-gray-500" />
              <span>Your data is strictly confidential. We will never share your contact details.</span>
            </p>

          </form>
        )}
      </div>
    </div>
  );
}
