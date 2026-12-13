import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  GoogleAuthProvider,
  updateProfile,
} from 'firebase/auth';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  Building2,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { auth } from '../firebase';
import { Language } from '../types';
import { t } from '../i18n';
import { Logo } from './Logo';

interface SignInPageProps {
  lang: Language;
  redirectNotice?: boolean;
  onChangeLang: (lang: Language) => void;
  onBackHome: () => void;
}

function formatAuthError(err: unknown, lang: Language): string {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return lang === 'km'
        ? 'អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ។ សូមពិនិត្យម្តងទៀត ឬបង្កើតគណនីថ្មី។'
        : 'Invalid email or password. Please check your credentials or create an account.';
    case 'auth/email-already-in-use':
      return lang === 'km'
        ? 'អ៊ីមែលនេះត្រូវបានចុះឈ្មោះរួចហើយ។ សូមចូលប្រើប្រាស់វិញ។'
        : 'This email is already registered. Please sign in instead.';
    case 'auth/weak-password':
      return lang === 'km'
        ? 'ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៦ តួអក្សរ។'
        : 'Password must be at least 6 characters.';
    case 'auth/invalid-email':
      return lang === 'km'
        ? 'ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវទេ។'
        : 'Please enter a valid email address.';
    case 'auth/operation-not-allowed':
      return lang === 'km'
        ? 'វិធីសាស្ត្រចូលប្រើប្រាស់ (Email/Password ឬ Google) មិនទាន់បានបើកនៅក្នុង Firebase Console → Authentication → Sign-in method ទេ។'
        : 'This sign-in provider (Email/Password or Google) is not enabled in Firebase Console → Authentication → Sign-in method.';
    case 'auth/unauthorized-domain': {
      const host = typeof window !== 'undefined' ? window.location.hostname : '';
      return lang === 'km'
        ? `ដែន "${host}" មិនទាន់ត្រូវបានអនុញ្ញាតក្នុង Firebase Console → Authentication → Settings → Authorized domains ទេ។`
        : `Domain "${host}" is not authorized. Add it in Firebase Console → Authentication → Settings → Authorized domains.`;
    }
    case 'auth/too-many-requests':
      return lang === 'km'
        ? 'មានការព្យាយាមច្រើនដងពេក។ សូមរង់ចាំបន្តិចរួចសាកល្បងម្តងទៀត។'
        : 'Too many failed attempts. Please wait a moment and try again.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return lang === 'km'
        ? 'ការចូលប្រើប្រាស់តាម Google ត្រូវបានបោះបង់។'
        : 'Google sign-in popup was closed before completion.';
    case 'auth/popup-blocked':
      return lang === 'km'
        ? 'កម្មវិធីរុករកបានបិទផ្ទាំង Popup។ សូមអនុញ្ញាត Popup ឬសាកល្បងម្តងទៀត។'
        : 'Sign-in popup was blocked by your browser. Please allow popups and try again.';
    case 'auth/account-exists-with-different-credential':
      return lang === 'km'
        ? 'អ៊ីមែលនេះមានគណនីជាមួយវិធីសាស្ត្រចូលប្រើប្រាស់ផ្សេងរួចហើយ។'
        : 'An account already exists with the same email address using a different sign-in method.';
    default:
      return (
        (err as Error)?.message ||
        (lang === 'km' ? 'មិនអាចចូលប្រើប្រាស់បានទេ' : 'Authentication failed.')
      );
  }
}

