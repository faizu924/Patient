import React, { useCallback, useEffect, useState } from 'react';
import LoginPage from './components/LoginPage';
import VerifyOtpPage from './components/VerifyOtpPage';
import RegisterAccountPage from './components/RegisterAccountPage';
import PatientDeskPage from './components/PatientDeskPage';
import PatientDashboardPage from './components/PatientDashboardPage';
import EditProfilePage from './components/EditProfilePage';
import LogoutConfirmPage from './components/LogoutConfirmPage';
import {
  clearActiveSession,
  findAccountByIdentifier,
  findPatientForUser,
  getActiveSession,
  setActiveSession,
  setLastUserIdentifier,
} from './utils/storage';

const TAB_TO_PATH = {
  dashboard: '/dashboard',
  appointments: '/appointments',
  reports: '/reports',
  medication: '/medication',
  records: '/health-records',
  payments: '/payments',
  diet: '/diet',
};

function parseRoute(pathname, hasSession) {
  const path = (pathname || '/').replace(/\/+$/, '') || '/';
  if (path === '/register') return { step: 'register', tab: 'dashboard' };
  if (path === '/verify-otp') return { step: 'otp', tab: 'dashboard' };
  if (path === '/registration-form') return { step: 'desk', tab: 'dashboard' };
  if (path === '/edit-profile') {
    return hasSession
      ? { step: 'editProfile', tab: 'dashboard' }
      : { step: 'login', tab: 'dashboard' };
  }
  if (path === '/logout') {
    return hasSession
      ? { step: 'logout', tab: 'dashboard' }
      : { step: 'login', tab: 'dashboard' };
  }
  if (path.startsWith('/appointments')) {
    return hasSession
      ? { step: 'dashboard', tab: 'appointments', subPath: path }
      : { step: 'login', tab: 'dashboard' };
  }
  const matchedTab = Object.entries(TAB_TO_PATH).find(([, p]) => p === path);
  if (matchedTab) {
    return hasSession
      ? { step: 'dashboard', tab: matchedTab[0] }
      : { step: 'login', tab: 'dashboard' };
  }
  if (path === '/login') return { step: 'login', tab: 'dashboard' };
  return hasSession
    ? { step: 'dashboard', tab: 'dashboard' }
    : { step: 'login', tab: 'dashboard' };
}

