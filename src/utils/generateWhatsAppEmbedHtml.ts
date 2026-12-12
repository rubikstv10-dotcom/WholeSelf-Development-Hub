export type WhatsAppLayout = 'button_only' | 'card';
export type WhatsAppSurface = 'light' | 'dark' | 'transparent';
export type WhatsAppAlign = 'left' | 'center' | 'right';

export interface WhatsAppConfig {
  phoneNumber: string;
  draftMessage: string;
  buttonLabel: string;
  layout: WhatsAppLayout;
  heading: string;
  subtitle: string;
  buttonColor: string;
  surface: WhatsAppSurface;
  align: WhatsAppAlign;
}

export const DEFAULT_WHATSAPP_CONFIG: WhatsAppConfig = {
  phoneNumber: '',
  draftMessage: 'Hi, I want to learn more about this',
  buttonLabel: 'Chat on WhatsApp',
  layout: 'button_only',
  heading: 'Questions? Message us directly',
  subtitle: 'Start a WhatsApp chat with our team in one click.',
  buttonColor: '#16A34A',
  surface: 'transparent',
  align: 'center',
};

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function normalizeWhatsAppDigits(raw: string): string {
  return raw.replace(/\D+/g, '');
}

export function buildWhatsAppUrl(phoneNumber: string, draftMessage: string): string {
  const digits = normalizeWhatsAppDigits(phoneNumber);
  const encodedText = encodeURIComponent(draftMessage.trim());
  const base = digits ? `https://wa.me/${digits}` : 'https://wa.me/';
  return encodedText ? `${base}?text=${encodedText}` : base;
}

export function generateWhatsAppEmbedHtml(config: WhatsAppConfig): string {
  const safeButtonLabel = escapeHtml(config.buttonLabel.trim() || 'Chat on WhatsApp');
  const safeHeading = escapeHtml(config.heading.trim());
  const safeSubtitle = escapeHtml(config.subtitle.trim());
  const waUrl = buildWhatsAppUrl(config.phoneNumber, config.draftMessage);
  const safeWaUrl = escapeHtml(waUrl);

  const btnColor = /^#[0-9A-Fa-f]{6}$/.test(config.buttonColor)
    ? config.buttonColor
    : '#16A34A';

  const isDark = config.surface === 'dark';
  const bgPage =
    config.surface === 'transparent'
      ? 'transparent'
      : isDark
        ? '#0B1120'
        : '#F8FAFC';
  const bgCard = isDark ? '#111827' : '#FFFFFF';
  const borderCard = isDark ? '#1F2937' : '#E2E8F0';
  const textPrimary = isDark ? '#F8FAFC' : '#0F172A';
  const textMuted = isDark ? '#94A3B8' : '#475569';

  const justifyMap: Record<WhatsAppAlign, string> = {
    left: 'flex-start',
    center: 'center',
    right: 'flex-end',
  };
  const textAlignMap: Record<WhatsAppAlign, string> = {
    left: 'left',
    center: 'center',
    right: 'right',
  };

  const whatsappIconSvg = `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.77 14.01c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.94-4.36-.14-.19-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42.26-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.15.07.15.12.32.02.51-.1.19-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.29.77 1.27 1.65 2.05 1.13 1.01 2.09 1.32 2.38 1.47.29.15.46.12.63-.07.17-.19.73-.85.92-1.14.19-.29.39-.24.66-.15.27.1 1.7.8 1.99.95.29.15.48.22.55.34.07.12.07.7-.17 1.38z"/>
  </svg>`;

  const buttonMarkup = `<a class="wa-cta-btn" href="${safeWaUrl}" target="_blank" rel="noopener noreferrer">
    ${whatsappIconSvg}
    <span>${safeButtonLabel}</span>
  </a>`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${safeButtonLabel}</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      background: ${bgPage};
      font-family: 'Plus Jakarta Sans', 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .wa-wrap {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: ${justifyMap[config.align]};
      padding: 12px;
    }
    .wa-card {
      width: 100%;
      max-width: 460px;
      background: ${bgCard};
      border: 1px solid ${borderCard};
      border-radius: 14px;
      padding: 20px 18px;
      text-align: ${textAlignMap[config.align]};
      box-shadow: 0 8px 24px -12px rgba(15, 23, 42, 0.12);
    }
    .wa-heading {
      margin: 0 0 8px 0;
      font-size: 19px;
      font-weight: 700;
      line-height: 1.3;
      color: ${textPrimary};
    }
    .wa-sub {
      margin: 0 0 16px 0;
      font-size: 14px;
      line-height: 1.5;
      color: ${textMuted};
    }
    .wa-cta-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      min-height: 46px;
      max-width: 100%;
      padding: 12px 22px;
      border-radius: 10px;
      background: ${btnColor};
      color: #FFFFFF;
      font-family: inherit;
      font-size: 15px;
      font-weight: 600;
      text-decoration: none;
      white-space: nowrap;
      box-shadow: 0 4px 14px rgba(15, 23, 42, 0.14);
      transition: transform 150ms ease, opacity 150ms ease, box-shadow 150ms ease;
    }
    @media (max-width: 480px) {
      .wa-wrap {
        padding: 8px;
      }
      .wa-cta-btn {
        width: 100%;
      }
    }
    .wa-cta-btn:hover {
      opacity: 0.94;
      transform: translateY(-1px);
      box-shadow: 0 8px 20px rgba(15, 23, 42, 0.18);
    }
    .wa-cta-btn:active {
      transform: translateY(0);
    }
  </style>
</head>
<body>
  <div class="wa-wrap">
    ${
      config.layout === 'card'
        ? `<div class="wa-card">
      ${safeHeading ? `<h2 class="wa-heading">${safeHeading}</h2>` : ''}
      ${safeSubtitle ? `<p class="wa-sub">${safeSubtitle}</p>` : ''}
      ${buttonMarkup}
    </div>`
        : buttonMarkup
    }
  </div>
</body>
</html>`;
}
