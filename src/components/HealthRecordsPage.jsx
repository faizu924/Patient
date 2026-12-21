import React, { useState } from 'react';
import {
  HeartPulse,
  Calendar,
  Heart,
  Droplets,
  Scale,
  Thermometer,
  BarChart3,
  ArrowLeft,
  User,
} from 'lucide-react';

const VITALS_VISITS = [
  {
    date: '20 May 2025',
    time: '10:30 AM',
    bp: '120/80',
    bpStatus: 'Normal',
    sugar: '98',
    sugarStatus: 'Normal',
    weight: '68',
    weightStatus: 'Normal',
    temp: '98.6 °F',
    tempStatus: 'Normal',
  },
  {
    date: '15 May 2025',
    time: '02:00 PM',
    bp: '118/76',
    bpStatus: 'Normal',
    sugar: '95',
    sugarStatus: 'Normal',
    weight: '67',
    weightStatus: 'Normal',
    temp: '98.4 °F',
    tempStatus: 'Normal',
  },
  {
    date: '10 May 2025',
    time: '11:00 AM',
    bp: '122/82',
    bpStatus: 'Normal',
    sugar: '101',
    sugarStatus: 'Slightly High',
    weight: '69',
    weightStatus: 'Normal',
    temp: '99.1 °F',
    tempStatus: 'Normal',
  },
  {
    date: '05 May 2025',
    time: '09:30 AM',
    bp: '130/85',
    bpStatus: 'Elevated',
    sugar: '110',
    sugarStatus: 'High',
    weight: '70',
    weightStatus: 'Normal',
    temp: '99.3 °F',
    tempStatus: 'Normal',
  },
  {
    date: '28 Apr 2025',
    time: '03:15 PM',
    bp: '115/75',
    bpStatus: 'Normal',
    sugar: '92',
    sugarStatus: 'Normal',
    weight: '66',
    weightStatus: 'Normal',
    temp: '98.2 °F',
    tempStatus: 'Normal',
  },
  {
    date: '20 Apr 2025',
    time: '10:45 AM',
    bp: '119/78',
    bpStatus: 'Normal',
    sugar: '96',
    sugarStatus: 'Normal',
    weight: '65',
    weightStatus: 'Normal',
    temp: '98.7 °F',
    tempStatus: 'Normal',
  },
];

const GRAPH_RANGES = ['7 Days', '15 Days', '30 Days', '3 Months', '1 Year'];

