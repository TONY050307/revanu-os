import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import {
  Building,
  Mail,
  Phone,
  MapPin,
  Clock,
  Globe,
  DollarSign,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  Loader2,
  Calendar,
  ChevronRight,
  Info
} from "lucide-react";

// Standard Timezones list
const TIMEZONES = [
  { value: 'UTC', label: 'Coordinated Universal Time (UTC)' },
  { value: 'America/New_York', label: 'Eastern Time (EST, GMT-05:00)' },
  { value: 'America/Chicago', label: 'Central Time (CST, GMT-06:00)' },
  { value: 'America/Denver', label: 'Mountain Time (MST, GMT-07:00)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PST, GMT-08:00)' },
  { value: 'Europe/London', label: 'London (GMT+00:00)' },
  { value: 'Europe/Paris', label: 'Paris (GMT+01:00)' },
  { value: 'Asia/Kolkata', label: 'India (IST, GMT+05:30)' },
  { value: 'Asia/Singapore', label: 'Singapore (SGT, GMT+08:00)' },
  { value: 'Asia/Tokyo', label: 'Tokyo (JST, GMT+09:00)' },
  { value: 'Australia/Sydney', label: 'Sydney (AEST, GMT+10:00)' }
];

const CURRENCIES = [
  { value: 'USD', label: 'USD ($)' },
  { value: 'EUR', label: 'EUR (€)' },
  { value: 'GBP', label: 'GBP (£)' },
  { value: 'INR', label: 'INR (₹)' },
  { value: 'SGD', label: 'SGD (S$)' },
  { value: 'JPY', label: 'JPY (¥)' },
  { value: 'AUD', label: 'AUD (A$)' },
  { value: 'CAD', label: 'CAD (C$)' }
];

const INDUSTRIES = [
  'E-commerce',
  'Software & SaaS',
  'Retail & Local Business',
  'Healthcare & Medical',
  'Real Estate',
  'Education & Training',
  'Professional Services',
  'Food & Hospitality',
  'Entertainment & Media',
  'Other'
];

const BUSINESS_TYPES = [
  'LLC',
  'Sole Proprietorship',
  'Partnership',
  'Corporation',
  'Non-Profit',
  'Other'
];

const DAYS_OF_WEEK = [
  { key: 'monday', label: 'Monday' },
  { key: 'tuesday', label: 'Tuesday' },
  { key: 'wednesday', label: 'Wednesday' },
  { key: 'thursday', label: 'Thursday' },
  { key: 'friday', label: 'Friday' },
  { key: 'saturday', label: 'Saturday' },
  { key: 'sunday', label: 'Sunday' }
];

