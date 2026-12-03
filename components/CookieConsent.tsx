'use client';

import { useState, useEffect } from 'react';

export default function CookieConsent({ enabled }: { enabled: boolean }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const consent = localStorage.getItem('ecom_cookie_consent');
    if (!consent) {
      setShow(true);
    }
  }, [enabled]);

  if (!show) return null;

  const handleAccept = () => {
    localStorage.setItem('ecom_cookie_consent', 'accepted');
    setShow(false);
  };

  const handleDecline = () => {
    localStorage.setItem('ecom_cookie_consent', 'declined');
    setShow(false);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-2xl p-4 sm:p-5">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-sm text-gray-600 text-center sm:text-left leading-relaxed">
          We use cookies to improve your shopping experience, analyze site traffic, and personalize Facebook ad tracking.
        </p>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={handleDecline}
            className="px-4 py-2 text-xs font-medium text-gray-600 hover:text-gray-900 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
          >
            Decline
          </button>
          <button
            onClick={handleAccept}
            className="px-5 py-2 text-xs font-semibold text-white bg-primary-600 hover:bg-primary-700 rounded-lg shadow-sm transition"
          >
            Accept Cookies
          </button>
        </div>
      </div>
    </div>
  );
}
