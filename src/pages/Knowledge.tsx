import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PageTransition from "@/components/layout/PageTransition";
import SEOHead from "@/components/SEOHead";
import Breadcrumbs from "@/components/Breadcrumbs";
import DynamicHeroSection from "@/components/sections/DynamicHeroSection";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Leaf,
  Briefcase,
  Truck,
  ExternalLink,
  ArrowRight,
  Package,
  Shield,
  FileCheck,
  CheckCircle2,
  FileText,
  Users,
  MessageCircle,
} from "lucide-react";

// Images
import knowledgeHero from "@/assets/knowledge-hero.jpg";
import projectManagementImg from "@/assets/knowledge/project-management.jpg";
import pricingStrategyImg from "@/assets/knowledge/pricing-strategy.jpg";

type Tab = "perawatan" | "bisnis" | "logistik";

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
      "Panduan formulasi nutrisi terintegrasi untuk pertumbuhan cepat dan daya tahan tanaman di lingkungan...",
  },
  {
    id: 3,
    level: "LEVEL 3 PROFESSIONAL",
    levelColor: "bg-primary text-primary-foreground",
    title: "Prosedur Aklimatisasi Tanaman Impor",
    description:
      "Langkah-langkah detail yang harus dilakukan saat tanaman baru datang dari pengiriman jarak jauh...",
  },
];

const businessTips = [
  {
    id: 1,
    category: "PERENCANAAN PROYEK",
    title: "Manajemen Proyek Lanskap untuk Pemula",
    description:
      "Alur kerja profesional mulai dari desain, pemilihan material botani, hingga instalasi di lapangan.",
    image: projectManagementImg,
  },
  {
    id: 2,
    category: "MARGIN & PROFIT",
    title: "Strategi Pricing untuk Reseller Tanaman Hias",
    description:
      "Bagaimana menentukan margin bisnis yang cukup yang konsisten tetap kompetitif di pasar retail tanaman.",
    image: pricingStrategyImg,
  },
];

const logisticsInfo = [
  {
    icon: Package,
    title: "Proses Pengemasan",
    description:
      "Teknik pembungkusan sran beet van wrapping dan penggunaan penyangga kayu boxdrop untuk tanaman besar.",
    items: ["Media Taman Steel", "Anti Transparent Space", "Reinforced Cardboard"],
  },
  {
    icon: Shield,
    title: "Keamanan Pengiriman",
    description:
      "Protokol pelaksanaan instalasi sistem transit di pendingin dan freshbox untuk menjaga paparan sinar matahari.",
    items: ["Live Tracking Access", "Priority Cargo Handling", "Climate Control Check"],
  },
  {
    icon: FileCheck,
    title: "Dokumentasi & Karantina",
    description:
      "Alur pengurusan Surat Izin Keluar (SIK) dan sertifikat fitosanitari untuk kepatuhan regulasi pemerintah.",
    items: ["Phytosanitary Certificate", "HHBK & Izin Ekspor", "Documentation SIK"],
  },
];

const faqs = [
  {
    question: "Berapa lama durasi maksimal tanaman aman di dalam kemasan?",
    answer:
      "Untuk tanaman dengan aklimatisasi yang baik dan pengemasan standar ekspor kami, tanaman dapat bertahan hingga 7-10 hari tanpa cahaya matahari dan air terbatas. Namun, kami selalu merekomendasikan layanan pengiriman ekspres (1-3 hari).",
  },
  {
    question: "Bagaimana jika tanaman sampai dalam kondisi rusak atau layu parah?",
    answer:
      "Kami menyediakan garansi penggantian untuk kerusakan yang terjadi selama pengiriman. Dokumentasikan kondisi tanaman saat tiba dan laporkan dalam 24 jam untuk proses klaim yang cepat.",
  },
  {
    question: "Apakah ada perbedaan pengemasan untuk pengiriman via laut?",
    answer:
      "Ya, pengiriman via laut memerlukan pengemasan khusus dengan ventilasi terkontrol, lapisan pelindung anti kelembaban, dan container berpendingin untuk perjalanan lebih dari 5 hari.",
  },
];

