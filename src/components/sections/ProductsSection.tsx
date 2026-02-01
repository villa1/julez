import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Eye, ArrowRight, Package } from "lucide-react";
import ProductCardSkeleton from "@/components/products/ProductCardSkeleton";
import { useFeaturedProducts, useProductsSectionContent } from "@/hooks/useFeaturedProducts";

const formatPrice = (price: number) => {
  return new Intl.NumberFormat("id-ID").format(price);
};

const ProductsSection = () => {
  const { data: products, isLoading: productsLoading } = useFeaturedProducts();
  const { data: sectionContent, isLoading: contentLoading } = useProductsSectionContent();

  const isLoading = productsLoading || contentLoading;
  
  // Get section title and subtitle from database
  const title = sectionContent?.title || "Produk Utama";
  const subtitle = sectionContent?.subtitle || "Koleksi tanaman unggulan dengan kualitas terbaik untuk proyek Anda";

  return (
    <section id="products" className="py-10 md:py-16 bg-muted/30">
      <div className="container mx-auto px-3 sm:px-4">
        {/* Header */}
        <div className="text-center mb-4 sm:mb-6 lg:mb-10">
          <h2 className="font-serif text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-foreground mb-1 sm:mb-2 lg:mb-3">
            {title}
          </h2>
          <p className="text-muted-foreground text-xs sm:text-sm lg:text-base max-w-md mx-auto">
            {subtitle}
          </p>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {isLoading
            ? Array.from({ length: 4 }).map((_, index) => (
                <ProductCardSkeleton key={index} />
              ))
            : products && products.length > 0
            ? products.map((product) => (
                <Link
                  to={`/produk/${product.id}`}
                  key={product.id}
                  className="bg-card rounded-xl sm:rounded-2xl overflow-hidden border border-border hover:shadow-lg transition-all group animate-fade-in block"
                >
                  <div className="aspect-square relative overflow-hidden bg-muted">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-muted">
                        <Package className="w-12 h-12 text-muted-foreground/50" />
                      </div>
                    )}
                    <span
                      className={`absolute top-2 right-2 sm:top-3 sm:right-3 lg:top-4 lg:right-4 text-[9px] sm:text-[10px] lg:text-xs font-medium px-1.5 sm:px-2 lg:px-3 py-0.5 sm:py-1 rounded-full ${
                        product.stock && product.stock > 0
                          ? "bg-forest-light text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {product.stock && product.stock > 0 ? "Ready Stock" : "Pre-Order"}
                    </span>
                    
                    {/* Hover overlay with detail button */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                      <Button
                        size="sm"
                        className="bg-primary/90 hover:bg-primary text-primary-foreground backdrop-blur-sm text-[10px] sm:text-xs h-7 sm:h-8 px-3 sm:px-4 rounded-full shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300"
                      >
                        <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-1.5" />
                        Lihat
                      </Button>
                    </div>
                  </div>
                  <div className="p-2.5 sm:p-3 lg:p-5">
                    <p className="text-[9px] sm:text-[10px] lg:text-xs text-muted-foreground mb-0.5 sm:mb-1">
                      {product.variety_name || "Tanaman"}
                    </p>
                    <h3 className="font-serif font-semibold text-xs sm:text-sm lg:text-base text-card-foreground leading-tight line-clamp-2 mb-2">
                      {product.name}
                    </h3>
                    {product.price && product.price > 0 && (
                      <p className="font-serif font-bold text-foreground text-sm">
                        <span className="text-xs font-normal text-muted-foreground">IDR </span>
                        {formatPrice(product.price)}
                      </p>
                    )}
                  </div>
                </Link>
              ))
            : (
              <div className="col-span-full text-center py-12">
                <Package className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                <p className="text-muted-foreground">Belum ada produk unggulan</p>
              </div>
            )}
        </div>

        {/* View All Button */}
        {products && products.length > 0 && (
          <div className="text-center mt-6 lg:mt-8">
            <Link to="/produk">
              <Button variant="outline" className="gap-2 rounded-full px-6">
                Lihat Semua Produk
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductsSection;
