import { useState } from "react";
import { Button } from "@/components/ui/button";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PageTransition from "@/components/layout/PageTransition";
import SEOHead from "@/components/SEOHead";
import DynamicHeroSection from "@/components/sections/DynamicHeroSection";
import Breadcrumbs from "@/components/Breadcrumbs";
import { ArrowRight, Truck, Building2, Trees, Grid3X3, FileText, Send, X, MapPin, Globe, Palmtree, Mountain, Waves, LucideIcon } from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerClose,
} from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";

// Images
import portfolioHero from "@/assets/portfolio-hero.jpg";
import logisticsImg from "@/assets/portfolio/logistics.jpg";
import b2bSupplyImg from "@/assets/portfolio/b2b-supply.jpg";
import nurseryFacilityImg from "@/assets/portfolio/nursery-facility.jpg";
import nurseryTourImg from "@/assets/portfolio/nursery-tour.jpg";
import commercialProjectImg from "@/assets/portfolio/commercial-project.jpg";

const services = [
  {
    id: 1,
    title: "Retail Trust & Logistics",
    shortDesc: "Packing premium & pengiriman nasional",
    description:
      "Protokol packing premium menggunakan peti kayu khusus untuk menjamin kesegaran tanaman selama pengiriman ekspedisi nasional.",
    image: logisticsImg,
    link: "Lihat Standar Packing",
    accent: true,
    icon: Truck,
  },
  {
    id: 2,
    title: "B2B & Grosir Supply",
    shortDesc: "Suplai skala besar untuk proyek komersial",
    description:
      "Manajemen suplai skala besar untuk proyek lanskap komersial, hotel, dan pengembang properti dengan kapasitas pengiriman container.",
    image: b2bSupplyImg,
    link: "Portofolio Grosir",
    accent: false,
    icon: Building2,
  },
  {
    id: 3,
    title: "Fasilitas & Indukan",
    shortDesc: "Ribuan indukan tanaman eksotis",
    description:
      "Pusat budidaya mandiri dengan ribuan indukan tanaman eksotis dan aroid yang dikelola oleh ahli hortikultura berpengalaman.",
    image: nurseryFacilityImg,
    link: "Tur Virtual Fasilitas",
    accent: true,
    icon: Trees,
  },
];

const activities = [
  {
    id: 1,
    title: "Nursery Tour: Kediri Hub",
    description: "Gren fasilitas nursery utama kami di Jawa Timur.",
    category: "NURSERY ACTIVITY",
    image: nurseryTourImg,
  },
  {
    id: 2,
    title: "Commercial Green Oasis",
    description: "Proyek B2B penyediaan tanaman untuk lobi perkantoran skala besar.",
    category: "B2B DELIVERY",
    image: commercialProjectImg,
  },
];

const regions: { name: string; cities: string; icon: LucideIcon; featured?: boolean }[] = [
  { name: "Sumatera", cities: "Medan, Palembang, Lampung", icon: Mountain },
  { name: "Jawa", cities: "Jabodetabek, Bandung, Surabaya", icon: MapPin },
  { name: "Bali & NTB", cities: "Denpasar, Ubud, Mataram", icon: Palmtree },
  { name: "Kalimantan", cities: "Balikpapan, Pontianak, JKM", icon: Trees },
  { name: "Sulawesi", cities: "Makassar, Manado, Kendari", icon: Waves },
  { name: "Seluruh Indonesia", cities: "Pengiriman Nasional", icon: Globe, featured: true },
];

