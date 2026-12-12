/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  HelpCircle,
  MessageCircle,
  Monitor,
  RotateCcw,
  Smartphone,
  Users,
} from 'lucide-react';
import { FrontDoorPortal } from './components/FrontDoorPortal';
import { MembersDirectory } from './components/MembersDirectory';
import { firebaseAppConfig } from './firebase';
import {
  DEFAULT_EMBED_CONFIG,
  EmbedConfig,
  InitialAuthTab,
  buildFrontDoorUrl,
  generateGoogleSitesEmbedHtml,
} from './utils/generateEmbedHtml';
import {
  DEFAULT_WHATSAPP_CONFIG,
  WhatsAppAlign,
  WhatsAppConfig,
  WhatsAppLayout,
  WhatsAppSurface,
  buildWhatsAppUrl,
  generateWhatsAppEmbedHtml,
  normalizeWhatsAppDigits,
} from './utils/generateWhatsAppEmbedHtml';

type BuilderSection = 'login' | 'whatsapp' | 'members' | 'guide';
type PreviewTab = 'preview' | 'code';

const ACCENT_PRESETS = [
  { label: 'Cobalt', value: '#2563EB' },
  { label: 'Slate', value: '#0F172A' },
  { label: 'Emerald', value: '#059669' },
  { label: 'Indigo', value: '#4F46E5' },
];

const WHATSAPP_COLOR_PRESETS = [
  { label: 'WhatsApp Green', value: '#16A34A' },
  { label: 'Slate', value: '#0F172A' },
  { label: 'Cobalt', value: '#2563EB' },
  { label: 'Teal', value: '#0D9488' },
];

export default function App() {
  const isFrontDoorMode = useMemo(
    () => new URLSearchParams(window.location.search).get('door') === '1',
    []
  );

  if (isFrontDoorMode) {
    return <FrontDoorPortal />;
  }

  return <BuilderWorkspace />;
}

