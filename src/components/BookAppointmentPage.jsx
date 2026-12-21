import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Stethoscope,
  Sparkles,
  LayoutGrid,
  X,
  Check,
  CheckCircle2,
  Star,
  Info,
  ChevronRight,
  Calendar,
  Clock,
  MapPin,
  Bot,
} from 'lucide-react';
import {
  FEATURED_DEPARTMENT_IDS,
  getDepartmentById,
  getDoctorsForDepartment,
  recommendFromSymptoms,
} from '../data/hospitalCatalog';
import AllDepartmentsPage from './AllDepartmentsPage';
import { getUpcomingDateOptions } from '../utils/dates';

const POPULAR_SYMPTOMS = [
  'Fever',
  'Headache',
  'Stomach pain',
  'Cough',
  'Skin rash',
  'Joint pain',
];

const BOOKING_DATES = getUpcomingDateOptions();

const TIME_SLOTS = [
  '09:00 AM',
  '09:30 AM',
  '10:30 AM',
  '11:00 AM',
  '02:00 PM',
  '02:30 PM',
  '03:00 PM',
  '03:30 PM',
];

const WIZARD_STEPS = [
  { id: 1, label: 'Search & Select' },
  { id: 2, label: 'Date & Time' },
  { id: 3, label: 'Visit Details' },
  { id: 4, label: 'Review & Confirm' },
];

