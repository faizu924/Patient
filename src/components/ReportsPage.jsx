import React, { useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  FileText,
  FlaskConical,
  Scan,
  Pill,
  ClipboardList,
  FolderOpen,
  Eye,
  Download,
  Calendar,
  ArrowLeft,
  Printer,
  CheckCircle2,
  X,
} from 'lucide-react';

const REPORT_CATEGORIES = [
  { id: 'All', label: 'All Reports', count: 24, icon: FileText, color: 'text-bloom-teal bg-teal-50' },
  { id: 'Lab Reports', label: 'Lab Reports', count: 12, icon: FlaskConical, color: 'text-purple-600 bg-purple-50' },
  { id: 'Radiology', label: 'Radiology', count: 6, icon: Scan, color: 'text-sky-600 bg-sky-50' },
  { id: 'Prescriptions', label: 'Prescriptions', count: 8, icon: Pill, color: 'text-emerald-600 bg-emerald-50' },
  { id: 'Discharge Summary', label: 'Discharge Summary', count: 3, icon: ClipboardList, color: 'text-orange-500 bg-orange-50' },
  { id: 'Other Reports', label: 'Other Reports', count: 5, icon: FolderOpen, color: 'text-slate-600 bg-slate-100' },
];

const REPORTS_LIST = [
  {
    id: 'REP-001',
    title: 'Complete Blood Count (CBC)',
    category: 'Lab Reports',
    doctor: 'Dr. James Wilson',
    hospital: 'City Hospital',
    date: '18 May, 2024',
    status: 'Normal',
    statusClass: 'bg-emerald-50 text-emerald-700',
    icon: FlaskConical,
    iconBg: 'bg-purple-50 text-purple-600',
  },
  {
    id: 'REP-002',
    title: 'Chest X-Ray',
    category: 'Radiology',
    doctor: 'Dr. Sarah Johnson',
    hospital: 'City Hospital',
    date: '16 May, 2024',
    status: 'Normal',
    statusClass: 'bg-emerald-50 text-emerald-700',
    icon: Scan,
    iconBg: 'bg-sky-50 text-sky-600',
  },
  {
    id: 'REP-003',
    title: 'Prescription - Dr. James Wilson',
    category: 'Prescriptions',
    doctor: 'Cardiologist',
    hospital: 'City Hospital',
    date: '15 May, 2024',
    status: 'Issued',
    statusClass: 'bg-sky-50 text-sky-700',
    icon: Pill,
    iconBg: 'bg-emerald-50 text-emerald-600',
  },
  {
    id: 'REP-004',
    title: 'Discharge Summary',
    category: 'Discharge Summary',
    doctor: 'Dr. Michael Brown',
    hospital: 'City Hospital',
    date: '10 May, 2024',
    status: 'Discharged',
    statusClass: 'bg-emerald-50 text-emerald-700',
    icon: ClipboardList,
    iconBg: 'bg-orange-50 text-orange-500',
  },
  {
    id: 'REP-005',
    title: 'Liver Function Test (LFT)',
    category: 'Lab Reports',
    doctor: 'Dr. Sarah Johnson',
    hospital: 'City Hospital',
    date: '09 May, 2024',
    status: 'Abnormal',
    statusClass: 'bg-orange-50 text-orange-600',
    icon: FlaskConical,
    iconBg: 'bg-purple-50 text-purple-600',
  },
];

