import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PageTransition from "@/components/layout/PageTransition";
import SEOHead from "@/components/SEOHead";
import HeroSection from "@/components/sections/HeroSection";
import FeaturesSection from "@/components/sections/FeaturesSection";
import ServicesSection from "@/components/sections/ServicesSection";
import ProductsSection from "@/components/sections/ProductsSection";
import TeamSection from "@/components/sections/TeamSection";
import ProcessSection from "@/components/sections/ProcessSection";
import StatsSection from "@/components/sections/StatsSection";
import CTASection from "@/components/sections/CTASection";
import Testimony from "@/components/Testimony";
import KnowledgeSection from "@/components/sections/KnowledgeSection";
import SectionDivider from "@/components/ui/section-divider";

const Index = () => {
  return (
    <PageTransition>
      <SEOHead
        title="BMJ Plant Store - Supplier Tanaman Hias Premium Indonesia"
        description="Supplier tanaman hias dan lanskap terpercaya di Indonesia. Koleksi premium Aroid, Bonsai, Succulent dengan pengiriman nasional. Melayani proyek properti, komersial, dan retail."
        path="/"
        type="website"
      />
      <div className="min-h-screen bg-background">
        <Header />
        <main className="main-content">
          <HeroSection />
          <FeaturesSection />
          <SectionDivider variant="leaf" />
          <ServicesSection />
          <SectionDivider variant="dots" />
          <ProductsSection />
          <SectionDivider variant="line" />
          <TeamSection />
          <SectionDivider variant="leaf" />
          <ProcessSection />
          <SectionDivider variant="dots" />
          <StatsSection />
          <SectionDivider variant="line" />
          <Testimony />
          <SectionDivider variant="leaf" />
          <KnowledgeSection />
          <SectionDivider variant="dots" />
          <CTASection />
        </main>
        <Footer />
      </div>
    </PageTransition>
  );
};

export default Index;