const Portfolio = () => {
  const [selectedService, setSelectedService] = useState<typeof services[0] | null>(null);
  const isMobile = useIsMobile();

  const handleServiceTap = (service: typeof services[0]) => {
    if (isMobile) {
      setSelectedService(service);
    }
  };

  return (
    <PageTransition>
      <SEOHead
        title="Portofolio - Dokumentasi Pengiriman & Proyek"
        description="Lihat jejak pengiriman dan dokumentasi operasional BMJ Plant Store. Transparansi penuh dari fasilitas pembibitan hingga lokasi klien di seluruh Indonesia."
        path="/portfolio"
        type="website"
      />
      <div className="min-h-screen bg-background">
        <Header />

      <main className="main-content">
        {/* Breadcrumb Navigation */}
        <div className="container mx-auto px-4 mb-4">
          <Breadcrumbs 
            items={[{ label: "Portofolio" }]}
            enableSchemaOrg={true}
          />
        </div>

        {/* Dynamic Hero Section */}
        <DynamicHeroSection
          pageSlug="portfolio"
          fallbackImage={portfolioHero}
          defaultTitle="Jejak Pengiriman &\nDokumentasi Operasional"
          defaultSubtitle="REAL TIME EVIDENCE"
          defaultDescription="Transparansi penuh dari hulu ke hilir. Menyaksikan perjalanan tanaman dari fasilitas pembibitan kami hingga tiba di lokasi klien."
        />

        {/* Service Cards Section */}
        <section className="section-gap bg-background">
          <div className="container mx-auto px-4">
            {/* Section Header */}
            <div className="mb-8 md:mb-10">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                LAYANAN KAMI
              </p>
              <h2 className="font-serif text-2xl md:text-3xl lg:text-4xl font-bold text-foreground">
                Solusi Lengkap untuk Kebutuhan Tanaman Anda
              </h2>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
              {services.map((service, index) => (
                <div
                  key={service.id}
                  className={`rounded-xl md:rounded-2xl overflow-hidden border border-border cursor-pointer ${
                    service.accent ? "bg-forest" : "bg-card"
                  } ${index === services.length - 1 && services.length % 2 !== 0 ? "col-span-2 md:col-span-1" : ""}`}
                  onClick={() => handleServiceTap(service)}
                >
                  <div className="aspect-[4/3] relative overflow-hidden">
                    <img
                      src={service.image}
                      alt={service.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 md:p-6">
                    <div className="flex items-center gap-2 mb-2 md:mb-3">
                      <service.icon
                        className={`w-4 h-4 ${
                          service.accent ? "text-forest-light" : "text-primary"
                        }`}
                      />
                      <h3
                        className={`font-semibold text-sm md:text-base ${
                          service.accent ? "text-primary-foreground" : "text-foreground"
                        }`}
                      >
                        {service.title}
                      </h3>
                    </div>
                    
                    {/* Mobile: Short desc + tap hint */}
                    <div className="md:hidden">
                      <p
                        className={`text-xs mb-2 ${
                          service.accent
                            ? "text-primary-foreground/70"
                            : "text-muted-foreground"
                        }`}
                      >
                        {service.shortDesc}
                      </p>
                      <p className={`text-[10px] ${
                        service.accent ? "text-forest-light/60" : "text-muted-foreground/60"
                      }`}>
                        Tap untuk info lengkap
                      </p>
                    </div>

                    {/* Desktop: Full description */}
                    <p
                      className={`hidden md:block text-sm mb-4 leading-relaxed ${
                        service.accent
                          ? "text-primary-foreground/70"
                          : "text-muted-foreground"
                      }`}
                    >
                      {service.description}
                    </p>
                    <a
                      href="#"
                      className={`hidden md:inline-flex items-center text-sm font-medium gap-1 ${
                        service.accent ? "text-forest-light" : "text-primary"
                      } hover:gap-2 transition-all`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {service.link}
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Mobile Service Drawer */}
        <Drawer open={!!selectedService} onOpenChange={(open) => !open && setSelectedService(null)}>
          <DrawerContent className="max-h-[70vh]">
            <DrawerHeader className="pb-4">
              <div className="flex items-center gap-3">
                {selectedService && (
                  <div className="w-12 h-12 bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl flex items-center justify-center">
                    <selectedService.icon className="w-6 h-6 text-primary" />
                  </div>
                )}
                <div className="flex-1 text-left">
                  <DrawerTitle className="font-serif text-lg">
                    {selectedService?.title}
                  </DrawerTitle>
                </div>
                <DrawerClose asChild>
                  <button className="p-2 -mr-2 text-muted-foreground hover:text-foreground transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </DrawerClose>
              </div>
            </DrawerHeader>
            <DrawerDescription className="px-4 pb-6 text-muted-foreground leading-relaxed">
              {selectedService?.description}
            </DrawerDescription>
            <div className="px-4 pb-8">
              <a
                href="#"
                className="inline-flex items-center text-sm font-medium gap-1 text-primary hover:gap-2 transition-all"
              >
                {selectedService?.link}
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </DrawerContent>
        </Drawer>

        {/* Activities Section */}
        <section className="section-gap bg-background">
          <div className="container mx-auto px-4">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                  THE DAILY JOURNAL
                </p>
                <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground">
                  Aktivitas Terkini & Bukti Operasional
                </h2>
              </div>
              <Button variant="outline" className="mt-4 md:mt-0 gap-2">
                Lihat Semua Aktivitas
                <Grid3X3 className="w-4 h-4" />
              </Button>
            </div>

            {/* Activity Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {activities.map((activity) => (
                <div
                  key={activity.id}
                  className="bg-card rounded-2xl overflow-hidden border border-border hover:shadow-lg transition-all group"
                >
                  <div className="aspect-[4/3] relative overflow-hidden">
                    <img
                      src={activity.image}
                      alt={activity.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-3 left-3 bg-foreground/90 text-primary-foreground text-[10px] font-medium px-3 py-1 rounded-full uppercase tracking-wider">
                      {activity.category}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="font-semibold text-foreground mb-2">
                      {activity.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      {activity.description}
                    </p>
                    <a
                      href="#"
                      className="text-xs font-medium text-muted-foreground uppercase tracking-wider hover:text-primary transition-colors"
                    >
                      » LIHAT DETAIL OPERASIONAL
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* National Presence Section */}
        <section className="section-gap bg-forest">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <p className="text-xs font-medium text-forest-light uppercase tracking-widest mb-3">
                NATIONAL PRESENCE
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
                Menjangkau Seluruh Nusantara
              </h2>
              <p className="text-primary-foreground/70 max-w-2xl mx-auto">
                Sistem logistik yang terintegrasi memungkinkan kami melayani pengiriman tanaman berkualitas ke berbagai wilayah utama di Indonesia dengan jaminan keamanan.
              </p>
            </div>

            {/* Region Cards */}
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4 max-w-5xl mx-auto">
              {regions.map((region) => (
                <div
                  key={region.name}
                  className={`rounded-xl p-5 text-center hover:shadow-lg transition-all ${
                    region.featured 
                      ? "bg-gradient-to-br from-primary to-primary/80 col-span-2 md:col-span-1" 
                      : "bg-card"
                  }`}
                >
                  <div className={`w-10 h-10 mx-auto mb-3 rounded-full flex items-center justify-center ${
                    region.featured 
                      ? "bg-primary-foreground/20" 
                      : "bg-primary/10"
                  }`}>
                    <region.icon className={`w-5 h-5 ${
                      region.featured ? "text-primary-foreground" : "text-primary"
                    }`} />
                  </div>
                  <h3 className={`font-semibold mb-1 ${
                    region.featured ? "text-primary-foreground" : "text-foreground"
                  }`}>
                    {region.name}
                  </h3>
                  <p className={`text-xs uppercase tracking-wider ${
                    region.featured ? "text-primary-foreground/70" : "text-muted-foreground"
                  }`}>
                    {region.cities}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="section-gap bg-background">
          <div className="container mx-auto px-4">
            <div className="bg-accent/50 rounded-3xl p-8 md:p-12 flex flex-col lg:flex-row items-center justify-between gap-8">
              <div className="max-w-xl">
                <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-3">
                  Konsultasi Pengadaan Skala Nasional?
                </h2>
                <p className="text-muted-foreground">
                  Hubungi tim ahli kami untuk mendiskusikan kebutuhan tanaman hias dalam jumlah besar atau spesifikasi khusus untuk proyek Anda di lokasi mana pun di Indonesia demi menjamin kualitas terbaik.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button size="lg" className="gap-2">
                  Inquiry Proyek Serupa
                  <Send className="w-4 h-4" />
                </Button>
                <Button size="lg" variant="outline" className="gap-2">
                  Request Dokumen Portofolio
                  <FileText className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      </div>
    </PageTransition>
  );
};

export default Portfolio;