export const SignInPage: React.FC<SignInPageProps> = ({
  lang,
  redirectNotice = false,
  onChangeLang,
  onBackHome,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [department, setDepartment] = useState(
    lang === 'km' ? 'នាយកដ្ឋានរដ្ឋបាល និងបុគ្គលិក' : 'Dept. of Administration & Personnel'
  );
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    const trimmedEmail = email.trim();

    try {
      if (mode === 'signin') {
        await signInWithEmailAndPassword(auth, trimmedEmail, password);
      } else {
        const cleanName = displayName.trim();
        const cleanDept = department.trim();
        if (!cleanName) {
          throw new Error(
            lang === 'km' ? 'សូមបញ្ចូលឈ្មោះពេញរបស់អ្នក' : 'Please enter your full name.'
          );
        }
        if (password.length < 6) {
          throw new Error(
            lang === 'km'
              ? 'ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៦ តួអក្សរ។'
              : 'Password must be at least 6 characters.'
          );
        }

        sessionStorage.setItem('mcs_pending_name', cleanName);
        if (cleanDept) {
          sessionStorage.setItem('mcs_pending_dept', cleanDept);
        }

        const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        await updateProfile(cred.user, { displayName: cleanName });
      }
    } catch (err: unknown) {
      setErrorMsg(formatAuthError(err, lang));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setLoading(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await signInWithPopup(auth, provider);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-blocked') {
        try {
          await signInWithRedirect(auth, provider);
          return;
        } catch (redirectErr: unknown) {
          setErrorMsg(formatAuthError(redirectErr, lang));
        }
      } else {
        setErrorMsg(formatAuthError(err, lang));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F6] flex flex-col justify-between p-5 sm:p-8">
      <div className="max-w-[1100px] w-full mx-auto flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-[#C2410C] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t(lang, 'backToHome')}</span>
        </button>

        <div className="inline-flex items-center p-1 bg-stone-200/70 rounded-xl">
          <button
            type="button"
            onClick={() => onChangeLang('km')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              lang === 'km' ? 'bg-white text-[#9A3412]' : 'text-stone-600'
            }`}
          >
            ភាសាខ្មែរ
          </button>
          <button
            type="button"
            onClick={() => onChangeLang('en')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              lang === 'en' ? 'bg-white text-[#9A3412]' : 'text-stone-600'
            }`}
          >
            English
          </button>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-lg w-full mx-auto my-8 bg-white border border-stone-200 rounded-2xl p-6 sm:p-8"
      >
        <div className="mb-6">
          <Logo />
          <h1 className="text-xl sm:text-2xl font-bold text-stone-900 mt-5">
            {t(lang, 'authTitle')}
          </h1>
          <p className="text-sm text-stone-500 mt-1">{t(lang, 'authSubtitle')}</p>
        </div>

        {redirectNotice && (
          <div className="mb-5 p-3.5 rounded-xl bg-orange-50 border border-orange-200 text-[#9A3412] text-xs sm:text-sm flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#EA580C]" />
            <span>
              {lang === 'km'
                ? 'ទំព័រផ្ទាំងគ្រប់គ្រងត្រូវបានការពារ។ សូមចូលប្រើប្រាស់គណនីរបស់អ្នកជាមុនសិន ដើម្បីចូលទៅកាន់ /dashboard។'
                : 'The /dashboard route is protected. Please sign in with your credentials to access the dashboard.'}
            </span>
          </div>
        )}

        {/* Mode Segmented Tabs */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-stone-100 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setErrorMsg(null);
            }}
            className={`py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
              mode === 'signin'
                ? 'bg-white text-[#9A3412] shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {t(lang, 'signInTab')}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorMsg(null);
            }}
            className={`py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
              mode === 'signup'
                ? 'bg-white text-[#9A3412] shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {t(lang, 'createAccountTab')}
          </button>
        </div>

        {errorMsg && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <p>{errorMsg}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  {t(lang, 'displayNameLabel')}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={lang === 'km' ? 'ឧ. សុខ ដារ៉ា' : 'e.g. Sok Dara'}
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C] focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  {t(lang, 'departmentLabel')}
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C] focus:bg-white transition-colors"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              {t(lang, 'emailLabel')}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@mcs.gov.kh"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C] focus:bg-white transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              {t(lang, 'passwordLabel')}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C] focus:bg-white transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 p-1 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {loading
              ? lang === 'km'
                ? 'កំពុងដំណើរការ...'
                : mode === 'signin'
                ? 'Signing in...'
                : 'Creating account...'
              : mode === 'signin'
              ? t(lang, 'signInBtn')
              : t(lang, 'createAccountBtn')}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-stone-200" />
          <span className="text-xs text-stone-400">{t(lang, 'orContinueWith')}</span>
          <div className="h-px flex-1 bg-stone-200" />
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleSignIn}
          className="w-full py-2.5 px-4 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 disabled:opacity-60 text-stone-800 text-sm font-medium flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
            />
          </svg>
          <span>{t(lang, 'googleSignInBtn')}</span>
        </button>
      </motion.div>

      <div className="text-center text-xs text-stone-500">
        {t(lang, 'ministryFull')} · {t(lang, 'departmentDefault')}
      </div>
    </div>
  );
};
