import { TESTIMONIALS } from "@/lib/testimonials";
import { Quote } from "lucide-react";

/**
 * Renders only when real, approved testimonials exist in
 * src/lib/testimonials.ts. While the list is empty this returns null,
 * so the homepage shows nothing — never a placeholder review.
 */
export function Testimonials() {
  if (TESTIMONIALS.length === 0) return null;
  return (
    <section className="testimonials container" aria-labelledby="testimonials-title">
      <div className="section-kicker"><span>STUDENT VOICES</span></div>
      <h2 id="testimonials-title">What our students <em>say.</em></h2>
      <div className="testimonials-grid">
        {TESTIMONIALS.map((item) => (
          <figure className="testimonial-card" key={item.name}>
            <Quote size={22} aria-hidden="true" />
            <blockquote>{item.quote}</blockquote>
            <figcaption>
              {item.photo ? (
                // eslint-disable-next-line @next/next/no-img-element -- owner-supplied consent photo, fixed local asset
                <img src={item.photo} alt="" width={48} height={48} loading="lazy" />
              ) : null}
              <span>
                <strong>{item.name}</strong>
                <small>{item.programme} · {item.institution}</small>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