const CBC_SECTIONS = [
  {
    heading: 'Complete Blood Count (CBC)',
    rows: [
      { param: 'Hemoglobin (Hb)', result: '13.6', unit: 'g/dL', range: '12.0 - 15.5', status: 'Normal' },
      { param: 'Total RBC Count', result: '4.72', unit: 'million/μL', range: '3.80 - 5.20', status: 'Normal' },
      { param: 'Hematocrit (PCV)', result: '40.1', unit: '%', range: '36.0 - 46.0', status: 'Normal' },
      { param: 'MCV', result: '85.0', unit: 'fL', range: '80 - 100', status: 'Normal' },
      { param: 'MCH', result: '28.8', unit: 'pg', range: '27 - 34', status: 'Normal' },
      { param: 'MCHC', result: '33.9', unit: 'g/dL', range: '32 - 36', status: 'Normal' },
      { param: 'RDW-CV', result: '12.6', unit: '%', range: '11.5 - 14.5', status: 'Normal' },
    ],
  },
  {
    heading: 'White Blood Cell (WBC) Count',
    rows: [
      { param: 'Total WBC Count', result: '6.35', unit: 'thousand/μL', range: '4.00 - 11.00', status: 'Normal' },
      { param: 'Neutrophils', result: '52.1', unit: '%', range: '40 - 70', status: 'Normal' },
      { param: 'Lymphocytes', result: '38.7', unit: '%', range: '20 - 40', status: 'Normal' },
      { param: 'Monocytes', result: '6.1', unit: '%', range: '2 - 10', status: 'Normal' },
      { param: 'Eosinophils', result: '2.4', unit: '%', range: '1 - 6', status: 'Normal' },
      { param: 'Basophils', result: '0.7', unit: '%', range: '0 - 1', status: 'Normal' },
    ],
  },
  {
    heading: 'Platelet Count',
    rows: [
      { param: 'Platelet Count', result: '265', unit: 'thousand/μL', range: '150 - 450', status: 'Normal' },
      { param: 'MPV', result: '9.3', unit: 'fL', range: '7.5 - 11.5', status: 'Normal' },
      { param: 'PDW', result: '12.4', unit: '%', range: '9.0 - 17.0', status: 'Normal' },
      { param: 'PCT', result: '0.25', unit: '%', range: '0.15 - 0.40', status: 'Normal' },
    ],
  },
];