const Knowledge = () => {
  const [activeTab, setActiveTab] = useState<Tab>("perawatan");

  const tabs = [
    { id: "perawatan" as Tab, label: "Perawatan", icon: Leaf },
    { id: "bisnis" as Tab, label: "Bisnis", icon: Briefcase },
    { id: "logistik" as Tab, label: "Logistik", icon: Truck },
  ];

  // Dynamic breadcrumb items based on active tab
  const breadcrumbItems = useMemo(() => {
    const tabLabels: Record<Tab, string> = {
      perawatan: "Perawatan Tanaman",
      bisnis: "Tips Bisnis",
      logistik: "Logistik & Pengiriman",
    };
    
    return [
      { label: "Knowledge", href: "/knowledge" },
      { label: tabLabels[activeTab] },
    ];
  }, [activeTab]);

  return (
    <PageTransition>
      <SEOHead
        title="Pengetahuan Tanaman - Perawatan, Bisnis & Logistik"
        description="Panduan lengkap perawatan tanaman hias, tips bisnis hortikultura, dan standar logistik pengiriman tanaman. Wawasan profesional untuk praktisi lanskap."
        path="/knowledge"
        type="website"
      />
      <div className="min-h-screen bg-background">
        <Header />

      <main className="main-content">
        {/* Breadcrumb Navigation */}
        <div className="container mx-auto px-4 mb-4">
          <Breadcrumbs 
            items={breadcrumbItems}
            enableSchemaOrg={true}
          />
        </div>
        {/* Dynamic Hero Section */}
        <DynamicHeroSection
          pageSlug="knowledge"
          fallbackImage={knowledgeHero}
          defaultTitle="Eksplorasi Mendalam\nSains & Bisnis Hortikultura"
          defaultSubtitle="HERITAGE KNOWLEDGE - COLLECTION 2026"
          defaultDescription="Wawasan profesional dan strategi operasional tingkat lanjut bagi praktisi lanskap serta pemilik bisnis tanaman."
        >
          {/* Tab Navigation */}
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? "default" : "outline"}
                size="sm"
                className={`gap-2 ${
                  activeTab === tab.id
                    ? "bg-primary-foreground text-forest"
                    : "bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </Button>
            ))}
          </div>
        </DynamicHeroSection>

        {/* Articles Section */}
        <section className="section-gap bg-background">
          <div className="container mx-auto px-4">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                  STANDARD OPERATING PROCEDURES
                </p>
                <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground">
                  Sains Perawatan & Aklimatisasi
                </h2>
              </div>
              <a
                href="#"
                className="mt-4 md:mt-0 text-sm text-primary font-medium flex items-center gap-1 hover:gap-2 transition-all"
              >
                Lihat Semua Panduan
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            {/* Article Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {articles.map((article) => (
                <div
                  key={article.id}
                  className="bg-card rounded-2xl p-6 border border-border hover:shadow-lg transition-shadow"
                >
                  <span
                    className={`inline-block text-[10px] font-medium px-3 py-1 rounded-full mb-4 ${article.levelColor}`}
                  >
                    {article.level}
                  </span>
                  <h3 className="font-serif font-semibold text-lg text-foreground mb-3">
                    {article.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                    {article.description}
                  </p>
                  <a
                    href="#"
                    className="text-xs font-medium text-muted-foreground uppercase tracking-wider hover:text-primary transition-colors flex items-center gap-1"
                  >
                    BACA ARTIKEL
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Business Tips Section */}
        <section className="section-gap bg-muted/30">
          <div className="container mx-auto px-4">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                  COMMERCIAL INSIGHTS
                </p>
                <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground">
                  Tips Bisnis & Proyek Lanskap
                </h2>
              </div>
              <a
                href="#"
                className="mt-4 md:mt-0 text-sm text-primary font-medium flex items-center gap-1 hover:gap-2 transition-all"
              >
                Arsip Bisnis
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            {/* Business Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {businessTips.map((tip) => (
                <div
                  key={tip.id}
                  className="bg-card rounded-2xl overflow-hidden border border-border hover:shadow-lg transition-shadow flex flex-col md:flex-row"
                >
                  <div className="md:w-2/5 aspect-[4/3] md:aspect-auto relative overflow-hidden">
                    <img
                      src={tip.image}
                      alt={tip.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 bg-foreground/90 text-primary-foreground text-[10px] font-medium px-3 py-1 rounded-full uppercase tracking-wider">
                      {tip.category}
                    </span>
                  </div>
                  <div className="flex-1 p-6 flex flex-col justify-center">
                    <h3 className="font-serif font-semibold text-xl text-foreground mb-3">
                      {tip.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                      {tip.description}
                    </p>
                    <a
                      href="#"
                      className="text-sm text-primary font-medium flex items-center gap-1 hover:gap-2 transition-all"
                    >
                      Selengkapnya
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Logistics Section */}
        <section className="section-gap bg-background">
          <div className="container mx-auto px-4">
            {/* Header */}
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                FULFILLMENT STANDARDS
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
                Logistik & FAQ Pengiriman Tanaman
              </h2>
              <p className="text-muted-foreground">
                Mempelajari standar operasional pengiriman makhluk hidup antar pulau dan internasional untuk meminimalkan risiko kematian di perjalanan.
              </p>
            </div>

            {/* Logistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
              {logisticsInfo.map((info, index) => (
                <div
                  key={index}
                  className="bg-card rounded-2xl p-6 border border-border"
                >
                  <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center mb-4">
                    <info.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">
                    {info.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                    {info.description}
                  </p>
                  <ul className="space-y-2">
                    {info.items.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-2 text-sm text-muted-foreground"
                      >
                        <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* FAQ Section */}
            <div className="max-w-3xl mx-auto">
              <h3 className="font-serif text-2xl font-bold text-foreground mb-6">
                Tanya Jawab Pengiriman
              </h3>
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((faq, index) => (
                  <AccordionItem key={index} value={`item-${index}`}>
                    <AccordionTrigger className="text-left font-medium">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="section-gap bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
                Siap Mengembangkan Bisnis Tanaman Anda?
              </h2>
              <p className="text-muted-foreground">
                Kami tidak hanya menjual tanaman, kami membangun ekosistem. Bergabunglah dengan ratusan mitra profesional kami dan dapatkan akses penuh ke sumber daya eksklusif.
              </p>
            </div>

            {/* CTA Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <div className="bg-card rounded-2xl p-6 border border-border text-center hover:shadow-lg transition-shadow">
                <div className="w-14 h-14 bg-accent rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">
                  Price List 2025
                </h3>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">
                  PDF FORMAT
                </p>
              </div>

              <div className="bg-forest rounded-2xl p-6 text-center hover:shadow-lg transition-shadow">
                <div className="w-14 h-14 bg-primary-foreground/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Users className="w-7 h-7 text-primary-foreground" />
                </div>
                <h3 className="font-semibold text-primary-foreground mb-2">
                  Daftar Partner
                </h3>
                <p className="text-xs text-primary-foreground/70 uppercase tracking-wider">
                  AKSES EKSKLUSIF
                </p>
              </div>

              <div className="bg-card rounded-2xl p-6 border border-border text-center hover:shadow-lg transition-shadow">
                <div className="w-14 h-14 bg-accent rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <MessageCircle className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">
                  Konsultasi Ahli
                </h3>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">
                  WHATSAPP SUPPORT
                </p>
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

export default Knowledge;
