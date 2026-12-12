import React, { useEffect, useMemo, useState } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { ArrowRight, CheckCircle2, Loader2, LogOut } from 'lucide-react';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from '../firebase';
import {
  CardTheme,
  DEFAULT_EMBED_CONFIG,
  InitialAuthTab,
} from '../utils/generateEmbedHtml';

interface FrontDoorSettings {
  brandName: string;
  websiteUrl: string;
  initialTab: InitialAuthTab;
  theme: CardTheme;
  accentColor: string;
  signInHeading: string;
  signInSubtitle: string;
  signUpHeading: string;
  signUpSubtitle: string;
  signInButtonLabel: string;
  signUpButtonLabel: string;
  enterButtonLabel: string;
  footerNote: string;
  isPlaceholderUrl: boolean;
}

function sanitizeSiteUrl(raw: string | null): { url: string; isPlaceholder: boolean } {
  const trimmed = (raw || '').trim();
  if (!trimmed) {
    return { url: DEFAULT_EMBED_CONFIG.websiteUrl, isPlaceholder: true };
  }
  const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { url: DEFAULT_EMBED_CONFIG.websiteUrl, isPlaceholder: true };
    }
    // Prevent looping back to the front-door URL itself
    const isSameDoor =
      parsed.origin === window.location.origin &&
      new URLSearchParams(parsed.search).get('door') === '1';
    const isPlaceholder =
      parsed.href.includes('your-site') || isSameDoor;
    return { url: parsed.toString(), isPlaceholder };
  } catch {
    return { url: DEFAULT_EMBED_CONFIG.websiteUrl, isPlaceholder: true };
  }
}

function parseFrontDoorSettings(): FrontDoorSettings {
  const params = new URLSearchParams(window.location.search);
  const { url, isPlaceholder } = sanitizeSiteUrl(params.get('site'));
  const rawTab = params.get('tab');
  const rawTheme = params.get('theme');
  const rawAccent = params.get('accent') || '';

  return {
    brandName: (params.get('brand') || DEFAULT_EMBED_CONFIG.brandName).slice(0, 80),
    websiteUrl: url,
    isPlaceholderUrl: isPlaceholder,
    initialTab: rawTab === 'signup' ? 'signup' : 'signin',
    theme: rawTheme === 'dark' ? 'dark' : 'light',
    accentColor: /^#[0-9A-Fa-f]{6}$/.test(rawAccent)
      ? rawAccent
      : DEFAULT_EMBED_CONFIG.accentColor,
    signInHeading: DEFAULT_EMBED_CONFIG.signInHeading,
    signInSubtitle: DEFAULT_EMBED_CONFIG.signInSubtitle,
    signUpHeading: DEFAULT_EMBED_CONFIG.signUpHeading,
    signUpSubtitle: DEFAULT_EMBED_CONFIG.signUpSubtitle,
    signInButtonLabel: DEFAULT_EMBED_CONFIG.signInButtonLabel,
    signUpButtonLabel: DEFAULT_EMBED_CONFIG.signUpButtonLabel,
    enterButtonLabel: DEFAULT_EMBED_CONFIG.enterButtonLabel,
    footerNote: DEFAULT_EMBED_CONFIG.footerNote,
  };
}

function mapFirebaseAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Switch to Sign in instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Please check your details or sign up first.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled yet in Firebase Console Authentication.';
    default:
      return err instanceof Error
        ? err.message
        : 'Unable to complete sign-in. Please try again.';
  }
}

