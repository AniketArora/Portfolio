"use client";

import { useRef } from "react";
import { setConsent, useConsent } from "../../lib/consent";

function CookieIcon() {
  return (
    <svg
      className="c-consent__icon"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    >
      <path d="M13 2.1a10 10 0 1 0 8.9 10A5 5 0 0 1 17 8a5 5 0 0 1-4-5.9Z" />
      <path
        strokeLinecap="round"
        strokeWidth="3"
        d="M8 9h.01M14 15h.01M8 16h.01"
      />
    </svg>
  );
}

export default function CookieBanner() {
  const consent = useConsent();
  const dialog = useRef<HTMLDialogElement>(null);

  function choose(choice: "accepted" | "declined") {
    dialog.current?.close();
    setConsent(choice);
  }

  const actions = consent !== "blocked" && (
    <div className="c-consent__actions">
      {consent !== "accepted" && (
        <button type="button" onClick={() => choose("accepted")}>
          Accept
        </button>
      )}
      {consent !== "declined" && (
        <button type="button" onClick={() => choose("declined")}>
          {consent === "unknown" ? "Decline" : "Withdraw consent"}
        </button>
      )}
    </div>
  );

  return (
    <div className="c-consent">
      {consent === "unknown" && (
        <section className="c-cookies" aria-labelledby="cookie-title">
          <div className="c-consent__intro">
            <h2 id="cookie-title">
              <CookieIcon />
              Allow analytics?
            </h2>
            <p>
              I use Google Analytics, Vercel Analytics and Speed Insights to
              understand visits and site performance. They stay off until you
              accept.{" "}
              <button
                type="button"
                className="c-consent__link"
                aria-haspopup="dialog"
                onClick={() => dialog.current?.showModal()}
              >
                Cookie settings
              </button>
            </p>
          </div>
          {actions}
        </section>
      )}
      <div className="c-privacy-footer">
        <button
          type="button"
          className="c-consent__link"
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M4 8h6m4 0h6M4 16h10m4 0h2" />
            <circle cx="12" cy="8" r="2" />
            <circle cx="16" cy="16" r="2" />
          </svg>
          Privacy and cookie settings
        </button>
      </div>
      <dialog
        className="c-privacy"
        ref={dialog}
        aria-labelledby="privacy-title"
      >
        <header>
          <h2 id="privacy-title">
            <CookieIcon />
            Privacy and cookies
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="m6 6 12 12M6 18 18 6" />
            </svg>
          </button>
        </header>
        <p className="c-consent__status">
          {consent === "blocked"
            ? "Analytics are off because your browser sends Global Privacy Control or Do Not Track. This overrides any saved choice."
            : consent === "accepted"
              ? "Analytics are on."
              : "Analytics are off."}
        </p>
        <h3>What I measure</h3>
        <p>
          With your permission, I use Google Analytics and Vercel Analytics to
          measure visits and page views. Vercel Speed Insights measures page
          performance. These services receive page URLs and browser information.
        </p>
        <h3>What your browser stores</h3>
        <p>
          Google uses _ga and _ga_Y6R2ZEYDZ9 cookies to recognise visits for up
          to two years. Other sites on aniketarora.be may share the _ga cookie.
          This choice applies only to this portfolio.
        </p>
        <p>
          Your choice stays in this browser’s local storage until you change it
          or clear site data. Withdrawal removes the portfolio’s Google cookies
          and reloads the page. It does not erase previously collected data.
        </p>
        <p>
          For privacy questions, email{" "}
          <a href="mailto:arora.aniket@hotmail.com">arora.aniket@hotmail.com</a>
          .
        </p>
        {actions}
      </dialog>
    </div>
  );
}
