import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

/** The portal keeps its dark look. Every other page uses the light site look. index.html sets the same class before React loads. */
export function SiteTheme() {
  const { pathname } = useLocation();
  const isPortal = /^\/(portal|player-portal)(\/|$)/.test(pathname);

  useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", isPortal);
    document.documentElement.classList.toggle("site", !isPortal);
  }, [isPortal]);

  return null;
}
