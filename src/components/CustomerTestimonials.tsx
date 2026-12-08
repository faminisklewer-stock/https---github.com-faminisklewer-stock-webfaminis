import type { Testimonial } from "@/types/database";

function StarRating({ rating }: { rating: number }) {
  return (
    <p className="testimonial-rating" role="img" aria-label={`${rating} dari 5 bintang`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={star <= rating ? "is-filled" : undefined}
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.6Z" />
        </svg>
      ))}
    </p>
  );
}

export function CustomerTestimonials({
  testimonials,
  loadState,
}: {
  testimonials: Testimonial[];
  loadState: "ready" | "error";
}) {
  return (
    <section className="customer-testimonials section-wrap" aria-labelledby="testimonials-title">
      <div className="wrap">
        <div className="section-heading">
          <div>
            <p className="section-eyebrow">Cerita pelanggan</p>
            <h2 id="testimonials-title">Testimoni pelanggan</h2>
          </div>
        </div>
        {loadState === "error" ? (
          <p className="inline-empty" role="alert">Ulasan pelanggan belum dapat dimuat. Muat ulang halaman atau hubungi Admin jika masalah berlanjut.</p>
        ) : testimonials.length ? (
          <div className="testimonial-grid">
            {testimonials.map((testimonial) => (
              <figure className="testimonial-card" key={testimonial.id}>
                {testimonial.rating ? <StarRating rating={testimonial.rating} /> : null}
                <blockquote>{testimonial.content}</blockquote>
                <figcaption>{testimonial.customer_name}</figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <p className="inline-empty" role="status">Ulasan pelanggan akan tampil setelah Admin menambahkan testimoni yang sudah mendapat izin.</p>
        )}
      </div>
    </section>
  );
}
