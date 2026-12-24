import React, { useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Check,
  Plus,
  CalendarClock,
  CalendarX2,
  Info,
  Trash2,
  Eye,
  RefreshCw,
  History,
  X,
  CheckCircle2,
} from 'lucide-react';
import BookAppointmentPage from './BookAppointmentPage';
import { formatDisplayDate, getUpcomingDateOptions } from '../utils/dates';

const APPOINTMENTS_KEY = 'bloomlife_appointments_v3';

function buildDefaultAppointments() {
  const today = formatDisplayDate(0);
  const pastCompleted = formatDisplayDate(-5);
  const pastCancelled = formatDisplayDate(-2);
  return [
    {
      id: 'APT-2026-0001',
      initials: 'JW',
      doctor: 'Dr. James Wilson',
      specialty: 'Cardiologist',
      department: 'Cardiology',
      date: today.date,
      day: today.day,
      time: '10:30 AM',
      timeRange: '10:30 AM – 11:00 AM',
      room: 'OPD – Room 12',
      hospital: 'City Hospital',
      visitType: 'OPD – In Person',
      status: 'Confirmed',
    },
    {
      id: 'APT-2026-0004',
      initials: 'KS',
      doctor: 'Dr. Kavitha Subramanian',
      specialty: 'Gynaecologist',
      department: 'Gynaecology',
      date: today.date,
      day: today.day,
      time: '11:30 AM',
      timeRange: '11:30 AM – 12:00 PM',
      room: 'Room 302, Women Care Wing',
      hospital: 'City Hospital',
      visitType: 'OPD – In Person',
      status: 'Confirmed',
    },
    {
      id: 'APT-2026-0005',
      initials: 'PR',
      doctor: 'Dr. Priya Rajendran',
      specialty: 'Gynaecologist',
      department: 'Gynaecology',
      date: pastCompleted.date,
      day: pastCompleted.day,
      time: '03:00 PM',
      timeRange: '03:00 PM – 03:30 PM',
      room: 'Room 305, Women Care Wing',
      hospital: 'City Hospital',
      visitType: 'OPD – In Person',
      status: 'Completed',
    },
    {
      id: 'APT-2026-0002',
      initials: 'SJ',
      doctor: 'Dr. Sarah Johnson',
      specialty: 'Dermatologist',
      department: 'Dermatologist',
      date: pastCompleted.date,
      day: pastCompleted.day,
      time: '02:00 PM',
      timeRange: '02:00 PM – 02:30 PM',
      room: 'OPD – Room 08',
      hospital: 'City Hospital',
      visitType: 'OPD – In Person',
      status: 'Completed',
    },
    {
      id: 'APT-2026-0003',
      initials: 'MB',
      doctor: 'Dr. Michael Brown',
      specialty: 'Neurologist',
      department: 'Neurologist',
      date: pastCancelled.date,
      day: pastCancelled.day,
      time: '11:00 AM',
      timeRange: '11:00 AM – 11:30 AM',
      room: 'OPD – Room 05',
      hospital: 'City Hospital',
      visitType: 'OPD – In Person',
      status: 'Cancelled',
    },
  ];
}

const DATE_OPTIONS = getUpcomingDateOptions();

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

const CANCEL_REASONS = [
  {
    id: 'conflict',
    title: 'Schedule Conflict',
    desc: 'I have another appointment or schedule conflict.',
  },
  {
    id: 'better',
    title: 'Feeling Better',
    desc: 'My health has improved and I no longer need this appointment.',
  },
  {
    id: 'travel',
    title: 'Travel Plans',
    desc: 'I will be traveling and cannot make it.',
  },
  {
    id: 'other',
    title: 'Other',
    desc: 'Please specify the reason.',
  },
];

