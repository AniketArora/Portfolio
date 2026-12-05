"use client";

import { setConsent, useConsent } from "../../lib/consent";

export default function CookieBanner() {
  const consent = useConsent();
  if (consent !== "unknown") {
    return null;
  }

  return (
    <div className="c-cookies">
      <div className="c-cookies__content">
        <h2 className="c-cookies__title">This site uses cookies</h2>
        <p>Analytics stay off until you accept.</p>
        {/* draft: needs Aniket review */}
        <p>I load Google Analytics, Vercel Analytics, and Speed Insights only if you accept.</p>
        <div className="c-cookies__actions">
          <button
            type="button"
            className="c-cookies-confirmed o-button-reset"
            onClick={() => setConsent("accepted")}
          >
            Accept
          </button>
          <button
            type="button"
            className="c-cookies-confirmed o-button-reset"
            onClick={() => setConsent("declined")}
          >
            Decline
          </button>
        </div>
      </div>
    </div>
  );
}
