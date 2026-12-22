import { SiteHeader } from "@/components/site-shell";
import { institutions } from "@/lib/research";
import { GERMANY_PHOTOS } from "@/lib/germany/photos";
import { germanyUniversities } from "@/lib/germany/data";
import { ArrowLeft, ArrowUpRight, Camera, ImageOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Photo credits",
  description:
    "Every campus photograph used for the Lithuanian and German institutions in this guide, with the page each picture came from.",
};

/**
 * Photo credits.
 * ---------------------------------------------------------------------------
 * The campus photographs are third-party images, so every one of them has to be
 * traceable to the page it came from. This page is generated from the same
 * `institutionPhotos` table the cards and banners read, which means an image
 * cannot appear anywhere on the site without its credit appearing here too.
 */
export default function CreditsPage() {
  const withPhoto = institutions.filter((institution) => institution.photo);
  const without = institutions.filter((institution) => !institution.photo);

  return (
    <>
      <SiteHeader />
      <main className="simple-page">
        <section className="simple-hero method-hero">
          <div className="container">
            <Link href="/" className="simple-back">
              <ArrowLeft size={16} /> Back to overview
            </Link>
            <div className="section-kicker light-kicker"><span className="flag flag-lt" aria-hidden="true" />
              <span>IMAGE SOURCES</span> CAMPUS PHOTOGRAPHS
            </div>
            <div className="simple-hero-row">
              <div>
                <h1>
                  Where the pictures <em>come from.</em>
                </h1>
                <p>
                  Each institution profile carries a real photograph of the institution, not a generic
                  stock photo. This page names the source of every one of them.
                </p>
              </div>
              <div className="simple-hero-icon">
                <Camera size={51} strokeWidth={1.15} />
              </div>
            </div>
          </div>
        </section>

        <section className="container method-content">
          <div className="method-intro">
            <div className="section-kicker">
              <span>01</span> THE CREDITS
            </div>
            <h2>
              All {withPhoto.length} <em>photographs.</em>
            </h2>
            <p>
              Photographs are used to help you recognise a campus, and they are not evidence of anything in
              the admission research — the facts on each profile are sourced separately and link to the
              institution&apos;s own pages. If a photograph is out of date or shows only one building of a
              multi-campus institution, the written profile is still the authority.
            </p>
            <p>
              Several images come from Wikimedia Commons and are credited to that project here; the
              Commons file page linked for each image records its author and licence terms. If you
              hold the rights to an image and would like it changed or removed, contact the research desk
              and it will be replaced.
            </p>
          </div>

          <div className="credit-grid">
            {withPhoto.map((institution) => (
              <article key={institution.slug} className="credit-card">
                <div className="credit-thumb">
                  <Image
                    src={institution.photo!.src}
                    alt={institution.photo!.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, 260px"
                    className="credit-thumb-img"
                  />
                </div>
                <div className="credit-body">
                  <h3>
                    <Link href={`/universities/${institution.slug}`}>{institution.name}</Link>
                  </h3>
                  <p className="credit-caption">{institution.photo!.alt}</p>
                  <a
                    className="credit-source"
                    href={institution.photo!.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {institution.photo!.credit} <ArrowUpRight size={13} />
                  </a>
                </div>
              </article>
            ))}
          </div>

          {without.length > 0 && (
            <div className="method-alert">
              <ImageOff size={25} />
              <div>
                <h3>No photograph yet, and nothing substituted.</h3>
                <p>
                  {without.map((institution) => institution.name).join(", ")}. Rather than use a picture of
                  a different institution or a stock image of an unrelated building, these profiles fall
                  back to their monogram until an accurate photograph is verified.
                </p>
              </div>
            </div>
          )}

          <div className="method-labels">
            <div className="section-kicker">
              <span>02</span> GERMANY 2027/28
            </div>
            <h2>
              All {Object.keys(GERMANY_PHOTOS).length} <em>German campuses.</em>
            </h2>
            <p>
              The fourteen German cards and profile banners use photographs from Wikimedia Commons/Wikipedia,
              the institutions&apos; own pages, or public city and cultural portals — never stock-agency
              previews. Each credit below links to the page the image came from; the Commons file pages
              record authors and licences.
            </p>
          </div>

          <div className="credit-grid">
            {germanyUniversities
              .filter((u) => GERMANY_PHOTOS[u.slug])
              .map((u) => {
                const photo = GERMANY_PHOTOS[u.slug];
                return (
                  <article key={u.slug} className="credit-card">
                    <div className="credit-thumb">
                      <Image
                        src={photo.src}
                        alt={photo.credit}
                        fill
                        sizes="(max-width: 640px) 100vw, 260px"
                        className="credit-thumb-img"
                      />
                    </div>
                    <div className="credit-body">
                      <h3>
                        <Link href={`/germany/universities/${u.slug}`}>{u.shortName}</Link>
                      </h3>
                      <p className="credit-caption">{photo.credit}</p>
                      <a className="credit-source" href={photo.sourceUrl} target="_blank" rel="noopener noreferrer">
                        {photo.provider} <ArrowUpRight size={13} />
                      </a>
                    </div>
                  </article>
                );
              })}
          </div>

          <div className="method-cta">
            <span>READY TO EXPLORE?</span>
            <h3>Start with the facts. Then find your fit.</h3>
            <Link href="/#universities" className="button button-gold">
              Browse all institutions
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
