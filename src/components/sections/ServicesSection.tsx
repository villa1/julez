import { Button } from "@/components/ui/button";
import { ArrowRight, Building2, Store } from "lucide-react";
import { motion } from "framer-motion";
import landscapeImage from "@/assets/landscape-garden.jpg";

const ServicesSection = () => {
  return (
    <section id="services" className="py-10 md:py-16 bg-background">
      <div className="container mx-auto px-3 sm:px-4">
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:gap-6">
          {/* Landscape Projects Card */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            whileHover={{ scale: 1.02 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{ duration: 0.4, delay: 0 }}
            className="relative bg-forest rounded-lg sm:rounded-2xl overflow-hidden min-h-[160px] sm:min-h-[240px] lg:min-h-[320px] group cursor-pointer"
          >
            <img
              src={landscapeImage}
              alt="Landscape project"
              className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-50 group-hover:scale-105 transition-all duration-300"
            />
            <div className="relative z-10 p-3 sm:p-5 lg:p-8 h-full flex flex-col justify-between">
              <div>
                <div className="w-9 h-9 sm:w-10 sm:h-10 lg:w-12 lg:h-12 bg-primary-foreground/20 backdrop-blur rounded-lg sm:rounded-xl flex items-center justify-center mb-2 sm:mb-4 lg:mb-6 group-hover:scale-110 transition-transform duration-300">
                  <Building2 className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-primary-foreground" />
                </div>
                <h3 className="font-serif text-sm sm:text-lg lg:text-2xl font-bold text-primary-foreground mb-1 sm:mb-2 lg:mb-3 leading-tight">
                  Landscape Projects
                </h3>
                <p className="text-primary-foreground/80 text-[10px] sm:text-xs lg:text-sm leading-relaxed line-clamp-2 sm:line-clamp-none">
                  Layanan khusus untuk developer, kontraktor, dan pengelola
                  proyek lanskap skala besar.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-fit mt-2 sm:mt-4 lg:mt-6 bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 text-[10px] sm:text-xs lg:text-sm px-2 sm:px-3 lg:px-4 h-7 sm:h-8 lg:h-10"
              >
                <span className="hidden sm:inline">Pelajari Lebih</span>
                <span className="sm:hidden">Detail</span>
                <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 ml-1 sm:ml-2" />
              </Button>
            </div>
          </motion.div>

          {/* Reseller Hub Card */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            whileHover={{ scale: 1.02 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="bg-accent rounded-lg sm:rounded-2xl p-3 sm:p-5 lg:p-8 min-h-[160px] sm:min-h-[240px] lg:min-h-[320px] flex flex-col justify-between cursor-pointer group"
          >
            <div>
              <div className="w-9 h-9 sm:w-10 sm:h-10 lg:w-12 lg:h-12 bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg sm:rounded-xl flex items-center justify-center mb-2 sm:mb-4 lg:mb-6 group-hover:scale-110 transition-transform duration-300">
                <Store className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-primary" />
              </div>
              <h3 className="font-serif text-sm sm:text-lg lg:text-2xl font-bold text-foreground mb-1 sm:mb-2 lg:mb-3 leading-tight">
                Reseller Hub
              </h3>
              <p className="text-muted-foreground text-[10px] sm:text-xs lg:text-sm leading-relaxed line-clamp-2 sm:line-clamp-none">
                Program kemitraan untuk reseller dengan akses katalog
                lengkap dan harga khusus.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row flex-wrap gap-1.5 sm:gap-3 mt-2 sm:mt-4 lg:mt-6">
              <Button size="sm" className="text-[10px] sm:text-xs lg:text-sm h-7 sm:h-8 lg:h-10 px-2 sm:px-3 lg:px-4">
                <span className="hidden sm:inline">Daftar Sekarang</span>
                <span className="sm:hidden">Daftar</span>
              </Button>
              <Button variant="outline" size="sm" className="text-[10px] sm:text-xs lg:text-sm h-7 sm:h-8 lg:h-10 px-2 sm:px-3 lg:px-4">
                <span className="hidden sm:inline">Lihat Katalog</span>
                <span className="sm:hidden">Katalog</span>
                <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 ml-1 sm:ml-2" />
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
