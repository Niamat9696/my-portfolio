"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { DownloadCvButton } from "@/components/ui/DownloadCvButton";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { toGmailComposeUrl } from "@/lib/email";
import { withBasePath } from "@/lib/base-path";
import { scrollToElement, setScrollLocked } from "@/lib/smooth-scroll";
import { useActiveSection } from "@/hooks/useActiveSection";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useScrolled } from "@/hooks/useScrolled";
import type { NavigationContent, SocialLink, UiLabels } from "@/types";
import Image from "next/image";

interface NavbarProps {
  navigation: NavigationContent;
  socialLinks: SocialLink[];
  uiLabels: UiLabels;
}

const menuVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.25, ease: "easeOut", staggerChildren: 0.05, delayChildren: 0.1 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

/** Page-load entrance: brand, links and actions rise in one after another. */
const barVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
};

const barItemVariants: Variants = {
  hidden: { opacity: 0, y: -10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.2, 0.8, 0.2, 1] } },
};

const noopMenuVariants: Variants = { hidden: { opacity: 1 }, visible: { opacity: 1 } };
const noopItemVariants: Variants = { hidden: { opacity: 1, y: 0 }, visible: { opacity: 1, y: 0 } };

/**
 * On the home page, scroll to the section ourselves. With a basePath (GitHub
 * Pages serves the site from `/my-portfolio/`), `<Link href="/#about">` resolves
 * to `/my-portfolio#about`, which Next.js treats as a different route than the
 * current `/my-portfolio/` — it updates the URL but never scrolls.
 * On other pages the Link navigates home and Next.js scrolls to the hash.
 */
