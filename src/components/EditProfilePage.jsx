import React, { useMemo, useState } from 'react';
import {
  User,
  MapPin,
  Phone,
  Mail,
  Users,
  ShieldCheck,
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
  X,
  Save,
} from 'lucide-react';
import { savePatientRecord } from '../utils/storage';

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
  return age >= 0 ? String(age) : '';
}

function buildInitialState(patient) {
  const nameParts = (patient?.name || '').trim().split(/\s+/);
  return {
    firstName: patient?.firstName || nameParts[0] || '',
    lastName: patient?.lastName || nameParts.slice(1).join(' ') || '',
    gender: patient?.gender && patient.gender !== 'Not specified' ? patient.gender : '',
    dob: patient?.dob || '',
    nationality: patient?.nationality && patient.nationality !== 'N/A' ? patient.nationality : '',
    phoneNumber: patient?.phoneNumber || (patient?.phone !== 'Not provided' ? patient?.phone : '') || '',
    alternateNumber: patient?.alternateNumber || '',
    emailAddress: patient?.emailAddress || patient?.accountEmail || '',
    bloodGroup: patient?.bloodGroup && patient.bloodGroup !== 'N/A' ? patient.bloodGroup : '',
    maritalStatus: patient?.maritalStatus && patient.maritalStatus !== 'N/A' ? patient.maritalStatus : '',
    occupation: patient?.occupation || '',
    employer: patient?.employer || '',
    education: patient?.education || '',
    preferredLanguage: patient?.preferredLanguage || 'English',
    communicationPreference: patient?.communicationPreference || 'Email',
    referralSource: patient?.referralSource || '',
    sameAsAadhar: false,
    permAddress: patient?.permAddress || '',
    permCity: patient?.permCity || '',
    permState: patient?.permState || '',
    permPincode: patient?.permPincode || '',
    permCountry: patient?.permCountry || '',
    commAddress: patient?.commAddress || '',
    commCity: patient?.commCity || '',
    commState: patient?.commState || '',
    commPincode: patient?.commPincode || '',
    commCountry: patient?.commCountry || '',
    emergencyName: patient?.emergencyName || '',
    emergencyRelationship: patient?.emergencyRelationship || '',
    emergencyPhone: patient?.emergencyPhone || '',
    emergencyAddress: patient?.emergencyAddress || '',
    emergencyAltPhone: patient?.emergencyAltPhone || '',
    consentChecked: true,
  };
}

function FieldLabel({ children, required = false }) {
  return (
    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
      {children}
      {required && <span className="text-rose-500 ml-0.5">*</span>}
    </label>
  );
}

const inputBase =
  'w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-bloom-blue/20 focus:border-bloom-blue transition';

const EMPTY_MEMBER = {
  id: null,
  firstName: '',
  lastName: '',
  relationship: '',
  gender: '',
  dob: '',
  bloodGroup: '',
};