export default function App() {
  const initialSession = getActiveSession();
  const initialRoute = parseRoute(window.location.pathname, Boolean(initialSession));

  const [step, setStep] = useState(initialRoute.step);
  const [activeTab, setActiveTab] = useState(initialRoute.tab);
  const [userLabel, setUserLabel] = useState(
    () => initialSession?.emailAddress || initialSession?.name || ''
  );
  const [accountInfo, setAccountInfo] = useState(null);
  const [activePatient, setActivePatient] = useState(initialSession);
  const [previousPath, setPreviousPath] = useState('/dashboard');

  const navigate = useCallback((path, replace = false) => {
    if (window.location.pathname !== path) {
      if (replace) {
        window.history.replaceState({}, '', path);
      } else {
        window.history.pushState({}, '', path);
      }
    }
    const next = parseRoute(path, Boolean(getActiveSession()));
    setStep(next.step);
    if (next.tab) setActiveTab(next.tab);
  }, []);

  useEffect(() => {
    const expectedPath =
      step === 'login'
        ? '/login'
        : step === 'register'
          ? '/register'
          : step === 'otp'
            ? '/verify-otp'
            : step === 'desk'
              ? '/registration-form'
              : step === 'editProfile'
                ? '/edit-profile'
                : step === 'logout'
                  ? '/logout'
                  : TAB_TO_PATH[activeTab] || '/dashboard';

    if (window.location.pathname === '/' || window.location.pathname === '') {
      window.history.replaceState({}, '', expectedPath);
    }
  }, [step, activeTab]);

  useEffect(() => {
    const onPopState = () => {
      const next = parseRoute(window.location.pathname, Boolean(getActiveSession()));
      setStep(next.step);
      if (next.tab) setActiveTab(next.tab);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleLoginSubmit = ({ identifier }) => {
    setUserLabel(identifier);
    const existingAccount = findAccountByIdentifier(identifier);
    setAccountInfo(existingAccount);

    const existingPatient =
      findPatientForUser(identifier) ||
      (existingAccount?.email ? findPatientForUser(existingAccount.email) : null);

    if (existingPatient) {
      // Old/existing patient -> directly enter Patient Dashboard
      setActiveSession(existingPatient);
      setActivePatient(existingPatient);
      navigate('/dashboard');
    } else {
      // New patient -> verify OTP and fill Registration Form
      navigate('/verify-otp');
    }
  };

  const handleQuickLogin = (account) => {
    const id = account.email || account.mobile || account.fullName;
    setLastUserIdentifier(id);
    setUserLabel(id);
    setAccountInfo(account);
    const existingPatient = findPatientForUser(id);
    if (existingPatient) {
      setActiveSession(existingPatient);
      setActivePatient(existingPatient);
      navigate('/dashboard');
    } else {
      navigate('/registration-form');
    }
  };

  const handleRegisterSubmit = (newAccount) => {
    setUserLabel(newAccount.email || newAccount.fullName || newAccount.mobile);
    setAccountInfo(newAccount);
    navigate('/verify-otp');
  };

  const handleOtpVerified = () => {
    const existingPatient =
      findPatientForUser(userLabel) ||
      (accountInfo?.email ? findPatientForUser(accountInfo.email) : null);
    if (existingPatient) {
      setActiveSession(existingPatient);
      setActivePatient(existingPatient);
      navigate('/dashboard');
    } else {
      navigate('/registration-form');
    }
  };

  const handlePatientRegistered = (patientRecord) => {
    setActiveSession(patientRecord);
    setActivePatient(patientRecord);
    navigate('/dashboard');
  };

  const handleRequestLogout = () => {
    setPreviousPath(window.location.pathname || '/dashboard');
    navigate('/logout');
  };

  const handleConfirmLogout = () => {
    clearActiveSession();
    setActivePatient(null);
    navigate('/login');
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    navigate(TAB_TO_PATH[tabId] || '/dashboard');
  };

  if (step === 'register') {
    return (
      <RegisterAccountPage
        onRegisterSubmit={handleRegisterSubmit}
        onGoToLogin={() => navigate('/login')}
      />
    );
  }

  if (step === 'otp') {
    return (
      <VerifyOtpPage
        userLabel={userLabel}
        onBack={() => navigate('/login')}
        onVerified={handleOtpVerified}
      />
    );
  }

  if (step === 'desk') {
    return (
      <PatientDeskPage
        userLabel={userLabel}
        accountInfo={accountInfo}
        onCancel={() => navigate(activePatient ? '/dashboard' : '/login')}
        onLogout={handleRequestLogout}
        onPatientRegistered={handlePatientRegistered}
      />
    );
  }

  if (step === 'dashboard') {
    return (
      <PatientDashboardPage
        patient={activePatient}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onNavigatePath={navigate}
        onEditProfile={() => navigate('/edit-profile')}
        onNewRegistration={() => navigate('/registration-form')}
        onLogout={handleRequestLogout}
      />
    );
  }

  if (step === 'editProfile') {
    return (
      <EditProfilePage
        patient={activePatient}
        onBackToDashboard={() => navigate('/dashboard')}
        onSaveSuccess={(updatedPatient) => {
          setActiveSession(updatedPatient);
          setActivePatient(updatedPatient);
          navigate('/dashboard');
        }}
      />
    );
  }

  if (step === 'logout') {
    return (
      <LogoutConfirmPage
        onCancel={() => navigate(previousPath === '/logout' ? '/dashboard' : previousPath)}
        onConfirmLogout={handleConfirmLogout}
      />
    );
  }

  return (
    <LoginPage
      onLoginSubmit={handleLoginSubmit}
      onQuickLogin={handleQuickLogin}
      onGoToRegister={() => navigate('/register')}
    />
  );
}