function claimSectionClick(
  event: MouseEvent<HTMLAnchorElement>,
  hash: string,
  onHomePage: boolean,
): HTMLElement | null {
  if (!onHomePage || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return null;
  const target = document.getElementById(hash.replace("#", ""));
  if (!target) return null;

  event.preventDefault();
  window.history.pushState(null, "", hash);
  return target;
}

export function Navbar({ navigation, socialLinks, uiLabels }: NavbarProps) {
  const scrolled = useScrolled();
  const onHomePage = usePathname() === "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  /**
   * Section picked from the mobile menu. Scrolling waits until the menu has
   * closed: while it is open the page has no scrollbar, so its layout (and
   * every section's position) differs from the layout we scroll in.
   */
  const pendingSectionRef = useRef<HTMLElement | null>(null);
  const sectionIds = navigation.links.map((link) => link.href.replace("#", ""));
  const activeId = useActiveSection(sectionIds);
  const prefersReducedMotion = usePrefersReducedMotion();
  const menu = prefersReducedMotion ? noopMenuVariants : menuVariants;
  const item = prefersReducedMotion ? noopItemVariants : itemVariants;
  const bar = prefersReducedMotion ? noopMenuVariants : barVariants;
  const barItem = prefersReducedMotion ? noopItemVariants : barItemVariants;

  useEffect(() => {
    if (!menuOpen) return;

    const menuButton = menuButtonRef.current;
    const pendingSection = pendingSectionRef;
    document.body.style.overflow = "hidden";
    setScrollLocked(true);
    closeButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      setScrollLocked(false);
      window.removeEventListener("keydown", handleKeyDown);
      menuButton?.focus({ preventScroll: true });
      const target = pendingSection.current;
      pendingSection.current = null;
      // Eased by Lenis when it is running, otherwise by the CSS `scroll-behavior`
      // (instant under reduced motion). Both honour `scroll-margin-top`.
      if (target) scrollToElement(target);
    };
  }, [menuOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/*
        The scrolled background lives on its own layer: a backdrop-filter on the
        <header> itself would become the containing block for the fixed mobile
        menu, squeezing it into the 80px bar and leaving the rest see-through.
      */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 -z-10 transition-all duration-300 ${
          scrolled
            ? "border-b border-ink/8 bg-background/82 shadow-[0_12px_35px_-28px_rgba(0,0,0,0.9)] backdrop-blur-xl"
            : "border-b border-transparent bg-transparent"
        }`}
      />
      <motion.nav
        variants={bar}
        initial="hidden"
        animate="visible"
        className="mx-auto flex h-20 max-w-320 items-center justify-between px-5 sm:px-7 lg:px-8"
      >
        <motion.div variants={barItem}>
          <Link
            href="/"
            className="flex items-center font-mono text-lg font-semibold text-foreground transition-transform duration-200 hover:scale-[1.03]"
          >
            <BrandLogo brand={navigation.brand} className="h-9 w-auto sm:h-11" priority />
          </Link>
        </motion.div>

        <ul className="hidden items-center gap-8 md:flex">
          {navigation.links.map((link) => {
            const id = link.href.replace("#", "");
            const isActive = activeId === id;
            return (
              <motion.li key={link.href} variants={barItem}>
                <Link
                  href={`/${link.href}`}
                  onClick={(event) => {
                    const target = claimSectionClick(event, link.href, onHomePage);
                    if (target) scrollToElement(target);
                  }}
                  aria-current={isActive ? "true" : undefined}
                  className={`relative text-sm transition-colors duration-200 after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-linear-to-r after:from-violet after:via-primary after:to-accent after:transition-transform after:duration-200 hover:text-foreground hover:after:scale-x-100 ${
                    isActive ? "text-foreground" : "text-foreground-secondary"
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-indicator"
                      aria-hidden="true"
                      className="absolute -bottom-1 left-0 h-px w-full bg-gradient-logo-dot shadow-[0_0_10px_rgba(34,211,238,0.85)]"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 420, damping: 34 }
                      }
                    />
                  )}
                </Link>
              </motion.li>
            );
          })}
        </ul>

        <motion.div variants={barItem} className="hidden items-center gap-3 md:flex">
          <ThemeToggle lightLabel={uiLabels.lightThemeLabel} darkLabel={uiLabels.darkThemeLabel} />
          {socialLinks.map((link) =>
            link.url ? (
              <a
                key={link.platform}
                href={
                  link.url.startsWith("mailto:")
                    ? toGmailComposeUrl(link.url)
                    : link.url
                }
                target="_blank"
                rel="noopener noreferrer"
                aria-label={link.ariaLabel}
                className="text-foreground-secondary transition-all duration-200 hover:scale-105 hover:text-accent"
              >
                <SocialIcon icon={link.icon} className="h-5 w-5" />
              </a>
            ) : null,
          )}
          <DownloadCvButton
            label={navigation.downloadCvLabel}
            startedLabel={navigation.downloadCvStartedLabel}
            className="ml-1"
          />
        </motion.div>

        <div className="flex items-center gap-2 md:hidden">
          <motion.div variants={barItem}>
            <ThemeToggle
              lightLabel={uiLabels.lightThemeLabel}
              darkLabel={uiLabels.darkThemeLabel}
              className="h-11 w-11"
            />
          </motion.div>
          <motion.button
            variants={barItem}
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label={uiLabels.openMenuLabel}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="relative grid h-11 w-11 place-items-center rounded-xl border border-ink/10 text-foreground transition-all duration-200 hover:border-accent/40 hover:text-accent"
          >
            <Menu className="h-6 w-6" aria-hidden="true" />
          </motion.button>
        </div>
      </motion.nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            variants={menu}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="fixed inset-0 z-50 bg-background/98 backdrop-blur-xl md:hidden"
          >
            <motion.div
              variants={item}
              className="flex h-16 items-center justify-between px-4 sm:px-6"
            >
              <span className="font-mono text-lg font-semibold text-foreground">
                <BrandLogo brand={navigation.brand} className="h-10 w-auto" />
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={uiLabels.closeMenuLabel}
                className="grid h-11 w-11 place-items-center rounded-xl border border-ink/10 text-foreground transition-all duration-200 hover:border-accent/40 hover:text-accent"
              >
                <X className="h-6 w-6" aria-hidden="true" />
              </button>
            </motion.div>

            <ul className="flex flex-col gap-1 px-6 pt-8">
              {navigation.links.map((link) => (
                <motion.li key={link.href} variants={item}>
                  <Link
                    href={`/${link.href}`}
                    onClick={(event) => {
                      pendingSectionRef.current = claimSectionClick(event, link.href, onHomePage);
                      setMenuOpen(false);
                    }}
                    className="block border-b border-ink/7 py-4 text-xl font-medium text-foreground-secondary transition-colors duration-200 hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </motion.li>
              ))}
            </ul>

            <motion.div variants={item} className="px-6 pt-4">
              <DownloadCvButton
                label={navigation.downloadCvLabel}
                startedLabel={navigation.downloadCvStartedLabel}
                className="w-full"
                onClick={() => setMenuOpen(false)}
              />
            </motion.div>

            <motion.div variants={item} className="flex gap-4 px-6 pt-8">
              {socialLinks.map((link) =>
                link.url ? (
                  <a
                    key={link.platform}
                    href={
                      link.url.startsWith("mailto:")
                        ? toGmailComposeUrl(link.url)
                        : link.url
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.ariaLabel}
                    className="text-foreground-secondary transition-all duration-200 hover:scale-110 hover:text-accent"
                  >
                    <SocialIcon icon={link.icon} className="h-5 w-5" />
                  </a>
                ) : null,
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

const BRAND_ALT = "Niamat Ullah — Full-Stack Engineer";

/**
 * The logo's wordmark is white, so the light theme swaps in a copy with a navy
 * wordmark (`Logo-light.png` next to the configured brand image).
 */
function BrandLogo({ brand, className, priority = false }: { brand: string; className: string; priority?: boolean }) {
  const lightBrand = brand.replace(/(\.[a-z]+)$/i, "-light$1");
  return (
    <>
      <Image
        src={withBasePath(brand)}
        alt={BRAND_ALT}
        height={72}
        width={217}
        priority={priority}
        className={`${className} light:hidden`}
      />
      <Image
        src={withBasePath(lightBrand)}
        alt={BRAND_ALT}
        height={72}
        width={217}
        className={`${className} hidden light:block`}
      />
    </>
  );
}
