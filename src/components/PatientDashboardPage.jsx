import React, { useEffect, useRef, useState } from 'react';
import {
  LayoutGrid,
  Calendar,
  BarChart3,
  Pill,
  FileText,
  CreditCard,
  Apple,
  MessageSquare,
  Bell,
  ChevronDown,
  ChevronRight,
  Heart,
  Clock,
  MapPin,
  Check,
  Activity,
  FlaskConical,
  HeartHandshake,
  Stethoscope,
  LogOut,
  UserPlus,
  Droplets,
  Scale,
  User,
  Pencil,
} from 'lucide-react';
import BloomLogo from './BloomLogo';
import MyAppointmentPage from './MyAppointmentPage';
import ReportsPage from './ReportsPage';
import MedicationPage from './MedicationPage';
import HealthRecordsPage from './HealthRecordsPage';
import PaymentsPage from './PaymentsPage';
import DietPage from './DietPage';
import { formatDisplayDate } from '../utils/dates';

const NAV_TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'appointments', label: 'My Appointment', icon: Calendar },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'medication', label: 'Medication', icon: Pill },
  { id: 'records', label: 'Health Records', icon: FileText },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'diet', label: 'Diet', icon: Apple },
];

function MiniSparkline({ points = '0,16 12,12 22,15 32,7 42,14 54,10 66,15 78,12' }) {
  return (
    <svg viewBox="0 0 80 22" className="w-20 h-5 mx-auto mt-2" fill="none">
      <polyline
        points={points}
        stroke="#64748B"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function PatientDashboardPage({
  patient,
  activeTab: controlledTab,
  onTabChange,
  onNavigatePath,
  onEditProfile,
  onNewRegistration,
  onLogout,
}) {
  const [internalTab, setInternalTab] = useState('dashboard');
  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = (tabId) => {
    if (onTabChange) {
      onTabChange(tabId);
    } else {
      setInternalTab(tabId);
    }
  };
  const [hoveredMenu, setHoveredMenu] = useState(null); // 'messages' | 'notifications' | 'profile' | null
  const [pinnedMenu, setPinnedMenu] = useState(null); // 'messages' | 'notifications' | 'profile' | null
  const [selectedDetail, setSelectedDetail] = useState(null);
  const topControlsRef = useRef(null);

  const openMenu = pinnedMenu || hoveredMenu;

  const handleMenuEnter = (name) => {
    setHoveredMenu(name);
    if (pinnedMenu && pinnedMenu !== name) {
      setPinnedMenu(null);
    }
  };

  const handleMenuLeave = (name) => {
    setHoveredMenu((prev) => (prev === name ? null : prev));
  };

  const handleMenuClick = (name) => {
    if (pinnedMenu === name) {
      setPinnedMenu(null);
      setHoveredMenu(null);
    } else {
      setPinnedMenu(name);
      setHoveredMenu(name);
    }
  };

  const closeAllMenus = () => {
    setPinnedMenu(null);
    setHoveredMenu(null);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (topControlsRef.current && !topControlsRef.current.contains(e.target)) {
        closeAllMenus();
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        closeAllMenus();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const patientName = patient?.name || 'Sarah Johnson';
  const initials = patientName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');

  const vitals = [
    {
      label: 'Heart Rate',
      value: '72',
      unit: 'bpm',
      status: 'Normal',
      icon: Heart,
      points: '0,15 12,13 22,16 32,6 40,17 50,11 62,14 78,12',
    },
    {
      label: 'Blood Pressure',
      value: '118/76',
      unit: 'mmHg',
      status: 'Normal',
      icon: Droplets,
      points: '0,14 14,15 26,10 38,14 50,8 62,13 78,11',
    },
    {
      label: 'Weight',
      value: '68',
      unit: 'kg',
      status: 'Normal',
      icon: Scale,
      points: '0,16 14,13 28,15 40,9 52,14 66,11 78,13',
    },
    {
      label: 'BMI',
      value: '22.1',
      unit: '',
      status: 'Normal',
      icon: User,
      points: '0,14 15,12 28,15 42,8 56,14 68,11 78,13',
    },
  ];

  const recentTests = [
    { name: 'Blood Test (CBC)', date: '18 May, 2024', status: 'Completed' },
    { name: 'Lipid Profile', date: '16 May, 2024', status: 'Completed' },
    { name: 'ECG', date: '15 May, 2024', status: 'Completed' },
  ];

  const recentActivity = [
    {
      title: 'Appointment Booked',
      subtitle: 'Dr. James Wilson - Cardiologist',
      time: 'Today, 10:30 AM',
      icon: Calendar,
    },
    {
      title: 'Medication Updated',
      subtitle: 'Paracetamol 500mg',
      time: '18 May, 2024',
      icon: Pill,
    },
    {
      title: 'Test Result Available',
      subtitle: 'Lipid Profile - Normal',
      time: '17 May, 2024',
      icon: FileText,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F8FC] text-slate-800 flex flex-col justify-between pb-6">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
          <div className="flex items-center">
            <BloomLogo size="sm" />
          </div>

          {/* Center Nav Pills */}
          <nav className="hidden xl:flex items-center gap-1 bg-slate-50/90 border border-slate-200/70 rounded-2xl p-1">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                    isActive
                      ? 'bg-[#E5F2FA] text-[#1C6BA0] font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div ref={topControlsRef} className="flex items-center gap-2.5 relative">
            {/* Messages Dropdown */}
            <div
              onMouseEnter={() => handleMenuEnter('messages')}
              onMouseLeave={() => handleMenuLeave('messages')}
              className="relative"
            >
              <button
                type="button"
                onClick={() => handleMenuClick('messages')}
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition ${
                  openMenu === 'messages'
                    ? 'border-bloom-teal bg-teal-50 text-bloom-teal'
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
                }`}
                aria-label="Messages"
              >
                <MessageSquare className="w-4 h-4" />
              </button>

              {openMenu === 'messages' && (
                <div className="absolute right-0 top-full pt-2 z-50">
                  <div className="w-72 bg-white rounded-2xl shadow-xl border border-slate-100 p-3.5 text-xs">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <span className="font-bold text-slate-800">
                        Care Team Messages
                      </span>
                      <span className="text-[10px] font-semibold text-bloom-teal">
                        Up to date
                      </span>
                    </div>
                    <div className="py-2.5 text-slate-600 leading-relaxed">
                      <div className="font-semibold text-slate-800">
                        Dr. James Wilson (Cardiology)
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Your next consultation is confirmed for 10:30 AM. Please
                        bring your latest CBC report.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Notifications Dropdown */}
            <div
              onMouseEnter={() => handleMenuEnter('notifications')}
              onMouseLeave={() => handleMenuLeave('notifications')}
              className="relative"
            >
              <button
                type="button"
                onClick={() => handleMenuClick('notifications')}
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition relative ${
                  openMenu === 'notifications'
                    ? 'border-bloom-teal bg-teal-50 text-bloom-teal'
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
                }`}
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  3
                </span>
              </button>

              {openMenu === 'notifications' && (
                <div className="absolute right-0 top-full pt-2 z-50">
                  <div className="w-72 bg-white rounded-2xl shadow-xl border border-slate-100 p-3 text-xs">
                    <div className="font-bold text-slate-800 pb-2 border-b border-slate-100">
                      Notifications (3)
                    </div>
                    <div className="divide-y divide-slate-100">
                      <div className="py-2">
                        <div className="font-semibold text-slate-700">
                          Registration Confirmed
                        </div>
                        <div className="text-slate-500">
                          {patientName} ({patient?.id || 'BH-1001'}) is active.
                        </div>
                      </div>
                      <div className="py-2">
                        <div className="font-semibold text-slate-700">
                          Appointment Confirmed
                        </div>
                        <div className="text-slate-500">
                          Dr. James Wilson · 10:30 AM
                        </div>
                      </div>
                      <div className="py-2">
                        <div className="font-semibold text-slate-700">
                          Lipid Profile Ready
                        </div>
                        <div className="text-slate-500">Status: Normal</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div
              onMouseEnter={() => handleMenuEnter('profile')}
              onMouseLeave={() => handleMenuLeave('profile')}
              className="relative"
            >
              <button
                type="button"
                onClick={() => handleMenuClick('profile')}
                className={`flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-full border transition ${
                  openMenu === 'profile'
                    ? 'bg-slate-50 border-slate-200'
                    : 'hover:bg-slate-50 border-transparent hover:border-slate-200'
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-bloom-teal to-sky-600 text-white text-xs font-bold flex items-center justify-center">
                  {initials || 'SJ'}
                </div>
                <div className="text-left hidden sm:block leading-tight">
                  <div className="text-xs font-bold text-slate-800">{patientName}</div>
                  <div className="text-[10px] text-slate-500">
                    Patient{patient?.id ? ` · ${patient.id}` : ''}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {openMenu === 'profile' && (
                <div className="absolute right-0 top-full pt-2 z-50">
                  <div className="w-52 bg-white rounded-2xl shadow-xl border border-slate-100 p-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        closeAllMenus();
                        onEditProfile();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-50 text-slate-700 font-medium"
                    >
                      <Pencil className="w-3.5 h-3.5 text-bloom-blue" />
                      <span>Edit Profile</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closeAllMenus();
                        onNewRegistration();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-50 text-slate-700 font-medium"
                    >
                      <UserPlus className="w-3.5 h-3.5 text-bloom-teal" />
                      <span>New Patient Registration</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closeAllMenus();
                        onLogout();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-rose-50 text-rose-600 font-medium"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1380px] w-full mx-auto px-4 sm:px-6 pt-5 flex-1">
        {activeTab === 'appointments' ? (
          <MyAppointmentPage patient={patient} onNavigatePath={onNavigatePath} />
        ) : activeTab === 'reports' ? (
          <ReportsPage />
        ) : activeTab === 'medication' ? (
          <MedicationPage />
        ) : activeTab === 'records' ? (
          <HealthRecordsPage patient={patient} />
        ) : activeTab === 'payments' ? (
          <PaymentsPage patient={patient} onViewProfile={onEditProfile} />
        ) : activeTab === 'diet' ? (
          <DietPage patient={patient} />
        ) : activeTab === 'dashboard' ? (
          <div className="space-y-4">
            {/* Hero Welcome Banner */}
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#F4F8FE] via-[#EEF5FD] to-[#E6F0FC] border border-slate-200/70 px-6 py-5 sm:px-8 sm:py-6 flex items-center justify-between">
              <div className="flex items-center gap-5">
                <div className="hidden sm:flex w-14 h-14 rounded-2xl bg-white/80 border border-blue-100 items-center justify-center text-[#8FB3DF] shadow-2xs">
                  <HeartHandshake className="w-8 h-8" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                    Welcome, {patientName}!
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    Your health is our priority.
                    <br />
                    Stay healthy, stay happy! ♡
                  </p>
                </div>
              </div>

              <div className="hidden md:flex items-center gap-4 text-[#93B3DB] opacity-80">
                <Activity className="w-10 h-10" />
                <Stethoscope className="w-11 h-11" />
              </div>
            </section>

            {/* Row 1: Today's Appointment + Health Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Today's Appointment */}
              <section className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-700" />
                    <h2 className="text-sm font-bold text-slate-900">
                      Today&apos;s Appointment
                    </h2>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-semibold text-slate-600">
                    1 Appointment
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setSelectedDetail({
                      title: "Today's Appointment Details",
                      body: 'Dr. James Wilson (Cardiologist) · 20 May, 2024 at 10:30 AM · City Hospital. Status: Confirmed.',
                    })
                  }
                  className="w-full text-left rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-slate-50 p-3.5 flex items-center justify-between gap-3 transition"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-sky-100 to-teal-50 border border-slate-200 flex items-center justify-center text-bloom-teal font-bold text-base shrink-0">
                      JW
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        Dr. James Wilson
                      </div>
                      <div className="text-xs text-slate-500">Cardiologist</div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 mt-1.5">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {formatDisplayDate(0).date}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" /> 10:30 AM
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> City Hospital
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                      <Check className="w-3 h-3" /> Confirmed
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                </button>

                <div className="mt-3 rounded-xl bg-slate-50 border border-slate-100 px-3.5 py-2.5 flex items-center gap-2 text-xs text-slate-600">
                  <Heart className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>Keep your documents ready for a smooth consultation.</span>
                </div>
              </section>

              {/* Health Summary */}
              <section className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-slate-700" />
                    <h2 className="text-sm font-bold text-slate-900">Health Summary</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('records')}
                    className="text-xs font-medium text-slate-500 hover:text-bloom-teal"
                  >
                    View All
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {vitals.map((v) => {
                    const Icon = v.icon;
                    return (
                      <div
                        key={v.label}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-3 text-center flex flex-col justify-between"
                      >
                        <div className="flex items-center justify-center gap-1 text-[11px] font-medium text-slate-600">
                          <Icon className="w-3 h-3 text-slate-500" />
                          <span>{v.label}</span>
                        </div>
                        <div className="mt-2">
                          <span className="text-lg font-bold text-slate-900">
                            {v.value}
                          </span>
                          {v.unit && (
                            <span className="text-[11px] text-slate-500 ml-1">
                              {v.unit}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-medium text-slate-600 mt-0.5">
                          {v.status}
                        </div>
                        <MiniSparkline points={v.points} />
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Row 2: Recent Tests, Upcoming Appointments, Recent Activity */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Recent Tests */}
              <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5">
                <div className="flex items-center justify-between mb-3.5">
                  <div className="flex items-center gap-2">
                    <FlaskConical className="w-4 h-4 text-slate-700" />
                    <h2 className="text-sm font-bold text-slate-900">Recent Tests</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('reports')}
                    className="text-xs font-medium text-slate-500 hover:text-bloom-teal"
                  >
                    View All
                  </button>
                </div>

                <div className="divide-y divide-slate-100">
                  {recentTests.map((test) => (
                    <div
                      key={test.name}
                      className="py-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/70 flex items-center justify-center text-slate-600">
                          <Activity className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-800">
                            {test.name}
                          </div>
                          <div className="text-[11px] text-slate-500">{test.date}</div>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 text-[11px] font-semibold text-slate-600">
                        {test.status}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Upcoming Appointments */}
              <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3.5">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-700" />
                      <h2 className="text-sm font-bold text-slate-900">
                        Upcoming Appointments
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('appointments')}
                      className="text-xs font-medium text-slate-500 hover:text-bloom-teal"
                    >
                      View All
                    </button>
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5 flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 shrink-0">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        Dr. James Wilson
                      </div>
                      <div className="text-[11px] text-slate-500">Cardiologist</div>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-500 mt-1.5">
                        <span>{formatDisplayDate(0).date}</span>
                        <span>· 10:30 AM</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> City Hospital
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('appointments')}
                  className="mt-3 w-full py-2 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition"
                >
                  View Details
                </button>
              </section>

              {/* Recent Activity */}
              <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5">
                <div className="flex items-center justify-between mb-3.5">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-slate-700" />
                    <h2 className="text-sm font-bold text-slate-900">
                      Recent Activity
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('records')}
                    className="text-xs font-medium text-slate-500 hover:text-bloom-teal"
                  >
                    View All
                  </button>
                </div>

                <div className="divide-y divide-slate-100">
                  {recentActivity.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.title}
                        className="py-2.5 flex items-start justify-between gap-2"
                      >
                        <div className="flex items-start gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/70 flex items-center justify-center text-slate-600 shrink-0">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-800">
                              {item.title}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {item.subtitle}
                            </div>
                          </div>
                        </div>
                        <span className="text-[10px] text-slate-400 whitespace-nowrap pt-0.5">
                          {item.time}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Health Tip Footer Banner */}
            <section className="rounded-2xl bg-gradient-to-r from-[#F4F8FE] to-[#ECF4FC] border border-slate-200/70 px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-full bg-white/90 border border-blue-100 flex items-center justify-center text-[#5B84B1] shrink-0">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">Health Tip:</div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Drink plenty of water, eat nutritious food and get regular exercise.
                    <br className="hidden sm:inline" /> A healthy lifestyle keeps you strong!
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 self-end sm:self-center">
                <div className="w-8 h-8 rounded-full bg-white/90 border border-blue-100 flex items-center justify-center text-[#5B84B1]">
                  <Heart className="w-4 h-4" />
                </div>
                <div className="text-xs leading-tight">
                  <div className="font-bold text-slate-900">Take care.</div>
                  <div className="text-[11px] text-slate-500">
                    Your BloomLife Hospital Team
                  </div>
                </div>
              </div>
            </section>
          </div>
        ) : (
          /* Secondary Tab View (Appointments / Reports / Medication / Health Records / Payments / Diet) */
          <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {NAV_TABS.find((t) => t.id === activeTab)?.label}
                </h2>
                <p className="text-xs text-slate-500">
                  Patient: <strong>{patientName}</strong> ({patient?.id || 'BH-1001'})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('dashboard')}
                className="px-3.5 py-1.5 rounded-xl bg-[#E5F2FA] text-[#1C6BA0] text-xs font-semibold"
              >
                Back to Dashboard
              </button>
            </div>

            {activeTab === 'records' && (
              <div className="mt-5 space-y-5 text-xs">
                <div>
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2.5">
                    Personal Information
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-slate-400 font-medium">Patient ID</div>
                      <div className="font-bold text-slate-800 mt-1">
                        {patient?.id || 'BH-1001'}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-slate-400 font-medium">Full Name</div>
                      <div className="font-bold text-slate-800 mt-1">
                        {patientName}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-slate-400 font-medium">Gender &amp; Age</div>
                      <div className="font-bold text-slate-800 mt-1">
                        {patient?.gender || 'Not specified'} · {patient?.age || 'N/A'}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-slate-400 font-medium">Blood Group</div>
                      <div className="font-bold text-slate-800 mt-1">
                        {patient?.bloodGroup || 'N/A'}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-slate-400 font-medium">Phone Number</div>
                      <div className="font-bold text-slate-800 mt-1">
                        {patient?.phone || patient?.phoneNumber || 'Not provided'}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-slate-400 font-medium">Email Address</div>
                      <div className="font-bold text-slate-800 mt-1 break-all">
                        {patient?.emailAddress || patient?.accountEmail || 'Not provided'}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-slate-400 font-medium">Nationality / Marital</div>
                      <div className="font-bold text-slate-800 mt-1">
                        {patient?.nationality || 'N/A'} · {patient?.maritalStatus || 'N/A'}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-slate-400 font-medium">Occupation</div>
                      <div className="font-bold text-slate-800 mt-1">
                        {patient?.occupation || 'Not provided'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="text-xs font-bold text-slate-800 mb-1.5">
                      Address Information
                    </div>
                    <div className="text-slate-600 space-y-1">
                      <div>
                        <span className="font-semibold text-slate-700">Permanent: </span>
                        {[
                          patient?.permAddress,
                          patient?.permCity,
                          patient?.permState,
                          patient?.permPincode,
                          patient?.permCountry,
                        ]
                          .filter(Boolean)
                          .join(', ') || 'Not provided'}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-700">Communication: </span>
                        {[
                          patient?.commAddress,
                          patient?.commCity,
                          patient?.commState,
                          patient?.commPincode,
                          patient?.commCountry,
                        ]
                          .filter(Boolean)
                          .join(', ') || 'Not provided'}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="text-xs font-bold text-slate-800 mb-1.5">
                      Emergency Contact &amp; Family ({patient?.familyCount ?? 0})
                    </div>
                    <div className="text-slate-600 space-y-1">
                      <div>
                        <span className="font-semibold text-slate-700">Emergency: </span>
                        {patient?.emergencyName
                          ? `${patient.emergencyName} (${patient.emergencyRelationship || 'Contact'}) · ${patient.emergencyPhone || ''}`
                          : 'Not provided'}
                      </div>
                      {patient?.familyMembers?.length > 0 && (
                        <div>
                          <span className="font-semibold text-slate-700">Family: </span>
                          {patient.familyMembers
                            .map(
                              (m) =>
                                `${m.firstName} ${m.lastName} (${m.relationship || 'Family'}${m.bloodGroup ? ` · ${m.bloodGroup}` : ''})`
                            )
                            .join(', ')}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab !== 'records' && (
              <div className="mt-5 text-xs text-slate-600 space-y-3">
                <p>
                  Showing frontend sample records for{' '}
                  <strong>{patientName}</strong> in{' '}
                  <strong>{NAV_TABS.find((t) => t.id === activeTab)?.label}</strong>.
                </p>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-800">
                      Dr. James Wilson — Cardiology Consultation
                    </div>
                    <div className="text-slate-500 mt-0.5">
                      20 May, 2024 · 10:30 AM · City Hospital
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                    Active
                  </span>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Bottom Pill Navigation Bar (as shown in the reference screenshot) */}
      <div className="max-w-[1380px] w-full mx-auto px-4 sm:px-6 mt-5 flex justify-center">
        <nav className="inline-flex flex-wrap items-center justify-center gap-1 bg-white border border-slate-200/80 shadow-sm rounded-2xl p-1.5">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                  isActive
                    ? 'bg-[#E5F2FA] text-[#1C6BA0] font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Quick Detail Modal */}
      {selectedDetail && (
        <div
          onClick={() => setSelectedDetail(null)}
          className="fixed inset-0 z-50 bg-slate-900/35 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onMouseLeave={() => setSelectedDetail(null)}
            className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-md w-full p-5"
          >
            <h3 className="text-sm font-bold text-slate-900">
              {selectedDetail.title}
            </h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              {selectedDetail.body}
            </p>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                className="px-4 py-1.5 rounded-lg bg-bloom-teal text-white text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
