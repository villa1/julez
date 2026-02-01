import { ArrowRight, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import projectManagementImg from "@/assets/knowledge/project-management.jpg";
import pricingStrategyImg from "@/assets/knowledge/pricing-strategy.jpg";

const articles = [
  {
    id: 1,
    level: "LEVEL 1 ENTRY",
    levelColor: "bg-forest-light text-primary",
    title: "Identifikasi Hama dan Penyakit Daun Umum",
    description:
      "Cara mendeteksi dini serangan fungi dan serangga pada koleksi tanaman Aroid Anda.",
  },
  {
    id: 2,
    level: "LEVEL 2 INTERMEDIATE",
    levelColor: "bg-sage text-foreground",
    title: "Manajemen Nutrisi Hidroponik Skala Nursery",
    description:
      "Panduan formulasi nutrisi terintegrasi untuk pertumbuhan cepat dan daya tahan tanaman.",
  },
  {
    id: 3,
    level: "LEVEL 3 PROFESSIONAL",
    levelColor: "bg-primary text-primary-foreground",
    title: "Prosedur Aklimatisasi Tanaman Impor",
    description:
      "Langkah-langkah detail yang harus dilakukan saat tanaman baru datang dari pengiriman.",
  },
];

const businessTips = [
  {
    id: 1,
    category: "PERENCANAAN PROYEK",
    title: "Manajemen Proyek Lanskap untuk Pemula",
    description:
      "Alur kerja profesional mulai dari desain, pemilihan material botani, hingga instalasi.",
    image: projectManagementImg,
  },
  {
    id: 2,
    category: "MARGIN & PROFIT",
    title: "Strategi Pricing untuk Reseller Tanaman Hias",
    description:
      "Bagaimana menentukan margin bisnis yang konsisten tetap kompetitif di pasar.",
    image: pricingStrategyImg,
  },
];

const KnowledgeSection = () => {
  return (
    <section className="py-10 md:py-16 bg-muted/30">
      <div className="container mx-auto px-3 md:px-4">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-6 md:mb-10"
        >
          <div>
            <p className="text-[10px] md:text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1 md:mb-2">
              KNOWLEDGE CENTER
            </p>
            <h2 className="font-serif text-xl md:text-3xl lg:text-4xl font-bold text-foreground">
              Wawasan & Panduan Profesional
            </h2>
          </div>
          <Link
            to="/knowledge"
            className="mt-3 md:mt-0 text-xs md:text-sm text-primary font-medium flex items-center gap-1 hover:gap-2 transition-all"
          >
            Lihat Semua Artikel
            <ArrowRight className="w-3 h-3 md:w-4 md:h-4" />
          </Link>
        </motion.div>

        {/* Article Cards - Grid 2 columns on mobile, 3 on desktop */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 md:gap-6 mb-6 md:mb-12">
          {articles.map((article, index) => (
            <motion.div
              key={article.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              whileHover={{ scale: 1.03, y: -4 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className={`bg-card rounded-lg md:rounded-2xl p-3 md:p-6 border border-border md:hover:shadow-xl md:hover:border-primary/30 transition-all cursor-pointer group ${index === articles.length - 1 ? 'col-span-2 md:col-span-1' : ''}`}
            >
              <span
                className={`inline-block text-[8px] md:text-[10px] font-medium px-2 md:px-3 py-0.5 md:py-1 rounded-full mb-2 md:mb-4 ${article.levelColor}`}
              >
                {article.level}
              </span>
              <h3 className="font-serif font-semibold text-sm md:text-lg text-foreground mb-1 md:mb-3 leading-tight line-clamp-2">
                {article.title}
              </h3>
              <p className="hidden md:block text-sm text-muted-foreground mb-4 leading-relaxed">
                {article.description}
              </p>
              <p className="md:hidden text-[10px] text-muted-foreground/60">
                Tap to read
              </p>
              <Link
                to="/knowledge"
                className="hidden md:flex text-xs font-medium text-muted-foreground uppercase tracking-wider hover:text-primary transition-colors items-center gap-1"
              >
                BACA ARTIKEL
                <ExternalLink className="w-3 h-3" />
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Business Tips - Grid 2 columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-6">
          {businessTips.map((tip, index) => (
            <motion.div
              key={tip.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              whileHover={{ scale: 1.02 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="bg-card rounded-lg md:rounded-2xl overflow-hidden border border-border md:hover:shadow-xl md:hover:border-primary/30 transition-all flex flex-row cursor-pointer group"
            >
              <div className="w-1/3 md:w-2/5 aspect-square md:aspect-auto relative overflow-hidden">
                <img
                  src={tip.image}
                  alt={tip.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-2 left-2 md:top-3 md:left-3 bg-foreground/90 text-primary-foreground text-[8px] md:text-[10px] font-medium px-2 md:px-3 py-0.5 md:py-1 rounded-full uppercase tracking-wider">
                  {tip.category}
                </span>
              </div>
              <div className="flex-1 p-3 md:p-6 flex flex-col justify-center">
                <h3 className="font-serif font-semibold text-sm md:text-xl text-foreground mb-1 md:mb-3 leading-tight line-clamp-2">
                  {tip.title}
                </h3>
                <p className="hidden md:block text-sm text-muted-foreground mb-4 leading-relaxed">
                  {tip.description}
                </p>
                <p className="md:hidden text-[10px] text-muted-foreground/60 line-clamp-2">
                  {tip.description}
                </p>
                <Link
                  to="/knowledge"
                  className="hidden md:flex text-sm text-primary font-medium items-center gap-1 hover:gap-2 transition-all mt-2"
                >
                  Selengkapnya
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default KnowledgeSection;
