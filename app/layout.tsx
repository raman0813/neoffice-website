import type { Metadata } from "next";
import "@fontsource-variable/inter/wght.css";
import "./fa-lite.css";
import "./globals.css";
import Header from "@/components/Header";
import Footer, { PreFooter } from "@/components/Footer";
import Analytics from "@/components/Analytics";
import StickyDemo from "@/components/StickyDemo";
import CookieBanner from "@/components/CookieBanner";
import { site } from "@/lib/content";

export const metadata: Metadata = {
  metadataBase: new URL("https://neoffice.ai"),
  title: { default: "NeOffice | The Workplace OS", template: "%s" },
  openGraph: { siteName: "NeOffice", locale: "en_GB", type: "website" },
  icons: { icon: "/wp-content/uploads/2022/03/cropped-Group-6114-270x270.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const s = site();
  return (
    <html lang="en-GB">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org", "@type": "Organization", name: "NeOffice", url: "https://neoffice.ai/",
          logo: "https://neoffice.ai/wp-content/uploads/2022/01/logo.png",
          description: "NeOffice is the workplace OS: employee transport, on-call booking, a cafe management app, seats, visitors and parking on one platform.",
        }) }} />
        <a className="skip" href="#main">Skip to content</a>
        <Header site={s} />
        <main id="main">{children}</main>
        <PreFooter site={s} />
        <Footer site={s} />
        {s.whatsapp ? (
          <a className="whatsapp-float" href={`https://wa.me/${s.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp">
            <i className="fab fa-whatsapp" />
          </a>
        ) : null}
        {s.analyticsId ? <Analytics id={s.analyticsId} /> : null}
        <StickyDemo href={s.demoUrl} />
        <CookieBanner title={s.cookie.title} text={s.cookie.text} />
      </body>
    </html>
  );
}