export default function BookAppointmentPage({
  patient,
  initialDoctor,
  initialDepartment,
  onNavigatePath,
  onBackToAppointments,
  onConfirmBooking,
}) {
  const [wizardStep, setWizardStep] = useState(1);
  const [searchMode, setSearchMode] = useState(
    initialDepartment ? 'manual' : 'ai'
  ); // 'ai' | 'manual'
  const [showAllDepartments, setShowAllDepartments] = useState(
    () => window.location.pathname === '/appointments/departments'
  );

  const [symptomText, setSymptomText] = useState(
    'I have headache and fever for 2 days'
  );
  const [aiQuery, setAiQuery] = useState('I have headache and fever for 2 days');

  const [selectedDeptId, setSelectedDeptId] = useState(
    () => initialDepartment || 'general-medicine'
  );

  const aiRecommendation = useMemo(
    () => recommendFromSymptoms(aiQuery),
    [aiQuery]
  );

  const activeDepartment = useMemo(
    () =>
      searchMode === 'ai'
        ? aiRecommendation.department
        : getDepartmentById(selectedDeptId),
    [searchMode, aiRecommendation, selectedDeptId]
  );

  const departmentDoctors = useMemo(
    () => getDoctorsForDepartment(activeDepartment.id),
    [activeDepartment.id]
  );

  const [selectedDoctorId, setSelectedDoctorId] = useState(
    () => initialDoctor?.id || departmentDoctors[0]?.id || 'doc-1'
  );

  const selectedDoctor = useMemo(() => {
    if (searchMode === 'ai') return aiRecommendation.doctor;
    return (
      departmentDoctors.find((d) => d.id === selectedDoctorId) ||
      departmentDoctors[0]
    );
  }, [searchMode, aiRecommendation, departmentDoctors, selectedDoctorId]);

  // Step 2: Date & Time
  const [selectedDateLabel, setSelectedDateLabel] = useState(
    BOOKING_DATES[0].label
  );
  const [selectedSlot, setSelectedSlot] = useState('10:30 AM');

  // Step 3: Visit Details
  const [visitType, setVisitType] = useState('OPD – In Person');
  const [visitNotes, setVisitNotes] = useState('');

  if (showAllDepartments) {
    return (
      <AllDepartmentsPage
        selectedDepartmentId={selectedDeptId}
        onSelectDepartment={(dept) => {
          setSelectedDeptId(dept.id);
          const docs = getDoctorsForDepartment(dept.id);
          setSelectedDoctorId(docs[0]?.id || '');
          setSearchMode('manual');
          setShowAllDepartments(false);
          if (onNavigatePath) onNavigatePath('/appointments/book');
        }}
        onBackToBookAppointment={() => {
          setShowAllDepartments(false);
          if (onNavigatePath) onNavigatePath('/appointments/book');
        }}
        onTryAiSearch={() => {
          setSearchMode('ai');
          setShowAllDepartments(false);
          if (onNavigatePath) onNavigatePath('/appointments/book');
        }}
      />
    );
  }

  const featuredDepartments = FEATURED_DEPARTMENT_IDS.map((id) =>
    getDepartmentById(id)
  );

  const handleFindDoctors = (e) => {
    e.preventDefault();
    setAiQuery(symptomText.trim() || 'fever');
  };

  const handlePopularChip = (chip) => {
    setSymptomText(chip);
    setAiQuery(chip);
  };

  const handleFinalConfirm = () => {
    const chosenDate =
      BOOKING_DATES.find((d) => d.label === selectedDateLabel) ||
      BOOKING_DATES[0];
    onConfirmBooking({
      doctor: selectedDoctor.name,
      initials: selectedDoctor.initials,
      specialty: activeDepartment.shortName || activeDepartment.name,
      department: activeDepartment.shortName || activeDepartment.name,
      date: chosenDate.date,
      day: chosenDate.day,
      time: selectedSlot,
      visitType,
      notes: visitNotes,
    });
  };

  return (
    <div className="space-y-4">
      {/* Back link */}
      <button
        type="button"
        onClick={onBackToAppointments}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-bloom-teal hover:underline"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to My Appointment</span>
      </button>

      {/* Header + 4-Step Stepper */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-center text-bloom-teal shrink-0">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Book Appointment
            </h1>
            <p className="text-xs text-slate-500">
              Schedule your visit in a few easy steps.
            </p>
          </div>
        </div>

        {/* Stepper */}
        <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-4 flex-1 max-w-2xl">
          {WIZARD_STEPS.map((st, idx) => {
            const isActive = wizardStep === st.id;
            const isCompleted = wizardStep > st.id;
            return (
              <React.Fragment key={st.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (st.id <= wizardStep) setWizardStep(st.id);
                  }}
                  className="flex flex-col items-center gap-1 group shrink-0"
                >
                  <div
                    className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center border transition ${
                      isActive || isCompleted
                        ? 'bg-bloom-teal border-bloom-teal text-white'
                        : 'bg-white border-slate-300 text-slate-500'
                    }`}
                  >
                    {isCompleted ? <Check className="w-3.5 h-3.5" /> : st.id}
                  </div>
                  <span
                    className={`text-[11px] font-semibold whitespace-nowrap ${
                      isActive
                        ? 'text-bloom-teal'
                        : isCompleted
                        ? 'text-slate-700'
                        : 'text-slate-500'
                    }`}
                  >
                    {st.label}
                  </span>
                </button>
                {idx < WIZARD_STEPS.length - 1 && (
                  <div
                    className={`h-0.5 flex-1 min-w-[20px] rounded-full ${
                      wizardStep > st.id ? 'bg-bloom-teal' : 'bg-slate-200'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* STEP 1: Search & Select */}
      {wizardStep === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Left Panel */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between">
            <div>
              {/* Mode Switcher Tabs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                <button
                  type="button"
                  onClick={() => setSearchMode('ai')}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition ${
                    searchMode === 'ai'
                      ? 'bg-[#EEF0FF] border-[#A5B4FC] shadow-2xs'
                      : 'bg-slate-50/70 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="w-9 h-9 rounded-lg bg-white border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      AI Health Search
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Describe your symptoms
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSearchMode('manual')}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition ${
                    searchMode === 'manual'
                      ? 'bg-[#EEF0FF] border-[#A5B4FC] shadow-2xs'
                      : 'bg-slate-50/70 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-indigo-600 shrink-0">
                    <LayoutGrid className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Select Manually
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Choose department directly
                    </div>
                  </div>
                </button>
              </div>

              {searchMode === 'ai' ? (
                <>
                  {/* AI Search Box */}
                  <div className="rounded-2xl bg-gradient-to-r from-[#F4F3FF] via-[#F7F6FF] to-[#EEF2FF] border border-indigo-100 p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5">
                    <div className="w-20 h-20 rounded-2xl bg-white shadow-sm border border-indigo-100 flex flex-col items-center justify-center text-indigo-600 shrink-0">
                      <Bot className="w-10 h-10" />
                      <span className="text-[10px] font-bold tracking-wider uppercase mt-0.5">
                        AI
                      </span>
                    </div>

                    <div className="flex-1 w-full">
                      <h2 className="text-base sm:text-lg font-bold text-slate-900">
                        Tell us what&apos;s bothering you?
                      </h2>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                        Enter your symptoms, health concern or condition, and
                        our AI will recommend the right department and doctors
                        for you.
                      </p>

                      <form
                        onSubmit={handleFindDoctors}
                        className="mt-3.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
                      >
                        <div className="relative flex-1">
                          <Stethoscope className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={symptomText}
                            onChange={(e) => setSymptomText(e.target.value)}
                            placeholder="Describe your symptoms (e.g., fever, headache, skin rash)..."
                            className="w-full pl-10 pr-9 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-bloom-teal/25 focus:border-bloom-teal"
                          />
                          {symptomText && (
                            <button
                              type="button"
                              onClick={() => setSymptomText('')}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                              aria-label="Clear search"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <button
                          type="submit"
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-bloom-teal hover:bg-bloom-tealDark text-white text-xs font-semibold shadow-sm shadow-bloom-teal/20 shrink-0 transition"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Find Doctors</span>
                        </button>
                      </form>
                    </div>
                  </div>

                  {/* Popular Searches */}
                  <div className="mt-5">
                    <div className="text-xs font-bold text-slate-800 mb-2.5">
                      Popular Searches
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {POPULAR_SYMPTOMS.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => handlePopularChip(chip)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition ${
                            aiQuery.toLowerCase() === chip.toLowerCase()
                              ? 'bg-teal-50 border-bloom-teal text-bloom-teal'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-bloom-teal/50'
                          }`}
                        >
                          <Stethoscope className="w-3 h-3 text-slate-400" />
                          <span>{chip}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                /* Select Manually */
                <div>
                  <h2 className="text-sm font-bold text-slate-900 mb-3">
                    Select a Department
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {featuredDepartments.map((dept) => {
                      const isSelected = selectedDeptId === dept.id;
                      return (
                        <button
                          key={dept.id}
                          type="button"
                          onClick={() => {
                            setSelectedDeptId(dept.id);
                            const docs = getDoctorsForDepartment(dept.id);
                            setSelectedDoctorId(docs[0]?.id || '');
                          }}
                          className={`relative rounded-xl p-4 border text-center flex flex-col items-center justify-center gap-2 transition ${
                            isSelected
                              ? 'border-indigo-400 bg-[#F4F5FF] ring-1 ring-indigo-300'
                              : 'border-slate-200/80 bg-white hover:border-bloom-teal/50'
                          }`}
                        >
                          {isSelected && (
                            <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                              <Check className="w-2.5 h-2.5" />
                            </span>
                          )}
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center ${dept.color}`}
                          >
                            <Stethoscope className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-bold text-slate-800">
                            {dept.shortName || dept.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-5 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAllDepartments(true);
                        if (onNavigatePath) onNavigatePath('/appointments/departments');
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      <span>View All Departments</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Panel */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between">
            {searchMode === 'ai' ? (
              <>
                <div className="space-y-4">
                  <div className="flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        AI Recommendation
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Based on your input, here&apos;s what we recommend:
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200/80 p-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                          <Stethoscope className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-500 font-medium">
                            Suggested Department
                          </div>
                          <div className="text-xs font-bold text-slate-900">
                            {activeDepartment.shortName || activeDepartment.name}
                          </div>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                        <Check className="w-3 h-3" /> Recommended
                      </span>
                    </div>

                    <div>
                      <div className="text-[10px] font-semibold text-slate-500 mb-2">
                        Top Matching Doctor
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-full bg-teal-50 border border-teal-100 text-bloom-teal font-bold text-xs flex items-center justify-center shrink-0">
                          {selectedDoctor.initials}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">
                            {selectedDoctor.name}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {selectedDoctor.qualification}
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-slate-600 mt-0.5">
                            <span className="inline-flex items-center gap-0.5 font-semibold text-slate-800">
                              <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                              {selectedDoctor.rating}
                            </span>
                            <span className="text-slate-400">
                              ({selectedDoctor.reviews} Reviews)
                            </span>
                            <span className="text-slate-300">|</span>
                            <span>{selectedDoctor.experience}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5 space-y-2 text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-slate-800">
                      <Info className="w-3.5 h-3.5 text-slate-600" />
                      <span>Why AI Search?</span>
                    </div>
                    <ul className="space-y-1.5 text-[11px] text-slate-600">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>Get the right department faster</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>See recommended specialist doctors</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>Save time and book in fewer steps</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setWizardStep(2)}
                  className="mt-4 w-full bg-bloom-teal hover:bg-bloom-tealDark text-white font-semibold text-xs py-2.5 rounded-xl shadow-sm shadow-bloom-teal/20 flex items-center justify-center gap-2 transition"
                >
                  <span>Continue to Choose Date &amp; Time</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            ) : (
              /* Department Info (Select Manually) */
              <>
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-bloom-teal" />
                    <h3 className="text-sm font-bold text-slate-900">
                      Department Info
                    </h3>
                  </div>

                  <div className="rounded-xl border border-slate-200/80 p-3.5 flex items-start gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${activeDepartment.color}`}
                    >
                      <Stethoscope className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        {activeDepartment.shortName || activeDepartment.name}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                        {activeDepartment.description}
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-800">
                        Available Doctors ({departmentDoctors.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowAllDepartments(true)}
                        className="text-[11px] font-semibold text-indigo-600 hover:underline"
                      >
                        View All
                      </button>
                    </div>

                    <div className="space-y-2">
                      {departmentDoctors.map((doc) => {
                        const isPicked = selectedDoctor.id === doc.id;
                        return (
                          <button
                            key={doc.id}
                            type="button"
                            onClick={() => setSelectedDoctorId(doc.id)}
                            className={`w-full text-left rounded-xl p-3 border flex items-center justify-between gap-2 transition ${
                              isPicked
                                ? 'border-indigo-400 bg-[#F4F5FF]'
                                : 'border-slate-200/80 bg-white hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <div className="w-9 h-9 rounded-full bg-teal-50 border border-teal-100 text-bloom-teal font-bold text-xs flex items-center justify-center shrink-0">
                                {doc.initials}
                              </div>
                              <div>
                                <div className="text-xs font-bold text-slate-900">
                                  {doc.name}
                                </div>
                                <div className="text-[10px] text-slate-500">
                                  {doc.qualification}
                                </div>
                                <div className="flex items-center gap-1.5 text-[10px] text-slate-600 mt-0.5">
                                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                                  <span className="font-bold">{doc.rating}</span>
                                  <span className="text-slate-400">
                                    ({doc.reviews} Reviews)
                                  </span>
                                  <span>| {doc.experience}</span>
                                </div>
                              </div>
                            </div>
                            <span
                              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                isPicked
                                  ? 'border-indigo-600'
                                  : 'border-slate-300'
                              }`}
                            >
                              {isPicked && (
                                <span className="w-2 h-2 rounded-full bg-indigo-600" />
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSearchMode('ai')}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setWizardStep(2)}
                    className="flex-1 bg-bloom-teal hover:bg-bloom-tealDark text-white font-semibold text-xs py-2.5 rounded-xl shadow-sm shadow-bloom-teal/20 flex items-center justify-center gap-1.5 transition"
                  >
                    <span>Continue to Date &amp; Time</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* STEP 2: Date & Time */}
      {wizardStep === 2 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 max-w-3xl mx-auto space-y-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Choose Date &amp; Time
            </h2>
            <p className="text-xs text-slate-500">
              Booking with <strong>{selectedDoctor.name}</strong> (
              {activeDepartment.shortName || activeDepartment.name})
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Select Date
              </label>
              <div className="space-y-2">
                {BOOKING_DATES.map((d) => (
                  <button
                    key={d.label}
                    type="button"
                    onClick={() => setSelectedDateLabel(d.label)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between transition ${
                      selectedDateLabel === d.label
                        ? 'border-bloom-teal bg-teal-50/60 text-bloom-teal'
                        : 'border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5" />
                      {d.label}
                    </span>
                    {selectedDateLabel === d.label && (
                      <Check className="w-3.5 h-3.5" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Available Time Slots
              </label>
              <div className="grid grid-cols-2 gap-2">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition ${
                      selectedSlot === slot
                        ? 'bg-bloom-teal border-bloom-teal text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-bloom-teal/50'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setWizardStep(1)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={() => setWizardStep(3)}
              className="px-5 py-2 rounded-xl bg-bloom-teal hover:bg-bloom-tealDark text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <span>Continue to Visit Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Visit Details */}
      {wizardStep === 3 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 max-w-3xl mx-auto space-y-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Visit Details
            </h2>
            <p className="text-xs text-slate-500">
              Choose how you would like to consult and add any notes for the
              doctor.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {['OPD – In Person', 'Video Consultation'].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setVisitType(type)}
                className={`p-4 rounded-xl border text-left transition ${
                  visitType === type
                    ? 'border-bloom-teal bg-teal-50/50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-bold text-slate-900">{type}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {type === 'OPD – In Person'
                    ? 'Visit BloomLife City Hospital (OPD – Room 12)'
                    : 'Secure online video consultation from home'}
                </div>
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Symptoms / Notes for Doctor (Optional)
            </label>
            <textarea
              rows={3}
              value={visitNotes}
              onChange={(e) => setVisitNotes(e.target.value)}
              placeholder="Any additional symptoms, allergies, or questions..."
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-bloom-teal/25 focus:border-bloom-teal"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setWizardStep(2)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={() => setWizardStep(4)}
              className="px-5 py-2 rounded-xl bg-bloom-teal hover:bg-bloom-tealDark text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <span>Review &amp; Confirm</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: Review & Confirm */}
      {wizardStep === 4 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 max-w-2xl mx-auto space-y-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Review &amp; Confirm Appointment
            </h2>
            <p className="text-xs text-slate-500">
              Please verify your appointment details before confirming.
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4 space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Patient</span>
              <span className="font-bold text-slate-900">
                {patient?.name || 'Patient'} ({patient?.id || 'BH-1001'})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Department</span>
              <span className="font-bold text-slate-900">
                {activeDepartment.shortName || activeDepartment.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Doctor</span>
              <span className="font-bold text-slate-900">
                {selectedDoctor.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Date &amp; Time</span>
              <span className="font-bold text-slate-900">
                {selectedDateLabel} · {selectedSlot}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Visit Type</span>
              <span className="font-bold text-slate-900">{visitType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Location</span>
              <span className="font-semibold text-slate-700 inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-bloom-teal" /> OPD – Room 12,
                City Hospital
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setWizardStep(3)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={handleFinalConfirm}
              className="px-6 py-2.5 rounded-xl bg-bloom-teal hover:bg-bloom-tealDark text-white text-xs font-semibold shadow-sm shadow-bloom-teal/20 inline-flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirm Booking</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
