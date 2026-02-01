import { Star } from "lucide-react";
import { motion } from "framer-motion";

interface TestimonialProps {
  name: string;
  company: string;
  rating: number;
  content: string;
  image: string;
}

const testimonials: TestimonialProps[] = [
  {
    name: "Ahmad Hidayat",
    company: "PT. Green Landscape Indonesia",
    rating: 5,
    content: "Kualitas bonsai dari Flora Nusantara sangat memuaskan. Pengiriman cepat dan tanaman tiba dalam kondisi prima. Sudah 3 tahun menjadi partner B2B kami.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face"
  },
  {
    name: "Siti Rahayu",
    company: "Hotel Bintang Lima Jakarta",
    rating: 5,
    content: "Tanaman hias untuk lobby hotel kami semua dari Flora Nusantara. Pelayanan sangat profesional dan konsultasi desain sangat membantu.",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face"
  },
  {
    name: "Budi Santoso",
    company: "Mall Central Park",
    rating: 5,
    content: "Proyek landscaping mall kami berjalan lancar berkat Flora Nusantara. Harga kompetitif untuk volume besar dan kualitas terjamin.",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face"
  },
  {
    name: "Dewi Lestari",
    company: "Resort Bali Paradise",
    rating: 4,
    content: "Pengiriman ke Bali tetap aman dan tanaman sehat. Tim support sangat responsif dalam menjawab pertanyaan kami.",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face"
  }
];

const StarRating = ({ rating }: { rating: number }) => {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-4 h-4 ${
            star <= rating
              ? "fill-yellow-400 text-yellow-400"
              : "fill-muted text-muted"
          }`}
        />
      ))}
    </div>
  );
};

const TestimonialCard = ({ testimonial, index }: { testimonial: TestimonialProps; index: number }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      viewport={{ once: true }}
      className="bg-card rounded-xl p-6 shadow-soft border border-border hover:shadow-elevated transition-all duration-300"
    >
      <div className="flex items-center gap-4 mb-4">
        <img
          src={testimonial.image}
          alt={testimonial.name}
          className="w-14 h-14 rounded-full object-cover border-2 border-primary/20"
        />
        <div>
          <h4 className="font-semibold text-foreground">{testimonial.name}</h4>
          <p className="text-sm text-muted-foreground">{testimonial.company}</p>
        </div>
      </div>
      <StarRating rating={testimonial.rating} />
      <p className="mt-4 text-muted-foreground leading-relaxed">
        "{testimonial.content}"
      </p>
    </motion.div>
  );
};

const Testimony = () => {
  const averageRating = (
    testimonials.reduce((acc, t) => acc + t.rating, 0) / testimonials.length
  ).toFixed(1);

  return (
    <section className="py-10 md:py-16 bg-secondary/30">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Testimoni Klien B2B
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto mb-6">
            Kepercayaan ratusan mitra bisnis menjadi motivasi kami untuk terus memberikan kualitas terbaik
          </p>
          
          {/* Overall Rating */}
          <div className="inline-flex items-center gap-3 bg-card px-6 py-3 rounded-full shadow-soft border border-border">
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className="w-5 h-5 fill-yellow-400 text-yellow-400"
                />
              ))}
            </div>
            <span className="text-xl font-bold text-foreground">{averageRating}</span>
            <span className="text-muted-foreground">dari {testimonials.length}+ ulasan</span>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {testimonials.map((testimonial, index) => (
            <TestimonialCard
              key={testimonial.name}
              testimonial={testimonial}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimony;
