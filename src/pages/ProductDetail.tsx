import { useState, useCallback, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, ChevronRight } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PageTransition from "@/components/layout/PageTransition";
import SEOHead from "@/components/SEOHead";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ProductGallery,
  ProductCTA,
  ProductDeliveryNote,
  ProductTeaser,
  ProductInfoCard,
  ProductQuickSpecs,
  ProductDetailsAccordion,
  ProductCareInfo,
  ProductShippingInfo,
  ProductSafetyWarning,
  ProductOriginInfo,
} from "@/components/product-detail";
import ProductDetailBottomNav from "@/components/product-detail/ProductDetailBottomNav";
import ProductDetailSidebar from "@/components/product-detail/ProductDetailSidebar";
import { usePlantDetail, useRelatedPlants } from "@/hooks/usePlantDetail";
import { useScrollSpy, ScrollSpySection } from "@/hooks/useScrollSpy";
import { cn } from "@/lib/utils";

// Sample gallery images for demo
import zzImg from "@/assets/products/zz.jpg";
import syngoniumImg from "@/assets/products/syngonium.jpg";
import spiderImg from "@/assets/products/spider.jpg";
import pothosImg from "@/assets/products/pothos.jpg";
import jadeImg from "@/assets/products/jade.jpg";
import bonsaiImg from "@/assets/products/bonsai.jpg";

// Helper function to format price
const formatPrice = (price: number) => {
  return new Intl.NumberFormat("id-ID").format(price);
};

// Helper to derive care data from variety/species info
const deriveCareData = (varietyName?: string | null, speciesName?: string | null) => {
  const careDefaults: Record<string, { sunlight: string; watering: string; careLevel: string }> = {
    bonsai: { sunlight: "Full Sun", watering: "Every 2-3 Days", careLevel: "Advanced" },
    aroid: { sunlight: "Bright Indirect", watering: "Weekly", careLevel: "Easy" },
    succulent: { sunlight: "Full Sun", watering: "Every 2 Weeks", careLevel: "Easy" },
    tropical: { sunlight: "Bright Indirect", watering: "Twice Weekly", careLevel: "Intermediate" },
    default: { sunlight: "Bright Indirect", watering: "Weekly", careLevel: "Easy" },
  };

  const variety = varietyName?.toLowerCase() || "";
  
  if (variety.includes("bonsai")) return careDefaults.bonsai;
  if (variety.includes("aroid")) return careDefaults.aroid;
  if (variety.includes("succulent") || variety.includes("caudex")) return careDefaults.succulent;
  if (variety.includes("tropical")) return careDefaults.tropical;
  
  return careDefaults.default;
};

const ProductDetailSkeleton = () => (
  <div className="container mx-auto px-4 py-6">
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
      {/* Gallery Skeleton */}
      <div className="lg:col-span-5 space-y-3">
        <Skeleton className="aspect-[4/5] rounded-xl" />
        <div className="flex gap-2">
          <Skeleton className="w-16 h-16 rounded-lg" />
          <Skeleton className="w-16 h-16 rounded-lg" />
          <Skeleton className="w-16 h-16 rounded-lg" />
        </div>
      </div>
      
      {/* Info Skeleton */}
      <div className="lg:col-span-7 space-y-4">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
      </div>
    </div>
  </div>
);

