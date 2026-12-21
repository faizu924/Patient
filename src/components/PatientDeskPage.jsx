import React, { useMemo, useState } from 'react';
import {
  User,
  MapPin,
  Phone,
  Users,
  ShieldCheck,
  Mail,
  RotateCcw,
  X,
  Save,
  Plus,
  Trash2,
  LogOut,
  CheckCircle2,
  ClipboardList,
} from 'lucide-react';
import BloomLogo from './BloomLogo';
import { getSavedPatients, savePatientRecord } from '../utils/storage';

const INITIAL_FORM = {
  firstName: '',
  lastName: '',
  gender: '',
  dob: '',
  bloodGroup: '',
  maritalStatus: '',
  nationality: '',
  phoneNumber: '',
  alternateNumber: '',
  emailAddress: '',
  occupation: '',
  education: '',
  employer: '',
  sameAsAadhar: false,
  permAddress: '',
  permCity: '',
  permState: '',
  permPincode: '',
  permCountry: '',
  commAddress: '',
  commCity: '',
  commState: '',
  commPincode: '',
  commCountry: '',
  emergencyName: '',
  emergencyRelationship: '',
  emergencyPhone: '',
  emergencyAddress: '',
  emergencyAltPhone: '',
  consentChecked: false,
};

const EMPTY_FAMILY_MEMBER = {
  relationship: '',
  firstName: '',
  lastName: '',
  gender: '',
  bloodGroup: '',
};

function calculateAge(dobString) {
  if (!dobString) return '';
  const dob = new Date(dobString);
  if (Number.isNaN(dob.getTime())) return '';
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age >= 0 ? `${age} yrs` : '';
}

function RequiredLabel({ children, required = false }) {
  return (
    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
      {children}
      {required && <span className="text-rose-500 ml-0.5">*</span>}
    </label>
  );
}

const inputBase =
  'w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-bloom-blue/20 focus:border-bloom-blue transition';