function BuilderWorkspace() {
  const [section, setSection] = useState<BuilderSection>('login');
  const [previewTab, setPreviewTab] = useState<PreviewTab>('preview');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  const [loginConfig, setLoginConfig] = useState<EmbedConfig>(DEFAULT_EMBED_CONFIG);
  const [waConfig, setWaConfig] = useState<WhatsAppConfig>(DEFAULT_WHATSAPP_CONFIG);

  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedWaLink, setCopiedWaLink] = useState(false);
  const [copiedFrontDoor, setCopiedFrontDoor] = useState(false);

  const loginEmbedHtml = useMemo(
    () => generateGoogleSitesEmbedHtml(loginConfig),
    [loginConfig]
  );
  const frontDoorUrl = useMemo(
    () => buildFrontDoorUrl(window.location.origin, loginConfig),
    [loginConfig]
  );
  const waEmbedHtml = useMemo(
    () => generateWhatsAppEmbedHtml(waConfig),
    [waConfig]
  );
  const waDirectUrl = useMemo(
    () => buildWhatsAppUrl(waConfig.phoneNumber, waConfig.draftMessage),
    [waConfig.phoneNumber, waConfig.draftMessage]
  );
  const waDigits = useMemo(
    () => normalizeWhatsAppDigits(waConfig.phoneNumber),
    [waConfig.phoneNumber]
  );

  const activeHtml = section === 'whatsapp' ? waEmbedHtml : loginEmbedHtml;
  const activeLineCount = useMemo(() => activeHtml.split('\n').length, [activeHtml]);

  const updateLoginField = <K extends keyof EmbedConfig>(
    key: K,
    value: EmbedConfig[K]
  ) => {
    setLoginConfig((prev) => ({ ...prev, [key]: value }));
  };

  const updateWaField = <K extends keyof WhatsAppConfig>(
    key: K,
    value: WhatsAppConfig[K]
  ) => {
    setWaConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeHtml);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2200);
    } catch {
      if (section === 'members' || section === 'guide') {
        setSection('login');
      }
      setPreviewTab('code');
    }
  };

  const handleCopyWaLink = async () => {
    try {
      await navigator.clipboard.writeText(waDirectUrl);
      setCopiedWaLink(true);
      window.setTimeout(() => setCopiedWaLink(false), 2200);
    } catch {
      // Clipboard blocked
    }
  };

  const handleCopyFrontDoor = async () => {
    try {
      await navigator.clipboard.writeText(frontDoorUrl);
      setCopiedFrontDoor(true);
      window.setTimeout(() => setCopiedFrontDoor(false), 2200);
    } catch {
      // Clipboard blocked
    }
  };

  const handleDownloadHtml = () => {
    const filename =
      section === 'whatsapp'
        ? 'google-sites-whatsapp-cta.html'
        : 'google-sites-auth-embed.html';
    const blob = new Blob([activeHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const firebaseAuthProvidersUrl = `https://console.firebase.google.com/project/${firebaseAppConfig.projectId}/authentication/providers`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col overflow-x-hidden">
      {/* Top Bar Contract: 3 zones separated by gap-4/gap-8 */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setSection('login');
            setPreviewTab('preview');
          }}
          className="font-display text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          Vellum
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => setSection('login')}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
              section === 'login'
                ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-blue-600'
                : 'hover:text-slate-900'
            }`}
          >
            Login Embed
          </button>
          <button
            type="button"
            onClick={() => setSection('whatsapp')}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
              section === 'whatsapp'
                ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-blue-600'
                : 'hover:text-slate-900'
            }`}
          >
            WhatsApp CTA
          </button>
          <button
            type="button"
            onClick={() => setSection('members')}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
              section === 'members'
                ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-blue-600'
                : 'hover:text-slate-900'
            }`}
          >
            Saved Accounts
          </button>
          <button
            type="button"
            onClick={() => setSection('guide')}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
              section === 'guide'
                ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-blue-600'
                : 'hover:text-slate-900'
            }`}
          >
            Setup Guide
          </button>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={handleCopyCode}
            className="h-10 sm:h-9 px-3 sm:px-4 inline-flex items-center gap-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copiedCode ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sm:hidden">Copy HTML</span>
                <span className="hidden sm:inline">
                  {section === 'whatsapp' ? 'Copy WhatsApp HTML' : 'Copy Login HTML'}
                </span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Section Switcher */}
      <div className="md:hidden bg-white border-b border-slate-200 px-3 py-2 flex items-center gap-1 overflow-x-auto">
        {(
          [
            { id: 'login', label: 'Login Embed' },
            { id: 'whatsapp', label: 'WhatsApp CTA' },
            { id: 'members', label: 'Saved Accounts' },
            { id: 'guide', label: 'Setup Guide' },
          ] as { id: BuilderSection; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSection(item.id)}
            className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
              section === item.id
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Main Content */}
      {(section === 'members' || section === 'guide') && (
        <main className="flex-1 w-full max-w-[1100px] mx-auto px-3 sm:px-6 py-4 sm:py-6">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col min-h-[480px]">
            {section === 'members' ? (
              <MembersDirectory />
            ) : (
              <div className="p-6 sm:p-8 space-y-8 text-sm text-slate-700">
                <div className="space-y-2">
                  <h1 className="font-display text-xl font-semibold text-slate-900">
                    Adding your Login Page &amp; WhatsApp CTA to Google Sites
                  </h1>
                  <p className="text-slate-600 leading-relaxed">
                    Follow these steps to wire up Firebase sign-up/sign-in on your login page and place the WhatsApp CTA button on your Google Sites home page.
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-slate-200">
                  {/* Login Setup */}
                  <div className="space-y-4">
                    <h2 className="font-display text-base font-semibold text-slate-900">
                      Part 1: Visitor Sign-Up &amp; Login Page
                    </h2>
                    <ol className="space-y-3">
                      <li className="flex gap-3">
                        <span className="font-mono text-xs font-semibold text-blue-600 pt-0.5">
                          01.
                        </span>
                        <div className="space-y-1">
                          <p className="font-medium text-slate-900">
                            Enable Email/Password in Firebase Console
                          </p>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            Open Authentication Providers for{' '}
                            <span className="font-mono text-slate-800">
                              {firebaseAppConfig.projectId}
                            </span>
                            , select <strong>Email/Password</strong>, toggle <strong>Enable</strong>, and save.
                          </p>
                          <a
                            href={firebaseAuthProvidersUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                          >
                            <span>Open Firebase Providers</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </li>
                      <li className="flex gap-3">
                        <span className="font-mono text-xs font-semibold text-blue-600 pt-0.5">
                          02.
                        </span>
                        <div>
                          <p className="font-medium text-slate-900">
                            Use the Front-Door Link so login never shows again
                          </p>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            Enter your real Google Sites <strong>Home Page URL</strong> (for example <span className="font-mono">/main-home</span>), then share the <strong>Front-Door Link</strong> from the Login Builder. Once a visitor signs in, that page immediately replaces itself with your Google Sites Home page and skips login automatically on future visits. (If embedding inside Google Sites instead, hide the Login page from Google Sites navigation.)
                          </p>
                        </div>
                      </li>
                      <li className="flex gap-3">
                        <span className="font-mono text-xs font-semibold text-blue-600 pt-0.5">
                          03.
                        </span>
                        <div>
                          <p className="font-medium text-slate-900">
                            Mobile sizing in Google Sites
                          </p>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            Both the Login card and WhatsApp CTA are sized for phones with <span className="font-mono">16px</span> inputs (no iOS zoom) and responsive card widths. When embedding inside Google Sites, drag the embed frame tall enough so no inner scrollbar appears.
                          </p>
                        </div>
                      </li>
                    </ol>
                  </div>

                  {/* WhatsApp Setup */}
                  <div className="space-y-4">
                    <h2 className="font-display text-base font-semibold text-slate-900">
                      Part 2: Home Page WhatsApp CTA Button
                    </h2>
                    <ol className="space-y-3">
                      <li className="flex gap-3">
                        <span className="font-mono text-xs font-semibold text-emerald-600 pt-0.5">
                          01.
                        </span>
                        <div>
                          <p className="font-medium text-slate-900">
                            Enter your WhatsApp number with country code
                          </p>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            On the <strong>WhatsApp CTA</strong> tab, type your full phone number (for example <span className="font-mono">+1 555 123 4567</span>) and verify the drafted message.
                          </p>
                        </div>
                      </li>
                      <li className="flex gap-3">
                        <span className="font-mono text-xs font-semibold text-emerald-600 pt-0.5">
                          02.
                        </span>
                        <div>
                          <p className="font-medium text-slate-900">
                            Add to your Google Sites Home page
                          </p>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            Either copy the <strong>Direct WhatsApp Link</strong> into a native Google Sites <strong>Insert &rarr; Button</strong>, or copy the <strong>WhatsApp HTML</strong> into <strong>Insert &rarr; Embed &rarr; Embed code</strong>.
                          </p>
                        </div>
                      </li>
                    </ol>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      )}

      {(section === 'login' || section === 'whatsapp') && (
        <main className="flex-1 w-full max-w-[1400px] mx-auto px-3 sm:px-6 py-4 sm:py-6 grid lg:grid-cols-12 gap-4 sm:gap-6 items-start">
          {/* Left Column: Active Customizer */}
          {section === 'whatsapp' ? (
            <section
              aria-label="WhatsApp CTA settings"
              className="lg:col-span-5 min-w-0 bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-5 sm:space-y-6"
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h1 className="font-display text-xl font-semibold text-slate-900 text-balance">
                    Home Page WhatsApp CTA
                  </h1>
                  <p className="mt-1 text-sm text-slate-600">
                    Send visitors straight into your WhatsApp chat with a pre-drafted opening message.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setWaConfig(DEFAULT_WHATSAPP_CONFIG)}
                  aria-label="Reset WhatsApp CTA defaults"
                  title="Reset defaults"
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer shrink-0"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>

              {/* Phone Number & Message */}
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="waPhone"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Your WhatsApp Number (include country code)
                  </label>
                  <input
                    id="waPhone"
                    type="tel"
                    value={waConfig.phoneNumber}
                    onChange={(e) => updateWaField('phoneNumber', e.target.value)}
                    placeholder="e.g. +1 555 234 5678 or +44 7700 900123"
                    className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm font-mono bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  {!waDigits ? (
                    <p className="mt-1 text-xs text-amber-700">
                      Enter your WhatsApp phone number with country code (digits only, no leading zeros) so the link routes to your chat.
                    </p>
                  ) : (
                    <p className="mt-1 text-xs text-slate-500">
                      Formatted WhatsApp ID: <span className="font-mono text-slate-700">{waDigits}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="waDraft"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Pre-drafted First Message
                  </label>
                  <textarea
                    id="waDraft"
                    rows={2}
                    value={waConfig.draftMessage}
                    onChange={(e) => updateWaField('draftMessage', e.target.value)}
                    className="w-full px-3 py-2 text-base sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none resize-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="waButtonLabel"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    CTA Button Label
                  </label>
                  <input
                    id="waButtonLabel"
                    type="text"
                    value={waConfig.buttonLabel}
                    onChange={(e) => updateWaField('buttonLabel', e.target.value)}
                    className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Layout Mode */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <span className="block text-xs font-medium text-slate-700">
                  Widget Layout
                </span>
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                  {(
                    [
                      { id: 'button_only', label: 'Button Only' },
                      { id: 'card', label: 'Banner Card' },
                    ] as { id: WhatsAppLayout; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => updateWaField('layout', item.id)}
                      className={`py-2 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        waConfig.layout === item.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                {waConfig.layout === 'card' && (
                  <div className="space-y-3 pt-1">
                    <div>
                      <label
                        htmlFor="waHeading"
                        className="block text-xs font-medium text-slate-700 mb-1.5"
                      >
                        Card Heading
                      </label>
                      <input
                        id="waHeading"
                        type="text"
                        value={waConfig.heading}
                        onChange={(e) => updateWaField('heading', e.target.value)}
                        className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="waSubtitle"
                        className="block text-xs font-medium text-slate-700 mb-1.5"
                      >
                        Supporting Text
                      </label>
                      <input
                        id="waSubtitle"
                        type="text"
                        value={waConfig.subtitle}
                        onChange={(e) => updateWaField('subtitle', e.target.value)}
                        className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Appearance */}
              <div className="pt-4 border-t border-slate-100 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="block text-xs font-medium text-slate-700 mb-2">
                      Background
                    </span>
                    <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                      {(
                        [
                          { id: 'transparent', label: 'Transparent' },
                          { id: 'light', label: 'Light' },
                          { id: 'dark', label: 'Dark' },
                        ] as { id: WhatsAppSurface; label: string }[]
                      ).map((surf) => (
                        <button
                          key={surf.id}
                          type="button"
                          onClick={() => updateWaField('surface', surf.id)}
                          className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                            waConfig.surface === surf.id
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {surf.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-slate-700 mb-2">
                      Alignment
                    </span>
                    <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                      {(['left', 'center', 'right'] as WhatsAppAlign[]).map((align) => (
                        <button
                          key={align}
                          type="button"
                          onClick={() => updateWaField('align', align)}
                          className={`px-2.5 py-1 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                            waConfig.align === align
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {align}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-700 mb-2">
                    Button Color
                  </span>
                  <div className="flex items-center gap-2">
                    {WHATSAPP_COLOR_PRESETS.map((preset) => {
                      const selected = waConfig.buttonColor === preset.value;
                      return (
                        <button
                          key={preset.value}
                          type="button"
                          onClick={() => updateWaField('buttonColor', preset.value)}
                          aria-label={`Select ${preset.label}`}
                          title={preset.label}
                          className={`h-7 w-7 rounded-full border-2 transition-transform cursor-pointer ${
                            selected
                              ? 'border-slate-900 scale-110'
                              : 'border-transparent hover:scale-105'
                          }`}
                          style={{ backgroundColor: preset.value }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Direct wa.me Link Box for Google Sites Native Buttons */}
              <div className="pt-4 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700">
                    Direct Link (for Google Sites &rarr; Insert Button)
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyWaLink}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    {copiedWaLink ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Copied Link</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-700 break-all">
                  {waDirectUrl}
                </div>
              </div>
            </section>
          ) : (
            <section
              aria-label="Sign up and sign in settings"
              className="lg:col-span-5 min-w-0 bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-5 sm:space-y-6"
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h1 className="font-display text-xl font-semibold text-slate-900 text-balance">
                    Website Sign-Up &amp; Login Builder
                  </h1>
                  <p className="mt-1 text-sm text-slate-600">
                    Visitors create accounts saved in Google Firebase, then sign in to reach your Google Sites website.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLoginConfig(DEFAULT_EMBED_CONFIG)}
                  aria-label="Reset login defaults"
                  title="Reset defaults"
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer shrink-0"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold tracking-wide text-slate-600">
                  Default Tab Shown First
                </label>
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                  {(['signup', 'signin'] as InitialAuthTab[]).map((tab) => {
                    const active = loginConfig.initialTab === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => updateLoginField('initialTab', tab)}
                        className={`py-2 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {tab === 'signup' ? 'Sign Up First' : 'Sign In First'}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="brandName"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Website Name
                  </label>
                  <input
                    id="brandName"
                    type="text"
                    value={loginConfig.brandName}
                    onChange={(e) => updateLoginField('brandName', e.target.value)}
                    className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="websiteUrl"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Home Page URL (where visitors go AFTER logging in)
                  </label>
                  <input
                    id="websiteUrl"
                    type="url"
                    value={loginConfig.websiteUrl}
                    onChange={(e) => updateLoginField('websiteUrl', e.target.value)}
                    placeholder="https://sites.google.com/view/your-site/main-home"
                    className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm font-mono bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  {(loginConfig.websiteUrl.includes('your-site') ||
                    !loginConfig.websiteUrl.trim()) && (
                    <p className="mt-1.5 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1.5 leading-snug">
                      Replace this example URL with your actual Google Sites <strong>Home Page</strong> URL (a different page URL from your Login front-door page so it does not loop back).
                    </p>
                  )}
                </div>

                {/* Shareable Disappearing Front-Door Link */}
                <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900">
                      Hosted Front-Door Link (Login Disappears After Sign-In)
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyFrontDoor}
                        className="h-8 px-2.5 inline-flex items-center gap-1 text-xs font-medium text-blue-700 bg-white border border-blue-200 hover:bg-blue-50 rounded-md cursor-pointer"
                      >
                        {copiedFrontDoor ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy Link</span>
                          </>
                        )}
                      </button>
                      <a
                        href={frontDoorUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-8 px-2.5 inline-flex items-center gap-1 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                      >
                        <span>Open Door</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Share this link with clients instead of exposing the login inside your site. After signing in (and on every return visit), it immediately disappears and loads your Google Sites Home Page.
                  </p>
                  <div className="px-2.5 py-2 bg-white border border-blue-100 rounded-lg text-[11px] font-mono text-slate-700 break-all">
                    {frontDoorUrl}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="enterButtonLabel"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Post-Login Button Label
                  </label>
                  <input
                    id="enterButtonLabel"
                    type="text"
                    value={loginConfig.enterButtonLabel}
                    onChange={(e) =>
                      updateLoginField('enterButtonLabel', e.target.value)
                    }
                    className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                  <div>
                    <label
                      htmlFor="signUpHeading"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Sign-Up Headline
                    </label>
                    <input
                      id="signUpHeading"
                      type="text"
                      value={loginConfig.signUpHeading}
                      onChange={(e) => updateLoginField('signUpHeading', e.target.value)}
                      className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="signUpButtonLabel"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Sign-Up Button
                    </label>
                    <input
                      id="signUpButtonLabel"
                      type="text"
                      value={loginConfig.signUpButtonLabel}
                      onChange={(e) =>
                        updateLoginField('signUpButtonLabel', e.target.value)
                      }
                      className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="signUpSubtitle"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Sign-Up Description
                  </label>
                  <input
                    id="signUpSubtitle"
                    type="text"
                    value={loginConfig.signUpSubtitle}
                    onChange={(e) => updateLoginField('signUpSubtitle', e.target.value)}
                    className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                  <div>
                    <label
                      htmlFor="signInHeading"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Sign-In Headline
                    </label>
                    <input
                      id="signInHeading"
                      type="text"
                      value={loginConfig.signInHeading}
                      onChange={(e) => updateLoginField('signInHeading', e.target.value)}
                      className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="signInButtonLabel"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Sign-In Button
                    </label>
                    <input
                      id="signInButtonLabel"
                      type="text"
                      value={loginConfig.signInButtonLabel}
                      onChange={(e) =>
                        updateLoginField('signInButtonLabel', e.target.value)
                      }
                      className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="signInSubtitle"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Sign-In Description
                  </label>
                  <input
                    id="signInSubtitle"
                    type="text"
                    value={loginConfig.signInSubtitle}
                    onChange={(e) => updateLoginField('signInSubtitle', e.target.value)}
                    className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="footerNote"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Footer Note
                  </label>
                  <input
                    id="footerNote"
                    type="text"
                    value={loginConfig.footerNote}
                    onChange={(e) => updateLoginField('footerNote', e.target.value)}
                    className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="block text-xs font-medium text-slate-700 mb-2">
                      Card Surface
                    </span>
                    <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                      <button
                        type="button"
                        onClick={() => updateLoginField('theme', 'light')}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                          loginConfig.theme === 'light'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Light
                      </button>
                      <button
                        type="button"
                        onClick={() => updateLoginField('theme', 'dark')}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                          loginConfig.theme === 'dark'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Dark
                      </button>
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-slate-700 mb-2">
                      Accent Color
                    </span>
                    <div className="flex items-center gap-2">
                      {ACCENT_PRESETS.map((preset) => {
                        const selected = loginConfig.accentColor === preset.value;
                        return (
                          <button
                            key={preset.value}
                            type="button"
                            onClick={() =>
                              updateLoginField('accentColor', preset.value)
                            }
                            aria-label={`Select ${preset.label} accent color`}
                            title={preset.label}
                            className={`h-7 w-7 rounded-full border-2 transition-transform cursor-pointer ${
                              selected
                                ? 'border-slate-900 scale-110'
                                : 'border-transparent hover:scale-105'
                            }`}
                            style={{ backgroundColor: preset.value }}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>

                <label className="inline-flex items-start gap-2.5 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={loginConfig.openInNewTab}
                    onChange={(e) =>
                      updateLoginField('openInNewTab', e.target.checked)
                    }
                    className="h-4 w-4 mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600 shrink-0"
                  />
                  <span>
                    Open Home Page in a new tab (leave unchecked for standalone front-door use so the login page is completely replaced after sign-in)
                  </span>
                </label>
              </div>
            </section>
          )}

          {/* Right Column: Live Preview & HTML Code */}
          <section
            aria-label="Live preview and embed code"
            className="lg:col-span-7 min-w-0 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col min-h-[480px] sm:min-h-[640px]"
          >
            <div className="px-3 sm:px-6 min-h-14 py-2 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 sm:gap-3 bg-slate-50/70">
              <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                <button
                  type="button"
                  onClick={() => setPreviewTab('preview')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    previewTab === 'preview'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Live Preview</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('code')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    previewTab === 'code'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>HTML Code</span>
                </button>
              </div>

              {previewTab === 'preview' && (
                <div className="flex items-center gap-2">
                  {section === 'whatsapp' && (
                    <a
                      href={waDirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-8 px-2.5 sm:px-3 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Test in WhatsApp</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                  <div className="hidden sm:flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setPreviewDevice('desktop')}
                      aria-label="Desktop preview width"
                      className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                        previewDevice === 'desktop'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Monitor className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewDevice('mobile')}
                      aria-label="Mobile preview width"
                      className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                        previewDevice === 'mobile'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {previewTab === 'code' && (
                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline text-xs font-mono tabular-nums text-slate-500">
                    {activeLineCount} lines
                  </span>
                  <button
                    type="button"
                    onClick={handleDownloadHtml}
                    className="h-8 px-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download .html</span>
                  </button>
                </div>
              )}
            </div>

            {previewTab === 'preview' && (
              <div className="flex-1 bg-slate-100/80 p-2 sm:p-6 flex flex-col items-center justify-center gap-4">
                <div
                  className={`w-full transition-all duration-200 rounded-xl overflow-hidden border border-slate-200 bg-white shadow-sm ${
                    previewDevice === 'mobile' ? 'max-w-[390px]' : 'max-w-full'
                  }`}
                >
                  <iframe
                    title={
                      section === 'whatsapp'
                        ? 'Google Sites WhatsApp CTA Preview'
                        : 'Google Sites Sign Up and Login Preview'
                    }
                    srcDoc={activeHtml}
                    sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
                    className={`w-full border-0 block ${
                      section === 'whatsapp' ? 'h-[260px] sm:h-[360px]' : 'h-[500px] sm:h-[620px]'
                    }`}
                  />
                </div>
                {section === 'whatsapp' && (
                  <p className="text-xs text-slate-500 text-center max-w-md px-2">
                    Paste the HTML snippet into <strong>Insert &rarr; Embed &rarr; Embed code</strong> on your Google Sites Home page, or copy the direct <span className="font-mono">wa.me</span> link into a native Google Sites button.
                  </p>
                )}
              </div>
            )}

            {previewTab === 'code' && (
              <div className="flex-1 flex flex-col bg-slate-950 text-slate-100">
                <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-4 text-xs text-slate-400">
                  <span>
                    {section === 'whatsapp'
                      ? 'Self-contained WhatsApp CTA HTML for Google Sites Embed code'
                      : 'Self-contained HTML + CSS + Firebase Auth/Firestore snippet'}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-100 font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy HTML</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="flex-1 p-5 overflow-auto text-xs leading-relaxed font-mono text-slate-200">
                  <code>{activeHtml}</code>
                </pre>
              </div>
            )}
          </section>
        </main>
      )}
    </div>
  );
}