const ProductNotFound = () => (
  <div className="container mx-auto px-4 py-16 text-center">
    <h1 className="font-serif text-3xl font-bold text-foreground mb-4">
      Product Not Found
    </h1>
    <p className="text-muted-foreground mb-8">
      The product you're looking for doesn't exist or has been removed.
    </p>
    <Link
      to="/produk"
      className="inline-flex items-center gap-2 text-primary hover:underline"
    >
      <ArrowLeft className="w-4 h-4" />
      Back to Collection
    </Link>
  </div>
);

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { data: plant, isLoading, error } = usePlantDetail(id);
  const { data: relatedPlants } = useRelatedPlants(
    id,
    plant?.variety_id,
    plant?.species_id
  );
  const [highlightedSection, setHighlightedSection] = useState<string | null>(null);

  // Define sections for scroll-spy
  const scrollSpySections: ScrollSpySection[] = useMemo(
    () => [
      { id: "gallery", sectionId: "pdp-gallery" },
      { id: "info", sectionId: "pdp-info" },
      { id: "details", sectionId: "pdp-details" },
      { id: "delivery", sectionId: "pdp-delivery" },
    ],
    []
  );

  // Use scroll-spy hook for automatic section tracking
  const { activeSection, navigateToSection } = useScrollSpy({
    sections: scrollSpySections,
    offset: 100,
  });

  // Navigation handler with highlight animation
  const handleNavigate = useCallback((targetId: string) => {
    navigateToSection(targetId);

    // Trigger highlight animation
    setHighlightedSection(targetId);
    setTimeout(() => setHighlightedSection(null), 1500);
  }, [navigateToSection]);

  const handleWhatsAppInquiry = () => {
    if (!plant) return;
    const message = `Halo, saya tertarik dengan tanaman:\n\n*${plant.name}*\n${plant.scientific_name || ""}\n\nMohon informasi ketersediaan dan proses pemesanan.`;
    const whatsappUrl = `https://wa.me/6281234567890?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
  };

  const handleCall = () => {
    window.location.href = "tel:+6281234567890";
  };

  // Sample gallery images for demo (6 images to showcase gallery experience)
  const sampleGalleryImages = [zzImg, syngoniumImg, spiderImg, pothosImg, jadeImg, bonsaiImg];

  // Build image array from plant data with sample fallback
  const getImages = () => {
    if (!plant) return sampleGalleryImages;
    
    // If plant has multiple images from database, use them
    if (plant.images && plant.images.length > 0) {
      return plant.images.map((img) => img.image_url);
    }
    
    // If plant has a single image, add sample images for gallery demo
    if (plant.image_url) {
      return [plant.image_url, ...sampleGalleryImages.slice(1, 4)];
    }
    
    // Default to sample gallery images
    return sampleGalleryImages;
  };

  // Derive care data from variety/species
  const careData = deriveCareData(plant?.variety?.name, plant?.species?.name);

  return (
    <PageTransition>
      <SEOHead
        title={plant ? `${plant.name} - Tanaman Hias Premium` : "Detail Produk"}
        description={plant?.teaser_text || plant?.description || "Lihat detail tanaman hias premium dengan spesifikasi lengkap, panduan perawatan, dan informasi pengiriman."}
        path={`/produk/${id}`}
        type="product"
        image={plant?.image_url || undefined}
        product={plant ? {
          price: plant.price || undefined,
          currency: "IDR",
          availability: plant.stock_status === "available" ? "in stock" : 
                        plant.stock_status === "sold_out" ? "out of stock" : 
                        plant.stock_status === "preorder" ? "preorder" : "in stock"
        } : undefined}
      />
      <div className="min-h-screen bg-background">
        <Header />

        <main className="pt-28 md:pt-32 pb-8">
        {isLoading ? (
          <ProductDetailSkeleton />
        ) : error || !plant ? (
          <ProductNotFound />
        ) : (
          <div className="container mx-auto px-4">
            {/* Breadcrumb - Using centralized component */}
            <Breadcrumbs
              items={[
                { label: "Produk", href: "/produk" },
                ...(plant.variety ? [{ label: plant.variety.name, href: `/produk?category=${plant.variety_id}` }] : []),
                { label: plant.name },
              ]}
              enableSchemaOrg={true}
              className="mb-4"
            />

            {/* Main Content - 12-column grid with sidebar overlay */}
            <div className="relative">
              {/* Desktop Sidebar - Fixed with dynamic calc()-based positioning */}
              <div className="hidden xl:block fixed pdp-sidebar-position top-32 z-30">
                <ProductDetailSidebar
                  productName={plant.name}
                  activeSection={activeSection}
                  onNavigate={handleNavigate}
                  onInquiry={handleWhatsAppInquiry}
                />
              </div>

              {/* Content Grid - Full width without sidebar column */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
                {/* Left Column - Gallery (restored to full 5 columns) */}
                <div
                  id="pdp-gallery"
                  className={cn(
                    "lg:col-span-5 rounded-xl transition-shadow duration-300",
                    highlightedSection === "pdp-gallery" && "section-highlight"
                  )}
                >
                  <div className="lg:sticky lg:top-28">
                    <ProductGallery images={getImages()} productName={plant.name} />
                  </div>
                </div>

                {/* Right Column - Product Info (restored to full 7 columns) */}
                <div className="lg:col-span-7 space-y-5">
                  {/* Product Header Card - Design Lama */}
                  <div
                    id="pdp-info"
                    className={cn(
                      "rounded-xl transition-shadow duration-300",
                      highlightedSection === "pdp-info" && "section-highlight"
                    )}
                  >
                    <ProductInfoCard
                      brand="INDO CIPANAS"
                      category={plant.variety?.name || "PLANTS"}
                      name={plant.name}
                      scientificName={plant.scientific_name || ""}
                      localName={plant.local_name}
                      price={plant.price || 0}
                      stock={plant.stock || 0}
                      sku={plant.sku}
                      stockStatus={plant.stock_status}
                      availabilityNote={plant.availability_note}
                      minOrderQty={plant.min_order_qty}
                    />
                  </div>

                  {/* Teaser Section - Dynamic from database */}
                  <ProductTeaser teaser={plant.teaser_text} />

                  {/* Quick Specs - Horizontal scroll on mobile */}
                  <ProductQuickSpecs
                    specs={[
                      { label: "Variety", value: plant.variety?.name || "Standard" },
                      { label: "Care", value: careData.careLevel },
                      { label: "Light", value: careData.sunlight },
                      { label: "Water", value: careData.watering },
                      ...(plant.growth_rate ? [{ label: "Growth", value: plant.growth_rate.charAt(0).toUpperCase() + plant.growth_rate.slice(1) }] : []),
                    ]}
                  />

                  {/* Care Information - New Phase 2 Component */}
                  <ProductCareInfo
                    lightRequirement={plant.light_requirement}
                    wateringAmount={plant.watering_amount}
                    humidity={plant.humidity}
                    careDifficulty={plant.care_difficulty}
                  />

                  {/* Safety Warning - New Phase 5 Component */}
                  <ProductSafetyWarning
                    isToxic={plant.is_toxic}
                    petSafe={plant.pet_safe}
                    childSafe={plant.child_safe}
                    toxicityDetails={plant.toxicity_details}
                  />

                  {/* Origin Information - New Phase 6 Component */}
                  <ProductOriginInfo
                    originCountry={plant.origin_country}
                    nativeHabitat={plant.native_habitat}
                    climateZone={plant.climate_zone}
                  />

                  {/* Shipping Information - New Phase 4 Component */}
                  <ProductShippingInfo
                    shippingRisk={plant.shipping_risk}
                    isFragile={plant.is_fragile}
                    requiresHeatPack={plant.requires_heat_pack}
                    packagingNotes={plant.packaging_notes}
                  />

                  {/* CTA Buttons */}
                  <ProductCTA
                    productName={plant.name}
                    price={plant.price || 0}
                    onInquiry={handleWhatsAppInquiry}
                    onCall={handleCall}
                    shippingRisk={
                      plant.shipping_risk === "high" ? "HIGH" :
                      plant.shipping_risk === "medium" ? "MEDIUM" :
                      plant.shipping_risk === "low" ? "LOW" :
                      (plant.stock && plant.stock > 5 ? "LOW" : "MEDIUM")
                    }
                  />

                  {/* Delivery Note */}
                  <div
                    id="pdp-delivery"
                    className={cn(
                      "rounded-xl transition-shadow duration-300",
                      highlightedSection === "pdp-delivery" && "section-highlight"
                    )}
                  >
                    <ProductDeliveryNote
                      note={plant.packaging_notes || `Dikemas dengan hati-hati menggunakan material pelindung. Dikirim via kurir spesialis tanaman, 2-5 hari kerja untuk wilayah Jawa.`}
                    />
                  </div>

                  {/* Collapsible Details Accordion - Design Lama dengan data lengkap */}
                  <div
                    id="pdp-details"
                    className={cn(
                      "rounded-xl transition-shadow duration-300",
                      highlightedSection === "pdp-details" && "section-highlight"
                    )}
                  >
                    <ProductDetailsAccordion
                      description={plant.description || undefined}
                      identity={{
                        commonName: plant.name,
                        latinName: plant.scientific_name || "N/A",
                        variety: plant.variety?.name || "Standard",
                        species: plant.species?.name || "Mixed",
                        localName: plant.local_name || undefined,
                        sku: plant.sku || undefined,
                      }}
                      care={{
                        careLevel: plant.care_difficulty === "beginner" ? "Pemula" :
                                   plant.care_difficulty === "intermediate" ? "Menengah" :
                                   plant.care_difficulty === "advanced" ? "Mahir" : careData.careLevel,
                        sunlight: plant.light_requirement === "low" ? "Rendah" :
                                  plant.light_requirement === "bright_indirect" ? "Terang Tidak Langsung" :
                                  plant.light_requirement === "full_sun" ? "Sinar Matahari Penuh" :
                                  plant.light_requirement === "partial_shade" ? "Teduh Sebagian" :
                                  careData.sunlight,
                        watering: plant.watering_frequency || careData.watering,
                        fertilizing: "Pupuk seimbang setiap bulan",
                        humidity: plant.humidity === "low" ? "Rendah" :
                                  plant.humidity === "medium" ? "Sedang" :
                                  plant.humidity === "high" ? "Tinggi" : undefined,
                        growthRate: plant.growth_rate ? 
                                    plant.growth_rate.charAt(0).toUpperCase() + plant.growth_rate.slice(1) : undefined,
                        lifespan: plant.lifespan ?
                                  plant.lifespan.charAt(0).toUpperCase() + plant.lifespan.slice(1) : undefined,
                      }}
                      provenance={{
                        nursery: "Cipanas Nursery",
                        experience: "10+ Tahun",
                        specialization: plant.variety?.name || "Premium Plants",
                        originCountry: plant.origin_country || undefined,
                        nativeHabitat: plant.native_habitat || undefined,
                      }}
                      specifications={{
                        height: plant.physical_specs?.height_cm ? `${plant.physical_specs.height_cm} cm` : undefined,
                        width: plant.physical_specs?.width_cm ? `${plant.physical_specs.width_cm} cm` : undefined,
                        potSize: plant.physical_specs?.pot_size_cm ? `${plant.physical_specs.pot_size_cm} cm` : undefined,
                        matureSize: plant.mature_size_description || undefined,
                      }}
                      shipping={{
                        risk: plant.shipping_risk || undefined,
                        isFragile: plant.is_fragile || undefined,
                        requiresHeatPack: plant.requires_heat_pack || undefined,
                      }}
                      safety={{
                        isToxic: plant.is_toxic || undefined,
                        petSafe: plant.pet_safe || undefined,
                        childSafe: plant.child_safe || undefined,
                        toxicityDetails: plant.toxicity_details || undefined,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
            {/* Related Products - Compact grid */}
            {relatedPlants && relatedPlants.length > 0 && (
              <section className="mt-10 pt-8 border-t border-border">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-serif text-xl font-bold text-foreground">
                    Related Plants
                  </h2>
                  <Link
                    to="/produk"
                    className="text-sm text-primary hover:underline flex items-center gap-1"
                  >
                    View all
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                  {relatedPlants.slice(0, 4).map((relatedPlant) => (
                    <Link
                      key={relatedPlant.id}
                      to={`/produk/${relatedPlant.id}`}
                      className="group"
                    >
                      <div className="aspect-square rounded-lg overflow-hidden bg-muted mb-2">
                        <img
                          src={relatedPlant.image_url || zzImg}
                          alt={relatedPlant.name}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <h3 className="font-medium text-sm text-foreground group-hover:text-primary transition-colors line-clamp-1">
                        {relatedPlant.name}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Rp {formatPrice(relatedPlant.price || 0)}
                      </p>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      <Footer />

      {/* Mobile PDP Bottom Navigation */}
      {plant && (
        <ProductDetailBottomNav
          productName={plant.name}
          onInquiry={handleWhatsAppInquiry}
          onNavigate={handleNavigate}
        />
      )}
      </div>
    </PageTransition>
  );
};

export default ProductDetail;
