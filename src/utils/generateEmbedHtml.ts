import { firebaseAppConfig } from '../firebase';

export type InitialAuthTab = 'signin' | 'signup';
export type CardTheme = 'light' | 'dark';

export interface EmbedConfig {
  brandName: string;
  initialTab: InitialAuthTab;
  signInHeading: string;
  signInSubtitle: string;
  signUpHeading: string;
  signUpSubtitle: string;
  signInButtonLabel: string;
  signUpButtonLabel: string;
  websiteUrl: string;
  enterButtonLabel: string;
  accentColor: string;
  theme: CardTheme;
  openInNewTab: boolean;
  footerNote: string;
}

export const DEFAULT_EMBED_CONFIG: EmbedConfig = {
  brandName: 'My Website',
  initialTab: 'signin',
  signInHeading: 'Sign in to enter',
  signInSubtitle: 'Sign in with your account to access our website home page.',
  signUpHeading: 'Create your account',
  signUpSubtitle: 'Sign up once to create your account, then enter the website.',
  signInButtonLabel: 'Sign in',
  signUpButtonLabel: 'Create account',
  websiteUrl: 'https://sites.google.com/view/your-site/main-home',
  enterButtonLabel: 'Go to Home Page',
  accentColor: '#2563EB',
  theme: 'light',
  openInNewTab: false,
  footerNote: 'Accounts are securely saved with Google Firebase',
};

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return 'https://sites.google.com';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function generateGoogleSitesEmbedHtml(config: EmbedConfig): string {
  const isDark = config.theme === 'dark';
  const safeBrand = escapeHtml(config.brandName.trim() || 'My Website');
  const safeSignInTitle = escapeHtml(config.signInHeading.trim() || 'Sign in');
  const safeSignInSub = escapeHtml(config.signInSubtitle.trim());
  const safeSignUpTitle = escapeHtml(config.signUpHeading.trim() || 'Create account');
  const safeSignUpSub = escapeHtml(config.signUpSubtitle.trim());
  const safeSignInBtn = escapeHtml(config.signInButtonLabel.trim() || 'Sign in');
  const safeSignUpBtn = escapeHtml(config.signUpButtonLabel.trim() || 'Create account');
  const safeEnterBtn = escapeHtml(config.enterButtonLabel.trim() || 'Go to Home Page');
  const safeFooter = escapeHtml(config.footerNote.trim());
  const safeUrl = sanitizeUrl(config.websiteUrl);
  const safeAttrUrl = escapeHtml(safeUrl);
  const targetAttr = config.openInNewTab ? '_blank' : '_self';
  const relAttr = config.openInNewTab ? 'noopener noreferrer' : '';

  const accent = /^#[0-9A-Fa-f]{6}$/.test(config.accentColor)
    ? config.accentColor
    : '#2563EB';

  const bgOuter = isDark ? '#0B1120' : '#F8FAFC';
  const bgCard = isDark ? '#111827' : '#FFFFFF';
  const borderCard = isDark ? '#1F2937' : '#E2E8F0';
  const textPrimary = isDark ? '#F8FAFC' : '#0F172A';
  const textMuted = isDark ? '#94A3B8' : '#475569';
  const inputBg = isDark ? '#0F172A' : '#FFFFFF';
  const inputBorder = isDark ? '#334155' : '#CBD5E1';
  const tabBg = isDark ? '#1E293B' : '#F1F5F9';
  const tabActiveBg = isDark ? '#0F172A' : '#FFFFFF';
  const dividerColor = isDark ? '#1F2937' : '#E2E8F0';

  const embeddedFirebaseConfig = {
    apiKey: firebaseAppConfig.apiKey,
    authDomain: firebaseAppConfig.authDomain,
    projectId: firebaseAppConfig.projectId,
    appId: firebaseAppConfig.appId,
    firestoreDatabaseId: firebaseAppConfig.firestoreDatabaseId,
  };

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${safeBrand} — Sign In</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      font-family: 'Plus Jakarta Sans', 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: ${bgOuter};
      color: ${textPrimary};
      -webkit-font-smoothing: antialiased;
      -webkit-text-size-adjust: 100%;
    }
    .gs-wrap {
      width: 100%;
      display: flex;
      align-items: flex-start;
      justify-content: center;
      padding: 16px 12px;
    }
    body.is-standalone .gs-wrap {
      min-height: 100dvh;
      align-items: center;
      padding: 24px 16px;
    }
    .gs-card {
      width: 100%;
      max-width: 420px;
      background: ${bgCard};
      border: 1px solid ${borderCard};
      border-radius: 14px;
      padding: 28px 24px;
      box-shadow: 0 10px 30px -12px rgba(15, 23, 42, 0.12);
    }
    @media (max-width: 480px) {
      .gs-wrap {
        padding: 10px 8px;
      }
      .gs-card {
        padding: 20px 16px;
        border-radius: 12px;
      }
      .gs-title {
        font-size: 20px;
      }
    }
    .gs-brand {
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.02em;
      color: ${accent};
      margin: 0 0 12px 0;
    }
    .gs-tabs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px;
      padding: 4px;
      background: ${tabBg};
      border: 1px solid ${borderCard};
      border-radius: 10px;
      margin-bottom: 18px;
    }
    .gs-tab {
      appearance: none;
      border: 0;
      background: transparent;
      color: ${textMuted};
      font-family: inherit;
      font-size: 14px;
      font-weight: 600;
      min-height: 40px;
      padding: 8px 10px;
      border-radius: 7px;
      cursor: pointer;
      transition: background-color 150ms ease, color 150ms ease;
    }
    .gs-tab.active {
      background: ${tabActiveBg};
      color: ${textPrimary};
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
    }
    .gs-title {
      font-size: 22px;
      font-weight: 700;
      line-height: 1.25;
      letter-spacing: -0.02em;
      margin: 0 0 6px 0;
      color: ${textPrimary};
    }
    .gs-subtitle {
      font-size: 14px;
      line-height: 1.5;
      color: ${textMuted};
      margin: 0 0 18px 0;
    }
    .gs-field {
      margin-bottom: 14px;
    }
    .gs-label {
      display: block;
      font-size: 13px;
      font-weight: 500;
      color: ${textPrimary};
      margin-bottom: 6px;
    }
    /* 16px prevents iOS Safari auto-zoom on focus */
    .gs-input {
      width: 100%;
      height: 44px;
      padding: 0 12px;
      font-size: 16px;
      font-family: inherit;
      color: ${textPrimary};
      background: ${inputBg};
      border: 1px solid ${inputBorder};
      border-radius: 8px;
      outline: none;
      transition: border-color 150ms ease, box-shadow 150ms ease;
    }
    @media (min-width: 768px) {
      .gs-input {
        font-size: 14px;
        height: 42px;
      }
    }
    .gs-input:focus {
      border-color: ${accent};
      box-shadow: 0 0 0 3px ${accent}22;
    }
    .gs-btn {
      width: 100%;
      min-height: 46px;
      margin-top: 4px;
      padding: 10px 18px;
      border-radius: 8px;
      border: 1px solid ${accent};
      background: ${accent};
      color: #FFFFFF;
      font-family: inherit;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      text-decoration: none;
      transition: opacity 150ms ease, transform 150ms ease;
    }
    .gs-btn:hover:not(:disabled) {
      opacity: 0.94;
    }
    .gs-btn:active:not(:disabled) {
      transform: translateY(1px);
    }
    .gs-btn:disabled {
      opacity: 0.65;
      cursor: not-allowed;
    }
    .gs-btn-ghost {
      width: 100%;
      min-height: 42px;
      margin-top: 10px;
      padding: 9px 14px;
      border-radius: 8px;
      border: 1px solid ${borderCard};
      background: transparent;
      color: ${textMuted};
      font-family: inherit;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
    }
    .gs-btn-ghost:hover {
      color: ${textPrimary};
      background: ${tabBg};
    }
    .gs-error {
      display: none;
      margin-bottom: 14px;
      padding: 10px 12px;
      border-radius: 8px;
      font-size: 13px;
      line-height: 1.45;
      background: ${isDark ? '#450A0A' : '#FEF2F2'};
      color: ${isDark ? '#FCA5A5' : '#991B1B'};
      border: 1px solid ${isDark ? '#7F1D1D' : '#FECACA'};
    }
    .gs-welcome-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 42px;
      height: 42px;
      border-radius: 10px;
      background: ${isDark ? '#052E16' : '#DCFCE7'};
      color: ${isDark ? '#4ADE80' : '#16A34A'};
      margin-bottom: 12px;
    }
    .gs-hidden {
      display: none;
    }
    .gs-footer {
      margin-top: 20px;
      padding-top: 14px;
      border-top: 1px solid ${dividerColor};
      font-size: 12px;
      color: ${textMuted};
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="gs-wrap">
    <div class="gs-card">
      <p class="gs-brand">${safeBrand}</p>

      <div id="gs-loading" style="padding: 18px 0; font-size: 14px; color: ${textMuted};">
        Checking your session...
      </div>

      <div id="gs-auth-shell" class="gs-hidden">
        <div class="gs-tabs" role="tablist" aria-label="Account mode">
          <button id="tab-signin" class="gs-tab ${config.initialTab === 'signin' ? 'active' : ''}" type="button" role="tab" aria-selected="${config.initialTab === 'signin'}">Sign in</button>
          <button id="tab-signup" class="gs-tab ${config.initialTab === 'signup' ? 'active' : ''}" type="button" role="tab" aria-selected="${config.initialTab === 'signup'}">Sign up</button>
        </div>

        <div id="gs-error" class="gs-error" role="alert"></div>

        <!-- Sign In Panel -->
        <div id="panel-signin" class="${config.initialTab === 'signin' ? '' : 'gs-hidden'}">
          <h1 class="gs-title">${safeSignInTitle}</h1>
          ${safeSignInSub ? `<p class="gs-subtitle">${safeSignInSub}</p>` : ''}
          <form id="form-signin" novalidate>
            <div class="gs-field">
              <label class="gs-label" for="signin-email">Email address</label>
              <input class="gs-input" id="signin-email" type="email" autocomplete="email" placeholder="you@example.com" required />
            </div>
            <div class="gs-field">
              <label class="gs-label" for="signin-pass">Password</label>
              <input class="gs-input" id="signin-pass" type="password" autocomplete="current-password" placeholder="Enter your password" required />
            </div>
            <button id="btn-signin" class="gs-btn" type="submit">${safeSignInBtn}</button>
          </form>
        </div>

        <!-- Sign Up Panel -->
        <div id="panel-signup" class="${config.initialTab === 'signup' ? '' : 'gs-hidden'}">
          <h1 class="gs-title">${safeSignUpTitle}</h1>
          ${safeSignUpSub ? `<p class="gs-subtitle">${safeSignUpSub}</p>` : ''}
          <form id="form-signup" novalidate>
            <div class="gs-field">
              <label class="gs-label" for="signup-name">Full name</label>
              <input class="gs-input" id="signup-name" type="text" autocomplete="name" placeholder="Alex Rivera" maxlength="120" required />
            </div>
            <div class="gs-field">
              <label class="gs-label" for="signup-email">Email address</label>
              <input class="gs-input" id="signup-email" type="email" autocomplete="email" placeholder="you@example.com" maxlength="254" required />
            </div>
            <div class="gs-field">
              <label class="gs-label" for="signup-pass">Password (6+ characters)</label>
              <input class="gs-input" id="signup-pass" type="password" autocomplete="new-password" placeholder="Create a password" minlength="6" required />
            </div>
            <div class="gs-field">
              <label class="gs-label" for="signup-confirm">Confirm password</label>
              <input class="gs-input" id="signup-confirm" type="password" autocomplete="new-password" placeholder="Re-enter your password" minlength="6" required />
            </div>
            <button id="btn-signup" class="gs-btn" type="submit">${safeSignUpBtn}</button>
          </form>
        </div>
      </div>

      <!-- Signed-In Portal Front Door State (Login form is completely hidden) -->
      <div id="gs-portal-ready" class="gs-hidden">
        <div class="gs-welcome-badge" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
        <h1 class="gs-title" id="gs-welcome-title">You&rsquo;re signed in</h1>
        <p class="gs-subtitle" id="gs-welcome-sub">Redirecting you to the website home page...</p>
        <a id="gs-enter-link" class="gs-btn" href="${safeAttrUrl}" target="${targetAttr}"${relAttr ? ` rel="${relAttr}"` : ''}>
          <span>${safeEnterBtn}</span>
          <span aria-hidden="true">&rarr;</span>
        </a>
        <a id="gs-enter-newtab" class="gs-btn-ghost gs-hidden" style="align-items:center;justify-content:center;text-decoration:none;" href="${safeAttrUrl}" target="_blank" rel="noopener noreferrer">
          Open Home Page in new tab
        </a>
        <button id="gs-signout-btn" class="gs-btn-ghost" type="button">Sign out or switch account</button>
      </div>

      ${safeFooter ? `<p class="gs-footer">${safeFooter}</p>` : ''}
    </div>
  </div>

  <script type="module">
    import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
    import {
      getAuth,
      createUserWithEmailAndPassword,
      signInWithEmailAndPassword,
      onAuthStateChanged,
      signOut,
      updateProfile,
    } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
    import {
      getFirestore,
      doc,
      getDoc,
      setDoc,
      updateDoc,
      serverTimestamp,
    } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

    const isStandalone = window.self === window.top;
    if (isStandalone) {
      document.body.classList.add('is-standalone');
    }

    const firebaseConfig = ${JSON.stringify(embeddedFirebaseConfig)};
    const websiteUrl = ${JSON.stringify(safeUrl)};
    const openInNewTab = ${config.openInNewTab ? 'true' : 'false'};

    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

    const loadingShell = document.getElementById('gs-loading');
    const authShell = document.getElementById('gs-auth-shell');
    const portalReady = document.getElementById('gs-portal-ready');
    const welcomeTitle = document.getElementById('gs-welcome-title');
    const welcomeSub = document.getElementById('gs-welcome-sub');
    const enterLink = document.getElementById('gs-enter-link');
    const enterNewTabLink = document.getElementById('gs-enter-newtab');

    // Inside Google Sites' iframe sandbox, target="_top" is blocked. Force _blank so tapping the button always opens the Home Page cleanly.
    if (!isStandalone || openInNewTab) {
      enterLink.setAttribute('target', '_blank');
      enterLink.setAttribute('rel', 'noopener noreferrer');
      enterNewTabLink.style.display = 'none';
    } else {
      enterLink.setAttribute('target', '_self');
      enterNewTabLink.classList.remove('gs-hidden');
      enterNewTabLink.style.display = 'flex';
    }

    const tabSignUp = document.getElementById('tab-signup');
    const tabSignIn = document.getElementById('tab-signin');
    const panelSignUp = document.getElementById('panel-signup');
    const panelSignIn = document.getElementById('panel-signin');
    const errorBox = document.getElementById('gs-error');

    function showError(msg) {
      errorBox.textContent = msg;
      errorBox.style.display = 'block';
    }

    function clearError() {
      errorBox.style.display = 'none';
    }

    function switchTab(tab) {
      clearError();
      if (tab === 'signup') {
        tabSignUp.classList.add('active');
        tabSignIn.classList.remove('active');
        tabSignUp.setAttribute('aria-selected', 'true');
        tabSignIn.setAttribute('aria-selected', 'false');
        panelSignUp.classList.remove('gs-hidden');
        panelSignIn.classList.add('gs-hidden');
      } else {
        tabSignIn.classList.add('active');
        tabSignUp.classList.remove('active');
        tabSignIn.setAttribute('aria-selected', 'true');
        tabSignUp.setAttribute('aria-selected', 'false');
        panelSignIn.classList.remove('gs-hidden');
        panelSignUp.classList.add('gs-hidden');
      }
    }

    tabSignUp.addEventListener('click', () => switchTab('signup'));
    tabSignIn.addEventListener('click', () => switchTab('signin'));

    function mapAuthError(err) {
      const code = err && err.code ? err.code : '';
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
          return 'Email/Password sign-in must be enabled in your Firebase Console Authentication settings.';
        default:
          return err && err.message ? err.message : 'Unable to complete request. Please try again.';
      }
    }

    function redirectOrShowPortal(user, triggerRedirect) {
      loadingShell.classList.add('gs-hidden');
      authShell.classList.add('gs-hidden');
      portalReady.classList.remove('gs-hidden');

      const label = user.displayName || user.email || 'back';
      welcomeTitle.textContent = 'Welcome, ' + label;

      const isPlaceholderSite = websiteUrl.includes('your-site');

      // When opened as a standalone front-door page, immediately replace current tab with the website
      if (isStandalone && !openInNewTab && !isPlaceholderSite) {
        welcomeSub.textContent = 'Redirecting to your website now...';
        window.location.replace(websiteUrl);
        return;
      }

      welcomeSub.textContent = isPlaceholderSite
        ? 'Signed in as ' + (user.email || 'member') + '. Update the Home Page URL in Vellum so this opens your Google Site.'
        : 'Signed in as ' + (user.email || 'member') + '. Tap below to enter the website home page.';

      if (triggerRedirect && !isPlaceholderSite) {
        try {
          if (openInNewTab || !isStandalone) {
            window.open(websiteUrl, '_blank', 'noopener,noreferrer');
          } else {
            window.location.replace(websiteUrl);
          }
        } catch (e) {
          // Popup blocked; button remains visible and immediately clickable
        }
      }
    }

    onAuthStateChanged(auth, (user) => {
      loadingShell.classList.add('gs-hidden');
      if (user) {
        redirectOrShowPortal(user, false);
      } else {
        portalReady.classList.add('gs-hidden');
        authShell.classList.remove('gs-hidden');
      }
    });

    document.getElementById('gs-signout-btn').addEventListener('click', async () => {
      await signOut(auth);
      clearError();
      switchTab('signin');
    });

    document.getElementById('form-signup').addEventListener('submit', async (e) => {
      e.preventDefault();
      clearError();

      const name = document.getElementById('signup-name').value.trim();
      const email = document.getElementById('signup-email').value.trim();
      const pass = document.getElementById('signup-pass').value;
      const confirm = document.getElementById('signup-confirm').value;
      const btn = document.getElementById('btn-signup');

      if (!name) return showError('Please enter your full name.');
      if (!email || !email.includes('@')) return showError('Please enter a valid email address.');
      if (pass.length < 6) return showError('Password must be at least 6 characters.');
      if (pass !== confirm) return showError('Passwords do not match.');

      btn.disabled = true;
      btn.textContent = 'Creating account...';

      try {
        const cred = await createUserWithEmailAndPassword(auth, email, pass);
        await updateProfile(cred.user, { displayName: name.slice(0, 120) });

        await setDoc(doc(db, 'users', cred.user.uid), {
          uid: cred.user.uid,
          displayName: name.slice(0, 120),
          email: email.slice(0, 254),
          role: 'member',
          siteUrl: websiteUrl.slice(0, 500),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        redirectOrShowPortal(cred.user, true);
      } catch (err) {
        showError(mapAuthError(err));
      } finally {
        btn.disabled = false;
        btn.textContent = ${JSON.stringify(config.signUpButtonLabel.trim() || 'Create account')};
      }
    });

    document.getElementById('form-signin').addEventListener('submit', async (e) => {
      e.preventDefault();
      clearError();

      const email = document.getElementById('signin-email').value.trim();
      const pass = document.getElementById('signin-pass').value;
      const btn = document.getElementById('btn-signin');

      if (!email || !email.includes('@')) return showError('Please enter a valid email address.');
      if (!pass) return showError('Please enter your password.');

      btn.disabled = true;
      btn.textContent = 'Signing in...';

      try {
        const cred = await signInWithEmailAndPassword(auth, email, pass);
        const userRef = doc(db, 'users', cred.user.uid);
        const existingSnap = await getDoc(userRef);

        if (existingSnap.exists()) {
          await updateDoc(userRef, {
            siteUrl: websiteUrl.slice(0, 500),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(userRef, {
            uid: cred.user.uid,
            displayName: (cred.user.displayName || email.split('@')[0] || 'Member').slice(0, 120),
            email: (cred.user.email || email).slice(0, 254),
            role: 'member',
            siteUrl: websiteUrl.slice(0, 500),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        redirectOrShowPortal(cred.user, true);
      } catch (err) {
        showError(mapAuthError(err));
      } finally {
        btn.disabled = false;
        btn.textContent = ${JSON.stringify(config.signInButtonLabel.trim() || 'Sign in')};
      }
    });
  </script>
</body>
</html>`;
}

export function buildFrontDoorUrl(origin: string, config: EmbedConfig): string {
  const safeSite = sanitizeUrl(config.websiteUrl);
  const params = new URLSearchParams({
    door: '1',
    site: safeSite,
    brand: config.brandName.trim() || DEFAULT_EMBED_CONFIG.brandName,
    tab: config.initialTab,
    theme: config.theme,
    accent: /^#[0-9A-Fa-f]{6}$/.test(config.accentColor)
      ? config.accentColor
      : DEFAULT_EMBED_CONFIG.accentColor,
  });
  return `${origin}/?${params.toString()}`;
}

