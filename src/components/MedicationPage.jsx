import React, { useMemo, useState } from 'react';
import {
  Pill,
  History,
  Search,
  SlidersHorizontal,
  Clock,
  Utensils,
  Moon,
  Calendar,
  Pencil,
  X,
  CheckCircle2,
} from 'lucide-react';

const MEDS_STORAGE_KEY = 'bloomlife_medications_v1';

const TIMING_OPTIONS = [
  'After Food',
  'Before Food',
  'With Food',
  'Before Breakfast',
  'At Night',
];

const CURRENT_MEDICATIONS = [
  {
    id: 'MED-1',
    name: 'Tab. Paracetamol 500mg',
    type: 'Pain Reliever / Fever Reducer',
    doctor: 'Dr. James Wilson',
    prescribedDate: '20 May 2024',
    dosage: '1 Tablet',
    frequency: 'Every 6 Hours',
    timing: 'After Food',
    timingIcon: 'food',
    status: 'Active',
    start: '20 May 2024',
    end: '27 May 2024',
    iconBg: 'bg-purple-50 text-purple-600',
  },
  {
    id: 'MED-2',
    name: 'Cap. Amoxicillin 500mg',
    type: 'Antibiotic',
    doctor: 'Dr. Sarah Johnson',
    prescribedDate: '18 May 2024',
    dosage: '1 Capsule',
    frequency: 'Every 8 Hours',
    timing: 'After Food',
    timingIcon: 'food',
    status: 'Active',
    start: '18 May 2024',
    end: '25 May 2024',
    iconBg: 'bg-sky-50 text-sky-600',
  },
  {
    id: 'MED-3',
    name: 'Tab. Cetirizine 10mg',
    type: 'Antihistamine',
    doctor: 'Dr. Michael Brown',
    prescribedDate: '15 May 2024',
    dosage: '1 Tablet',
    frequency: 'Once Daily',
    timing: 'At Night',
    timingIcon: 'night',
    status: 'Active',
    start: '15 May 2024',
    end: '22 May 2024',
    iconBg: 'bg-emerald-50 text-emerald-600',
  },
];

const HISTORY_MEDICATIONS = [
  {
    id: 'MED-H1',
    name: 'Tab. Azithromycin 500mg',
    type: 'Antibiotic',
    doctor: 'Dr. James Wilson',
    prescribedDate: '02 Apr 2024',
    dosage: '1 Tablet',
    frequency: 'Once Daily',
    timing: 'After Food',
    timingIcon: 'food',
    status: 'Completed',
    start: '02 Apr 2024',
    end: '06 Apr 2024',
    iconBg: 'bg-slate-100 text-slate-600',
  },
  {
    id: 'MED-H2',
    name: 'Cap. Omeprazole 20mg',
    type: 'Antacid / PPI',
    doctor: 'Dr. Rajesh Kumar',
    prescribedDate: '18 Mar 2024',
    dosage: '1 Capsule',
    frequency: 'Once Daily',
    timing: 'Before Breakfast',
    timingIcon: 'food',
    status: 'Completed',
    start: '18 Mar 2024',
    end: '01 Apr 2024',
    iconBg: 'bg-slate-100 text-slate-600',
  },
];

function loadMedications() {
  try {
    const raw = localStorage.getItem(MEDS_STORAGE_KEY);
    if (!raw) return CURRENT_MEDICATIONS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : CURRENT_MEDICATIONS;
  } catch {
    return CURRENT_MEDICATIONS;
  }
}

