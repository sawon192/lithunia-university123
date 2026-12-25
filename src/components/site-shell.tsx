"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, ArrowUpRight, Heart, MapPin, Menu, MessageCircle, Search, ShieldCheck } from "lucide-react";
import { BrandLogo } from "./brand-logo";
import { useEffect, useState } from "react";
import { VERIFIED_ON } from "@/lib/research";

const STORAGE_KEY = "go-abroad-bd-shortlist";
const CHANGE_EVENT = "go-abroad-bd-shortlist-updated";

function getSavedCount() {
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((item) => typeof item === "string").length : 0;
  } catch {
    return 0;
  }
}

/** Bangladesh office WhatsApp (wa.me) — the site's main contact number. */
export const WA_BANGLADESH = "8801714640238";
/** Pakistan-page WhatsApp number supplied by the owner (+370 626 16992). */
export const WA_PAKISTAN = "37062616992";

/** Sticky WhatsApp button: round icon on mobile, labelled pill on desktop.
 *  Pakistan pages use the Pakistan number; everywhere else the Bangladesh office number. */
function WhatsAppFloat({ isPakistan }: { isPakistan: boolean }) {
  const number = isPakistan ? WA_PAKISTAN : WA_BANGLADESH;
  return (
    <a
      className="wa-float"
      href={`https://wa.me/${number}`}
      target="_blank"
      rel="noreferrer"
      aria-label={isPakistan ? "Message us on WhatsApp about Pakistan admissions" : "Message the Bangladesh office on WhatsApp"}
    >
      <MessageCircle size={22} strokeWidth={1.9} aria-hidden="true" />
      <span className="wa-label">WhatsApp us</span>
    </a>
  );
}

/** "Back to top" — appears only after scrolling about three screens; stacked
 *  above the WhatsApp button so the two never overlap. */
function BackToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 3);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (!visible) return null;
  return (
    <button
      type="button"
      className="btt-button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
    >
      <ArrowUp size={17} strokeWidth={2.1} aria-hidden="true" />
      <span>Back to top</span>
    </button>
  );
}

type NavLink = { href: string; label: string; flag?: string; className?: string };

