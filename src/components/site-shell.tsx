"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Heart, MapPin, Menu, ShieldCheck } from "lucide-react";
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

export function SiteHeader({ savedCount: initialCount = 0 }: { savedCount?: number }) {
  const [savedCount, setSavedCount] = useState(initialCount);
  const pathname = usePathname() ?? "/";
  const isPakistan = pathname.startsWith("/pakistan");
  const isGermany = pathname.startsWith("/germany");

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
            <span className="country-switch" aria-label="Country section">
              <Link href="/" className={`country-chip${isPakistan ? "" : " country-chip-active"}`} aria-current={isPakistan ? undefined : "page"}><span className="flag flag-bd" aria-hidden="true" />BD</Link>
              <Link href="/pakistan" className={`country-chip${isPakistan ? " country-chip-active" : ""}`} aria-current={isPakistan ? "page" : undefined}><span className="flag flag-pk" aria-hidden="true" />PK</Link>
            </span>
            <span className="utility-dot" />
            <span className="destination-switch" aria-label="Destination section">
              <Link href="/" className={`destination-chip${isGermany ? "" : " destination-chip-active"}`} aria-current={isGermany ? undefined : "page"}><span className="flag flag-lt" aria-hidden="true" />Lithuania 2027</Link>
              <Link href="/germany" className={`destination-chip${isGermany ? " destination-chip-active" : ""}`} aria-current={isGermany ? "page" : undefined}><span className="flag flag-de" aria-hidden="true" />Germany 2027/28</Link>
            </span>
            <span className="utility-dot" />
            {isGermany
              ? "Germany 2027/28 — source-led intelligence for Bangladesh"
              : isPakistan
                ? "Pakistan admission guide — source-led intelligence"
                : "Source-led admission intelligence for Bangladesh"}
          </span>
          <span className="utility-date"><ShieldCheck size={13} strokeWidth={1.8} /> Last researched {VERIFIED_ON}</span>
        </div>
      </div>
      <header className="site-header">
        <div className="container header-inner">
          <Link href="/" className="brand" aria-label="Go Abroad BD home">
            <span className="brand-mark brand-mark-logo"><BrandLogo size={48} /></span>
            <span className="brand-copy"><strong>GO ABROAD <em>BD</em></strong><small>YOUR JOURNEY. OUR GUIDANCE.</small></span>
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {isGermany ? (
              <>
                <Link href="/germany"><span className="flag flag-de" aria-hidden="true" />Germany overview</Link>
                <Link href="/germany#universities">Institutions</Link>
                <Link href="/germany/programmes">Programmes</Link>
                <Link href="/germany/deadlines">Deadlines</Link>
                <Link href="/germany/fees">Fees</Link>
                <Link href="/germany/eligibility">Eligibility</Link>
                <Link href="/germany/methodology">Our method</Link>
              </>
            ) : (
              <>
                <Link href="/">Overview</Link>
                <Link href="/#universities">Universities</Link>
                <Link href="/#colleges">Colleges</Link>
                <Link href="/pakistan" className="nav-pakistan"><span className="flag flag-pk" aria-hidden="true" />Pakistan admission guide</Link>
                <Link href="/germany" className="nav-germany"><span className="flag flag-de" aria-hidden="true" />Germany 2027/28</Link>
                <Link href="/methodology">Our method</Link>
                <Link href="/eligibility">Eligibility</Link>
                <Link href="/apply">Apply</Link>
              </>
            )}
          </nav>
          <div className="header-actions">
            <Link href="/shortlist" className="shortlist-link"><Heart size={17} strokeWidth={1.85} /><span>Shortlist</span><span className="shortlist-count">{savedCount}</span></Link>
            <details className="mobile-menu">
              <summary aria-label="Open navigation"><Menu size={22} /></summary>
              <nav aria-label="Mobile navigation">
                {isGermany ? (
                  <>
                    <Link href="/germany"><span className="flag flag-de" aria-hidden="true" />Germany overview</Link>
                    <Link href="/germany#universities">Institutions</Link>
                    <Link href="/germany/programmes">Programmes</Link>
                    <Link href="/germany/deadlines">Deadlines</Link>
                    <Link href="/germany/fees">Fees</Link>
                    <Link href="/germany/eligibility">Eligibility check</Link>
                    <Link href="/germany/methodology">Our method</Link>
                    <Link href="/"><span className="flag flag-lt" aria-hidden="true" />Lithuania 2027</Link>
                    <Link href="/shortlist">Shortlist ({savedCount})</Link>
                  </>
                ) : (
                  <>
                    <Link href="/">Overview</Link><Link href="/#universities">Universities</Link><Link href="/#colleges">Colleges</Link><Link href="/pakistan" className="nav-pakistan"><span className="flag flag-pk" aria-hidden="true" />Pakistan admission guide</Link><Link href="/germany" className="nav-germany"><span className="flag flag-de" aria-hidden="true" />Germany 2027/28</Link><Link href="/methodology">Our method</Link><Link href="/eligibility">Eligibility check</Link><Link href="/apply">Apply for 2027</Link><Link href="/shortlist">Shortlist ({savedCount})</Link>
                  </>
                )}
              </nav>
            </details>
          </div>
        </div>
      </header>
    </>
  );
}

export function SiteFooter() {
  const pathname = usePathname() ?? "";
  const isGermany = pathname.startsWith("/germany");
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
        <div className="footer-contact"><span>HAVE A QUESTION?</span><p>Speak with the Go Abroad BD team about your next steps.</p><a href="https://wa.me/8801714640238" target="_blank" rel="noreferrer"><MapPin size={15} /> Bangladesh <span className="footer-contact-divider">/</span> WhatsApp +880 1714 640238 <ArrowUpRight size={15} /></a></div>
      </div>
      <div className="container footer-bottom"><span>© {new Date().getFullYear()} Go Abroad BD · Research desk</span><span>Policies change. Always confirm with the institution before payment.</span><span>Photo: <a href="https://www.pexels.com/photo/st-catherine-s-church-in-vilnius-cityscape-28322469/" target="_blank" rel="noreferrer">Mr Alex Photography / Pexels</a></span></div>
    </footer>
  );
}
