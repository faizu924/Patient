import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Stethoscope,
  Search,
  LayoutGrid,
  List,
  Check,
  Info,
  Sparkles,
} from 'lucide-react';
import { ALL_DEPARTMENTS } from '../data/hospitalCatalog';

export default function AllDepartmentsPage({
  selectedDepartmentId,
  onSelectDepartment,
  onBackToBookAppointment,
  onTryAiSearch,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'

  const filteredDepartments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ALL_DEPARTMENTS;
    return ALL_DEPARTMENTS.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        (d.subtitle && d.subtitle.toLowerCase().includes(q)) ||
        (d.description && d.description.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onBackToBookAppointment}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-bloom-teal hover:underline"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Book Appointment</span>
      </button>

      {/* Header */}
      <div className="flex items-center gap-3.5">
        <div className="w-11 h-11 rounded-xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-center text-bloom-teal shrink-0">
          <Stethoscope className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Select a Department
          </h1>
          <p className="text-xs text-slate-500">
            Browse all departments ({ALL_DEPARTMENTS.length}) and choose the one
            that best fits your health concern.
          </p>
        </div>
      </div>

      {/* Main White Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 sm:p-5 space-y-4">
        {/* Search + View Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search department (e.g., Cardiology, ENT, Gynaecology...)"
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-bloom-teal/25 focus:border-bloom-teal"
            />
          </div>

          <div className="inline-flex items-center bg-slate-50 border border-slate-200/80 rounded-xl p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                viewMode === 'grid'
                  ? 'bg-teal-50 text-bloom-teal border border-teal-100 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grid View</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                viewMode === 'list'
                  ? 'bg-teal-50 text-bloom-teal border border-teal-100 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List View</span>
            </button>
          </div>
        </div>

        {/* Departments Grid or List */}
        {filteredDepartments.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            No departments matched &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
            {filteredDepartments.map((dept) => {
              const isSelected = selectedDepartmentId === dept.id;
              return (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => onSelectDepartment(dept)}
                  className={`relative text-left rounded-xl p-3 border transition flex items-center gap-2.5 ${
                    isSelected
                      ? 'border-bloom-teal bg-teal-50/40 ring-1 ring-bloom-teal/30'
                      : 'border-slate-200/80 bg-white hover:border-bloom-teal/50 hover:bg-slate-50/50'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${dept.color}`}
                  >
                    <Stethoscope className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 pr-4">
                    <div className="text-xs font-bold text-slate-800 leading-tight">
                      {dept.name}
                    </div>
                    {dept.subtitle && (
                      <div className="text-[10px] text-slate-500 mt-0.5 truncate">
                        {dept.subtitle}
                      </div>
                    )}
                  </div>
                  {isSelected && (
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-bloom-teal text-white flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl">
            {filteredDepartments.map((dept, index) => {
              const isSelected = selectedDepartmentId === dept.id;
              return (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => onSelectDepartment(dept)}
                  className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition ${
                    isSelected ? 'bg-teal-50/40' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-teal-50 text-bloom-teal text-[11px] font-bold flex items-center justify-center shrink-0">
                      {index + 1}
                    </span>
                    <div>
                      <div className="text-xs font-bold text-slate-800">
                        {dept.name}{' '}
                        {dept.subtitle && (
                          <span className="font-normal text-slate-500">
                            · {dept.subtitle}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {dept.description}
                      </div>
                    </div>
                  </div>
                  {isSelected && (
                    <span className="px-2.5 py-0.5 rounded-full bg-bloom-teal text-white text-[10px] font-semibold">
                      Selected
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Bottom AI Health Search Banner */}
        <div className="rounded-xl bg-slate-50 border border-slate-200/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs">
            <Info className="w-4 h-4 text-bloom-teal shrink-0" />
            <div>
              <div className="font-bold text-slate-800">
                Not sure which department to choose?
              </div>
              <div className="text-slate-500 text-[11px]">
                Use AI Health Search to describe your symptoms and get a
                recommended department and doctor.
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onTryAiSearch}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-bloom-teal/40 bg-white hover:bg-teal-50 text-xs font-semibold text-bloom-teal transition"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Try AI Health Search</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
