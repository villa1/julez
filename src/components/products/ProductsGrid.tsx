import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, SlidersHorizontal, Plus, Expand } from "lucide-react";
import ProductCardSkeleton from "./ProductCardSkeleton";
import ImageLightbox from "@/components/product-detail/ImageLightbox";

type Product = {
  id: string | number;
  name: string;
  scientificName: string;
  category: string;
  price: number;
  image: string;
};

interface ProductsGridProps {
  products: Product[];
  visibleProducts: number;
  onLoadMore: () => void;
  categoryLabels: Record<string, { label: string; color: string }>;
  selectedCategoryName: string;
  isLoading?: boolean;
}

const formatPrice = (price: number) => {
  return new Intl.NumberFormat("id-ID").format(price);
};

const ProductsGrid = ({
  products,
  visibleProducts,
  onLoadMore,
  categoryLabels,
  selectedCategoryName,
  isLoading = false,
}: ProductsGridProps) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImages, setLightboxImages] = useState<string[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [lightboxProductName, setLightboxProductName] = useState("");

  const handleImageClick = (image: string, productName: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setLightboxImages([image]);
    setLightboxIndex(0);
    setLightboxProductName(productName);
    setLightboxOpen(true);
  };

  return (
    <>
    <div className="space-y-6">
      {/* Header with title and actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-1 h-10 bg-primary rounded-full" />
          <div>
            <h2 className="font-serif text-xl md:text-2xl font-bold text-foreground">
              {selectedCategoryName}
            </h2>
            <p className="text-sm text-muted-foreground">
              {products.length} spesimen pilihan tersedia di kebun kami.
            </p>
          </div>
        </div>
        
      </div>

      {/* Products Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
          {products.slice(0, visibleProducts).map((product, index) => (
            <ProductCard 
              key={product.id} 
              product={product} 
              index={index}
              categoryLabels={categoryLabels}
              onImageClick={handleImageClick}
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && products.length === 0 && (
        <div className="text-center py-16">
          <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center mx-auto mb-4">
            <SlidersHorizontal className="w-6 h-6 text-muted-foreground" />
          </div>
          <h3 className="font-serif text-xl font-bold text-foreground mb-2">
            Tidak Ada Hasil
          </h3>
          <p className="text-muted-foreground text-sm">
            Coba ubah kata kunci atau pilih kategori lain
          </p>
        </div>
      )}

      {/* Load More */}
      {visibleProducts < products.length && (
        <div className="flex justify-center pt-4">
          <Button
            variant="outline"
            className="gap-2 rounded-full px-6"
            onClick={onLoadMore}
          >
            <Plus className="w-4 h-4" />
            Muat Lebih Banyak
            <span className="text-muted-foreground text-xs">
              ({products.length - visibleProducts} tersisa)
            </span>
          </Button>
        </div>
      )}
    </div>

      {/* Lightbox */}
      <ImageLightbox
        images={lightboxImages}
        initialIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        productName={lightboxProductName}
      />
    </>
  );
};

const ProductCard = ({ 
  product, 
  index,
  categoryLabels,
  onImageClick
}: { 
  product: Product; 
  index: number;
  categoryLabels: Record<string, { label: string; color: string }>;
  onImageClick: (image: string, productName: string, e: React.MouseEvent) => void;
}) => {
  const categoryStyle = categoryLabels[product.category] || { label: "Other", color: "bg-muted text-muted-foreground" };

  return (
    <Link 
      to={`/produk/${product.id}`} 
      className="block group animate-fade-in"
      style={{ animationDelay: `${index * 40}ms` }}
    >
      <div className="bg-card rounded-2xl overflow-hidden border border-border/50 hover:border-primary/30 hover:shadow-xl transition-all duration-300 group-hover:-translate-y-1">
        {/* Image */}
        <div className="aspect-[4/3] relative overflow-hidden bg-muted">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span
            className={`absolute top-2.5 right-2.5 text-[10px] font-semibold px-2.5 py-1 rounded-full backdrop-blur-md ${categoryStyle.color}`}
          >
            {categoryStyle.label}
          </span>
          
          {/* Zoom/Expand Button - Appears on hover */}
          <button
            onClick={(e) => onImageClick(product.image, product.name, e)}
            className="absolute bottom-2.5 right-2.5 w-9 h-9 bg-background/95 backdrop-blur-md rounded-full flex items-center justify-center shadow-lg border border-border/50 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-background hover:scale-110 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            aria-label={`Perbesar gambar ${product.name}`}
          >
            <Expand className="w-4 h-4 text-foreground" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="font-medium text-sm text-card-foreground mb-0.5 line-clamp-1 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          <p className="text-[11px] text-muted-foreground italic mb-3">
            {product.scientificName}
          </p>
          
          <div className="flex items-center justify-between">
            <p className="font-serif font-bold text-foreground">
              <span className="text-xs font-normal text-muted-foreground">IDR </span>
              {formatPrice(product.price)}
            </p>
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-all">
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductsGrid;