function loadAppointments() {
  const defaults = buildDefaultAppointments();
  try {
    const raw = localStorage.getItem(APPOINTMENTS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaults;
  } catch {
    return defaults;
  }
}

function persistAppointments(list) {
  try {
    localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

function getEndTime(startTime) {
  const map = {
    '09:00 AM': '09:30 AM',
    '09:30 AM': '10:00 AM',
    '10:30 AM': '11:00 AM',
    '11:00 AM': '11:30 AM',
    '02:00 PM': '02:30 PM',
    '02:30 PM': '03:00 PM',
    '03:00 PM': '03:30 PM',
    '03:30 PM': '04:00 PM',
  };
  return `${startTime} – ${map[startTime] || '30 mins'}`;
}

export default function MyAppointmentPage({ patient, onNavigatePath }) {
  const [appointments, setAppointments] = useState(() => loadAppointments());
  const [selectedId, setSelectedId] = useState(
    () => loadAppointments().find((a) => a.status === 'Confirmed')?.id || 'APT-2026-0001'
  );
  const [newDateOption, setNewDateOption] = useState(DATE_OPTIONS[0].label);
  const [selectedSlot, setSelectedSlot] = useState('10:30 AM');
  const [rescheduleReason, setRescheduleReason] = useState('');

  const [cancelReason, setCancelReason] = useState('conflict');
  const [otherCancelNote, setOtherCancelNote] = useState('');

  const [historyFilter, setHistoryFilter] = useState('All');
  const [toast, setToast] = useState('');
  const [detailModal, setDetailModal] = useState(null);
  const [bookingMode, setBookingMode] = useState(
    () => window.location.pathname.startsWith('/appointments/book') || window.location.pathname.startsWith('/appointments/departments')
  );
  const [bookAgainDept, setBookAgainDept] = useState(null);

  const actionSectionRef = useRef(null);

  const currentAppointment = useMemo(
    () =>
      appointments.find((a) => a.id === selectedId) ||
      appointments.find((a) => a.status === 'Confirmed') ||
      appointments[0],
    [appointments, selectedId]
  );

  const counts = useMemo(
    () => ({
      All: appointments.length,
      Upcoming: appointments.filter((a) => a.status === 'Confirmed').length,
      Completed: appointments.filter((a) => a.status === 'Completed').length,
      Cancelled: appointments.filter((a) => a.status === 'Cancelled').length,
      Gynaecology: Math.min(
        2,
        appointments.filter(
          (a) => (a.department || '').toLowerCase() === 'gynaecology'
        ).length
      ),
    }),
    [appointments]
  );

  const filteredAppointments = useMemo(() => {
    if (historyFilter === 'All') return appointments;
    if (historyFilter === 'Upcoming') {
      return appointments.filter((a) => a.status === 'Confirmed');
    }
    if (historyFilter === 'Gynaecology') {
      return appointments
        .filter((a) => (a.department || '').toLowerCase() === 'gynaecology')
        .slice(0, 2);
    }
    return appointments.filter((a) => a.status === historyFilter);
  }, [appointments, historyFilter]);

  const updateAppointments = (nextList) => {
    setAppointments(nextList);
    persistAppointments(nextList);
  };

  const handleConfirmReschedule = (e) => {
    e.preventDefault();
    if (!currentAppointment) return;
    const chosen = DATE_OPTIONS.find((d) => d.label === newDateOption) || DATE_OPTIONS[0];
    const nextList = appointments.map((apt) =>
      apt.id === currentAppointment.id
        ? {
            ...apt,
            date: chosen.date,
            day: chosen.day,
            time: selectedSlot,
            timeRange: getEndTime(selectedSlot),
            status: 'Confirmed',
          }
        : apt
    );
    updateAppointments(nextList);
    setRescheduleReason('');
    setToast(
      `Appointment ${currentAppointment.id} rescheduled to ${chosen.date} at ${selectedSlot}.`
    );
  };

  const handleConfirmCancellation = (e) => {
    e.preventDefault();
    if (!currentAppointment) return;
    const nextList = appointments.map((apt) =>
      apt.id === currentAppointment.id ? { ...apt, status: 'Cancelled' } : apt
    );
    updateAppointments(nextList);
    setToast(`Appointment ${currentAppointment.id} has been cancelled.`);
  };

  const handleConfirmBookingFromWizard = (booking) => {
    const newId = `APT-2024-${String(appointments.length + 1).padStart(4, '0')}`;
    const newApt = {
      id: newId,
      initials: booking.initials || 'DR',
      doctor: booking.doctor,
      specialty: booking.specialty,
      department: booking.department,
      date: booking.date,
      day: booking.day,
      time: booking.time,
      timeRange: getEndTime(booking.time),
      room: 'OPD – Room 12',
      hospital: 'City Hospital',
      visitType: booking.visitType || 'OPD – In Person',
      status: 'Confirmed',
    };
    const nextList = [newApt, ...appointments];
    updateAppointments(nextList);
    setSelectedId(newId);
    setBookingMode(false);
    setBookAgainDept(null);
    if (onNavigatePath) onNavigatePath('/appointments');
    setToast(`Booked ${newApt.doctor} for ${newApt.date} at ${newApt.time}.`);
  };

  const openBookAgain = (apt) => {
    const deptKey = (apt.department || '').toLowerCase();
    setBookAgainDept(
      deptKey.includes('dermat')
        ? 'dermatology'
        : deptKey.includes('neuro')
        ? 'neurology'
        : deptKey.includes('cardio')
        ? 'cardiology'
        : 'general-medicine'
    );
    setBookingMode(true);
    if (onNavigatePath) onNavigatePath('/appointments/book');
  };

  if (bookingMode) {
    return (
      <BookAppointmentPage
        patient={patient}
        initialDepartment={bookAgainDept}
        onNavigatePath={onNavigatePath}
        onBackToAppointments={() => {
          setBookingMode(false);
          setBookAgainDept(null);
          if (onNavigatePath) onNavigatePath('/appointments');
        }}
        onConfirmBooking={handleConfirmBookingFromWizard}
      />
    );
  }

  const focusActionFor = (apt) => {
    setSelectedId(apt.id);
    actionSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const statusBadge = (status) => {
    if (status === 'Confirmed') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
          <Check className="w-3 h-3" /> Confirmed
        </span>
      );
    }
    if (status === 'Completed') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 text-[11px] font-semibold">
          Completed
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200 text-[11px] font-semibold">
        Cancelled
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* Page Header Card */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-bloom-teal shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">
              My Appointment
            </h1>
            <p className="text-xs text-slate-500">
              Manage your consultations, reschedule or cancel your appointments.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setBookAgainDept(null);
            setBookingMode(true);
            if (onNavigatePath) onNavigatePath('/appointments/book');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-bloom-teal hover:bg-bloom-tealDark text-white text-xs font-semibold shadow-sm shadow-bloom-teal/20 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Book Appointment</span>
        </button>
      </section>

      {/* Current Appointment Summary Bar */}
      {currentAppointment && (
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 sm:p-5">
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="w-4 h-4 text-slate-700" />
            <h2 className="text-sm font-bold text-slate-900">
              Current Appointment
            </h2>
          </div>

          <div className="rounded-xl border border-slate-200/70 bg-slate-50/40 px-4 py-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-teal-50 border border-teal-100 text-bloom-teal font-bold text-xs flex items-center justify-center shrink-0">
                {currentAppointment.initials}
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">
                  {currentAppointment.doctor}
                </div>
                <div className="text-[11px] text-slate-500">
                  {currentAppointment.specialty}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-700">
              <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <div className="font-semibold">{currentAppointment.date}</div>
                <div className="text-[11px] text-slate-500">
                  {currentAppointment.day}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-700">
              <Clock className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="font-medium">{currentAppointment.timeRange}</span>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-700">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <div className="font-semibold">{currentAppointment.room}</div>
                <div className="text-[11px] text-slate-500">
                  {currentAppointment.hospital}
                </div>
              </div>
            </div>

            <div className="flex lg:justify-end">
              {statusBadge(currentAppointment.status)}
            </div>
          </div>
        </section>
      )}

      {/* Reschedule & Cancel Cards */}
      <div
        ref={actionSectionRef}
        className="grid grid-cols-1 lg:grid-cols-2 gap-4"
      >
        {/* Reschedule Appointment */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-start gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-teal-50 text-bloom-teal flex items-center justify-center shrink-0">
                <CalendarClock className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Reschedule Appointment
                </h2>
                <p className="text-[11px] text-slate-500">
                  Choose a new date and time for your appointment.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              {/* Left Current Box */}
              <div className="sm:col-span-5 rounded-xl bg-slate-50 border border-slate-200/70 p-3.5 space-y-2.5 text-xs">
                <div className="font-bold text-slate-800">
                  Current Appointment
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>
                    {currentAppointment?.date} ({currentAppointment?.day})
                  </span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{currentAppointment?.timeRange}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{currentAppointment?.room}</span>
                </div>
                <div className="pt-1">
                  {statusBadge(currentAppointment?.status || 'Confirmed')}
                </div>
              </div>

              {/* Right New Appointment Details */}
              <div className="sm:col-span-7 space-y-3">
                <div>
                  <div className="text-xs font-bold text-slate-800 mb-1.5">
                    New Appointment Details
                  </div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    New Date
                  </label>
                  <select
                    value={newDateOption}
                    onChange={(e) => setNewDateOption(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-bloom-teal/25 focus:border-bloom-teal"
                  >
                    {DATE_OPTIONS.map((opt) => (
                      <option key={opt.label} value={opt.label}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="text-[11px] font-bold text-slate-700 mb-1.5">
                    Available Time Slots
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {TIME_SLOTS.map((slot) => {
                      const active = selectedSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelectedSlot(slot)}
                          className={`py-1.5 px-1 rounded-lg text-[11px] font-semibold border transition ${
                            active
                              ? 'bg-bloom-teal border-bloom-teal text-white shadow-2xs'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-bloom-teal/60'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Reason for Rescheduling{' '}
                <span className="font-normal text-slate-400">(Optional)</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  maxLength={200}
                  value={rescheduleReason}
                  onChange={(e) => setRescheduleReason(e.target.value)}
                  placeholder="Enter reason for rescheduling..."
                  className="w-full px-3 py-2 pr-14 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-bloom-teal/25 focus:border-bloom-teal"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">
                  {rescheduleReason.length}/200
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setRescheduleReason('')}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmReschedule}
              className="px-5 py-2 rounded-xl bg-bloom-teal hover:bg-bloom-tealDark text-white text-xs font-semibold shadow-sm shadow-bloom-teal/20 transition"
            >
              Confirm Reschedule
            </button>
          </div>
        </section>

        {/* Cancel Appointment */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-start gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center shrink-0">
                <CalendarX2 className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Cancel Appointment
                </h2>
                <p className="text-[11px] text-slate-500">
                  Please provide a reason for cancelling your appointment.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              {/* Left Appointment Details */}
              <div className="sm:col-span-5 rounded-xl bg-slate-50 border border-slate-200/70 p-3.5 space-y-2.5 text-xs">
                <div className="font-bold text-slate-800">
                  Appointment Details
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-teal-50 border border-teal-100 text-bloom-teal font-bold text-xs flex items-center justify-center shrink-0">
                    {currentAppointment?.initials}
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">
                      {currentAppointment?.doctor}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {currentAppointment?.specialty}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>
                    {currentAppointment?.date} ({currentAppointment?.day})
                  </span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{currentAppointment?.timeRange}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{currentAppointment?.room}</span>
                </div>
                <div className="pt-1">
                  {statusBadge(currentAppointment?.status || 'Confirmed')}
                </div>
              </div>

              {/* Right Cancellation Reasons */}
              <div className="sm:col-span-7 space-y-2">
                <div className="text-xs font-bold text-slate-800">
                  Reason for Cancellation <span className="text-rose-500">*</span>
                </div>
                {CANCEL_REASONS.map((reason) => (
                  <label
                    key={reason.id}
                    className="flex items-start gap-2.5 cursor-pointer py-0.5"
                  >
                    <input
                      type="radio"
                      name="cancelReason"
                      checked={cancelReason === reason.id}
                      onChange={() => setCancelReason(reason.id)}
                      className="mt-0.5 text-bloom-teal focus:ring-bloom-teal"
                    />
                    <div>
                      <div className="text-xs font-semibold text-slate-800">
                        {reason.title}
                      </div>
                      <div className="text-[11px] text-slate-500 leading-snug">
                        {reason.desc}
                      </div>
                    </div>
                  </label>
                ))}

                {cancelReason === 'other' && (
                  <input
                    type="text"
                    value={otherCancelNote}
                    onChange={(e) => setOtherCancelNote(e.target.value)}
                    placeholder="Specify your reason..."
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-bloom-teal"
                  />
                )}
              </div>
            </div>

            {/* Policy Notice */}
            <div className="mt-4 rounded-xl bg-amber-50/80 border border-amber-200/70 px-3.5 py-2.5 flex items-start gap-2.5 text-[11px] text-amber-900">
              <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">Cancellation &amp; Refund Policy</div>
                <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-amber-800">
                  <li>
                    You can cancel your appointment up to 4 hours before the
                    scheduled time.
                  </li>
                  <li>
                    Eligible online payments will be refunded to your original
                    payment method within 3–5 working days.
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() =>
                setToast('Your appointment has been kept active.')
              }
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
            >
              Keep Appointment
            </button>
            <button
              type="button"
              onClick={handleConfirmCancellation}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#EE8A99] hover:bg-[#E27687] text-white text-xs font-semibold shadow-sm transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Confirm Cancellation</span>
            </button>
          </div>
        </section>
      </div>

      {/* Appointment History Table */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-slate-700" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Appointment History
              </h2>
              <p className="text-[11px] text-slate-500">
                View your past and upcoming appointments.
              </p>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="inline-flex flex-wrap items-center gap-1 bg-slate-50 border border-slate-200/70 rounded-xl p-1">
            {[
              { id: 'All', label: `All (${counts.All})` },
              { id: 'Upcoming', label: `Upcoming (${counts.Upcoming})` },
              { id: 'Completed', label: `Completed (${counts.Completed})` },
              { id: 'Cancelled', label: `Cancelled (${counts.Cancelled})` },
              { id: 'Gynaecology', label: `Gynaecology (${counts.Gynaecology})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setHistoryFilter(tab.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                  historyFilter === tab.id
                    ? 'bg-teal-50 text-bloom-teal border border-teal-100 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-y border-slate-100 bg-slate-50/60 text-slate-600 font-semibold">
                <th className="py-2.5 px-3">Appointment ID</th>
                <th className="py-2.5 px-3">Doctor</th>
                <th className="py-2.5 px-3">Department</th>
                <th className="py-2.5 px-3">Date &amp; Time</th>
                <th className="py-2.5 px-3">Visit Type</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAppointments.map((apt) => (
                <tr key={apt.id} className="hover:bg-slate-50/60">
                  <td className="py-3 px-3 font-medium text-slate-700">
                    {apt.id}
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-900">
                    {apt.doctor}
                  </td>
                  <td className="py-3 px-3 text-slate-600">{apt.department}</td>
                  <td className="py-3 px-3 text-slate-700">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {apt.date} · {apt.time}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-600">{apt.visitType}</td>
                  <td className="py-3 px-3">{statusBadge(apt.status)}</td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-3">
                      {apt.status === 'Confirmed' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => focusActionFor(apt)}
                            className="inline-flex items-center gap-1 text-bloom-teal hover:underline font-semibold"
                          >
                            <CalendarClock className="w-3.5 h-3.5" />
                            <span>Reschedule</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => focusActionFor(apt)}
                            className="inline-flex items-center gap-1 text-rose-500 hover:underline font-semibold"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Cancel</span>
                          </button>
                        </>
                      ) : apt.status === 'Completed' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setDetailModal(apt)}
                            className="inline-flex items-center gap-1 text-bloom-teal hover:underline font-semibold"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Details</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openBookAgain(apt)}
                            className="inline-flex items-center gap-1 text-bloom-teal hover:underline font-semibold"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Book Again</span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setDetailModal(apt)}
                          className="inline-flex items-center gap-1 text-bloom-teal hover:underline font-semibold"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Details</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* View Details Modal */}
      {detailModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-md w-full p-5 space-y-2.5 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">
                Appointment {detailModal.id}
              </h3>
              <button
                type="button"
                onClick={() => setDetailModal(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <strong>Doctor:</strong> {detailModal.doctor} ({detailModal.department})
            </div>
            <div>
              <strong>Date &amp; Time:</strong> {detailModal.date} · {detailModal.timeRange}
            </div>
            <div>
              <strong>Location:</strong> {detailModal.room}, {detailModal.hospital}
            </div>
            <div>
              <strong>Status:</strong> {detailModal.status}
            </div>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setDetailModal(null)}
                className="px-4 py-1.5 rounded-xl bg-bloom-teal text-white font-semibold"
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