export const FrontDoorPortal: React.FC = () => {
  const settings = useMemo(() => parseFrontDoorSettings(), []);
  const isDark = settings.theme === 'dark';

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<InitialAuthTab>(settings.initialTab);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [redirectAttempted, setRedirectAttempted] = useState(false);

  // Sign-In fields
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  // Sign-Up fields
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpConfirm, setSignUpConfirm] = useState('');

  useEffect(() => {
    document.title = `${settings.brandName} — Sign In`;
  }, [settings.brandName]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);

      // Disappearing Front Door: when already signed in and destination URL is valid,
      // immediately replace this page with the Google Sites Home Page so login never shows again.
      if (currentUser && !settings.isPlaceholderUrl) {
        setRedirectAttempted(true);
        window.location.replace(settings.websiteUrl);
      }
    });
    return unsubscribe;
  }, [settings.isPlaceholderUrl, settings.websiteUrl]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const email = signInEmail.trim();
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!signInPassword) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, signInPassword);
      const userRef = doc(db, 'users', cred.user.uid);
      const existingSnap = await getDoc(userRef).catch((err) =>
        handleFirestoreError(err, OperationType.GET, `users/${cred.user.uid}`)
      );

      if (existingSnap.exists()) {
        await updateDoc(userRef, {
          siteUrl: settings.websiteUrl.slice(0, 500),
          updatedAt: serverTimestamp(),
        }).catch((err) =>
          handleFirestoreError(err, OperationType.UPDATE, `users/${cred.user.uid}`)
        );
      } else {
        await setDoc(userRef, {
          uid: cred.user.uid,
          displayName: (cred.user.displayName || email.split('@')[0] || 'Member').slice(0, 120),
          email: (cred.user.email || email).slice(0, 254),
          role: 'member',
          siteUrl: settings.websiteUrl.slice(0, 500),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch((err) =>
          handleFirestoreError(err, OperationType.CREATE, `users/${cred.user.uid}`)
        );
      }

      if (!settings.isPlaceholderUrl) {
        setRedirectAttempted(true);
        window.location.replace(settings.websiteUrl);
      }
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const name = signUpName.trim();
    const email = signUpEmail.trim();
    if (!name) {
      setError('Please enter your full name.');
      return;
    }
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (signUpPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (signUpPassword !== signUpConfirm) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, signUpPassword);
      await updateProfile(cred.user, { displayName: name.slice(0, 120) });

      await setDoc(doc(db, 'users', cred.user.uid), {
        uid: cred.user.uid,
        displayName: name.slice(0, 120),
        email: email.slice(0, 254),
        role: 'member',
        siteUrl: settings.websiteUrl.slice(0, 500),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch((err) =>
        handleFirestoreError(err, OperationType.CREATE, `users/${cred.user.uid}`)
      );

      if (!settings.isPlaceholderUrl) {
        setRedirectAttempted(true);
        window.location.replace(settings.websiteUrl);
      }
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setRedirectAttempted(false);
    setError(null);
  };

  const pageShellClass = isDark
    ? 'bg-slate-950 text-slate-50'
    : 'bg-slate-50 text-slate-900';
  const cardClass = isDark
    ? 'bg-slate-900 border-slate-800'
    : 'bg-white border-slate-200';
  const inputClass = isDark
    ? 'bg-slate-950 border-slate-700 text-slate-50 placeholder:text-slate-500'
    : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400';
  const mutedTextClass = isDark ? 'text-slate-400' : 'text-slate-600';

  return (
    <div
      className={`min-h-[100dvh] w-full flex items-center justify-center px-4 py-6 sm:p-8 ${pageShellClass}`}
    >
      <div
        className={`w-full max-w-md border rounded-2xl p-5 sm:p-7 shadow-lg ${cardClass}`}
      >
        <p
          className="text-xs font-semibold tracking-wide mb-3"
          style={{ color: settings.accentColor }}
        >
          {settings.brandName}
        </p>

        {!authReady ? (
          <div className={`py-8 flex items-center gap-3 text-sm ${mutedTextClass}`}>
            <Loader2 className="h-4 w-4 animate-spin shrink-0" />
            <span>Checking your session...</span>
          </div>
        ) : user ? (
          <div className="space-y-4">
            <div
              className={`h-11 w-11 rounded-xl flex items-center justify-center ${
                isDark
                  ? 'bg-emerald-950 text-emerald-400'
                  : 'bg-emerald-50 text-emerald-600'
              }`}
            >
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>

            <div className="space-y-1.5">
              <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
                Welcome, {user.displayName || user.email}
              </h1>
              <p className={`text-sm leading-relaxed ${mutedTextClass}`}>
                {settings.isPlaceholderUrl
                  ? 'Your Google Sites Home Page URL has not been set yet in the builder.'
                  : redirectAttempted
                    ? 'Redirecting you straight to the website home page...'
                    : 'Your account is signed in. Tap below to enter the website.'}
              </p>
            </div>

            {settings.isPlaceholderUrl ? (
              <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-3 text-xs text-amber-900 leading-relaxed">
                Replace the example Home Page URL in your Vellum builder settings with your real Google Sites Home Page URL, then copy the updated Front-Door Link.
              </div>
            ) : (
              <a
                href={settings.websiteUrl}
                className="w-full min-h-[48px] px-4 rounded-xl text-base sm:text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-95"
                style={{ backgroundColor: settings.accentColor }}
              >
                <span>{settings.enterButtonLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              className={`w-full min-h-[44px] px-4 rounded-xl border text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                isDark
                  ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign out or switch account</span>
            </button>
          </div>
        ) : (
          <div>
            <div
              className={`grid grid-cols-2 gap-1 p-1 rounded-xl border mb-5 ${
                isDark
                  ? 'bg-slate-800 border-slate-700'
                  : 'bg-slate-100 border-slate-200'
              }`}
              role="tablist"
              aria-label="Account mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'signin'}
                onClick={() => {
                  setActiveTab('signin');
                  setError(null);
                }}
                className={`min-h-[42px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  activeTab === 'signin'
                    ? isDark
                      ? 'bg-slate-950 text-white shadow-xs'
                      : 'bg-white text-slate-900 shadow-xs'
                    : mutedTextClass
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'signup'}
                onClick={() => {
                  setActiveTab('signup');
                  setError(null);
                }}
                className={`min-h-[42px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  activeTab === 'signup'
                    ? isDark
                      ? 'bg-slate-950 text-white shadow-xs'
                      : 'bg-white text-slate-900 shadow-xs'
                    : mutedTextClass
                }`}
              >
                Sign up
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className={`mb-4 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                  isDark
                    ? 'bg-red-950/60 border-red-800 text-red-200'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {error}
              </div>
            )}

            {activeTab === 'signin' ? (
              <div>
                <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight mb-1.5">
                  {settings.signInHeading}
                </h1>
                <p className={`text-sm leading-relaxed mb-5 ${mutedTextClass}`}>
                  {settings.signInSubtitle}
                </p>
                <form onSubmit={handleSignIn} className="space-y-4" noValidate>
                  <div>
                    <label
                      htmlFor="fd-signin-email"
                      className="block text-xs font-medium mb-1.5"
                    >
                      Email address
                    </label>
                    <input
                      id="fd-signin-email"
                      type="email"
                      autoComplete="email"
                      value={signInEmail}
                      onChange={(e) => setSignInEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={`w-full h-12 sm:h-11 px-3.5 text-base sm:text-sm rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${inputClass}`}
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="fd-signin-pass"
                      className="block text-xs font-medium mb-1.5"
                    >
                      Password
                    </label>
                    <input
                      id="fd-signin-pass"
                      type="password"
                      autoComplete="current-password"
                      value={signInPassword}
                      onChange={(e) => setSignInPassword(e.target.value)}
                      placeholder="Enter your password"
                      className={`w-full h-12 sm:h-11 px-3.5 text-base sm:text-sm rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${inputClass}`}
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full min-h-[48px] px-4 rounded-xl text-base sm:text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer transition-opacity hover:opacity-95 disabled:opacity-60"
                    style={{ backgroundColor: settings.accentColor }}
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Signing in...</span>
                      </>
                    ) : (
                      <span>{settings.signInButtonLabel}</span>
                    )}
                  </button>
                </form>
              </div>
            ) : (
              <div>
                <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight mb-1.5">
                  {settings.signUpHeading}
                </h1>
                <p className={`text-sm leading-relaxed mb-5 ${mutedTextClass}`}>
                  {settings.signUpSubtitle}
                </p>
                <form onSubmit={handleSignUp} className="space-y-3.5" noValidate>
                  <div>
                    <label
                      htmlFor="fd-signup-name"
                      className="block text-xs font-medium mb-1.5"
                    >
                      Full name
                    </label>
                    <input
                      id="fd-signup-name"
                      type="text"
                      autoComplete="name"
                      maxLength={120}
                      value={signUpName}
                      onChange={(e) => setSignUpName(e.target.value)}
                      placeholder="Alex Rivera"
                      className={`w-full h-12 sm:h-11 px-3.5 text-base sm:text-sm rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${inputClass}`}
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="fd-signup-email"
                      className="block text-xs font-medium mb-1.5"
                    >
                      Email address
                    </label>
                    <input
                      id="fd-signup-email"
                      type="email"
                      autoComplete="email"
                      maxLength={254}
                      value={signUpEmail}
                      onChange={(e) => setSignUpEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={`w-full h-12 sm:h-11 px-3.5 text-base sm:text-sm rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${inputClass}`}
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="fd-signup-pass"
                      className="block text-xs font-medium mb-1.5"
                    >
                      Password (6+ characters)
                    </label>
                    <input
                      id="fd-signup-pass"
                      type="password"
                      autoComplete="new-password"
                      minLength={6}
                      value={signUpPassword}
                      onChange={(e) => setSignUpPassword(e.target.value)}
                      placeholder="Create a password"
                      className={`w-full h-12 sm:h-11 px-3.5 text-base sm:text-sm rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${inputClass}`}
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="fd-signup-confirm"
                      className="block text-xs font-medium mb-1.5"
                    >
                      Confirm password
                    </label>
                    <input
                      id="fd-signup-confirm"
                      type="password"
                      autoComplete="new-password"
                      minLength={6}
                      value={signUpConfirm}
                      onChange={(e) => setSignUpConfirm(e.target.value)}
                      placeholder="Re-enter your password"
                      className={`w-full h-12 sm:h-11 px-3.5 text-base sm:text-sm rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${inputClass}`}
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full min-h-[48px] px-4 rounded-xl text-base sm:text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer transition-opacity hover:opacity-95 disabled:opacity-60"
                    style={{ backgroundColor: settings.accentColor }}
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Creating account...</span>
                      </>
                    ) : (
                      <span>{settings.signUpButtonLabel}</span>
                    )}
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {settings.footerNote && (
          <p
            className={`mt-5 pt-4 border-t text-xs text-center ${
              isDark
                ? 'border-slate-800 text-slate-400'
                : 'border-slate-200 text-slate-500'
            }`}
          >
            {settings.footerNote}
          </p>
        )}
      </div>
    </div>
  );
};
