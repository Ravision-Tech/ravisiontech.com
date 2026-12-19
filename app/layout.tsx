import type { Metadata } from "next";
import { JetBrains_Mono, Montserrat } from "next/font/google";
import { ThemeProvider } from "next-themes";

import "./globals.css";
import "@aejkatappaja/phantom-ui/ssr.css";

import { GoogleAnalytics } from "@next/third-parties/google";

import Footer from "@/components/footer/footer";
import Navbar from "@/components/navbar";
import ScrollToTop from "@/components/scroll-to-top";
import { Branding } from "@/lib/branding";
import { DomainURL } from "@/lib/links";
import { SiteDescription, SiteTitle, StructuredData } from "@/lib/seo";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-Montserrat",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(DomainURL),
  title: SiteTitle,
  description: SiteDescription,
  openGraph: {
    type: "website",
    url: DomainURL,
    siteName: Branding.Name,
    title: SiteTitle,
  },
  twitter: {
    card: "summary_large_image",
    title: SiteTitle,
  },
};

const RootLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <html lang="en" suppressHydrationWarning className={`${montserrat.variable} ${jetbrainsMono.variable}`}>
      <head>
        <meta name="apple-mobile-web-app-title" content="RavisionTech" />
        <link rel="preconnect" href="https://www.google.com" />
        <link rel="preconnect" href="https://www.gstatic.com" crossOrigin="" />
      </head>
      <body className="overflow-x-clip bg-surface-body">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(StructuredData).replace(/</g, "\\u003c"),
          }}
        />

        <ThemeProvider attribute="class" defaultTheme="dark">
          <div className="flex min-h-screen flex-col overflow-x-clip bg-background text-foreground">
            <div
              aria-hidden
              className="pointer-events-none fixed inset-0 z-0 bg-[linear-gradient(var(--grid-line)_1px,transparent_1px),linear-gradient(90deg,var(--grid-line)_1px,transparent_1px)] [background-size:64px_64px] bg-center"
            />
            <a
              href="#main-content"
              className="fixed top-3 left-6 z-[101] -translate-y-20 rounded-lg bg-primary px-5 py-2.5 text-[0.88rem] font-bold text-primary-foreground focus:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight"
            >
              Skip to content
            </a>
            <Navbar />
            <main id="main-content" className="flex flex-col">
              {children}
            </main>
            <Footer />
            <ScrollToTop />
          </div>
        </ThemeProvider>
      </body>
      <GoogleAnalytics gaId="G-LMLYM4Y2FS" />
    </html>
  );
};

export default RootLayout;