const VITALS_BY_RANGE = {
  '7 Days': {
    dates: ['15 Dec', '16 Dec', '17 Dec', '18 Dec', '19 Dec', '20 Dec', '21 Dec'],
    bp: {
      avg: '118/78 mmHg',
      systolic: [40, 38, 42, 36, 39, 37, 38],
      diastolic: [66, 65, 68, 64, 65, 64, 65],
      values: ['118/78', '120/79', '116/76', '121/80', '119/78', '120/79', '118/78'],
    },
    sugar: {
      avg: '95 mg/dL',
      points: [57, 55, 58, 52, 54, 56, 55],
      values: ['94', '96', '92', '98', '96', '94', '95'],
    },
    weight: {
      avg: '67.5 kg',
      points: [47, 47, 46, 46, 45, 46, 45],
      values: ['67.8', '67.7', '67.6', '67.5', '67.4', '67.5', '67.4'],
    },
    temp: {
      avg: '98.5 °F',
      points: [53, 52, 54, 50, 52, 53, 52],
      values: ['98.5', '98.6', '98.4', '98.7', '98.5', '98.4', '98.5'],
    },
  },
  '15 Days': {
    dates: ['07 Dec', '09 Dec', '11 Dec', '13 Dec', '15 Dec', '18 Dec', '21 Dec'],
    bp: {
      avg: '121/79 mmHg',
      systolic: [35, 39, 34, 38, 41, 37, 38],
      diastolic: [63, 66, 62, 65, 67, 64, 65],
      values: ['124/81', '119/78', '125/82', '120/79', '117/77', '121/80', '119/78'],
    },
    sugar: {
      avg: '97 mg/dL',
      points: [54, 50, 56, 48, 55, 53, 56],
      values: ['97', '101', '95', '103', '96', '98', '95'],
    },
    weight: {
      avg: '67.8 kg',
      points: [49, 48, 47, 46, 46, 45, 45],
      values: ['68.2', '68.0', '67.9', '67.8', '67.7', '67.6', '67.5'],
    },
    temp: {
      avg: '98.6 °F',
      points: [50, 48, 52, 47, 51, 52, 52],
      values: ['98.7', '98.9', '98.5', '99.0', '98.6', '98.5', '98.5'],
    },
  },
  '30 Days': {
    dates: ['20 Nov', '25 Nov', '30 Nov', '05 Dec', '10 Dec', '15 Dec', '21 Dec'],
    bp: {
      avg: '120/80 mmHg',
      systolic: [38, 34, 40, 32, 42, 39, 36],
      diastolic: [65, 63, 68, 62, 69, 66, 64],
      values: ['119/78', '122/80', '118/76', '130/85', '116/75', '118/77', '120/80'],
    },
    sugar: {
      avg: '98 mg/dL',
      points: [55, 53, 56, 44, 57, 52, 55],
      values: ['96', '98', '95', '110', '92', '99', '96'],
    },
    weight: {
      avg: '68 kg',
      points: [56, 55, 48, 42, 44, 41, 45],
      values: ['65', '66', '67', '70', '69', '68', '68'],
    },
    temp: {
      avg: '98.6 °F',
      points: [52, 49, 51, 44, 62, 51, 52],
      values: ['98.7', '98.9', '98.6', '99.3', '98.2', '98.6', '98.6'],
    },
  },
  '3 Months': {
    dates: ['Sep', 'Oct W1', 'Oct W3', 'Nov W1', 'Nov W3', 'Dec W1', 'Dec W3'],
    bp: {
      avg: '122/81 mmHg',
      systolic: [32, 35, 33, 37, 36, 39, 38],
      diastolic: [60, 63, 61, 65, 64, 66, 65],
      values: ['126/84', '123/81', '125/83', '121/79', '122/80', '119/78', '120/79'],
    },
    sugar: {
      avg: '101 mg/dL',
      points: [46, 49, 45, 51, 48, 53, 54],
      values: ['106', '102', '108', '100', '103', '98', '96'],
    },
    weight: {
      avg: '69 kg',
      points: [38, 40, 42, 45, 44, 46, 47],
      values: ['71', '70', '69.5', '69', '68.8', '68.2', '67.8'],
    },
    temp: {
      avg: '98.7 °F',
      points: [48, 50, 46, 51, 53, 50, 52],
      values: ['98.9', '98.7', '99.1', '98.6', '98.4', '98.7', '98.5'],
    },
  },
  '1 Year': {
    dates: ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov', 'Dec'],
    bp: {
      avg: '124/82 mmHg',
      systolic: [28, 31, 34, 30, 35, 37, 38],
      diastolic: [58, 60, 62, 59, 63, 65, 65],
      values: ['132/86', '128/84', '124/81', '129/85', '123/80', '120/79', '119/78'],
    },
    sugar: {
      avg: '104 mg/dL',
      points: [40, 44, 47, 42, 49, 52, 55],
      values: ['114', '109', '105', '111', '102', '99', '96'],
    },
    weight: {
      avg: '70 kg',
      points: [30, 34, 38, 40, 43, 45, 47],
      values: ['74', '72.5', '71', '70', '69', '68.2', '67.6'],
    },
    temp: {
      avg: '98.6 °F',
      points: [51, 47, 52, 45, 50, 52, 52],
      values: ['98.6', '99.0', '98.5', '99.2', '98.7', '98.5', '98.5'],
    },
  },
};

