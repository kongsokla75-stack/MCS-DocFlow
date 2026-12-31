import React, { useEffect, useState } from 'react';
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
  Copy,
  Check,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { auth } from '../firebase';
import { Language } from '../types';
import { t } from '../i18n';
import { Logo } from './Logo';

interface SignInPageProps {
  lang: Language;
  redirectNotice?: boolean;
  externalError?: unknown;
  onClearExternalError?: () => void;
  onChangeLang: (lang: Language) => void;
  onBackHome: () => void;
}

export function extractAuthCode(err: unknown): string {
  return (err as { code?: string })?.code || '';
}

function formatAuthError(err: unknown, lang: Language): string {
  const code = extractAuthCode(err);
  const host = typeof window !== 'undefined' ? window.location.hostname : '';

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
    case 'auth/user-disabled':
      return lang === 'km'
        ? 'គណនីនេះត្រូវបានបិទដំណើរការ។ សូមទាក់ទង Super Admin។'
        : 'This account has been disabled. Please contact your Super Admin.';
    case 'auth/operation-not-allowed':
      return lang === 'km'
        ? 'វិធីសាស្ត្រចូលប្រើប្រាស់តាម Google មិនទាន់បានបើកនៅក្នុង Firebase Console → mcs-docflow → Authentication → Sign-in method → Google (Enable) ទេ។'
        : 'Google sign-in is not enabled yet. Go to Firebase Console → mcs-docflow → Authentication → Sign-in method → Google and click Enable.';
    case 'auth/unauthorized-domain':
      return lang === 'km'
        ? `ដែន "${host}" មិនទាន់ត្រូវបានអនុញ្ញាតក្នុង Firebase Console → mcs-docflow → Authentication → Settings → Authorized domains ទេ។ សូមចម្លងដែនខាងក្រោមទៅបន្ថែម។`
        : `Domain "${host}" is not authorized yet. Add it in Firebase Console → mcs-docflow → Authentication → Settings → Authorized domains.`;
    case 'auth/too-many-requests':
      return lang === 'km'
        ? 'មានការព្យាយាមច្រើនដងពេក។ សូមរង់ចាំបន្តិចរួចសាកល្បងម្តងទៀត។'
        : 'Too many failed attempts. Please wait a moment and try again.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return lang === 'km'
        ? 'ការចូលប្រើប្រាស់តាម Google ត្រូវបានបិទមុនពេលបញ្ចប់។ សូមចុចម្តងទៀត ឬសាកល្បងតាម Redirect។'
        : 'Google sign-in popup was closed before completion. Please try again or use Redirect sign-in.';
    case 'auth/popup-blocked':
      return lang === 'km'
        ? 'កម្មវិធីរុករកបានបិទផ្ទាំង Popup។ សូមអនុញ្ញាត Popup ឬចុចប៊ូតុង "ព្យាយាមចូលតាម Redirect" ខាងក្រោម។'
        : 'Sign-in popup was blocked by your browser. Allow popups or try Redirect sign-in below.';
    case 'auth/account-exists-with-different-credential':
      return lang === 'km'
        ? 'អ៊ីមែល Gmail នេះមានគណនីជាមួយ Email/Password រួចហើយ។ សូមចូលដោយ Email/Password ជាមុនសិន។'
        : 'This Gmail address already exists with Email/Password sign-in. Please sign in with your password instead.';
    case 'auth/network-request-failed':
      return lang === 'km'
        ? 'មានបញ្ហាការតភ្ជាប់អ៊ីនធឺណិត ឬ Firebase ត្រូវបានរារាំង។ សូមពិនិត្យអ៊ីនធឺណិតរួចសាកល្បងម្តងទៀត។'
        : 'Network error while contacting Google/Firebase. Check your connection and try again.';
    case 'auth/web-storage-unsupported':
    case 'auth/missing-initial-state':
      return lang === 'km'
        ? 'កម្មវិធីរុករកបានរារាំង Storage/Cookie សម្រាប់ Google Redirect។ សូមបើកទំព័រនេះនៅ Tab ថ្មី ឬអនុញ្ញាត Third-Party Cookies រួចចូលតាម Popup ម្តងទៀត។'
        : 'Browser storage was blocked for Google redirect (common in embedded views). Open the app directly in a new tab or allow cookies and retry with popup.';
    case 'auth/internal-error':
      return lang === 'km'
        ? 'មានបញ្ហាខាងក្នុងពី Google OAuth។ សូមពិនិត្យថា Google provider ត្រូវបានបើក និងបានកំណត់ Support Email ក្នុង Firebase Console → Authentication → Sign-in method។'
        : 'Google OAuth internal error. Verify the Google provider is enabled with a Support Email in Firebase Console → Authentication → Sign-in method.';
    case 'auth/invalid-api-key':
      return lang === 'km'
        ? 'Firebase API key មិនត្រឹមត្រូវ ឬត្រូវបានកម្រិតសិទ្ធិ (HTTP referrer restriction)។'
        : 'Invalid or restricted Firebase API key. Check key restrictions in Google Cloud Console.';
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
  externalError = null,
  onClearExternalError,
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
  const [errorCode, setErrorCode] = useState<string>('');
  const [copiedDomain, setCopiedDomain] = useState(false);

  const currentHost = typeof window !== 'undefined' ? window.location.hostname : '';

  useEffect(() => {
    if (externalError) {
      setErrorCode(extractAuthCode(externalError));
      setErrorMsg(formatAuthError(externalError, lang));
    }
  }, [externalError, lang]);

  const clearErrors = () => {
    setErrorMsg(null);
    setErrorCode('');
    onClearExternalError?.();
  };

  const buildGoogleProvider = () => {
    const provider = new GoogleAuthProvider();
    provider.addScope('email');
    provider.addScope('profile');
    provider.setCustomParameters({ prompt: 'select_account' });
    auth.languageCode = lang;
    return provider;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();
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
      setErrorCode(extractAuthCode(err));
      setErrorMsg(formatAuthError(err, lang));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    clearErrors();
    setLoading(true);
    const provider = buildGoogleProvider();

    let inIframe = false;
    try {
      inIframe = window.self !== window.top;
    } catch {
      inIframe = true;
    }

    try {
      await signInWithPopup(auth, provider);
    } catch (err: unknown) {
      const code = extractAuthCode(err);
      if (code === 'auth/popup-blocked' && !inIframe) {
        try {
          await signInWithRedirect(auth, provider);
          return;
        } catch (redirectErr: unknown) {
          setErrorCode(extractAuthCode(redirectErr));
          setErrorMsg(formatAuthError(redirectErr, lang));
        }
      } else {
        setErrorCode(code);
        setErrorMsg(formatAuthError(err, lang));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRedirectSignIn = async () => {
    clearErrors();
    setLoading(true);
    try {
      await signInWithRedirect(auth, buildGoogleProvider());
    } catch (err: unknown) {
      setErrorCode(extractAuthCode(err));
      setErrorMsg(formatAuthError(err, lang));
      setLoading(false);
    }
  };

  const handleCopyDomain = async () => {
    if (!currentHost) return;
    try {
      await navigator.clipboard.writeText(currentHost);
      setCopiedDomain(true);
      setTimeout(() => setCopiedDomain(false), 2000);
    } catch {
      try {
        const input = document.createElement('textarea');
        input.value = currentHost;
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.focus();
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        setCopiedDomain(true);
        setTimeout(() => setCopiedDomain(false), 2000);
      } catch {
        // Ignore if copy is completely blocked
      }
    }
  };

  const showRedirectRetry =
    errorCode === 'auth/popup-blocked' ||
    errorCode === 'auth/popup-closed-by-user' ||
    errorCode === 'auth/cancelled-popup-request';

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
              clearErrors();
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
              clearErrors();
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
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm space-y-2.5">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <p className="leading-relaxed break-words">{errorMsg}</p>
            </div>

            {errorCode === 'auth/unauthorized-domain' && currentHost && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 bg-white border border-red-200 rounded-lg px-3 py-2">
                  <code className="text-xs text-stone-800 font-mono-tabular truncate">
                    {currentHost}
                  </code>
                  <button
                    type="button"
                    onClick={() => void handleCopyDomain()}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#C2410C] hover:text-[#9A3412] shrink-0 cursor-pointer"
                  >
                    {copiedDomain ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">
                          {lang === 'km' ? 'បានចម្លង' : 'Copied'}
                        </span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{lang === 'km' ? 'ចម្លងដែន' : 'Copy'}</span>
                      </>
                    )}
                  </button>
                </div>
                <a
                  href="https://console.firebase.google.com/project/mcs-docflow/authentication/settings"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2410C] hover:text-[#9A3412] underline underline-offset-2"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>
                    {lang === 'km'
                      ? 'បើក Firebase Console → Authorized domains (mcs-docflow)'
                      : 'Open Firebase Console → Authorized domains (mcs-docflow)'}
                  </span>
                </a>
              </div>
            )}

            {showRedirectRetry && (
              <button
                type="button"
                disabled={loading}
                onClick={() => void handleGoogleRedirectSignIn()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-200 hover:bg-red-100/50 text-xs font-semibold text-red-800 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>
                  {lang === 'km'
                    ? 'ព្យាយាមចូលតាម Redirect'
                    : 'Try Redirect Sign-In'}
                </span>
              </button>
            )}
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
          onClick={() => void handleGoogleSignIn()}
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