export default function PatientDeskPage({
  userLabel,
  accountInfo,
  onCancel,
  onLogout,
  onPatientRegistered,
}) {
  const [form, setForm] = useState(() => {
    const parts = (accountInfo?.fullName || '').trim().split(/\s+/);
    const firstName = parts[0] || '';
    const lastName = parts.slice(1).join(' ') || '';
    return {
      ...INITIAL_FORM,
      firstName,
      lastName,
      phoneNumber: accountInfo?.mobile || '',
      emailAddress:
        accountInfo?.email ||
        (userLabel && userLabel.includes('@') ? userLabel : ''),
    };
  });
  const [familyDraft, setFamilyDraft] = useState(EMPTY_FAMILY_MEMBER);
  const [familyMembers, setFamilyMembers] = useState([]);
  const [savedPatients, setSavedPatients] = useState(() => getSavedPatients());
  const [showPatientsModal, setShowPatientsModal] = useState(false);
  const [toast, setToast] = useState(null);

  const computedAge = useMemo(() => calculateAge(form.dob), [form.dob]);

  const updateField = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (next.sameAsAadhar) {
        if (field === 'permAddress') next.commAddress = value;
        if (field === 'permCity') next.commCity = value;
        if (field === 'permState') next.commState = value;
        if (field === 'permPincode') next.commPincode = value;
        if (field === 'permCountry') next.commCountry = value;
      }
      return next;
    });
  };

  const handleToggleSameAsAadhar = (checked) => {
    setForm((prev) => ({
      ...prev,
      sameAsAadhar: checked,
      ...(checked
        ? {
            commAddress: prev.permAddress,
            commCity: prev.permCity,
            commState: prev.permState,
            commPincode: prev.permPincode,
            commCountry: prev.permCountry,
          }
        : {}),
    }));
  };

  const handleAddFamilyMember = () => {
    if (!familyDraft.firstName.trim() && !familyDraft.relationship) {
      setToast({
        type: 'info',
        message: 'Enter a relationship or name before adding a family member.',
      });
      return;
    }
    setFamilyMembers((prev) => [
      ...prev,
      { ...familyDraft, id: Date.now() },
    ]);
    setFamilyDraft(EMPTY_FAMILY_MEMBER);
  };

  const handleRemoveFamilyMember = (id) => {
    setFamilyMembers((prev) => prev.filter((m) => m.id !== id));
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setFamilyDraft(EMPTY_FAMILY_MEMBER);
    setFamilyMembers([]);
    setToast({ type: 'info', message: 'Registration form has been reset.' });
  };

  const handleSavePatient = (e) => {
    e.preventDefault();
    if (!form.consentChecked) {
      setToast({
        type: 'error',
        message: 'Please confirm the Review & Consent checkbox before saving.',
      });
      return;
    }

    const combinedFamily = familyDraft.firstName.trim()
      ? [...familyMembers, { ...familyDraft, id: Date.now() }]
      : familyMembers;

    const patientRecord = {
      id: `BH-${String(1001 + savedPatients.length)}`,
      name:
        `${form.firstName} ${form.lastName}`.trim() ||
        accountInfo?.fullName ||
        'Sample Patient',
      firstName: form.firstName,
      lastName: form.lastName,
      gender: form.gender || 'Not specified',
      dob: form.dob || '',
      age: computedAge || 'N/A',
      bloodGroup: form.bloodGroup || 'N/A',
      maritalStatus: form.maritalStatus || 'N/A',
      nationality: form.nationality || 'N/A',
      phone: form.phoneNumber || accountInfo?.mobile || 'Not provided',
      phoneNumber: form.phoneNumber || accountInfo?.mobile || '',
      alternateNumber: form.alternateNumber || '',
      emailAddress:
        form.emailAddress || accountInfo?.email || userLabel || '',
      accountEmail: accountInfo?.email || form.emailAddress || userLabel || '',
      occupation: form.occupation || '',
      education: form.education || '',
      employer: form.employer || '',
      permAddress: form.permAddress || '',
      permCity: form.permCity || '',
      permState: form.permState || '',
      permPincode: form.permPincode || '',
      permCountry: form.permCountry || '',
      commAddress: form.commAddress || '',
      commCity: form.commCity || '',
      commState: form.commState || '',
      commPincode: form.commPincode || '',
      commCountry: form.commCountry || '',
      city: form.permCity || form.commCity || 'N/A',
      emergencyName: form.emergencyName || '',
      emergencyRelationship: form.emergencyRelationship || '',
      emergencyPhone: form.emergencyPhone || '',
      emergencyAddress: form.emergencyAddress || '',
      emergencyAltPhone: form.emergencyAltPhone || '',
      familyMembers: combinedFamily,
      familyCount: combinedFamily.length,
      createdAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    const updated = savePatientRecord(patientRecord);
    setSavedPatients(updated);
    setToast({
      type: 'success',
      message: `Patient ${patientRecord.name} (${patientRecord.id}) saved to BloomLife Desk!`,
    });
    setForm(INITIAL_FORM);
    setFamilyDraft(EMPTY_FAMILY_MEMBER);
    setFamilyMembers([]);
    if (onPatientRegistered) {
      onPatientRegistered(patientRecord);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-slate-800 pb-10">
      {/* Top Desk Navigation Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <BloomLogo size="sm" />
            <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-teal-50 text-bloom-teal border border-teal-100">
              Patient Registration Desk
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {userLabel && (
              <span className="hidden md:inline text-xs text-slate-500 mr-1">
                Signed in as <strong className="text-slate-700">{userLabel}</strong>
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowPatientsModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
            >
              <ClipboardList className="w-3.5 h-3.5 text-bloom-teal" />
              <span>Desk Records ({savedPatients.length})</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-xs font-semibold text-slate-600 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Registration Form
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Fill in all the patient details below
            </p>
          </div>

          {toast && (
            <div
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border shadow-sm ${
                toast.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : toast.type === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                  : 'bg-sky-50 border-sky-200 text-sky-800'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{toast.message}</span>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="ml-1 opacity-70 hover:opacity-100"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        <form onSubmit={handleSavePatient} className="space-y-4">
          {/* 1. Personal Information */}
          <section className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 sm:p-5">
            <div className="flex items-center gap-2 mb-4">
              <User className="w-4 h-4 text-bloom-blue" />
              <h2 className="text-sm font-bold text-slate-800">Personal Information</h2>
            </div>

            {/* Row 1 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
              <div>
                <RequiredLabel required>First Name</RequiredLabel>
                <input
                  type="text"
                  value={form.firstName}
                  onChange={(e) => updateField('firstName', e.target.value)}
                  placeholder="Enter first name"
                  className={inputBase}
                />
              </div>
              <div>
                <RequiredLabel required>Last Name</RequiredLabel>
                <input
                  type="text"
                  value={form.lastName}
                  onChange={(e) => updateField('lastName', e.target.value)}
                  placeholder="Enter last name"
                  className={inputBase}
                />
              </div>
              <div>
                <RequiredLabel required>Gender</RequiredLabel>
                <select
                  value={form.gender}
                  onChange={(e) => updateField('gender', e.target.value)}
                  className={inputBase}
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <RequiredLabel required>Date of Birth</RequiredLabel>
                <input
                  type="date"
                  value={form.dob}
                  onChange={(e) => updateField('dob', e.target.value)}
                  className={inputBase}
                />
              </div>
              <div>
                <RequiredLabel>Age</RequiredLabel>
                <input
                  type="text"
                  readOnly
                  value={computedAge}
                  placeholder="Auto calculated"
                  className={`${inputBase} bg-slate-100 text-slate-600 cursor-not-allowed`}
                />
              </div>
              <div>
                <RequiredLabel>Blood Group</RequiredLabel>
                <select
                  value={form.bloodGroup}
                  onChange={(e) => updateField('bloodGroup', e.target.value)}
                  className={inputBase}
                >
                  <option value="">Select blood group</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <RequiredLabel>Marital Status</RequiredLabel>
                <select
                  value={form.maritalStatus}
                  onChange={(e) => updateField('maritalStatus', e.target.value)}
                  className={inputBase}
                >
                  <option value="">Select marital status</option>
                  <option value="Single">Single</option>
                  <option value="Married">Married</option>
                  <option value="Divorced">Divorced</option>
                  <option value="Widowed">Widowed</option>
                </select>
              </div>
            </div>

            {/* Row 2 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
              <div>
                <RequiredLabel required>Nationality</RequiredLabel>
                <select
                  value={form.nationality}
                  onChange={(e) => updateField('nationality', e.target.value)}
                  className={inputBase}
                >
                  <option value="">Select nationality</option>
                  <option value="Indian">Indian</option>
                  <option value="American">American</option>
                  <option value="British">British</option>
                  <option value="UAE">UAE</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <RequiredLabel required>Phone Number</RequiredLabel>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={form.phoneNumber}
                    onChange={(e) => updateField('phoneNumber', e.target.value)}
                    placeholder="Enter mobile number"
                    className={`${inputBase} pl-8`}
                  />
                </div>
              </div>
              <div>
                <RequiredLabel>Alternate Number</RequiredLabel>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={form.alternateNumber}
                    onChange={(e) => updateField('alternateNumber', e.target.value)}
                    placeholder="Enter alternate number"
                    className={`${inputBase} pl-8`}
                  />
                </div>
              </div>
              <div>
                <RequiredLabel>Email Address</RequiredLabel>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={form.emailAddress}
                    onChange={(e) => updateField('emailAddress', e.target.value)}
                    placeholder="Enter email address"
                    className={`${inputBase} pl-8`}
                  />
                </div>
              </div>
            </div>

            {/* Row 3 */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
              <div>
                <RequiredLabel>Occupation</RequiredLabel>
                <input
                  type="text"
                  value={form.occupation}
                  onChange={(e) => updateField('occupation', e.target.value)}
                  placeholder="Enter occupation"
                  className={inputBase}
                />
              </div>
              <div>
                <RequiredLabel>Education</RequiredLabel>
                <select
                  value={form.education}
                  onChange={(e) => updateField('education', e.target.value)}
                  className={inputBase}
                >
                  <option value="">Select education</option>
                  <option value="High School">High School</option>
                  <option value="Graduate">Graduate</option>
                  <option value="Post Graduate">Post Graduate</option>
                  <option value="Doctorate">Doctorate</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <RequiredLabel>Employer / Organization</RequiredLabel>
                <input
                  type="text"
                  value={form.employer}
                  onChange={(e) => updateField('employer', e.target.value)}
                  placeholder="Enter employer name"
                  className={inputBase}
                />
              </div>
            </div>
          </section>

          {/* 2. Address Information */}
          <section className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 sm:p-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {/* Permanent Address */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <MapPin className="w-4 h-4 text-bloom-blue" />
                  <h2 className="text-sm font-bold text-slate-800">Address Information</h2>
                </div>

                <RequiredLabel>Permanent Address (As Per Aadhar)</RequiredLabel>
                <input
                  type="text"
                  value={form.permAddress}
                  onChange={(e) => updateField('permAddress', e.target.value)}
                  placeholder="House No., Building, Street"
                  className={inputBase}
                />

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3">
                  <div>
                    <RequiredLabel required>City / Town</RequiredLabel>
                    <input
                      type="text"
                      value={form.permCity}
                      onChange={(e) => updateField('permCity', e.target.value)}
                      placeholder="Enter city"
                      className={inputBase}
                    />
                  </div>
                  <div>
                    <RequiredLabel required>State</RequiredLabel>
                    <select
                      value={form.permState}
                      onChange={(e) => updateField('permState', e.target.value)}
                      className={inputBase}
                    >
                      <option value="">Select state</option>
                      <option value="Karnataka">Karnataka</option>
                      <option value="Maharashtra">Maharashtra</option>
                      <option value="Tamil Nadu">Tamil Nadu</option>
                      <option value="Kerala">Kerala</option>
                      <option value="Delhi">Delhi</option>
                      <option value="Telangana">Telangana</option>
                    </select>
                  </div>
                  <div>
                    <RequiredLabel required>Pincode</RequiredLabel>
                    <input
                      type="text"
                      value={form.permPincode}
                      onChange={(e) => updateField('permPincode', e.target.value)}
                      placeholder="Enter pincode"
                      className={inputBase}
                    />
                  </div>
                  <div>
                    <RequiredLabel required>Country</RequiredLabel>
                    <select
                      value={form.permCountry}
                      onChange={(e) => updateField('permCountry', e.target.value)}
                      className={inputBase}
                    >
                      <option value="">Select country</option>
                      <option value="India">India</option>
                      <option value="USA">USA</option>
                      <option value="UK">UK</option>
                      <option value="UAE">UAE</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Address of Communication */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={form.sameAsAadhar}
                      onChange={(e) => handleToggleSameAsAadhar(e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-slate-300 text-bloom-blue focus:ring-bloom-blue"
                    />
                    <span className="text-xs font-medium text-slate-700">
                      As Per Same to Aadhar Address
                    </span>
                  </label>
                </div>

                <RequiredLabel>Address of Communication</RequiredLabel>
                <input
                  type="text"
                  disabled={form.sameAsAadhar}
                  value={form.commAddress}
                  onChange={(e) => updateField('commAddress', e.target.value)}
                  placeholder="House No., Building, Street"
                  className={`${inputBase} ${form.sameAsAadhar ? 'bg-slate-50' : ''}`}
                />

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3">
                  <div>
                    <RequiredLabel required>City / Town</RequiredLabel>
                    <input
                      type="text"
                      disabled={form.sameAsAadhar}
                      value={form.commCity}
                      onChange={(e) => updateField('commCity', e.target.value)}
                      placeholder="Enter city"
                      className={`${inputBase} ${form.sameAsAadhar ? 'bg-slate-50' : ''}`}
                    />
                  </div>
                  <div>
                    <RequiredLabel required>State</RequiredLabel>
                    <select
                      disabled={form.sameAsAadhar}
                      value={form.commState}
                      onChange={(e) => updateField('commState', e.target.value)}
                      className={`${inputBase} ${form.sameAsAadhar ? 'bg-slate-50' : ''}`}
                    >
                      <option value="">Select state</option>
                      <option value="Karnataka">Karnataka</option>
                      <option value="Maharashtra">Maharashtra</option>
                      <option value="Tamil Nadu">Tamil Nadu</option>
                      <option value="Kerala">Kerala</option>
                      <option value="Delhi">Delhi</option>
                      <option value="Telangana">Telangana</option>
                    </select>
                  </div>
                  <div>
                    <RequiredLabel required>Pincode</RequiredLabel>
                    <input
                      type="text"
                      disabled={form.sameAsAadhar}
                      value={form.commPincode}
                      onChange={(e) => updateField('commPincode', e.target.value)}
                      placeholder="Enter pincode"
                      className={`${inputBase} ${form.sameAsAadhar ? 'bg-slate-50' : ''}`}
                    />
                  </div>
                  <div>
                    <RequiredLabel required>Country</RequiredLabel>
                    <select
                      disabled={form.sameAsAadhar}
                      value={form.commCountry}
                      onChange={(e) => updateField('commCountry', e.target.value)}
                      className={`${inputBase} ${form.sameAsAadhar ? 'bg-slate-50' : ''}`}
                    >
                      <option value="">Select country</option>
                      <option value="India">India</option>
                      <option value="USA">USA</option>
                      <option value="UK">UK</option>
                      <option value="UAE">UAE</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3. Emergency Contact & Add Family Member */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Emergency Contact */}
            <section className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 sm:p-5">
              <div className="flex items-center gap-2 mb-4">
                <Phone className="w-4 h-4 text-bloom-blue" />
                <h2 className="text-sm font-bold text-slate-800">Emergency Contact</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <RequiredLabel required>Contact Person Name</RequiredLabel>
                  <input
                    type="text"
                    value={form.emergencyName}
                    onChange={(e) => updateField('emergencyName', e.target.value)}
                    placeholder="Enter contact person name"
                    className={inputBase}
                  />
                </div>
                <div>
                  <RequiredLabel required>Relationship</RequiredLabel>
                  <select
                    value={form.emergencyRelationship}
                    onChange={(e) =>
                      updateField('emergencyRelationship', e.target.value)
                    }
                    className={inputBase}
                  >
                    <option value="">Select relationship</option>
                    <option value="Spouse">Spouse</option>
                    <option value="Parent">Parent</option>
                    <option value="Sibling">Sibling</option>
                    <option value="Child">Child</option>
                    <option value="Friend">Friend</option>
                  </select>
                </div>
                <div>
                  <RequiredLabel required>Phone Number</RequiredLabel>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={form.emergencyPhone}
                      onChange={(e) => updateField('emergencyPhone', e.target.value)}
                      placeholder="Enter contact number"
                      className={`${inputBase} pl-8`}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
                <div className="sm:col-span-2">
                  <RequiredLabel>Address</RequiredLabel>
                  <input
                    type="text"
                    value={form.emergencyAddress}
                    onChange={(e) => updateField('emergencyAddress', e.target.value)}
                    placeholder="Enter address"
                    className={inputBase}
                  />
                </div>
                <div>
                  <RequiredLabel>Alternate Number</RequiredLabel>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={form.emergencyAltPhone}
                      onChange={(e) =>
                        updateField('emergencyAltPhone', e.target.value)
                      }
                      placeholder="Enter alternate number"
                      className={`${inputBase} pl-8`}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Add Family Member */}
            <section className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-bloom-blue" />
                  <h2 className="text-sm font-bold text-slate-800">Add Family Member</h2>
                </div>
                <button
                  type="button"
                  onClick={handleAddFamilyMember}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-bloom-blue/40 text-bloom-blue hover:bg-blue-50 text-xs font-semibold transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Member</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <RequiredLabel required>Relationship</RequiredLabel>
                  <select
                    value={familyDraft.relationship}
                    onChange={(e) =>
                      setFamilyDraft((p) => ({ ...p, relationship: e.target.value }))
                    }
                    className={inputBase}
                  >
                    <option value="">Select relationship</option>
                    <option value="Spouse">Spouse</option>
                    <option value="Father">Father</option>
                    <option value="Mother">Mother</option>
                    <option value="Son">Son</option>
                    <option value="Daughter">Daughter</option>
                    <option value="Sibling">Sibling</option>
                  </select>
                </div>
                <div>
                  <RequiredLabel required>First Name</RequiredLabel>
                  <input
                    type="text"
                    value={familyDraft.firstName}
                    onChange={(e) =>
                      setFamilyDraft((p) => ({ ...p, firstName: e.target.value }))
                    }
                    placeholder="Enter first name"
                    className={inputBase}
                  />
                </div>
                <div>
                  <RequiredLabel required>Last Name</RequiredLabel>
                  <input
                    type="text"
                    value={familyDraft.lastName}
                    onChange={(e) =>
                      setFamilyDraft((p) => ({ ...p, lastName: e.target.value }))
                    }
                    placeholder="Enter last name"
                    className={inputBase}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                <div>
                  <RequiredLabel required>Gender</RequiredLabel>
                  <select
                    value={familyDraft.gender}
                    onChange={(e) =>
                      setFamilyDraft((p) => ({ ...p, gender: e.target.value }))
                    }
                    className={inputBase}
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <RequiredLabel>Blood Group</RequiredLabel>
                  <select
                    value={familyDraft.bloodGroup}
                    onChange={(e) =>
                      setFamilyDraft((p) => ({ ...p, bloodGroup: e.target.value }))
                    }
                    className={inputBase}
                  >
                    <option value="">Select blood group</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {familyMembers.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5">
                  {familyMembers.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between bg-slate-50 px-3 py-1.5 rounded-lg text-xs"
                    >
                      <span>
                        <strong className="text-slate-800">
                          {member.firstName} {member.lastName}
                        </strong>{' '}
                        <span className="text-slate-500">
                          ({member.relationship || 'Family'}
                          {member.bloodGroup ? ` · ${member.bloodGroup}` : ''})
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFamilyMember(member.id)}
                        className="text-slate-400 hover:text-rose-500"
                        aria-label="Remove family member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* 4. Review & Consent */}
          <section className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 sm:p-5">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="w-4 h-4 text-bloom-blue" />
              <h2 className="text-sm font-bold text-slate-800">Review &amp; Consent</h2>
            </div>

            <label className="flex items-center gap-3 rounded-lg bg-[#F1F5FC] border border-slate-200/70 px-4 py-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.consentChecked}
                onChange={(e) => updateField('consentChecked', e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-bloom-blue focus:ring-bloom-blue shrink-0"
              />
              <span className="text-xs text-slate-600 leading-relaxed">
                I confirm that the above information is correct to the best of my knowledge
                and I consent to the hospital storing and processing this data for medical
                care and administrative purposes.
              </span>
            </label>
          </section>

          {/* Bottom Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-sm transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Form</span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onCancel || handleReset}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-sm transition"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-bloom-blue hover:bg-bloom-blueDark text-white text-xs font-semibold shadow-sm shadow-bloom-blue/25 transition"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Patient</span>
              </button>
            </div>
          </div>
        </form>
      </main>

      {/* Saved Patients Desk Modal */}
      {showPatientsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-2xl w-full p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Registered Patients Desk
                </h3>
                <p className="text-xs text-slate-500">
                  Patients saved during this session
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPatientsModal(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {savedPatients.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500">
                No patients registered yet. Fill out the Registration Form and click{' '}
                <strong>Save Patient</strong>.
              </div>
            ) : (
              <div className="mt-4 space-y-2 max-h-80 overflow-y-auto">
                {savedPatients.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-slate-100 bg-slate-50/70 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900">
                        {p.name}{' '}
                        <span className="ml-1.5 px-2 py-0.5 rounded-full bg-teal-50 text-bloom-teal text-[10px]">
                          {p.id}
                        </span>
                      </div>
                      <div className="text-slate-500 mt-0.5">
                        {p.gender} · {p.age} · Blood: {p.bloodGroup} · City: {p.city}
                      </div>
                    </div>
                    <div className="text-right text-slate-500">
                      <div>{p.phone}</div>
                      <div className="text-[11px]">Saved at {p.createdAt}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