function StatusDot({ label }) {
  const isWarn =
    label === 'Slightly High' || label === 'High' || label === 'Elevated';
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
        isWarn ? 'text-amber-600' : 'text-emerald-600'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isWarn ? 'bg-amber-500' : 'bg-emerald-500'
        }`}
      />
      {label}
    </span>
  );
}

function VitalChart({
  title,
  unit,
  avg,
  dates,
  icon: Icon,
  iconClass,
  yLabels,
  lines,
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${iconClass}`}
          >
            <Icon className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900">{title}</div>
            <div className="text-[11px] text-slate-400">{unit}</div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] text-slate-400 font-medium">Average</div>
          <div className="text-sm font-extrabold text-slate-900">{avg}</div>
        </div>
      </div>

      {/* Legend if multiple series */}
      <div className="flex justify-end gap-4 text-[10px] text-slate-500 mb-1">
        {lines.map((l) => (
          <span key={l.label} className="inline-flex items-center gap-1">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: l.color }}
            />
            {l.label}
          </span>
        ))}
      </div>

      <div className="flex gap-2">
        <div className="flex flex-col justify-between text-[10px] text-slate-400 py-1">
          {yLabels.map((yl) => (
            <span key={yl}>{yl}</span>
          ))}
        </div>
        <div className="flex-1">
          <svg viewBox="0 0 360 110" className="w-full h-28 overflow-visible">
            {[20, 45, 70, 95].map((y) => (
              <line
                key={y}
                x1="0"
                y1={y}
                x2="360"
                y2={y}
                stroke="#F1F5F9"
                strokeDasharray="3 3"
              />
            ))}
            {lines.map((line) => (
              <g key={line.label}>
                <polyline
                  fill="none"
                  stroke={line.color}
                  strokeWidth="2"
                  points={line.points
                    .map((p, i) => `${i * 55 + 10},${p}`)
                    .join(' ')}
                />
                {line.points.map((p, i) => (
                  <circle
                    key={i}
                    cx={i * 55 + 10}
                    cy={p}
                    r="3.5"
                    fill="#fff"
                    stroke={line.color}
                    strokeWidth="2"
                  >
                    {line.values?.[i] && (
                      <title>{`${dates[i]}: ${line.values[i]} ${unit}`}</title>
                    )}
                  </circle>
                ))}
              </g>
            ))}
          </svg>
          <div className="flex justify-between text-[10px] text-slate-400 px-1">
            {dates.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HealthRecordsPage({ patient }) {
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'graph' | 'profile'
  const [range, setRange] = useState('30 Days');

  const patientName = patient?.name || 'Mr. James Wilson';

  const activeVitals = VITALS_BY_RANGE[range] || VITALS_BY_RANGE['30 Days'];

  if (viewMode === 'graph') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-bold text-slate-900">Health Records</h1>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Visits Table</span>
          </button>
        </div>

        {/* Patient Banner */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-teal-50 border border-teal-100 text-bloom-teal flex items-center justify-center shrink-0">
            <User className="w-6 h-6" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900">{patientName}</div>
            <div className="text-xs text-slate-500">
              UHID: {patient?.id || 'HMH123456'} ·{' '}
              {patient?.gender || 'Male'} · {patient?.age || '42 Years'}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Vitals</h2>
          <div className="flex flex-wrap gap-2">
            {GRAPH_RANGES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  range === r
                    ? 'bg-bloom-teal text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-bloom-teal/50'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <VitalChart
            title="Blood Pressure"
            unit="mmHg"
            avg={activeVitals.bp.avg}
            dates={activeVitals.dates}
            icon={Heart}
            iconClass="bg-rose-50 text-rose-500"
            yLabels={['150', '120', '90', '60', '30', '0']}
            lines={[
              {
                label: 'Systolic',
                color: '#16A34A',
                points: activeVitals.bp.systolic,
                values: activeVitals.bp.values,
              },
              {
                label: 'Diastolic',
                color: '#2563EB',
                points: activeVitals.bp.diastolic,
                values: activeVitals.bp.values,
              },
            ]}
          />
          <VitalChart
            title="Blood Sugar"
            unit="mg/dL"
            avg={activeVitals.sugar.avg}
            dates={activeVitals.dates}
            icon={Droplets}
            iconClass="bg-sky-50 text-sky-600"
            yLabels={['200', '150', '100', '50', '0']}
            lines={[
              {
                label: 'Blood Sugar',
                color: '#2563EB',
                points: activeVitals.sugar.points,
                values: activeVitals.sugar.values,
              },
            ]}
          />
          <VitalChart
            title="Weight"
            unit="kg"
            avg={activeVitals.weight.avg}
            dates={activeVitals.dates}
            icon={Scale}
            iconClass="bg-purple-50 text-purple-600"
            yLabels={['80', '75', '70', '65', '60', '55', '50']}
            lines={[
              {
                label: 'Weight',
                color: '#9333EA',
                points: activeVitals.weight.points,
                values: activeVitals.weight.values,
              },
            ]}
          />
          <VitalChart
            title="Temperature"
            unit="°F"
            avg={activeVitals.temp.avg}
            dates={activeVitals.dates}
            icon={Thermometer}
            iconClass="bg-amber-50 text-amber-600"
            yLabels={['104', '102', '100', '98', '96', '94']}
            lines={[
              {
                label: 'Temp',
                color: '#EA580C',
                points: activeVitals.temp.points,
                values: activeVitals.temp.values,
              },
            ]}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-teal-50 border border-teal-100 text-bloom-teal flex items-center justify-center shrink-0">
            <HeartPulse className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Health Records</h1>
            <p className="text-xs text-slate-500">
              Overview of vital signs recorded during OP visits.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setViewMode((m) => (m === 'profile' ? 'table' : 'profile'))
            }
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            {viewMode === 'profile' ? 'OP Vitals Table' : 'Registered Profile'}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('graph')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-bloom-teal hover:bg-bloom-tealDark text-white text-xs font-semibold shadow-sm"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>View Graph</span>
          </button>
        </div>
      </div>

      {viewMode === 'profile' ? (
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4 text-xs">
          <h2 className="text-sm font-bold text-slate-900">
            Registered Patient Details ({patient?.id || 'BH-1001'})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <div className="text-slate-400">Full Name</div>
              <div className="font-bold text-slate-900 mt-1">{patientName}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <div className="text-slate-400">Gender &amp; Age</div>
              <div className="font-bold text-slate-900 mt-1">
                {patient?.gender || 'Not specified'} · {patient?.age || 'N/A'}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <div className="text-slate-400">Blood Group</div>
              <div className="font-bold text-slate-900 mt-1">
                {patient?.bloodGroup || 'N/A'}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <div className="text-slate-400">Phone &amp; Email</div>
              <div className="font-bold text-slate-900 mt-1 break-all">
                {patient?.phone || 'Not provided'} ·{' '}
                {patient?.emailAddress || patient?.accountEmail || ''}
              </div>
            </div>
          </div>
        </section>
      ) : (
        /* OP Vitals Table */
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-700 font-semibold">
                  <th className="py-3.5 px-5">
                    <span className="inline-flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-500" />
                      Visit Date &amp; Time
                    </span>
                  </th>
                  <th className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-2">
                      <Heart className="w-4 h-4 text-sky-600" />
                      Blood Pressure <span className="text-slate-400 font-normal">(mmHg)</span>
                    </span>
                  </th>
                  <th className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-2">
                      <Droplets className="w-4 h-4 text-sky-600" />
                      Blood Sugar <span className="text-slate-400 font-normal">(mg/dL)</span>
                    </span>
                  </th>
                  <th className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-2">
                      <Scale className="w-4 h-4 text-sky-600" />
                      Weight <span className="text-slate-400 font-normal">(kg)</span>
                    </span>
                  </th>
                  <th className="py-3.5 px-5">
                    <span className="inline-flex items-center gap-2">
                      <Thermometer className="w-4 h-4 text-sky-600" />
                      Temperature <span className="text-slate-400 font-normal">(°F)</span>
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {VITALS_VISITS.map((v) => (
                  <tr key={v.date} className="hover:bg-slate-50/50">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/70 flex items-center justify-center text-slate-500">
                          <Calendar className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">{v.date}</div>
                          <div className="text-[11px] text-slate-500">{v.time}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{v.bp}</div>
                      <StatusDot label={v.bpStatus} />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{v.sugar}</div>
                      <StatusDot label={v.sugarStatus} />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{v.weight}</div>
                      <StatusDot label={v.weightStatus} />
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="font-bold text-slate-900">{v.temp}</div>
                      <StatusDot label={v.tempStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