// Custom inline Instagram icon to prevent dependency version bugs
function InstagramIcon(props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export default function Signup({ onSignupSuccess }) {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [createdBusiness, setCreatedBusiness] = useState(null);

  // Initialize form state with default localization (India, Asia/Kolkata, INR)
  const [formData, setFormData] = useState({
    businessName: '',
    industry: 'E-commerce',
    businessType: 'LLC',
    description: '',
    phone: '',
    email: '',
    whatsappNumber: '',
    instagramUsername: '',
    address: '',
    city: '',
    state: '',
    country: 'India',
    postalCode: '',
    timezone: 'Asia/Kolkata',
    currency: 'INR',
    aiEnabled: false,
    subscriptionPlan: 'FREE',
    businessHours: {
      monday: { open: true, shifts: [{ openTime: '09:00', closeTime: '17:00' }] },
      tuesday: { open: true, shifts: [{ openTime: '09:00', closeTime: '17:00' }] },
      wednesday: { open: true, shifts: [{ openTime: '09:00', closeTime: '17:00' }] },
      thursday: { open: true, shifts: [{ openTime: '09:00', closeTime: '17:00' }] },
      friday: { open: true, shifts: [{ openTime: '09:00', closeTime: '17:00' }] },
      saturday: { open: false, shifts: [{ openTime: '09:00', closeTime: '17:00' }] },
      sunday: { open: false, shifts: [{ openTime: '09:00', closeTime: '17:00' }] }
    }
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === 'checkbox' ? checked : value;
    setFormData((prev) => ({ ...prev, [name]: val }));
    
    // Clear validation error when editing field
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleHoursToggle = (day) => {
    setFormData((prev) => ({
      ...prev,
      businessHours: {
        ...prev.businessHours,
        [day]: {
          ...prev.businessHours[day],
          open: !prev.businessHours[day].open
        }
      }
    }));
    // Clear validation errors for this day's hour inputs
    if (errors[`hours_${day}`]) {
      setErrors((prev) => ({ ...prev, [`hours_${day}`]: null }));
    }
  };

  const handleHoursChange = (day, field, value) => {
    setFormData((prev) => {
      const currentDay = prev.businessHours[day];
      const updatedShifts = [...(currentDay.shifts || [{ openTime: '09:00', closeTime: '17:00' }])];
      updatedShifts[0] = {
        ...updatedShifts[0],
        [field]: value
      };
      return {
        ...prev,
        businessHours: {
          ...prev.businessHours,
          [day]: {
            ...currentDay,
            shifts: updatedShifts
          }
        }
      };
    });

    if (errors[`hours_${day}`]) {
      setErrors((prev) => ({ ...prev, [`hours_${day}`]: null }));
    }
  };

  // Local step validation
  const validateStep = (step) => {
    const stepErrors = {};
    if (step === 1) {
      if (!formData.businessName || !formData.businessName.trim()) {
        stepErrors.businessName = 'Business name is required';
      }
      if (!formData.industry) {
        stepErrors.industry = 'Industry is required';
      }
      if (!formData.businessType) {
        stepErrors.businessType = 'Business type is required';
      }
    } else if (step === 2) {
      if (!formData.email || !formData.email.trim()) {
        stepErrors.email = 'Email address is required';
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        stepErrors.email = 'Invalid email address format';
      }
      if (formData.phone && !/^\+?[0-9\-\s()]+$/.test(formData.phone)) {
        stepErrors.phone = 'Invalid phone number format';
      }
      if (formData.whatsappNumber && !/^\+?[0-9\-\s()]+$/.test(formData.whatsappNumber)) {
        stepErrors.whatsappNumber = 'Invalid WhatsApp number format';
      }
    } else if (step === 3) {
      if (formData.instagramUsername) {
        const handle = formData.instagramUsername.trim().replace(/^@/, '');
        if (!/^[a-zA-Z0-9_.]*$/.test(handle)) {
          stepErrors.instagramUsername = 'Instagram username can only contain letters, numbers, underscores, and periods';
        } else if (handle.length > 30) {
          stepErrors.instagramUsername = 'Instagram username must be under 30 characters';
        }
      }
    } else if (step === 4) {
      if (!formData.country || !formData.country.trim()) {
        stepErrors.country = 'Country is required';
      }
      if (formData.postalCode && !/^[a-zA-Z0-9\\-\\s]{3,10}$/.test(formData.postalCode)) {
        stepErrors.postalCode = 'Invalid postal code format (3-10 characters, letters, numbers, dashes, spaces)';
      }
    } else if (step === 5) {
      // Validate chronological times for open days
      for (const day of Object.keys(formData.businessHours)) {
        const sched = formData.businessHours[day];
        if (sched.open) {
          const shift = sched.shifts?.[0];
          if (!shift || !shift.openTime || !shift.closeTime) {
            stepErrors[`hours_${day}`] = 'Opening and closing times must not be null';
          } else if (shift.openTime >= shift.closeTime) {
            stepErrors[`hours_${day}`] = 'Opening time must be before closing time';
          }
        }
      }
    }
    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    setCurrentStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setErrors({});

    // Submit instagramUsername, but connected is false and UserId is null initially (no fake OAuth)
    const submissionData = { ...formData };
    if (formData.instagramUsername && formData.instagramUsername.trim()) {
      submissionData.instagramUsername = formData.instagramUsername.trim().replace(/^@/, '');
    } else {
      submissionData.instagramUsername = null;
    }
    submissionData.instagramConnected = false;
    submissionData.instagramUserId = null;

    try {
      const data = await api.createBusiness(submissionData);
      setCreatedBusiness(data);
      setSuccess(true);
    } catch (err) {
      console.error(err);
      if (err.details) {
        setErrors(err.details);
        // Determine which step has errors and jump to it
        if (err.details.businessName || err.details.industry || err.details.businessType) setCurrentStep(1);
        else if (err.details.email || err.details.phone || err.details.whatsappNumber) setCurrentStep(2);
        else if (err.details.instagramUsername) setCurrentStep(3);
        else if (err.details.address || err.details.city || err.details.state || err.details.country || err.details.postalCode) setCurrentStep(4);
        else setCurrentStep(5);
      } else {
        setErrors({ general: err.message || 'Failed to create workspace. Server error.' });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoToDashboard = () => {
    if (onSignupSuccess) onSignupSuccess(createdBusiness);
    navigate('/dashboard');
  };

  // Step names & helpers
  const steps = [
    { num: 1, title: 'Profile', desc: 'Core Info' },
    { num: 2, title: 'Contact', desc: 'Communication' },
    { num: 3, title: 'Instagram', desc: 'Social connection' },
    { num: 4, title: 'Location', desc: 'Physical address' },
    { num: 5, title: 'Hours', desc: 'Operating settings' },
    { num: 6, title: 'Review', desc: 'Finalize Workspace' }
  ];

  return (
    <div className="flex-1 flex flex-col items-center justify-center py-10 px-4 sm:px-6 lg:px-8 relative">
      {/* Decorative Blur Orbs */}
      <div className="absolute top-1/6 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/6 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-[120px] pointer-events-none"></div>
 
      <div className="max-w-3xl w-full space-y-6 z-10 animate-fade-in-up">
        {/* Header Title */}
        <div className="text-center">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-gradient-to-tr from-violet-600 to-pink-500 flex items-center justify-center shadow-lg shadow-violet-500/25">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Configure Your Tenant Workspace
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            Set up your multi-tenant SaaS profile on Revenue OS. Complete the onboarding wizard to launch your dashboard.
          </p>
        </div>

        {/* Multi-step indicator bar */}
        {!success && (
          <div className="glass-card rounded-2xl p-4 border border-white/5 flex flex-wrap justify-between items-center gap-2">
            {steps.map((s, idx) => (
              <React.Fragment key={s.num}>
                <div 
                  className={`flex items-center space-x-2.5 cursor-pointer transition-all duration-200 ${
                    currentStep === s.num 
                      ? 'text-violet-400 font-bold scale-102' 
                      : currentStep > s.num 
                        ? 'text-emerald-400' 
                        : 'text-gray-500'
                  }`}
                  onClick={() => {
                    // Only allow jumping back, or jumping forward if valid
                    if (s.num < currentStep) {
                      setCurrentStep(s.num);
                    } else if (s.num > currentStep && validateStep(currentStep)) {
                      // check sequential step validations
                      let valid = true;
                      for (let i = currentStep; i < s.num; i++) {
                        if (!validateStep(i)) {
                          valid = false;
                          setCurrentStep(i);
                          break;
                        }
                      }
                      if (valid) setCurrentStep(s.num);
                    }
                  }}
                >
                  <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold border transition-all ${
                    currentStep === s.num 
                      ? 'bg-violet-500/20 border-violet-500 text-violet-300 shadow-md shadow-violet-500/10' 
                      : currentStep > s.num 
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                        : 'bg-white/2 border-white/5 text-gray-500'
                  }`}>
                    {currentStep > s.num ? '✓' : s.num}
                  </div>
                  <div className="hidden sm:block text-left">
                    <span className="text-[10px] uppercase font-bold block leading-none tracking-wider opacity-60">Step {s.num}</span>
                    <span className="text-xs font-semibold block mt-0.5">{s.title}</span>
                  </div>
                </div>
                {idx < steps.length - 1 && (
                  <ChevronRight className="h-4 w-4 text-gray-700 hidden sm:block" />
                )}
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Wizard Main Card */}
        <div className="glass-card rounded-3xl p-6 md:p-8 border border-white/5 shadow-2xl relative overflow-hidden">
          
          {success ? (
            /* Success State Receipt */
            <div className="flex flex-col items-center justify-center py-6 space-y-6 text-center animate-fade-in-up">
              <div className="h-16 w-16 bg-emerald-500/15 border border-emerald-500/30 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/5 animate-pulse">
                <CheckCircle className="h-10 w-10 text-emerald-400" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-white">Business Workspace Created!</h3>
                <p className="text-gray-400 text-xs max-w-md">
                  Your isolated tenant database context has been created. Below is your system provision receipt.
                </p>
              </div>

              <div className="w-full max-w-md bg-white/2 border border-white/5 rounded-2xl p-5 text-left space-y-3 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-white/5">
                  <span className="text-gray-400 font-medium">Business Name</span>
                  <span className="text-white font-bold">{createdBusiness?.businessName}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-white/5">
                  <span className="text-gray-400 font-medium">Workspace ID (Tenant ID)</span>
                  <span className="text-white font-mono text-[10px] select-all bg-white/5 px-2 py-0.5 rounded border border-white/5">{createdBusiness?.id}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-white/5">
                  <span className="text-gray-400 font-medium">Subscription Plan</span>
                  <span className="text-violet-400 font-bold uppercase bg-violet-500/10 px-2 py-0.5 rounded border border-violet-500/20">{createdBusiness?.subscriptionPlan || 'FREE'}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-white/5">
                  <span className="text-gray-400 font-medium">AI Agent Status</span>
                  <span className={createdBusiness?.aiEnabled ? "text-emerald-400 font-semibold" : "text-gray-400"}>
                    {createdBusiness?.aiEnabled ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-gray-400 font-medium">Instagram Connection</span>
                  <span className="text-yellow-400 font-semibold bg-yellow-500/5 border border-yellow-500/10 px-2 py-0.5 rounded">Not Connected</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoToDashboard}
                className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-pink-500 hover:from-violet-500 hover:to-pink-400 text-white rounded-xl font-bold shadow-lg shadow-violet-500/20 hover:scale-102 hover:shadow-violet-500/30 active:scale-98 transition-all cursor-pointer text-sm"
              >
                <span>Go to Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            /* Form Wizard Flow */
            <div className="space-y-6">
              {/* Errors Panel */}
              {(errors.general || errors.error) && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start space-x-3 text-sm text-red-300">
                  <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-bold text-white">Workspace Configuration Error</h5>
                    <p className="mt-1">{errors.general || errors.error}</p>
                  </div>
                </div>
              )}

              {/* STEP 1: BUSINESS PROFILE */}
              {currentStep === 1 && (
                <div className="space-y-5 animate-fade-in-up">
                  <div className="pb-3 border-b border-white/5">
                    <h3 className="text-lg font-bold text-white">Step 1: Business Profile</h3>
                    <p className="text-xs text-gray-400 mt-0.5">Let's start with basic descriptions of your enterprise.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                        Business Name <span className="text-red-400">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <Building className="h-4 w-4 text-gray-500" />
                        </div>
                        <input
                          name="businessName"
                          type="text"
                          required
                          value={formData.businessName}
                          onChange={handleChange}
                          className={`block w-full pl-10 pr-3 py-2.5 bg-white/5 border ${errors.businessName ? 'border-red-500/60 focus:border-red-500' : 'border-white/10 focus:border-violet-500'} rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all text-sm`}
                          placeholder="Acme Corporation"
                        />
                      </div>
                      {errors.businessName && <p className="text-xs text-red-400 mt-1">{errors.businessName}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                        Industry <span className="text-red-400">*</span>
                      </label>
                      <select
                        name="industry"
                        value={formData.industry}
                        onChange={handleChange}
                        className={`block w-full px-3.5 py-2.5 bg-[#17122b] border ${errors.industry ? 'border-red-500/60 focus:border-red-500' : 'border-white/10 focus:border-violet-500'} rounded-xl text-white focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all text-sm`}
                      >
                        {INDUSTRIES.map((ind) => (
                          <option key={ind} value={ind} className="bg-[#17122b]">{ind}</option>
                        ))}
                      </select>
                      {errors.industry && <p className="text-xs text-red-400 mt-1">{errors.industry}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                        Business Type <span className="text-red-400">*</span>
                      </label>
                      <select
                        name="businessType"
                        value={formData.businessType}
                        onChange={handleChange}
                        className={`block w-full px-3.5 py-2.5 bg-[#17122b] border ${errors.businessType ? 'border-red-500/60 focus:border-red-500' : 'border-white/10 focus:border-violet-500'} rounded-xl text-white focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all text-sm`}
                      >
                        {BUSINESS_TYPES.map((type) => (
                          <option key={type} value={type} className="bg-[#17122b]">{type}</option>
                        ))}
                      </select>
                      {errors.businessType && <p className="text-xs text-red-400 mt-1">{errors.businessType}</p>}
                    </div>

                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                        Business Description
                      </label>
                      <textarea
                        name="description"
                        rows="3"
                        value={formData.description}
                        onChange={handleChange}
                        className="block w-full px-3.5 py-2.5 bg-white/5 border border-white/10 focus:border-violet-500 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all text-sm"
                        placeholder="Brief summary of your products, services, or brand purpose..."
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: CONTACT INFORMATION */}
              {currentStep === 2 && (
                <div className="space-y-5 animate-fade-in-up">
                  <div className="pb-3 border-b border-white/5">
                    <h3 className="text-lg font-bold text-white">Step 2: Contact Information</h3>
                    <p className="text-xs text-gray-400 mt-0.5">Define core communication touchpoints for system alerts.</p>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                        Business Email <span className="text-red-400">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <Mail className="h-4 w-4 text-gray-500" />
                        </div>
                        <input
                          name="email"
                          type="email"
                          required
                          value={formData.email}
                          onChange={handleChange}
                          className={`block w-full pl-10 pr-3 py-2.5 bg-white/5 border ${errors.email ? 'border-red-500/60 focus:border-red-500' : 'border-white/10 focus:border-violet-500'} rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all text-sm`}
                          placeholder="ops@acme.com"
                        />
                      </div>
                      {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                          Phone Number
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                            <Phone className="h-4 w-4 text-gray-500" />
                          </div>
                          <input
                            name="phone"
                            type="text"
                            value={formData.phone}
                            onChange={handleChange}
                            className={`block w-full pl-10 pr-3 py-2.5 bg-white/5 border ${errors.phone ? 'border-red-500/60 focus:border-red-500' : 'border-white/10 focus:border-violet-500'} rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all text-sm`}
                            placeholder="+1 (555) 000-0000"
                          />
                        </div>
                        {errors.phone && <p className="text-xs text-red-400 mt-1">{errors.phone}</p>}
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                          WhatsApp Number
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                            <span className="text-[10px] font-bold text-gray-500 uppercase">WA</span>
                          </div>
                          <input
                            name="whatsappNumber"
                            type="text"
                            value={formData.whatsappNumber}
                            onChange={handleChange}
                            className={`block w-full pl-10 pr-3 py-2.5 bg-white/5 border ${errors.whatsappNumber ? 'border-red-500/60 focus:border-red-500' : 'border-white/10 focus:border-violet-500'} rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all text-sm`}
                            placeholder="+15550000000"
                          />
                        </div>
                        {errors.whatsappNumber && <p className="text-xs text-red-400 mt-1">{errors.whatsappNumber}</p>}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: SOCIAL INTEGRATION */}
              {currentStep === 3 && (
                <div className="space-y-5 animate-fade-in-up">
                  <div className="pb-3 border-b border-white/5">
                    <h3 className="text-lg font-bold text-white">Step 3: Instagram Integration</h3>
                    <p className="text-xs text-gray-400 mt-0.5">Link your Instagram social handle to support real-time message automations.</p>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                        Instagram Username
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <InstagramIcon className="h-4 w-4 text-gray-500" />
                        </div>
                        <input
                          name="instagramUsername"
                          type="text"
                          value={formData.instagramUsername}
                          onChange={handleChange}
                          className={`block w-full pl-10 pr-3 py-2.5 bg-white/5 border ${errors.instagramUsername ? 'border-red-500/60 focus:border-red-500' : 'border-white/10 focus:border-violet-500'} rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all text-sm`}
                          placeholder="@mybusinessname"
                        />
                      </div>
                      {errors.instagramUsername && <p className="text-xs text-red-400 mt-1">{errors.instagramUsername}</p>}
                      
                      {formData.instagramUsername && (
                        <div className="text-xs py-1">
                          <span className="text-gray-500">Connection Status: </span>
                          <span className="text-yellow-400 font-semibold bg-yellow-500/5 px-2 py-0.5 rounded border border-yellow-500/10">Not Connected</span>
                        </div>
                      )}

                      <div className="pt-2">
                        <button
                          type="button"
                          disabled
                          className="inline-flex items-center space-x-2 px-4 py-2 bg-pink-500/10 border border-pink-500/20 text-pink-400 rounded-lg text-xs font-bold cursor-not-allowed opacity-60"
                        >
                          <InstagramIcon className="h-3.5 w-3.5" />
                          <span>Connect Instagram Account via OAuth (Coming Soon)</span>
                        </button>
                      </div>

                      <div className="mt-3 p-3 bg-violet-500/10 border border-violet-500/20 rounded-xl flex items-start space-x-2">
                        <Info className="h-4 w-4 text-violet-400 shrink-0 mt-0.5" />
                        <p className="text-xs text-gray-300 leading-normal">
                          Entering your username maps the profile handle to prepare configurations. Connecting the messaging agent securely requires completing the OAuth authorization flow.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4: PHYSICAL ADDRESS */}
              {currentStep === 4 && (
                <div className="space-y-5 animate-fade-in-up">
                  <div className="pb-3 border-b border-white/5">
                    <h3 className="text-lg font-bold text-white">Step 4: Location Address</h3>
                    <p className="text-xs text-gray-400 mt-0.5">Specify the physical headquarters location of the business.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1.5 md:col-span-3">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                        Street Address
                      </label>
                      <input
                        name="address"
                        type="text"
                        value={formData.address}
                        onChange={handleChange}
                        className="block w-full px-3.5 py-2.5 bg-white/5 border border-white/10 focus:border-violet-500 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all text-sm"
                        placeholder="123 Innovation Way"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                        City
                      </label>
                      <input
                        name="city"
                        type="text"
                        value={formData.city}
                        onChange={handleChange}
                        className="block w-full px-3.5 py-2.5 bg-white/5 border border-white/10 focus:border-violet-500 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all text-sm"
                        placeholder="Bengaluru"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                        State / Province
                      </label>
                      <input
                        name="state"
                        type="text"
                        value={formData.state}
                        onChange={handleChange}
                        className="block w-full px-3.5 py-2.5 bg-white/5 border border-white/10 focus:border-violet-500 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all text-sm"
                        placeholder="Karnataka"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                        Postal Code
                      </label>
                      <input
                        name="postalCode"
                        type="text"
                        value={formData.postalCode}
                        onChange={handleChange}
                        className={`block w-full px-3.5 py-2.5 bg-white/5 border ${errors.postalCode ? 'border-red-500/60 focus:border-red-500' : 'border-white/10 focus:border-violet-500'} rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all text-sm`}
                        placeholder="560001"
                      />
                      {errors.postalCode && <p className="text-xs text-red-400 mt-1">{errors.postalCode}</p>}
                    </div>

                    <div className="space-y-1.5 md:col-span-3">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                        Country <span className="text-red-400">*</span>
                      </label>
                      <input
                        name="country"
                        type="text"
                        required
                        value={formData.country}
                        onChange={handleChange}
                        className={`block w-full px-3.5 py-2.5 bg-white/5 border ${errors.country ? 'border-red-500/60 focus:border-red-500' : 'border-white/10 focus:border-violet-500'} rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all text-sm`}
                        placeholder="India"
                      />
                      {errors.country && <p className="text-xs text-red-400 mt-1">{errors.country}</p>}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 5: SETTINGS & HOURS */}
              {currentStep === 5 && (
                <div className="space-y-5 animate-fade-in-up">
                  <div className="pb-3 border-b border-white/5">
                    <h3 className="text-lg font-bold text-white">Step 5: Settings & Operating Hours</h3>
                    <p className="text-xs text-gray-400 mt-0.5">Default localization parameters are tailored to India but editable.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                        Local Timezone
                      </label>
                      <select
                        name="timezone"
                        value={formData.timezone}
                        onChange={handleChange}
                        className="block w-full px-3.5 py-2.5 bg-[#17122b] border border-white/10 focus:border-violet-500 rounded-xl text-white focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all text-sm"
                      >
                        {TIMEZONES.map((tz) => (
                          <option key={tz.value} value={tz.value}>{tz.label}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                        Billing Currency
                      </label>
                      <select
                        name="currency"
                        value={formData.currency}
                        onChange={handleChange}
                        className="block w-full px-3.5 py-2.5 bg-[#17122b] border border-white/10 focus:border-violet-500 rounded-xl text-white focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all text-sm"
                      >
                        {CURRENCIES.map((cur) => (
                          <option key={cur.value} value={cur.value}>{cur.label}</option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-2 py-2">
                      <label className="relative flex items-start space-x-3 cursor-pointer group">
                        <input
                          name="aiEnabled"
                          type="checkbox"
                          checked={formData.aiEnabled}
                          onChange={handleChange}
                          className="h-5 w-5 rounded border-white/10 text-violet-600 focus:ring-violet-500/40 bg-[#17122b] mt-0.5 cursor-pointer"
                        />
                        <div>
                          <span className="text-sm font-bold text-white group-hover:text-violet-300 transition-colors block">
                            Enable AI Agent Automations
                          </span>
                          <span className="text-xs text-gray-400 block mt-0.5">
                            Automatically process Instagram messenger leads using smart AI responders configured for this business context.
                          </span>
                        </div>
                      </label>
                    </div>

                    {/* Operating hours scheduler */}
                    <div className="md:col-span-2 space-y-3">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                        Weekly Operating Hours
                      </label>

                      <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                        {DAYS_OF_WEEK.map((day) => {
                          const sched = formData.businessHours[day.key];
                          return (
                            <div 
                              key={day.key}
                              className={`flex flex-wrap items-center justify-between p-3.5 rounded-xl border transition-all ${
                                sched.open 
                                  ? 'bg-violet-900/10 border-violet-500/20' 
                                  : 'bg-white/2 border-white/5 opacity-60'
                              }`}
                            >
                              <div className="flex items-center space-x-3 w-[120px]">
                                <input
                                  type="checkbox"
                                  checked={sched.open}
                                  onChange={() => handleHoursToggle(day.key)}
                                  className="h-4 w-4 rounded border-white/10 text-violet-600 focus:ring-violet-500/40 bg-[#17122b] cursor-pointer"
                                />
                                <span className="text-sm font-bold text-white capitalize">{day.label}</span>
                              </div>

                              {sched.open ? (
                                <div className="flex flex-col items-end space-y-1">
                                  <div className="flex items-center space-x-2 mt-2 sm:mt-0">
                                    <input
                                      type="time"
                                      value={sched.shifts?.[0]?.openTime || '09:00'}
                                      onChange={(e) => handleHoursChange(day.key, 'openTime', e.target.value)}
                                      className="bg-[#17122b] border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-violet-500"
                                    />
                                    <span className="text-xs text-gray-500">to</span>
                                    <input
                                      type="time"
                                      value={sched.shifts?.[0]?.closeTime || '17:00'}
                                      onChange={(e) => handleHoursChange(day.key, 'closeTime', e.target.value)}
                                      className="bg-[#17122b] border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-violet-500"
                                    />
                                  </div>
                                  {errors[`hours_${day.key}`] && (
                                    <p className="text-[10px] text-red-400 mt-1 font-semibold">{errors[`hours_${day.key}`]}</p>
                                  )}
                                </div>
                              ) : (
                                <span className="text-xs text-gray-500">Closed</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 6: REVIEW AND CREATE */}
              {currentStep === 6 && (
                <div className="space-y-5 animate-fade-in-up">
                  <div className="pb-3 border-b border-white/5">
                    <h3 className="text-lg font-bold text-white">Step 6: Review & Finalize Workspace</h3>
                    <p className="text-xs text-gray-400 mt-0.5">Please review your setup profile prior to provisioning the database.</p>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      <div className="p-4 bg-white/2 border border-white/5 rounded-xl space-y-2">
                        <div className="flex items-center space-x-2 text-violet-400">
                          <Building className="h-4 w-4" />
                          <h4 className="text-xs font-bold uppercase tracking-wider">Business Info</h4>
                        </div>
                        <div className="text-xs space-y-1.5">
                          <p><span className="text-gray-500">Name:</span> <span className="text-white font-semibold">{formData.businessName}</span></p>
                          <p><span className="text-gray-500">Industry:</span> <span className="text-white">{formData.industry}</span></p>
                          <p><span className="text-gray-500">Structure:</span> <span className="text-white">{formData.businessType}</span></p>
                          {formData.description && (
                            <p className="line-clamp-2"><span className="text-gray-500">Description:</span> <span className="text-white italic">"{formData.description}"</span></p>
                          )}
                        </div>
                      </div>

                      <div className="p-4 bg-white/2 border border-white/5 rounded-xl space-y-2">
                        <div className="flex items-center space-x-2 text-violet-400">
                          <Mail className="h-4 w-4" />
                          <h4 className="text-xs font-bold uppercase tracking-wider">Communications</h4>
                        </div>
                        <div className="text-xs space-y-1.5">
                          <p><span className="text-gray-500">Ops Email:</span> <span className="text-white font-mono">{formData.email}</span></p>
                          <p><span className="text-gray-500">Phone Contact:</span> <span className="text-white">{formData.phone || 'N/A'}</span></p>
                          <p><span className="text-gray-500">WhatsApp:</span> <span className="text-white">{formData.whatsappNumber || 'N/A'}</span></p>
                        </div>
                      </div>

                      <div className="p-4 bg-white/2 border border-white/5 rounded-xl space-y-2">
                        <div className="flex items-center space-x-2 text-violet-400">
                          <MapPin className="h-4 w-4" />
                          <h4 className="text-xs font-bold uppercase tracking-wider">Corporate Office</h4>
                        </div>
                        <div className="text-xs space-y-1">
                          {formData.address ? (
                            <>
                              <p className="text-white">{formData.address}</p>
                              <p className="text-white">{formData.city}, {formData.state} {formData.postalCode}</p>
                              <p className="text-white font-bold">{formData.country}</p>
                            </>
                          ) : (
                            <p className="text-gray-500 italic">No address specified.</p>
                          )}
                        </div>
                      </div>

                      <div className="p-4 bg-white/2 border border-white/5 rounded-xl space-y-2">
                        <div className="flex items-center space-x-2 text-violet-400">
                          <InstagramIcon className="h-4 w-4" />
                          <h4 className="text-xs font-bold uppercase tracking-wider">Social Integrations</h4>
                        </div>
                        <div className="text-xs space-y-1.5">
                          {formData.instagramUsername ? (
                            <>
                              <p><span className="text-gray-500">Instagram Handle:</span> <span className="text-pink-400 font-semibold">@{formData.instagramUsername.replace(/^@/, '')}</span></p>
                              <p><span className="text-gray-500">Connection Status:</span> <span className="text-yellow-400 font-bold">Not Connected</span></p>
                            </>
                          ) : (
                            <p className="text-gray-500 italic">No Instagram handle connected.</p>
                          )}
                        </div>
                      </div>

                      <div className="p-4 bg-white/2 border border-white/5 rounded-xl space-y-2 md:col-span-2">
                        <div className="flex items-center space-x-2 text-violet-400">
                          <Clock className="h-4 w-4" />
                          <h4 className="text-xs font-bold uppercase tracking-wider">Localization & Hours</h4>
                        </div>
                        <div className="text-xs grid grid-cols-2 gap-2">
                          <p><span className="text-gray-500">Timezone:</span> <span className="text-white">{formData.timezone}</span></p>
                          <p><span className="text-gray-500">Currency:</span> <span className="text-white">{formData.currency}</span></p>
                          <p><span className="text-gray-500">AI Agent Enabled:</span> <span className={formData.aiEnabled ? "text-emerald-400 font-bold" : "text-gray-500"}>{formData.aiEnabled ? 'Enabled' : 'Disabled'}</span></p>
                          <p><span className="text-gray-500">Plan Level:</span> <span className="text-violet-400 font-bold">{formData.subscriptionPlan}</span></p>
                        </div>
                        <div className="mt-2 text-xs border-t border-white/5 pt-2">
                          <span className="text-gray-500 block mb-1">Active Operating Hours:</span>
                          <div className="flex flex-wrap gap-2">
                            {DAYS_OF_WEEK.filter(d => formData.businessHours[d.key].open).map(d => (
                              <span key={d.key} className="bg-violet-500/10 border border-violet-500/20 text-violet-300 px-2 py-0.5 rounded text-[10px] capitalize">
                                {d.key.substring(0, 3)}: {formData.businessHours[d.key].shifts?.[0]?.openTime || '09:00'}-{formData.businessHours[d.key].shifts?.[0]?.closeTime || '17:00'}
                              </span>
                            ))}
                            {DAYS_OF_WEEK.filter(d => formData.businessHours[d.key].open).length === 0 && (
                              <span className="text-gray-500 italic">No days configured.</span>
                            )}
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>

                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-start space-x-2.5">
                    <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-gray-300 leading-normal">
                      Security Check: Revenue OS complies with multi-tenant workspace protection standards. No administrator API tokens or credentials will be stored in this profile. Secure access integrations are managed dynamically via OAuth.
                    </p>
                  </div>
                </div>
              )}

              {/* Wizard Nav Controls */}
              <div className="flex items-center justify-between pt-6 border-t border-white/5">
                {currentStep > 1 ? (
                  <button
                    type="button"
                    onClick={handlePrev}
                    disabled={loading}
                    className="inline-flex items-center space-x-2 px-4 py-2.5 border border-white/10 hover:border-white/20 hover:bg-white/2 rounded-xl text-xs font-bold text-gray-300 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back</span>
                  </button>
                ) : (
                  <div></div>
                )}

                {currentStep < 6 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center space-x-2 px-5 py-2.5 bg-white text-gray-900 hover:bg-gray-100 rounded-xl text-xs font-black shadow-md hover:scale-102 transition-all cursor-pointer"
                  >
                    <span>Next Step</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={loading}
                    className="inline-flex items-center space-x-2 px-6 py-2.5 bg-gradient-to-r from-violet-600 to-pink-500 hover:from-violet-500 hover:to-pink-400 text-white rounded-xl text-xs font-black shadow-lg shadow-violet-500/20 hover:scale-102 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="animate-spin h-4 w-4" />
                        <span>Creating...</span>
                      </>
                    ) : (
                      <>
                        <span>Create Business</span>
                        <CheckCircle className="h-4 w-4" />
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
