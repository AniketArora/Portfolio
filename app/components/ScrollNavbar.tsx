"use client";

import { useEffect } from "react";

export default function ScrollNavbar() {
  useEffect(() => {
    let lastScrollTop = 0;
    const header = document.querySelector(".c-header");
    const nav = document.querySelector(".c-header__nav");
    if (!header || !nav) {
      return;
    }

    const handleScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      header.classList.toggle("c-header--solid", scrollTop > 8);
      const desktop = window.matchMedia("(min-width: 992px)").matches;
      if (desktop && scrollTop > 0 && scrollTop >= lastScrollTop) {
        nav.classList.remove("c-show-navbar");
        nav.classList.add("c-hide-navbar");
      } else if (desktop) {
        nav.classList.remove("c-hide-navbar");
        nav.classList.add("c-show-navbar");
      }
      lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
    };

    handleScroll();
    document.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      document.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return null;
}