export function SiteHeader({ savedCount: initialCount = 0 }: { savedCount?: number }) {
  const [savedCount, setSavedCount] = useState(initialCount);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const pathname = usePathname() ?? "/";
  const isPakistan = pathname.startsWith("/pakistan");
  const isGermany = pathname.startsWith("/germany");
  const homeTop = !scrolled && pathname === "/";
  // Single source for both nav copies (desktop + mobile render this same list).
  const navLinks: NavLink[] = isGermany
    ? [
        { href: "/germany", label: "Germany overview", flag: "flag-de" },
        { href: "/germany#universities", label: "Institutions" },
        { href: "/germany/programmes", label: "Programmes" },
        { href: "/germany/deadlines", label: "Deadlines" },
        { href: "/germany/fees", label: "Fees" },
        { href: "/germany/eligibility", label: "Eligibility" },
        { href: "/germany/methodology", label: "Our method" },
      ]
    : [
        { href: "/", label: "Overview" },
        { href: "/#universities", label: "Universities" },
        { href: "/#colleges", label: "Colleges" },
        { href: "/pakistan", label: "Pakistan admission guide", flag: "flag-pk", className: "nav-pakistan" },
        { href: "/germany", label: "Germany 2027/28", flag: "flag-de", className: "nav-germany" },
        { href: "/methodology", label: "Our method" },
        { href: "/eligibility", label: "Eligibility" },
        { href: "/apply", label: "Apply" },
      ];
  // Desktop shows five primary links; the full list above renders in the
  // mobile menu. Both derive from this one component (single source).
  const primaryNavLinks: NavLink[] = isGermany
    ? [
        { href: "/germany#universities", label: "Institutions" },
        { href: "/germany/programmes", label: "Programmes" },
        { href: "/germany/deadlines", label: "Deadlines" },
        { href: "/germany/eligibility", label: "Eligibility" },
        { href: "/", label: "Lithuania 2027", flag: "flag-lt" },
      ]
    : [
        { href: "/#universities", label: "Universities", flag: "flag-lt" },
        { href: "/eligibility", label: "Eligibility" },
        { href: "/diploma", label: "Diploma" },
        { href: "/germany", label: "Germany", flag: "flag-de" },
        { href: "/pakistan", label: "Pakistan", flag: "flag-pk" },
      ];

  useEffect(() => {
    const sync = () => setSavedCount(getSavedCount());
    sync();
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return (
    <>
      <div className="utility-bar">
        <div className="container utility-inner">
          <span className="utility-left">
            <span className="switch-label">I&rsquo;m from:</span>
            <span className="country-switch" aria-label="Country section">
              <Link href="/" className={`country-chip${isPakistan ? "" : " country-chip-active"}`} aria-current={isPakistan ? undefined : "page"}><span className="flag flag-bd" aria-hidden="true" />BD</Link>
              <Link href="/pakistan" className={`country-chip${isPakistan ? " country-chip-active" : ""}`} aria-current={isPakistan ? "page" : undefined}><span className="flag flag-pk" aria-hidden="true" />PK</Link>
            </span>
            <span className="utility-dot" />
            <span className="switch-label">Destination:</span>
            <span className="destination-switch" aria-label="Destination section">
              <Link href="/" className={`destination-chip${isGermany ? "" : " destination-chip-active"}`} aria-current={isGermany ? undefined : "page"}><span className="flag flag-lt" aria-hidden="true" />Lithuania 2027</Link>
              <Link href="/germany" className={`destination-chip${isGermany ? " destination-chip-active" : ""}`} aria-current={isGermany ? "page" : undefined}><span className="flag flag-de" aria-hidden="true" />Germany 2027/28</Link>
            </span>
            <span className="utility-dot" />
            <span className="utility-tagline">{isGermany
              ? "Germany 2027/28 — source-led intelligence for Bangladesh"
              : isPakistan
                ? "Pakistan admission guide — source-led intelligence"
                : "Source-led admission intelligence for Bangladesh"}</span>
          </span>
          <span className="utility-date"><ShieldCheck size={13} strokeWidth={1.8} /> Last researched {VERIFIED_ON}</span>
        </div>
      </div>
      <header className={`site-header${scrolled ? " is-scrolled" : ""}${homeTop ? " is-home-top" : ""}`}>
        <div className="container header-inner">
          <Link href="/" className="brand" aria-label="Go Abroad BD home">
            <span className="brand-mark brand-mark-logo"><BrandLogo size={48} /></span>
            <span className="brand-copy"><strong>GO ABROAD <em>BD</em></strong><small>YOUR JOURNEY. OUR GUIDANCE.</small></span>
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {primaryNavLinks.map((link) => (
              <Link key={`${link.href}-${link.label}`} href={link.href} className={link.className}>
                {link.flag ? <span className={`flag ${link.flag}`} aria-hidden="true" /> : null} {link.label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <Link href="/#universities" className="header-search-link" aria-label="Search institutions"><Search size={19} strokeWidth={1.9} /></Link>
            <Link href="/apply?intent=counselling" className="header-cta">Free consultation</Link>
            <Link href="/shortlist" className="shortlist-link"><Heart size={17} strokeWidth={1.85} /><span>Shortlist</span><span className="shortlist-count">{savedCount}</span></Link>
            <details className="mobile-menu">
              <summary aria-label="Open navigation"><Menu size={22} /></summary>
              <nav aria-label="Mobile navigation">
                {navLinks.map((link) => (
                  <Link key={`${link.href}-${link.label}`} href={link.href} className={link.className}>
                    {link.flag ? <span className={`flag ${link.flag}`} aria-hidden="true" /> : null} {link.label}
                  </Link>
                ))}
                {isGermany && <Link href="/"><span className="flag flag-lt" aria-hidden="true" /> Lithuania 2027</Link>}
                <Link href="/apply?intent=counselling">Free consultation</Link>
                <Link href="/shortlist">Shortlist ({savedCount})</Link>
              </nav>
            </details>
          </div>
        </div>
      </header>
      <WhatsAppFloat isPakistan={isPakistan} />
      <BackToTop />
    </>
  );
}

export function SiteFooter() {
  const pathname = usePathname() ?? "";
  const isGermany = pathname.startsWith("/germany");
  const isPakistan = pathname.startsWith("/pakistan");
  return (
    <footer className="site-footer">
      {isGermany && (
        <div className="de-footer-note">
          <div className="container">
            <strong><span className="flag flag-de" aria-hidden="true" /> Germany 2027/28</strong> — Verified 2026-11-17 · Re-verify Winter 2027/28 dates when universities
            publish them (March–June 2027). Analyst assessment — no admission guarantee.
          </div>
        </div>
      )}
      <div className="container footer-top">
        <div>
          <div className="footer-brand"><span className="footer-brand-icon footer-brand-logo"><BrandLogo size={34} /></span><span>GO ABROAD BD</span></div>
          <p>Clearer decisions start with better sources.<br />Independent admission research for students applying from Bangladesh.</p>
        </div>
        <div className="footer-links"><span>EXPLORE</span><Link href="/#universities"><span className="flag flag-lt" aria-hidden="true" />University research</Link><Link href="/#colleges"><span className="flag flag-lt" aria-hidden="true" />Other institutions</Link><Link href="/germany"><span className="flag flag-de" aria-hidden="true" />Germany 2027/28</Link><Link href="/pakistan"><span className="flag flag-pk" aria-hidden="true" />Pakistan admission guide</Link><Link href="/eligibility">Eligibility check</Link><Link href="/shortlist">Your shortlist</Link><Link href="/apply">Apply for September 2027</Link></div>
        <div className="footer-links"><span>INFORMATION</span><Link href="/methodology">How we verify</Link><Link href="/credits">Photo credits</Link><Link href="/privacy">Privacy notice</Link><a href="https://studyin.lt/" target="_blank" rel="noreferrer">Study in Lithuania <ArrowUpRight size={14} /></a><a href="https://www.omptest.org/" target="_blank" rel="noreferrer">Official OMPT site <ArrowUpRight size={14} /></a></div>
        <div className="footer-contact"><span>HAVE A QUESTION?</span><p>Speak with the Go Abroad BD team about your next steps.</p><a href={isPakistan ? `https://wa.me/${WA_PAKISTAN}` : `https://wa.me/${WA_BANGLADESH}`} target="_blank" rel="noreferrer"><MapPin size={15} /> {isPakistan ? <>WhatsApp +370 626 16992</> : <>Bangladesh <span className="footer-contact-divider">/</span> WhatsApp +880 1714 640238</>} <ArrowUpRight size={15} /></a></div>
      </div>
      <div className="container"><p className="footer-signoff">YOUR JOURNEY. OUR GUIDANCE.</p></div>
      <div className="container footer-bottom"><span>© {new Date().getFullYear()} Go Abroad BD · Research desk</span><span>Policies change. Always confirm with the institution before payment.</span><span>Photo: <a href="https://commons.wikimedia.org/wiki/File:The_Grand_Courtyard_of_Vilnius_University.Lithuania.jpg" target="_blank" rel="noreferrer">Wikimedia Commons</a></span></div>
    </footer>
  );
}
