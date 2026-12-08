"use client";
import { useEffect } from "react";

declare global { interface Window { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void } }

// Google Analytics 4. Loads only after the visitor taps Accept on the cookie banner,
// and only when a Measurement ID (looks like G-XXXXXXXXXX) is set in content/settings/contact.yml.
export default function Analytics({ id }: { id: string }) {
  useEffect(() => {
    if (!id) return;
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { (window.dataLayer as unknown[]).push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", id);
      const s = document.createElement("script");
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
      document.head.appendChild(s);
    };
    try { if (localStorage.getItem("cookie-consent") === "accepted") start(); } catch {}
    const onConsent = (e: Event) => { if ((e as CustomEvent).detail === "accepted") start(); };
    window.addEventListener("cookie-consent", onConsent);
    // Count taps on the buttons that matter for sales.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      const href = a?.getAttribute("href") || "";
      if (!window.gtag) return;
      if (href.includes("schedule-demo") || href.includes("calendly.com")) window.gtag("event", "demo_click", { link: href });
      else if (href.startsWith("tel:")) window.gtag("event", "phone_click", { link: href });
      else if (href.includes("wa.me")) window.gtag("event", "whatsapp_click", { link: href });
    };
    document.addEventListener("click", onClick);
    return () => { window.removeEventListener("cookie-consent", onConsent); document.removeEventListener("click", onClick); };
  }, [id]);
  return null;
}