export default function MedicationPage() {
  const [currentMeds, setCurrentMeds] = useState(() => loadMedications());
  const [historyMeds, setHistoryMeds] = useState(HISTORY_MEDICATIONS);
  const [subTab, setSubTab] = useState('current'); // 'current' | 'history'
  const [searchQuery, setSearchQuery] = useState('');
  const [timingFilter, setTimingFilter] = useState('All');
  const [showFilter, setShowFilter] = useState(false);
  const [editingMed, setEditingMed] = useState(null);
  const [toast, setToast] = useState('');

  const sourceList = subTab === 'current' ? currentMeds : historyMeds;

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingMed) return;
    const updatedMed = {
      ...editingMed,
      timingIcon: editingMed.timing === 'At Night' ? 'night' : 'food',
    };
    if (subTab === 'current') {
      const next = currentMeds.map((m) =>
        m.id === updatedMed.id ? updatedMed : m
      );
      setCurrentMeds(next);
      try {
        localStorage.setItem(MEDS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
    } else {
      setHistoryMeds((prev) =>
        prev.map((m) => (m.id === updatedMed.id ? updatedMed : m))
      );
    }
    setToast(`Updated ${updatedMed.name} (${updatedMed.timing}).`);
    setEditingMed(null);
  };

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sourceList.filter((m) => {
      const matchesTiming =
        timingFilter === 'All' || m.timing === timingFilter;
      const matchesQ =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.doctor.toLowerCase().includes(q) ||
        m.type.toLowerCase().includes(q);
      return matchesTiming && matchesQ;
    });
  }, [sourceList, searchQuery, timingFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-slate-900">My Medications</h1>
        {toast && (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
            <button type="button" onClick={() => setToast('')}>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Current / History Tabs */}
      <div className="flex items-center gap-6 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setSubTab('current')}
          className={`inline-flex items-center gap-2 pb-2.5 text-xs font-semibold border-b-2 transition ${
            subTab === 'current'
              ? 'border-bloom-teal text-bloom-teal'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Pill className="w-3.5 h-3.5" />
          <span>Current</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('history')}
          className={`inline-flex items-center gap-2 pb-2.5 text-xs font-semibold border-b-2 transition ${
            subTab === 'history'
              ? 'border-bloom-teal text-bloom-teal'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>History</span>
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search medication, doctor, or condition..."
            className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-bloom-teal/25 focus:border-bloom-teal"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowFilter((p) => !p)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-bloom-teal/40 bg-white hover:bg-teal-50 text-xs font-semibold text-bloom-teal transition"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Filter</span>
        </button>
      </div>

      {showFilter && (
        <div className="bg-white rounded-xl border border-slate-200 p-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-600 mr-1">Timing:</span>
          {['All', 'After Food', 'At Night', 'Before Breakfast'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTimingFilter(t)}
              className={`px-3 py-1 rounded-lg font-medium ${
                timingFilter === t
                  ? 'bg-bloom-teal text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      {/* Section Title + Count */}
      <div className="flex items-center gap-2 pt-1">
        <h2 className="text-sm font-bold text-slate-900">
          {subTab === 'current' ? 'Current Medications' : 'Medication History'}
        </h2>
        <span className="w-5 h-5 rounded-full bg-bloom-teal text-white text-[11px] font-bold flex items-center justify-center">
          {filteredList.length}
        </span>
      </div>

      {/* Medications List */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs divide-y divide-slate-100">
        {filteredList.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400">
            No medications match your search.
          </div>
        ) : (
          filteredList.map((med) => (
            <div
              key={med.id}
              className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
            >
              <div className="md:col-span-5 flex items-start gap-3.5">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${med.iconBg}`}
                >
                  <Pill className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {med.name}
                  </div>
                  <div className="text-xs text-slate-500">{med.type}</div>
                  <div className="text-[11px] text-slate-600 mt-1">
                    Prescribed by {med.doctor}
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                    <Calendar className="w-3 h-3" />
                    <span>{med.prescribedDate}</span>
                  </div>
                </div>
              </div>

              <div className="md:col-span-4 space-y-1.5 text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-semibold">{med.dosage}</span>
                </div>
                <div className="pl-5 text-slate-600">{med.frequency}</div>
                <div className="flex items-center gap-2 text-slate-600">
                  {med.timingIcon === 'night' ? (
                    <Moon className="w-3.5 h-3.5 text-slate-400" />
                  ) : (
                    <Utensils className="w-3.5 h-3.5 text-slate-400" />
                  )}
                  <span>{med.timing}</span>
                </div>
              </div>

              <div className="md:col-span-3 md:text-right space-y-1">
                <span
                  className={`inline-block px-3 py-0.5 rounded-full text-[11px] font-semibold ${
                    med.status === 'Active'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {med.status}
                </span>
                <div className="text-xs text-slate-600">
                  <span className="text-slate-400">Start: </span>
                  <span className="font-semibold text-slate-800">
                    {med.start}
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  <span className="text-slate-400">End: </span>
                  <span className="font-semibold text-slate-800">{med.end}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </section>

      {/* Edit Medication Timing Modal */}
      {editingMed && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-md w-full p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Edit Medication
                </h3>
                <p className="text-xs text-slate-500">{editingMed.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingMed(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Food / Meal Timing
              </label>
              <div className="grid grid-cols-2 gap-2">
                {TIMING_OPTIONS.map((opt) => {
                  const active = editingMed.timing === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() =>
                        setEditingMed((prev) => ({ ...prev, timing: opt }))
                      }
                      className={`px-3 py-2 rounded-xl border text-xs font-semibold transition ${
                        active
                          ? 'bg-bloom-teal border-bloom-teal text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-bloom-teal/60'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Dosage
                </label>
                <input
                  type="text"
                  value={editingMed.dosage}
                  onChange={(e) =>
                    setEditingMed((prev) => ({
                      ...prev,
                      dosage: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-bloom-teal"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Frequency
                </label>
                <input
                  type="text"
                  value={editingMed.frequency}
                  onChange={(e) =>
                    setEditingMed((prev) => ({
                      ...prev,
                      frequency: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-bloom-teal"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingMed(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-bloom-teal hover:bg-bloom-tealDark text-white text-xs font-semibold"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
