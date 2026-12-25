import { SiteHeader } from "@/components/site-shell";
import { ApplyForm } from "@/components/apply-form";
import { institutions, VERIFIED_ON } from "@/lib/research";
import { ArrowLeft, ArrowUpRight, Clock, MessageCircle, QrCode, ShieldCheck, Smartphone } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

/**
 * The inquiry URL encoded in the Go Abroad BD poster (verified by decoding the
 * artwork). Kept in one place so the printed code and the text fallback can
 * never drift apart. The on-site form below is now the primary path; the
 * poster/QR block stays underneath so printed material keeps working.
 */
const INQUIRY_URL = "https://app.leadsnimble.com/go-abroad-bd/f/admission-inquiry-online";
const INQUIRY_LABEL = "app.leadsnimble.com/go-abroad-bd/f/admission-inquiry-online";

export const metadata: Metadata = {
  title: "Start your application · Lithuania admission 2027",
  description:
    "Apply for September 2027 on this page: your qualification, English evidence and preferred universities, reviewed by a Go Abroad BD counsellor who replies within the same working day (office hours). Prefer the poster? Scan the QR code below.",
  robots: { index: true, follow: true },
};

const universityOptions = institutions.map((item) => ({
  slug: item.slug,
  name: item.name,
  city: item.city,
  category: item.category ?? "university",
}));

const subjectOptions = [...new Set(institutions.flatMap((item) => item.bestFor))].sort();

export default function ApplyPage() {
  return (
    <>
      <SiteHeader />
      <main className="apply-page">
        <section className="simple-hero apply-hero">
          <div className="container">
            <Link href="/" className="simple-back"><ArrowLeft size={16} /> Back to the guide</Link>
            <div className="section-kicker light-kicker"><span className="flag flag-lt" aria-hidden="true" /><span>SEPTEMBER 2027</span> STUDENT APPLICATION</div>
            <div className="simple-hero-row">
              <div>
                <h1>Start your <em>application.</em></h1>
                <p>A Go Abroad BD counsellor reviews every enquiry against the official requirements for your qualification, then contacts you directly.</p>
              </div>
              <div className="simple-hero-icon"><QrCodeMark /></div>
            </div>
            <div className="apply-hero-badges">
              <span><Clock size={14} /> Counsellor replies within the same working day (office hours)</span>
              <span><MessageCircle size={14} /> Real counselling, not an auto-reply</span>
              <span><ShieldCheck size={14} /> Research checked {VERIFIED_ON}</span>
            </div>
          </div>
        </section>

        <section className="container apply-content" aria-label="Application form">
          <ApplyForm universities={universityOptions} subjects={subjectOptions} />
        </section>

        <section className="container apply-content apply-qr-wrap" aria-labelledby="apply-qr-title">
          <h2 id="apply-qr-title" className="apply-qr-title">Prefer the poster form?</h2>
          <p className="apply-qr-note">The same enquiry, through the poster&apos;s QR code. Scan it with any phone camera or open the link:</p>
          {/* One QR only: the poster carries it. A second standalone code next
              to the poster read as two different codes, so there is exactly one. */}
          <div className="qr-panel">
            <div className="qr-panel-art">
              {/* One optimised PNG at full resolution: downscaling or heavy
                  WebP compression blurred the QR modules enough to break
                  scanning, so the palette-optimised PNG (188 KB) is shipped
                  as-is and the code stays sharp. */}
              {/* eslint-disable-next-line @next/next/no-img-element -- next/image would re-encode the QR modules and break scanning */}
              <img
                src="/qr/admission-poster-web.png"
                alt="Go Abroad BD admission poster — scan the QR code to open the enquiry form"
                width={1414}
                height={2000}
              />
            </div>

            <div className="qr-panel-copy">
              <span className="qr-eyebrow"><QrCode size={15} /> ADMISSION INQUIRY</span>
              <h2>Point your camera at the code.</h2>
              <p>
                The form takes a couple of minutes and asks for the details a counsellor actually needs:
                your qualification, English evidence and the universities you are considering.
              </p>

              <ol className="qr-steps">
                <li><span>01</span> Open the camera app on your phone.</li>
                <li><span>02</span> Hold it over the code on the poster until the link appears.</li>
                <li><span>03</span> Tap the link and submit your enquiry.</li>
              </ol>

              <div className="qr-fallback-card">
                <strong>On a computer? Can&apos;t scan?</strong>
                <a className="qr-fallback" href={INQUIRY_URL} target="_blank" rel="noopener noreferrer">
                  {INQUIRY_LABEL} <ArrowUpRight size={14} /> <Smartphone size={14} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

function QrCodeMark() {
  return (
    <span className="apply-hero-mark" aria-hidden="true">
      <QrCode size={49} strokeWidth={1.15} />
    </span>
  );
}
