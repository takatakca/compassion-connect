// CAPTCHA gate. Renders Cloudflare Turnstile if VITE_TURNSTILE_SITE_KEY is set,
// otherwise renders nothing and returns an empty token (server accepts in dev).
import { useEffect, useRef } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: { sitekey: string; callback: (token: string) => void; "error-callback"?: () => void }) => string;
      reset: (id?: string) => void;
    };
    onloadTurnstileCallback?: () => void;
  }
}

export function CaptchaGate({ onToken }: { onToken: (token: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;

  useEffect(() => {
    if (!siteKey || !ref.current) return;
    let widgetId: string | undefined;

    function render() {
      if (!window.turnstile || !ref.current) return;
      widgetId = window.turnstile.render(ref.current, {
        sitekey: siteKey!,
        callback: (token: string) => onToken(token),
        "error-callback": () => onToken(""),
      });
    }

    if (window.turnstile) {
      render();
    } else if (!document.querySelector('script[src*="challenges.cloudflare.com/turnstile"]')) {
      const s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
      s.async = true;
      s.defer = true;
      s.onload = () => render();
      document.head.appendChild(s);
    } else {
      const i = setInterval(() => {
        if (window.turnstile) { clearInterval(i); render(); }
      }, 200);
      return () => clearInterval(i);
    }
    return () => {
      if (widgetId && window.turnstile) window.turnstile.reset(widgetId);
    };
  }, [siteKey, onToken]);

  if (!siteKey) return null;
  return <div ref={ref} className="my-2" />;
}
