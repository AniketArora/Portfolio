"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { useEffect, useState } from "react";
import { actions, nav, site } from "../../content/site";
import { reopenConsent, setConsent, useConsent } from "../../lib/consent";
import { Button } from "../ui/button";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const consent = useConsent();
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<string>("");

  useEffect(() => {
    document.body.classList.toggle("has-cookie", consent === "unknown");
  }, [consent]);

  useEffect(() => {
    const sections = nav.map((item) => document.getElementById(item.id)).filter((node): node is HTMLElement => node !== null);
    if (sections.length === 0) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) {
          setCurrent(visible.target.id);
        }
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: [0.1, 0.4] }
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <a className="sr-only" href="#main">
        {actions.skipToContent}
      </a>
      <header className="topbar">
        <div className="wrap">
          <Link className="brand" href="/">
            {site.name}
          </Link>
          <nav className="topnav" aria-label="Sections">
            {nav.map((item) => (
              <a key={item.id} href={item.href} aria-current={current === item.id ? "true" : undefined}>
                {item.label}
              </a>
            ))}
          </nav>
          <Button variant="outline" asChild>
            <a href={site.resumeHref}>{actions.resume}</a>
          </Button>
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger className="menu-btn" aria-label={actions.openMenu}>
              <span />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="scrim" />
              <Dialog.Content className="sheet" aria-label="Menu">
                <Dialog.Title className="sr-only">Menu</Dialog.Title>
                <div className="handle" />
                <nav>
                  {nav.map((item) => (
                    <Dialog.Close asChild key={item.id}>
                      <a href={item.href} aria-current={current === item.id ? "true" : undefined}>
                        {item.label}
                      </a>
                    </Dialog.Close>
                  ))}
                </nav>
                <div className="sheet-foot">
                  <Button variant="outline" size="lg" asChild>
                    <a href={site.resumeHref}>{actions.resume}</a>
                  </Button>
                  <Button variant="ghost" size="lg" asChild>
                    <a className="ext" href="https://github.com/AniketArora">
                      GitHub
                    </a>
                  </Button>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </header>
      {children}
      <footer>
        <div className="wrap">
          <span>{site.copyright}</span>
          <span>
            Updated <span className="mono">{site.updated}</span>
          </span>
          <Button variant="ghost" size="sm" type="button" onClick={reopenConsent}>
            {actions.cookieSettings}
          </Button>
        </div>
      </footer>
      {consent === "unknown" ? (
        <div className="cookie" role="region" aria-label="Analytics consent">
          <div className="wrap">
            <p>
              {actions.cookieCopy} TODO(aniket): Replace this sentence with the consent wording you want.
            </p>
            <div className="btns">
              <Button variant="outline" type="button" onClick={() => setConsent("reject")}>
                {actions.cookieReject}
              </Button>
              <Button variant="outline" type="button" onClick={() => setConsent("accept")}>
                {actions.cookieAccept}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
