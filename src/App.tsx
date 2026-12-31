import { useEffect, useState, useCallback } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { Language, UserProfile } from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { SignInPage } from './components/SignInPage';
import { DashboardShell } from './components/DashboardShell';

type AppRoute = '/' | '/login' | '/dashboard';

function normalizePath(pathname: string): AppRoute {
  if (pathname.startsWith('/dashboard')) return '/dashboard';
  if (pathname.startsWith('/login')) return '/login';
  return '/';
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('mcs_lang');
    return saved === 'en' ? 'en' : 'km';
  });

  const [route, setRoute] = useState<AppRoute>(() =>
    normalizePath(window.location.pathname)
  );
  const [redirectNotice, setRedirectNotice] = useState(false);

  // Firebase Auth & Firestore User Profile State
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileRetryTick, setProfileRetryTick] = useState(0);
  const [authRedirectError, setAuthRedirectError] = useState<unknown>(null);

  const navigate = useCallback((nextRoute: AppRoute, replace = false) => {
    setRoute(nextRoute);
    if (window.location.pathname !== nextRoute) {
      if (replace) {
        window.history.replaceState(null, '', nextRoute);
      } else {
        window.history.pushState(null, '', nextRoute);
      }
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleChangeLang = (next: Language) => {
    setLang(next);
    localStorage.setItem('mcs_lang', next);
  };

  useEffect(() => {
    void getRedirectResult(auth).catch((err) => {
      setAuthRedirectError(err);
      setRoute('/login');
    });
    const unsub = onAuthStateChanged(auth, (u) => {
      setFirebaseUser(u);
      setAuthReady(true);
      if (!u) {
        setUserProfile(null);
        setProfileLoading(false);
        setProfileError(null);
      } else {
        setAuthRedirectError(null);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!authReady || !firebaseUser) return;

    let active = true;
    let unsubProfile: (() => void) | undefined;

    const initAndSubscribeProfile = async () => {
      setProfileLoading(true);
      setProfileError(null);
      const userRef = doc(db, 'users', firebaseUser.uid);

      try {
        const snap = await getDoc(userRef);
        if (!snap.exists()) {
          const isBootstrappedAdmin =
            firebaseUser.email?.toLowerCase() === 'kongsokla75@gmail.com' &&
            firebaseUser.emailVerified === true;

          const pendingName =
            sessionStorage.getItem('mcs_pending_name') ||
            firebaseUser.displayName ||
            (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'Officer');
          const pendingDept =
            sessionStorage.getItem('mcs_pending_dept') ||
            'នាយកដ្ឋានរដ្ឋបាល និងបុគ្គលិក';
          sessionStorage.removeItem('mcs_pending_name');
          sessionStorage.removeItem('mcs_pending_dept');

          await setDoc(userRef, {
            uid: firebaseUser.uid,
            email: (firebaseUser.email || 'user@mcs.gov.kh').slice(0, 200),
            displayName: (pendingName.trim() || 'Officer').slice(0, 120),
            role: isBootstrappedAdmin ? 'super_admin' : 'user',
            department: pendingDept.slice(0, 120),
            position: isBootstrappedAdmin ? 'Super Admin' : 'Officer',
            status: 'active',
            createdBy: firebaseUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        if (active) setProfileLoading(false);
        try {
          handleFirestoreError(err, OperationType.WRITE, `users/${firebaseUser.uid}`);
        } catch (wrappedErr) {
          if (active) {
            const rawMsg =
              err instanceof Error ? err.message : (wrappedErr as Error)?.message || '';
            setProfileError(rawMsg);
          }
        }
        return;
      }

      if (!active) return;

      unsubProfile = onSnapshot(
        userRef,
        (docSnap) => {
          if (docSnap.exists()) {
            setUserProfile(docSnap.data() as UserProfile);
          }
          setProfileLoading(false);
        },
        (err) => {
          setProfileLoading(false);
          try {
            handleFirestoreError(err, OperationType.GET, `users/${firebaseUser.uid}`);
          } catch (wrappedErr) {
            if (active) {
              const rawMsg =
                err instanceof Error ? err.message : (wrappedErr as Error)?.message || '';
              setProfileError(rawMsg);
            }
          }
        }
      );
    };

    void initAndSubscribeProfile();

    return () => {
      active = false;
      if (unsubProfile) unsubProfile();
    };
  }, [authReady, firebaseUser, profileRetryTick]);

  const isAuthenticated = Boolean(firebaseUser && userProfile);

  // Protected Route Enforcement for /dashboard and /login
  useEffect(() => {
    if (!authReady || (firebaseUser && profileLoading)) return;

    if (route === '/dashboard' && !isAuthenticated) {
      setRedirectNotice(true);
      navigate('/login', true);
    } else if (route === '/login' && isAuthenticated) {
      setRedirectNotice(false);
      navigate('/dashboard', true);
    }
  }, [authReady, firebaseUser, profileLoading, route, isAuthenticated, navigate]);

  const handleSignOut = async () => {
    await signOut(auth);
    setRedirectNotice(false);
    setProfileError(null);
    setAuthRedirectError(null);
    navigate('/login');
  };

  const renderContent = () => {
    if (firebaseUser && profileError) {
      return (
        <div className="min-h-screen bg-[#FAF8F6] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-stone-200 rounded-2xl p-8 space-y-4">
            <h2 className="text-lg font-bold text-stone-900">
              {lang === 'km'
                ? 'បានចូលគណនី Google រួច តែមិនអាចផ្ទុកប្រវត្តិអ្នកប្រើពី Firestore'
                : 'Signed in, but could not load profile from Firestore'}
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed break-words">
              {lang === 'km'
                ? `សូមពិនិត្យថាអ្នកបាន Publish firestore.rules ថ្មីក្នុងគម្រោង mcs-docflow រួចហើយ។ (${profileError})`
                : `Please confirm firestore.rules is published to your mcs-docflow Firebase project. (${profileError})`}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setProfileRetryTick((n) => n + 1)}
                className="px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold cursor-pointer"
              >
                {lang === 'km' ? 'ព្យាយាមម្តងទៀត' : 'Retry'}
              </button>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="px-4 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 text-sm font-medium cursor-pointer"
              >
                {lang === 'km' ? 'ចាកចេញ' : 'Sign out'}
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (!authReady || (firebaseUser && (profileLoading || !userProfile))) {
      return (
        <div className="min-h-screen bg-[#FAF8F6] flex items-center justify-center p-6">
          <div className="text-center space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#EA580C] mx-auto animate-pulse" />
            <p className="text-sm font-medium text-stone-600">
              {lang === 'km' ? 'កំពុងផ្ទុកប្រព័ន្ធ...' : 'Loading workspace...'}
            </p>
          </div>
        </div>
      );
    }

    // Protected Dashboard Route
    if (route === '/dashboard') {
      if (!userProfile) {
        return null; // Redirecting to /login via effect
      }

      if (userProfile.status === 'disabled') {
        return (
          <div className="min-h-screen bg-[#FAF8F6] flex items-center justify-center p-6">
            <div className="max-w-md w-full bg-white border border-stone-200 rounded-2xl p-8 text-center">
              <h2 className="text-lg font-bold text-stone-900 mb-2">
                {lang === 'km' ? 'គណនីត្រូវបានផ្អាក' : 'Account Disabled'}
              </h2>
              <p className="text-sm text-stone-600 mb-6">
                {lang === 'km'
                  ? 'សូមទាក់ទង Super Admin ដើម្បីបើកដំណើរការគណនីឡើងវិញ។'
                  : 'Please contact your Super Admin to reactivate your account.'}
              </p>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="px-4 py-2 rounded-xl bg-[#EA580C] text-white text-sm font-semibold cursor-pointer"
              >
                {lang === 'km' ? 'ចាកចេញ' : 'Sign out'}
              </button>
            </div>
          </div>
        );
      }

      return (
        <DashboardShell
          lang={lang}
          onChangeLang={handleChangeLang}
          userProfile={userProfile}
          onSignOut={handleSignOut}
          onGoHome={() => navigate('/')}
        />
      );
    }

    // Login Route
    if (route === '/login') {
      return (
        <SignInPage
          lang={lang}
          redirectNotice={redirectNotice}
          externalError={authRedirectError}
          onClearExternalError={() => setAuthRedirectError(null)}
          onChangeLang={handleChangeLang}
          onBackHome={() => {
            setRedirectNotice(false);
            setAuthRedirectError(null);
            navigate('/');
          }}
        />
      );
    }

    // Homepage Route (/)
    return (
      <LandingPage
        lang={lang}
        isAuthenticated={isAuthenticated}
        onChangeLang={handleChangeLang}
        onGoSignIn={() => {
          setRedirectNotice(false);
          navigate('/login');
        }}
        onGoDashboard={() => navigate('/dashboard')}
      />
    );
  };

  return <ErrorBoundary>{renderContent()}</ErrorBoundary>;
}
