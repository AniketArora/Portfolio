"use client";

import { useRef } from "react";
import { setConsent, useConsent } from "../../lib/consent";

export default function CookieBanner() {
  const consent = useConsent();
  const dialog = useRef<HTMLDialogElement>(null);

  function choose(choice: "accepted" | "declined") {
    dialog.current?.close();
    setConsent(choice);
  }

  const actions = (
    <div className="c-cookies__actions">
      {consent !== "blocked" && consent !== "accepted" && (
        <button type="button" className="o-button-reset c-cookies-confirmed" onClick={() => choose("accepted")}>
          Accept
        </button>
      )}
      {consent !== "declined" && (
        <button type="button" className="o-button-reset c-cookies-confirmed" onClick={() => choose("declined")}>
          {consent === "unknown" ? "Decline" : "Withdraw consent"}
        </button>
      )}
    </div>
  );

  return (
    <>
      {consent === "unknown" && (
        <div className="c-cookies">
          <div className="c-cookies__content">
            <h2 className="c-cookies__title">This site uses cookies</h2>
            <p>Google Analytics, Vercel Analytics and Speed Insights stay off until you accept.</p>
            <button type="button" className="o-button-reset c-privacy-link" onClick={() => dialog.current?.showModal()}>
              Privacy and cookie settings
            </button>
            {actions}
          </div>
        </div>
      )}
      <div className="c-privacy-footer">
        <button type="button" className="o-button-reset c-privacy-link" onClick={() => dialog.current?.showModal()}>
          Privacy and cookie settings
        </button>
      </div>
      <dialog className="c-privacy" ref={dialog} aria-labelledby="privacy-title">
        <h2 id="privacy-title" className="c-cookies__title">Privacy and cookies</h2>
        <p>With your permission, I use Google Analytics and Vercel Analytics to measure visits and page views. Vercel Speed Insights measures page performance. These services receive page URLs and browser information.</p>
        <p>Google uses _ga and _ga_Y6R2ZEYDZ9 cookies to recognise visits for up to two years. Other sites on aniketarora.be may share the _ga cookie. This choice applies only to this portfolio.</p>
        <p>Your choice stays in this browser’s local storage until you change it or clear site data. Withdrawal removes the portfolio’s Google cookies and reloads the page. It does not erase previously collected data.</p>
        <p>For privacy questions, email <a href="mailto:arora.aniket@hotmail.com">arora.aniket@hotmail.com</a>.</p>
        <p>{consent === "blocked"
          ? "Analytics are off because your browser sends Global Privacy Control or Do Not Track. This overrides any saved choice."
          : consent === "accepted" ? "Analytics are on." : "Analytics are off."}</p>
        {actions}
        <button type="button" className="o-button-reset c-privacy-link" onClick={() => dialog.current?.close()}>
          Close
        </button>
      </dialog>
    </>
  );
}
