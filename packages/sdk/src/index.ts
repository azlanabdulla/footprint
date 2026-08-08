import { generateId, getCookie, setCookie, removeCookie } from './utils';

const API_ENDPOINT = 'http://localhost:4000/api/v1/events'; // TODO: inject via config

class FootprintSDK {
  private siteId: string;
  private visitorId: string | null = null;
  private sessionId: string | null = null;
  private consentGranted: boolean = false;
  private endpoint: string;

  constructor() {
    const script = document.currentScript as HTMLScriptElement;
    const currentScriptUrl = new URL(script.src);
    this.siteId = script?.getAttribute('data-site-id') || (window as any).FOOTPRINT_SITE_ID;
    this.endpoint = script?.getAttribute('data-endpoint') || `${currentScriptUrl.origin}/api/v1/events`;
    
    if (!this.siteId) {
      console.warn('Footprint: No data-site-id found.');
    }

    this.init();
  }

  private init() {
    // Check consent state
    const consent = localStorage.getItem('footprint_consent');
    if (consent === 'granted') {
      this.consentGranted = true;
      this.initializeIds();
      this.setupAutoTracking();
    } else if (consent === null) {
      // Show consent banner
      this.showConsentBanner();
    }
  }

  private initializeIds() {
    let storedVisitorId = getCookie('footprint_visitor_id');
    if (!storedVisitorId) {
      storedVisitorId = generateId('fp_v');
      setCookie('footprint_visitor_id', storedVisitorId);
    }
    this.visitorId = storedVisitorId;

    // Session id can be managed in sessionStorage so it resets on tab close, 
    // or with a short-lived cookie. For simplicity, sessionStorage here.
    let storedSessionId = sessionStorage.getItem('footprint_session_id');
    if (!storedSessionId) {
      storedSessionId = generateId('fp_s');
      sessionStorage.setItem('footprint_session_id', storedSessionId);
    }
    this.sessionId = storedSessionId;
  }

  private showConsentBanner() {
    const banner = document.createElement('div');
    banner.id = 'footprint-consent-banner';
    banner.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: #111;
      color: #fff;
      padding: 20px;
      border-radius: 8px;
      z-index: 999999;
      font-family: sans-serif;
      box-shadow: 0 10px 25px rgba(0,0,0,0.2);
      max-width: 350px;
      border: 1px solid #333;
    `;

    banner.innerHTML = `
      <p style="margin:0 0 15px;font-size:14px;line-height:1.5;">We use analytics cookies to understand how visitors use this website.</p>
      <div style="display:flex;gap:10px;">
        <button id="fp-accept" style="background:#fff;color:#000;border:none;padding:8px 16px;border-radius:4px;cursor:pointer;font-weight:600;">Accept analytics</button>
        <button id="fp-reject" style="background:transparent;color:#888;border:1px solid #444;padding:8px 16px;border-radius:4px;cursor:pointer;">Reject</button>
      </div>
    `;

    document.body.appendChild(banner);

    document.getElementById('fp-accept')?.addEventListener('click', () => {
      localStorage.setItem('footprint_consent', 'granted');
      this.consentGranted = true;
      this.initializeIds();
      document.body.removeChild(banner);
      this.setupAutoTracking();
      this.track('page_view'); // Track initial page view after consent
    });

    document.getElementById('fp-reject')?.addEventListener('click', () => {
      localStorage.setItem('footprint_consent', 'denied');
      document.body.removeChild(banner);
    });
  }

  private setupAutoTracking() {
    // Track initial load
    this.track('page_view');

    // Intercept SPA routing
    const pushState = history.pushState;
    history.pushState = (...args) => {
      pushState.apply(history, args);
      this.track('page_view');
    };

    window.addEventListener('popstate', () => {
      this.track('page_view');
    });
  }

  public track(eventName: string, properties: Record<string, any> = {}) {
    if (!this.consentGranted || !this.siteId || !this.visitorId || !this.sessionId) return;

    const payload = {
      site_id: this.siteId,
      visitor_id: this.visitorId,
      session_id: this.sessionId,
      event: eventName,
      page: {
        url: window.location.pathname,
        title: document.title,
      },
      referrer: document.referrer,
      properties,
      timestamp: new Date().toISOString(),
    };

    if (navigator.sendBeacon) {
      navigator.sendBeacon(this.endpoint, JSON.stringify(payload));
    } else {
      fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true
      }).catch(() => {});
    }
  }
}

const footprint = new FootprintSDK();
(window as any).footprint = footprint;
