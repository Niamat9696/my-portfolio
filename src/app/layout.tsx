import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { CursorGlow } from "@/components/layout/CursorGlow";
import { ClickEffects } from "@/components/layout/ClickEffects";
import { Footer } from "@/components/layout/Footer";
import { BackToTop } from "@/components/layout/BackToTop";
import { BackgroundEffects } from "@/components/layout/BackgroundEffects";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { getConfiguredSocialLinks, getNavigation, getPersonalInfo, getSkillGroups, getUiLabels } from "@/lib/content";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/constants/site";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

/** Screenshot of the hero section, shared as the social preview image. */
const OG_IMAGE = {
  url: "/og/home.jpg",
  width: 1200,
  height: 630,
  alt: "Niamat Ullah — Senior Full-Stack Developer portfolio",
  type: "image/jpeg",
};

export const metadata: Metadata = {
  // Relative URLs below (canonical, og:url, images) resolve against this,
  // including the GitHub Pages sub-path.
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: OG_IMAGE.url, alt: OG_IMAGE.alt }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const navigation = getNavigation();
  const socialLinks = getConfiguredSocialLinks();
  const uiLabels = getUiLabels();
  const personal = getPersonalInfo();
  const skillGroups = getSkillGroups();

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: personal.name,
    jobTitle: personal.title,
    ...(personal.location ? { address: personal.location } : {}),
    url: SITE_URL,
    sameAs: socialLinks.filter((link) => link.url && !link.url.startsWith("mailto:")).map((link) => link.url),
    knowsAbout: skillGroups.flatMap((group) => group.technologies),
    areaServed: "Worldwide",
  };

  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
      // The inline theme script may add `light` before React hydrates.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-100 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-white"
        >
          {uiLabels.skipToContentLabel}
        </a>
        <svg aria-hidden="true" focusable="false" width="0" height="0" className="absolute">
          {/* Shared logo gradient for icon strokes (see .icon-gradient). User-space
              units over lucide's 24×24 viewBox so straight lines render too. */}
          <defs>
            <linearGradient id="logo-gradient" gradientUnits="userSpaceOnUse" x1="2" y1="4" x2="22" y2="20">
              <stop offset="0%" style={{ stopColor: "var(--logo-stop-1)" }} />
              <stop offset="55%" style={{ stopColor: "var(--logo-stop-2)" }} />
              <stop offset="100%" style={{ stopColor: "var(--logo-stop-3)" }} />
            </linearGradient>
          </defs>
        </svg>
        <SmoothScroll />
        <BackgroundEffects />
        <Navbar navigation={navigation} socialLinks={socialLinks} uiLabels={uiLabels} />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
        <BackToTop label={uiLabels.backToTopLabel} />
        <CursorGlow />
        <ClickEffects />
      </body>
    </html>
  );
}
