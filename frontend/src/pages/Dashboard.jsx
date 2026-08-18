import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import {
  Building,
  ShieldCheck,
  Mail,
  Calendar,
  User,
  Briefcase,
  RefreshCw,
  BarChart2,
  MessageSquare,
  DollarSign,
  Sparkles,
  Database,
  Clock,
  MapPin,
  Phone,
  Globe,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Info
} from 'lucide-react';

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

export default function Dashboard({ initialBusiness }) {
  const navigate = useNavigate();
  const [business, setBusiness] = useState(initialBusiness || api.getCurrentBusiness());
  const [loading, setLoading] = useState(!business);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Tab navigation & settings state
  const [activeTab, setActiveTab] = useState('overview');
  const [settingsForm, setSettingsForm] = useState(null);
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsErrors, setSettingsErrors] = useState({});
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  const fetchLatestDetails = async () => {
    if (!business?.id) return;
    setRefreshing(true);
    try {
      const data = await api.getBusiness(business.id);
      setBusiness(data);
      api.setCurrentBusiness(data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Could not sync latest business details.');
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!business) {
      navigate('/');
      return;
    }
    setLoading(true);
    api.getBusiness(business.id)
      .then((data) => {
        setBusiness(data);
        api.setCurrentBusiness(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError('Failed to connect to the backend server. Displaying cached session details.');
        setLoading(false);
      });
  }, []);

  const handleOpenSettings = () => {
    const baseHours = business?.businessHours || {};
    const formattedHours = {};
    DAYS_OF_WEEK.forEach(day => {
      const dayData = baseHours[day.key] || { open: false, shifts: [] };
      const shift = dayData.shifts?.[0] || { openTime: '09:00', closeTime: '17:00' };
      formattedHours[day.key] = {
        open: dayData.open,
        shifts: [{
          openTime: shift.openTime || '09:00',
          closeTime: shift.closeTime || '17:00'
        }]
      };
    });

    setSettingsForm({
      businessName: business?.businessName || '',
      industry: business?.industry || 'E-commerce',
      businessType: business?.businessType || 'LLC',
      description: business?.description || '',
      phone: business?.phone || '',
      email: business?.email || '',
      whatsappNumber: business?.whatsappNumber || '',
      instagramUsername: business?.instagramUsername || '',
      address: business?.address || '',
      city: business?.city || '',
      state: business?.state || '',
      country: business?.country || 'India',
      postalCode: business?.postalCode || '',
      timezone: business?.timezone || 'Asia/Kolkata',
      currency: business?.currency || 'INR',
      aiEnabled: business?.aiEnabled || false,
      subscriptionPlan: business?.subscriptionPlan || 'FREE',
      businessHours: formattedHours
    });
    setSettingsErrors({});
    setSettingsSuccess(false);
    setActiveTab('settings');
  };

  const handleSettingsChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === 'checkbox' ? checked : value;
    setSettingsForm((prev) => ({ ...prev, [name]: val }));
    if (settingsErrors[name]) {
      setSettingsErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSettingsHoursToggle = (day) => {
    setSettingsForm((prev) => ({
      ...prev,
      businessHours: {
        ...prev.businessHours,
        [day]: {
          ...prev.businessHours[day],
          open: !prev.businessHours[day].open
        }
      }
    }));
    if (settingsErrors[`hours_${day}`]) {
      setSettingsErrors((prev) => ({ ...prev, [`hours_${day}`]: null }));
    }
  };

  const handleSettingsHoursChange = (day, field, value) => {
    setSettingsForm((prev) => {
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
    if (settingsErrors[`hours_${day}`]) {
      setSettingsErrors((prev) => ({ ...prev, [`hours_${day}`]: null }));
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSettingsLoading(true);
    setSettingsErrors({});
    setSettingsSuccess(false);

    // Validate settings form fields
    const formErrors = {};
    if (!settingsForm.businessName || !settingsForm.businessName.trim()) {
      formErrors.businessName = 'Business name is required';
    }
    if (!settingsForm.industry) {
      formErrors.industry = 'Industry is required';
    }
    if (!settingsForm.businessType) {
      formErrors.businessType = 'Business type is required';
    }
    if (!settingsForm.email || !settingsForm.email.trim()) {
      formErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(settingsForm.email)) {
      formErrors.email = 'Invalid email address format';
    }
    if (!settingsForm.country || !settingsForm.country.trim()) {
      formErrors.country = 'Country is required';
    }
    if (settingsForm.phone && !/^\+?[0-9\-\s()]+$/.test(settingsForm.phone)) {
      formErrors.phone = 'Invalid phone number format';
    }
    if (settingsForm.whatsappNumber && !/^\+?[0-9\-\s()]+$/.test(settingsForm.whatsappNumber)) {
      formErrors.whatsappNumber = 'Invalid WhatsApp number format';
    }
    if (settingsForm.instagramUsername) {
      const handle = settingsForm.instagramUsername.trim().replace(/^@/, '');
      if (!/^[a-zA-Z0-9_.]*$/.test(handle)) {
        formErrors.instagramUsername = 'Instagram username can only contain letters, numbers, underscores, and periods';
      } else if (handle.length > 30) {
        formErrors.instagramUsername = 'Instagram username must be under 30 characters';
      }
    }
    if (settingsForm.postalCode && !/^[a-zA-Z0-9\-\s]{3,10}$/.test(settingsForm.postalCode)) {
      formErrors.postalCode = 'Invalid postal code format';
    }

    // Validate operating times
    for (const day of Object.keys(settingsForm.businessHours)) {
      const sched = settingsForm.businessHours[day];
      if (sched.open) {
        const shift = sched.shifts?.[0];
        if (!shift || !shift.openTime || !shift.closeTime) {
          formErrors[`hours_${day}`] = 'Times must not be empty';
        } else if (shift.openTime >= shift.closeTime) {
          formErrors[`hours_${day}`] = 'Opening time must be before closing time';
        }
      }
    }

    if (Object.keys(formErrors).length > 0) {
      setSettingsErrors(formErrors);
      setSettingsLoading(false);
      return;
    }

    // Map username cleanly. Enforce connected flag to false and UserId to null initially (no fake OAuth)
    const submissionData = { ...settingsForm };
    if (settingsForm.instagramUsername && settingsForm.instagramUsername.trim()) {
      submissionData.instagramUsername = settingsForm.instagramUsername.trim().replace(/^@/, '');
    } else {
      submissionData.instagramUsername = null;
    }
    submissionData.instagramConnected = false;
    submissionData.instagramUserId = null;

    try {
      const data = await api.updateBusiness(business.id, submissionData);
      setBusiness(data);
      api.setCurrentBusiness(data);
      setSettingsSuccess(true);
      setError(null);
      setTimeout(() => {
        setActiveTab('overview');
      }, 1500);
    } catch (err) {
      console.error(err);
      if (err.details) {
        setSettingsErrors(err.details);
      } else {
        setSettingsErrors({ general: err.message || 'Failed to update workspace configuration settings.' });
      }
    } finally {
      setSettingsLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center space-y-4">
        <RefreshCw className="h-10 w-10 text-violet-500 animate-spin" />
        <p className="text-gray-400 text-sm">Synchronizing tenant workspace...</p>
      </div>
    );
  }

  const formattedDate = business?.createdAt
    ? new Date(business.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'N/A';

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-8 animate-fade-in-up">
      {/* Header with Switcher Tabs */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 pb-6 border-b border-white/5 gap-4">
        <div>
          <span className="text-xs font-bold text-violet-400 uppercase tracking-widest bg-violet-400/10 px-3 py-1 rounded-full">
            Active Workspace
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-white mt-3">
            Welcome, {business?.businessName || 'Partner'}
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            {activeTab === 'overview' 
              ? "Here's the current overview of your business workspace." 
              : "Manage profile, localization, and operating schedules for this tenant."}
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {/* Tab Selector */}
          <div className="bg-white/5 border border-white/10 p-1 rounded-xl flex items-center space-x-1">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-violet-600 text-white shadow-md shadow-violet-500/20'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Overview
            </button>
            <button
              onClick={handleOpenSettings}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-violet-600 text-white shadow-md shadow-violet-500/20'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Settings
            </button>
          </div>

          <button
            onClick={fetchLatestDetails}
            disabled={refreshing || activeTab === 'settings'}
            className="flex items-center space-x-2 bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 hover:text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Sync Workspace</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/25 rounded-xl text-sm text-amber-300">
          {error}
        </div>
      )}

      {activeTab === 'overview' ? (
        /* TAB 1: DASHBOARD OVERVIEW */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Sidebar details */}
          <div className="lg:col-span-1 space-y-6">
            <div className="glass-card rounded-2xl p-6 border border-white/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-violet-600/10 rounded-full blur-2xl pointer-events-none"></div>

              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-violet-500/15 p-2 rounded-xl border border-violet-500/20">
                  <Database className="h-5 w-5 text-violet-400" />
                </div>
                <h2 className="text-lg font-bold text-white">SaaS Tenant Details</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gray-500 block">
                    Tenant Identifier (business_id)
                  </span>
                  <div className="mt-1 flex items-center space-x-2">
                    <span className="text-xs font-mono bg-white/5 border border-white/5 px-2.5 py-1 rounded text-violet-300 select-all truncate block max-w-full">
                      {business?.id}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-3 py-2 border-b border-white/5">
                  <Building className="h-4 w-4 text-gray-500" />
                  <div className="min-w-0">
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Business Name</span>
                    <span className="text-xs font-medium text-white truncate block">{business?.businessName}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-3 py-2 border-b border-white/5">
                  <Briefcase className="h-4 w-4 text-gray-500" />
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Industry & Type</span>
                    <span className="text-xs font-medium text-white text-gradient">
                      {business?.industry || 'N/A'} ({business?.businessType || 'LLC'})
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-3 py-2 border-b border-white/5">
                  <Mail className="h-4 w-4 text-gray-500" />
                  <div className="min-w-0">
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Email</span>
                    <span className="text-xs font-medium text-white truncate block">{business?.email}</span>
                  </div>
                </div>

                {(business?.phone || business?.whatsappNumber) && (
                  <div className="flex items-center space-x-3 py-2 border-b border-white/5">
                    <Phone className="h-4 w-4 text-gray-500" />
                    <div>
                      <span className="text-[10px] text-gray-500 uppercase font-semibold block">Phone / WhatsApp</span>
                      <span className="text-xs font-medium text-white">
                        {business?.phone || 'N/A'} / {business?.whatsappNumber || 'N/A'}
                      </span>
                    </div>
                  </div>
                )}

                {business?.instagramUsername && (
                  <div className="flex items-center space-x-3 py-2 border-b border-white/5">
                    <InstagramIcon className="h-4 w-4 text-pink-400" />
                    <div>
                      <span className="text-[10px] text-gray-500 uppercase font-semibold block">Instagram Handle</span>
                      <div className="flex items-center space-x-2 mt-0.5">
                        <span className="text-xs font-bold text-pink-400">@{business.instagramUsername}</span>
                        <span className="text-[9px] font-bold text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 px-1.5 py-0.5 rounded">Not Connected</span>
                      </div>
                    </div>
                  </div>
                )}

                {business?.address && (
                  <div className="flex items-center space-x-3 py-2 border-b border-white/5">
                    <MapPin className="h-4 w-4 text-gray-500" />
                    <div className="min-w-0">
                      <span className="text-[10px] text-gray-500 uppercase font-semibold block">Headquarters</span>
                      <span className="text-xs font-medium text-white truncate block">{business.address}</span>
                      <span className="text-[10px] text-gray-400 block">{business.city}, {business.state} {business.postalCode}</span>
                    </div>
                  </div>
                )}

                <div className="flex items-center space-x-3 py-2 border-b border-white/5">
                  <ShieldCheck className="h-4 w-4 text-gray-500" />
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Plan Level</span>
                    <span className="inline-flex items-center text-[10px] font-bold bg-violet-500/10 text-violet-400 border border-violet-500/20 px-2 py-0.5 rounded-full mt-0.5 uppercase">
                      {business?.subscriptionPlan || 'FREE'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-3 py-2 border-b border-white/5">
                  <Globe className="h-4 w-4 text-gray-500" />
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Localization</span>
                    <span className="text-xs text-gray-300">
                      {business?.timezone || 'UTC'} | {business?.currency || 'USD'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-3 pt-2">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Provisioned On</span>
                    <span className="text-xs text-gray-300">{formattedDate}</span>
                  </div>
                </div>
              </div>
            </div>

            {business?.businessHours && (
              <div className="glass-card rounded-2xl p-6 border border-white/5 relative overflow-hidden">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="bg-violet-500/15 p-2 rounded-xl border border-violet-500/20">
                    <Clock className="h-5 w-5 text-violet-400" />
                  </div>
                  <h2 className="text-lg font-bold text-white">Operating Hours</h2>
                </div>
                <div className="space-y-2">
                  {Object.entries(business.businessHours).map(([day, sched]) => (
                    <div key={day} className="flex justify-between items-center text-xs py-1 border-b border-white/5 last:border-0">
                      <span className="capitalize text-gray-400 font-semibold">{day}</span>
                      <span className="text-white font-medium text-right">
                        {sched.open ? (
                          <span>{sched.shifts?.[0]?.openTime || sched.openTime} - {sched.shifts?.[0]?.closeTime || sched.closeTime}</span>
                        ) : (
                          <span className="text-gray-500">Closed</span>
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Main content grid columns */}
          <div className="lg:col-span-2 space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              
              <div className="glass-card rounded-2xl p-5 border border-white/5 flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-400 font-semibold block">Total Revenue</span>
                  <span className="text-2xl font-black text-white mt-1 block">$0.00</span>
                  <span className="text-[10px] text-emerald-400 mt-1 block font-medium">+0% this month</span>
                </div>
                <div className="bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20 text-emerald-400">
                  <DollarSign className="h-6 w-6" />
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 border border-white/5 flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-400 font-semibold block">Total Leads</span>
                  <span className="text-2xl font-black text-white mt-1 block">0</span>
                  <span className="text-[10px] text-violet-400 mt-1 block font-medium">Ready to import</span>
                </div>
                <div className="bg-violet-500/10 p-3 rounded-xl border border-violet-500/20 text-violet-400">
                  <BarChart2 className="h-6 w-6" />
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 border border-white/5 flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-400 font-semibold block">IG Enquiries</span>
                  <span className="text-2xl font-black text-white mt-1 block">0</span>
                  <span className="text-[10px] text-pink-400 mt-1 block font-medium">Connect IG account</span>
                </div>
                <div className="bg-pink-500/10 p-3 rounded-xl border border-pink-500/20 text-pink-400">
                  <InstagramIcon className="h-6 w-6" />
                </div>
              </div>

            </div>

            <div className="glass-card rounded-2xl p-6 border border-white/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-pink-500/5 rounded-full blur-3xl pointer-events-none"></div>

              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-pink-500/15 p-2 rounded-xl border border-pink-500/20">
                  <Sparkles className="h-5 w-5 text-pink-400 animate-pulse" />
                </div>
                <h2 className="text-lg font-bold text-white">Next Milestones Setup</h2>
              </div>

              <div className="space-y-4">
                <p className="text-sm text-gray-400">
                  The Revenue OS tenant is initialized successfully. Here are the modules ready for integration in the next phases:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                  <div className="p-4 bg-white/2 border border-white/5 rounded-xl flex items-start space-x-3 opacity-60">
                    <div className="p-1.5 bg-pink-500/10 rounded-lg text-pink-400 mt-0.5">
                      <InstagramIcon className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-white">Instagram Integration</h4>
                      <p className="text-xs text-gray-400 mt-1">OAuth connection, real-time message stream Webhooks.</p>
                    </div>
                  </div>

                  <div className="p-4 bg-white/2 border border-white/5 rounded-xl flex items-start space-x-3 opacity-60">
                    <div className="p-1.5 bg-violet-500/10 rounded-lg text-violet-400 mt-0.5">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-white">AI Automation Agent</h4>
                      <p className="text-xs text-gray-400 mt-1">Large Language Models answering business queries automatically.</p>
                    </div>
                  </div>

                  <div className="p-4 bg-white/2 border border-white/5 rounded-xl flex items-start space-x-3 opacity-60">
                    <div className="p-1.5 bg-emerald-500/10 rounded-lg text-emerald-400 mt-0.5">
                      <MessageSquare className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-white">Unified Conversational Inbox</h4>
                      <p className="text-xs text-gray-400 mt-1">Interactive real-time messenger with leads and customer support.</p>
                    </div>
                  </div>

                  <div className="p-4 bg-[#231a3d]/20 border border-white/5 rounded-xl flex items-start space-x-3 opacity-60">
                    <div className="p-1.5 bg-amber-500/10 rounded-lg text-amber-400 mt-0.5">
                      <DollarSign className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-white">Revenue Tracking</h4>
                      <p className="text-xs text-gray-400 mt-1">Stripe integration and analytics to link chats directly to sales.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      ) : (
        /* TAB 2: SETTINGS PROFILE EDITOR FORM */
        <form onSubmit={handleSaveSettings} className="space-y-8 animate-fade-in-up">
          {settingsSuccess && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center space-x-3 text-sm text-emerald-400 font-bold">
              <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0" />
              <span>Workspace configurations updated successfully! Returning to overview...</span>
            </div>
          )}

          {settingsErrors.general && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-sm text-red-300">
              {settingsErrors.general}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Card 1: Corporate Profile */}
            <div className="glass-card rounded-2xl p-6 border border-white/5 space-y-4">
              <div className="flex items-center space-x-3 mb-2 pb-2 border-b border-white/5">
                <Building className="h-5 w-5 text-violet-400" />
                <h3 className="text-md font-bold text-white">Corporate Profile</h3>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase">Business Name *</label>
                <input
                  name="businessName"
                  type="text"
                  required
                  value={settingsForm?.businessName}
                  onChange={handleSettingsChange}
                  className={`block w-full px-3.5 py-2 bg-white/5 border ${settingsErrors.businessName ? 'border-red-500/60 focus:border-red-500' : 'border-white/10 focus:border-violet-500'} rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-violet-500`}
                />
                {settingsErrors.businessName && <p className="text-xs text-red-400">{settingsErrors.businessName}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase">Industry *</label>
                  <select
                    name="industry"
                    value={settingsForm?.industry}
                    onChange={handleSettingsChange}
                    className="block w-full px-3 py-2 bg-[#17122b] border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-violet-500"
                  >
                    {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase">Business Type *</label>
                  <select
                    name="businessType"
                    value={settingsForm?.businessType}
                    onChange={handleSettingsChange}
                    className="block w-full px-3 py-2 bg-[#17122b] border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-violet-500"
                  >
                    {BUSINESS_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase">Description</label>
                <textarea
                  name="description"
                  rows="3"
                  value={settingsForm?.description}
                  onChange={handleSettingsChange}
                  className="block w-full px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-violet-500"
                />
              </div>
            </div>

            {/* Card 2: Contact & Social */}
            <div className="glass-card rounded-2xl p-6 border border-white/5 space-y-4">
              <div className="flex items-center space-x-3 mb-2 pb-2 border-b border-white/5">
                <Mail className="h-5 w-5 text-violet-400" />
                <h3 className="text-md font-bold text-white">Communications & Social</h3>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase">Ops Email *</label>
                <input
                  name="email"
                  type="email"
                  required
                  value={settingsForm?.email}
                  onChange={handleSettingsChange}
                  className={`block w-full px-3.5 py-2 bg-white/5 border ${settingsErrors.email ? 'border-red-500/60 focus:border-red-500' : 'border-white/10 focus:border-violet-500'} rounded-xl text-white text-sm focus:outline-none`}
                />
                {settingsErrors.email && <p className="text-xs text-red-400">{settingsErrors.email}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase">Phone Number</label>
                  <input
                    name="phone"
                    type="text"
                    value={settingsForm?.phone}
                    onChange={handleSettingsChange}
                    className={`block w-full px-3.5 py-2 bg-white/5 border ${settingsErrors.phone ? 'border-red-500/60 focus:border-red-500' : 'border-white/10 focus:border-violet-500'} rounded-xl text-white text-sm focus:outline-none`}
                  />
                  {settingsErrors.phone && <p className="text-xs text-red-400">{settingsErrors.phone}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase">WhatsApp</label>
                  <input
                    name="whatsappNumber"
                    type="text"
                    value={settingsForm?.whatsappNumber}
                    onChange={handleSettingsChange}
                    className={`block w-full px-3.5 py-2 bg-white/5 border ${settingsErrors.whatsappNumber ? 'border-red-500/60 focus:border-red-500' : 'border-white/10 focus:border-violet-500'} rounded-xl text-white text-sm focus:outline-none`}
                  />
                  {settingsErrors.whatsappNumber && <p className="text-xs text-red-400">{settingsErrors.whatsappNumber}</p>}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase">Instagram Username</label>
                <div className="flex items-center space-x-2">
                  <input
                    name="instagramUsername"
                    type="text"
                    value={settingsForm?.instagramUsername}
                    onChange={handleSettingsChange}
                    placeholder="@handle"
                    className={`block w-full px-3.5 py-2 bg-white/5 border ${settingsErrors.instagramUsername ? 'border-red-500/60 focus:border-red-500' : 'border-white/10 focus:border-violet-500'} rounded-xl text-white text-sm focus:outline-none`}
                  />
                  <button
                    type="button"
                    disabled
                    className="px-4 py-2 bg-pink-500/10 border border-pink-500/20 text-pink-400 rounded-lg text-xs font-bold shrink-0 opacity-60 cursor-not-allowed"
                  >
                    OAuth Link
                  </button>
                </div>
                {settingsErrors.instagramUsername && <p className="text-xs text-red-400">{settingsErrors.instagramUsername}</p>}
                {settingsForm?.instagramUsername && (
                  <div className="text-[10px] text-yellow-400">
                    Handle entered. Integration requires completed OAuth authorization. Current Connection: <b>Not Connected</b>.
                  </div>
                )}
              </div>
            </div>

            {/* Card 3: Office Address */}
            <div className="glass-card rounded-2xl p-6 border border-white/5 space-y-4">
              <div className="flex items-center space-x-3 mb-2 pb-2 border-b border-white/5">
                <MapPin className="h-5 w-5 text-violet-400" />
                <h3 className="text-md font-bold text-white">Office Address</h3>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase">Street Address</label>
                <input
                  name="address"
                  type="text"
                  value={settingsForm?.address}
                  onChange={handleSettingsChange}
                  className="block w-full px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase">City</label>
                  <input
                    name="city"
                    type="text"
                    value={settingsForm?.city}
                    onChange={handleSettingsChange}
                    className="block w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase">State</label>
                  <input
                    name="state"
                    type="text"
                    value={settingsForm?.state}
                    onChange={handleSettingsChange}
                    className="block w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase">Postal Code</label>
                  <input
                    name="postalCode"
                    type="text"
                    value={settingsForm?.postalCode}
                    onChange={handleSettingsChange}
                    className={`block w-full px-3 py-2 bg-white/5 border ${settingsErrors.postalCode ? 'border-red-500/60 focus:border-red-500' : 'border-white/10' } rounded-xl text-white text-sm`}
                  />
                  {settingsErrors.postalCode && <p className="text-xs text-red-400">{settingsErrors.postalCode}</p>}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase">Country *</label>
                <input
                  name="country"
                  type="text"
                  required
                  value={settingsForm?.country}
                  onChange={handleSettingsChange}
                  className={`block w-full px-3.5 py-2 bg-white/5 border ${settingsErrors.country ? 'border-red-500/60 focus:border-red-500' : 'border-white/10'} rounded-xl text-white text-sm`}
                />
                {settingsErrors.country && <p className="text-xs text-red-400">{settingsErrors.country}</p>}
              </div>
            </div>

            {/* Card 4: System & Hours settings */}
            <div className="glass-card rounded-2xl p-6 border border-white/5 space-y-4">
              <div className="flex items-center space-x-3 mb-2 pb-2 border-b border-white/5">
                <Clock className="h-5 w-5 text-violet-400" />
                <h3 className="text-md font-bold text-white">System Settings & Operating Hours</h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase">Timezone</label>
                  <select
                    name="timezone"
                    value={settingsForm?.timezone}
                    onChange={handleSettingsChange}
                    className="block w-full px-3 py-2 bg-[#17122b] border border-white/10 rounded-xl text-white text-sm"
                  >
                    {TIMEZONES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase">Currency</label>
                  <select
                    name="currency"
                    value={settingsForm?.currency}
                    onChange={handleSettingsChange}
                    className="block w-full px-3 py-2 bg-[#17122b] border border-white/10 rounded-xl text-white text-sm"
                  >
                    {CURRENCIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
              </div>

              <div className="py-2 border-b border-white/5">
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    name="aiEnabled"
                    type="checkbox"
                    checked={settingsForm?.aiEnabled}
                    onChange={handleSettingsChange}
                    className="h-4 w-4 rounded border-white/10 text-violet-600 focus:ring-violet-500/40 bg-[#17122b]"
                  />
                  <span className="text-xs font-bold text-white">Enable AI Agent Responses</span>
                </label>
              </div>

              <div className="space-y-3">
                <span className="text-xs font-bold text-gray-400 uppercase block">Weekly Scheduler</span>
                <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                  {DAYS_OF_WEEK.map((day) => {
                    const sched = settingsForm?.businessHours?.[day.key] || { open: false, shifts: [] };
                    return (
                      <div key={day.key} className="flex items-center justify-between p-2 rounded-lg bg-white/2 border border-white/5">
                        <div className="flex items-center space-x-2 w-[100px]">
                          <input
                            type="checkbox"
                            checked={sched.open}
                            onChange={() => handleSettingsHoursToggle(day.key)}
                            className="h-3.5 w-3.5 border-white/10 text-violet-600 focus:ring-violet-500/40 bg-[#17122b]"
                          />
                          <span className="text-xs font-semibold text-white capitalize">{day.key.substring(0, 3)}</span>
                        </div>

                        {sched.open ? (
                          <div className="flex flex-col items-end">
                            <div className="flex items-center space-x-1.5">
                              <input
                                type="time"
                                value={sched.shifts?.[0]?.openTime || '09:00'}
                                onChange={(e) => handleSettingsHoursChange(day.key, 'openTime', e.target.value)}
                                className="bg-[#17122b] border border-white/10 rounded px-1.5 py-0.5 text-[10px] text-white"
                              />
                              <span className="text-[10px] text-gray-500">to</span>
                              <input
                                type="time"
                                value={sched.shifts?.[0]?.closeTime || '17:00'}
                                onChange={(e) => handleSettingsHoursChange(day.key, 'closeTime', e.target.value)}
                                className="bg-[#17122b] border border-white/10 rounded px-1.5 py-0.5 text-[10px] text-white"
                              />
                            </div>
                            {settingsErrors[`hours_${day.key}`] && (
                              <span className="text-[9px] text-red-400 mt-0.5">{settingsErrors[`hours_${day.key}`]}</span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[10px] text-gray-500">Closed</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-white/5">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className="px-4 py-2 border border-white/10 hover:bg-white/2 rounded-xl text-xs font-bold text-gray-300 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={settingsLoading}
              className="flex items-center space-x-2 px-6 py-2 bg-gradient-to-r from-violet-600 to-pink-500 hover:from-violet-500 hover:to-pink-400 text-white rounded-xl text-xs font-black shadow-lg cursor-pointer disabled:opacity-50"
            >
              {settingsLoading ? (
                <>
                  <RefreshCw className="animate-spin h-3.5 w-3.5" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <span>Save Changes</span>
                  <CheckCircle className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
