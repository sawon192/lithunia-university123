import { SITE_CONTACT } from "@/lib/site-contact";
import { VERIFIED_ON } from "@/lib/research";
import { Clock, Mail, MapPin, MessageCircle, ShieldCheck } from "lucide-react";

/**
 * Trust strip + Contact section (homepage). Every value comes from
 * SITE_CONTACT or the research desk's verified date — fields the owner
 * has not provided yet (email, address, hours, socials) simply do not
 * render. Numbers are written as literal wa.me URLs from the config
 * object (server-safe lib data, never a client-module import).
 */
export function TrustStrip() {
  return (
    <section className="trust-strip" aria-label="Why students trust Go Abroad BD">
      <div className="container trust-strip-inner">
        <span><ShieldCheck size={16} aria-hidden="true" /> Official sources cited for every claim</span>
        <span><Clock size={16} aria-hidden="true" /> Last researched {VERIFIED_ON}</span>
        <span><MessageCircle size={16} aria-hidden="true" /> WhatsApp counselling for Bangladesh &amp; Pakistan</span>
      </div>
    </section>
  );
}

export function ContactSection() {
  const { email, address, openingHours, socials } = SITE_CONTACT;
  return (
    <section className="contact-section container" id="contact" aria-labelledby="contact-title">
      <div className="section-kicker"><span>CONTACT</span></div>
      <h2 id="contact-title">Talk to a <em>counsellor.</em></h2>
      <p className="contact-lede">
        Send your qualification and the institutions you are considering — a counsellor
        replies within the same working day (office hours).
      </p>
      <div className="contact-cards">
        <article className="contact-card">
          <h3>{SITE_CONTACT.whatsappBangladeshLabel}</h3>
          <p className="contact-number">{SITE_CONTACT.whatsappBangladeshDisplay}</p>
          <a
            className="button button-gold"
            href={`https://wa.me/${SITE_CONTACT.whatsappBangladesh}?text=${encodeURIComponent("Hello Go Abroad BD, I would like free counselling for Lithuania September 2027.")}`}
            target="_blank" rel="noreferrer"
          >
            <MessageCircle size={17} aria-hidden="true" /> Message the Bangladesh office
          </a>
        </article>
        <article className="contact-card">
          <h3>{SITE_CONTACT.whatsappPakistanLabel}</h3>
          <p className="contact-number">{SITE_CONTACT.whatsappPakistanDisplay}</p>
          <a
            className="button button-gold"
            href={`https://wa.me/${SITE_CONTACT.whatsappPakistan}?text=${encodeURIComponent("Hello Go Abroad BD, I would like free counselling for Pakistan admissions.")}`}
            target="_blank" rel="noreferrer"
          >
            <MessageCircle size={17} aria-hidden="true" /> Message Pakistan admissions
          </a>
        </article>
      </div>
      {(email || address || openingHours || socials.length > 0) && (
        <ul className="contact-details">
          {email && (
            <li><Mail size={16} aria-hidden="true" /> <a href={`mailto:${email}`}>{email}</a></li>
          )}
          {address && (
            <li><MapPin size={16} aria-hidden="true" /> {address}</li>
          )}
          {openingHours && (
            <li><Clock size={16} aria-hidden="true" /> {openingHours}</li>
          )}
          {socials.map((social) => (
            <li key={social.label}>
              <a href={social.href} target="_blank" rel="noreferrer">{social.label}</a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
