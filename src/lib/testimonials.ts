/**
 * Student testimonials — REAL entries only.
 *
 * Add an entry only with the student's approval (name, programme and,
 * for a photo, explicit consent to publish it). The <Testimonials />
 * component renders nothing while this list is empty, so no placeholder
 * or invented review can ever appear on the live site.
 */
export type Testimonial = {
  name: string;
  programme: string;
  institution: string;
  quote: string;
  /** Optional photo path under /public — only with consent. */
  photo?: string;
};

export const TESTIMONIALS: Testimonial[] = [];