export default function ReportsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showFilterBar, setShowFilterBar] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [toast, setToast] = useState('');

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return REPORTS_LIST.filter((rep) => {
      const matchesCat =
        activeCategory === 'All' || rep.category === activeCategory;
      const matchesStatus =
        statusFilter === 'All' || rep.status === statusFilter;
      const matchesQuery =
        !q ||
        rep.title.toLowerCase().includes(q) ||
        rep.doctor.toLowerCase().includes(q) ||
        rep.date.toLowerCase().includes(q);
      return matchesCat && matchesStatus && matchesQuery;
    });
  }, [searchQuery, activeCategory, statusFilter]);

  const handleDownload = (rep) => {
    setToast(`Downloaded ${rep.title} (${rep.date}) PDF.`);
  };

  if (selectedReport) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedReport(null)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-bloom-teal hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to My Reports</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownload(selectedReport)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-bloom-teal text-white text-xs font-semibold"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>

        {/* Test Result Details */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Test Result Details — {selectedReport.title}
              </h2>
              <p className="text-xs text-slate-500">
                {selectedReport.doctor} · {selectedReport.hospital} ·{' '}
                {selectedReport.date}
              </p>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${selectedReport.statusClass}`}
            >
              {selectedReport.status}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-600 font-semibold">
                  <th className="py-2.5 px-5">Test Parameter</th>
                  <th className="py-2.5 px-4">Result</th>
                  <th className="py-2.5 px-4">Unit</th>
                  <th className="py-2.5 px-4">Reference Range</th>
                  <th className="py-2.5 px-5">Status</th>
                </tr>
              </thead>
              <tbody>
                {CBC_SECTIONS.map((sec) => (
                  <React.Fragment key={sec.heading}>
                    <tr className="bg-slate-50/50 border-y border-slate-100">
                      <td
                        colSpan={5}
                        className="py-2 px-5 font-bold text-slate-800"
                      >
                        {sec.heading}
                      </td>
                    </tr>
                    {sec.rows.map((row) => (
                      <tr
                        key={row.param}
                        className="border-b border-slate-100 hover:bg-slate-50/40"
                      >
                        <td className="py-2.5 px-5 text-slate-700 font-medium">
                          {row.param}
                        </td>
                        <td className="py-2.5 px-4 font-bold text-slate-900">
                          {row.result}
                        </td>
                        <td className="py-2.5 px-4 text-slate-500">
                          {row.unit}
                        </td>
                        <td className="py-2.5 px-4 text-slate-500">
                          {row.range}
                        </td>
                        <td className="py-2.5 px-5">
                          <span className="inline-flex items-center gap-1.5 text-emerald-600 font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>

          {/* Clinical Notes & Signature Footer */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5 bg-slate-50/50 border-t border-slate-100 text-xs">
            <div className="rounded-xl bg-white border border-slate-100 p-4">
              <div className="font-bold text-slate-800 mb-1">Clinical Notes</div>
              <p className="text-slate-500 leading-relaxed">
                All parameters are within the normal reference range. No
                abnormality detected.
              </p>
            </div>
            <div className="rounded-xl bg-white border border-slate-100 p-4">
              <div className="font-bold text-slate-800 mb-1">Note</div>
              <p className="text-slate-500 leading-relaxed">
                Kindly correlate with clinical findings and other laboratory
                tests.
              </p>
            </div>
            <div className="rounded-xl bg-white border border-slate-100 p-4">
              <div className="font-bold text-slate-800 mb-1">Authorized By</div>
              <div className="font-serif italic text-base text-slate-700 my-1">
                Dr. Smith
              </div>
              <div className="font-bold text-slate-800">Dr. Smith</div>
              <div className="text-slate-500">
                MBBS, MD (Pathology) · Reg. No. 12345
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-slate-900">My Reports</h1>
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

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search reports by test, doctor, date..."
            className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-bloom-teal/25 focus:border-bloom-teal"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowFilterBar((p) => !p)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-bloom-teal/40 bg-white hover:bg-teal-50 text-xs font-semibold text-bloom-teal transition"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Filter</span>
        </button>
      </div>

      {showFilterBar && (
        <div className="bg-white rounded-xl border border-slate-200 p-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-600 mr-1">Status:</span>
          {['All', 'Normal', 'Issued', 'Discharged', 'Abnormal'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-lg font-medium ${
                statusFilter === st
                  ? 'bg-bloom-teal text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      )}

      {/* Report Categories */}
      <div>
        <h2 className="text-sm font-bold text-slate-900 mb-3">
          Report Categories
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {REPORT_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`rounded-2xl p-4 border text-center flex flex-col items-center justify-center gap-1.5 transition ${
                  active
                    ? 'bg-white border-bloom-teal ring-1 ring-bloom-teal/30 shadow-sm'
                    : 'bg-white border-slate-200/80 hover:border-bloom-teal/40'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${cat.color}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-slate-800 mt-1">
                  {cat.label}
                </div>
                <div className="text-sm font-extrabold text-bloom-teal">
                  {cat.count}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Reports */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-slate-900">Recent Reports</h2>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('All');
              setStatusFilter('All');
              setSearchQuery('');
            }}
            className="text-xs font-semibold text-bloom-teal hover:underline"
          >
            View All →
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredReports.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              No reports found for this filter.
            </div>
          ) : (
            filteredReports.map((rep) => {
              const Icon = rep.icon;
              return (
                <div
                  key={rep.id}
                  className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5 min-w-[240px] flex-1">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${rep.iconBg}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm font-bold text-slate-900">
                        {rep.title}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {rep.doctor} • {rep.hospital}
                      </div>
                    </div>
                  </div>

                  <div className="min-w-[130px]">
                    <div className="flex items-center gap-1.5 text-xs text-slate-600">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{rep.date}</span>
                    </div>
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-semibold ${rep.statusClass}`}
                    >
                      {rep.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedReport(rep)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 hover:border-bloom-teal text-xs font-semibold text-bloom-teal bg-white transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(rep)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 hover:border-bloom-teal text-xs font-semibold text-bloom-teal bg-white transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