export default function EditProfilePage({
  patient,
  onBackToDashboard,
  onSaveSuccess,
}) {
  const [form, setForm] = useState(() => buildInitialState(patient));
  const [familyMembers, setFamilyMembers] = useState(
    () => patient?.familyMembers || []
  );
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [memberDraft, setMemberDraft] = useState(EMPTY_MEMBER);
  const [errorMsg, setErrorMsg] = useState('');

  const computedAge = useMemo(
    () => calculateAge(form.dob) || (patient?.age && patient.age !== 'N/A' ? patient.age.replace(/\s*yrs$/i, '') : ''),
    [form.dob, patient?.age]
  );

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

  const handleReset = () => {
    setForm(buildInitialState(patient));
    setFamilyMembers(patient?.familyMembers || []);
    setErrorMsg('');
  };

  const openAddMember = () => {
    setMemberDraft(EMPTY_MEMBER);
    setMemberModalOpen(true);
  };

  const openEditMember = (member) => {
    setMemberDraft({
      id: member.id,
      firstName: member.firstName || '',
      lastName: member.lastName || '',
      relationship: member.relationship || '',
      gender: member.gender || '',
      dob: member.dob || '',
      bloodGroup: member.bloodGroup || '',
    });
    setMemberModalOpen(true);
  };

  const handleSaveMember = (e) => {
    e.preventDefault();
    if (!memberDraft.firstName.trim()) return;
    if (memberDraft.id) {
      setFamilyMembers((prev) =>
        prev.map((m) => (m.id === memberDraft.id ? { ...memberDraft } : m))
      );
    } else {
      setFamilyMembers((prev) => [
        ...prev,
        { ...memberDraft, id: Date.now() },
      ]);
    }
    setMemberModalOpen(false);
    setMemberDraft(EMPTY_MEMBER);
  };

  const handleDeleteMember = (id) => {
    setFamilyMembers((prev) => prev.filter((m) => m.id !== id));
  };

  const handleSaveChanges = (e) => {
    e.preventDefault();
    if (!form.consentChecked) {
      setErrorMsg('Please confirm the Review & Consent checkbox before saving.');
      return;
    }

    const updatedRecord = {
      ...patient,
      id: patient?.id || 'BH-1001',
      name: `${form.firstName} ${form.lastName}`.trim() || patient?.name || 'Patient',
      firstName: form.firstName,
      lastName: form.lastName,
      gender: form.gender || 'Not specified',
      dob: form.dob,
      age: computedAge ? `${computedAge} yrs` : 'N/A',
      nationality: form.nationality || 'N/A',
      phone: form.phoneNumber || 'Not provided',
      phoneNumber: form.phoneNumber,
      alternateNumber: form.alternateNumber,
      emailAddress: form.emailAddress,
      accountEmail: patient?.accountEmail || form.emailAddress,
      bloodGroup: form.bloodGroup || 'N/A',
      maritalStatus: form.maritalStatus || 'N/A',
      occupation: form.occupation,
      employer: form.employer,
      education: form.education,
      preferredLanguage: form.preferredLanguage,
      communicationPreference: form.communicationPreference,
      referralSource: form.referralSource,
      permAddress: form.permAddress,
      permCity: form.permCity,
      permState: form.permState,
      permPincode: form.permPincode,
      permCountry: form.permCountry,
      commAddress: form.commAddress,
      commCity: form.commCity,
      commState: form.commState,
      commPincode: form.commPincode,
      commCountry: form.commCountry,
      city: form.permCity || form.commCity || 'N/A',
      emergencyName: form.emergencyName,
      emergencyRelationship: form.emergencyRelationship,
      emergencyPhone: form.emergencyPhone,
      emergencyAddress: form.emergencyAddress,
      emergencyAltPhone: form.emergencyAltPhone,
      familyMembers,
      familyCount: familyMembers.length,
      updatedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    savePatientRecord(updatedRecord);
    onSaveSuccess(updatedRecord);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-slate-800 py-6 px-4 sm:px-6">
      <div className="max-w-[1380px] mx-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Edit Profile
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Update your personal information and family details
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs text-rose-700 font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSaveChanges} className="space-y-4">
          {/* Personal Information */}
          <section className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-4 sm:p-5">
            <div className="flex items-center gap-2 mb-4">
              <User className="w-4 h-4 text-bloom-blue" />
              <h2 className="text-sm font-bold text-slate-800">
                Personal Information
              </h2>
            </div>

            {/* Row 1 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div>
                <FieldLabel required>First Name</FieldLabel>
                <input
                  type="text"
                  value={form.firstName}
                  onChange={(e) => updateField('firstName', e.target.value)}
                  placeholder="Enter first name"
                  className={inputBase}
                />
              </div>
              <div>
                <FieldLabel required>Last Name</FieldLabel>
                <input
                  type="text"
                  value={form.lastName}
                  onChange={(e) => updateField('lastName', e.target.value)}
                  placeholder="Enter last name"
                  className={inputBase}
                />
              </div>
              <div>
                <FieldLabel required>Gender</FieldLabel>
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
                <FieldLabel required>Date of Birth</FieldLabel>
                <input
                  type="date"
                  value={form.dob}
                  onChange={(e) => updateField('dob', e.target.value)}
                  className={inputBase}
                />
              </div>
              <div>
                <FieldLabel>Age</FieldLabel>
                <input
                  type="text"
                  readOnly
                  value={computedAge}
                  placeholder="Auto calculated"
                  className={`${inputBase} bg-slate-100 text-slate-600 cursor-not-allowed`}
                />
              </div>
            </div>

            {/* Row 2 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
              <div>
                <FieldLabel required>Nationality</FieldLabel>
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
                <FieldLabel required>Phone Number</FieldLabel>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={form.phoneNumber}
                    onChange={(e) => updateField('phoneNumber', e.target.value)}
                    placeholder="Enter phone number"
                    className={`${inputBase} pl-8`}
                  />
                </div>
              </div>
              <div>
                <FieldLabel>Alternate Number</FieldLabel>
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
                <FieldLabel required>Email Address</FieldLabel>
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
              <div>
                <FieldLabel>Blood Group</FieldLabel>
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
                <FieldLabel>Marital Status</FieldLabel>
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
              <div>
                <FieldLabel>Occupation</FieldLabel>
                <input
                  type="text"
                  value={form.occupation}
                  onChange={(e) => updateField('occupation', e.target.value)}
                  placeholder="Enter occupation"
                  className={inputBase}
                />
              </div>
              <div>
                <FieldLabel>Employer / Organization</FieldLabel>
                <input
                  type="text"
                  value={form.employer}
                  onChange={(e) => updateField('employer', e.target.value)}
                  placeholder="Enter employer name"
                  className={inputBase}
                />
              </div>
            </div>

            {/* Row 4 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
              <div>
                <FieldLabel>Education</FieldLabel>
                <select
                  value={form.education}
                  onChange={(e) => updateField('education', e.target.value)}
                  className={inputBase}
                >
                  <option value="">Select education</option>
                  <option value="High School">High School</option>
                  <option value="Graduate">Graduate</option>
                  <option value="Post Graduation">Post Graduation</option>
                  <option value="Doctorate">Doctorate</option>
                </select>
              </div>
              <div>
                <FieldLabel>Preferred Language</FieldLabel>
                <select
                  value={form.preferredLanguage}
                  onChange={(e) =>
                    updateField('preferredLanguage', e.target.value)
                  }
                  className={inputBase}
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Tamil">Tamil</option>
                  <option value="Kannada">Kannada</option>
                  <option value="Malayalam">Malayalam</option>
                </select>
              </div>
              <div>
                <FieldLabel>Communication Preference</FieldLabel>
                <select
                  value={form.communicationPreference}
                  onChange={(e) =>
                    updateField('communicationPreference', e.target.value)
                  }
                  className={inputBase}
                >
                  <option value="Email">Email</option>
                  <option value="SMS">SMS</option>
                  <option value="Phone Call">Phone Call</option>
                  <option value="WhatsApp">WhatsApp</option>
                </select>
              </div>
              <div>
                <FieldLabel>How did you hear about us?</FieldLabel>
                <select
                  value={form.referralSource}
                  onChange={(e) => updateField('referralSource', e.target.value)}
                  className={inputBase}
                >
                  <option value="">Select option</option>
                  <option value="Google Search">Google Search</option>
                  <option value="Friend / Family">Friend / Family</option>
                  <option value="Doctor Referral">Doctor Referral</option>
                  <option value="Social Media">Social Media</option>
                </select>
              </div>
            </div>
          </section>

          {/* Address Information */}
          <section className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-4 sm:p-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <MapPin className="w-4 h-4 text-bloom-blue" />
                  <h2 className="text-sm font-bold text-slate-800">
                    Address Information
                  </h2>
                </div>

                <FieldLabel>Permanent Address (As Per Aadhar)</FieldLabel>
                <input
                  type="text"
                  value={form.permAddress}
                  onChange={(e) => updateField('permAddress', e.target.value)}
                  placeholder="House No., Building, Street"
                  className={inputBase}
                />

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3">
                  <div>
                    <FieldLabel required>City / Town</FieldLabel>
                    <input
                      type="text"
                      value={form.permCity}
                      onChange={(e) => updateField('permCity', e.target.value)}
                      placeholder="Enter city"
                      className={inputBase}
                    />
                  </div>
                  <div>
                    <FieldLabel required>State</FieldLabel>
                    <select
                      value={form.permState}
                      onChange={(e) => updateField('permState', e.target.value)}
                      className={inputBase}
                    >
                      <option value="">Select state</option>
                      <option value="Tamil Nadu">Tamil Nadu</option>
                      <option value="Karnataka">Karnataka</option>
                      <option value="Maharashtra">Maharashtra</option>
                      <option value="Kerala">Kerala</option>
                      <option value="Delhi">Delhi</option>
                      <option value="Telangana">Telangana</option>
                    </select>
                  </div>
                  <div>
                    <FieldLabel required>Pincode</FieldLabel>
                    <input
                      type="text"
                      value={form.permPincode}
                      onChange={(e) => updateField('permPincode', e.target.value)}
                      placeholder="Enter pincode"
                      className={inputBase}
                    />
                  </div>
                  <div>
                    <FieldLabel required>Country</FieldLabel>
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

              <div>
                <div className="flex items-center gap-2 mb-3">
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={form.sameAsAadhar}
                      onChange={(e) =>
                        handleToggleSameAsAadhar(e.target.checked)
                      }
                      className="w-3.5 h-3.5 rounded border-slate-300 text-bloom-blue focus:ring-bloom-blue"
                    />
                    <span className="text-xs font-medium text-slate-700">
                      As Per Same to Aadhar Address
                    </span>
                  </label>
                </div>

                <FieldLabel>Address of Communication</FieldLabel>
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
                    <FieldLabel required>City / Town</FieldLabel>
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
                    <FieldLabel required>State</FieldLabel>
                    <select
                      disabled={form.sameAsAadhar}
                      value={form.commState}
                      onChange={(e) => updateField('commState', e.target.value)}
                      className={`${inputBase} ${form.sameAsAadhar ? 'bg-slate-50' : ''}`}
                    >
                      <option value="">Select state</option>
                      <option value="Tamil Nadu">Tamil Nadu</option>
                      <option value="Karnataka">Karnataka</option>
                      <option value="Maharashtra">Maharashtra</option>
                      <option value="Kerala">Kerala</option>
                      <option value="Delhi">Delhi</option>
                      <option value="Telangana">Telangana</option>
                    </select>
                  </div>
                  <div>
                    <FieldLabel required>Pincode</FieldLabel>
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
                    <FieldLabel required>Country</FieldLabel>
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

          {/* Emergency Contact & Add Family Members */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Emergency Contact */}
            <section className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-4 sm:p-5">
              <div className="flex items-center gap-2 mb-4">
                <Phone className="w-4 h-4 text-bloom-blue" />
                <h2 className="text-sm font-bold text-slate-800">
                  Emergency Contact
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <FieldLabel required>Contact Person Name</FieldLabel>
                  <input
                    type="text"
                    value={form.emergencyName}
                    onChange={(e) =>
                      updateField('emergencyName', e.target.value)
                    }
                    placeholder="Enter contact name"
                    className={inputBase}
                  />
                </div>
                <div>
                  <FieldLabel required>Relationship</FieldLabel>
                  <select
                    value={form.emergencyRelationship}
                    onChange={(e) =>
                      updateField('emergencyRelationship', e.target.value)
                    }
                    className={inputBase}
                  >
                    <option value="">Select relationship</option>
                    <option value="Wife">Wife</option>
                    <option value="Husband">Husband</option>
                    <option value="Spouse">Spouse</option>
                    <option value="Parent">Parent</option>
                    <option value="Sibling">Sibling</option>
                    <option value="Friend">Friend</option>
                  </select>
                </div>
                <div>
                  <FieldLabel required>Phone Number</FieldLabel>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={form.emergencyPhone}
                      onChange={(e) =>
                        updateField('emergencyPhone', e.target.value)
                      }
                      placeholder="Enter phone number"
                      className={`${inputBase} pl-8`}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
                <div className="sm:col-span-2">
                  <FieldLabel>Address</FieldLabel>
                  <input
                    type="text"
                    value={form.emergencyAddress}
                    onChange={(e) =>
                      updateField('emergencyAddress', e.target.value)
                    }
                    placeholder="Enter address"
                    className={inputBase}
                  />
                </div>
                <div>
                  <FieldLabel>Alternate Number</FieldLabel>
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

            {/* Add Family Members Table */}
            <section className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-bloom-blue" />
                  <h2 className="text-sm font-bold text-slate-800">
                    Add Family Members
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={openAddMember}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-bloom-blue/40 text-bloom-blue hover:bg-blue-50 text-xs font-semibold transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Member</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                      <th className="py-2 pr-2">#</th>
                      <th className="py-2 px-2">Name</th>
                      <th className="py-2 px-2">Relationship</th>
                      <th className="py-2 px-2">Gender</th>
                      <th className="py-2 px-2">Date of Birth</th>
                      <th className="py-2 pl-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {familyMembers.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-6 text-center text-slate-400"
                        >
                          No family members added yet. Click{' '}
                          <strong>+ Add Member</strong> to add one.
                        </td>
                      </tr>
                    ) : (
                      familyMembers.map((member, idx) => (
                        <tr key={member.id} className="text-slate-700">
                          <td className="py-2.5 pr-2 font-medium">{idx + 1}</td>
                          <td className="py-2.5 px-2 font-semibold text-slate-800">
                            {member.firstName} {member.lastName}
                          </td>
                          <td className="py-2.5 px-2">
                            {member.relationship || 'Family'}
                          </td>
                          <td className="py-2.5 px-2">{member.gender || '—'}</td>
                          <td className="py-2.5 px-2">{member.dob || '—'}</td>
                          <td className="py-2.5 pl-2">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditMember(member)}
                                aria-label="Edit family member"
                                className="w-7 h-7 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 flex items-center justify-center"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteMember(member.id)}
                                aria-label="Delete family member"
                                className="w-7 h-7 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-500 flex items-center justify-center"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Review & Consent */}
          <section className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-4 sm:p-5">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="w-4 h-4 text-bloom-blue" />
              <h2 className="text-sm font-bold text-slate-800">
                Review &amp; Consent
              </h2>
            </div>

            <label className="flex items-center gap-3 rounded-lg bg-[#F1F5FC] border border-slate-200/70 px-4 py-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.consentChecked}
                onChange={(e) =>
                  updateField('consentChecked', e.target.checked)
                }
                className="w-4 h-4 rounded border-slate-300 text-bloom-blue focus:ring-bloom-blue shrink-0"
              />
              <span className="text-xs text-slate-600 leading-relaxed">
                I confirm that the above information is correct to the best of my
                knowledge and I consent to the hospital storing and processing this
                data for medical care and administrative purposes.
              </span>
            </label>
          </section>

          {/* Footer Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Form</span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onBackToDashboard}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-bloom-blue hover:bg-bloom-blueDark text-white text-xs font-semibold shadow-sm shadow-bloom-blue/25 transition"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Add / Edit Family Member Modal */}
      {memberModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveMember}
            className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-md w-full p-5 space-y-3"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">
                {memberDraft.id ? 'Edit Family Member' : 'Add Family Member'}
              </h3>
              <button
                type="button"
                onClick={() => setMemberModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel required>First Name</FieldLabel>
                <input
                  type="text"
                  required
                  value={memberDraft.firstName}
                  onChange={(e) =>
                    setMemberDraft((p) => ({ ...p, firstName: e.target.value }))
                  }
                  placeholder="First name"
                  className={inputBase}
                />
              </div>
              <div>
                <FieldLabel>Last Name</FieldLabel>
                <input
                  type="text"
                  value={memberDraft.lastName}
                  onChange={(e) =>
                    setMemberDraft((p) => ({ ...p, lastName: e.target.value }))
                  }
                  placeholder="Last name"
                  className={inputBase}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel>Relationship</FieldLabel>
                <select
                  value={memberDraft.relationship}
                  onChange={(e) =>
                    setMemberDraft((p) => ({
                      ...p,
                      relationship: e.target.value,
                    }))
                  }
                  className={inputBase}
                >
                  <option value="">Select relationship</option>
                  <option value="Wife">Wife</option>
                  <option value="Husband">Husband</option>
                  <option value="Son">Son</option>
                  <option value="Daughter">Daughter</option>
                  <option value="Father">Father</option>
                  <option value="Mother">Mother</option>
                </select>
              </div>
              <div>
                <FieldLabel>Gender</FieldLabel>
                <select
                  value={memberDraft.gender}
                  onChange={(e) =>
                    setMemberDraft((p) => ({ ...p, gender: e.target.value }))
                  }
                  className={inputBase}
                >
                  <option value="">Select gender</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel>Date of Birth</FieldLabel>
                <input
                  type="date"
                  value={memberDraft.dob}
                  onChange={(e) =>
                    setMemberDraft((p) => ({ ...p, dob: e.target.value }))
                  }
                  className={inputBase}
                />
              </div>
              <div>
                <FieldLabel>Blood Group</FieldLabel>
                <select
                  value={memberDraft.bloodGroup}
                  onChange={(e) =>
                    setMemberDraft((p) => ({ ...p, bloodGroup: e.target.value }))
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

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMemberModalOpen(false)}
                className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-bloom-blue text-white text-xs font-semibold"
              >
                Save Member
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
