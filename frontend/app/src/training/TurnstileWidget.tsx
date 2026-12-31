'use client';

import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: Record<string, unknown>) => string;
      remove: (widgetId: string) => void;
    };
  }
}

export function TurnstileWidget({ siteKey, onSuccess, onError }: {
  siteKey: string;
  onSuccess: (token: string) => void;
  onError: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const success = useRef(onSuccess);
  const failure = useRef(onError);
  success.current = onSuccess;
  failure.current = onError;

  useEffect(() => {
    if (!siteKey || !host.current) return;
    let widgetId: string | undefined;
    let cancelled = false;
    const render = () => {
      if (cancelled || !host.current || !window.turnstile) return;
      widgetId = window.turnstile.render(host.current, {
        sitekey: siteKey,
        theme: 'dark',
        callback: (token: string) => success.current(token),
        'expired-callback': () => failure.current(),
        'error-callback': () => failure.current(),
      });
    };
    if (window.turnstile) render();
    else {
      const existing = document.querySelector<HTMLScriptElement>('script[data-aegis-turnstile]');
      const script = existing || document.createElement('script');
      if (!existing) {
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        script.dataset.aegisTurnstile = 'true';
        document.head.appendChild(script);
      }
      script.addEventListener('load', render);
      script.addEventListener('error', failure.current);
      return () => {
        cancelled = true;
        script.removeEventListener('load', render);
        script.removeEventListener('error', failure.current);
        if (widgetId && window.turnstile) window.turnstile.remove(widgetId);
      };
    }
    return () => {
      cancelled = true;
      if (widgetId && window.turnstile) window.turnstile.remove(widgetId);
    };
  }, [siteKey]);

  return <div className="captcha-box" ref={host} aria-label="Security verification" />;
}
