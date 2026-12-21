const ACCOUNTS_KEY = 'bloomlife_accounts_v1';
const PATIENTS_KEY = 'bloomlife_registered_patients_v1';
const LAST_USER_KEY = 'bloomlife_last_user_v1';
const ACTIVE_SESSION_KEY = 'bloomlife_active_session_v1';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export function getSavedAccounts() {
  return readJson(ACCOUNTS_KEY, []);
}

export function saveAccount(account) {
  const accounts = getSavedAccounts();
  const normalizedEmail = (account.email || '').trim().toLowerCase();
  const filtered = accounts.filter(
    (a) => (a.email || '').trim().toLowerCase() !== normalizedEmail
  );
  const updated = [
    {
      ...account,
      email: (account.email || '').trim(),
      updatedAt: new Date().toISOString(),
    },
    ...filtered,
  ];
  writeJson(ACCOUNTS_KEY, updated);
  return updated;
}

export function removeSavedAccount(account) {
  const accounts = getSavedAccounts();
  const targetEmail = (account.email || '').trim().toLowerCase();
  const targetName = (account.fullName || '').trim().toLowerCase();
  const updated = accounts.filter((a) => {
    const emailMatch =
      targetEmail && (a.email || '').trim().toLowerCase() === targetEmail;
    const nameMatch =
      !targetEmail &&
      targetName &&
      (a.fullName || '').trim().toLowerCase() === targetName;
    return !(emailMatch || nameMatch);
  });
  writeJson(ACCOUNTS_KEY, updated);
  const last = getLastUserIdentifier().trim().toLowerCase();
  if (last && (last === targetEmail || last === targetName)) {
    try {
      localStorage.removeItem(LAST_USER_KEY);
    } catch {
      // ignore
    }
  }
  return updated;
}

export function findAccountByIdentifier(identifier) {
  const query = (identifier || '').trim().toLowerCase();
  if (!query) return null;
  const accounts = getSavedAccounts();
  return (
    accounts.find(
      (a) =>
        (a.email || '').toLowerCase() === query ||
        (a.mobile || '').toLowerCase() === query ||
        (a.fullName || '').toLowerCase() === query
    ) || null
  );
}

export function getSavedPatients() {
  return readJson(PATIENTS_KEY, []);
}

export function savePatientRecord(record) {
  const patients = getSavedPatients();
  const keyEmail = (record.emailAddress || record.accountEmail || '').trim().toLowerCase();
  const filtered = keyEmail
    ? patients.filter(
        (p) =>
          (p.emailAddress || p.accountEmail || '').trim().toLowerCase() !== keyEmail
      )
    : patients;
  const updated = [record, ...filtered];
  writeJson(PATIENTS_KEY, updated);

  // Also ensure an account entry exists / is updated for quick login
  saveAccount({
    fullName: record.name,
    email: record.emailAddress || record.accountEmail || `${record.id.toLowerCase()}@bloomlife.org`,
    mobile: record.phoneNumber || record.phone || '',
    patientId: record.id,
  });

  setLastUserIdentifier(
    record.emailAddress || record.accountEmail || record.phoneNumber || record.name
  );

  return updated;
}

export function findPatientForUser(identifier) {
  const query = (identifier || '').trim().toLowerCase();
  if (!query) return null;
  const patients = getSavedPatients();
  return (
    patients.find(
      (p) =>
        (p.id || '').toLowerCase() === query ||
        (p.emailAddress || '').toLowerCase() === query ||
        (p.accountEmail || '').toLowerCase() === query ||
        (p.phoneNumber || '').toLowerCase() === query ||
        (p.phone || '').toLowerCase() === query ||
        (p.name || '').toLowerCase() === query
    ) || null
  );
}

export function getLastUserIdentifier() {
  try {
    return localStorage.getItem(LAST_USER_KEY) || '';
  } catch {
    return '';
  }
}

export function setLastUserIdentifier(identifier) {
  try {
    if (identifier) {
      localStorage.setItem(LAST_USER_KEY, identifier);
    }
  } catch {
    // ignore
  }
}

export function getActiveSession() {
  return readJson(ACTIVE_SESSION_KEY, null);
}

export function setActiveSession(patient) {
  writeJson(ACTIVE_SESSION_KEY, patient);
}

export function clearActiveSession() {
  try {
    localStorage.removeItem(ACTIVE_SESSION_KEY);
  } catch {
    // ignore
  }
}
